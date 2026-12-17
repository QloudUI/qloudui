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
const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222", T = "33333333-3333-4333-8333-333333333333";
const file = (n: number) => `${ADA}/0000000${n}-0000-4000-8000-000000000000.crackedui`;
let db: PGlite;
/** Some changes in the SQL editor, then what one person can do in the bucket with one kind of request. All undone after. */
async function as(who: string | null, doing: string, q = "select name from storage.objects where bucket_id = 'published' order by name", first = "") {
  await db.exec("begin");
  try {
    await db.exec(`${first}; select set_config('request.jwt.claim.sub', '${who ?? ""}', true), set_config('storage.operation', '${doing.startsWith("object.") ? doing : `storage.object.${doing}`}', true); set local role ${who ? "authenticated" : "anon"};`);
    return ((await db.exec(q)).at(-1)!.rows as { name: string }[]).map((x) => x.name);
  } finally { await db.exec("rollback"); }
}
const REMOVE = "delete from storage.objects where bucket_id = 'published' returning name";

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  for (const m of BEFORE) await db.exec(step(m));
  await db.exec(step("20261221000000_published_files"));
  for (const m of ["20261223000000_download_operation", "20261223000100_published_download_operation"]) await db.exec(step(m));
  // release 1 was replaced by 2; file 3 belongs to nothing on the Marketplace
  await db.exec(`insert into auth.users (id, email) values ('${ADA}', 'a@x.com'), ('${BO}', 'b@x.com');
    insert into public.profiles (id, name, open) values ('${ADA}', 'Ada', true), ('${BO}', 'Bo', true);
    insert into public.themes (id, owner, name, file, bytes) values ('${T}', '${ADA}', 'Night', '${file(1)}', 100);
    update public.themes set file = '${file(2)}' where id = '${T}';
    insert into storage.objects (bucket_id, name) values ('published', '${file(1)}'), ('published', '${file(2)}'), ('published', '${file(3)}');`);
}, 60000);

describe("the files of what people publish", () => {
  it("sit in a closed bucket, and the public one takes pictures only", async () => {
    expect((await db.query("select id, public, allowed_mime_types as takes from storage.buckets where id in ('published', 'themes') order by id")).rows).toEqual([{ id: "published", public: false, takes: ["application/octet-stream"] }, { id: "themes", public: true, takes: ["image/jpeg"] }]);
  });
  it("open for anyone signed in, as long as they're on the Marketplace, and for no visitor", async () => {
    expect(await as(BO, "get_authenticated")).toEqual([file(1), file(2)]); // the version just replaced too, for a page that was still open
    expect(await as(BO, "object.get_authenticated_info")).toEqual([file(1), file(2)]); // how Supabase names a download since December 2026
    expect(await as(null, "get_authenticated")).toEqual([]);
  });
  it("stop opening when the theme is hidden, or its maker goes private, but not for the maker", async () => {
    for (const off of [`update public.themes set hidden = 'Copied.'`, `update public.profiles set open = false where id = '${ADA}'`]) {
      expect(await as(BO, "get_authenticated", undefined, off)).toEqual([]);
      expect(await as(ADA, "get_authenticated", undefined, off)).toEqual([file(1), file(2)]);
    }
  });
  it("can't be listed, or turned into a link that works without an account, not even by the maker", async () => {
    for (const doing of ["list", "list_v2", "sign", "sign_many", "copy", "move", "get_public"]) for (const who of [ADA, BO]) expect(await as(who, doing)).toEqual([]);
  });
  it("are removed by their maker alone, and written by no account", async () => {
    expect(await as(ADA, "delete_many", REMOVE)).toHaveLength(3);
    expect(await as(BO, "delete_many", REMOVE)).toEqual([]); expect(await as(null, "delete_many", REMOVE)).toEqual([]);
    for (const who of [ADA, BO, null]) await expect(as(who, "upload", `insert into storage.objects (bucket_id, name) values ('published', '${who}/${T}.crackedui')`)).rejects.toThrow(/row-level security/);
    expect(await as(ADA, "upload_update", "update storage.objects set name = 'x' where bucket_id = 'published' returning name")).toEqual([]);
  });
  it("the change stops when something is published already, as its file would stay behind in the public bucket", async () => {
    const old = new PGlite();
    await old.exec(SUPABASE);
    for (const m of BEFORE) await old.exec(step(m));
    await old.exec(`insert into auth.users (id) values ('${ADA}'); insert into public.profiles (id, name, open) values ('${ADA}', 'Ada', true); insert into public.themes (owner, name, file, bytes) values ('${ADA}', 'Night', '${file(1)}', 100);`);
    await expect(old.exec(step("20261221000000_published_files"))).rejects.toThrow(/published already/);
  }, 60000);
});
