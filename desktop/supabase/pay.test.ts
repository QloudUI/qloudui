// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import sql from "./migrations/20261229000000_subscriptions.sql?raw";
import passSql from "./migrations/20261231000000_pass.sql?raw";
import backSql from "./migrations/20270103000000_take_back.sql?raw";
import { forget, lasts, pay, signed, stopPaying, type Till } from "./functions/_shared/pay";
import { PREMIUM_CURSORS } from "../src/schema/catalogue";
import { PREMIUM_TEMPLATES } from "../src/schema/theme";
import walls from "../../library/index.json";

const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222", GONE = "33333333-3333-4333-8333-333333333333";
const KEYS: Record<string, string> = { STRIPE_SECRET_KEY: "rk_live_x", STRIPE_WEBHOOK_SECRET: "whsec_test", STRIPE_PRICE_ID: "price_1" };
const NOW = Math.floor(Date.now() / 1000), DAY = 86_400, MONTH = 30 * DAY;
const iso = (sec: number) => new Date(sec * 1000).toISOString();

let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated;
    create table public.premium (id uuid primary key references auth.users on delete cascade, until timestamptz not null); grant all on public.premium to service_role;
    create table public.qloudy_asks (account uuid, asked_at timestamptz); create table public.library (account uuid, item text, got text, got_at timestamptz, primary key (account, item)); grant all on public.library to service_role;
    create table public.paid_items (item text primary key constraint paid_items_item_check check (true), cents integer); create function public.premium_cursor(text) returns boolean language sql as $$ select true $$; create function public.premium_theme(text) returns boolean language sql as $$ select $1 <> 'made-up' $$;
    create function public.is_paid(thing text) returns boolean language sql stable as $$ select thing !~ 'free' $$;`);
  await db.exec(sql); await db.exec(passSql); await db.exec(backSql);
});

type Sub = Parameters<typeof lasts>[0];
let subs: Record<string, Sub>, asked: string[], sent: string[], lost: string[], stuck: string, refused: number, down: boolean, quick: boolean, draft: boolean, owed: boolean, home: string | null, moved: { payment_intent: string; status: string; amount: number; metadata: Record<string, string> }[], keys: Record<string, [unknown, number]>, notes: Record<string, string>, worth: number, one: { paid: string; refunded: boolean; item?: string }, picky: boolean, bounced: boolean, slow: ((path: string) => Promise<void>) | null;
const sub = (id: string, account: string | undefined, x: Partial<Sub> = {}): Sub => (subs[id] = { id, status: "active", customer: `cus_${id.slice(4)}`, metadata: account ? { account } : {}, ended_at: null, cancel_at_period_end: false, latest_invoice: "in_2", items: { data: [{ current_period_start: NOW, current_period_end: NOW + MONTH }] }, ...x });
beforeEach(async () => { subs = {}; asked = []; sent = []; lost = []; stuck = ""; refused = 0; down = false; quick = false; draft = false; owed = false; home = "IT"; moved = []; keys = {}; notes = {}; worth = 699; one = { paid: "paid", refunded: false, item: "theme:tea-room" }; picky = false; bounced = false; slow = null; forget(); vi.spyOn(console, "error").mockImplementation(() => {}); await db.exec(`reset role; delete from auth.users; delete from public.library; delete from public.qloudy_asks; insert into auth.users values ('${ADA}'), ('${BO}')`); });

/** Stripe, as far as pay.ts asks it things. Payment pi_new paid the invoice of this month, pi_old the one before. */
const ask = (async (url: string, o: RequestInit) => {
  const u = new URL(url), path = u.pathname.slice(4), form = Object.fromEntries(new URLSearchParams(String(o.body ?? "")));
  asked.push(`${o.method} ${path}${o.body ? ` ${JSON.stringify(form)}` : ""}`);
  expect(new Headers(o.headers).get("authorization")).toMatch(/^Bearer (rk_live|sk_test)_x$/); const key = new Headers(o.headers).get("idempotency-key"); if ("amount" in form) expect(key).toMatch(/^withdraw-sub_a-\d+$/); else expect(key).toBeNull();
  const id = path.split("/")[1], say = (x: unknown, status = 200) => { if (key) keys[key] ??= [x, status]; return new Response(JSON.stringify(x), { status }); };
  if (key && keys[key]) return say(...keys[key]); // its first answer again, a failure too
  if (down || `${o.method} ${path}` === stuck) return say({ error: { code: "api_error", message: "rk_live_x" } }, 500);
  if (path.startsWith("prices/")) return say({ unit_amount: 699, currency: "eur", livemode: String(new Headers(o.headers).get("authorization")).includes("live"), tax_behavior: "inclusive", recurring: { interval: "month" } });
  if (lost.includes(form.customer)) return say({ error: { code: "resource_missing" } }, 400); // Stripe deleted this customer
  if (path === "refunds" && o.method === "GET") return say({ data: moved.filter((r) => r.payment_intent === u.searchParams.get("payment_intent")) });
  if (path === "checkout/sessions" && picky && form.allow_promotion_codes) return say({ error: { code: "parameter_unknown" } }, 400);
  if (path === "checkout/sessions/cs_1") return say({ payment_status: one.paid, payment_intent: "pi_one", metadata: { account: ADA, item: one.item } });
  if (path === "payment_intents/pi_one" && o.method === "POST") { notes = { ...notes, ...form }; return say({}); }
  if (path === "payment_intents/pi_one") { expect(u.searchParams.get("expand[]")).toBe("latest_charge"); return say({ latest_charge: { refunded: one.refunded, disputed: false } }); }
  if (path === "refunds" && refused) return say({ error: { code: refused === 400 ? "charge_already_refunded" : "nope" } }, refused);
  if (path === "refunds" && bounced) return say({ id: "re_1", status: "failed" });
  if (path === "refunds" && sent.includes(form.payment_intent)) return say({ error: { code: "charge_already_refunded" } }, 400); // Stripe never pays one back twice
  if (path === "refunds") { sent.push(form.payment_intent); moved.push({ payment_intent: form.payment_intent, status: "succeeded", amount: Number(form.amount ?? 699), metadata: form["metadata[withdrawal]"] ? { withdrawal: form["metadata[withdrawal]"] } : {} }); if (quick) subs.sub_a = { ...subs.sub_a, status: "canceled", ended_at: NOW }; return say({ id: "re_1" }); } if (path === "charges/ch_new") return say({ payment_intent: "pi_new" });
  if (path === "checkout/sessions") return say({ url: "https://checkout.stripe.com/c/pay/cs_test_1" });
  if (path === "billing_portal/sessions") return say({ url: "https://billing.stripe.com/p/session/1" });
  if (path === "invoice_payments" && u.searchParams.has("invoice")) return say({ data: draft || owed || !worth ? [] : [{ payment: { payment_intent: `pi_${u.searchParams.get("invoice")}` } }] });
  if (path === "invoice_payments") return say({ data: u.searchParams.get("payment[payment_intent]") === "pi_one" ? [] : [{ invoice: u.searchParams.get("payment[payment_intent]") === "pi_new" ? "in_2" : "in_1" }] });
  if (path.startsWith("invoices/") && lost.includes("invoice")) return say({ error: { code: "resource_missing" } }, 404);
  if (path.startsWith("invoices/")) return say({ status: draft ? "draft" : owed ? "open" : "paid", amount_paid: worth, currency: "eur", customer_address: { country: home }, lines: { data: [{ period: path.endsWith("in_1") ? { start: NOW - MONTH, end: NOW } : { start: NOW, end: NOW + MONTH } }] }, parent: { subscription_details: { subscription: Object.keys(subs)[0] } } });
  if (!subs[id]) return say({ error: { code: "resource_missing" } }, 404);
  if (o.method === "DELETE" && subs[id].status === "canceled") return say({ error: { code: "resource_missing" } }, 404);
  if (o.method === "DELETE") subs[id] = { ...subs[id], status: "canceled", ended_at: NOW };
  if (o.method === "POST") {
    for (const [k, v] of Object.entries(form)) if (k.startsWith("metadata[")) subs[id] = { ...subs[id], metadata: { ...subs[id].metadata, [k.slice(9, -1)]: v } };
    if (subs[id].status === "canceled" && ("cancel_at" in form || "cancel_at_period_end" in form)) return say({ error: { code: "resource_missing" } }, 404); // it can't be changed any more
    if ("cancel_at" in form) subs[id] = { ...subs[id], cancel_at: null }; if ("cancel_at_period_end" in form) subs[id] = { ...subs[id], cancel_at_period_end: form.cancel_at_period_end === "true" };
  }
  const now = structuredClone(subs[id]); await slow?.(path);
  return say(now);
}) as unknown as typeof fetch;
const people: Record<string, string> = { ada: ADA, bo: BO };
const till: Till = {
  auth: { getUser: async (jwt) => ({ data: { user: people[jwt] ? { id: people[jwt] } : null }, error: people[jwt] ? null : new Error("bad") }) },
  from: (table) => ({ select: (cols) => ({ eq: async (c, v) => ({ data: (await db.query(`select ${cols} from public.${table} where ${c} = $1`, [v])).rows.map((r) => Object.fromEntries(Object.entries(r as object).map(([k, x]) => [k, x instanceof Date ? x.toISOString() : x]))), error: null }) }) }),
  rpc: async (name, a) => { try { if (name !== "set_subscription") return { data: Object.values((await db.query<Record<string, unknown>>(`select public.${name}(${Object.keys(a).map((k, i) => `${k} => $${i + 1}`)}) as x`, Object.values(a))).rows[0])[0], error: null }; return { data: (await db.query("select public.set_subscription($1,$2,$3,$4,$5,$6,$7,$8,$9) as ok", [a.sub, a.who, a.cust, a.state, a.paid, a.ends, a.again, a.seen, a.per])).rows.map((r) => (r as { ok: boolean }).ok)[0], error: null }; } catch (error) { return { data: null, error }; } },
};
const say = async (who: string, body: object, env = KEYS) => { const r = await pay(new Request("https://x/", { method: "POST", headers: who ? { authorization: `Bearer ${who}` } : {}, body: JSON.stringify(body) }), till, (k) => env[k], ask); return { status: r.status, body: await r.json() }; };
async function sign(text: string, at = NOW, secret = KEYS.STRIPE_WEBHOOK_SECRET) {
  const w = new TextEncoder(), key = await crypto.subtle.importKey("raw", w.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return `t=${at},v1=${Buffer.from(await crypto.subtle.sign("HMAC", key, w.encode(`${at}.${text}`))).toString("hex")},v0=abc,payload=1`;
}
const hear = async (type: string, object: object) => { const text = JSON.stringify({ type, data: { object } }); return (await pay(new Request("https://x/", { method: "POST", headers: { "stripe-signature": await sign(text) }, body: text }), till, (k) => KEYS[k], ask)).status; };
const changed = (id: string) => hear("customer.subscription.updated", { id });
const until = async (who = ADA) => (await db.query<{ until: Date }>("select until from public.premium where id = $1", [who])).rows[0]?.until.toISOString() ?? null;
const as = async (who: string, q: string) => { await db.exec("begin"); try { await db.exec(`select set_config('request.jwt.claim.sub', '${who}', true); set local role ${who ? "authenticated" : "anon"}`); return (await db.query(q)).rows; } finally { await db.exec("rollback"); } };

describe("paying for Premium", () => {
  it("is closed without all three secrets, and asks Stripe nothing", async () => {
    for (const no of Object.keys(KEYS)) {
      expect(await say("", { job: "plan" }, { ...KEYS, [no]: " " })).toEqual({ status: 200, body: { plan: null } });
      expect((await say("ada", { job: "start" }, { ...KEYS, [no]: "" })).status).toBe(503);
    }
    expect(asked).toEqual([]);
  });
  it("shows everyone Stripe's own price, asked once", async () => {
    for (const who of ["", "ada"]) expect((await say(who, { job: "plan" })).body).toEqual({ plan: { cents: 699, currency: "eur", every: "month", vat: true, test: false } });
    expect(asked).toEqual(["GET prices/price_1"]);
  });
  it("takes an account, and never one named in the message", async () => {
    for (const who of ["", "forged"]) expect((await say(who, { job: "start", account: ADA })).status).toBe(401);
    expect(asked).toEqual([]);
    vi.useFakeTimers({ now: Date.UTC(2027, 1, 1), toFake: ["Date"] }); // any day without a code
    try { expect((await say("ada", { job: "start", agreed: true, account: BO })).body.url).toBe("https://checkout.stripe.com/c/pay/cs_test_1"); } finally { vi.useRealTimers(); }
    const { expires_at, ...sent } = JSON.parse(asked[0].slice(asked[0].indexOf("{"))); expect(Number(expires_at) - Date.UTC(2027, 1, 1) / 1000).toBe(35 * 60);
    expect(sent).toEqual({ mode: "subscription", "managed_payments[enabled]": "true", "line_items[0][price]": "price_1", "line_items[0][quantity]": "1", client_reference_id: ADA, "subscription_data[metadata][account]": ADA, "subscription_data[metadata][agreed]": "2027-02-01T00:00:00.000Z",
      success_url: "https://qloudui.com/app/#/profile?paid=1", cancel_url: "https://qloudui.com/app/#/profile" }); // no email, no name
  });
  it("asks for the tick that Premium starts at once, before anything else", async () => {
    for (const job of ["start", "buy"]) for (const agreed of [undefined, false, "true", 1]) expect((await say("ada", { job, item: "theme:tea-room", agreed })).status).toBe(400);
    expect(asked).toEqual([]);
  });
  it("still opens when Stripe won't have the box for a code", async () => {
    picky = true; vi.useFakeTimers({ now: Date.UTC(2027, 0, 1), toFake: ["Date"] });
    try { expect((await say("ada", { job: "start", agreed: true })).body.url).toContain("checkout"); } finally { vi.useRealTimers(); }
    expect(asked.map((a) => a.includes("allow_promotion_codes"))).toEqual([true, false]);
  });
  it("takes a code on the first day only", async () => {
    const box = async (now: number) => { asked = []; vi.useFakeTimers({ now, toFake: ["Date"] }); try { await say("ada", { job: "start", agreed: true }); } finally { vi.useRealTimers(); } return JSON.parse(asked[0].slice(asked[0].indexOf("{"))).allow_promotion_codes; };
    expect(await box(Date.UTC(2026, 11, 31, 9, 59))).toBeUndefined(); // still the old year everywhere: a code someone found early opens nothing
    expect(await box(Date.UTC(2026, 11, 31, 10))).toBe("true");
    expect(await box(Date.UTC(2027, 0, 2, 11, 59))).toBe("true"); // still 1 January somewhere
    expect(await box(Date.UTC(2027, 0, 2, 12))).toBeUndefined();
  });
  it("comes back to our own pages only", async () => {
    const back = async (b: unknown) => { asked = []; await say("ada", { job: "start", agreed: true, back: b }); return JSON.parse(asked[0].slice(asked[0].indexOf("{"))).success_url; };
    expect(await back("/verse/w/gold/")).toBe("https://qloudui.com/verse/w/gold/?paid=1");
    expect(await back(`/verse/w/?id=${ADA}`)).toBe(`https://qloudui.com/verse/w/?id=${ADA}&paid=1`);
    for (const bad of ["https://evil.example", "//evil.example", ".evil.example/", "@evil.example", "/verse/../x", "/app/#/ai?x=1", 7, null]) expect(await back(bad)).toBe("https://qloudui.com/app/#/profile?paid=1");
  });
  it("gives someone who pays already the page to manage it, never a second subscription", async () => {
    sub("sub_a", ADA); await changed("sub_a"); asked = [];
    for (const job of ["start", "manage"]) expect((await say("ada", { job, agreed: true })).body).toEqual({ url: "https://billing.stripe.com/p/session/1" });
    expect(asked.join()).not.toContain("checkout"); expect(asked[0]).toContain('"customer":"cus_a"');
    expect((await say("bo", { job: "manage" })).status).toBe(404);
  });
  it("lets someone come back after it ended, or after a first payment that failed, as the same customer", async () => {
    for (const x of [{ status: "canceled", ended_at: NOW }, { status: "incomplete" }]) {
      sub("sub_a", ADA, x); await changed("sub_a"); asked = [];
      expect((await say("ada", { job: "start", agreed: true })).body.url).toContain("checkout"); expect(asked[0]).toContain('"customer":"cus_a"');
    }
  });
  it("after taking the money back, the same account waits three months", async () => {
    sub("sub_a", ADA, { status: "canceled", ended_at: NOW, metadata: { account: ADA, withdrawn: iso(NOW - 30 * DAY) } }); await changed("sub_a"); const no = await say("ada", { job: "start", agreed: true });
    expect(no.status).toBe(409); expect(no.body.error).toMatch(/again from \d+ \w+ 20\d\d/); expect(asked.join()).not.toContain("checkout");
    subs.sub_a.metadata!.withdrawn = iso(NOW - 91 * DAY); await changed("sub_a"); expect((await say("ada", { job: "start", agreed: true })).body.url).toContain("checkout");
  });
  it("sells nothing to someone who was given Premium", async () => {
    await db.exec(`insert into public.premium values ('${ADA}', now() + interval '1 year')`);
    expect((await say("ada", { job: "start", agreed: true })).status).toBe(409); expect(asked).toEqual([]);
  });
  it("says so when Stripe is down, and never logs the key", async () => {
    down = true; expect((await say("ada", { job: "start", agreed: true })).status).toBe(502); expect((await say("", { job: "plan" })).status).toBe(502);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("live_x");
  });
  it("with play money, only the accounts named as testers see a price or can pay", async () => {
    const play = { ...KEYS, STRIPE_SECRET_KEY: "sk_test_x" }, named = { ...play, PAY_TESTERS: `${GONE}, ${ADA}` };
    for (const [who, env] of [["", play], ["ada", play], ["", named], ["bo", named]] as const) expect((await say(who, { job: "plan" }, env)).body).toEqual({ plan: null });
    for (const [who, env] of [["ada", play], ["bo", named]] as const) expect((await say(who, { job: "start" }, env)).status).toBe(503);
    expect(asked).toEqual([]);
    expect((await say("ada", { job: "plan" }, named)).body.plan.test).toBe(true); expect((await say("ada", { job: "start", agreed: true }, named)).status).toBe(200); expect(asked.at(-1)).toContain("allow_promotion_codes"); // so a code can be tried any day
  });
  it("while buying is closed, someone who pays can still cancel", async () => {
    sub("sub_a", ADA); await changed("sub_a"); const { STRIPE_SECRET_KEY } = KEYS;
    expect((await say("ada", { job: "manage" }, { STRIPE_SECRET_KEY })).body).toEqual({ url: "https://billing.stripe.com/p/session/1" }); expect((await say("ada", { job: "manage" }, {})).status).toBe(503);
  });
  it("someone whose data Stripe deleted can subscribe again, as a new customer", async () => {
    for (const x of [{}, { status: "canceled", ended_at: NOW - 5 }]) {
      sub("sub_a", ADA, x); await changed("sub_a"); await db.exec("update public.premium set until = now() - interval '1 day'"); lost = ["cus_a"]; asked = [];
      expect((await say("ada", { job: "manage" })).status).toBe(404); expect((await say("ada", { job: "start", agreed: true })).body.url).toContain("checkout"); expect(asked.at(-1)).not.toContain("cus_a"); lost = [];
    }
  });
});

