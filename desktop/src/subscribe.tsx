import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Crown, Lock, X } from "lucide-react";
import { LEGAL, LegalLink } from "./legal";
import { INVITE, mySubscription, premiumUsed, useCommunity, type Subscription } from "./community";
import { outside } from "./credits";
import { keepSide } from "./chat-parts";
import { getPremium, managePremium, premiumOn } from "./pay";
import { loadPlan, perMonth, usePlan } from "./premium";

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
export function PayButton({ name, what, say, className = "" }: { name: string; what?: string; say: (s: string) => void; className?: string }) {
  const plan = usePlanHere(), word = plan ? "Get Premium" : "Payment required", [busy, go] = useGo(say), [open, setOpen] = useState(false), box = useRef<HTMLDialogElement>(null), h = useId();
  useEffect(() => { const d = box.current; if (open && d && !d.open) d.showModal?.(); }, [open]);
  return (
    <>
      <button type="button" className={`btn ${className}`} aria-disabled={busy || undefined} aria-haspopup={plan ? "dialog" : undefined} aria-label={`${word}: ${name}`} onClick={() => (plan ? setOpen(true) : go(async () => { await loadPlan(); if (!usePlan.getState().plan) return getPremium(name, what); setOpen(true); return ""; }))}><Crown size={14} aria-hidden className="text-[#f2c14e]" /> {word}</button>
      {open && plan && (
        <dialog ref={box} aria-labelledby={h} onClose={() => setOpen(false)} onClick={(e) => { e.stopPropagation(); if (e.target === box.current) box.current.close(); }}
          className="m-auto w-[min(30rem,94vw)] rounded-2xl border border-line bg-bg p-5 text-left text-ink backdrop:bg-black/70">
          <div className="mb-2 flex items-start justify-between gap-4">
            <h2 id={h} className="text-title font-semibold text-ink">Get Qloudy Premium</h2>
            <button type="button" aria-label="Close" className="btn btn-ghost btn-sm btn-icon shrink-0" onClick={() => box.current?.close()}><X size={15} aria-hidden /></button>
          </div>
          <p className="mb-2 text-body text-ink [overflow-wrap:anywhere]">{name} comes with Premium.</p>
          <div className="text-body text-ink-2"><Subscribe ready /></div>
        </dialog>
      )}
    </>
  );
}

