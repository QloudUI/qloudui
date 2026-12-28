import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight, Crown, Lock, X } from "lucide-react";
import { beside, openFrom } from "./badge-path";
import { CloudTrio, Puff } from "./cloud";
import { LEGAL, LegalLink } from "./legal";
import { changePremium, connected, INVITE, LIVE, moneyBack, mySubscription, premiumUsed, readMe, useCommunity, type MoneyBack, type Plan, type Subscription } from "./community";
import { outside } from "./credits";
import { keepSide } from "./chat-parts";
import { nameOf, useOffer } from "./owned";
import { boughtOn, buying, buyOne, getPremium, managePremium, premiumOn } from "./pay";
import { cash, FIRST, loadPlan, MONTH, perMonth, usePlan } from "./premium";
import { Segmented } from "./preview";
import { MemberCard, PASSES, Tilt, type Pass } from "./premium-stage";

/* Getting Qloudy Premium, in every place that offers it: the button, the price with what it means, and how your own subscription stands. */

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
export function usePlanHere() {
  useEffect(() => { void loadPlan(); }, []);
  return usePlan((s) => s.plan);
}
/** A press that ends on Stripe's page, or with something to say. Pressed twice it still goes once. */
function useGo(say: (s: string) => void) {
  const [busy, setBusy] = useState(false);
  return [busy, (job: () => Promise<string>) => { if (busy) return; setBusy(true); say(""); void job().then((s) => { setBusy(false); say(s); }); }] as const;
}
const Say = ({ children }: { children: ReactNode }) => <p role="status" className={children ? "mt-2 text-body text-ink [overflow-wrap:anywhere]" : "sr-only"}>{children}</p>;

/** On a thing that comes with Premium: what Premium costs and the way to it, or this one thing on its own (`item`: its name on the server), as Qloudy Verse shows it (verse.js, payNote), or, while buying isn't open, what says so. */
export function PayButton({ name, item, what, say, art, className = "" }: { name: string; item: string; what?: string; say: (s: string) => void; /** the thing itself, drawn or a picture */ art?: ReactNode; className?: string }) {
  const plan = usePlanHere(), { cents } = useOffer(item, true), word = !plan ? "Payment required" : cents ? "Get it" : "Get Premium", [busy, go] = useGo(say), [open, setOpen] = useState(false), box = useRef<HTMLDialogElement>(null), h = useId(), [way, setWay] = useState<"all" | "one">("all"), one = way === "one" && cents > 0;
  useEffect(() => { const d = box.current; if (open && d && !d.open) d.showModal?.(); }, [open]);
  return (
    <>
      <button type="button" className={`btn ${className}`} aria-disabled={busy || undefined} aria-haspopup={plan ? "dialog" : undefined} aria-label={`${word}: ${name}`} onClick={() => (plan ? setOpen(true) : go(async () => { await loadPlan(); if (!usePlan.getState().plan) return getPremium(name, what); setOpen(true); return ""; }))}><Crown size={14} aria-hidden className="text-[#f2c14e]" /> {word}</button>
      {open && plan && (
        <dialog ref={box} aria-labelledby={h} onClose={(e) => { e.stopPropagation(); setOpen(false); /* React hands it on to a dialog around this one, a large wallpaper, which would close too */ }} onClick={(e) => { e.stopPropagation(); if (e.target === box.current) box.current.close(); }}
          className="pay-dialog m-auto w-[min(27rem,94vw)] rounded-[22px] border border-line bg-bg p-0 text-left text-ink backdrop:bg-black/70">
          <div className="pay-top">
            <button type="button" aria-label="Close" className="btn btn-secondary btn-icon absolute right-3 top-3 z-10" onClick={() => box.current?.close()}><X size={16} aria-hidden /></button>
            <CloudTrio is="together" className="stage-cloud" />
            {art && <div aria-hidden><Tilt className="stage-screen">{art}</Tilt></div>}
          </div>
          <div className="px-5">
            <h2 id={h} className="chat-title [overflow-wrap:anywhere]">{one ? `${name}, yours for good` : `${name} comes with Premium`}</h2>
            <p className="mx-auto mt-1.5 mb-4 max-w-[40ch] text-center text-body text-balance text-ink-2">{one ? "You pay once. No subscription, and nothing to cancel." : "So does every other Premium theme, cursor and wallpaper. And Qloudy makes new looks from your words."}</p>
            {cents > 0 && <div className="mb-5 flex justify-center"><Segmented name="How to get it" value={way} options={[{ v: "all", label: "With Premium" }, { v: "one", label: `Only this one, ${cash(cents)}` }]} onChange={setWay} /></div>}
            {one ? <BuyOne name={name} item={item} cents={cents} plan={plan} /> : <Subscribe />}
          </div>
        </dialog>
      )}
    </>
  );
}