const took = async (...rows: [item: string, got: string, at: number][]) => { for (const [item, got, at] of rows) await db.query("insert into public.library (account, item, got, got_at) values ($1, $2, $3, $4)", [ADA, item, got, iso(at)]); };
const has = async (who = ADA) => (await db.query<{ x: string }>("select item || ' ' || got as x from public.library where account = $1 order by item", [who])).rows.map((r) => r.x);
const ALL = { cents: 699 };
describe("what a member does in the app", () => {
  const does = async (job: string, more: object = {}, env = KEYS, who = "ada") => { asked = []; return say(who, { job, ...more }, env); };
  const row = async () => (await db.query<{ status: string; renews: boolean }>("select status, renews from public.subscriptions where id = 'sub_a'")).rows[0];
  const made = async (x: Partial<Sub> = {}) => { sub("sub_a", ADA, { created: NOW - 2 * DAY, ...x }); await changed("sub_a"); };
  it("cancels at the end of the month that's paid, and starts it again before that day, without a charge", async () => {
    await made();
    expect(await does("cancel")).toEqual({ status: 200, body: { ok: true, on: true, paid_to: iso(NOW + MONTH) } }); expect(asked).toContain('POST subscriptions/sub_a {"cancel_at_period_end":"true"}'); expect(await row()).toEqual({ status: "active", renews: false }); expect(await until()).toBe(iso(NOW + MONTH + DAY)); // Premium stays
    expect((await does("cancel")).status).toBe(200); expect(asked.join()).not.toContain("POST"); // twice is once
    expect((await does("keep")).body).toEqual({ ok: true, on: true, paid_to: iso(NOW + MONTH) }); expect(asked[1]).toBe('POST subscriptions/sub_a {"cancel_at_period_end":"false"}'); expect(await row()).toEqual({ status: "active", renews: true });
    subs.sub_a.cancel_at = NOW + MONTH; await changed("sub_a"); await does("keep"); expect(asked[1]).toBe('POST subscriptions/sub_a {"cancel_at":""}'); expect((await row()).renews).toBe(true); // cancelled on Stripe's page
    expect(asked.join()).not.toMatch(/checkout|refunds|DELETE/);
  });
  it("ends at once when the payment was refused: nobody pays for a month they no longer want", async () => {
    await made({ status: "past_due" }); owed = true; expect((await does("cancel")).body).toMatchObject({ ok: true, on: false });
    expect(asked).toContain("DELETE subscriptions/sub_a"); expect((await row()).status).toBe("canceled"); expect(Date.parse((await until())!)).toBeLessThanOrEqual(Date.now() + 1000); expect(asked.join()).not.toContain("refunds"); expect(subs.sub_a.metadata).toEqual({ account: ADA }); // nothing to send back, so nothing to do by hand
  });
  it("sends the money back when the card worked in the very moment they stopped", async () => {
    await made({ status: "past_due" }); expect((await does("cancel")).body).toMatchObject({ ok: true, on: false }); expect(sent).toEqual(["pi_in_2"]);
  });
  it("cancelled on Stripe's page, or just before the card was refused: it ends, so no later try can charge them", async () => {
    await made(); await does("cancel"); subs.sub_a.status = "past_due"; owed = true; expect(await changed("sub_a")).toBe(200); expect(subs.sub_a.status).toBe("canceled"); expect((await row()).status).toBe("canceled"); expect(sent).toEqual([]);
    owed = false; await db.exec("delete from public.subscriptions"); await made({ cancel_at: NOW + MONTH }); expect(subs.sub_a.status).toBe("active"); // paid: it runs to its end
    draft = true; expect(await changed("sub_a")).toBe(200); expect(subs.sub_a.status).toBe("canceled"); // a renewal that isn't charged yet
    draft = false; owed = true; await db.exec("delete from public.subscriptions"); await made({ status: "past_due" }); expect(subs.sub_a.status).toBe("past_due"); // not cancelled: Stripe goes on trying
  });
  it("of two that run, cancels the one that stays", async () => {
    await made(); sub("sub_b", ADA); stuck = "DELETE subscriptions/sub_b"; expect(await changed("sub_b")).toBe(500); // the second one couldn't be stopped yet
    expect((await does("cancel")).body).toMatchObject({ ok: true, on: true }); expect(subs.sub_a.cancel_at_period_end).toBe(true); expect(subs.sub_b.cancel_at_period_end).toBe(false);
  });
  it("ends at once in the hour after a renewal too, while Stripe still has to charge it", async () => {
    await made(); draft = true; expect((await does("cancel")).body).toMatchObject({ ok: true, on: false }); expect(asked).toContain("DELETE subscriptions/sub_a"); expect(asked.join()).not.toContain("cancel_at_period_end");
  });
  it("answers with what is, not with what the app thought: a card that worked meanwhile keeps the month that's paid", async () => {
    await made({ status: "past_due" }); subs.sub_a = { ...subs.sub_a, status: "active" }; expect((await does("cancel")).body).toEqual({ ok: true, on: true, paid_to: iso(NOW + MONTH) }); expect(asked.join()).not.toContain("DELETE");
  });
  it("in the first 14 days gives everything back and ends Premium, once, and says when it was asked", async () => {
    await made(); const r = await does("withdraw", ALL);
    expect(r.status).toBe(200); expect(r.body.back).toBe(true); expect(Math.abs(Date.parse(r.body.at) - Date.now())).toBeLessThan(5000);
    expect(asked.filter((a) => a.startsWith("POST refunds"))).toEqual(['POST refunds {"payment_intent":"pi_in_2","reason":"requested_by_customer"}']); expect(asked.find((a) => a.startsWith("POST"))).toMatch(/^POST subscriptions\/sub_a {"metadata\[withdrawn\]":"20.*"metadata\[sum\]":"699 eur"/); // written down before the money moves
    expect((await row()).status).toBe("canceled"); expect(Date.parse((await until())!)).toBeLessThanOrEqual(Date.now() + 1000);
    expect((await does("withdraw")).body).toEqual(r.body); expect(sent).toEqual(["pi_in_2"]); // pressed again, or lost the answer: the same confirmation, and Stripe pays it back once
  });
  it("also after they cancelled, but not once the 14 days are over", async () => {
    await made({ cancel_at_period_end: true }); expect((await does("withdraw", ALL)).status).toBe(200);
    await db.exec("delete from public.subscriptions"); sent = []; moved = []; await made({ created: NOW - 17 * DAY }); expect((await does("withdraw", ALL)).status).toBe(200); // a 14th day on a Saturday runs to the end of Monday, and longer around holidays
    await db.exec("delete from public.subscriptions"); await made({ created: NOW - 21 * DAY }); const late = await does("withdraw", ALL);
    expect(late.status).toBe(409); expect(late.body.error).toContain("14 days"); expect(asked).toHaveLength(1); expect((await row()).status).toBe("active");
  });
  it("still ends it when Stripe refuses the refund, says the money comes by hand, and leaves a word in the log", async () => {
    await made(); refused = 402; const r = await does("withdraw", ALL); expect(r.body.back).toBe(false); expect((await row()).status).toBe("canceled");
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).toMatch(/by hand.*sub_a/); expect(subs.sub_a.metadata).toMatchObject({ refund: "by_hand" }); // to find in Stripe, as the log is kept for days only
    refused = 0; subs.sub_a.metadata!.refund = "done"; expect((await does("withdraw")).body.back).toBe(true); expect(sent).toEqual([]); // sent by hand meanwhile: not a second time
  });
  it("marks a refund the bank sends back, at once or days later", async () => {
    await made(); bounced = true; expect((await does("withdraw", ALL)).body.back).toBe(false); expect(subs.sub_a.metadata).toMatchObject({ refund: "by_hand" });
    await db.exec("delete from public.subscriptions"); await made({ status: "canceled", ended_at: NOW }); expect(await hear("refund.failed", { id: "re_1", payment_intent: "pi_new" })).toBe(200); expect(subs.sub_a.metadata).toMatchObject({ refund: "by_hand" });
  });
  it("after a withdrawal nothing else can be done with it: no Keep that ends by itself", async () => {
    await made({ metadata: { account: ADA, withdrawn: iso(NOW - 30) } }).catch(() => {}); for (const job of ["cancel", "keep"]) { const r = await does(job); expect(r.status).toBe(409); expect(r.body.error).toContain("You withdrew"); expect(asked.join()).not.toMatch(/POST|DELETE/); }
  });
  it("stops halfway when Stripe is down, and pressing again finishes it with one refund", async () => {
    await made(); stuck = "DELETE subscriptions/sub_a"; expect((await does("withdraw", ALL)).status).toBe(502); expect((await row()).status).toBe("active");
    stuck = ""; expect((await does("withdraw")).status).toBe(200); expect(sent).toEqual(["pi_in_2"]); // the second time Stripe says it went back already
  });
  it("counts from the first press: a withdrawal that stopped halfway on the last day is finished later, by them or by Stripe's next message", async () => {
    await made({ created: NOW - 14 * DAY }); stuck = "POST refunds"; expect((await does("withdraw", ALL)).status).toBe(502); const first = subs.sub_a.metadata!.withdrawn!; expect(first).toMatch(/^20/);
    subs.sub_a.created = NOW - 21 * DAY; stuck = ""; expect((await does("withdraw")).body).toEqual({ ok: true, at: first, back: true, cents: 699, currency: "eur", keep: [] }); expect((await row()).status).toBe("canceled");
    sent = []; moved = []; await db.exec("delete from public.subscriptions"); await made({ metadata: { account: ADA, withdrawn: new Date().toISOString() } }); asked = []; expect(await changed("sub_a")).toBe(500); expect(asked.join()).not.toContain("refunds"); // their own press is still at it: Stripe asks again later
    subs.sub_a.metadata!.withdrawn = iso(NOW - 600); expect(await changed("sub_a")).toBe(200); expect(asked.join()).toContain("POST refunds"); expect((await row()).status).toBe("canceled");
  });
  it("is fine with Stripe's own message about the refund ending it first", async () => {
    await made(); quick = true; expect((await does("withdraw", ALL)).body).toMatchObject({ ok: true, back: true }); expect((await row()).status).toBe("canceled");
  });
  describe("taking the money back after using it", () => {
    const start = NOW - 2 * DAY + 60, used = (x: Partial<Sub> = {}) => made({ metadata: { account: ADA, agreed: iso(start) }, items: { data: [{ current_period_start: start, current_period_end: start + MONTH }] }, ...x });
    it("shows what it would send back before anything happens: the days they had, and each thing with its own price", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW], ["look:cursor-sakura", "premium", NOW], ["theme:old", "premium", start - DAY], ["look:free-one", "free", NOW], ["theme:present", "gift", NOW]);
      expect((await does("back")).body).toEqual({ ok: true, paid: 699, currency: "eur", days: 2, cost: 46, items: [{ item: "look:cursor-sakura", cents: 199 }, { item: "theme:tea-room", cents: 299 }] });
      expect(asked.join()).not.toMatch(/POST|DELETE/); expect((await row()).status).toBe("active");
    });
    it("used nothing: all of it. Only messages to Qloudy: the days. Never ticked that it starts at once: all of it", async () => {
      await used(); expect((await does("back")).body).toMatchObject({ cost: 0, items: [] });
      await db.exec(`insert into public.qloudy_asks values ('${ADA}', now())`); expect((await does("back")).body.cost).toBe(46);
      subs.sub_a.metadata = { account: ADA }; expect((await does("back")).body.cost).toBe(0);
    });
    it("what they pay for stays theirs, the rest locks, and that much less goes back", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW], ["look:cursor-sakura", "premium", NOW], ["theme:old", "premium", start - DAY], ["theme:present", "gift", NOW]);
      const r = await does("withdraw", { keep: ["theme:tea-room"], cents: 699 - 46 - 299 });
      expect(r.body).toMatchObject({ ok: true, back: true, cents: 354, currency: "eur", keep: ["theme:tea-room"] }); expect(asked.filter((a) => a.startsWith("POST refunds"))).toEqual(['POST refunds {"payment_intent":"pi_in_2","amount":"354","reason":"requested_by_customer","metadata[withdrawal]":"sub_a"}']);
      expect(await has()).toEqual(["look:cursor-sakura free", "theme:old premium", "theme:present gift", "theme:tea-room bought"]); expect((await row()).status).toBe("canceled");
      expect((await does("withdraw")).body).toEqual(r.body); expect(await changed("sub_a")).toBe(200); expect(sent).toEqual(["pi_in_2"]); expect(await has()).toContain("theme:tea-room bought"); // pressed again, and told by Stripe: once
    });
    it("stops halfway and goes on by itself, as they were told", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW], ["theme:hi-fi-hour", "premium", NOW]); stuck = "DELETE subscriptions/sub_a"; expect((await does("withdraw", { keep: ["theme:tea-room"], cents: 354 })).status).toBe(502); expect(sent).toEqual(["pi_in_2"]);
      stuck = ""; subs.sub_a.metadata!.withdrawn = iso(NOW - 600); expect(await changed("sub_a")).toBe(200); expect(sent).toEqual(["pi_in_2"]); expect(await has()).toEqual(["theme:hi-fi-hour free", "theme:tea-room bought"]);
    });
    it("a second payment, or a try that never went through, protects nothing", async () => {
      for (const second of ["paid twice", "tried"]) {
        subs = {}; sent = []; moved = []; await db.exec("delete from public.subscriptions; delete from public.library; delete from public.premium"); await used();
        if (second === "tried") { sub("sub_b", ADA, { status: "incomplete" }); await changed("sub_b"); } else { sub("sub_b", ADA, { latest_invoice: "in_9" }); await changed("sub_b"); expect(subs.sub_b.status).toBe("canceled"); await changed("sub_b"); }
        await took(["theme:tea-room", "premium", NOW + 60]); expect((await does("withdraw", { keep: [], cents: 653 })).status).toBe(200); expect(await has()).toEqual(["theme:tea-room free"]);
        expect((await does("withdraw")).body).toMatchObject({ ok: true, cents: 653 }); // the confirmation, also with that other one there
        if (second !== "tried") { subs.sub_b.ended_at = NOW + 1; await changed("sub_b"); expect((await does("withdraw")).body).toMatchObject({ ok: true, cents: 653 }); } // and after a late word about it
        expect((await does("start", { agreed: true })).body.error).toContain("You took your money back not long ago");
      }
    });
    it("two presses in one moment, with other ticks, are one withdrawal", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW]); asked = [];
      const both = await Promise.all([say("ada", { job: "withdraw", keep: ["theme:tea-room"], cents: 354 }), say("ada", { job: "withdraw", keep: [], cents: 653 })]);
      const back = moved.reduce((n, r) => n + r.amount, 0), kept = (await has())[0] === "theme:tea-room bought"; expect(back).toBe(kept ? 354 : 653); expect(moved).toHaveLength(1);
      for (const r of both) if (r.status === 200) expect(r.body.cents).toBe(back); else expect(r.body.error).toContain("still being worked on");
      expect((await does("withdraw")).body).toMatchObject({ ok: true, back: true, cents: back });
    });
    it("money we sent back before isn't sent twice, nor taken for the withdrawal", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW]); moved = [{ payment_intent: "pi_in_2", status: "succeeded", amount: 100, metadata: {} }, { payment_intent: "pi_in_2", status: "failed", amount: 200, metadata: {} }];
      expect((await does("back")).body).toMatchObject({ paid: 599, cost: 39 }); expect((await does("withdraw", { keep: [], cents: 560 })).body).toMatchObject({ back: true, cents: 560 }); expect(moved.at(-1)).toMatchObject({ amount: 560, metadata: { withdrawal: "sub_a" } });
    });
    it("goes on after Stripe answered with an error, though it repeats that answer for the same key", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW]); stuck = "POST refunds"; expect((await does("withdraw", { keep: [], cents: 653 })).status).toBe(502); stuck = ""; expect((await does("withdraw")).status).toBe(502);
      vi.useFakeTimers({ now: Date.now() + 11 * 60_000, toFake: ["Date"] }); try { expect((await does("withdraw")).body).toMatchObject({ back: true, cents: 653 }); } finally { vi.useRealTimers(); } expect(moved).toHaveLength(1);
    });
    it("a part we send by hand isn't sent a second time by their next press", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW], ["look:cursor-sakura", "premium", NOW]); refused = 402; expect((await does("withdraw", { keep: ["theme:tea-room", "look:cursor-sakura"], cents: 155 })).body).toMatchObject({ back: false, cents: 155 });
      moved.push({ payment_intent: "pi_in_2", status: "succeeded", amount: 155, metadata: {} }); refused = 0;
      vi.useFakeTimers({ now: Date.now() + 11 * 60_000, toFake: ["Date"] }); try { expect((await does("withdraw")).body).toMatchObject({ back: false, cents: 155 }); } finally { vi.useRealTimers(); } expect(moved).toHaveLength(1);
      subs.sub_a.metadata!.refund = "done"; expect((await does("withdraw")).body).toMatchObject({ back: true, cents: 155 }); expect(moved).toHaveLength(1);
    });
    it("a page to pay left open while they withdrew gives no second round", async () => {
      await used(); expect((await does("withdraw", ALL)).status).toBe(200); sent = []; sub("sub_c", ADA, { created: NOW + 600, latest_invoice: "in_9" }); expect(await changed("sub_c")).toBe(200); expect(subs.sub_c.status).toBe("canceled"); expect(sent).toEqual(["pi_in_9"]);
    });
    it("Premium we give by hand afterwards isn't touched by it", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW]); await does("withdraw", { keep: [], cents: 653 }); await took(["theme:attic-rain", "premium", NOW + 2 * 3600]); expect((await does("withdraw")).status).toBe(200); expect(await has()).toEqual(["theme:attic-rain premium", "theme:tea-room free"]);
    });
    it("a month that cost nothing sends nothing back, and nobody has to do it by hand", async () => {
      worth = 0; await used(); expect((await does("withdraw", { keep: [], cents: 0 })).body).toMatchObject({ ok: true, back: true, cents: 0 }); expect(subs.sub_a.metadata).not.toHaveProperty("refund"); expect(sent).toEqual([]);
    });
    it("says no to what isn't on the list, to more than they paid, and to an amount that changed", async () => {
      await used(); await took(["theme:a", "premium", NOW], ["theme:b", "premium", NOW], ["theme:c", "premium", NOW], ["theme:old", "premium", start - DAY]);
      for (const more of [{ keep: ["theme:old"], cents: 304 }, { keep: ["theme:a", "theme:b", "theme:c"], cents: -394 }, { keep: ["theme:a"], cents: 400 }, { keep: [] }, {}]) { const r = await does("withdraw", more); expect(r.status).toBe(409); expect(r.body.error).toContain("Nothing changed"); expect(asked.join()).not.toMatch(/POST|DELETE/); }
      expect((await does("withdraw", { keep: ["theme:a", "theme:a"], cents: 304 })).status).toBe(200); // twice in the list is once
    });
    it("is there where the law gives it, and when we can't tell where someone lives", async () => {
      await used(); for (home of ["US", "IN", "CH"]) for (const job of ["back", "withdraw"]) { const r = await does(job, ALL); expect(r.status).toBe(409); expect(r.body.error).toContain("aren't refunded"); } expect((await row()).status).toBe("active");
      for (home of ["GB", "NO", "IT", "RE", null]) expect((await does("back")).status).toBe(200);
    });
    it("a month that was never paid locks what was taken in it", async () => {
      await used({ created: NOW - 40 * DAY }); await took(["theme:tea-room", "premium", NOW], ["theme:old", "premium", start - DAY]); draft = true; expect((await does("cancel")).body.on).toBe(false); expect(await has()).toEqual(["theme:old premium", "theme:tea-room free"]);
    });
    it("one that simply ends keeps everything", async () => {
      await used(); await took(["theme:tea-room", "premium", NOW]); subs.sub_a = { ...subs.sub_a, status: "canceled", ended_at: NOW }; await changed("sub_a"); expect(await has()).toEqual(["theme:tea-room premium"]);
    });
  });
  it("takes a reason from the list, and nothing else", async () => {
    await made({ cancel_at_period_end: true }); expect((await does("why", { why: "unused" })).status).toBe(200); expect(asked).toEqual(['POST subscriptions/sub_a {"cancellation_details[feedback]":"unused"}']);
    for (const bad of ["because", 7, null, undefined]) expect((await does("why", { why: bad })).status).toBe(400); expect(asked).toEqual([]);
    sub("sub_a", ADA, { status: "canceled", ended_at: NOW }); await changed("sub_a"); expect((await does("why", { why: "other" })).status).toBe(200); // it ended at once
  });
  it("only ever touches your own, works while buying is closed, and says so when there's none", async () => {
    await made();
    for (const job of ["cancel", "keep", "back", "withdraw", "why"]) {
      expect((await does(job, { why: "other", id: "sub_a", account: ADA }, KEYS, "bo")).status).toBe(404); expect((await does(job, { why: "other" }, KEYS, "")).status).toBe(401); expect((await does(job, { why: "other" }, {})).status).toBe(503); expect(asked).toEqual([]);
    }
    expect((await does("cancel", {}, { STRIPE_SECRET_KEY: KEYS.STRIPE_SECRET_KEY })).status).toBe(200);
    sub("sub_a", ADA, { status: "canceled", ended_at: NOW }); await changed("sub_a"); expect((await does("keep")).status).toBe(404); expect((await does("withdraw")).status).toBe(409); // over: that takes a new one, and it was never withdrawn from
  });
  it("tells them when it ended meanwhile, and writes that down", async () => {
    await made(); subs.sub_a = { ...subs.sub_a, status: "canceled", ended_at: NOW }; // our copy is late
    expect((await does("keep")).status).toBe(409); expect((await row()).status).toBe("canceled");
  });
});

