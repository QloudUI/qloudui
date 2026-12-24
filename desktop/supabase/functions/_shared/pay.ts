import { CORS } from "./account.ts";

/*
 * Paying for Qloudy Premium, through Stripe (supabase/README.md, Payments). Stripe is the seller on the receipt (its Managed Payments): it takes
 * the card, works out and pays the VAT, and answers disputes. No card detail ever comes near us.
 * The app asks for three things: the price, a page to pay on, a page to manage it. Stripe tells us the rest (heard()).
 * Only what Stripe says gives or ends Premium, and always from the subscription as it is at that moment, never from the message itself: a message
 * that comes twice, late or in the wrong order changes nothing. Without the three secrets buying is closed, and the app says so.
 * With a sandbox key it's open only to the accounts in PAY_TESTERS: play money would give real Premium.
 */
type Env = (k: string) => string | undefined;
type Rows<T> = PromiseLike<{ data: T[] | null; error: unknown }>;
export type Till = {
  auth: { getUser(jwt: string): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  from(table: string): { select(cols: string): { eq(c: string, v: string): Rows<Record<string, string>> } };
  rpc(name: "set_subscription", args: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
};
/** What Premium costs, from Stripe's own price. cents: of `currency`. vat: whether it's in the price already. test: Stripe's play money. */
export type Plan = { cents: number; currency: string; every: string; vat: boolean; test: boolean };
type Sub = { id: string; status: string; customer: string; metadata?: { account?: string }; ended_at: number | null; cancel_at_period_end: boolean; cancel_at?: number | null; latest_invoice: string | null; items: { data: { current_period_start: number; current_period_end: number }[] } };

const VERSION = "2025-03-31.basil"; // the first with Managed Payments
const SITE = "https://qloudui.com", HOME = "/app/#/profile"; // the app comes back to the profile, Qloudy Verse to the page you were on
const DAY = 86_400;
/** Stripe still charges for it, or will try to. */
const LIVE = new Set(["active", "trialing", "past_due", "unpaid", "paused", "incomplete"]);
/** The same without a first payment that never went through: they may try again. */
const PAID = new Set([...LIVE].filter((s) => s !== "incomplete"));
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });
const keyOf = (env: Env, name: string) => env(name)?.trim() || "";
const open = (env: Env) => ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "STRIPE_PRICE_ID"].every((k) => keyOf(env, k));
/** Whether this account may buy now. No account: whether everyone may. */
const sells = (env: Env, me: string | null) => open(env) && (/^[rs]k_live_/.test(keyOf(env, "STRIPE_SECRET_KEY")) || (!!me && keyOf(env, "PAY_TESTERS").split(",").some((id) => id.trim() === me)));

/** One question to Stripe. Its errors carry the status and Stripe's short code, never the key or who asked. */
async function stripe<T>(env: Env, ask: typeof fetch, method: "GET" | "POST" | "DELETE", path: string, form?: Record<string, string>, once?: string): Promise<T> {
  const query = method === "GET" && form ? `?${new URLSearchParams(form)}` : "";
  const res = await ask(`https://api.stripe.com/v1/${path}${query}`, { method, signal: AbortSignal.timeout(15_000),
    headers: { authorization: `Bearer ${keyOf(env, "STRIPE_SECRET_KEY")}`, "stripe-version": VERSION, ...(method === "POST" && { "content-type": "application/x-www-form-urlencoded" }), ...(once && { "idempotency-key": once }) },
    ...(method === "POST" && { body: new URLSearchParams(form).toString() }) });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw Object.assign(new Error(`Stripe ${res.status} ${body?.error?.code ?? ""}`.trim()), { status: res.status });
  return body as T;
}
/** Stripe has no such thing: ended already, or deleted, as when someone has Stripe delete their data. */
const gone = (e: unknown) => e instanceof Error && e.message.endsWith(" resource_missing");
const orNull = (e: unknown) => { if (gone(e)) return null; throw e; };
/** What went wrong, for the log: our own short words, or only the kind of error, as its text can repeat a key. */
const why = (e: unknown) => (e instanceof Error && /^Stripe \d/.test(e.message) ? e.message : (e as Error)?.name ?? "error");