const Soon = () => <span className="inline-flex items-center gap-1.5"><Lock size={12} aria-hidden className="shrink-0" /><span>Subscriptions aren't open yet.</span></span>;
const Price = ({ plan }: { plan: Plan }) => <><b className="font-semibold text-ink">{perMonth(plan)}</b>, {plan.vat ? "tax included" : "plus tax"}. It renews by itself until you cancel.{plan.test && <b className="block font-medium text-ink">This is a test: no real money moves.</b>}</>;
const inDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
/** The day a plan renews when you pay today: the same day next month or year, or that month's last day when it has no such day, as Stripe counts. */
export const renewsOn = (every: string, from = new Date()) => {
  const d = new Date(from), day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + (every === "year" ? 12 : 1));
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d;
};

/** What happens on which day, before you pay: nothing about it should come as a surprise later. */
export function WhatHappens({ plan }: { plan: Plan }) {
  const guest = useCommunity((s) => !s.me), code = Date.now() >= Date.UTC(2026, 11, 31, 10) && Date.now() < Date.UTC(2027, 0, 2, 12); // as long as Stripe's page has a box for one (_shared/pay.ts)
  const days = [
    ["Today", <>{guest && "You make a free account first. "}Premium opens a few seconds after you pay. You pay on Stripe's page, in your own currency where it can, and we never see your card.{code && " Have a code? Type it there: you see the new price, and for how long, before you pay."}</>],
    ["Every month", <>Take the themes, cursor packs and wallpapers you love, and let Qloudy make new looks for you. What you take stays yours, even after Premium ends.</>],
    [DATE.format(renewsOn(plan.every)), <>It renews at {perMonth(plan)}{code && ", or at your code's price for as long as the code lasts"}. Cancel on your Profile page any day before and you pay nothing more. Premium stays on until then.</>],
  ] as const;
  return <ol className="pay-days">{days.map(([day, what], i) => <li key={i}><Puff className="pay-puff" /><b className="block text-body font-semibold text-ink">{day}</b><div className="text-body text-ink-2">{what}</div></li>)}</ol>;
}

/** The box to tick before paying, never ticked for you, and the button to Stripe's page. Without the tick someone in Europe owes nothing for the days they had, or can send back what they downloaded (_shared/pay.ts). Someone without an account is asked for one first (pay.ts). */
function usePay(words: string, word: string, job: () => Promise<string>, say: (s: string) => void) {
  const [on, set] = useState(false), box = useRef<HTMLInputElement>(null), [busy, go] = useGo(say);
  return [
    <label key="tick" className="mt-3 flex items-start gap-2.5 text-left text-body text-ink"><input ref={box} type="checkbox" checked={on} onChange={(e) => { set(e.target.checked); say(""); }} className="mt-0.5 size-4 shrink-0 accent-accent" /><span>{words}</span></label>,
    (className = "") => <button type="button" className={`btn btn-primary btn-pay ${className}`} aria-disabled={busy || undefined} onClick={() => go(async () => { if (on) return job(); box.current?.focus(); return "Tick the box first."; })}>{busy ? "One moment…" : word}</button>,
  ] as const;
}
const useStart = (say: (s: string) => void) => usePay("Start my Premium right away.", "Subscribe", () => getPremium("Qloudy Premium"), say);
const Agree = ({ by = "subscribing" }) => (LEGAL ? <p className="mt-2 text-center text-caption text-ink-3">By {by} you agree to the <LegalLink to="terms" />{by === "subscribing" && ", with the monthly limits in them"}.</p> : null);

/** For who has the right to change their mind, before they pay: quiet, and closed until it's pressed. It has to be here: without it the 14 days become a year and the days they had are free (Directive 2011/83, art. 6(1)(h) and (j), 10, 14(4)). */
const Rights = () => (
  <details className="group mt-2 text-caption text-ink-2"><summary className="mb-0.5 flex w-fit cursor-pointer list-none items-center gap-1.5 [&::-webkit-details-marker]:hidden"><Puff className="w-4 text-[#5aa2ff] transition-transform group-open:-translate-y-0.5" /><span className="underline decoration-line underline-offset-2">Terms for the EU, EEA and UK</span></summary>
    You can change your mind until {DATE.format(inDays(14))}, on your Profile page. If you used nothing, all your money comes back. If you did, you pay for the days you had, as you asked us to start right away, and each Premium thing you took you give back or keep for its price. The EEA is the EU with Iceland, Liechtenstein and Norway. After that day, and everywhere else, payments aren't refunded.{LEGAL && <> It's all in the <LegalLink to="terms" at="#withdraw">terms</LegalLink>.</>}
  </details>
);

