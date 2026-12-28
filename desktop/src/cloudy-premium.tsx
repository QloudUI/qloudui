import { useEffect, useId, useRef } from "react";
import { Link } from "react-router";
import { PremiumCloud } from "./cloud";
import { byId } from "./modules";
import { FIRST, MONTH, usePlan, useStanding } from "./premium";
import { ThemeStage } from "./premium-stage";
import { PREMIUM_TEMPLATES } from "./schema/theme";
import { PayBar, WhatHappens } from "./subscribe";

/** What a month holds. The numbers are the server's own limits and the themes that ship. */
const GETS = [
  [MONTH.messages, "messages a month to Qloudy", `Ask for a wallpaper, a set of icons or a whole theme in your own words. You start with ${FIRST.messages}, and ${FIRST.more} more come every day for two weeks. After that it's up to ${MONTH.inOneDay} in one day. Long messages and pictures use them up sooner.`],
  [MONTH.wallpapers, "Premium wallpapers a month", "The ones you download stay yours, even after Premium ends."],
  [PREMIUM_TEMPLATES.length, "Premium themes", "The ones above, ready to put on your desktop."],
] as const;

/** The Premium side of both chats until you have Premium: your desktop in each Premium theme, what a month holds, what happens when you pay, and the way to it always in view.
 *  `focus`: opened from a button that is gone now, so focus moves here. From the Chat / Premium switch it stays on the switch. */
export function PremiumSheet({ focus }: { focus?: boolean }) {
  const plan = usePlan((s) => s.plan), h = useRef<HTMLHeadingElement>(null), id = useId();
  useEffect(() => { if (focus) h.current?.focus(); }, [focus]);
  return (
    <div role="region" aria-labelledby={id} className="premium-sheet">
      <h3 ref={h} id={id} tabIndex={-1} className="chat-title px-5 focus:outline-none">Describe a desktop, and Qloudy builds it</h3>
      <ThemeStage />
      <div className="premium-words">
        <dl className="premium-gets">
          {GETS.map(([n, what, how]) => <div key={what}><dt><b>{n}</b> <span>{what}</span></dt><dd>{how}</dd></div>)}
        </dl>
        {plan && <><h4 className="mt-7 mb-3 text-title font-semibold text-ink">What happens when you subscribe</h4><WhatHappens plan={plan} /></>}
        <p className="mt-6 text-center text-body text-ink-2">The chat and the rest of the app stay free, with no account.</p>
      </div>
      <PayBar />
    </div>
  );
}

/** The buttons under a reply: the page that does what was asked, or the way to premium. */
export function ReplyActions({ go, premium, onPremium }: { go?: string; premium?: boolean; onPremium: () => void }) {
  const page = go ? byId(go) : undefined, on = useStanding() === "premium";
  if (!page && !premium) return null;
  const pill = "btn btn-secondary btn-sm";
  return (
    <span className="mt-2 flex flex-wrap gap-1.5">
      {page && <Link to={`/${page.id}`} className={pill}>Open {page.name}</Link>}
      {premium && <button onClick={onPremium} className={pill}><PremiumCloud className="size-4" /> {on ? "Qloudy Premium" : "Switch to Qloudy Premium"}</button>}
    </span>
  );
}
