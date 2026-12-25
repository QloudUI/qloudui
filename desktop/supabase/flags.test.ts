// @vitest-environment node
import { beforeAll, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

// migrations/20261230000000_flags.sql on the tables it reads: reporting a person or an answer, and what the admin page lists
const sql = import.meta.glob<string>("./migrations/*.sql", { query: "?raw", import: "default", eager: true });
const CHAIN = ["20261210000000_community", "20261213000000_discord", "20261213120000_profile_details", "20261213180000_username_privacy", "20261213210000_follows", "20261213230000_discord_members", "20261213235000_who_sees_what",
  "20261216000000_reports", "20261217000000_marketplace", "20261230000000_flags"];
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default '2026-12-01');
  create table auth.identities (user_id uuid references auth.users, provider text, provider_id text, created_at timestamptz default '2026-12-02', identity_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant all on storage.objects to authenticated; alter table storage.objects enable row level security;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;
`;
const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222", CY = "44444444-4444-4444-8444-444444444444", T = "33333333-3333-4333-8333-333333333333", R = "55555555-5555-4555-8555-555555555555";
type Step = [who: string | null, sql: string]; // null: signed out, "server": the secret key, "db": the SQL editor
let db: PGlite;
/** Each step as someone, all in one transaction that is undone after. The last step's rows come back. */
async function run(...steps: Step[]) {
  await db.exec("begin");
  try {
    let rows: Record<string, any>[] = [];
    for (const [who, q] of steps) {
      const role = who === "db" ? "" : `set local role ${who === "server" ? "service_role" : who ? "authenticated" : "anon"};`;
      await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${who && who.length > 9 ? who : ""}', true); ${role}`);
      rows = (await db.exec(q)).at(-1)!.rows as Record<string, any>[];
    }
    return rows;
  } finally { await db.exec("rollback"); }
}
const person = (who: string, whom: string, reason = "misleading", note = ""): Step => [who, `insert into public.flags (person, reason, note) values ('${whom}', '${reason}', '${note}')`];
const answer = (who: string | null, text = "Something nasty."): Step => [who, `insert into public.flags (answer, asked, reason) values ('${text}', 'Make it red', 'harmful')`];
const LIST: Step = ["server", "select public.admin_flags() as f"];

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  for (const m of CHAIN) await db.exec(sql[`./migrations/${m}.sql`]);
  await db.exec(`insert into auth.users (id, email) values ('${ADA}', 'a@x.com'), ('${BO}', 'b@x.com'), ('${CY}', 'c@x.com');
    insert into public.profiles (id, name, open) values ('${ADA}', 'Ada', true), ('${BO}', 'Bo', true); update public.profiles set bio = 'Hi there' where id = '${ADA}';
    insert into public.themes (id, owner, name, file, bytes) values ('${T}', '${ADA}', 'Night', '${ADA}/00000001-0000-4000-8000-000000000000.crackedui', 100);
    insert into public.installs (theme, account) values ('${T}', '${BO}');
    insert into public.reviews (id, theme, account, stars, words) values ('${R}', '${T}', '${BO}', 1, 'Rude words.');`);
}, 60000);

it("anyone signed in reports a person once and an answer, even without a name of their own, and reads back only their own", async () => {
  expect(await run(person(BO, ADA), answer(CY), [BO, "select person, answer, reporter from public.flags"])).toEqual([{ person: ADA, answer: null, reporter: BO }]);
  expect(await run(answer(CY), [CY, "select asked, answer from public.flags"])).toEqual([{ asked: "Make it red", answer: "Something nasty." }]);
  await expect(run(person(BO, ADA), person(BO, ADA))).rejects.toThrow(/duplicate key/);
});