/** What it costs, what happens when, and the button. */
export function Subscribe() {
  const plan = usePlanHere(), [said, say] = useState(""), [tick, button] = useStart(say);
  if (!plan) return <Soon />;
  return <><WhatHappens plan={plan} /><div className="pay-foot"><p className="text-body text-ink-2"><Price plan={plan} /></p>{tick}<Rights />{button("mt-3 w-full")}<Agree /><Say>{said}</Say></div></>;
}
/** One thing on its own. */
function BuyOne({ name, item, cents, plan }: { name: string; item: string; cents: number; plan: Plan }) {
  const [said, say] = useState(""), [tick, button] = usePay("Start my download right after I pay. I know I can't return it once it has started.", "Buy it", () => buyOne(name, item), say);
  return <div className="pay-foot"><p className="text-body text-ink-2"><b className="font-semibold text-ink">{cash(cents)}</b> once, {plan.vat ? "tax included" : "plus tax"}.{plan.test && <b className="block font-medium text-ink">This is a test: no real money moves.</b>}</p>{tick}{button("mt-3 w-full")}<Agree by="buying" /><Say>{said}</Say></div>;
}

/** The same at the foot of the Premium page, always in view. While buying isn't open, what you can do until then. */
export function PayBar() {
  const plan = usePlanHere(), me = useCommunity((s) => s.me), [said, say] = useState(""), [tick, button] = useStart(say);
  return (
    <div className="pay-bar">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="min-w-0 flex-1 basis-44 text-body text-ink-2">{plan ? <Price plan={plan} /> : <><Soon /><span className="block">{me ? `Signed in as ${me.name || me.email}.` : connected() ? "A free account gets you ready." : "Accounts open when the QloudUI server is switched on."}</span></>}</p>
        {plan ? button() : me ? <a href={INVITE} target="_blank" rel="noopener noreferrer" onClick={outside} className="btn btn-secondary">Get news on Discord</a> : connected() && <Link to="/profile" className="btn btn-primary">Create an account or sign in</Link>}
      </div>
      {plan && <>{tick}<Rights /><Agree /></>}
      <Say>{said}</Say>
    </div>
  );
}

/** The back of your pass: how much of the month's Premium is used, read again each time the pass is opened. */
function Used({ opened }: { opened: unknown }) {
  const [used, setUsed] = useState<Awaited<ReturnType<typeof premiumUsed>>>();
  useEffect(() => { let here = true; void premiumUsed().then((u) => { if (here) setUsed(u); }); return () => { here = false; }; }, [opened]);
  return (
    <>
      <b className="member-brand">Used in the last month</b>
      {used === null ? <p className="member-line">This couldn't be loaded. Check your connection, then open your pass again.</p> : used && <dl className="space-y-2.5">
        {([["Messages to Qloudy", used.messages, used.ready ?? MONTH.messages], ["Premium wallpapers", used.wallpapers, MONTH.wallpapers]] as const).map(([name, n, of]) => (
          <div key={name}>
            <div className="flex flex-wrap justify-between gap-x-3"><dt className="member-line">{name}</dt><dd className="member-line tabular-nums">{n} of {of}</dd></div>
            <div aria-hidden className="pass-meter"><div style={{ "--n": Math.min(1, n / of) } as CSSProperties} /></div>
          </div>
        ))}
        {used.ready && <p className="member-line">{FIRST.more} more messages come every day in your first two weeks. Long ones and pictures use them up sooner.</p>}
      </dl>}
    </>
  );
}

type Sub = Subscription | null | false | undefined;
const CHANGED = "qloudy-subscription"; // said on the window when something about it changed here
/** Your subscription, read again when you come back to the window. undefined while it's read, also when Premium has just come on: what was read before that says nothing about it. null when there's none, false when it can't be read. */
export function useSub(on: boolean): Sub {
  const [got, setGot] = useState<{ on: boolean; sub: Subscription | null | false }>();
  useEffect(() => {
    let late = 0, here = true;
    const read = () => void mySubscription().then((s) => { if (here) setGot((was) => (s === false && was?.on === on && was.sub ? was : { on, sub: s })); });
    const back = () => { read(); clearTimeout(late); late = window.setTimeout(read, 5000); }; // back from Stripe's page: it tells our server a moment later
    back(); addEventListener("focus", back); addEventListener(CHANGED, read);
    return () => { here = false; clearTimeout(late); removeEventListener("focus", back); removeEventListener(CHANGED, read); };
  }, [on]);
  return got && (got.on === on || !on) ? got.sub : undefined; // just switched off: the one you had, until it's read again
}
const FAR = 20 * 365 * 864e5, SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
/** Which pass someone with Premium holds. Before `every` was kept, monthly was the only one there was. */
export function passOf(sub: Subscription | null | false, until: string | null | undefined, now = Date.now()): Pass {
  if (sub && LIVE.has(sub.status)) {
    const day = SHORT.format(new Date(sub.paid_to));
    return { kind: sub.every ?? "month", mood: sub.status === "past_due" ? "rain" : sub.renews ? undefined : "dusk", line: sub.status === "past_due" ? "Payment due" : sub.renews ? `Renews ${day}` : `Ends ${day}`, since: sub.created_at && `Since ${SHORT.format(new Date(sub.created_at))}` };
  }
  if (sub === false || !until) return { kind: null };
  return Date.parse(until) - now > FAR ? { kind: "life", line: "Never ends" } : { kind: "gift", line: `Until ${SHORT.format(new Date(until))}` };
}
/** The pass itself. While it's being read, an empty one holds its place. opened: up close, where it has a back too. */
function MyPass({ sub, arrive, opened }: { sub: Sub; arrive?: boolean; opened?: DOMRect }) {
  const me = useCommunity((s) => s.me), live = !!sub && LIVE.has(sub.status), last = useRef<Pass>(null);
  useEffect(() => { if (live) last.current = passOf(sub, null); }, [sub, live]);
  const over = opened && sub && !live && last.current; // it ended while you hold it: the same pass, with its clouds at rest
  return sub === undefined ? <div aria-hidden className="member-card member-wait" /> : <MemberCard arrive={arrive} spin={opened} back={opened && <Used opened={opened} />} name={me?.name || "Member"} username={me?.username} pass={over ? { ...over, line: "Ended", mood: "dusk", over: true } : passOf(sub, me?.until)} />;
}