describe("what Stripe tells us", () => {
  it("counts only with Stripe's own signature, on this text, from the last five minutes", async () => {
    const text = '{"a":1}', ok = await sign(text), s = KEYS.STRIPE_WEBHOOK_SECRET;
    expect(await signed(text, ok, s)).toBe(true); expect(await signed(text, `v1=${"0".repeat(64)},${ok}`, s)).toBe(true); // two while the secret is being changed
    for (const [t, h, k] of [['{"a":2}', ok, s], [text, ok, "whsec_other"], [text, await sign(text, NOW - 400), s], [text, await sign(text, NOW + 400), s], [text, "", s], [text, `t=${NOW}`, s], [text, ok.replace("v1=", "v0="), s], [text, await sign(text, NOW, "x"), ""]] as const) expect(await signed(t, h, k)).toBe(false);
    sub("sub_a", ADA);
    const forged = await pay(new Request("https://x/", { method: "POST", headers: { "stripe-signature": await sign("{}") }, body: JSON.stringify({ type: "customer.subscription.created", data: { object: { id: "sub_a" } } }) }), till, (k) => KEYS[k], ask);
    expect(forged.status).toBe(400); expect(asked).toEqual([]); expect(await until()).toBeNull();
  });
  it("a payment gives Premium until a day past the month, however often it's told", async () => {
    sub("sub_a", ADA);
    for (let i = 0; i < 3; i++) expect(await changed("sub_a")).toBe(200);
    expect(await until()).toBe(iso(NOW + MONTH + DAY)); expect(await until(BO)).toBeNull();
    expect((await db.query("select status, renews from public.subscriptions")).rows).toEqual([{ status: "active", renews: true }]);
  });
  it("keeps whether it's monthly or yearly, for the pass on the profile", async () => {
    const every = async () => (await db.query<{ every: string }>("select every from public.subscriptions")).rows[0].every, period = (interval: string) => ({ items: { data: [{ current_period_start: NOW, current_period_end: NOW + 365 * DAY, price: { recurring: { interval } } }] } });
    sub("sub_a", ADA, period("year")); await changed("sub_a"); expect(await every()).toBe("year"); expect(await until()).toBe(iso(NOW + 366 * DAY));
    sub("sub_a", ADA, period("week")); expect(await changed("sub_a")).toBe(200); expect(await every()).toBe("year"); // one we have no pass for changes nothing
    await db.query("select public.set_subscription('sub_a',$1,'cus_a','active',now(),now(),true,now() + interval '1 minute')", [ADA]); expect(await every()).toBe("year"); // the pay function from before the pass
    expect(await as(ADA, "select every, created_at is not null as since from public.subscriptions")).toEqual([{ every: "year", since: true }]); expect(await as(BO, "select every from public.subscriptions")).toEqual([]);
  });
  it("cancelling keeps the month that's paid, then it ends", async () => {
    sub("sub_a", ADA, { cancel_at_period_end: true }); await changed("sub_a");
    expect(await until()).toBe(iso(NOW + MONTH + DAY)); expect((await db.query("select renews from public.subscriptions")).rows).toEqual([{ renews: false }]);
    sub("sub_a", ADA, { status: "canceled", ended_at: NOW - 5 }); await changed("sub_a"); expect(await until()).toBe(iso(NOW - 5));
  });
  it("a refused card gets three days from the renewal, and a first payment that failed nothing", () => {
    subs = {};
    expect(lasts(sub("sub_a", ADA, { status: "past_due" }))).toBe(NOW + 3 * DAY);
    for (const status of ["incomplete", "incomplete_expired", "unpaid", "paused"]) expect(lasts(sub("sub_a", ADA, { status }))).toBe(NOW);
  });
  it("a full refund of this month, or a dispute, ends it at once and stops the next payment", async () => {
    for (const [type, x] of [["charge.refunded", { refunded: true, payment_intent: "pi_new" }], ["charge.dispute.created", { payment_intent: "pi_old" }]] as const) {
      subs = {}; sub("sub_a", ADA); await changed("sub_a"); await hear(type, x);
      expect(subs.sub_a.status).toBe("canceled"); expect(await until()).toBe(iso(NOW));
      await db.exec("delete from public.subscriptions; delete from public.premium");
    }
  });
  it("money back locks what they took with it: this month's only, nobody else's, no presents, and never what another subscription paid for", async () => {
    const took = (who: string) => db.exec(`delete from public.library; insert into public.library values ('${who}', 'wall:now', 'premium', '${iso(NOW + 60)}'), ('${who}', 'wall:earlier', 'premium', '${iso(NOW - DAY)}'), ('${who}', 'look:gift', 'gift', '${iso(NOW + 60)}'), ('${GONE}', 'wall:theirs', 'premium', '${iso(NOW + 60)}')`);
    const has = async () => (await db.query<{ x: string }>("select item || ' ' || got as x from public.library order by item")).rows.map((r) => r.x), all = ["look:gift gift", "wall:earlier premium", "wall:now premium", "wall:theirs premium"];
    const back = () => hear("charge.refunded", { refunded: true, payment_intent: "pi_new" });
    await took(ADA); sub("sub_a", ADA); await changed("sub_a"); expect(await hear("charge.refunded", { refunded: false, payment_intent: "pi_new" })).toBe(200); expect(await has()).toEqual(all); // a part of it
    expect(await back()).toBe(200); expect(await has()).toEqual(["look:gift gift", "wall:earlier premium", "wall:now free", "wall:theirs premium"]);
    await took(ADA); expect(await hear("charge.refunded", { refunded: true, payment_intent: "pi_old" })).toBe(200); expect(await has()).toEqual(["look:gift gift", "wall:earlier free", "wall:now premium", "wall:theirs premium"]); // the month before
    subs = {}; await took(BO); sub("sub_b", BO); await changed("sub_b"); await db.exec(`insert into public.subscriptions (id, account, customer, status, paid_to, until, renews, seen_at, created_at) values ('sub_1', '${BO}', 'cus_1', 'active', now() + interval '20 days', now() + interval '21 days', true, now(), now() - interval '1 day')`); await back(); expect(await has()).toEqual(all); // an earlier one still pays for it: this one was a mistake
    for (const f of [`take_back('${GONE}', 'sub_a', '2020-01-01')`, `buy_item('${BO}', 'theme:x', 'pi_x')`, "item_back('pi_x')", `premium_taken('${GONE}', '2020-01-01')`, "price_of('theme:x')"]) await expect(as(BO, `select public.${f}`)).rejects.toThrow(/permission denied/);
  });
  it("money back never locks a month another subscription was paid for, nor what they pay to keep", async () => {
    const other = (status: string, until: number, paidTo: number) => db.exec(`delete from public.subscriptions; delete from public.library; insert into public.subscriptions (id, account, customer, status, paid_to, until, renews, seen_at, created_at, every) values ('sub_1', '${ADA}', 'cus_1', '${status}', '${iso(paidTo)}', '${iso(until)}', true, now(), '${iso(NOW - 35 * DAY)}', 'month')`);
    const back = (keep = "{}") => db.query("select public.take_back($1, 'sub_b', $2, null, $3)", [ADA, iso(NOW - 34 * DAY), keep]);
    await other("past_due", NOW - 2 * DAY, NOW + 25 * DAY); await took(["theme:tea-room", "premium", NOW - 20 * DAY], ["theme:hi-fi-hour", "premium", NOW - DAY]); await back(); expect(await has()).toEqual(["theme:hi-fi-hour free", "theme:tea-room premium"]); // its first month was paid, the one that failed wasn't
    await other("active", NOW + 21 * DAY, NOW + 20 * DAY); await took(["theme:tea-room", "premium", NOW], ["theme:hi-fi-hour", "premium", NOW]); await back("{theme:tea-room}"); expect(await has()).toEqual(["theme:hi-fi-hour premium", "theme:tea-room bought"]);
  });
  it("a dispute we win opens again what it locked, but not what they gave back in a withdrawal", async () => {
    const say2 = async (type: string) => expect(await hear(type, { payment_intent: "pi_new" })).toBe(200);
    sub("sub_a", ADA); await changed("sub_a"); await took(["theme:tea-room", "premium", NOW + 60], ["theme:old", "free", NOW - 40 * DAY]); await say2("charge.dispute.created"); expect(await has()).toEqual(["theme:old free", "theme:tea-room free"]);
    await say2("charge.dispute.funds_reinstated"); expect(await has()).toEqual(["theme:old free", "theme:tea-room premium"]); expect(subs.sub_a.status).toBe("canceled");
    await db.exec("delete from public.library"); await took(["theme:tea-room", "free", NOW + 60]); subs.sub_a.metadata!.withdrawn = iso(NOW); await say2("charge.dispute.funds_reinstated"); expect(await has()).toEqual(["theme:tea-room free"]);
    for (const f of ["item_kept('pi_x')", `give_back('${GONE}', '2020-01-01', now())`]) await expect(as(BO, `select public.${f}`)).rejects.toThrow(/permission denied/);
  });
  it("a bill Stripe has lost isn't an unpaid one", async () => {
    sub("sub_a", ADA); await changed("sub_a"); await took(["theme:tea-room", "premium", NOW]); subs.sub_a = { ...subs.sub_a, status: "canceled", ended_at: NOW }; lost = ["invoice"]; expect(await changed("sub_a")).toBe(200); expect(await has()).toEqual(["theme:tea-room premium"]);
  });
  it("a bank that only asks something changes nothing", async () => {
    sub("sub_a", ADA); await changed("sub_a"); asked = []; expect(await hear("charge.dispute.created", { payment_intent: "pi_new", status: "warning_needs_response" })).toBe(200); expect(asked).toEqual([]); expect(subs.sub_a.status).toBe("active");
    expect(await hear("charge.dispute.funds_withdrawn", { payment_intent: "pi_new", status: "needs_response" })).toBe(200); expect(subs.sub_a.status).toBe("canceled"); // until it takes the money after all
  });
  it("a dispute that names only the charge counts too, and a subscription that isn't ours is left alone", async () => {
    sub("sub_a", ADA); await changed("sub_a"); await hear("charge.dispute.created", { payment_intent: null, charge: "ch_new" }); expect(subs.sub_a.status).toBe("canceled");
    subs = {}; sub("sub_x", undefined); expect(await hear("charge.refunded", { refunded: true, payment_intent: "pi_new" })).toBe(200); expect(subs.sub_x.status).toBe("active");
  });
  it("part of the money back, an older month's, or a payment for something else changes nothing", async () => {
    sub("sub_a", ADA); await changed("sub_a");
    for (const x of [{ refunded: false, payment_intent: "pi_new" }, { refunded: true, payment_intent: "pi_old" }, { refunded: true, payment_intent: null }]) expect(await hear("charge.refunded", x)).toBe(200);
    expect(subs.sub_a.status).toBe("active"); expect(await until()).toBe(iso(NOW + MONTH + DAY));
    expect(await hear("invoice.created", { id: "in_9" })).toBe(200);
  });
  it("two messages that cross: the state asked for last stays", async () => {
    sub("sub_a", ADA, { status: "incomplete" });
    let go = () => {}; slow = async () => { slow = null; await new Promise<void>((ok) => { go = ok; }); }; // the first answer is held up on its way back
    const first = changed("sub_a"); await vi.waitFor(() => expect(asked.length).toBe(1)); await new Promise((ok) => setTimeout(ok, 5));
    sub("sub_a", ADA); await changed("sub_a"); go(); await first;
    expect(await until()).toBe(iso(NOW + MONTH + DAY));
  });
  it("Premium given by hand that lasts longer stays, also after a refund", async () => {
    sub("sub_a", ADA); await changed("sub_a"); const far = iso(NOW + 365 * DAY);
    await db.query("update public.premium set until = $1 where id = $2", [far, ADA]);
    await changed("sub_a"); await hear("charge.refunded", { refunded: true, payment_intent: "pi_new" }); expect(await until()).toBe(far);
  });
  it("someone who paid twice keeps the first one, and the second is paid back and stopped", async () => {
    sub("sub_b", ADA); await changed("sub_b"); sub("sub_a", ADA, { latest_invoice: "in_a" }); stuck = "DELETE subscriptions/sub_a"; expect(await changed("sub_a")).toBe(500); stuck = ""; expect(await changed("sub_a")).toBe(200);
    expect(asked.filter((a) => a.startsWith("POST refunds"))).toEqual(Array(2).fill('POST refunds {"payment_intent":"pi_in_a","reason":"duplicate"}')); expect(sent).toEqual(["pi_in_a"]); // asked twice: Stripe pays back once
    expect([subs.sub_b.status, subs.sub_a.status]).toEqual(["active", "canceled"]); await changed("sub_a"); await changed("sub_b"); expect(subs.sub_b.status).toBe("active"); // Stripe's own messages after that
    expect(Date.parse((await until())!)).toBeGreaterThan((NOW + 29 * DAY) * 1000);
    sub("sub_c", BO, { status: "incomplete" }); await changed("sub_c"); sub("sub_d", BO); await changed("sub_d"); expect(subs.sub_d.status).toBe("active"); // a first try that failed isn't a payment
  });
  it("a refund Stripe refuses still stops the second one, and one it couldn't answer is tried again", async () => {
    sub("sub_a", ADA); await changed("sub_a"); const log = () => vi.mocked(console.error).mock.calls.at(-1)!.join(" ");
    sub("sub_b", ADA); refused = 429; expect(await changed("sub_b")).toBe(500); expect(subs.sub_b.status).toBe("active");
    refused = 403; expect(await changed("sub_b")).toBe(200); expect(subs.sub_b.status).toBe("canceled"); expect(log()).toContain("look in Stripe"); expect(subs.sub_b.metadata).toMatchObject({ refund: "by_hand" });
    sub("sub_c", ADA); refused = 400; expect(await changed("sub_c")).toBe(200); expect(subs.sub_c.status).toBe("canceled"); expect(log()).toContain("sent back"); expect(subs.sub_a.status).toBe("active");
  });
  it("a new one stays when the first ended at Stripe and we hadn't heard yet", async () => {
    for (const end of [() => { subs.sub_a.status = "canceled"; }, () => { delete subs.sub_a; }]) {
      sub("sub_a", ADA); await changed("sub_a"); end(); sub("sub_b", ADA); expect(await changed("sub_b")).toBe(200);
      expect(subs.sub_b.status).toBe("active"); expect(sent).toEqual([]); await db.exec("delete from public.subscriptions");
    }
  });
  it("asks Stripe to send it again when Stripe or the database didn't answer", async () => {
    sub("sub_a", ADA); down = true; expect(await changed("sub_a")).toBe(500); down = false;
    const broken = { ...till, rpc: async () => ({ data: null, error: new Error("x") }) }, text = JSON.stringify({ type: "customer.subscription.updated", data: { object: { id: "sub_a" } } });
    expect((await pay(new Request("https://x/", { method: "POST", headers: { "stripe-signature": await sign(text) }, body: text }), broken, (k) => KEYS[k], ask)).status).toBe(500);
  });
  it("leaves a subscription that isn't ours alone, and stops one paid for an account that's gone", async () => {
    sub("sub_x", undefined); expect(await changed("sub_x")).toBe(200); expect(subs.sub_x.status).toBe("active");
    sub("sub_g", GONE); expect(await changed("sub_g")).toBe(200); expect(subs.sub_g.status).toBe("canceled"); expect(sent).toEqual(["pi_in_2"]);
    expect(await changed("sub_never")).toBe(200); // Stripe has no such subscription: asking again changes nothing
    expect((await db.query("select * from public.subscriptions")).rows).toEqual([]);
  });
});

