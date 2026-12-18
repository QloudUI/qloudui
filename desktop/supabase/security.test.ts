// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

// migrations/20261226000000_security_fixes.sql, and the download rules of a wallpaper's clean preview (20261225000000), on the tables they read
const sql = import.meta.glob<string>("./migrations/*.sql", { query: "?raw", import: "default", eager: true });
const CHAIN = ["20261210000000_community", "20261213000000_discord", "20261213120000_profile_details", "20261213180000_username_privacy", "20261213210000_follows", "20261213230000_discord_members", "20261213235000_who_sees_what",
  "20261214200000_qloudy", "20261216000000_reports", "20261217000000_marketplace", "20261217120000_submissions", "20261219000000_more_links", "20261220000000_library", "20261221000000_published_files",
  "20261223000000_download_operation", "20261223000100_published_download_operation", "20261224000000_wallpaper_uploads", "20261225000000_profile_sky_clean_previews", "20261226000000_security_fixes"];
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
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
const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222", T = "33333333-3333-4333-8333-333333333333", W = "44444444-4444-4444-8444-444444444444";
const T2 = "77777777-7777-4777-8777-777777777777", FACE = `${ADA}/55555555-5555-4555-8555-555555555555.jpg`, SKY = `${ADA}/66666666-6666-4666-8666-666666666666.jpg`;
let db: PGlite;
/** One statement as someone (null: a visitor, "server": the secret key), with storage saying what kind of request it is. Undone after. */
async function as(who: string | null, q: string, doing = "") {
  await db.exec("begin");
  try {
    const role = who === "server" ? "service_role" : who ? "authenticated" : "anon";
    await db.exec(`select set_config('request.jwt.claim.sub', '${who && who !== "server" ? who : ""}', true), set_config('storage.operation', '${doing}', true); set local role ${role};`);
    return (await db.query(q)).rows as Record<string, unknown>[];
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  for (const m of CHAIN) await db.exec(sql[`./migrations/${m}.sql`]);
  await db.exec(`insert into auth.users (id, email) values ('${ADA}', 'a@x.com'), ('${BO}', 'b@x.com');
    insert into public.profiles (id, name, open, avatar, cover) values ('${ADA}', 'Ada', true, '${FACE}', '${SKY}'), ('${BO}', 'Bo', true, null, null);
    insert into public.themes (id, owner, name, file, picture, bytes) values ('${T}', '${ADA}', 'Night', '${ADA}/${T}.crackedui', '${ADA}/${T}.cover.jpg', 100);
    update public.themes set file = '${ADA}/${T2}.crackedui', picture = '${ADA}/${T2}.cover.jpg' where id = '${T}';
    insert into public.themes (id, owner, kind, name, file, picture, bytes) values ('${W}', '${ADA}', 'wallpaper', 'Harbour', '${ADA}/${W}.jpg', '${ADA}/${W}.cover.jpg', 100);
    insert into storage.objects (bucket_id, name) values ('published', '${ADA}/${W}.jpg'), ('published', '${ADA}/${W}.look.jpg');`);
}, 120000);

describe("taking something down without the SQL editor", () => {
  /** Statements as the server, then what the tables say, all undone after. */
  const after = async (doing: string, look: string) => {
    await db.exec("begin");
    try {
      await db.exec("set local role service_role");
      const did = (await db.query(doing)).rows[0] as Record<string, unknown>;
      await db.exec("reset role");
      return { did, now: (await db.query(look)).rows[0] as Record<string, unknown> };
    } finally { await db.exec("rollback"); }
  };
  it("hides a theme with its reason and names every public picture of it, the version before too", async () => {
    const r = await after(`select public.take_down('${T}', '  Copied from someone else.  ') as pics`, `select hidden from public.themes where id = '${T}'`);
    expect(r.now.hidden).toBe("Copied from someone else.");
    expect((r.did.pics as string[]).sort()).toEqual([`${ADA}/${T}.cover.jpg`, `${ADA}/${T2}.cover.jpg`]);
    expect((await as("server", `select public.take_down('${BO}', 'x') as pics`))[0].pics).toBeNull(); // no such theme
  });
  it("takes off a photo or a cover and names its file", async () => {
    const r = await after(`select public.clear_picture('${ADA}', 'avatar') as was`, `select avatar, cover from public.profiles where id = '${ADA}'`);
    expect(r).toEqual({ did: { was: FACE }, now: { avatar: null, cover: SKY } });
    await expect(as("server", `select public.clear_picture('${ADA}', 'bio')`)).rejects.toThrow(/avatar or cover/);
  });
  it("is for the server alone: no account, not even the owner, and no visitor", async () => {
    for (const who of [ADA, BO, null]) {
      await expect(as(who, `select public.take_down('${T}', 'x')`)).rejects.toThrow(/permission denied/);
      await expect(as(who, `select public.clear_picture('${ADA}', 'avatar')`)).rejects.toThrow(/permission denied/);
      await expect(as(who, `select public.prune_qloudy_asks()`)).rejects.toThrow(/permission denied/);
    }
  });
});