/** Your pass in the strip of your profile: small, so the profile stays about you. A press opens it large. */
export function PassTab({ sub, open }: { sub: Sub; open: (from: DOMRect) => void }) {
  const until = useCommunity((s) => s.me?.until);
  if (sub === undefined) return <span aria-hidden className="pass-tab"><span className="pass-mini pass-wait" /></span>;
  const { kind, line, mood } = passOf(sub, until);
  return (
    <button type="button" className="pass-tab" aria-haspopup="dialog" onClick={(e) => open(e.currentTarget.firstElementChild!.getBoundingClientRect())}>
      <span aria-hidden className={`pass-mini ${kind ? `pass-${kind}` : ""} ${mood ? `is-${mood}` : ""}`}><CloudTrio is="together" className="size-8" /></span>
      <span className="min-w-0"><b className="block text-body font-semibold text-ink">{kind ? PASSES[kind] : "Your pass"}</b>{line && <span className={`block text-caption ${sub && sub.status === "past_due" ? "font-semibold text-warn" : "text-ink-2"}`}>{line}</span>}</span>
      <ChevronRight size={16} aria-hidden className="shrink-0 text-ink-3" />
    </button>
  );
}
/** Your pass up close, with all that goes with it. from: where the small one is, so it grows out of there. */
export function PassUpClose({ sub, from }: { sub: Sub; from: DOMRect | null }) {
  const box = useRef<HTMLDialogElement>(null), grow = useRef<HTMLDivElement>(null), h = useId();
  useEffect(() => { if (from && box.current) openFrom(box.current, grow.current, from); }, [from]);
  return (
    <dialog ref={box} aria-labelledby={h} className="near pass-near" {...beside}>
      {from && <div className="p-5 pt-3 text-body text-ink">
        <div className="mb-2 flex items-center justify-between"><h2 id={h} className="text-title font-semibold">Your pass</h2><button type="button" className="btn btn-ghost btn-icon -mr-2" aria-label="Close" title="Close" onClick={() => box.current?.close()}><X size={18} aria-hidden /></button></div>
        <div ref={grow}><MyPass sub={sub} opened={from} /></div>
        <div className="mt-2 border-t border-line pt-4 empty:hidden"><MyPremium sub={sub} opened={from} /></div>
      </div>}
    </dialog>
  );
}

/** What someone can say when they stop, in Stripe's words for it (supabase/functions/_shared/pay.ts, WHY). */
const REASONS = [["too_expensive", "It costs too much"], ["unused", "I don't use it enough"], ["missing_features", "Something is missing"], ["low_quality", "It didn't work well"], ["switched_service", "I use something else"], ["other", "Another reason"]] as const;
const DAYS = 864e5, WITHIN = 20 * DAYS, TIME = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" });
const FIXING = "qloudy-card"; // they went to Stripe to change a refused card
/** A withdrawal that went through, kept on this computer so the confirmation can still be saved after the window is closed. No name or address in it: those come from the account. id: whose it is, since: which subscription. */
type Withdrawal = { id: string; at: string; back: boolean; every?: string | null; since?: string; /** what goes back, and what they paid for instead */ sum?: string; kept?: string[] };
const WITHDRAWN = "qloudy-withdrawn";
const withdrawal = (id: string | undefined): Withdrawal | null => { try { const w = JSON.parse(localStorage.getItem(WITHDRAWN) ?? "null") as Withdrawal | null; return w && w.id === id && !isNaN(Date.parse(w.at)) ? w : null; } catch { return null; } };
type Did = { is: "cancelled" | "over" | "kept"; day: string } | ({ is: "withdrawn" } & Withdrawal);
type Mine = ReturnType<typeof useCommunity.getState>["me"];
/** What someone withdraws from, in the words the law asks for. */
const dealOf = (me: Mine, w: { every?: string | null; since?: string }): [string, string][] => [["Contract", `Qloudy Premium, ${w.every === "year" ? "yearly" : "monthly"} subscription`], ...(w.since ? [["Subscribed on", DATE.format(new Date(w.since))] as [string, string]] : []), ["Name", me?.name || "Not given"], ["Account", [me?.username && `@${me.username}`, me?.email].filter(Boolean).join(", ")]];

