import { useEffect, useId, useRef } from "react";
import { Link } from "react-router";
import { Check, Lock } from "lucide-react";
import { PremiumCloud } from "./cloud";
import { connected, useCommunity } from "./community";
import { byId } from "./modules";
import { MAKING_READY, useStanding } from "./premium";

/* What Premium makes, as small drawn symbols in the Premium cloud's colours. Symbols on purpose, not samples: nothing has been made yet. */
const CORAL = "#ff7d92", GOLD = "#ffc04d", SKY = "#7cc0ff", BLUE = "#3a7bff";
const MAKES = [
  { name: "Wallpapers", like: "a calm forest at dawn", art: <><circle cx="44" cy="19" r="8" fill={GOLD} /><path d="M0 34 18 18l14 13 10-8 22 17v8H0z" fill={CORAL} /><path d="M0 42c14-8 26-8 38-2s18 4 26 0v8H0z" fill={BLUE} /></> },
  { name: "Icons", like: "a pastel set for my apps", art: <><rect x="14" y="7" width="16" height="16" rx="5" fill={CORAL} /><rect x="34" y="7" width="16" height="16" rx="5" fill={GOLD} /><rect x="14" y="27" width="16" height="16" rx="5" fill={SKY} /><rect x="34" y="27" width="16" height="16" rx="5" fill={BLUE} /></> },
  { name: "Themes", like: "a cosy reading room", art: <><rect x="9" y="7" width="46" height="34" rx="6" fill={SKY} /><rect x="15" y="13" width="14" height="5" rx="2.5" fill="#fff" /><rect x="19" y="31" width="26" height="7" rx="3.5" fill="#fff" /><circle cx="25" cy="34.5" r="2" fill={CORAL} /><circle cx="32" cy="34.5" r="2" fill={GOLD} /><circle cx="39" cy="34.5" r="2" fill={BLUE} /></> },
];

/** `now`: the step you're on, the only one that asks anything of you. */
const Step = ({ n, done, now, title, children }: { n: number; done: boolean; now: boolean; title: string; children: React.ReactNode }) => (
  <li aria-current={now ? "step" : undefined} className="premium-step flex gap-3 pb-3 last:pb-0">
    <span className={`relative grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${done ? "bg-accent-fill text-on-accent" : now ? "border-2 border-accent bg-bg text-ink" : "border border-control bg-bg text-ink-2"}`}>
      {done ? <Check size={13} aria-hidden /> : n}
    </span>
    <div className="min-w-0 pt-0.5"><h4 className={`text-[13px] font-semibold ${now ? "text-ink" : "text-ink-2"}`}>{done && <span className="sr-only">Done: </span>}{title}</h4><div className="mt-0.5 text-[12px] text-ink-2">{children}</div></div>
  </li>
);

/** The Premium side of both chats: what it makes, and the steps to it from where the person stands now.
 *  `focus`: opened from a button that is gone now, so focus moves here. From the Chat / Premium switch it stays on the switch. */
export function PremiumSheet({ focus }: { focus?: boolean }) {
  const s = useStanding(), me = useCommunity((x) => x.me), server = connected(), h = useRef<HTMLHeadingElement>(null), id = useId();
  useEffect(() => { if (focus) h.current?.focus(); }, [focus]);
  return (
    <div role="region" aria-labelledby={id} className="premium-sheet px-5 pb-4">
      <span className="mx-auto block size-20"><PremiumCloud className="size-full" /></span>
      <h3 ref={h} id={id} tabIndex={-1} className="chat-title -mt-2 focus:outline-none">{s === "premium" ? "You have Qloudy Premium" : "Premium makes what you describe"}</h3>
      <p className="mx-auto mt-1.5 max-w-[46ch] text-center text-[13px] text-balance text-ink-2">New wallpapers, icons and whole themes, made with AI from a sentence.{!MAKING_READY && " It isn't open yet."}</p>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {MAKES.map((m) => (
          <li key={m.name} className="premium-tile rounded-[14px] p-1.5 pb-2">
            <svg aria-hidden viewBox="0 4 64 40" className="block w-full rounded-[10px]">{m.art}</svg>
            <span className="mt-1.5 block px-0.5 text-[12px] font-semibold text-ink">{m.name}</span>
            <span className="block px-0.5 text-[12px] leading-4 text-ink-2">“{m.like}”</span>
          </li>
        ))}
      </ul>
      <ol className="mt-3.5">
        <Step n={1} done={s !== "guest"} now={s === "guest"} title="Create a free account">
          {!server ? "Accounts open when the QloudUI server is switched on."
            : s === "guest" ? <>Sign in with a code sent to your email, no password.<Link to="/profile" className="btn btn-primary mt-2.5 flex w-fit">Create an account or sign in</Link></>
            : `Signed in as ${me?.name || me?.email}.`}
        </Step>
        {/* shortcut: no Subscribe button until a payment provider is chosen (PAYMENTS_READY in premium.ts) */}
        <Step n={2} done={s === "premium"} now={s === "free"} title="Subscribe">
          {s === "premium" ? "Your subscription is active."
            : <span className="inline-flex items-center gap-1.5"><Lock size={12} aria-hidden className="shrink-0" />Subscriptions aren't open yet.</span>}
        </Step>
        <Step n={3} done={false} now={s === "premium"} title="Ask for it in the chat">
          Like “generate a calm forest wallpaper”.{!MAKING_READY && s === "premium" && " This opens when the AI server is switched on."}
        </Step>
      </ol>
      <p className="mt-3 text-center text-[12px] text-ink-2">The chat and the rest of the app stay free, with no account.</p>
    </div>
  );
}

/** The buttons under a reply: the page that does what was asked, or the way to premium. */
export function ReplyActions({ go, premium, onPremium }: { go?: string; premium?: boolean; onPremium: () => void }) {
  const page = go ? byId(go) : undefined, on = useStanding() === "premium";
  if (!page && !premium) return null;
  const pill = "inline-flex items-center gap-1.5 rounded-full border border-control px-2.5 py-1 text-[12px] text-ink-2 hover:text-ink";
  return (
    <span className="mt-2 flex flex-wrap gap-1.5">
      {page && <Link to={`/${page.id}`} className={pill}>Open {page.name}</Link>}
      {premium && <button onClick={onPremium} className={pill}><PremiumCloud className="size-4" /> {on ? "Qloudy Premium" : "Switch to Qloudy Premium"}</button>}
    </span>
  );
}
