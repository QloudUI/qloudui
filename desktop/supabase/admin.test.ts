// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import sql from "./migrations/20261216150000_admin.sql?raw";
import { admin, SOCIALS, type Keeper, type Numbers } from "./functions/_shared/admin";

const post = (token: string, body?: object, method = "POST") => new Request("https://x.supabase.co/functions/v1/admin", { method, headers: token ? { authorization: `Bearer ${token}` } : {}, ...(body && { body: JSON.stringify(body) }) });
const NOWHERE = { code: "NOT_FOUND", message: "Requested function was not found" }; // word for word what Supabase says for a function that isn't there
const KEYS: Record<string, string> = { DISCORD_BOT_TOKEN: "k-bot", YOUTUBE_API_KEY: "k-yt", X_BEARER_TOKEN: "k-x", META_PAGE_TOKEN: "k-meta" };
const SITES: Record<string, object> = {
  "public.api.bsky.app": { followersCount: 4, postsCount: 2 },
  "discord.com": { approximate_member_count: 5 },
  "www.googleapis.com": { items: [{ statistics: { subscriberCount: "12", videoCount: "3" } }] },
  "api.x.com": { data: { public_metrics: { followers_count: 7, tweet_count: 9 } } },
  "graph.facebook.com": { followers_count: 20, published_posts: { summary: { total_count: 6 } }, instagram_business_account: { followers_count: 31, media_count: 8 } },
};

async function run(req: Request, { env = {}, sites = SITES }: { env?: Record<string, string>; sites?: Record<string, object> } = {}) {
  const rpc = vi.fn(async (_: string, __: { fresh: unknown }) => ({ data: { today: "2026-12-16" }, error: null as unknown }));
  const ask = vi.fn(async (url: string | URL | Request, _?: RequestInit) => { const a = sites[new URL(String(url)).host]; return a ? new Response(JSON.stringify(a)) : new Response("down", { status: 503 }); });
  const people: Record<string, object> = { boss: { app_metadata: { role: "admin" } }, member: { app_metadata: { provider: "email" } }, liar: { app_metadata: {}, user_metadata: { role: "admin" }, role: "admin" } };
  const db = { auth: { getUser: async (jwt: string) => (people[jwt] ? { data: { user: people[jwt] }, error: null } : { data: { user: null }, error: new Error("bad token") }) }, rpc } as unknown as Keeper;
  const res = await admin(req, db, (k) => env[k], ask as unknown as typeof fetch);
  return { status: res.status, body: res.status === 200 && req.method === "OPTIONS" ? null : await res.json().catch(() => null), rpc, ask };
}