/** The confirmation of a withdrawal, to keep: what was said, by whom and when. */
function keepReceipt(me: Mine, { at, back, sum = "Everything paid for it", kept, ...w }: Withdrawal) {
  const words = ["QloudUI: confirmation of withdrawal", "", "I withdraw from this contract:", ...dealOf(me, w).map(([k, v]) => `${k}: ${v}`), "", `Received by QloudUI on ${TIME.format(new Date(at))} (${at})`, back ? `${sum} was sent back the way it was paid.` : `${sum} is sent back within 14 days, the way it was paid.`, ...(kept?.length ? [`Paid for and kept: ${kept.join(", ")}`] : [])];
  const href = URL.createObjectURL(new Blob([words.join("\r\n")], { type: "text/plain" })), a = Object.assign(document.createElement("a"), { href, download: "qloudui-withdrawal.txt" });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href), 1000);
}

const Withdrawn = ({ me, w }: { me: Mine; w: Withdrawal }) => <button type="button" className="btn btn-secondary btn-sm" onClick={() => keepReceipt(me, w)}>Save the confirmation</button>;

/** Your Premium in words, and all you can do with it: stop, keep it after all, change the card, or take your money back. Each step says what happens before you press, and stopping is as easy as starting was. Without Premium, what it is. opened: new each time the pass is opened, so it starts from the top. */
export function MyPremium({ sub, opened }: { sub: Sub; opened?: unknown }) {
  const me = useCommunity((s) => s.me), on = !!me?.premium, plan = usePlanHere(), [said, say] = useState(""), [busy, go] = useGo(say);
  const [step, setStep] = useState<"" | "cancel" | "withdraw">(""), [did, setDid] = useState<Did | null>(null), [told, setTold] = useState(false), [quote, setQuote] = useState<MoneyBack | null>(null), [keeps, setKeeps] = useState<string[]>([]), head = useRef<HTMLElement>(null), first = useRef<HTMLButtonElement>(null), moved = useRef(false), about = useId();
  useEffect(() => { moved.current = false; setStep(""); setDid(null); setTold(false); say(""); }, [opened]);
  useEffect(() => { // the button you pressed is gone: go on where the new words are, with the buttons under them in view
    const at = head.current ?? first.current;
    if (moved.current && at) { at.focus({ preventScroll: true }); (head.current ? at.parentElement : at)?.scrollIntoView?.({ block: "nearest" }); }
  }, [step, did, told]);
  const to = (s: typeof step) => { moved.current = true; say(""); setDid(null); setStep(s); };
  const live = sub && LIVE.has(sub.status) ? sub : null, from = { every: (sub || null)?.every, since: (sub || null)?.created_at }, age = Date.now() - Date.parse(from.since ?? "");
  const run = async (job: "cancel" | "keep" | "withdraw", then: (r: { at?: string; back?: boolean; cents?: number; currency?: string; keep?: string[]; on?: boolean; paid_to?: string }) => Did, how?: { keep: string[]; cents: number }) => {
    const r = await changePremium(job, undefined, how);
    if ("say" in r) { dispatchEvent(new Event(CHANGED)); await readMe().catch(() => {}); return r.say; } // it may have gone through halfway
    moved.current = true; setStep(""); setTold(false); setDid(then(r)); dispatchEvent(new Event(CHANGED)); await readMe().catch(() => {});
    return "";
  }, change = (...x: Parameters<typeof run>) => go(() => run(...x));
  const left = quote ? quote.paid - quote.cost - quote.items.reduce((n, x) => n + (keeps.includes(x.item) ? x.cents ?? 0 : 0), 0) : 0;
  const withdrawn = () => run("withdraw", (r) => { const w = { id: me?.id ?? "", at: r.at ?? new Date().toISOString(), back: !!r.back, ...from, ...(r.cents !== undefined && { sum: cash(r.cents, r.currency), kept: (r.keep ?? []).map(nameOf) }) /* as the server did it, which can be another press than this one */ }; try { localStorage.setItem(WITHDRAWN, JSON.stringify(w)); } catch { /* blocked: it can be saved now */ } return { is: "withdrawn", ...w }; }, quote ? { keep: keeps, cents: left } : undefined), withdraw = () => go(withdrawn);
  const ask = () => { to("withdraw"); setQuote(null); setKeeps([]); go(async () => { const r = await moneyBack(); if ("say" in r) return r.say; if ("done" in r) return withdrawn(); setQuote(r); return ""; }); };
  const kept = withdrawal(me?.id), gone = kept && (!sub || kept.since === sub.created_at) ? kept : null;
  if (!on && !live && !did && !(step === "withdraw" && said)) return (
    <>
      {gone ? <>You withdrew from Premium on {TIME.format(new Date(gone.at))}. What you made with it is still yours. The Premium things you gave back are locked again.<span className="mt-2 block"><Withdrawn me={me} w={gone} /></span></>
        : sub ? <>Your Premium has ended. What you made with it is still yours, and so is what you took, unless you got your money back.{age < WITHIN && <span className="mt-2 block text-caption text-ink-2">Did you withdraw from the contract? <button type="button" className="text-accent underline underline-offset-2" aria-disabled={busy || undefined} onClick={withdraw}>Get the confirmation</button></span>}</> : <>No. Qloudy Premium adds AI that makes wallpapers, icons and themes, opens the Premium wallpapers and templates, and gives you the title High Flyer. <Link to="/ai" onClick={() => keepSide("premium")} className="text-accent underline underline-offset-2">See what comes with it</Link></>}
      <div className="mt-2 max-w-[56ch] text-body text-ink-2">{plan ? <Subscribe /> : "It isn't open yet."}</div>
      <Say>{said}</Say>
    </>
  );
  const held = passOf(sub === undefined ? false : sub, me?.until), due = live?.status === "past_due", day = live ? DATE.format(new Date(live.paid_to)) : "", grace = me?.until && Date.parse(me.until) > Date.now() ? DATE.format(new Date(me.until)) : "";
  const since = live?.created_at ? Date.parse(live.created_at) : 0, mayWithdraw = !!live && !due && !(age >= WITHIN);
  const renewed = live ? new Date(live.paid_to) : null; renewed?.setMonth(renewed.getMonth() - (live?.every === "year" ? 12 : 1));
  const justNow = !!renewed && Math.abs(Date.now() - +renewed) < 2 * 36e5 && +renewed - since > DAYS; // Stripe charges a renewal about an hour after it starts
  const press = (words: string, onClick: () => void, look = "btn-secondary") => <button type="button" className={`btn btn-sm ${look}`} aria-disabled={busy || undefined} onClick={onClick}>{words}</button>;
  const title = (words: string) => <h3 ref={(h) => { head.current = h; }} tabIndex={-1} aria-describedby={about} className="text-label font-semibold text-ink outline-none">{words}</h3>;
  const until = (r: { paid_to?: string }) => (r.paid_to ? DATE.format(new Date(r.paid_to)) : day); // the server knows better than what was read when the page opened
  const keep = (look?: string) => press("Keep Premium", () => change("keep", (r) => ({ is: "kept", day: until(r) })), look), wait = (words: string) => (busy ? "One moment…" : words);

  if (did?.is === "withdrawn") return (
    <>
      {title("Your withdrawal is in")}
      <p id={about} className="mt-1">{/^\D*0\.00\D*$/.test(did.sum ?? "") ? "What you had and kept comes to all you paid, so no money goes back." : did.back ? `${did.sum ?? "Everything you paid"} is on its way back to you. Banks usually show it in 5 to 10 working days.` : `We send back ${did.sum ?? "everything you paid"} by hand, within 14 days.`} Received on {TIME.format(new Date(did.at))}.</p>
      <div className="mt-3"><Withdrawn me={me} w={did} /></div>
    </>
  );
  if (step === "withdraw") return (
    <>
      {title("Withdraw from the contract")}
      <p id={about} className="mt-1">Premium ends right away, and the money goes back the way you paid it. What you made stays yours.</p>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">{dealOf(me, from).map(([k, v]) => <div key={k} className="contents"><dt className="text-ink-3">{k}</dt><dd className="[overflow-wrap:anywhere]">{v}</dd></div>)}</dl>
      {quote ? <>
        {!!quote.items.length && <fieldset className="mt-4"><legend className="font-semibold text-ink">The Premium things you took</legend>
          <p className="mt-0.5 text-ink-2">Tick what you want to pay for and keep: up to 10 things, for as much as is left of your money. The rest goes back and locks.</p>
          <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">{quote.items.map(({ item, cents }) => { const on = keeps.includes(item); return (
            <li key={item}><label className="flex items-start gap-2.5"><input type="checkbox" checked={on} disabled={busy || (!on && (!cents || cents > left || keeps.length >= 10))} onChange={() => setKeeps(on ? keeps.filter((k) => k !== item) : [...keeps, item])} className="mt-0.5 size-4 shrink-0 accent-accent" /><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{nameOf(item)}</span><span className="tabular-nums text-ink-2">{cents ? cash(cents, quote.currency) : "Goes back"}</span></label></li>); })}</ul></fieldset>}
        <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-t border-line pt-3 tabular-nums">
          {([["You paid", quote.paid], [`${quote.days} ${quote.days === 1 ? "day" : "days"} of Premium`, -quote.cost], ["What you keep", left - quote.paid + quote.cost]] as const).map(([k, c], i) => (!i || c) ? <div key={k} className="contents text-ink-2"><dt>{k}</dt><dd className="text-right">{cash(c, quote.currency)}</dd></div> : null)}
          <div className="contents font-semibold text-ink"><dt>You get back</dt><dd aria-live="polite" className="text-right">{cash(left, quote.currency)}</dd></div>
        </dl>
        <p className="mt-3 text-caption text-ink-2">The confirmation appears here, for you to save.</p>
      </> : busy && <p className="mt-3 text-ink-2">Working out what you get back…</p>}
      <div className="mt-3 flex flex-wrap gap-2">{quote ? press(wait("Confirm withdrawal"), withdraw) : !busy && press("Try again", ask)}{press("Back", () => to(""))}</div>
      <Say>{said}</Say>
    </>
  );
  if (step === "cancel" && live) return (
    <>
      {title("Cancel Premium?")}
      <ol id={about} className="pay-days mt-2">{(due ? [["Now", "Premium ends, and the payment that didn't go through isn't tried again."]] : [justNow ? ["Now", `Premium has just renewed. If it isn't charged yet, it ends now and you don't pay. If it is, it stays on until ${day}.`] : [`Until ${day}`, "Premium stays on. You paid for it."], ["After that", "It stops, and nothing more is charged."]]).concat([["Yours to keep", "Everything you made and downloaded."]]).map(([when, what]) => <li key={when}><Puff className="pay-puff" /><b className="block font-semibold text-ink">{when}</b><span className="block text-ink-2">{what}</span></li>)}</ol>
      <div className="mt-3 flex flex-wrap gap-2">{press(wait("Cancel Premium"), () => change("cancel", (r) => ({ is: (r.on ?? !due) ? "cancelled" : "over", day: until(r) })))}{press("Keep Premium", () => to(""))}</div>
      <Say>{said}</Say>
    </>
  );
  if (did && did.is !== "kept") return (
    <>
      {title(did.is === "over" ? "Premium has ended" : "Cancelled")}
      <p id={about} className="mt-1">{did.is === "over" ? "You aren't charged: the last payment hadn't gone through, and it isn't tried again. Thank you for the time you were here." : `Premium stays on until ${did.day}, and nothing more is charged.`}</p>
      {told ? <p ref={(p) => { if (p) head.current = p; }} tabIndex={-1} className="mt-3 outline-none">Thank you. That helps us make it better.</p> : <fieldset className="mt-3"><legend className="text-ink-2">What made you stop? You can skip this.</legend>
        <div className="mt-2 flex flex-wrap gap-1.5">{REASONS.map(([why, words]) => <button key={why} type="button" className="btn btn-secondary btn-sm" aria-disabled={busy || undefined} onClick={() => go(async () => { const r = await changePremium("why", why); if ("say" in r) return r.say; setTold(true); return ""; })}>{words}</button>)}</div></fieldset>}
      {did.is === "cancelled" && live && !live.renews && <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3 text-ink-2">{keep()}<span>Changed your mind? It costs nothing today.</span></p>}
      <Say>{said}</Say>
    </>
  );
  // what the pass above it says already isn't said again
  const says = live ? due ? `Your last payment didn't go through. ${grace ? `Premium stays on until ${grace}. Update your card to keep it.` : "Update your card, and Premium comes back."}` : !live.renews ? `On until ${day}. Then it stops, and nothing more is charged.` : !on && `On. It renews on ${day}.`
    : held.kind === "gift" ? `A gift from QloudUI. ${held.line}, and nothing is charged.` : sub === false ? "Premium is on, but your subscription couldn't be loaded. Check your connection, then open this page again." : sub === null && !held.kind && "Qloudy Premium is on.";
  return (
    <>
      {did ? <div className="mb-3">{title("Good to have you")}<p id={about} className="mt-1">Premium goes on and renews on {did.day}. Nothing was charged today.</p></div> : says && <p className="mb-2">{says}</p>}
      {live && <>
        <div className="flex flex-wrap gap-2">
          {due ? press(wait("Update my card"), () => { try { sessionStorage.setItem(FIXING, "1"); } catch { /* blocked: it's fixed without the thank you */ } go(managePremium); }, "btn-primary") : !live.renews && !did && keep("btn-primary")}
          {!due && press("Card and receipts", () => go(managePremium))}
          {(live.renews || due) && <button ref={first} type="button" className="btn btn-secondary btn-sm" onClick={() => to("cancel")}>Cancel Premium</button>}
        </div>
        <Say>{said}</Say>
        {mayWithdraw && <p className="mt-3 text-caption text-ink-2">{age > 14 * DAYS ? "Your 14 days to change your mind are ending." : `In the EU, Iceland, Liechtenstein, Norway and the UK you can change your mind ${since ? `until ${DATE.format(since + 14 * DAYS)}` : "in the first 14 days"}.`} <button type="button" className="text-accent underline underline-offset-2" onClick={ask}>Withdraw from contract here</button></p>}
      </>}
    </>
  );
}

