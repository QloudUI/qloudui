// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { PREMIUM_CURSORS } from "../src/schema/catalogue";
import { PREMIUM_TEMPLATES } from "../src/schema/theme";
import { EARLY_BIRD } from "../src/badges";

// Premium cursors, and the presents of the New Year countdown: who owns what, and from when
const sql = import.meta.glob<string>("./migrations/*.sql", { query: "?raw", import: "default", eager: true }), step = (name: string) => sql[`./migrations/${name}.sql`];
const [ANN, BEN, CID, DOT] = [1, 2, 3, 4].map((n) => `${n}`.repeat(8) + "-1111-4111-8111-" + `${n}`.repeat(12)), KOI = "cursor-koi-pond", RAIN = "attic-rain", ROME = "2026-12-31T23:00:00Z";
let db: PGlite;
const clock = (at: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(at) }); // the database reads the time from here too
afterAll(() => { vi.useRealTimers(); });
beforeAll(async () => {
  clock("2026-12-28T12:00:00Z");
  db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin;
    alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on sequences to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated; -- as Supabase has it
    create schema auth; create table auth.users (id uuid primary key); create table auth.identities (user_id uuid, provider text, provider_id text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]); create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    create function storage.operation() returns text language sql stable as $$ select '' $$;
    grant usage on schema public, auth to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated;
    create table public.premium (id uuid primary key, until timestamptz not null); create table public.qloudy_asks (account uuid, asked_at timestamptz);
    create table public.themes (id uuid primary key default gen_random_uuid(), owner uuid, kind text, file text); create table public.theme_versions (theme uuid, file text); create table public.submissions (id uuid primary key);
    create function public.is_download() returns boolean language sql as $$ select true $$; create policy "download what you can see" on storage.objects for select to authenticated using (true);
    insert into auth.users select unnest(array['${ANN}', '${BEN}', '${CID}', '${DOT}']::uuid[]);`);
  for (const m of ["20261213000000_discord", "20261220000000_library", "20261228000000_premium_posts", "20261229000000_subscriptions"]) await db.exec(step(m));
  await db.exec(`insert into public.library (account, item, saved, got, got_at) values ('${DOT}', 'look:${KOI}', true, 'free', now()), ('${DOT}', 'look:cursor-cat-paw', false, 'free', now()), ('${CID}', 'look:cursor-sakura', true, null, null)`);
  await db.exec(step("20270102000000_early_birds"));
}, 60000);
const as = async <T,>(who: string | null, q: string): Promise<T> => {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [who ?? ""]); await db.exec(`set role ${who ? "authenticated" : "anon"}`);
  try { return Object.values((await db.query<Record<string, unknown>>(q)).rows[0] ?? {})[0] as T; } finally { await db.exec("reset role"); }
};
type Bird = { number: number; cursor: string; theme: string; opens_at: string; given_at: string | null };
const join = (who: string | null, cursor = KOI, theme = RAIN, opens = ROME) => as<Bird>(who, `select public.join_early(cursor => '${cursor}', theme => '${theme}', opens => '${opens}')`);
const mine = (who: string) => as<Bird | null>(who, "select public.my_early_bird()"), own = (who: string, thing: string) => as<string>(who, `select public.own_item('${thing}')`);
const library = async (who: string) => (await db.query<{ item: string; got: string }>("select item, got from public.library where account = $1 and got is not null order by item", [who])).rows.map((r) => `${r.item} ${r.got}`);
const badges = async (who: string) => (await db.query<{ title: string }>("select title from public.rewards where account = $1", [who])).rows.map((r) => r.title);

describe("Premium cursors", () => {
  it("are the same twenty as in the app, and the presents can be any Premium theme", async () => {
    const all = async (f: string, ids: string[]) => (await db.query<{ ok: boolean }>(`select bool_and(public.${f}(x)) ok from unnest($1::text[]) x`, [ids])).rows[0].ok, n = (f: string) => (step("20270102000000_early_birds").match(new RegExp(`${f}\\(thing[^$]+\\$\\$([^$]+)`))![1].match(/'[a-z0-9-]+'/g) ?? []).length;
    expect([await all("premium_cursor", PREMIUM_CURSORS.map((p) => `cursor-${p}`)), n("premium_cursor"), PREMIUM_CURSORS.length, new Set(PREMIUM_CURSORS).size]).toEqual([true, 20, 20, 20]);
    expect([await all("premium_theme", PREMIUM_TEMPLATES.map((t) => t.metadata.id)), n("premium_theme")]).toEqual([true, PREMIUM_TEMPLATES.length]);
  });
  it("take Premium; the others stay free, and who had one while it was free keeps it", async () => {
    await expect(own(BEN, `look:${KOI}`)).rejects.toThrow(/not paid/); await expect(own(BEN, `theme:${RAIN}`)).rejects.toThrow(/not paid/); await expect(own(CID, "look:cursor-sakura")).rejects.toThrow(/not paid/);
    expect(await own(BEN, "look:cursor-cat-paw")).toBe("free");
    expect([await own(DOT, `look:${KOI}`), await library(DOT)]).toEqual(["gift", ["look:cursor-cat-paw free", `look:${KOI} gift`]]);
  });
  it("don't use up a member's 30 pictures a month", async () => {
    await db.exec(`insert into public.premium values ('${CID}', '2028-01-01'); insert into public.library (account, item, got, got_at) select '${CID}', 'wall:w' || n, 'premium', now() from generate_series(1, 30) n; insert into public.paid_items values ('wall:one-more', 500)`);
    expect(await own(CID, "look:cursor-sakura")).toBe("premium"); await expect(own(CID, "wall:one-more")).rejects.toThrow(/premium limit/);
    expect(await as(CID, "select public.premium_used()->>'wallpapers'")).toBe("30");
    await db.exec(`insert into public.paid_items select 'wall:w' || n, 99 from generate_series(1, 30) n; update public.library set got = 'free' where account = '${CID}' and item like 'wall:w%'`); // the money went back, and they paid again
    await expect(own(CID, "wall:one-more")).rejects.toThrow(/premium limit/); expect(await as(CID, "select public.premium_used()->>'wallpapers'")).toBe("30");
  });
});

describe("signing up on the countdown", () => {
  it("takes an account, gives a number, and lets you change your mind until midnight", async () => {
    await expect(join(null)).rejects.toThrow(/permission denied/);
    expect(await join(ANN)).toMatchObject({ number: 1, cursor: KOI, theme: RAIN, given_at: null });
    expect(await join(ANN, "cursor-diamond", "garden-day")).toMatchObject({ number: 1, cursor: "cursor-diamond", theme: "garden-day" });
    expect((await join(BEN, KOI, RAIN, "2026-12-01T00:00:00Z")).number).toBe(2); // a midnight that is nowhere on Earth
    expect(new Date((await mine(BEN))!.opens_at).toISOString()).toBe("2026-12-31T10:00:00.000Z");
    expect(await mine(CID)).toBeNull(); expect(await library(ANN)).toEqual([]);
  });
  it("offers only Premium cursors and themes", async () => {
    for (const [c, t] of [["cursor-cat-paw", RAIN], [KOI, "nope"], ["", ""]]) await expect(join(CID, c, t)).rejects.toThrow(/not a present/);
    await expect(as(CID, `select public.join_early(null, null, null)`)).rejects.toThrow(/not a present/);
  });
  it("shows nobody else's place, and nobody can write one or hand presents out", async () => {
    expect(await as(CID, "select count(*)::int from public.early_birds")).toBe(0); expect(await as(ANN, "select count(*)::int from public.early_birds")).toBe(1);
    for (const q of ["select count(*) from public.early_birds"]) await expect(as(null, q)).rejects.toThrow(/permission denied/);
    for (const q of ["select public.give_early_birds()", `select public.early_bird_of('${ANN}')`, "select public.premium_cursor('x')", "select nextval('public.early_bird_numbers')", "update public.early_birds set number = 1", "delete from public.early_birds", `insert into public.early_birds (account, number, cursor, theme, opens_at) values ('${CID}', 9, '${KOI}', '${RAIN}', now())`, `insert into public.library values ('${CID}', 'theme:${RAIN}', false, 'gift', now())`])
      await expect(as(CID, q), q).rejects.toThrow(/permission denied/);
  });
  it("hands both over at midnight where they are, once, with the badge", async () => {
    clock("2026-12-31T22:59:00Z"); await db.query("select public.give_early_birds()");
    expect([await library(ANN), await badges(ANN), (await library(BEN)).filter((x) => x.endsWith("gift")), await badges(BEN)]).toEqual([[], [], [`look:${KOI} gift`, `theme:${RAIN} gift`], [EARLY_BIRD]]);
    clock("2026-12-31T23:00:30Z"); expect((await mine(ANN))!.given_at).toBeTruthy(); // looking is enough
    await db.query("select public.give_early_birds()"); await mine(ANN);
    expect([await library(ANN), await badges(ANN)]).toEqual([["look:cursor-diamond gift", "theme:garden-day gift"], [EARLY_BIRD]]);
    expect((await join(ANN, KOI, RAIN)).cursor).toBe("cursor-diamond"); expect(await library(ANN)).toHaveLength(2); // open is open
    expect([await own(ANN, "theme:garden-day"), await own(ANN, "look:cursor-diamond")]).toEqual(["gift", "gift"]); await expect(own(ANN, `look:${KOI}`)).rejects.toThrow(/not paid/);
  });
  it("the badge is for the first 1,000, the presents for everyone who came in time", async () => {
    await db.exec("select setval('public.early_bird_numbers', 1000)");
    expect((await join(CID, "cursor-sakura", RAIN, "2026-12-31T10:00:00Z"))).toMatchObject({ number: 1001 }); expect((await library(CID)).filter((x) => x.endsWith("gift"))).toEqual(["look:cursor-sakura gift", `theme:${RAIN} gift`]); expect(await badges(CID)).toEqual([]);
    clock("2027-01-01T12:00:01Z"); await expect(join(DOT)).rejects.toThrow(/too late/);
  });
  it("a deleted account that is still signed in somewhere can't use up the numbers", async () => {
    const next = async () => Number((await db.query<{ n: string }>("select last_value::text n from public.early_bird_numbers")).rows[0].n), before = await next(); clock("2026-12-28T12:00:00Z");
    for (let i = 0; i < 3; i++) await expect(as("99999999-1111-4111-8111-999999999999", `select public.join_early('${KOI}', '${RAIN}', '${ROME}')`)).rejects.toThrow(/sign in/);
    expect(await next()).toBe(before);
  });
  it("goes with the account", async () => {
    await db.exec(`delete from auth.users where id = '${BEN}'`); expect((await db.query("select 1 from public.early_birds where account = $1", [BEN])).rows).toEqual([]);
  });
});