let kept: { plan: Plan; at: number } | null = null; // ten minutes, so looking at Premium never waits on Stripe twice
export const forget = () => { kept = null; }; // for the tests
async function planOf(env: Env, ask: typeof fetch): Promise<Plan> {
  if (kept && Date.now() - kept.at < 600_000) return kept.plan;
  const p = await stripe<{ unit_amount: number; currency: string; livemode: boolean; tax_behavior: string; recurring: { interval: string } | null }>(env, ask, "GET", `prices/${encodeURIComponent(keyOf(env, "STRIPE_PRICE_ID"))}`);
  if (!p.recurring || !p.unit_amount) throw new Error("Stripe 200 not a monthly or yearly price");
  const plan = { cents: p.unit_amount, currency: p.currency, every: p.recurring.interval, vat: p.tax_behavior === "inclusive", test: !p.livemode };
  kept = { plan, at: Date.now() };
  return plan;
}

/** Until when it gives Premium, in seconds. Paid: a day past the paid month, so a slow renewal locks nobody out. When a renewal's card is
 *  refused: three days to fix it, from the day it was due. Ended, refunded or never paid: no further than that moment. */
export function lasts(s: Sub): number {
  const { current_period_start: from, current_period_end: to } = s.items.data[0];
  return s.status === "active" || s.status === "trialing" ? to + DAY : s.status === "past_due" ? from + 3 * DAY : s.ended_at ?? from;
}

export async function pay(req: Request, db: Till, env: Env, ask: typeof fetch = fetch): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const from = req.headers.get("stripe-signature");
  if (from !== null) return heard(req, from, db, env, ask);
  const body = await req.json().catch(() => null) as { job?: unknown; back?: unknown } | null, job = body?.job;
  try {
    if (job !== "plan" && job !== "start" && job !== "manage") return reply({ error: "Unknown job." }, 400);
    if (job === "plan" && (!open(env) || sells(env, null))) return reply({ plan: open(env) ? await planOf(env, ask) : null }); // the price is for everyone
    const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    const who = jwt ? await db.auth.getUser(jwt) : null, me = (who && !who.error && who.data.user?.id) || null;
    if (job === "plan") return reply({ plan: sells(env, me) ? await planOf(env, ask) : null });
    if (!me) return reply({ error: "Sign in first." }, 401);
    if (job === "start" && !sells(env, me)) return reply({ error: "Subscriptions aren't open yet." }, 503);
    if (!keyOf(env, "STRIPE_SECRET_KEY")) return reply({ error: "This can't be opened right now. Try again later." }, 503); // cancelling stays possible while buying is closed
    const [subs, premium] = await Promise.all([db.from("subscriptions").select("customer, status, seen_at").eq("account", me), db.from("premium").select("until").eq("id", me)]);
    if (subs.error || premium.error) return reply({ error: "Your account couldn't be read. Nothing was charged. Try again." }, 500);
    const mine = (subs.data ?? []).toSorted((a, b) => Date.parse(b.seen_at) - Date.parse(a.seen_at)), live = mine.find((s) => PAID.has(s.status));
    let customer = (live ?? mine[0])?.customer;
    const back = typeof body?.back === "string" && /^\/verse\/[\w/-]{0,120}(\?id=[\w-]{1,64})?$/.test(body.back) ? body.back : HOME; // only ever our own pages
    if (job === "manage" || live) { // someone who pays already never gets a second subscription: they get the page to manage the one they have
      const page = customer ? await stripe<{ url: string }>(env, ask, "POST", "billing_portal/sessions", { customer, return_url: SITE + back }).catch(orNull) : null;
      if (page) return reply({ url: page.url });
      if (job === "manage") return reply({ error: "There's no subscription on this account." }, 404);
      customer = undefined; // Stripe deleted them, and the subscription with it
    }
    if (Date.parse(premium.data?.[0]?.until ?? "") > Date.now()) return reply({ error: "You have Premium already, so there's nothing to pay." }, 409); // given by hand
    const form = {
      mode: "subscription", "managed_payments[enabled]": "true", "line_items[0][price]": keyOf(env, "STRIPE_PRICE_ID"), "line_items[0][quantity]": "1",
      client_reference_id: me, "subscription_data[metadata][account]": me, // the account's id and nothing else: the person types their email on Stripe's page
      success_url: `${SITE}${back}${back.includes("?") ? "&" : "?"}paid=1`, cancel_url: SITE + back,
      expires_at: String(Math.floor(Date.now() / 1000) + 35 * 60), // Stripe's shortest is 30 minutes: a page left open can't be paid on days later
    }, page = (more?: { customer: string }) => stripe<{ url: string }>(env, ask, "POST", "checkout/sessions", { ...form, ...more });
    return reply({ url: ((customer ? await page({ customer }).catch(orNull) : null) ?? await page()).url });
  } catch (e) {
    console.error("pay", String(job), why(e));
    return reply({ error: job === "plan" ? "The price couldn't be loaded." : "Stripe didn't answer. Nothing was charged. Try again in a moment." }, 502);
  }
}

