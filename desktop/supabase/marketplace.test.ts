// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { CATEGORIES } from "../src/market-facts";
import { PART_NAME } from "../src/inside";

const sql = import.meta.glob<string>("./migrations/*.sql", { query: "?raw", import: "default", eager: true });
const step = (name: string) => sql[`./migrations/${name}.sql`];
const BEFORE = ["20261210000000_community", "20261213000000_discord", "20261213120000_profile_details", "20261213180000_username_privacy", "20261213210000_follows", "20261213230000_discord_members", "20261213235000_who_sees_what", "20261216000000_reports"];
// the parts of Supabase these rules read, as in community.test.ts
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth; create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default '2026-12-01');
  create table auth.identities (user_id uuid references auth.users, provider text, provider_id text, created_at timestamptz default '2026-12-02', identity_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema public, auth, storage to anon, authenticated;
  grant all on storage.objects to authenticated; alter table storage.objects enable row level security;
  grant execute on function auth.uid() to anon, authenticated;
`;
const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222", CY = "44444444-4444-4444-8444-444444444444", T = "33333333-3333-4333-8333-333333333333";
const file = (who: string, n: number) => `${who}/0000000${n}-0000-4000-8000-000000000000.crackedui`;
type Step = [who: string | null, sql: string]; // null: signed out, "db": the SQL editor
let db: PGlite;

/** Each step as someone, all in one transaction that is undone after. The last step's rows come back. */
async function run(...steps: Step[]) {
  await db.exec("begin");
  try {
    let rows: Record<string, any>[] = [];
    for (const [who, q] of steps) {
      await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${who && who !== "db" ? who : ""}', true); ${who === "db" ? "" : `set local role ${who ? "authenticated" : "anon"};`}`);
      rows = (await db.exec(q)).at(-1)!.rows as Record<string, any>[];
    }
    return rows;
  } finally { await db.exec("rollback"); }
}
const fails = (p: Promise<unknown>, why?: RegExp) => expect(p).rejects.toThrow(why);
const save = (who: string | null): Step => [who, `insert into public.saves (theme) values ('${T}')`];
const install = (who: string): Step => [who, `insert into public.installs (theme) values ('${T}')`];
const review = (who: string, stars = 5, words = "Lovely."): Step => [who, `insert into public.reviews (theme, stars, words) values ('${T}', ${stars}, '${words}')`];
const COUNTS: Step = [null, "select saves, installs, reviews, stars from public.themes"];
const update = (n: number): Step => [ADA, `update public.themes set file = '${file(ADA, n)}', version = '1.${n}.0', note = 'Release ${n}' where id = '${T}'`];

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  for (const m of BEFORE) await db.exec(step(m));
  await db.exec(`insert into auth.users (id, email) values ('${ADA}', 'a@x.com'), ('${BO}', 'b@x.com'), ('${CY}', 'c@x.com');
    insert into public.profiles (id, name, open) values ('${ADA}', 'Ada', true), ('${BO}', 'Bo', true), ('${CY}', 'Cy', false);
    insert into public.themes (id, owner, name, file, bytes) values ('${T}', '${ADA}', 'Night', '${file(ADA, 1)}', 100);`);
  await db.exec(step("20261217000000_marketplace")); // after a theme is there, as on the real server
}, 60000);