describe("limits", () => {
  it("the public bucket takes 2 MB at most now", async () => {
    expect((await db.query("select file_size_limit as most from storage.buckets where id = 'themes'")).rows).toEqual([{ most: 2097152 }]);
  });
  it("old Premium message counts go for everyone, and the last 31 days stay", async () => {
    await db.exec(`begin; insert into public.qloudy_asks (account, asked_at) values ('${ADA}', now() - interval '40 days'), ('${BO}', now() - interval '32 days'), ('${BO}', now() - interval '2 days');`);
    try {
      await db.exec("select public.prune_qloudy_asks()");
      expect((await db.query<{ account: string }>("select account from public.qloudy_asks")).rows).toEqual([{ account: BO }]);
    } finally { await db.exec("rollback"); }
  });
  it("one account follows 200 profiles a day at most", async () => {
    await db.exec("begin");
    try {
      await db.exec(`insert into auth.users (id) select gen_random_uuid() from generate_series(1, 201); insert into public.profiles (id, name, open) select id, 'P', true from auth.users where email is null;
        insert into public.follows (follower, followed) select '${BO}', id from auth.users where email is null limit 200;`);
      await db.exec("savepoint capped");
      await expect(db.exec(`insert into public.follows (follower, followed) values ('${BO}', '${ADA}')`)).rejects.toThrow(/follow limit/);
      await db.exec("rollback to savepoint capped");
      await db.exec(`update public.follows set created_at = now() - interval '25 hours' where follower = '${BO}'; insert into public.follows (follower, followed) values ('${BO}', '${ADA}')`); // the next day
    } finally { await db.exec("rollback"); }
  });
});

describe("a wallpaper's clean preview opens with a plain download only (audit B-17)", () => {
  const looks = (who: string | null, doing: string) => as(who, "select name from storage.objects where bucket_id = 'published' and name like '%.look.jpg'", doing);
  it("for any account, by the name Supabase uses for a download now and the one before", async () => {
    for (const doing of ["object.get_authenticated_info", "storage.object.get_authenticated", "object.get_authenticated"]) expect(await looks(BO, doing)).toEqual([{ name: `${ADA}/${W}.look.jpg` }]);
    expect(await looks(null, "object.get_authenticated_info")).toEqual([]);
  });
  it("never as a list, a link that works without an account, or a request with no name, in either way of naming", async () => {
    for (const op of ["list", "list_v2", "sign", "sign_many", "get_public", "get_public_info", "get_info", "copy", "move", "upload"]) for (const doing of [`storage.object.${op}`, `object.${op}`]) expect(await looks(BO, doing)).toEqual([]);
    expect(await looks(BO, "")).toEqual([]);
  });
  it("stops when the wallpaper is taken down", async () => {
    await db.exec(`begin; select public.take_down('${W}', 'Not a wallpaper of the maker''s own.');`);
    try {
      await db.exec(`select set_config('request.jwt.claim.sub', '${BO}', true), set_config('storage.operation', 'object.get_authenticated_info', true); set local role authenticated;`);
      expect((await db.query("select name from storage.objects where bucket_id = 'published'")).rows).toEqual([]);
    } finally { await db.exec("rollback"); }
  });
});
