// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const sql = import.meta.glob<string>("./migrations/*.sql", { query: "?raw", import: "default", eager: true });
const step = (name: string) => sql[`./migrations/${name}.sql`];
const BEFORE = ["20261210000000_community", "20261213000000_discord", "20261213120000_profile_details", "20261213180000_username_privacy", "20261213210000_follows", "20261213230000_discord_members", "20261213235000_who_sees_what", "20261216000000_reports", "20261217000000_marketplace", "20261217120000_submissions", "20261220000000_library"];
// the parts of Supabase these rules read, as in community.test.ts and library.test.ts
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth; create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default '2026-12-01');
  create table auth.identities (user_id uuid references auth.users, provider text, provider_id text, created_at timestamptz default '2026-12-02', identity_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  create function storage.operation() returns text language sql stable as $$ select current_setting('storage.operation', true) $$;
  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant all on storage.objects to anon, authenticated; alter table storage.objects enable row level security;
  grant execute on function auth.uid() to anon, authenticated;
`;
const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222", T = "33333333-3333-4333-8333-333333333333", F = "44444444-4444-4444-8444-444444444444";
const orig = `${ADA}/${T}.jpg`, look = `${ADA}/${T}.look.jpg`, free = `${ADA}/${F}.jpg`;
let db: PGlite;
/** Changes in the SQL editor, then one query as one person downloading. All undone after. */
async function as(who: string | null, q = "select name from storage.objects where bucket_id = 'published' order by name", first = "select 1") {
  await db.exec("begin");
  try {
    await db.exec(`${first}; select set_config('request.jwt.claim.sub', '${who ?? ""}', true), set_config('storage.operation', 'storage.object.get_authenticated', true); set local role ${who ? "authenticated" : "anon"};`);
    return (await db.exec(q)).at(-1)!.rows as Record<string, unknown>[];
  } finally { await db.exec("rollback"); }
}
const names = async (who: string | null, first?: string) => (await as(who, undefined, first)).map((x) => x.name);
const premium = (who: string) => `insert into public.premium values ('${who}', now() + interval '1 day')`;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  for (const m of [...BEFORE, "20261221000000_published_files", "20261223000000_download_operation", "20261223000100_published_download_operation", "20261224000000_wallpaper_uploads", "20261228000000_premium_posts"]) await db.exec(step(m));
  await db.exec(`insert into auth.users (id, email) values ('${ADA}', 'a@x.com'), ('${BO}', 'b@x.com');
    insert into public.profiles (id, name, open) values ('${ADA}', 'Ada', true), ('${BO}', 'Bo', true);
    insert into public.themes (id, owner, kind, name, file, bytes, paid) values ('${T}', '${ADA}', 'wallpaper', 'Gold', '${orig}', 100, true), ('${F}', '${ADA}', 'wallpaper', 'Fox', '${free}', 100, false);
    insert into storage.objects (bucket_id, name) values ('published', '${orig}'), ('published', '${look}'), ('published', '${free}');`);
}, 60000);

describe("a Premium post", () => {
  it("opens its original only for its poster; anyone signed in gets the free one", async () => {
    expect(await names(ADA)).toEqual([orig, look, free]); // the clean preview opens for any account, as any post's
    expect(await names(BO)).toEqual([look, free]);
    expect(await names(null)).toEqual([]);
  });
  it("opens for who takes it with Premium, and stays theirs; without Premium it's refused", async () => {
    await expect(as(BO, `select public.own_item('post:${T}')`)).rejects.toThrow(/not paid/);
    expect(await as(BO, `select public.own_item('post:${T}') as how`, premium(BO))).toEqual([{ how: "premium" }]);
    expect(await names(BO, `${premium(BO)}; insert into public.library values ('${BO}', 'post:${T}', false, 'premium', now())`)).toEqual([orig, look, free]);
  });
  it("a free claim made before it was Premium gives nothing", async () => {
    expect(await names(BO, `insert into public.library values ('${BO}', 'post:${T}', false, 'free', now())`)).toEqual([look, free]);
  });
  it("a free post is owned free, and a post that isn't there can't be claimed", async () => {
    expect(await as(BO, `select public.own_item('post:${F}') as how`)).toEqual([{ how: "free" }]);
    await expect(as(BO, `select public.own_item('post:55555555-5555-4555-8555-555555555555')`)).rejects.toThrow(/not there/);
  });
  it("can only be set by QloudUI's server, never by someone signed in", async () => {
    await expect(as(ADA, `update public.themes set paid = false where id = '${T}'`)).rejects.toThrow(/permission denied/);
    await expect(as(ADA, `update public.submissions set premium = true`)).rejects.toThrow(/permission denied/);
  });
  it("a price alone closes a post's original too, as own_item() reads it", async () => {
    expect(await names(BO, `insert into public.paid_items values ('post:${F}', 199)`)).toEqual([look]);
  });
  it("takes a price as post:<id>", async () => {
    expect(await as(null, `select item from public.paid_items`, `insert into public.paid_items values ('post:${T}', 199)`)).toEqual([{ item: `post:${T}` }]);
  });
});