/** Whether Stripe wrote this message: its HMAC over the time and the exact text, at most five minutes old. */
export async function signed(text: string, header: string, secret: string, now = Date.now()): Promise<boolean> {
  const parts = header.split(",").map((p) => p.trim().split("=", 2)), at = parts.find(([k]) => k === "t")?.[1] ?? "", write = new TextEncoder();
  if (!secret || !/^\d{1,12}$/.test(at) || Math.abs(now / 1000 - Number(at)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", write.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const [k, v] of parts) if (k === "v1" && /^[0-9a-f]{64}$/.test(v ?? "") && await crypto.subtle.verify("HMAC", key, Uint8Array.from(v.match(/../g)!, (h) => parseInt(h, 16)), write.encode(`${at}.${text}`))) return true;
  return false;
}

/** A message from Stripe. Anything but 200 makes Stripe send it again, for three days. */
async function heard(req: Request, header: string, db: Till, env: Env, ask: typeof fetch): Promise<Response> {
  const text = await req.text();
  if (!(await signed(text, header, keyOf(env, "STRIPE_WEBHOOK_SECRET")))) return reply({ error: "Not signed by Stripe." }, 400);
  const e = JSON.parse(text) as { type: string; data: { object: { id: string; refunded?: boolean; payment_intent?: string | null; charge?: string | null } } }, about = e.data.object;
  try {
    if (e.type.startsWith("customer.subscription.")) await settle(about.id, db, env, ask);
    // money back ends it: a whole refund of the month that's running, or a payment the bank is asked to take back
    else if ((e.type === "charge.refunded" && about.refunded) || e.type === "charge.dispute.created") {
      const payment = about.payment_intent ?? (about.charge ? (await stripe<{ payment_intent: string | null }>(env, ask, "GET", `charges/${about.charge}`)).payment_intent : null); // some disputes name only the charge
      for (const { sub, invoice } of payment ? await paidWith(payment, env, ask) : []) {
        const s = await stripe<Sub>(env, ask, "GET", `subscriptions/${sub}`);
        if (!s.metadata?.account) continue; // not one of ours
        if (LIVE.has(s.status) && (e.type !== "charge.refunded" || s.latest_invoice === invoice)) await stripe(env, ask, "DELETE", `subscriptions/${sub}`);
        await settle(sub, db, env, ask);
      }
    }
    return reply({ ok: true });
  } catch (x) {
    console.error("pay heard", e.type, why(x));
    if (gone(x)) return reply({ ok: true }); // asking again won't bring it back
    return reply({ error: "Try again." }, 500);
  }
}

/** The subscriptions a payment was for (docs.stripe.com/billing/subscriptions/webhooks, refund and dispute events). */
async function paidWith(payment: string, env: Env, ask: typeof fetch) {
  const list = await stripe<{ data: { invoice: string }[] }>(env, ask, "GET", "invoice_payments", { "payment[type]": "payment_intent", "payment[payment_intent]": payment, status: "paid" });
  const found: { sub: string; invoice: string }[] = [];
  for (const { invoice } of list.data) {
    const sub = (await stripe<{ parent: { subscription_details?: { subscription?: string } } | null }>(env, ask, "GET", `invoices/${invoice}`)).parent?.subscription_details?.subscription;
    if (sub) found.push({ sub, invoice });
  }
  return found;
}

/** Ask Stripe how a subscription stands and write that down. */
async function settle(id: string, db: Till, env: Env, ask: typeof fetch) {
  const seen = new Date().toISOString(), s = await stripe<Sub>(env, ask, "GET", `subscriptions/${encodeURIComponent(id)}`), who = s.metadata?.account; // the time from before asking: see set_subscription
  if (!who) return; // not one of ours: made by hand in Stripe
  const at = (sec: number) => new Date(sec * 1000).toISOString();
  const { data, error } = await db.rpc("set_subscription", { sub: s.id, who, cust: s.customer, state: s.status, paid: at(s.items.data[0].current_period_end), ends: at(lasts(s)), again: s.status === "active" && !s.cancel_at_period_end && !s.cancel_at, seen });
  if (error) throw new Error("the database");
  if (data === false && LIVE.has(s.status)) return undo(s, env, ask); // paid on a page left open after the account was deleted
  if (!PAID.has(s.status)) return;
  const all = await db.from("subscriptions").select("id, status, created_at").eq("account", who);
  if (!all.data) throw new Error("the database");
  const paid = all.data.filter((x) => PAID.has(x.status)).toSorted((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || (a.id < b.id ? -1 : 1));
  for (const x of paid.slice(0, Math.max(0, paid.findIndex((p) => p.id === s.id)))) { // paid twice, say from two tabs: the one we heard of first stays, if Stripe says it still runs
    const first = await stripe<Sub>(env, ask, "GET", `subscriptions/${x.id}`).catch(orNull);
    if (first && PAID.has(first.status)) return undo(s, env, ask);
  }
}

/** Takes back a subscription nobody should have paid: the money first, then the subscription, so when it stops halfway Stripe's next message does all of it again, and the money still goes back once. */
async function undo(s: Sub, env: Env, ask: typeof fetch) {
  const { data } = s.latest_invoice ? await stripe<{ data: { payment: { payment_intent?: string } }[] }>(env, ask, "GET", "invoice_payments", { invoice: s.latest_invoice, status: "paid" }) : { data: [] };
  const payments = data.flatMap((p) => p.payment.payment_intent ?? []);
  let back = 0;
  for (const payment_intent of payments) await stripe(env, ask, "POST", "refunds", { payment_intent, reason: "duplicate" }, `undo-${payment_intent}`)
    .then(() => { back++; }, (e) => { if (/ charge_already_refunded$/.test(e.message)) back++; else if (![400, 402, 403, 404].includes(e.status)) throw e; }); // refused for good: stop it all the same, and the log asks for a look
  await stripe(env, ask, "DELETE", `subscriptions/${s.id}`);
  console.error(back && back === payments.length ? "pay: paid twice or for no account, sent back and stopped:" : "pay: paid twice or for no account, stopped, look in Stripe whether money has to go back:", s.id);
}

/** Before an account is deleted: stop every subscription it still pays for. False when that didn't work, so the account stays. */
export async function stopPaying(account: string, db: Pick<Till, "from">, env: Env, ask: typeof fetch = fetch): Promise<boolean> {
  const { data, error } = await db.from("subscriptions").select("id, status").eq("account", account);
  if (error) return false;
  try {
    for (const s of data ?? []) if (LIVE.has(s.status)) await stripe(env, ask, "DELETE", `subscriptions/${s.id}`).catch((e) => { if (e.status !== 404) throw e; }); // 404: it ended already
    return true;
  } catch (e) { console.error("pay stop", why(e)); return false; }
}