it("nobody reports themselves, as someone else, about nothing or about two things, and a visitor can't report or read", async () => {
  for (const s of [person(ADA, ADA), answer(null), [BO, `insert into public.flags (reporter, answer, reason) values ('${ADA}', 'x', 'other')`], [BO, "insert into public.flags (reason) values ('other')"], [BO, `insert into public.flags (person, answer, reason) values ('${ADA}', 'x', 'other')`],
    [BO, `insert into public.flags (person, asked, reason) values ('${ADA}', 'x', 'other')`], [BO, "insert into public.flags (answer, reason) values ('  ', 'other')"], answer(BO, "x".repeat(4001)), answer(BO, `x${" ".repeat(5000)}`), [BO, `update public.profiles set name = 'x${" ".repeat(5000)}' where id = '${BO}'`], [null, "select * from public.flags"]] as Step[]) await expect(run(s), s[1].slice(0, 90)).rejects.toThrow();
  for (const q of ["select public.admin_flags()", "select public.prune_flags()", "delete from public.flags", "update public.flags set note = 'x'"]) await expect(run([BO, q]), q).rejects.toThrow(/permission denied/);
});

it("stops at 20 a day", async () => {
  const twenty: Step = [BO, `insert into public.flags (answer, reason) select 'n' || g, 'other' from generate_series(1, 20) g`];
  await expect(run(twenty, answer(BO))).rejects.toThrow(/report limit/);
  expect(await run(twenty, answer(CY), [CY, "select count(*)::int as n from public.flags"])).toEqual([{ n: 1 }]);
});

it("lists people, answers and reviews for the server, without saying who reported them, and drops what was dealt with or is old", async () => {
  const review: Step = [ADA, `select public.report_review('${R}')`];
  const [{ f }] = await run(person(BO, ADA, "misleading", "Not Ada"), person(CY, ADA, "sexual"), answer(CY), review, LIST);
  expect(f).toHaveLength(3);
  expect(f.find((x: any) => x.kind === "person")).toMatchObject({ id: ADA, at: ADA, title: "Ada", text: "Hi there", reports: 2, reasons: ["misleading", "sexual"], note: "Not Ada" });
  expect(f.find((x: any) => x.kind === "answer")).toMatchObject({ at: null, title: "Make it red", text: "Something nasty.", reasons: ["harmful"], note: null });
  expect(f.find((x: any) => x.kind === "review")).toMatchObject({ id: R, at: T, title: "Night", text: "Rude words.", reports: 1 });
  expect(JSON.stringify(f)).not.toContain(CY);
  expect((await run(review, ["db", `update public.reviews set hidden = 'It insults someone.'`], LIST))[0].f).toEqual([]);
  expect((await run(answer(CY), person(BO, ADA), ["db", "update public.flags set created_at = now() - interval '91 days' where answer is not null; select public.prune_flags()"], LIST))[0].f.map((x: any) => x.kind)).toEqual(["person"]);
});

it("keeps a reported person on the list however many answers are reported after", async () => {
  const f = (await run(person(BO, ADA), ["db", `insert into auth.users (id) select ('00000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid from generate_series(0, 3) g; insert into public.flags (reporter, answer, reason, created_at) select gen, 'n' || g, 'other', now() + interval '1 hour' from (select g, ('00000000-0000-4000-8000-' || lpad((g / 20)::text, 12, '0'))::uuid as gen from generate_series(0, 79) g) x`], LIST))[0].f;
  expect([f.length, f.filter((x: any) => x.kind === "person").length]).toEqual([51, 1]);
});

it("forgets what an answer cost once no cap looks back that far", async () => {
  const [a, b] = ["40", "30"].map((d) => `(now() - interval '${d} days')`);
  expect(await run(["db", `create table public.qloudy_spend (created_at timestamptz); insert into public.qloudy_spend values ${a}, ${b}; select public.prune_qloudy_spend(); select count(*)::int as n from public.qloudy_spend`])).toEqual([{ n: 1 }]);
  await expect(run([BO, "select public.prune_qloudy_spend()"])).rejects.toThrow(/permission denied/);
});

it("goes with the account that sent it, and with the person it's about", async () => {
  expect(await run(answer(CY), person(BO, ADA), ["db", `delete from auth.users where id = '${CY}'; delete from public.profiles where id = '${ADA}'; select count(*)::int as n from public.flags`])).toEqual([{ n: 0 }]);
});