/** What it costs, how it renews and the button. `ready`: signed in, so there's an account to put it on. */
export function Subscribe({ ready }: { ready: boolean }) {
  const plan = usePlanHere(), [said, say] = useState(""), [busy, go] = useGo(say);
  if (!plan) return <span className="inline-flex items-center gap-1.5"><Lock size={12} aria-hidden className="shrink-0" />Subscriptions aren't open yet.</span>;
  return (
    <>
      <p><b className="font-semibold text-ink">{perMonth(plan)}</b>, {plan.vat ? "tax included" : "plus tax"}. It renews by itself until you cancel, which you can do any time on your Profile page. A month holds up to 200 messages to Qloudy and 30 Premium wallpapers. Long messages and pictures can use it up sooner.</p>
      {plan.test && <p className="mt-1 font-medium text-ink">This is a test: no real money moves.</p>}
      {ready && <>
        <button type="button" className="btn btn-primary mt-2.5" aria-disabled={busy || undefined} onClick={() => go(() => getPremium("Qloudy Premium"))}>{busy ? "One moment…" : "Subscribe"}</button>
        <p className="mt-1.5">You pay on Stripe's page, where the price can be in your own currency. QloudUI never sees your card.{LEGAL && <> By subscribing you agree to the <LegalLink to="terms" />. You can <LegalLink to="terms" at="#withdraw">change your mind within 14 days</LegalLink>.</>}</p>
      </>}
      <Say>{said}</Say>
    </>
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
        {([["Messages to Qloudy", used.messages, 200], ["Premium wallpapers", used.wallpapers, 30]] as const).map(([name, n, of]) => (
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
  const on = useCommunity((s) => !!s.me?.premium), plan = usePlanHere(), [sub, setSub] = useState<Subscription | null>(null), [said, say] = useState(""), [busy, go] = useGo(say);
  useEffect(() => {
    let late = 0, here = true;
    const read = () => void mySubscription().then((s) => { if (here) setSub(s); });
    const back = () => { read(); clearTimeout(late); late = window.setTimeout(read, 5000); }; // back from Stripe's page: it tells our server a moment later
    back(); addEventListener("focus", back);
    return () => { here = false; clearTimeout(late); removeEventListener("focus", back); };
  }, [on]);
  if (!sub || !LIVE.has(sub.status)) return on ? <>Yes, Qloudy Premium is on.<Used /></> : (
    <>
      No. Qloudy Premium adds AI that makes wallpapers, icons and themes, opens every Premium wallpaper and template, and gives you the title High Flyer.
      <div className="mt-1.5 max-w-[56ch] text-body text-ink-2">{plan ? <Subscribe ready /> : "It isn't open yet."}</div>
    </>
  );
  const day = DATE.format(new Date(sub.paid_to));
  return (
    <>
      {sub.status === "past_due" ? "Your last payment didn't go through. Update your card to keep Premium." : sub.renews ? `On. It renews on ${day}.` : `On until ${day}. Then it stops, and nothing more is charged.`}
      <div className="mt-2"><button type="button" className="btn btn-secondary btn-sm" aria-disabled={busy || undefined} onClick={() => go(managePremium)}>{busy ? "One moment…" : sub.status === "past_due" ? "Update my card" : sub.renews ? "Change or cancel" : "Manage or start again"}</button></div>
      <Say>{said}</Say>
      {LEGAL && <p className="mt-2 text-caption text-ink-3">Changed your mind in the first 14 days? <LegalLink to="terms" at="#withdraw">Withdraw and get your money back</LegalLink>.</p>}
      {on && <Used />}
    </>
  );
}

/** Back from Stripe's page (?paid=1). Coming back proves nothing, so it waits for the server's word. Someone who paid from the installed app lands here in a browser that may not know them. */
export function PaidNote() {
  const [state, setState] = useState<"wait" | "on" | "late">("wait"), me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready);
  useEffect(() => { let here = true; void premiumOn(2).then((on) => { if (here) setState(on ? "on" : "late"); }); return () => { here = false; }; }, []);
  return (
    <section aria-labelledby="paid-h" className="mb-6 rounded-xl border border-accent bg-surface p-5 shadow-[var(--edge)]">
      <h2 id="paid-h" className="flex items-center gap-2 text-title font-semibold text-ink"><Crown size={18} aria-hidden className="text-[#f2c14e]" /> {state === "on" ? "Qloudy Premium is on" : "Thank you"}</h2>
      <p role="status" className="mt-1 max-w-[60ch] text-body text-ink-2">{ready && !me ? "If you paid from the QloudUI app, go back to it. Premium switches on there by itself. To use it in this browser too, sign in below."
        : state === "on" ? "Thank you. Every Premium wallpaper and template is open to you now, and your profile has a new title: High Flyer. Or describe the desktop you want, and Qloudy builds it."
        : state === "wait" ? "Stripe is confirming your payment. Premium switches on here in a few seconds."
        : "Stripe hasn't confirmed a payment yet. If you were charged and Premium isn't on in an hour, tell us in the Discord."}</p>
      {me && state === "on" && <Link to="/ai" onClick={() => keepSide("premium")} className="btn btn-primary mt-3 inline-flex">Open the Premium chat</Link>}
      {me && state === "late" && <a href={INVITE} target="_blank" rel="noopener noreferrer" onClick={outside} className="btn btn-secondary mt-3 inline-flex">Open the Discord</a>}
    </section>
  );
}