describe("the admin function", () => {
  it("doesn't exist for anyone but an admin, and asks nobody anything for them", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const req of [post(""), post("made-up"), post("member"), post("liar"), post("member", { typed: { name: "x", people: 1, posts: 1 } }), post("boss", undefined, "GET")]) {
      const r = await run(req, { env: KEYS });
      expect([r.status, r.body]).toEqual([404, NOWHERE]);
      expect(r.rpc).not.toHaveBeenCalled();
      expect(r.ask).not.toHaveBeenCalled();
    }
  });

  it("reads every site it has a key for, and keeps the keys out of the addresses", async () => {
    const r = await run(post("boss"), { env: KEYS }), fresh = r.rpc.mock.calls[0][1].fresh as { name: string }[];
    expect(Object.fromEntries(fresh.map(({ name, ...c }) => [name, c]))).toEqual({
      bluesky: { people: 4, posts: 2, typed: false }, discord: { people: 5, posts: null, typed: false }, youtube: { people: 12, posts: 3, typed: false },
      x: { people: 7, posts: 9, typed: false }, facebook: { people: 20, posts: 6, typed: false }, instagram: { people: 31, posts: 8, typed: false },
    });
    expect((r.body as Numbers).live).toEqual(["bluesky", "discord", "youtube", "x", "facebook", "instagram"]);
    expect((r.body as Numbers).silent).toEqual([]);
    for (const [url] of r.ask.mock.calls) expect(String(url)).not.toMatch(/k-/);
  });

  it("without keys reads only Bluesky, and a site that's down or answers nonsense never becomes a 0", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(((await run(post("boss"))).body as Numbers).live).toEqual(["bluesky"]);
    const r = await run(post("boss"), { env: KEYS, sites: { "discord.com": { approximate_member_count: 5 }, "api.x.com": { errors: [{}] }, "www.googleapis.com": { items: [] } } });
    expect(r.rpc.mock.calls[0][1].fresh).toEqual([{ name: "discord", people: 5, posts: null, typed: false }]);
    expect((r.body as Numbers).silent).toEqual(["bluesky", "youtube", "x", "facebook", "instagram"]);
  });

  it("a key pasted with a line break in it never gets to the log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const db = { auth: { getUser: async () => ({ data: { user: { app_metadata: { role: "admin" } } }, error: null }) }, rpc: async () => ({ data: {}, error: null }) } as unknown as Keeper;
    const res = await admin(post("boss"), db, () => "SECRET1\nSECRET2", (async (_: string, o: RequestInit) => { new Headers(o.headers); throw new TypeError(`Invalid header value: ${JSON.stringify(o.headers)}`); }) as unknown as typeof fetch);
    expect(res.status).toBe(200);
    expect(log).toHaveBeenCalled();
    expect(JSON.stringify(log.mock.calls) + (await res.text())).not.toContain("SECRET");
  });

  it("keeps numbers typed for an account, and refuses anything else", async () => {
    const ok = await run(post("boss", { typed: { name: "reddit", people: 12, posts: null } }));
    expect(ok.rpc.mock.calls[0][1].fresh).toEqual([{ name: "reddit", people: 12, posts: null, typed: true }]);
    expect(ok.ask).not.toHaveBeenCalled();
    for (const typed of [{ name: "active", people: 1, posts: 1 }, { name: "reddit", people: -1, posts: 1 }, { name: "reddit", people: 1.5, posts: 1 }, { name: "reddit", people: "", posts: 1 }, { name: "reddit", people: 1 }, { name: "reddit", people: " ", posts: 1 }, { name: "reddit", people: "1e3", posts: 1 }, { name: "reddit", people: null, posts: null }, { name: "bluesky", people: 9, posts: 9 }]) {
      const r = await run(post("boss", { typed }));
      expect([r.status, r.rpc.mock.calls.length]).toEqual([400, 0]);
    }
  });
});