describe("a theme's details", () => {
  it("are optional, so an older app still publishes and older themes stay", async () => {
    expect(await run([BO, `insert into public.themes (owner, name, file, bytes) values ('${BO}', 'Dawn', '${file(BO, 1)}', 10) returning parts, category, release, installs`])).toEqual([{ parts: [], category: null, release: 1, installs: 0 }]);
    expect(await run([null, "select name, parts from public.themes"])).toEqual([{ name: "Night", parts: [] }]);
  });

  it("take every part and kind the app has, and nothing that isn't a plain word", async () => {
    const put = (set: string) => run([ADA, `update public.themes set ${set} where id = '${T}' returning name`]);
    await put(`parts = '{${Object.keys(PART_NAME).join(",")}}', platforms = '{windows,macos}'`);
    for (const c of Object.keys(CATEGORIES)) await put(`category = '${c}'`);
    for (const bad of [`parts = array['<b>']`, `parts = array['a,b', null]`, `parts = array['dock', '']`, `platforms = '{linux}'`, `platforms = '{windows,windows,windows}'`, `category = 'evil'`, `version = '1'`, `format = 0`]) await fails(put(bad), /check constraint/);
  });

  it("never let a maker write their own numbers", async () => {
    for (const c of ["installs", "saves", "reviews", "stars", "release"]) {
      await fails(run([ADA, `update public.themes set ${c} = 999`]), /permission denied/);
      await fails(run([BO, `insert into public.themes (owner, name, file, bytes, ${c}) values ('${BO}', 'Dawn', '${file(BO, 1)}', 10, 999)`]), /permission denied/);
    }
    for (const c of ["updated_at = now()", "hidden = null", `owner = '${BO}'`, "published_at = now()"]) await fails(run([ADA, `update public.themes set ${c}`]), /permission denied/);
  });

  it("leave one way from themes to profiles, or 'a theme with its maker' breaks in every installed app", async () => {
    const r = await db.query<{ t: string }>("select conrelid::regclass::text as t from pg_constraint where contype = 'f' and confrelid = 'public.profiles'::regclass");
    expect(r.rows.map((x) => x.t).filter((t) => /save|install|review|version/.test(t))).toEqual([]);
  });
});

describe("updating a theme", () => {
  it("keeps the link, the date it was published and the version before", async () => {
    expect(await run(update(2), [null, "select id, release, version, published_at <= updated_at as later from public.themes"])).toEqual([{ id: T, release: 2, version: "1.2.0", later: true }]);
    expect(await run(update(2), update(3), [null, "select release, version, note, file from public.theme_versions order by release"])).toEqual([
      { release: 1, version: null, note: "", file: null }, { release: 2, version: "1.2.0", note: "Release 2", file: file(ADA, 2) }]); // only the last one keeps its file
  });

  it("is only for its maker, and only from their own folder", async () => {
    expect(await run([BO, "update public.themes set name = 'Mine now' returning name"])).toEqual([]);
    await fails(run([null, "update public.themes set name = 'x'"]), /permission denied/);
    await fails(run([ADA, `update public.themes set file = '${file(BO, 2)}'`]), /row-level security/);
    await fails(run([ADA, `insert into public.theme_versions (theme, release, note, bytes, made_at) values ('${T}', 9, '', 1, now())`]), /permission denied/);
  });

  it("has room for 80 files in a folder, and no more", async () => {
    const up = (n: number): Step => [BO, Array.from({ length: n }, (_, i) => `insert into storage.objects (bucket_id, name) values ('themes', '${BO}/f${i}.jpg');`).join("") + "select 1 as ok"];
    expect(await run(up(80))).toEqual([{ ok: 1 }]);
    await fails(run(up(81)), /row-level security/);
    await fails(run([BO, `insert into storage.objects (bucket_id, name) values ('themes', '${ADA}/f.jpg')`]), /row-level security/);
  });

  it("makes no new version when only its words change", async () => {
    expect(await run([ADA, "update public.themes set file = file, about = 'Darker.'"], [null, "select release, updated_at from public.themes"])).toEqual([{ release: 1, updated_at: null }]);
  });

  it("doesn't bring back a theme QloudUI took off, and a report says which release it was about", async () => {
    const hide: Step = ["db", "update public.themes set hidden = 'Copied.'"];
    expect(await run(hide, update(2), [null, "select id from public.themes"])).toEqual([]);
    expect(await run(hide, update(2), [null, "select theme from public.theme_versions"])).toEqual([]); // nor through its versions
    expect(await run(update(2), [BO, `insert into public.reports (theme, reason) values ('${T}', 'copied')`], update(3), ["db", "select release from public.reports"])).toEqual([{ release: 2 }]);
  });

  it("stops after 10 in an hour, also when they're all the same theme", async () => {
    const times = (n: number) => Array.from({ length: n }, (_, i) => update((i % 8) + 2));
    expect(await run(...times(10), [null, "select release from public.themes"])).toEqual([{ release: 11 }]);
    await fails(run(...times(11)), /update limit/);
  });
});

