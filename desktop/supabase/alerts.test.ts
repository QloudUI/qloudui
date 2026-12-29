// @vitest-environment node
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import sql from "./migrations/20270105000000_alerts.sql?raw";
import { alerts, type Mail } from "./functions/_shared/alerts";

// migrations/20270105000000_alerts.sql and functions/_shared/alerts.ts: which emails go out to us, and that each goes once
const KEYS: Record<string, string> = { ALERT_MAIL: "us@example.com", ALERT_MAIL_PASSWORD: "made up" };
let db: PGlite, went: Mail[], broken: boolean;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;
    create schema cron; create table cron.job (name text, at text, does text); create function cron.schedule(a text, b text, c text) returns bigint language sql as $$ insert into cron.job values (a, b, c); select 1::bigint $$;
    create table public.reports (created_at timestamptz default clock_timestamp()); create table public.review_reports (created_at timestamptz default clock_timestamp());
    create table public.flags (person int, answer text, created_at timestamptz default clock_timestamp());
    create table public.qloudy_spend (usd numeric, created_at timestamptz default clock_timestamp(), reserved_at timestamptz);`);
  await db.exec(sql);
}, 60000);
beforeEach(async () => { went = []; broken = false; await db.exec("delete from public.reports; delete from public.review_reports; delete from public.flags; delete from public.qloudy_spend; delete from public.alerts; insert into public.alerts (reports_to) values (now() - interval '1 second')"); }); // a second back: this database's clock counts whole milliseconds, so a report could land in the same one

const server = { rpc: async (name: string, args: object) => { const [k, v] = Object.entries(args)[0]; await db.exec("set role service_role"); try { return { data: (await db.query<{ r: unknown }>(`select public.${name}(${k} => $1) r`, [v])).rows[0].r, error: null }; } catch (error) { return { data: null, error }; } finally { await db.exec("reset role"); } } };
const tick = async (env = KEYS) => (await alerts(server, (k) => env[k], async (m) => { if (broken) throw new Error("no mail server"); went.push(m); })).status;
const later = (ago: string) => db.exec(`update public.alerts set trying = trying - interval '${ago}', reports_at = reports_at - interval '${ago}'`);

it("stays silent while there's nothing to tell", async () => {
  await db.exec("insert into public.reports values (now() - interval '1 day'); insert into public.qloudy_spend values (4.99); insert into public.qloudy_spend values (9, now() - interval '2 days')"); // reported before we were told anything, and yesterday's money
  expect([await tick(), went]).toEqual([204, []]);
});

it("tells about new reports at once, then at most once an hour, each report once and nothing about who", async () => {
  await db.exec("insert into public.reports default values; insert into public.reports default values; insert into public.flags (person) values (1); insert into public.flags (answer) values ('something nasty')");
  expect(await tick()).toBe(204);
  expect(went).toEqual([{ subject: "QloudUI: 4 new reports", text: "New since the last email:\n- 2 reports about themes\n- 1 report about a profile\n- 1 report about an answer from Qloudy\n\nRead them and decide on the admin page.\n\nhttps://qloudui.com/app/#/admin" }]);
  await tick(); await db.exec("insert into public.review_reports default values"); await tick();
  expect(went.length).toBe(1); // it waits
  await later("61 minutes"); await tick(); await tick();
  expect(went.map((m) => m.subject)).toEqual(["QloudUI: 4 new reports", "QloudUI: 1 new report"]); expect(went[1].text).toContain("- 1 report about a review\n");
});

it("tells once a day when half of the day's money is gone, also in the hour after an email about reports", async () => {
  await db.exec("insert into public.reports default values"); await tick();
  await db.exec("insert into public.qloudy_spend values (4.6); insert into public.qloudy_spend values (0.5, clock_timestamp(), clock_timestamp())"); // held for an answer on its way: not spent yet
  await tick(); expect(went.length).toBe(1);
  await db.exec("update public.qloudy_spend set reserved_at = null"); await tick(); await tick(); await db.exec("insert into public.qloudy_spend values (3)"); await tick();
  expect(went.map((m) => m.subject)).toEqual(["QloudUI: 1 new report", "QloudUI: Premium used $5.10 of $10.00 today"]);
  await db.exec("update public.alerts set budget_day = budget_day - 1"); await tick({ ...KEYS, QLOUDY_DAY_USD: "40" }); expect(went.length).toBe(2); // the next day, with a higher limit
  await tick(); expect(went.length).toBe(3);
});

it("an email that didn't go out comes again, five minutes later and not before", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  await db.exec("insert into public.reports default values"); broken = true;
  expect(await tick()).toBe(502); broken = false;
  expect([await tick(), went.length]).toEqual([204, 0]);
  await later("299 seconds"); expect([await tick(), went.length]).toEqual([204, 1]); // the timer's next round
  log.mockRestore();
});

it("without its two secrets it takes nothing, and nobody but the server can ask or change what's due", async () => {
  await db.exec("insert into public.reports default values");
  expect([await tick({ ALERT_MAIL: "us@example.com" }), await tick(), went.length]).toEqual([503, 204, 1]);
  for (const who of ["anon", "authenticated"]) for (const q of ["select public.due_alerts(1)", "select public.alerts_sent('{}')", "select * from public.alerts"]) { await db.exec(`begin; set local role ${who}`); await expect(db.exec(q)).rejects.toThrow(/permission denied/); await db.exec("rollback"); }
  expect((await db.query("select name, at from cron.job")).rows).toEqual([{ name: "alerts", at: "*/5 * * * *" }]);
});