/** Your pass coming in, with what there is to say about it. */
const Note = ({ is, id, art, title, children }: { is: string; id: string; art: ReactNode; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="paid-note" data-is={is}>
    <div className="paid-art">{art}{is === "on" && <span aria-hidden className="paid-burst">{Array.from({ length: 14 }, (_, i) => <Puff key={i} />)}</span>}</div>
    <div className="min-w-0"><h2 id={id} className="font-display text-[26px] font-semibold leading-tight tracking-tight text-ink">{title}</h2>{children}</div>
  </section>
);
const NOTE = "mt-1.5 max-w-[52ch] text-label text-pretty text-ink-2";
/** Once a card that was refused works again: they went to Stripe to change it, and now the payment is through. */
export function CardNote({ sub }: { sub: Sub }) {
  const good = !!sub && sub.status === "active", [shown, setShown] = useState(false);
  useEffect(() => { if (good) try { if (sessionStorage.getItem(FIXING)) { sessionStorage.removeItem(FIXING); setShown(true); } } catch { /* blocked */ } }, [good]);
  return shown && good ? <Note is="on" id="card-h" title="Your card works again" art={<MyPass arrive sub={sub} />}><p role="status" className={NOTE}>Thank you. The payment went through, so Premium goes on. It renews on {DATE.format(new Date(sub.paid_to))}.</p></Note> : null;
}

/** Back from Stripe's page with one thing bought (?bought=1), as below. */
export function BoughtNote() {
  const [what] = useState(buying), [waited, setWaited] = useState<"wait" | "on" | "late">("wait"), me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready), [kind, id] = what?.key.split(":") ?? [];
  useEffect(() => { let here = true; if (what && me?.id) void boughtOn(what.key, 2).then((on) => { if (here) setWaited(on ? "on" : "late"); }); return () => { here = false; }; }, [what, me?.id]);
  const known = what && (me || !ready), is = known ? waited : "late";
  return (
    <Note is={is} id="bought-h" title={is === "on" ? `${what!.name} is yours` : "Thank you"} art={<CloudTrio is={is === "wait" ? "waiting" : is === "on" ? "together" : "alone"} className="size-36" />}>
      <p role="status" className={NOTE}>{!known ? "If you paid from the QloudUI app, go back to it. What you bought opens there by itself, and it's in your library too." : is === "on" ? "For good, on every computer you sign in on. It's in your library." : is === "wait" ? "Stripe is confirming your payment. It opens here in a few seconds." : "Stripe hasn't confirmed a payment yet. If you were charged and it isn't in your library in an hour, tell us in the Discord."}</p>
      {is === "on" && kind !== "wall" && kind !== "post" && <Link to={kind === "theme" ? `/dashboard?template=${id}` : `/market/theme/${id}`} className="btn btn-primary btn-pay mt-4 inline-flex">Open it</Link>}
      {known && me && is === "late" && <a href={INVITE} target="_blank" rel="noopener noreferrer" onClick={outside} className="btn btn-secondary mt-3 inline-flex">Open the Discord</a>}
    </Note>
  );
}