describe("saves and installs", () => {
  it("count once for each account, and go down again", async () => {
    expect(await run(save(BO), save(CY), install(BO), COUNTS)).toEqual([{ saves: 2, installs: 1, reviews: 0, stars: 0 }]);
    expect(await run(save(BO), [BO, "delete from public.saves"], COUNTS)).toEqual([{ saves: 0, installs: 0, reviews: 0, stars: 0 }]);
    await fails(run(install(BO), install(BO)), /duplicate key/);
    expect(await run(save(BO), install(BO), ["db", `delete from auth.users where id = '${BO}'`], COUNTS)).toEqual([{ saves: 0, installs: 0, reviews: 0, stars: 0 }]);
  });

  it("aren't for signed-out people, your own theme, or in someone else's name", async () => {
    await fails(run(save(null)), /permission denied/);
    await fails(run(save(ADA)), /row-level security/);
    await fails(run(install(ADA)), /row-level security/);
    await fails(run([BO, `insert into public.saves (account, theme) values ('${CY}', '${T}')`]), /permission denied/);
    await fails(run(["db", "update public.themes set hidden = 'Copied.'"], save(BO)), /row-level security/);
  });

  it("are read only by the account itself", async () => {
    for (const t of ["saves", "installs"]) {
      const put: Step = [BO, `insert into public.${t} (theme) values ('${T}')`];
      expect(await run(put, [BO, `select theme from public.${t}`])).toEqual([{ theme: T }]);
      expect(await run(put, [ADA, `select theme from public.${t}`])).toEqual([]); // not even the maker
      await fails(run(put, [null, `select theme from public.${t}`]), /permission denied/);
    }
    expect(await run(save(BO), [CY, "delete from public.saves returning theme"])).toEqual([]);
  });

  it("go away with the theme", async () => {
    expect(await run(save(BO), install(BO), review(BO), update(2), [ADA, "delete from public.themes"], ["db", "select (select count(*) from public.saves)::int + (select count(*) from public.installs)::int + (select count(*) from public.reviews)::int + (select count(*) from public.theme_versions)::int as n"])).toEqual([{ n: 0 }]);
  });
});

