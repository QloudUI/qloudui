// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import adminSql from "./migrations/20261216150000_admin.sql?raw";
import sql from "./migrations/20261216180000_visits.sql?raw";
import details from "./migrations/20261216210000_visit_details.sql?raw";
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
    await db.exec(details);
    await db.exec(`insert into auth.users values ('${NEW}', 'new@example.com', now(), now()), ('${OLD}', 'old@example.com', now() - interval '40 days', now())`);
  }, 60000);
  const visit = async (ip: string | null, agent: string | null = FIREFOX, uid = "", more: object = {}, args: (string | null)[] = []) => {
    await db.query("select set_config('request.headers', $1, false), set_config('request.uid', $2, false)", [JSON.stringify({ origin: "https://qloudui.com", ...(ip && { "cf-connecting-ip": ip }), ...(agent && { "user-agent": agent }), ...more }), uid]);
    await db.exec(`set role ${uid ? "authenticated" : "anon"}`);
    try { await db.query(`select public.count_visit(${args.map((_, i) => `$${i + 1}`).join(", ")})`, args); } finally { await db.exec("reset role"); }
  };
  const read = async () => (await db.query<{ n: Numbers }>("select public.admin_numbers('[]') as n")).rows[0].n, today = async () => { const n = await read(); return n.site![n.today]; };

  it("counts a person once a day, and says who made an account and who had one", async () => {
    expect((await read()).site).toEqual({});
    await visit("203.0.113.5"); await visit("203.0.113.5"); // the landing page, then the app
    expect(await today()).toEqual([1, 0, 0, 0]);
    await visit("203.0.113.5", SAFARI); // another computer in the same home
    await visit("203.0.113.5", FIREFOX, NEW); // the first one makes an account
    await visit("203.0.113.5", FIREFOX); // and signs out again
    await visit("198.51.100.7", FIREFOX, OLD);
    expect(await today()).toEqual([3, 1, 1, 0]);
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
    expect(await today()).toEqual([205, 1, 2, 0]);
  }, 30000);

  it("a whole IPv6 connection has that limit too, not each of its homes, and a flood stops at a fixed size", async () => {
    await db.exec("begin");
    for (let i = 0; i < 230; i++) await visit(`2001:db8:9:${i.toString(16)}::1`);
    expect((await today())[0]).toBe(405);
    await db.exec("insert into public.site_today select (now() at time zone 'Europe/Rome')::date, sha256(int4send(i)), sha256(int4send(i)), false, false, true, 'instagram', 'windows', 'IT', 12 from generate_series(1, 200000) i");
    await visit("198.51.100.200");
    expect((await today())[0]).toBe(200405);
    await db.exec("rollback");
  }, 60000);

  it("keeps no address, browser or account, and a day that's over leaves only its totals", async () => {
    const all = async () => JSON.stringify([(await db.query("select * from public.site_days")).rows, (await db.query("select *, encode(who, 'escape') as who, encode(home, 'escape') as home from public.site_today")).rows]);
    const now = await all();
    for (const s of ["203.0.113", "Firefox", "Safari", NEW, OLD]) expect(now).not.toContain(s);
    await db.exec("update public.site_days set day = day - 1; update public.site_today set day = day - 1"); // yesterday's visits, before anyone came today
    const { site, today: day } = await read(), yesterday = Object.keys(site!)[0];
    expect([Object.values(site!), yesterday < day]).toEqual([[[205, 1, 2, 0]], true]);
    await visit("203.0.113.5");
    expect((await read()).site).toEqual({ [yesterday]: [205, 1, 2, 0], [day]: [1, 0, 0, 0] });
    expect((await db.query("select (select count(*)::int from public.site_today) as codes, (select count(*)::int from public.site_days where salt is not null) as salts")).rows[0]).toEqual({ codes: 1, salts: 1 });
  });

  it("a day closes by itself when nobody comes the next day, and the open one stays open", async () => {
    await db.exec("select public.close_site_days()");
    const before = (await read()).site!;
    await db.exec("update public.site_days set day = day - 3; update public.site_today set day = day - 3; select public.close_site_days()");
    expect(Object.values((await read()).site!)).toEqual(Object.values(before));
    expect((await db.query("select (select count(*)::int from public.site_today) as codes, (select count(*)::int from public.site_days where salt is not null) as salts")).rows[0]).toEqual({ codes: 0, salts: 0 });
  });

  const split = async (kind: string) => Object.fromEntries((await read()).split!.filter((r) => r[1] === kind).map((r) => [r[2], r[4] ? [r[3], r[4]] : r[3]]));

  it("knows the channel from the link's word or the website before, and keeps the first one of the day", async () => {
    await db.exec("truncate public.site_today; truncate public.site_days; truncate public.site_months");
    const from = (ip: number, tag: string | null, site: string | null, uid = "", page = "home") => visit(`198.51.100.${ip}`, FIREFOX, uid, {}, [page, tag, site]);
    await from(1, "tiktok", null); await from(1, null, "www.google.com"); // came back through Google, still TikTok's
    await from(2, null, "qloudui.com"); await from(2, null, "old.reddit.com"); // no channel first, then one
    await from(3, "made-up", "news.ycombinator.com"); await from(4, "nonsense", null); await from(5, null, "a-blog.example");
    await from(6, null, "accounts.google.com", NEW, "app"); // back from the Google sign-in
    await from(7, "INSTAGRAM", null, OLD, "app");
    expect(await split("source")).toEqual({ tiktok: 1, reddit: 1, hackernews: 1, direct: [2, 1], other: 1, instagram: 1 });
    expect(await today()).toEqual([7, 1, 1, 2]);
  });

  it("names every channel by its website, its app and its word", async () => {
    const names = { instagram: "l.instagram.com instagram com.instagram.android", facebook: "lm.facebook.com m.facebook.com", threads: "l.threads.com threads.net", x: "x t.co x.com twitter.com", reddit: "reddit.com com.reddit.frontpage", tiktok: "www.tiktok.com com.zhiliaoapp.musically",
      youtube: "youtu.be m.youtube.com", linkedin: "lnkd.in com.linkedin.android", pinterest: "it.pinterest.com pin.it", bluesky: "bsky.app go.bsky.app", discord: "discord.com ptb.discordapp.com", whatsapp: "web.whatsapp.com wa.me", github: "github.com", producthunt: "www.producthunt.com", hackernews: "news.ycombinator.com",
      search: "google.com www.google.co.uk www.bing.com duckduckgo.com search.brave.com com.google.android.googlequicksearchbox", ai: "chatgpt.com gemini.google.com claude.ai www.perplexity.ai", other: "netflix.com max.com mail.google.com reddits.example box.com" };
    for (const [channel, all] of Object.entries(names)) for (const v of all.split(" ")) expect([v, (await db.query<{ c: string }>("select public.site_channel($1) as c", [v])).rows[0].c]).toEqual([v, channel]);
  });

  it("notes the kind of device, the country and the hour, and keeps them as a month's totals without the codes", async () => {
    await db.exec("truncate public.site_today; truncate public.site_days");
    const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) Mobile/15E148", ANDROID = "Mozilla/5.0 (Linux; Android 16) Mobile";
    await visit("198.51.100.1", IPHONE, "", { "cf-ipcountry": "IT" }, ["home", "x", null]); await visit("198.51.100.2", ANDROID, "", { "cf-ipcountry": "IT" }, ["home", "x", null]);
    await visit("198.51.100.3", SAFARI, NEW, { "cf-ipcountry": "T1" }, ["app", "x", null]); await visit("198.51.100.4", FIREFOX, "", { "cf-ipcountry": "<b>" });
    const want = [{ iphone: 1, android: 1, mac: 1, windows: 1 }, { IT: 2, XX: 2 }, { x: [3, 1], direct: 1 }], seen = async () => [await split("device"), await split("country"), await split("source")];
    expect(await seen()).toEqual(want);
    expect(Object.values(await split("hour"))).toEqual([4]);
    const month = (await read()).split![0][0];
    expect(month).toBe((await read()).today.slice(0, 7));
    // two days close into the same month, and today's are added to them
    await db.exec("update public.site_days set day = '2026-01-10'; update public.site_today set day = '2026-01-10'; select public.close_site_days()");
    await visit("198.51.100.1", IPHONE, "", { "cf-ipcountry": "IT" }, ["home", "x", null]);
    await db.exec("update public.site_days set day = '2026-01-11' where salt is not null; update public.site_today set day = '2026-01-11'; select public.close_site_days(); select public.close_site_days()");
    expect((await db.query("select name, visitors, made from public.site_months where month = '2026-01-01' and kind in ('source', 'country') order by kind, name")).rows).toEqual([{ name: "IT", visitors: 3, made: 0 }, { name: "XX", visitors: 2, made: 0 }, { name: "direct", visitors: 1, made: 0 }, { name: "x", visitors: 4, made: 1 }]);
    expect((await db.query("select count(*)::int as n from public.site_today")).rows).toEqual([{ n: 0 }]);
  });

  it("a visit that lands just as the day closes is gone by the next closing, and never takes the new day's visitors with it", async () => {
    await db.exec("truncate public.site_today; truncate public.site_days");
    await visit("198.51.100.1");
    const late = "insert into public.site_today (day, who, home, signed, made) select day - 1, 'late', 'late', false, false from public.site_today limit 1";
    await db.exec(late); // yesterday is closed already
    await db.exec("select public.close_site_days()");
    expect((await db.query("select count(*)::int as n, bool_and(day = (now() at time zone 'Europe/Rome')::date) as today from public.site_today")).rows).toEqual([{ n: 1, today: true }]);
    await db.exec(`insert into public.site_days (day, salt) select day - 1, gen_random_uuid() from public.site_days; ${late}; select public.close_site_days()`); // yesterday's only visit, written after today's first
    expect(Object.values((await read()).site!).map((v) => v[0])).toEqual([1, 1]);
  });

  it("the pages open before the update still count", async () => {
    await db.exec("truncate public.site_today; truncate public.site_days; truncate public.site_months");
    await visit("198.51.100.9");
    expect([await today(), await split("source")]).toEqual([[1, 0, 0, 0], { direct: 1 }]);
  });

  it("nobody but the server reads the counts, and the admin function's numbers stay closed", async () => {
    for (const role of ["anon", "authenticated"]) for (const q of ["select * from public.site_days", "select * from public.site_today", "insert into public.site_days (day) values ('2026-01-01')", "select public.admin_numbers('[]')", "select public.admin_counts('[]')", "select public.close_site_days()", "select * from public.site_months", "select * from public.site_splits", "insert into public.site_months values ('2026-01-01', 'source', 'x', 1, 1)", "select public.site_channel('x')"]) {
      await db.exec(`set role ${role}`);
      await expect(db.exec(q)).rejects.toThrow(/permission denied/);
      await db.exec("reset role");
    }
    await db.exec("set role service_role");
    expect((await read()).accounts).toBe(2);
    await db.exec("reset role");
  });
});
