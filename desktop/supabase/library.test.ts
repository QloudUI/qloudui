// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const sql = import.meta.glob<string>("./migrations/*.sql", { query: "?raw", import: "default", eager: true });
// the parts of Supabase these rules read, as in community.test.ts
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  create function storage.operation() returns text language sql stable as $$ select current_setting('storage.operation', true) $$;
  create table public.premium (id uuid primary key, until timestamptz);
  grant usage on schema public, auth, storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated; alter table storage.objects enable row level security;
  grant execute on function auth.uid() to anon, authenticated;
`;
const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222";
type Step = [who: string | null, sql: string]; // null: signed out, "db": the SQL editor
let db: PGlite;
async function run(...steps: Step[]) {
  await db.exec("begin");
  try {
    let rows: Record<string, unknown>[] = [];
    for (const [who, q] of steps) {
      await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${who && who !== "db" ? who : ""}', true); ${who === "db" ? "" : `set local role ${who ? "authenticated" : "anon"};`}`);
      rows = (await db.exec(q)).at(-1)!.rows as Record<string, unknown>[];
    }
    return rows;
  } finally { await db.exec("rollback"); }
}
const fails = (p: Promise<unknown>, why: RegExp) => expect(p).rejects.toThrow(why);
const own = (who: string | null, item = "wall:gold"): Step => [who, `select public.own_item('${item}') as how`];
const save = (who: string | null, on = true, item = "wall:gold"): Step => [who, `select public.save_item('${item}', ${on})`];
const mine = (who: string | null): Step => [who, "select item, saved, got from public.library order by item"];
const files = (who: string | null, doing = "storage.object.get_authenticated"): Step => [who, `select set_config('storage.operation', '${doing}', true); select name from storage.objects where bucket_id = 'walls' order by name`];
const premium = (until: string): Step => ["db", `insert into public.premium values ('${ADA}', now() + interval '${until}') on conflict (id) do update set until = excluded.until`];

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  await db.exec(sql["./migrations/20261220000000_library.sql"]);
  await db.exec(sql["./migrations/20261223000000_download_operation.sql"]);
  await db.exec(`insert into auth.users values ('${ADA}'), ('${BO}'); insert into public.paid_items (item, cents) values ('wall:gold', 99);
    insert into storage.objects (bucket_id, name) values ('walls', 'paid/gold.webp'), ('walls', 'paid/secret.webp'), ('walls', 'free/fox.webp'), ('walls', 'free/gold.webp');`);
}, 60000);