describe("buying one Premium thing", () => {
  const buy = (more: object = {}, who = "ada", env = KEYS) => { asked = []; return say(who, { job: "buy", item: "theme:tea-room", agreed: true, ...more }, env); }, paid = () => hear("checkout.session.completed", { id: "cs_1" });
  it("opens Stripe's page with our price, whatever the app says it costs, and writes down that they agreed", async () => {
    vi.useFakeTimers({ now: Date.UTC(2027, 1, 1), toFake: ["Date"] }); try { expect((await buy({ cents: 1, back: "/verse/templates/tea-room/" })).body.url).toBe("https://checkout.stripe.com/c/pay/cs_test_1"); } finally { vi.useRealTimers(); }
    const form = JSON.parse(asked.at(-1)!.slice(asked.at(-1)!.indexOf("{")));
    expect(form).toMatchObject({ mode: "payment", "managed_payments[enabled]": "true", "line_items[0][price_data][unit_amount]": "299", "line_items[0][price_data][currency]": "eur", "line_items[0][price_data][tax_behavior]": "inclusive", "line_items[0][price_data][product_data][name]": "Tea Room, a QloudUI theme", "metadata[account]": ADA, "metadata[item]": "theme:tea-room", "metadata[agreed]": "2027-02-01T00:00:00.000Z", success_url: "https://qloudui.com/verse/templates/tea-room/?bought=1" });
    expect(JSON.stringify(form)).not.toMatch(/email|allow_promotion_codes/);
    await buy({ item: "look:cursor-spirit-fox" }); expect(asked.at(-1)).toContain("Spirit Fox, a QloudUI cursor pack");
  });
  it("sells only what has a price, once, and not to who has Premium", async () => {
    // every Premium thing has a price of its own, none is for something that isn't there, and each costs less than a month of Premium
    const rows = (await db.query<{ item: string; cents: number }>("select item, cents from public.paid_items where item !~ ':\\*$' order by item")).rows, ours = [...PREMIUM_TEMPLATES.map((t) => `theme:${t.metadata.id}`), ...PREMIUM_CURSORS.map((c) => `look:cursor-${c}`), ...(walls as { id: string; paid?: boolean }[]).filter((w) => w.paid).map((w) => `wall:${w.id}`)];
    expect(rows.map((r) => r.item).sort()).toEqual(ours.sort()); expect(rows.filter((r) => r.cents < 149 || r.cents > 399)).toEqual([]);
    for (const item of ["look:free-one", "theme:made-up", "nothing", "theme:", "theme:x'; drop", undefined]) expect((await buy({ item })).status).toBe(404);
    expect((await buy({}, "")).status).toBe(401); expect((await buy({}, "ada", { ...KEYS, STRIPE_PRICE_ID: "" })).status).toBe(503);
    for (const got of ["premium", "bought", "gift"]) { await db.exec("delete from public.library"); await took(["theme:tea-room", got, NOW]); expect((await buy()).status).toBe(409); }
    await db.exec(`delete from public.library; insert into public.premium values ('${ADA}', now() + interval '1 day') on conflict (id) do update set until = excluded.until`); expect((await buy()).body.error).toContain("free with your Premium"); expect(asked).toEqual([]);
  });
  it("is theirs once Stripe has the money, however often it's told, and not a moment before", async () => {
    one.paid = "unpaid"; expect(await paid()).toBe(200); expect(await has()).toEqual([]);
    one.paid = "paid"; for (let i = 0; i < 2; i++) expect(await paid()).toBe(200); expect(await has()).toEqual(["theme:tea-room bought"]); expect(sent).toEqual([]);
    one.item = undefined; expect(await paid()).toBe(200); // the page of a subscription
  });
  it("can be bought while a renewal waits for a new card", async () => {
    sub("sub_a", ADA, { status: "past_due", items: { data: [{ current_period_start: NOW - 5 * DAY, current_period_end: NOW + 25 * DAY }] } }); await changed("sub_a"); expect((await buy()).body.url).toContain("checkout.stripe.com");
  });
  it("marks what Stripe won't send back, so it's done by hand", async () => {
    await took(["theme:tea-room", "gift", NOW]); for (const how of ["refused", "failed"]) { notes = {}; refused = how === "refused" ? 402 : 0; bounced = how === "failed"; expect(await paid()).toBe(200); expect(notes).toEqual({ "metadata[refund]": "by_hand" }); }
    notes = {}; expect(await hear("refund.failed", { id: "re_1", payment_intent: "pi_one" })).toBe(200); expect(notes).toEqual({ "metadata[refund]": "by_hand" });
  });
  it("sends the money back when they had it already or the account is gone", async () => {
    await took(["theme:tea-room", "premium", NOW]); expect(await paid()).toBe(200); expect(sent).toEqual(["pi_one"]); expect(await has()).toEqual(["theme:tea-room premium"]); // taken with Premium while the page to pay was open
    sent = []; moved = []; await db.exec("delete from public.library"); await took(["theme:tea-room", "gift", NOW]); expect(await paid()).toBe(200); expect(sent).toEqual(["pi_one"]); expect(await has()).toEqual(["theme:tea-room gift"]);
    sent = []; await db.exec("delete from auth.users"); expect(await paid()).toBe(200); expect(sent).toEqual(["pi_one"]);
  });
  it("locks when that money goes back, whichever message comes first, and touches no subscription", async () => {
    await paid(); sub("sub_a", ADA); expect(await hear("charge.refunded", { refunded: true, payment_intent: "pi_one" })).toBe(200); expect(await has()).toEqual(["theme:tea-room free"]); expect(subs.sub_a.status).toBe("active");
    await db.exec("delete from public.library"); one.refunded = true; await hear("charge.refunded", { refunded: true, payment_intent: "pi_one" }); expect(await paid()).toBe(200); expect(await has()).toEqual([]);
    one.refunded = false; await paid(); await hear("charge.dispute.created", { payment_intent: "pi_one" }); expect(await has()).toEqual(["theme:tea-room free"]); await hear("charge.dispute.funds_reinstated", { payment_intent: "pi_one" }); expect(await has()).toEqual(["theme:tea-room bought"]); // the bank asked, and we won
  });
});

