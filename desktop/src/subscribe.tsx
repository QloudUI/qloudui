import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Crown, Lock, X } from "lucide-react";
import { CloudTrio, Puff } from "./cloud";
import { LEGAL, LegalLink } from "./legal";
import { connected, INVITE, mySubscription, premiumUsed, useCommunity, type Plan, type Subscription } from "./community";
import { outside } from "./credits";
import { keepSide } from "./chat-parts";
import { getPremium, managePremium, premiumOn } from "./pay";
import { loadPlan, MONTH, perMonth, usePlan } from "./premium";
import { MemberCard, Tilt } from "./premium-stage";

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

/** On a thing that comes with Premium: what Premium costs and the way to it, as Qloudy Verse shows it (verse.js, payNote), or, while buying isn't open, what says so. */
export function PayButton({ name, what, say, art, className = "" }: { name: string; what?: string; say: (s: string) => void; /** the thing itself, drawn or a picture */ art?: ReactNode; className?: string }) {
  const plan = usePlanHere(), word = plan ? "Get Premium" : "Payment required", [busy, go] = useGo(say), [open, setOpen] = useState(false), box = useRef<HTMLDialogElement>(null), h = useId();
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
            <h2 id={h} className="chat-title [overflow-wrap:anywhere]">{name} comes with Premium</h2>
            <p className="mx-auto mt-1.5 mb-4 max-w-[40ch] text-center text-body text-balance text-ink-2">So do up to {MONTH.messages} messages a month to Qloudy, who makes wallpapers, icons and themes from your words.</p>
            <Subscribe />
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
  const guest = useCommunity((s) => !s.me);
  const days = [
    ["Today", <>{guest && "You make a free account first. "}You pay on Stripe's page, where the price can be in your own currency. QloudUI never sees your card. Premium switches on a few seconds later.</>],
    ...(LEGAL ? [[DATE.format(inDays(14)), <>Until this day you can <LegalLink to="terms" at="#withdraw">change your mind</LegalLink>.</>]] : []),
    [DATE.format(renewsOn(plan.every)), <>It renews at {perMonth(plan)}. Cancel on your Profile page any day before and you pay nothing more, and Premium stays on until then.</>],
  ] as const;
  return <ol className="pay-days">{days.map(([day, what], i) => <li key={i}><Puff className="pay-puff" /><b className="block text-body font-semibold text-ink">{day}</b><span className="block text-body text-ink-2">{what}</span></li>)}</ol>;
}

/** The button to Stripe's page, and what it answers. Someone without an account is asked for one first (pay.ts). */
function Go({ say, className = "" }: { say: (s: string) => void; className?: string }) {
  const [busy, go] = useGo(say);
  return <button type="button" className={`btn btn-primary btn-pay ${className}`} aria-disabled={busy || undefined} onClick={() => go(() => getPremium("Qloudy Premium"))}>{busy ? "One moment…" : "Subscribe"}</button>;
}
const Agree = () => (LEGAL ? <p className="mt-2 text-center text-caption text-ink-3">By subscribing you agree to the <LegalLink to="terms" />.</p> : null);

/** What it costs, what happens when, and the button. */
export function Subscribe() {
  const plan = usePlanHere(), [said, say] = useState("");
  if (!plan) return <Soon />;
  return <><WhatHappens plan={plan} /><div className="pay-foot"><p className="text-body text-ink-2"><Price plan={plan} /></p><Go say={say} className="mt-3 w-full" /><Agree /><Say>{said}</Say></div></>;
}

/** The same at the foot of the Premium page, always in view. While buying isn't open, what you can do until then. */
export function PayBar() {
  const plan = usePlanHere(), me = useCommunity((s) => s.me), [said, say] = useState("");
  return (
    <div className="pay-bar">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="min-w-0 flex-1 basis-44 text-body text-ink-2">{plan ? <Price plan={plan} /> : <><Soon /><span className="block">{me ? `Signed in as ${me.name || me.email}.` : connected() ? "A free account gets you ready." : "Accounts open when the QloudUI server is switched on."}</span></>}</p>
        {plan ? <Go say={say} /> : me ? <a href={INVITE} target="_blank" rel="noopener noreferrer" onClick={outside} className="btn btn-secondary">Get news on Discord</a> : connected() && <Link to="/profile" className="btn btn-primary">Create an account or sign in</Link>}
      </div>
      {plan && <Agree />}
      <Say>{said}</Say>
    </div>
  );
}

/** How much of the month's Premium is used. Nothing while it can't be read. */
function Used() {
  const [used, setUsed] = useState<{ messages: number; wallpapers: number } | null>(null);
  useEffect(() => { let here = true; void premiumUsed().then((u) => { if (here) setUsed(u); }); return () => { here = false; }; }, []);
  if (!used) return null;
  return (
    <div className="mt-3 max-w-72">
      <p className="text-caption text-ink-3">Used in the last month</p>
      <dl className="mt-1 space-y-2">
        {([["Messages to Qloudy", used.messages, MONTH.messages], ["Premium wallpapers", used.wallpapers, MONTH.wallpapers]] as const).map(([name, n, of]) => (
          <div key={name}>
            <div className="flex justify-between gap-3"><dt className="text-ink-2">{name}</dt><dd className="tabular-nums text-ink">{n} of {of}</dd></div>
            <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (n / of) * 100)}%` }} /></div>
          </div>
        ))}
      </dl>
    </div>
  );
}

const LIVE = new Set(["active", "trialing", "past_due"]);
/** The Premium line on your own profile: whether it's on, until when, and the way to change or stop it. */
export function MyPremium() {
  const on = useCommunity((s) => !!s.me?.premium), name = useCommunity((s) => s.me?.name) || "Member", plan = usePlanHere(), [sub, setSub] = useState<Subscription | null>(null), [said, say] = useState(""), [busy, go] = useGo(say);
  useEffect(() => {
    let late = 0, here = true;
    const read = () => void mySubscription().then((s) => { if (here) setSub(s); });
    const back = () => { read(); clearTimeout(late); late = window.setTimeout(read, 5000); }; // back from Stripe's page: it tells our server a moment later
    back(); addEventListener("focus", back);
    return () => { here = false; clearTimeout(late); removeEventListener("focus", back); };
  }, [on]);
  if (!on && !(sub && LIVE.has(sub.status))) return (
    <>
      No. Qloudy Premium adds AI that makes wallpapers, icons and themes, opens the Premium wallpapers and templates, and gives you the title High Flyer. <Link to="/ai" onClick={() => keepSide("premium")} className="text-accent underline underline-offset-2">See what comes with it</Link>
      <div className="mt-2 max-w-[56ch] text-body text-ink-2">{plan ? <Subscribe /> : "It isn't open yet."}</div>
    </>
  );
  const live = sub && LIVE.has(sub.status) ? sub : null, day = live && DATE.format(new Date(live.paid_to));
  return (
    <>
      {on && <MemberCard name={name} line={!live ? "Member" : live.renews ? `Renews ${day}` : `Until ${day}`} />}
      <p className={on ? "mt-3" : ""}>{!live ? "Yes, Qloudy Premium is on." : live.status === "past_due" ? "Your last payment didn't go through. Update your card to keep Premium." : live.renews ? `On. It renews on ${day}.` : `On until ${day}. Then it stops, and nothing more is charged.`}</p>
      {live && <>
        <div className="mt-2"><button type="button" className="btn btn-secondary btn-sm" aria-disabled={busy || undefined} onClick={() => go(managePremium)}>{busy ? "One moment…" : live.status === "past_due" ? "Update my card" : live.renews ? "Change or cancel" : "Manage or start again"}</button></div>
        <Say>{said}</Say>
        {LEGAL && <p className="mt-2 text-caption text-ink-3">Changed your mind in the first 14 days? <LegalLink to="terms" at="#withdraw">Withdraw and get your money back</LegalLink>.</p>}
      </>}
      {on && <Used />}
    </>
  );
}

/** Back from Stripe's page (?paid=1). Coming back proves nothing, so it waits for the server's word. Someone who paid from the installed app lands here in a browser that may not know them. */
export function PaidNote() {
  const [state, setState] = useState<"wait" | "on" | "late">("wait"), me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready);
  useEffect(() => { let here = true; void premiumOn(2).then((on) => { if (here) setState(on ? "on" : "late"); }); return () => { here = false; }; }, []);
  const on = !!me && state === "on";
  return (
    <section aria-labelledby="paid-h" className="paid-note" data-is={state}>
      <div className="paid-art">
        {on ? <MemberCard arrive name={me.name || "Member"} line="Member" /> : <CloudTrio is={state === "wait" && (me || !ready) ? "waiting" : "alone"} className="size-36" />}
        {on && <span aria-hidden className="paid-burst">{Array.from({ length: 14 }, (_, i) => <Puff key={i} />)}</span>}
      </div>
      <div className="min-w-0">
        <h2 id="paid-h" className="font-display text-[26px] font-semibold leading-tight tracking-tight text-ink">{on ? "Qloudy Premium is on" : "Thank you"}</h2>
        <p role="status" className="mt-1.5 max-w-[52ch] text-label text-pretty text-ink-2">{ready && !me ? "If you paid from the QloudUI app, go back to it. Premium switches on there by itself. To use it in this browser too, sign in below."
          : state === "on" ? "Thank you. Describe the desktop you want, and Qloudy builds it. Your profile has a new title too: High Flyer."
          : state === "wait" ? "Stripe is confirming your payment. Premium switches on here in a few seconds."
          : "Stripe hasn't confirmed a payment yet. If you were charged and Premium isn't on in an hour, tell us in the Discord."}</p>
        {on && <p className="mt-4 flex flex-wrap items-center gap-2">
          <Link to="/ai" onClick={() => keepSide("premium")} className="btn btn-primary btn-pay">Open the Premium chat</Link>
          <Link to="/dashboard?template=attic-rain" className="btn btn-secondary btn-pay">Try a Premium theme</Link>
        </p>}
        {me && state === "late" && <a href={INVITE} target="_blank" rel="noopener noreferrer" onClick={outside} className="btn btn-secondary mt-3 inline-flex">Open the Discord</a>}
      </div>
    </section>
  );
}
