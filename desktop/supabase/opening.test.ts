// @vitest-environment node
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import sql from "./migrations/20270101000000_opening.sql?raw";
import page from "../../opening/ask.js?raw";

// the countdown's three questions: what is kept, what is refused, and that nobody but the owners reads it
let db: PGlite;
const clock = (at: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(at) }); // the database reads the time from here too, so this file still passes in February
afterAll(() => { vi.useRealTimers(); });
beforeAll(async () => {
  clock("2026-12-30T12:00:00Z");
  db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; grant usage on schema public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;
    create table public.site_days (day date primary key, salt uuid); revoke all on public.site_days from anon, authenticated;
    create function public.close_site_days() returns void language sql as $$ select $$; revoke execute on function public.close_site_days() from public, anon, authenticated;`);
  await db.exec(sql);
}, 60000);
const say = async (asked: string, said: string, ip: string | null = "203.0.113.5", origin = "https://qloudui.com") => {
  await db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ origin, ...(ip && { "cf-connecting-ip": ip }) })]);
  await db.exec("set role anon");
  try { await db.query("select public.opening_say(question => $1, answer => $2)", [asked, said]); } finally { await db.exec("reset role"); }
};
const kept = async () => (await db.query<{ asked: string; said: string }>("select asked, said from public.opening_answers order by id")).rows.map((r) => `${r.asked}: ${r.said}`);

it("keeps the answers the page offers, and nothing about who gave them", async () => {
  await say("waiting", "yes"); await say("look", "blue-hour"); await say("wish", "  Hide on Mondays ☁  ");
  expect(await kept()).toEqual(["waiting: yes", "look: blue-hour", "wish: Hide on Mondays ☁"]);
  expect((await db.query("select * from public.opening_answers limit 1")).fields.map((f) => f.name)).toEqual(["id", "day", "asked", "said"]);
  for (const id of [...page.matchAll(/\['([a-z-]+)', T\(/g)].map((m) => m[1]).filter((id) => id !== "file")) await say(["yes", "curious", "friend"].includes(id) ? "waiting" : "look", id); // the page and the table know the same ones
  expect((await kept()).length).toBe(12);
});
it("refuses what the page can't send", async () => {
  const before = (await kept()).length;
  for (const [asked, said] of [["waiting", "no"], ["look", "x"], ["other", "yes"], ["wish", "   "], ["wish", "a".repeat(281)]]) await expect(say(asked, said), `${asked} ${said.slice(0, 9)}`).rejects.toThrow();
  await say("waiting", "yes", null); await say("waiting", "yes", "203.0.113.6", "https://example.com");
  expect((await kept()).length).toBe(before);
});
it("stops one address after 60 a day, not the next one", async () => {
  const before = (await kept()).length;
  for (let i = 0; i < 65; i++) await say("waiting", "curious", "198.51.100.7");
  await say("waiting", "curious", "198.51.100.8");
  expect((await kept()).length - before).toBe(61);
});
it("lets no visitor read them", async () => {
  for (const role of ["anon", "authenticated"]) for (const t of ["opening_answers", "opening_senders"]) {
    await db.exec(`set role ${role}`);
    try { await expect(db.query(`select * from public.${t}`)).rejects.toThrow(/permission denied/); } finally { await db.exec("reset role"); }
  }
});
it("deletes by itself what the privacy page says goes: the sender codes every night, the answers after 31 March 2027", async () => {
  const count = async (t: string) => (await db.query<{ n: number }>(`select count(*)::int n from public.${t}`)).rows[0].n, answers = await count("opening_answers");
  await db.query("select public.prune_opening()");
  expect([await count("opening_senders") > 0, await count("opening_answers")]).toEqual([true, answers]); // still the same day
  clock("2026-12-30T23:10:00Z"); await db.query("select public.prune_opening()"); // ten past midnight in Italy
  expect([await count("opening_senders"), await count("opening_answers")]).toEqual([0, answers]);
  clock("2027-01-03T12:00:00Z"); await say("waiting", "yes"); // it's open everywhere: nothing is kept any more
  clock("2027-03-31T21:10:00Z"); await db.query("select public.prune_opening()");
  expect(await count("opening_answers")).toBe(answers);
  clock("2027-03-31T22:10:00Z"); await db.query("select public.prune_opening()");
  expect(await count("opening_answers")).toBe(0);
  await db.exec("set role anon"); try { await expect(db.query("select public.prune_opening()")).rejects.toThrow(/permission denied/); } finally { await db.exec("reset role"); }
});
