// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import adminSql from "./migrations/20261216150000_admin.sql?raw";
import sql from "./migrations/20261216180000_visits.sql?raw";
import type { Numbers } from "./functions/_shared/admin";

const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; rv:140.0) Gecko/20100101 Firefox/140.0", SAFARI = "Mozilla/5.0 (Macintosh) Version/26.0 Safari/605.1.15";
const NEW = "11111111-1111-4111-8111-111111111111", OLD = "21111111-1111-4111-8111-111111111111";

describe("counting the website's visitors", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin;
      create schema auth; create table auth.users (id uuid primary key, email text, created_at timestamptz, last_sign_in_at timestamptz);
      create table auth.sessions (user_id uuid, updated_at timestamptz, refreshed_at timestamp);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
      create table public.profiles (id uuid primary key, name text, username text); create table public.themes (id int, hidden text); create table public.premium (id uuid, until timestamptz);
      grant usage on schema public, auth to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
    await db.exec(adminSql);
    await db.exec(sql);
    await db.exec(`insert into auth.users values ('${NEW}', 'new@example.com', now(), now()), ('${OLD}', 'old@example.com', now() - interval '40 days', now())`);
  }, 60000);
  const visit = async (ip: string | null, agent: string | null = FIREFOX, uid = "", more: object = {}) => {
    await db.query("select set_config('request.headers', $1, false), set_config('request.uid', $2, false)", [JSON.stringify({ origin: "https://qloudui.com", ...(ip && { "cf-connecting-ip": ip }), ...(agent && { "user-agent": agent }), ...more }), uid]);
    await db.exec(`set role ${uid ? "authenticated" : "anon"}`);
    try { await db.exec("select public.count_visit()"); } finally { await db.exec("reset role"); }
  };
  const read = async () => (await db.query<{ n: Numbers }>("select public.admin_numbers('[]') as n")).rows[0].n, today = async () => { const n = await read(); return n.site![n.today]; };

  it("counts a person once a day, and says who made an account and who had one", async () => {
    expect((await read()).site).toEqual({});
    await visit("203.0.113.5"); await visit("203.0.113.5"); // the landing page, then the app
    expect(await today()).toEqual([1, 0, 0]);
    await visit("203.0.113.5", SAFARI); // another computer in the same home
    await visit("203.0.113.5", FIREFOX, NEW); // the first one makes an account
    await visit("203.0.113.5", FIREFOX); // and signs out again
    await visit("198.51.100.7", FIREFOX, OLD);
    expect(await today()).toEqual([3, 1, 1]);
  });

  it("a home on IPv6 is one, however its computer changes its own half of the address", async () => {
    await visit("2001:db8:1:2::aaaa"); await visit("2001:db8:1:2:9:8:7:6"); await visit("2001:db8:1:3::aaaa");
    expect((await today())[0]).toBe(5);
  });

  it("leaves out robots, other websites, and an address the caller wrote", async () => {
    for (const a of ["Googlebot/2.1", "Mozilla/5.0 HeadlessChrome/140.0", null]) await visit("192.0.2.1", a);
    for (const origin of ["https://example.com", "https://qloudui.com.example.com", "http://tauri.localhost", null]) await visit("192.0.2.1", FIREFOX, "", { origin });
    await visit(null, FIREFOX, "", { "x-forwarded-for": "192.0.2.99" });
    await visit("203.0.113.5", FIREFOX, "", { "x-forwarded-for": "192.0.2.99" });
    expect((await today())[0]).toBe(5);
  });

  it("one address can't run the count up without end", async () => {
    for (let i = 0; i < 230; i++) await visit("192.0.2.50", `Mozilla/5.0 made-up/${i}`);
    expect((await today())[0]).toBe(205);
    await visit("192.0.2.50", "Mozilla/5.0 made-up/3", OLD); // someone already counted there can still sign in
    expect(await today()).toEqual([205, 1, 2]);
  }, 30000);

  it("a whole IPv6 connection has that limit too, not each of its homes, and a flood stops at a fixed size", async () => {
    await db.exec("begin");
    for (let i = 0; i < 230; i++) await visit(`2001:db8:9:${i.toString(16)}::1`);
    expect((await today())[0]).toBe(405);
    await db.exec("insert into public.site_today select (now() at time zone 'Europe/Rome')::date, sha256(int4send(i)), sha256(int4send(i)), false, false from generate_series(1, 200000) i");
    await visit("198.51.100.200");
    expect((await today())[0]).toBe(200405);
    await db.exec("rollback");
  }, 60000);

  it("keeps no address, browser or account, and a day that's over leaves only its totals", async () => {
    const all = async () => JSON.stringify([(await db.query("select * from public.site_days")).rows, (await db.query("select day::text, encode(who, 'escape') as who, encode(home, 'escape') as home, signed, made from public.site_today")).rows]);
    const now = await all();
    for (const s of ["203.0.113", "Firefox", "Safari", NEW, OLD]) expect(now).not.toContain(s);
    await db.exec("update public.site_days set day = day - 1; update public.site_today set day = day - 1"); // yesterday's visits, before anyone came today
    const { site, today: day } = await read(), yesterday = Object.keys(site!)[0];
    expect([Object.values(site!), yesterday < day]).toEqual([[[205, 1, 2]], true]);
    await visit("203.0.113.5");
    expect((await read()).site).toEqual({ [yesterday]: [205, 1, 2], [day]: [1, 0, 0] });
    expect((await db.query("select (select count(*)::int from public.site_today) as codes, (select count(*)::int from public.site_days where salt is not null) as salts")).rows[0]).toEqual({ codes: 1, salts: 1 });
  });

  it("a day closes by itself when nobody comes the next day, and the open one stays open", async () => {
    await db.exec("select public.close_site_days()");
    const before = (await read()).site!;
    await db.exec("update public.site_days set day = day - 3; update public.site_today set day = day - 3; select public.close_site_days()");
    expect(Object.values((await read()).site!)).toEqual(Object.values(before));
    expect((await db.query("select (select count(*)::int from public.site_today) as codes, (select count(*)::int from public.site_days where salt is not null) as salts")).rows[0]).toEqual({ codes: 0, salts: 0 });
  });

  it("nobody but the server reads the counts, and the admin function's numbers stay closed", async () => {
    for (const role of ["anon", "authenticated"]) for (const q of ["select * from public.site_days", "select * from public.site_today", "insert into public.site_days (day) values ('2026-01-01')", "select public.admin_numbers('[]')", "select public.admin_counts('[]')", "select public.close_site_days()"]) {
      await db.exec(`set role ${role}`);
      await expect(db.exec(q)).rejects.toThrow(/permission denied/);
      await db.exec("reset role");
    }
    await db.exec("set role service_role");
    expect((await read()).accounts).toBe(2);
    await db.exec("reset role");
  });
});