/** Back from Stripe's page (?paid=1). Coming back proves nothing, so it waits for the server's word. Someone who paid from the installed app lands here in a browser that may not know them. */
export function PaidNote() {
  const [waited, setWaited] = useState<"wait" | "on" | "late">("wait"), me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready), sub = useSub(!!me?.premium);
  useEffect(() => { let here = true; void premiumOn(2).then((on) => { if (here) setWaited(on ? "on" : "late"); }); return () => { here = false; }; }, []);
  const on = !!me?.premium, state = on ? "on" : waited;
  return (
    <Note is={state} id="paid-h" title={!on ? "Thank you" : sub && sub.before ? "Welcome back" : "Qloudy Premium is on"} art={on ? <MyPass arrive sub={sub} /> : <CloudTrio is={state === "wait" && (me || !ready) ? "waiting" : "alone"} className="size-36" />}>
        <p role="status" className={NOTE}>{ready && !me ? "If you paid from the QloudUI app, go back to it. Premium switches on there by itself. To use it in this browser too, sign in below."
          : state === "on" ? `${sub && sub.before ? "Premium is on again." : "Thank you."} Describe the desktop you want, and Qloudy builds it. Your profile has ${sub && sub.before ? "its" : "a new"} title ${sub && sub.before ? "back" : "too"}: High Flyer.`
          : state === "wait" ? "Stripe is confirming your payment. Premium switches on here in a few seconds."
          : "Stripe hasn't confirmed a payment yet. If you were charged and Premium isn't on in an hour, tell us in the Discord."}</p>
        {on && <p className="mt-4 flex flex-wrap items-center gap-2">
          <Link to="/ai" onClick={() => keepSide("premium")} className="btn btn-primary btn-pay">Open the Premium chat</Link>
          <Link to="/dashboard?template=attic-rain" className="btn btn-secondary btn-pay">Try a Premium theme</Link>
        </p>}
        {me && state === "late" && <a href={INVITE} target="_blank" rel="noopener noreferrer" onClick={outside} className="btn btn-secondary mt-3 inline-flex">Open the Discord</a>}
    </Note>
  );
}