describe("around it", () => {
  it("deleting an account stops what it pays first, and stays when that fails", async () => {
    sub("sub_a", ADA); await changed("sub_a");
    down = true; expect(await stopPaying(ADA, till, (k) => KEYS[k], ask)).toBe(false); down = false;
    expect(await stopPaying(BO, till, (k) => KEYS[k], ask)).toBe(true); expect(subs.sub_a.status).toBe("active");
    expect(await stopPaying(ADA, till, (k) => KEYS[k], ask)).toBe(true); expect(subs.sub_a.status).toBe("canceled");
    sub("sub_w", BO, { metadata: { account: BO, withdrawn: iso(NOW - 30) } }); await changed("sub_w"); expect(sent).toEqual([]); // withdrew, and it stopped before the money went back
    expect(await stopPaying(BO, till, (k) => KEYS[k], ask)).toBe(true); expect(sent).toEqual(["pi_in_2"]); expect(subs.sub_w.status).toBe("canceled");
    delete subs.sub_a; expect(await stopPaying(ADA, till, (k) => KEYS[k], ask)).toBe(true); // Stripe forgot it already
    expect(await stopPaying(ADA, { ...till, from: () => ({ select: () => ({ eq: async () => ({ data: null, error: new Error("x") }) }) }) }, (k) => KEYS[k], ask)).toBe(false);
  });
  it("an account reads only its own subscription, without Stripe's ids, and writes nothing", async () => {
    sub("sub_a", ADA); await changed("sub_a");
    expect(await as(ADA, "select status, renews from public.subscriptions")).toEqual([{ status: "active", renews: true }]);
    expect(await as(BO, "select status from public.subscriptions")).toEqual([]);
    for (const [who, q] of [["", "select status from public.subscriptions"], [ADA, "select customer from public.subscriptions"], [ADA, "update public.subscriptions set until = now() + interval '9 years'"], [ADA, "delete from public.subscriptions"],
      [ADA, `select public.set_subscription('sub_z','${ADA}','cus_z','active',now(),now() + interval '9 years',true,now())`]]) await expect(as(who, q)).rejects.toThrow(/permission denied/);
  });
  it("a member sees how much of the month they used: their own rows, inside the same windows the limits use", async () => {
    await db.exec(`delete from public.qloudy_asks; delete from public.library; insert into public.qloudy_asks values ('${ADA}', now()), ('${ADA}', now() - interval '30 days'), ('${ADA}', now() - interval '32 days'), ('${BO}', now());
      insert into public.library values ('${ADA}', 'wall:a', 'premium', now()), ('${ADA}', 'wall:b', 'free', now()), ('${ADA}', 'wall:c', 'premium', now() - interval '31 days')`);
    expect(await as(ADA, "select public.premium_used() as u")).toEqual([{ u: { messages: 2, wallpapers: 1 } }]); expect(await as(BO, "select public.premium_used() as u")).toEqual([{ u: { messages: 1, wallpapers: 0 } }]);
    await expect(as("", "select public.premium_used()")).rejects.toThrow(/permission denied/);
  });
});
