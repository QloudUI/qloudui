// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import sql from "./migrations/20261229000000_subscriptions.sql?raw";
import { forget, lasts, pay, signed, stopPaying, type Till } from "./functions/_shared/pay";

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
    create table public.qloudy_asks (account uuid, asked_at timestamptz); create table public.library (account uuid, item text, got text, got_at timestamptz);`);
  await db.exec(sql);
});

type Sub = Parameters<typeof lasts>[0];
let subs: Record<string, Sub>, asked: string[], once: string[], lost: string[], stuck: string, refused: number, down: boolean, slow: ((path: string) => Promise<void>) | null;
const sub = (id: string, account: string | undefined, x: Partial<Sub> = {}): Sub => (subs[id] = { id, status: "active", customer: `cus_${id.slice(4)}`, metadata: account ? { account } : {}, ended_at: null, cancel_at_period_end: false, latest_invoice: "in_2", items: { data: [{ current_period_start: NOW, current_period_end: NOW + MONTH }] }, ...x });
beforeEach(async () => { subs = {}; asked = []; once = []; lost = []; stuck = ""; refused = 0; down = false; slow = null; forget(); vi.spyOn(console, "error").mockImplementation(() => {}); await db.exec(`reset role; delete from auth.users; insert into auth.users values ('${ADA}'), ('${BO}')`); });

/** Stripe, as far as pay.ts asks it things. Payment pi_new paid the invoice of this month, pi_old the one before. */
const ask = (async (url: string, o: RequestInit) => {
  const u = new URL(url), path = u.pathname.slice(4), form = Object.fromEntries(new URLSearchParams(String(o.body ?? "")));
  asked.push(`${o.method} ${path}${o.body ? ` ${JSON.stringify(form)}` : ""}`);
  expect(new Headers(o.headers).get("authorization")).toMatch(/^Bearer (rk_live|sk_test)_x$/); if (path === "refunds") once.push(new Headers(o.headers).get("idempotency-key")!);
  if (down || `${o.method} ${path}` === stuck) return new Response(JSON.stringify({ error: { code: "api_error", message: "rk_live_x" } }), { status: 500 });
  const id = path.split("/")[1], say = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status });
  if (path.startsWith("prices/")) return say({ unit_amount: 699, currency: "eur", livemode: String(new Headers(o.headers).get("authorization")).includes("live"), tax_behavior: "inclusive", recurring: { interval: "month" } });
  if (lost.includes(form.customer)) return say({ error: { code: "resource_missing" } }, 400); // Stripe deleted this customer
  if (path === "refunds" && refused) return say({ error: { code: refused === 400 ? "charge_already_refunded" : "nope" } }, refused);
  if (path === "refunds") return say({ id: "re_1" }); if (path === "charges/ch_new") return say({ payment_intent: "pi_new" });
  if (path === "checkout/sessions") return say({ url: "https://checkout.stripe.com/c/pay/cs_test_1" });
  if (path === "billing_portal/sessions") return say({ url: "https://billing.stripe.com/p/session/1" });
  if (path === "invoice_payments" && u.searchParams.has("invoice")) return say({ data: [{ payment: { payment_intent: `pi_${u.searchParams.get("invoice")}` } }] });
  if (path === "invoice_payments") return say({ data: [{ invoice: u.searchParams.get("payment[payment_intent]") === "pi_new" ? "in_2" : "in_1" }] });
  if (path.startsWith("invoices/")) return say({ parent: { subscription_details: { subscription: Object.keys(subs)[0] } } });
  if (!subs[id]) return say({ error: { code: "resource_missing" } }, 404);
  if (o.method === "DELETE") subs[id] = { ...subs[id], status: "canceled", ended_at: NOW };
  const now = structuredClone(subs[id]); await slow?.(path);
  return say(now);
}) as unknown as typeof fetch;
const people: Record<string, string> = { ada: ADA, bo: BO };
const till: Till = {
  auth: { getUser: async (jwt) => ({ data: { user: people[jwt] ? { id: people[jwt] } : null }, error: people[jwt] ? null : new Error("bad") }) },
  from: (table) => ({ select: (cols) => ({ eq: async (c, v) => ({ data: (await db.query(`select ${cols} from public.${table} where ${c} = $1`, [v])).rows.map((r) => Object.fromEntries(Object.entries(r as object).map(([k, x]) => [k, x instanceof Date ? x.toISOString() : x]))), error: null }) }) }),
  rpc: async (_, a) => { try { return { data: (await db.query("select public.set_subscription($1,$2,$3,$4,$5,$6,$7,$8) as ok", [a.sub, a.who, a.cust, a.state, a.paid, a.ends, a.again, a.seen])).rows.map((r) => (r as { ok: boolean }).ok)[0], error: null }; } catch (error) { return { data: null, error }; } },
};
const say = async (who: string, body: object, env = KEYS) => { const r = await pay(new Request("https://x/", { method: "POST", headers: who ? { authorization: `Bearer ${who}` } : {}, body: JSON.stringify(body) }), till, (k) => env[k], ask); return { status: r.status, body: await r.json() }; };
async function sign(text: string, at = NOW, secret = KEYS.STRIPE_WEBHOOK_SECRET) {
  const w = new TextEncoder(), key = await crypto.subtle.importKey("raw", w.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return `t=${at},v1=${Buffer.from(await crypto.subtle.sign("HMAC", key, w.encode(`${at}.${text}`))).toString("hex")},v0=abc,payload=1`;
}
const hear = async (type: string, object: object) => { const text = JSON.stringify({ type, data: { object } }); return (await pay(new Request("https://x/", { method: "POST", headers: { "stripe-signature": await sign(text) }, body: text }), till, (k) => KEYS[k], ask)).status; };
const changed = (id: string) => hear("customer.subscription.updated", { id });
const until = async (who = ADA) => (await db.query<{ until: Date }>("select until from public.premium where id = $1", [who])).rows[0]?.until.toISOString() ?? null;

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
    expect((await say("ada", { job: "start", account: BO })).body.url).toBe("https://checkout.stripe.com/c/pay/cs_test_1");
    const { expires_at, ...sent } = JSON.parse(asked[0].slice(asked[0].indexOf("{"))); expect(Number(expires_at) - Date.now() / 1000).toBeGreaterThan(31 * 60); expect(Number(expires_at) - Date.now() / 1000).toBeLessThan(40 * 60);
    expect(sent).toEqual({ mode: "subscription", "managed_payments[enabled]": "true", "line_items[0][price]": "price_1", "line_items[0][quantity]": "1", client_reference_id: ADA, "subscription_data[metadata][account]": ADA,
      success_url: "https://qloudui.com/app/#/profile?paid=1", cancel_url: "https://qloudui.com/app/#/profile" }); // no email, no name
  });
  it("comes back to our own pages only", async () => {
    const back = async (b: unknown) => { asked = []; await say("ada", { job: "start", back: b }); return JSON.parse(asked[0].slice(asked[0].indexOf("{"))).success_url; };
    expect(await back("/verse/w/gold/")).toBe("https://qloudui.com/verse/w/gold/?paid=1");
    expect(await back(`/verse/w/?id=${ADA}`)).toBe(`https://qloudui.com/verse/w/?id=${ADA}&paid=1`);
    for (const bad of ["https://evil.example", "//evil.example", ".evil.example/", "@evil.example", "/verse/../x", "/app/#/ai?x=1", 7, null]) expect(await back(bad)).toBe("https://qloudui.com/app/#/profile?paid=1");
  });
  it("gives someone who pays already the page to manage it, never a second subscription", async () => {
    sub("sub_a", ADA); await changed("sub_a"); asked = [];
    for (const job of ["start", "manage"]) expect((await say("ada", { job })).body).toEqual({ url: "https://billing.stripe.com/p/session/1" });
    expect(asked.join()).not.toContain("checkout"); expect(asked[0]).toContain('"customer":"cus_a"');
    expect((await say("bo", { job: "manage" })).status).toBe(404);
  });
  it("lets someone come back after it ended, or after a first payment that failed, as the same customer", async () => {
    for (const x of [{ status: "canceled", ended_at: NOW }, { status: "incomplete" }]) {
      sub("sub_a", ADA, x); await changed("sub_a"); asked = [];
      expect((await say("ada", { job: "start" })).body.url).toContain("checkout"); expect(asked[0]).toContain('"customer":"cus_a"');
    }
  });
  it("sells nothing to someone who was given Premium", async () => {
    await db.exec(`insert into public.premium values ('${ADA}', now() + interval '1 year')`);
    expect((await say("ada", { job: "start" })).status).toBe(409); expect(asked).toEqual([]);
  });
  it("says so when Stripe is down, and never logs the key", async () => {
    down = true; expect((await say("ada", { job: "start" })).status).toBe(502); expect((await say("", { job: "plan" })).status).toBe(502);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("live_x");
  });
  it("with play money, only the accounts named as testers see a price or can pay", async () => {
    const play = { ...KEYS, STRIPE_SECRET_KEY: "sk_test_x" }, named = { ...play, PAY_TESTERS: `${GONE}, ${ADA}` };
    for (const [who, env] of [["", play], ["ada", play], ["", named], ["bo", named]] as const) expect((await say(who, { job: "plan" }, env)).body).toEqual({ plan: null });
    for (const [who, env] of [["ada", play], ["bo", named]] as const) expect((await say(who, { job: "start" }, env)).status).toBe(503);
    expect(asked).toEqual([]);
    expect((await say("ada", { job: "plan" }, named)).body.plan.test).toBe(true); expect((await say("ada", { job: "start" }, named)).status).toBe(200);
  });
  it("while buying is closed, someone who pays can still cancel", async () => {
    sub("sub_a", ADA); await changed("sub_a"); const { STRIPE_SECRET_KEY } = KEYS;
    expect((await say("ada", { job: "manage" }, { STRIPE_SECRET_KEY })).body).toEqual({ url: "https://billing.stripe.com/p/session/1" }); expect((await say("ada", { job: "manage" }, {})).status).toBe(503);
  });
  it("someone whose data Stripe deleted can subscribe again, as a new customer", async () => {
    for (const x of [{}, { status: "canceled", ended_at: NOW - 5 }]) {
      sub("sub_a", ADA, x); await changed("sub_a"); await db.exec("update public.premium set until = now() - interval '1 day'"); lost = ["cus_a"]; asked = [];
      expect((await say("ada", { job: "manage" })).status).toBe(404); expect((await say("ada", { job: "start" })).body.url).toContain("checkout"); expect(asked.at(-1)).not.toContain("cus_a"); lost = [];
    }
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
    expect(asked.filter((a) => a.startsWith("POST refunds"))).toEqual(Array(2).fill('POST refunds {"payment_intent":"pi_in_a","reason":"duplicate"}')); expect(once).toEqual(["undo-pi_in_a", "undo-pi_in_a"]); // asked twice under one name: Stripe pays back once
    expect([subs.sub_b.status, subs.sub_a.status]).toEqual(["active", "canceled"]); await changed("sub_a"); await changed("sub_b"); expect(subs.sub_b.status).toBe("active"); // Stripe's own messages after that
    expect(Date.parse((await until())!)).toBeGreaterThan((NOW + 29 * DAY) * 1000);
    sub("sub_c", BO, { status: "incomplete" }); await changed("sub_c"); sub("sub_d", BO); await changed("sub_d"); expect(subs.sub_d.status).toBe("active"); // a first try that failed isn't a payment
  });
  it("a refund Stripe refuses still stops the second one, and one it couldn't answer is tried again", async () => {
    sub("sub_a", ADA); await changed("sub_a"); const log = () => vi.mocked(console.error).mock.calls.at(-1)!.join(" ");
    sub("sub_b", ADA); refused = 429; expect(await changed("sub_b")).toBe(500); expect(subs.sub_b.status).toBe("active");
    refused = 403; expect(await changed("sub_b")).toBe(200); expect(subs.sub_b.status).toBe("canceled"); expect(log()).toContain("look in Stripe");
    sub("sub_c", ADA); refused = 400; expect(await changed("sub_c")).toBe(200); expect(subs.sub_c.status).toBe("canceled"); expect(log()).toContain("sent back"); expect(subs.sub_a.status).toBe("active");
  });
  it("a new one stays when the first ended at Stripe and we hadn't heard yet", async () => {
    for (const end of [() => { subs.sub_a.status = "canceled"; }, () => { delete subs.sub_a; }]) {
      sub("sub_a", ADA); await changed("sub_a"); end(); sub("sub_b", ADA); expect(await changed("sub_b")).toBe(200);
      expect(subs.sub_b.status).toBe("active"); expect(once).toEqual([]); await db.exec("delete from public.subscriptions");
    }
  });
  it("asks Stripe to send it again when Stripe or the database didn't answer", async () => {
    sub("sub_a", ADA); down = true; expect(await changed("sub_a")).toBe(500); down = false;
    const broken = { ...till, rpc: async () => ({ data: null, error: new Error("x") }) }, text = JSON.stringify({ type: "customer.subscription.updated", data: { object: { id: "sub_a" } } });
    expect((await pay(new Request("https://x/", { method: "POST", headers: { "stripe-signature": await sign(text) }, body: text }), broken, (k) => KEYS[k], ask)).status).toBe(500);
  });
  it("leaves a subscription that isn't ours alone, and stops one paid for an account that's gone", async () => {
    sub("sub_x", undefined); expect(await changed("sub_x")).toBe(200); expect(subs.sub_x.status).toBe("active");
    sub("sub_g", GONE); expect(await changed("sub_g")).toBe(200); expect(subs.sub_g.status).toBe("canceled"); expect(once).toEqual(["undo-pi_in_2"]);
    expect(await changed("sub_never")).toBe(200); // Stripe has no such subscription: asking again changes nothing
    expect((await db.query("select * from public.subscriptions")).rows).toEqual([]);
  });
});

describe("around it", () => {
  const as = async (who: string, q: string) => { await db.exec("begin"); try { await db.exec(`select set_config('request.jwt.claim.sub', '${who}', true); set local role ${who ? "authenticated" : "anon"}`); return (await db.query(q)).rows; } finally { await db.exec("rollback"); } };
  it("deleting an account stops what it pays first, and stays when that fails", async () => {
    sub("sub_a", ADA); await changed("sub_a");
    down = true; expect(await stopPaying(ADA, till, (k) => KEYS[k], ask)).toBe(false); down = false;
    expect(await stopPaying(BO, till, (k) => KEYS[k], ask)).toBe(true); expect(subs.sub_a.status).toBe("active");
    expect(await stopPaying(ADA, till, (k) => KEYS[k], ask)).toBe(true); expect(subs.sub_a.status).toBe("canceled");
    delete subs.sub_a; expect(await stopPaying(ADA, till, (k) => KEYS[k], ask)).toBe(true); // Stripe forgot it already
    expect(await stopPaying(ADA, { from: () => ({ select: () => ({ eq: async () => ({ data: null, error: new Error("x") }) }) }) }, (k) => KEYS[k], ask)).toBe(false);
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