const id = (n: number) => `${n}${"1111111-1111-4111-8111-111111111111"}`;
describe("the admin table and its database function", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin;
      create schema auth; create table auth.users (id uuid primary key, email text, created_at timestamptz, last_sign_in_at timestamptz);
      create table auth.sessions (user_id uuid, updated_at timestamptz, refreshed_at timestamp);
      create table public.profiles (id uuid primary key, name text, username text); create table public.themes (id int, hidden text); create table public.premium (id uuid, until timestamptz);
      grant usage on schema public to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;`);
    await db.exec(sql);
    await db.exec(`insert into auth.users values
        ('${id(1)}', 'a@example.com', '2026-12-10T23:30:00Z', now()), ('${id(2)}', 'b@example.com', '2026-12-11T09:00:00Z', now() - interval '60 days'),
        ('${id(3)}', 'c@example.com', '2026-12-11T10:00:00Z', now() - interval '60 days'), ('${id(4)}', 'never@example.com', '2026-12-11T10:00:00Z', null);
      insert into auth.sessions values ('${id(3)}', now() - interval '60 days', (now() at time zone 'utc') - interval '2 days');
      insert into public.profiles values ('${id(1)}', 'Ada', 'ada'), ('${id(2)}', 'Bo', null);
      insert into public.premium values ('${id(1)}', now() + interval '9 days'), ('${id(2)}', now() - interval '1 day');`);
  }, 60000);
  const numbers = async (fresh: object[] = []) => (await db.query<{ n: Numbers }>("select public.admin_numbers($1) as n", [JSON.stringify(fresh)])).rows[0].n;

  it("is closed to every account, signed in or not: the table and the function", async () => {
    for (const role of ["anon", "authenticated"]) for (const q of ["select * from public.admin_readings", "insert into public.admin_readings (day, name) values ('2026-12-01', 'x')", "select public.admin_numbers('[]')"]) {
      await db.exec(`set role ${role}`);
      await expect(db.exec(q)).rejects.toThrow(/permission denied/);
      await db.exec("reset role");
    }
    await db.exec("set role service_role");
    expect((await numbers()).accounts).toBe(3);
    await db.exec("reset role");
  });

  it("counts accounts by Italian day, who is active, and who has premium, without an email address", async () => {
    const n = await numbers();
    expect(n.accounts).toBe(3); // the one who never signed in isn't one
    expect(n.joined).toEqual({ "2026-12-11": 3 }); // 23:30 UTC on the 10th is the 11th in Italy
    expect(n.premium.map((p) => p.name)).toEqual(["Bo", "ada"]);
    expect(n.readings.find((r) => r.name === "active")).toMatchObject({ day: n.today, people: 2, typed: false });
    expect(n.readings.find((r) => r.name === "premium")).toMatchObject({ people: 1 });
    expect(JSON.stringify(n)).not.toContain("@");
  });

  it("keeps one reading a day, and one a month once it's older than last month", async () => {
    await numbers([{ name: "x", people: 3, posts: 1, typed: false }]);
    const n = await numbers([{ name: "x", people: 4, posts: 1, typed: false }, { name: "reddit", people: 8, posts: null, typed: true }]);
    expect(n.readings.filter((r) => r.name === "x")).toEqual([{ day: n.today, name: "x", people: 4, posts: 1, typed: false }]);
    expect(n.readings.find((r) => r.name === "reddit")).toMatchObject({ people: 8, posts: null, typed: true });
    await db.exec(`insert into public.admin_readings (day, name, people) select (date_trunc('month', now()) - interval '3 months')::date + g, 'x', g from generate_series(0, 20) g`);
    const old = (await numbers()).readings.filter((r) => r.name === "x" && r.day !== n.today);
    expect(old.map((r) => [r.day.slice(8), r.people])).toEqual([["21", 20]]);
    await expect(numbers([{ name: "x", people: -1, posts: 0, typed: true }])).rejects.toThrow();
  });

  it("hands over what Premium cost and the open reports, and leaves them out when the ledger isn't there", async () => {
    const mk = (fail: boolean) => ({ auth: { getUser: async () => ({ data: { user: { app_metadata: { role: "admin" } } }, error: null }) }, rpc: async (name: string) => (name === "admin_numbers" ? { data: { today: "2026-12-27", readings: [] }, error: null } : fail ? { data: null, error: new Error("no such function") } : { data: name === "admin_ai" ? { today: 1.5, month: 9, top: [] } : name === "admin_reports" ? [{ theme: "t", name: "Sunset", reports: 2 }] : [{ kind: "answer", id: "a" }], error: null }) }) as unknown as Keeper;
    const ok = await (await admin(post("boss"), mk(false), (k) => ({ QLOUDY_DAY_USD: "4" })[k], (async () => new Response("{}", { status: 503 })) as unknown as typeof fetch)).json();
    expect([ok.ai, ok.reports]).toEqual([{ today: 1.5, month: 9, top: [], cap: { day: 4, memberDay: 60, memberMonth: 15 } }, [{ theme: "t", name: "Sunset", reports: 2 }]]);
    expect(ok.flags).toEqual([{ kind: "answer", id: "a" }]);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const none = await (await admin(post("boss"), mk(true), () => undefined, (async () => new Response("{}", { status: 503 })) as unknown as typeof fetch)).json();
    expect(none).not.toHaveProperty("ai"); expect(none).not.toHaveProperty("reports"); expect(none).not.toHaveProperty("flags");
  });

  it("every account on the list has a name the table takes", () => { for (const s of SOCIALS) expect(s).toMatch(/^[a-z]{1,20}$/); });
});

describe("taking something down (audit B-01)", () => {
  const T = "33333333-3333-4333-8333-333333333333", ADA = "11111111-1111-4111-8111-111111111111", PIC = `${ADA}/${T}.cover.jpg`;
  async function down(token: string, body: object, answer: { data: unknown; error: unknown } = { data: [PIC], error: null }, removeFails = false) {
    const rpc = vi.fn(async (_: string, __: object) => answer), remove = vi.fn(async (_: string[]) => ({ error: removeFails ? new Error("x") : null })), from = vi.fn((_: string) => ({ remove }));
    const people: Record<string, object> = { boss: { app_metadata: { role: "admin" } }, member: { app_metadata: {} } };
    const db = { auth: { getUser: async (jwt: string) => (people[jwt] ? { data: { user: people[jwt] }, error: null } : { data: { user: null }, error: new Error("bad") }) }, rpc, storage: { from } } as unknown as Keeper;
    const res = await admin(post(token, body), db, () => undefined, vi.fn() as unknown as typeof fetch);
    return { status: res.status, body: await res.json(), rpc, remove, from };
  }
  it("hides the theme with its reason, then deletes its public pictures", async () => {
    const r = await down("boss", { takeDown: { theme: T, why: " Copied. " } });
    expect([r.status, r.body]).toEqual([200, { done: true, files: 1 }]);
    expect(r.rpc).toHaveBeenCalledWith("take_down", { what: T, why: "Copied." });
    expect(r.from).toHaveBeenCalledWith("themes"); expect(r.remove).toHaveBeenCalledWith([PIC]);
  });
  it("takes off a photo", async () => {
    const r = await down("boss", { clearPicture: { who: ADA, part: "avatar" } }, { data: `${ADA}/x.jpg`, error: null });
    expect(r.status).toBe(200); expect(r.rpc).toHaveBeenCalledWith("clear_picture", { who: ADA, part: "avatar" }); expect(r.remove).toHaveBeenCalledWith([`${ADA}/x.jpg`]);
  });
  it("is there for an admin alone", async () => {
    for (const token of ["", "member", "made-up"]) {
      const r = await down(token, { takeDown: { theme: T, why: "x" } });
      expect([r.status, r.body]).toEqual([404, NOWHERE]); expect(r.rpc).not.toHaveBeenCalled(); expect(r.remove).not.toHaveBeenCalled();
    }
  });
  it("refuses what it can't read, and deletes nothing outside someone's own folder", async () => {
    for (const body of [{ takeDown: { theme: "nope", why: "x" } }, { takeDown: { theme: T, why: "  " } }, { takeDown: { theme: T, why: "x".repeat(301) } }, { clearPicture: { who: ADA, part: "bio" } }]) {
      const r = await down("boss", body); expect(r.status).toBe(400); expect(r.rpc).not.toHaveBeenCalled();
    }
    const odd = await down("boss", { takeDown: { theme: T, why: "x" } }, { data: ["../../etc", "x", PIC], error: null });
    expect(odd.remove).toHaveBeenCalledWith([PIC]);
  });
  it("says when the theme isn't there, the database failed, or the files stayed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await down("boss", { takeDown: { theme: T, why: "x" } }, { data: null, error: null })).status).toBe(404);
    expect((await down("boss", { takeDown: { theme: T, why: "x" } }, { data: null, error: { message: "down" } })).status).toBe(500);
    const kept = await down("boss", { takeDown: { theme: T, why: "x" } }, undefined, true);
    expect(kept.status).toBe(500); expect(kept.body.error).toMatch(/hidden, but/);
    const photo = await down("boss", { clearPicture: { who: ADA, part: "avatar" } }, { data: PIC, error: null }, true); // asking again can't work: the profile no longer names the file
    expect(photo.status).toBe(500); expect(photo.body.error).toContain(PIC);
  });
});