describe("owning", () => {
  it("anyone sees prices; only an account downloads or saves", async () => {
    expect(await run([null, "select item, cents from public.paid_items"])).toEqual([{ item: "wall:gold", cents: 99 }]);
    await fails(run(own(null, "wall:fox")), /permission denied/); await fails(run(save(null)), /permission denied/); await fails(run(mine(null)), /permission denied/);
  });
  it("a free thing is yours after one download, and asking twice changes nothing", async () => {
    expect(await run(own(ADA, "wall:fox"), own(ADA, "wall:fox"), mine(ADA))).toEqual([{ item: "wall:fox", saved: false, got: "free" }]);
    expect(await run(own(ADA, "wall:fox"), mine(BO))).toEqual([]); // and nobody else sees it
  });
  it("a paid thing is refused without Premium, also once Premium has ended", async () => {
    await fails(run(own(ADA)), /not paid/); await fails(run(premium("-1 minute"), own(ADA)), /not paid/);
  });
  it("taken during Premium, it stays yours after; the rest has its price again", async () => {
    const ended = premium("-1 day");
    expect(await run(premium("1 day"), own(ADA), ended, own(ADA))).toEqual([{ how: "premium" }]);
    expect(await run(premium("1 day"), own(ADA), ended, files(ADA))).toEqual([{ name: "free/gold.webp" }, { name: "paid/gold.webp" }]);
    await fails(run(["db", "insert into public.paid_items values ('wall:secret', 99)"], premium("1 day"), own(ADA), ended, own(ADA, "wall:secret")), /not paid/);
  });
  it("Premium takes 30 a month, then waits; what you own still opens", async () => {
    const many: Step = ["db", `insert into public.library (account, item, got, got_at) select '${ADA}', 'wall:p' || n, 'premium', now() from generate_series(1, 30) n`];
    await fails(run(premium("1 day"), many, own(ADA)), /premium limit/);
    expect(await run(premium("1 day"), many, own(ADA, "wall:p3"))).toEqual([{ how: "premium" }]);
    expect(await run(premium("1 day"), many, ["db", "update public.library set got_at = now() - interval '31 days'"], own(ADA))).toEqual([{ how: "premium" }]);
  });
  it("saving gives no file, and claiming a name before it has a price doesn't either", async () => {
    expect(await run(save(ADA), files(ADA))).toEqual([]);
    expect(await run(own(ADA, "wall:secret"), ["db", "insert into public.paid_items values ('wall:secret', 99)"], files(ADA))).toEqual([]);
    expect(await run(own(ADA, "wall:secret"), files(ADA))).toEqual([]); // uploaded, and its price forgotten: still closed
    expect(await run(own(ADA, "wall:secret"), premium("1 day"), ["db", "insert into public.paid_items values ('wall:secret', 99)"], own(ADA, "wall:secret"), files(ADA))).toEqual([{ name: "paid/secret.webp" }]);
    expect(await run(premium("1 day"), own(ADA), files(BO))).toEqual([]); expect(await run(files(null))).toEqual([]);
  });
  it("no account writes its own row, price or file", async () => {
    await fails(run([ADA, `insert into public.library (account, item, got, got_at) values ('${ADA}', 'wall:gold', 'bought', now())`]), /permission denied/);
    await fails(run(save(ADA), [ADA, "update public.library set got = 'bought', got_at = now()"]), /permission denied/);
    await fails(run([ADA, "delete from public.paid_items"]), /permission denied/); await fails(run([ADA, `select public.owns('${BO}', 'wall:gold')`]), /permission denied/);
    await fails(run([ADA, "insert into storage.objects (bucket_id, name) values ('walls', 'free/x.webp')"]), /row-level security/);
    for (const bad of ["theme:x", "wall:../x", "wall:", "WALL:x"]) await fails(run(own(ADA, bad)), /check constraint/);
  });
});
describe("the large previews", () => {
  const mid: Step = ["db", "insert into storage.objects (bucket_id, name) values ('walls', 'mid/gold.webp'), ('walls', 'mid/../gold.webp')"];
  it("open for any account, never for a visitor, and not as a link to pass on", async () => {
    expect(await run(mid, files(ADA))).toEqual([{ name: "mid/gold.webp" }]); expect(await run(mid, files(null))).toEqual([]); expect(await run(mid, files(ADA, "storage.object.sign"))).toEqual([]);
  });
});
describe("the 4K files of the free ones", () => {
  it("open for an account that downloaded them, and for nobody else", async () => {
    expect(await run(own(ADA, "wall:fox"), files(ADA))).toEqual([{ name: "free/fox.webp" }]);
    expect(await run(own(ADA, "wall:fox"), files(BO))).toEqual([]); expect(await run(own(ADA, "wall:fox"), files(null))).toEqual([]); expect(await run(save(ADA, true, "wall:fox"), files(ADA))).toEqual([]);
    for (const other of ["storage.object.sign", "storage.object.sign_many", "storage.object.list", ""]) expect(await run(own(ADA, "wall:fox"), files(ADA, other))).toEqual([]); // no link for anyone
    for (const named of ["object.get_authenticated_info", "object.get_authenticated"]) expect(await run(own(ADA, "wall:fox"), files(ADA, named))).toEqual([{ name: "free/fox.webp" }]); // how Supabase names a download since December 2026 else
  });
  it("a full library takes nothing new, but what's in it can still be taken", async () => {
    const full: Step = ["db", `insert into public.library (account, item, saved) select '${ADA}', 'wall:f' || n, true from generate_series(1, 2000) n`];
    await fails(run(full, own(ADA, "wall:fox")), /library full/); expect(await run(full, own(ADA, "wall:f3"))).toEqual([{ how: "free" }]);
  });
});
describe("saving", () => {
  it("goes on and off, and taking it off never takes away what you own", async () => {
    expect(await run(save(ADA), mine(ADA))).toEqual([{ item: "wall:gold", saved: true, got: null }]);
    expect(await run(save(ADA), save(ADA, false), mine(ADA))).toEqual([]);
    expect(await run(save(ADA, true, "wall:fox"), own(ADA, "wall:fox"), save(ADA, false, "wall:fox"), mine(ADA))).toEqual([{ item: "wall:fox", saved: false, got: "free" }]);
  });
});