describe("reviews", () => {
  const read = (who: string | null): Step => [who, `select public.reviews_of('${T}') as r`];
  const list = async (...steps: Step[]) => (await run(...steps))[0].r as Record<string, any>[];

  it("come from accounts that installed it, once each, never the maker", async () => {
    expect(await run(install(BO), review(BO, 4), install(CY), review(CY, 1), COUNTS)).toEqual([{ saves: 0, installs: 2, reviews: 2, stars: 5 }]);
    await fails(run(review(BO)), /row-level security/);
    await fails(run(review(ADA)), /row-level security/);
    await fails(run(install(BO), review(BO), review(BO)), /duplicate key/);
    await fails(run(install(BO), review(BO, 6)), /check constraint/);
    await fails(run(install(BO), review(BO, 5, "x".repeat(501))), /check constraint/);
  });

  it("show who wrote them only when that person can be found, and never their account otherwise", async () => {
    const r = await list(install(BO), review(BO, 4, "Quiet."), install(CY), review(CY, 2, "Too dark."), read(null));
    expect(r.find((x) => x.words === "Quiet.")).toMatchObject({ stars: 4, yours: false, by: { id: BO, name: "Bo" } });
    expect(r.find((x) => x.words === "Too dark.")!.by).toBeNull();
    expect(JSON.stringify(r)).not.toContain(CY);
    await fails(run(install(BO), review(BO), [null, "select account from public.reviews"]), /permission denied/);
    expect(await run(install(BO), review(BO), [ADA, "select account from public.reviews"])).toEqual([]);
    expect((await list(install(CY), review(CY), read(CY)))[0]).toMatchObject({ yours: true, by: { name: "Cy" } });
  });

  it("aren't handed out for a theme you can't see", async () => {
    for (const shut of ["update public.themes set hidden = 'Copied.'", `update public.profiles set open = false where id = '${ADA}'`, `update public.profiles set show_themes = false where id = '${ADA}'`]) {
      expect(await list(install(BO), review(BO), ["db", shut], read(null))).toEqual([]);
      expect(await list(install(BO), review(BO), ["db", shut], read(ADA))).toHaveLength(1);
    }
  });

  it("always include your own, also when 50 newer ones are there", async () => {
    const crowd = Array.from({ length: 55 }, (_, i) => `55555555-5555-4555-8555-5555555555${String(i + 10)}`);
    const got = await run(install(BO), review(BO, 2, "Mine."), ["db", `update public.reviews set made_at = now() - interval '9 days';
      insert into auth.users (id) select unnest(array['${crowd.join("','")}']::uuid[]);
      insert into public.reviews (theme, account, stars) select '${T}', unnest(array['${crowd.join("','")}']::uuid[]), 5`], [BO, `select public.reviews_of('${T}') as all`]);
    expect(got[0].all).toHaveLength(50);
    expect(got[0].all.filter((r: { yours: boolean }) => r.yours)).toMatchObject([{ words: "Mine." }]);
  });

  it("are changed and taken off only by their writer, and the stars follow", async () => {
    expect(await run(install(BO), review(BO, 5), [BO, "update public.reviews set stars = 2"], COUNTS)).toMatchObject([{ reviews: 1, stars: 2 }]);
    expect(await run(install(BO), review(BO, 5), [CY, "update public.reviews set stars = 1 returning id"])).toEqual([]);
    expect(await run(install(BO), review(BO, 5), [ADA, "delete from public.reviews returning id"])).toEqual([]);
    expect(await run(install(BO), review(BO, 5), [BO, "delete from public.reviews"], COUNTS)).toMatchObject([{ reviews: 0, stars: 0 }]);
  });

  it("once hidden, don't count, can't be swapped for a fresh one, and are shown only to their writer with the reason", async () => {
    const steps: Step[] = [install(BO), review(BO, 1, "Rude."), ["db", "update public.reviews set hidden = 'It insults someone.'"]];
    expect(await run(...steps, COUNTS)).toMatchObject([{ reviews: 0, stars: 0 }]);
    expect(await list(...steps, read(null))).toEqual([]);
    expect(await list(...steps, read(BO))).toMatchObject([{ hidden: "It insults someone.", yours: true }]);
    expect(await run(...steps, [BO, "delete from public.reviews returning id"])).toEqual([]);
    await fails(run(...steps, [BO, "update public.reviews set hidden = null"]), /permission denied/);
  });

  it("can be reported once by anyone signed in but their writer, and no account can read who did", async () => {
    const tell = (who: string | null): Step => [who, "select public.report_review((select id from pg_temp.rev)) as ok"];
    const setup: Step[] = [install(BO), review(BO), ["db", "create temp table rev on commit drop as select id from public.reviews; grant select on pg_temp.rev to anon, authenticated"]];
    expect(await run(...setup, tell(ADA))).toEqual([{ ok: true }]);
    expect(await run(...setup, tell(BO))).toEqual([{ ok: false }]);
    expect(await run(...setup, tell(ADA), tell(ADA), ["db", "select count(*)::int as n from public.review_reports"])).toEqual([{ n: 1 }]);
    await fails(run(...setup, tell(null)), /permission denied/);
    await fails(run([ADA, "select * from public.review_reports"]), /permission denied/);
  });

  it("stop at 20 a day for each account", async () => {
    const many = (n: number) => `insert into public.themes (id, owner, name, file, bytes, published_at) select ('66666666-6666-4666-8666-' || lpad(i::text, 12, '0'))::uuid, '${ADA}', 'T', '${ADA}/' || ('66666666-6666-4666-8666-' || lpad(i::text, 12, '0')) || '.crackedui', 1, now() - i * interval '1 day' from generate_series(1, ${n}) i;
      insert into public.reviews (theme, account, stars) select id, '${BO}', 5 from public.themes where id::text like '66666666%'; select 1 as ok`;
    expect(await run(["db", many(20)])).toEqual([{ ok: 1 }]);
    await fails(run(["db", many(21)]), /review limit/);
  });
});
