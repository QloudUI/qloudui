import { CORS } from "./account.ts";

/*
 * Paying for Qloudy Premium, through Stripe (supabase/README.md, Payments). Stripe is the seller on the receipt (its Managed Payments): it takes
 * the card, works out and pays the VAT, and answers disputes. No card detail ever comes near us.
 * The app asks for the price, a page to pay on, and a page for the card and receipts. Cancelling, keeping it after all and taking the money back
 * happen in the app itself (change()). One Premium thing can be bought on its own too (buyOne()). Stripe tells us the rest (heard()).
 * Only what Stripe says gives or ends Premium, and always from the subscription as it is at that moment, never from the message itself: a message
 * that comes twice, late or in the wrong order changes nothing. Without the three secrets buying is closed, and the app says so.
 * With a sandbox key it's open only to the accounts in PAY_TESTERS: play money would give real Premium.
 */
type Env = (k: string) => string | undefined;
type Rows<T> = PromiseLike<{ data: T[] | null; error: unknown }>;
export type Till = {
  auth: { getUser(jwt: string): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  from(table: string): { select(cols: string): { eq(c: string, v: string): Rows<Record<string, string>> } };
  rpc(name: "set_subscription" | "take_back" | "premium_taken" | "price_of" | "buy_item" | "item_back" | "hold_withdrawal" | "item_kept" | "give_back", args: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
};
/** What Premium costs, from Stripe's own price. cents: of `currency`. vat: whether it's in the price already. test: Stripe's play money. */
export type Plan = { cents: number; currency: string; every: string; vat: boolean; test: boolean };
type Sub = { id: string; status: string; customer: string; created?: number; /** agreed: when they ticked that Premium starts at once. withdrawn: when they took it back; back: how much of the money, when not all; keep: what they pay for instead. */ metadata?: { account?: string; agreed?: string; withdrawn?: string; back?: string; keep?: string; /** sum: what goes back, all or a part, with its currency: "354 usd" */ sum?: string; refund?: string }; ended_at: number | null; cancel_at_period_end: boolean; cancel_at?: number | null; latest_invoice: string | null; items: { data: { current_period_start: number; current_period_end: number; price?: { recurring: { interval: string } | null } }[] } };

const VERSION = "2025-03-31.basil"; // the first with Managed Payments
const SITE = "https://qloudui.com", HOME = "/app/#/profile"; // the app comes back to the profile, Qloudy Verse to the page you were on
const DAY = 86_400;
const CODE_FROM = Date.UTC(2026, 11, 31, 10), CODE_UNTIL = Date.UTC(2027, 0, 2, 12); // the first-day code: from when 1 January starts anywhere until it is over everywhere there is a box for it. subscribe.tsx and verse.js say the same. The code itself is never written in this public repository
/** What someone does with the subscription they have, in the app. */
const CHANGES = new Set(["cancel", "keep", "back", "withdraw", "why"]); // back: what a withdrawal would send back
/** Where the law gives 14 days to change your mind: the EU, Iceland, Liechtenstein, Norway and the United Kingdom. Elsewhere a payment is final. */
const EUROPE = new Set("AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK GB AX GF GP MF MQ RE YT".split(" ")); // the last seven are parts of Finland and France with a code of their own
const AGAIN = 90 * DAY; // after a withdrawal, so long until the same account can subscribe again
const ART = "txcd_10505001"; // Stripe's tax code for finished digital artwork, downloaded, for good
/** Why someone stopped, in Stripe's words for it: they're counted in its dashboard. */
const WHY = new Set(["too_expensive", "unused", "missing_features", "low_quality", "switched_service", "other"]);
const PER = new Set(["month", "year"]); // the passes there are (src/pass.tsx)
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
  const body = await req.json().catch(() => null) as Asked | null, job = body?.job, changes = typeof job === "string" && CHANGES.has(job);
  try {
    if ((job !== "plan" && job !== "start" && job !== "buy" && job !== "manage" && !changes) || (job === "why" && !WHY.has(String(body?.why)))) return reply({ error: "Unknown job." }, 400);
    if (job === "plan" && (!open(env) || sells(env, null))) return reply({ plan: open(env) ? await planOf(env, ask) : null }); // the price is for everyone
    const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    const who = jwt ? await db.auth.getUser(jwt) : null, me = (who && !who.error && who.data.user?.id) || null;
    if (job === "plan") return reply({ plan: sells(env, me) ? await planOf(env, ask) : null });
    if (!me) return reply({ error: "Sign in first." }, 401);
    if ((job === "start" || job === "buy") && !sells(env, me)) return reply({ error: job === "buy" ? "Buying isn't open yet." : "Subscriptions aren't open yet." }, 503);
    if ((job === "start" || job === "buy") && body?.agreed !== true) return reply({ error: "Tick the box first. Nothing was charged." }, 400);
    if (!keyOf(env, "STRIPE_SECRET_KEY")) return reply({ error: "This can't be opened right now. Try again later." }, 503); // cancelling stays possible while buying is closed
    const [subs, premium] = await Promise.all([db.from("subscriptions").select("id, customer, status, seen_at, created_at, withdrawn_at").eq("account", me), db.from("premium").select("until").eq("id", me)]);
    if (subs.error || premium.error) return reply({ error: "Your account couldn't be read. Nothing was charged. Try again." }, 500);
    const mine = (subs.data ?? []).toSorted((a, b) => Date.parse(b.seen_at) - Date.parse(a.seen_at)), live = mine.filter((s) => PAID.has(s.status)).toSorted(older)[0]; // of two, the one that stays (settle)
    if (changes) {
      const one = live ?? (job === "why" || job === "withdraw" || job === "back" ? mine.find((s) => s.withdrawn_at) ?? mine[0] : undefined); // after it ended they may still say why, or ask again for a withdrawal whose answer got lost
      return one ? await change(job as string, one.id, me, body!, db, env, ask) : reply({ error: "There's no subscription on this account." }, 404);
    }
    let customer: string | undefined = (live ?? mine[0])?.customer;
    const back = typeof body?.back === "string" && /^\/verse\/[\w/-]{0,120}(\?id=[\w-]{1,64})?$/.test(body.back) ? body.back : HOME; // only ever our own pages
    if (job === "manage" || (live && job === "start")) { // someone who pays already never gets a second subscription: they get the page to manage the one they have
      const page = customer ? await stripe<{ url: string }>(env, ask, "POST", "billing_portal/sessions", { customer, return_url: SITE + back }).catch(orNull) : null;
      if (page) return reply({ url: page.url });
      if (job === "manage") return reply({ error: "There's no subscription on this account." }, 404);
      customer = undefined; // Stripe deleted them, and the subscription with it
    }
    const has = Date.parse(premium.data?.[0]?.until ?? "") > Date.now();
    if (job === "buy") return await buyOne(String(body?.item), me, has, customer, SITE + back, db, env, ask);
    if (has) return reply({ error: "You have Premium already, so there's nothing to pay." }, 409); // given by hand
    const again = Math.max(0, ...mine.map((s) => Date.parse(s.withdrawn_at ?? "") || 0)) + AGAIN * 1000;
    if (again > Date.now()) return reply({ error: `You took your money back not long ago, so you can subscribe again from ${new Date(again).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}. Everything free stays open.` }, 409);
    const form = {
      mode: "subscription", "managed_payments[enabled]": "true", "line_items[0][price]": keyOf(env, "STRIPE_PRICE_ID"), "line_items[0][quantity]": "1",
      client_reference_id: me, "subscription_data[metadata][account]": me, "subscription_data[metadata][agreed]": new Date().toISOString(), // the account's id and nothing else: the person types their email on Stripe's page
      success_url: `${SITE}${back}${back.includes("?") ? "&" : "?"}paid=1`, cancel_url: SITE + back,
      expires_at: String(Math.floor(Date.now() / 1000) + 35 * 60), // Stripe's shortest is 30 minutes: a page left open can't be paid on days later
    }, code = (Date.now() >= CODE_FROM && Date.now() < CODE_UNTIL) || /^[rs]k_test_/.test(keyOf(env, "STRIPE_SECRET_KEY")); // a code from our social pages is typed there: Stripe counts how many used it, and shows the new price before anyone pays. With play money always, to try it
    const box = (x: Record<string, string>) => (code ? checkout({ ...x, allow_promotion_codes: "true" }, env, ask).catch((e) => { if (e.status !== 400 || gone(e)) throw e; console.error("pay: no box for a code", why(e)); return checkout(x, env, ask); }) : checkout(x, env, ask)); // refused with the box: they can still pay
    return reply({ url: ((customer ? await box({ ...form, customer }).catch(orNull) : null) ?? await box(form)).url });
  } catch (e) {
    console.error("pay", String(job), why(e));
    return reply({ error: job === "plan" ? "The price couldn't be loaded." : job === "back" ? "Stripe didn't answer, so the amount couldn't be worked out. Nothing changed. Try again in a moment." : job === "withdraw" ? "Stripe didn't answer in time, so this isn't confirmed yet. Press it again in a moment: it counts once, and then you get the confirmation." : changes ? "Stripe didn't answer, so this isn't confirmed. Look at your pass, then try again in a moment." : "Stripe didn't answer. Nothing was charged. Try again in a moment." }, 502);
  }
}

type Asked = { job?: unknown; back?: unknown; why?: unknown; agreed?: unknown; item?: unknown; keep?: unknown; cents?: unknown };
const checkout = (form: Record<string, string>, env: Env, ask: typeof fetch) => stripe<{ url: string }>(env, ask, "POST", "checkout/sessions", form);

/** One Premium thing on its own, theirs for good. They ticked that the download starts at once and that the money doesn't come back after that: without both a buyer in Europe keeps 14 days (Directive 2011/83, article 16(m)). It's on the receipt too, through the description. */
async function buyOne(item: string, me: string, has: boolean, customer: string | undefined, back: string, db: Till, env: Env, ask: typeof fetch): Promise<Response> {
  // shortcut: the server hands over 1,000 rows at most, so an owned thing past that is sold again and the money goes back (buy_item); ask for the one item when libraries get that big
  const [price, library] = await Promise.all([/^(wall|look|theme|post):[a-z0-9-]{1,60}$/.test(item) ? db.rpc("price_of", { thing: item }) : { data: null, error: null }, db.from("library").select("item, got").eq("account", me)]);
  if (price.error || library.error) throw new Error("the database");
  if (typeof price.data !== "number") return reply({ error: "This one can't be bought on its own." }, 404);
  if (["premium", "bought", "gift"].includes((library.data ?? []).find((x) => x.item === item)?.got ?? "")) return reply({ error: "This one is yours already. Nothing was charged." }, 409);
  if (has) return reply({ error: "This one is free with your Premium. Nothing was charged." }, 409);
  const { currency, vat } = await planOf(env, ask), [kind, id] = item.split(":"), name = id.replace(/^cursor-/, "").split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");
  const form = {
    mode: "payment", "managed_payments[enabled]": "true", "line_items[0][quantity]": "1", "line_items[0][price_data][currency]": currency, "line_items[0][price_data][unit_amount]": String(price.data), "line_items[0][price_data][tax_behavior]": vat ? "inclusive" : "exclusive",
    "line_items[0][price_data][product_data][name]": kind === "theme" ? `${name}, a QloudUI theme` : kind === "look" ? `${name}, a QloudUI cursor pack` : kind === "wall" ? `${name}, a QloudUI wallpaper` : "A QloudUI wallpaper",
    "line_items[0][price_data][product_data][description]": "Yours for good. You asked for the download to start at once, and agreed that the 14 days to change your mind end with that.", "line_items[0][price_data][product_data][tax_code]": ART,
    client_reference_id: me, "metadata[account]": me, "metadata[item]": item, "metadata[agreed]": new Date().toISOString(),
    success_url: `${back}${back.includes("?") ? "&" : "?"}bought=1`, cancel_url: back, expires_at: String(Math.floor(Date.now() / 1000) + 35 * 60),
  };
  return reply({ url: ((customer ? await checkout({ ...form, customer }, env, ask).catch(orNull) : null) ?? await checkout(form, env, ask)).url });
}
/** The payment for one thing, as Stripe has it now: then it's theirs. Theirs already: the money goes back. */
async function boughtOne(session: string, db: Till, env: Env, ask: typeof fetch) {
  const { payment_status, payment_intent, metadata } = await stripe<{ payment_status: string; payment_intent: string | null; metadata?: { account?: string; item?: string } }>(env, ask, "GET", `checkout/sessions/${session}`);
  if (!metadata?.item || !metadata.account || !payment_intent || payment_status !== "paid") return; // a subscription, or not paid yet: Stripe tells us again when it is
  const { latest_charge: c } = await stripe<{ latest_charge: { refunded: boolean; disputed: boolean } | null }>(env, ask, "GET", `payment_intents/${payment_intent}`, { "expand[]": "latest_charge" });
  if (!c || c.refunded || c.disputed) return;
  const { data, error } = await db.rpc("buy_item", { who: metadata.account, thing: metadata.item, pay: payment_intent });
  if (error) throw new Error("the database");
  if (data === "back" && !await stripe<Refund>(env, ask, "POST", "refunds", { payment_intent, reason: "duplicate" }).then(fine, (e) => / charge_already_refunded$/.test(e.message) || refusal(e))) await byHand(`payment_intents/${payment_intent}`, env, ask);
}
type Refund = { status?: string; amount: number; metadata?: { withdrawal?: string } };
const fine = (r: Refund) => r.status !== "failed" && r.status !== "canceled";
/** Stripe won't, however often it's asked: false. Anything else can work later, so it's thrown on. */
const refusal = (e: { status?: number }) => { if (![400, 402, 403, 404].includes(e.status ?? 0)) throw e; return false; };
/** What paid the running month or year. */
const paymentsOf = async (s: Sub, env: Env, ask: typeof fetch) => (s.latest_invoice ? (await stripe<{ data: { payment: { payment_intent?: string } }[] }>(env, ask, "GET", "invoice_payments", { invoice: s.latest_invoice, status: "paid" })).data : []).flatMap((p) => p.payment.payment_intent ?? []);
const refundsOf = async (payment_intent: string, env: Env, ask: typeof fetch) => (await stripe<{ data: Refund[] }>(env, ask, "GET", "refunds", { payment_intent, limit: "100" })).data.filter(fine);

/** What a withdrawal sends back: all of it when nothing was used, else what's left after the days they had, in cents. `items`: the Premium things they took, each with its own price, to pay for or to give back. null: no such right where they live. */
async function backOf(s: Sub, who: string, db: Till, env: Env, ask: typeof fetch): Promise<{ paid: number; currency: string; days: number; cost: number; items: { item: string; cents: number | null }[] } | null> {
  const bill = s.latest_invoice ? await stripe<{ amount_paid: number; currency: string; customer_address?: { country?: string | null } | null }>(env, ask, "GET", `invoices/${s.latest_invoice}`) : null, home = bill?.customer_address?.country;
  if (home && !EUROPE.has(home)) return null; // unknown: they may
  const { current_period_start: from, current_period_end: to } = s.items.data[0], { data, error } = await db.rpc("premium_taken", { who, since: new Date(from * 1000).toISOString() });
  if (error || !data) throw new Error("the database");
  const { items, messages } = data as { items: { item: string; cents: number | null }[]; messages: number }, before = (await Promise.all((await paymentsOf(s, env, ask)).map((p) => refundsOf(p, env, ask)))).flat();
  const paid = Math.max(0, (bill?.amount_paid ?? 0) - before.reduce((n, r) => n + r.amount, 0)); // less what we sent back earlier, say to make up for something
  const all = Math.max(1, Math.round((to - from) / DAY)), days = Math.min(all, Math.max(1, Math.ceil((Date.now() / 1000 - from) / DAY)));
  return { paid, currency: bill?.currency ?? "", days, items, cost: (items.length || messages) && s.metadata?.agreed ? Math.floor((paid * days) / all) : 0 }; // by days, as the EU's court counts (C-641/19), and only when they asked for it to start at once
}

/** One thing a member does with their own subscription. Asked twice it still happens once. What came of it is written down before the answer goes out,
 *  and the answer says how things stand now (on, paid_to), as the app can be behind. */
async function change(job: string, id: string, who: string, said: Asked, db: Till, env: Env, ask: typeof fetch): Promise<Response> {
  const tell = (form: Record<string, string>) => stripe(env, ask, "POST", `subscriptions/${id}`, form);
  if (job === "why") { await tell({ "cancellation_details[feedback]": String(said.why) }); return reply({ ok: true }); }
  const s = await stripe<Sub>(env, ask, "GET", `subscriptions/${id}`);
  if ((job === "withdraw" || job === "back") && s.metadata?.withdrawn) return job === "back" ? reply({ ok: true, done: true }) : told(await withdraw(s, db, env, ask));
  if ((job === "withdraw" || job === "back") && PAID.has(s.status)) {
    if (Date.now() / 1000 - (s.created ?? 0) > 20 * DAY) return reply({ error: "The 14 days to withdraw are over. You can still cancel, and nothing more is charged." }, 409); // 20: when the 14th day is a Saturday, a Sunday or a holiday, it runs to the end of the next working day (Regulation 1182/71)
    const would = await backOf(s, who, db, env, ask);
    if (!would) return reply({ error: "Where you live, payments aren't refunded. You can cancel any day, and nothing more is charged." }, 409);
    if (job === "back") return reply({ ok: true, ...would });
    const keep = [...new Set(Array.isArray(said.keep) ? said.keep : [])].map((k) => would.items.find((x) => x.item === k && x.cents)), left = would.paid - would.cost - keep.reduce((n, k) => n + (k?.cents ?? 0), 0);
    if (keep.length > 10 || keep.includes(undefined) || left < 0) return reply({ error: left < 0 ? "Those cost more than what's left. Keep fewer of them. Nothing changed." : "At most 10 things can be kept this way. Nothing changed." }, 409); // 10: what fits in one of Stripe's notes
    if (said.cents !== left) return reply({ error: "The amount has changed since you looked. Go back, look again, then confirm. Nothing changed." }, 409);
    return told(await withdraw(s, db, env, ask, { "metadata[sum]": `${left} ${would.currency}`, ...((left < would.paid || !left) && { "metadata[back]": String(left) }), ...(keep.length && { "metadata[keep]": keep.map((k) => k!.item).join(",") }) }));
  }
  if (!PAID.has(s.status)) { await settle(id, db, env, ask); return reply({ error: job === "withdraw" || job === "back" ? "This subscription has ended, and there was no withdrawal." : "This subscription has ended already. Nothing was charged." }, 409); }
  if (s.metadata?.withdrawn) return reply({ error: "You withdrew from this subscription, so it ends. Press Withdraw from contract here to get the confirmation." }, 409);
  if (job === "keep") {
    if (s.cancel_at_period_end) await tell({ cancel_at_period_end: "false" }); else if (s.cancel_at) await tell({ cancel_at: "" }); // the second is how Stripe's own page cancels
  } else if (await owing(s, env, ask)) await stop(s, env, ask); // waiting for the end of a month that isn't paid would still charge their card for it
  else if (!s.cancel_at_period_end && !s.cancel_at) await tell({ cancel_at_period_end: "true" });
  const now = await settle(id, db, env, ask);
  return reply({ ok: true, on: PAID.has(now.status), paid_to: new Date(now.items.data[0].current_period_end * 1000).toISOString() });
}
const told = (did: Withdrawal | null) => (did ? reply({ ok: true, ...did }) : reply({ error: "Your withdrawal is still being worked on. Press it again in a few minutes to get the confirmation." }, 409));
/** Whether the month that's running isn't paid. For about an hour after a renewal Stripe still has to charge it, though the subscription says active already (docs.stripe.com/billing/invoices/subscription). */
const owing = async (s: Sub, env: Env, ask: typeof fetch) => (s.status !== "active" && s.status !== "trialing") || (!!s.latest_invoice && (await stripe<{ status: string }>(env, ask, "GET", `invoices/${s.latest_invoice}`)).status === "draft");
/** Ends one whose month isn't paid, now. Did a try go through in that very moment, then the money goes back. */
async function stop(s: Sub, env: Env, ask: typeof fetch) {
  await stripe(env, ask, "DELETE", `subscriptions/${s.id}`).catch(orNull);
  await refund(s, env, ask, "requested_by_customer", false);
}

type Withdrawal = { at: string; back: boolean; cents?: number; currency?: string; keep?: string[] };
/** Withdrawing from the contract. It counts from the moment it's written on the subscription, whatever happens to the money. Stopped halfway, it goes on where it was, when they press again or with Stripe's next message (heard).
 *  One at a time (hold_withdrawal), and what the first press said is what happens: the answer says what that was. null: another one is at it. */
async function withdraw(s: Sub, db: Till, env: Env, ask: typeof fetch, more: Record<string, string> = {}): Promise<Withdrawal | null> {
  const id = s.id, held = await db.rpc("hold_withdrawal", { sub: id, on_now: true });
  if (held.error) throw new Error("the database");
  if (!held.data) return null;
  let at: string | null = null;
  try {
    s = await stripe<Sub>(env, ask, "GET", `subscriptions/${id}`); // again, now that nobody else is at it
    if (!s.metadata?.withdrawn) s = await stripe<Sub>(env, ask, "POST", `subscriptions/${id}`, { "metadata[withdrawn]": new Date().toISOString(), ...more }); // all in one: what they were told is what happens, also when it goes on later
    const { withdrawn, sum, keep } = s.metadata!, [cents, currency] = sum?.split(" ") ?? []; at = withdrawn!;
    const back = await refund(s, env, ask, "requested_by_customer");
    if (LIVE.has(s.status)) await stripe(env, ask, "DELETE", `subscriptions/${id}`).catch(orNull); // gone: Stripe's message about the refund ended it first (heard)
    await settle(id, db, env, ask);
    return { at, back, ...(cents && { cents: Number(cents), currency, keep: keep?.split(",") ?? [] }) };
  } finally { await db.rpc("hold_withdrawal", { sub: id, on_now: false, asked: at }); }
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
  const e = JSON.parse(text) as { type: string; data: { object: { id: string; status?: string; refunded?: boolean; payment_intent?: string | null; charge?: string | null } } }, about = e.data.object;
  try {
    if (e.type.startsWith("customer.subscription.")) {
      const s = await settle(about.id, db, env, ask), since = s.metadata?.withdrawn;
      if (since && LIVE.has(s.status)) { // they withdrew, and it isn't done
        if (Date.now() - Date.parse(since) < 2 * 60_000) return reply({ error: "Still at it." }, 500); // by their own press: Stripe asks again later, in case that one stopped
        if (!await withdraw(s, db, env, ask)) return reply({ error: "Still at it." }, 500);
      } else if (s.metadata?.account && PAID.has(s.status) && (s.cancel_at_period_end || s.cancel_at) && await owing(s, env, ask)) { // cancelled on Stripe's page, or just before the card was refused: a later try would still charge them
        await stop(s, env, ask); await settle(s.id, db, env, ask);
      }
    }
    else if (e.type === "checkout.session.completed" || e.type === "checkout.session.async_payment_succeeded") await boughtOne(about.id, db, env, ask);
    else if (e.type === "charge.dispute.created" && about.status?.startsWith("warning_")) { /* the bank only asks: no money moved. When it takes the money after all, funds_withdrawn says so */ }
    // money back ends it: a whole refund of the month that's running, or a payment the bank is asked to take back
    else if ((e.type === "charge.refunded" && about.refunded) || e.type === "charge.dispute.created" || e.type === "charge.dispute.funds_withdrawn" || e.type === "charge.dispute.funds_reinstated" || e.type === "refund.failed") {
      const won = e.type === "charge.dispute.funds_reinstated"; // the bank asked, and we may keep the money after all
      const payment = about.payment_intent ?? (about.charge ? (await stripe<{ payment_intent: string | null }>(env, ask, "GET", `charges/${about.charge}`)).payment_intent : null); // some disputes name only the charge
      if (payment && e.type !== "refund.failed") { const { data, error } = await db.rpc(won ? "item_kept" : "item_back", { pay: payment }); if (error) throw new Error("the database"); if (data) return reply({ ok: true }); } // it was for one thing
      const months = payment ? await paidWith(payment, env, ask) : [];
      if (payment && !months.length && e.type === "refund.failed") await byHand(`payment_intents/${payment}`, env, ask); // the money for one thing
      for (const { sub, invoice, from, to } of months) {
        const s = await stripe<Sub>(env, ask, "GET", `subscriptions/${sub}`);
        if (!s.metadata?.account) continue; // not one of ours
        if (won) { // Premium stays off, but what they took in that month is theirs, unless they gave it back in a withdrawal
          if (!s.metadata.withdrawn) { const { error } = await db.rpc("give_back", { who: s.metadata.account, since: new Date(from * 1000).toISOString(), upto: new Date(to * 1000).toISOString() }); if (error) throw new Error("the database"); }
          continue;
        }
        if (e.type === "refund.failed") { await byHand(`subscriptions/${sub}`, env, ask); continue; } // it left, and the bank sent it back to us
        if (LIVE.has(s.status) && (e.type !== "charge.refunded" || s.latest_invoice === invoice)) await stripe(env, ask, "DELETE", `subscriptions/${sub}`).catch(orNull); // gone: a withdrawal of our own ended it in this very moment
        await settle(sub, db, env, ask);
        await takeBack(s, from, to, db); // the money for that time went back, so what they took in it does too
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
  const found: { sub: string; invoice: string; from: number; to: number }[] = [];
  for (const { invoice } of list.data) {
    const bill = await stripe<{ parent: { subscription_details?: { subscription?: string } } | null; lines: { data: { period: { start: number; end: number } }[] } }>(env, ask, "GET", `invoices/${invoice}`), sub = bill.parent?.subscription_details?.subscription, time = bill.lines.data[0]?.period;
    if (sub && time) found.push({ sub, invoice, from: time.start, to: time.end });
  }
  return found;
}

/** Locks what someone took with this subscription between two moments, but for what they pay for (supabase/migrations/20270103000000_take_back.sql). */
async function takeBack(s: Sub, from: number, to: number | null, db: Till, keep: string[] = []) {
  const { error } = await db.rpc("take_back", { who: s.metadata!.account, sub: s.id, since: new Date(from * 1000).toISOString(), upto: to && new Date(to * 1000).toISOString(), keep });
  if (error) throw new Error("the database");
}
/** One that ended: when they withdrew from it, or its last month was never paid, what they took in that month locks. Here and not in withdraw(), so it's done whoever gets here first, and again until it worked. */
async function lock(s: Sub, db: Till, env: Env, ask: typeof fetch) {
  if (s.status !== "canceled") return; // a first payment that never went through gave nothing
  if (s.metadata?.withdrawn) { const { error } = await db.rpc("hold_withdrawal", { sub: s.id, on_now: false, asked: s.metadata.withdrawn }); if (error) throw new Error("the database"); } // it ended, so its money is dealt with: written down here too, in case the press that did it was cut off
  const bill = !s.metadata?.withdrawn && s.latest_invoice ? await stripe<{ status: string }>(env, ask, "GET", `invoices/${s.latest_invoice}`).catch(orNull) : null;
  const paid = !s.metadata?.withdrawn && (!bill || bill.status === "paid"); // one Stripe has lost isn't an unpaid one
  if (!paid) await takeBack(s, s.items.data[0].current_period_start, s.ended_at && s.ended_at + 3600, db, s.metadata?.keep?.split(",") ?? []); // an hour past its end, and not what they take later with Premium we give them
}

const older = (a: Record<string, string>, b: Record<string, string>) => Date.parse(a.created_at) - Date.parse(b.created_at) || (a.id < b.id ? -1 : 1);
/** Ask Stripe how a subscription stands, and write that down. */
async function settle(id: string, db: Till, env: Env, ask: typeof fetch): Promise<Sub> {
  const seen = new Date().toISOString(), s = await stripe<Sub>(env, ask, "GET", `subscriptions/${encodeURIComponent(id)}`), who = s.metadata?.account; // the time from before asking: see set_subscription
  if (!who) return s; // not one of ours: made by hand in Stripe
  const at = (sec: number) => new Date(sec * 1000).toISOString(), per = s.items.data[0].price?.recurring?.interval ?? "";
  const { data, error } = await db.rpc("set_subscription", { sub: s.id, who, cust: s.customer, state: s.status, paid: at(s.items.data[0].current_period_end), ends: at(lasts(s)), again: s.status === "active" && !s.cancel_at_period_end && !s.cancel_at, seen, per: PER.has(per) ? per : null });
  if (error) throw new Error("the database");
  if (data === false && LIVE.has(s.status)) { await undo(s, env, ask); return s; } // paid on a page left open after the account was deleted
  if (!PAID.has(s.status)) { await lock(s, db, env, ask); return s; }
  const all = await db.from("subscriptions").select("id, status, created_at, withdrawn_at").eq("account", who);
  if (!all.data) throw new Error("the database");
  const paidAt = (s.created ?? 0) * 1000;
  if (all.data.some((x) => { const w = Date.parse(x.withdrawn_at ?? ""); return x.id !== s.id && paidAt > w && paidAt < w + AGAIN * 1000; })) { await undo(s, env, ask); return s; } // on a page left open while they withdrew (AGAIN)
  const paid = all.data.filter((x) => PAID.has(x.status)).toSorted(older);
  for (const x of paid.slice(0, Math.max(0, paid.findIndex((p) => p.id === s.id)))) { // paid twice, say from two tabs: the one we heard of first stays, if Stripe says it still runs
    const first = await stripe<Sub>(env, ask, "GET", `subscriptions/${x.id}`).catch(orNull);
    if (first && PAID.has(first.status)) { await undo(s, env, ask); return s; }
  }
  return s;
}

/** Money a person has to send back in Stripe. The mark is what they search for (docs/launch-checklist.md), as the log is kept for days only. */
async function byHand(what: string, env: Env, ask: typeof fetch) {
  await stripe(env, ask, "POST", what, { "metadata[refund]": "by_hand" });
  console.error("pay: Stripe didn't send the money back. Do it by hand in Stripe within 14 days, exactly what `sum` says when it's there:", what);
}
/** Sends back what the running month or year cost, once however often it's asked: Stripe refuses to refund a payment twice. False when it refuses for good, or finds no payment though one is due; then it's marked for doing by hand. */
async function refund(s: Sub, env: Env, ask: typeof fetch, reason: "duplicate" | "requested_by_customer", due = true): Promise<boolean> {
  if (s.metadata?.refund) return s.metadata.refund === "done"; // a person sends it, or did: never a second time from here
  const part = s.metadata?.withdrawn ? s.metadata.back : undefined;
  if (part === "0") return true;
  const payments = await paymentsOf(s, env, ask);
  if (part && payments[0]) { // a part of it can be sent twice, so look first for the one with our mark. The key is for two askers in one moment, and new every ten minutes, as Stripe repeats its first answer for a key, a failure too
    const sent = (await refundsOf(payments[0], env, ask)).some((r) => r.metadata?.withdrawal) || await stripe<Refund>(env, ask, "POST", "refunds", { payment_intent: payments[0], amount: part, reason, "metadata[withdrawal]": s.id }, `withdraw-${s.id}-${Math.floor(Date.now() / 600_000)}`).then(fine, refusal);
    if (!sent) await byHand(`subscriptions/${s.id}`, env, ask);
    return sent;
  }
  let back = 0;
  for (const payment_intent of payments) if (await stripe<Refund>(env, ask, "POST", "refunds", { payment_intent, reason }).then(fine, (e) => / charge_already_refunded$/.test(e.message) || refusal(e))) back++; // all that's left of it, so no key: Stripe never sends that twice
  const sent = payments.length ? back === payments.length : !due;
  if (!sent) await byHand(`subscriptions/${s.id}`, env, ask);
  return sent;
}

/** Takes back a subscription nobody should have paid: the money first, then the subscription, so when it stops halfway Stripe's next message does all of it again, and the money still goes back once. */
async function undo(s: Sub, env: Env, ask: typeof fetch) {
  const back = await refund(s, env, ask, "duplicate"); // refused for good: stop it all the same
  await stripe(env, ask, "DELETE", `subscriptions/${s.id}`);
  console.error(back ? "pay: paid twice or for no account, sent back and stopped:" : "pay: paid twice or for no account, stopped, look in Stripe whether money has to go back:", s.id);
}

/** Before an account is deleted: stop every subscription it still pays for, and finish a withdrawal that stopped halfway. False when that didn't work, so the account stays. */
export async function stopPaying(account: string, db: Till, env: Env, ask: typeof fetch = fetch): Promise<boolean> {
  const { data, error } = await db.from("subscriptions").select("id, status").eq("account", account);
  if (error) return false;
  try {
    for (const { id, status } of data ?? []) if (LIVE.has(status)) {
      const s = await stripe<Sub>(env, ask, "GET", `subscriptions/${id}`).catch(orNull);
      if (s?.metadata?.withdrawn) { if (!await withdraw(s, db, env, ask)) return false; } // their own press is still at it
      else if (s && LIVE.has(s.status)) await stripe(env, ask, "DELETE", `subscriptions/${id}`).catch(orNull); // null: it ended already
    }
    return true;
  } catch (e) { console.error("pay stop", why(e)); return false; }
}
