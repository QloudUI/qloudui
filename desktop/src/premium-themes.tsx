import { useEffect, useRef, useState } from "react";
import { Crown } from "lucide-react";
import { useCommunity } from "./community";
import { OfferTag, offerWords } from "./offer-tag";
import { PayButton, usePlanHere } from "./subscribe";
import { ThemeArt, ThemeStill } from "./premium-stage";
import { PREMIUM_TEMPLATES } from "./schema/theme";
import { cash, perMonth } from "./premium";
import { useDraft } from "./theme-state";
import { mayTake, offerOf, themeKey, useOwned, useOwnedHere } from "./owned";
import type { Theme } from "./schema/theme";
import { TEMPLATES, ThemeSchema } from "./schema/theme";

const START_ID = TEMPLATES[0].metadata.id; // a draft is always based on a template: a premium theme is no template

/** Opens a Premium theme as the one you're editing. Undo brings the last one back. */
export const wearPremium = (t: Theme) => useDraft.getState().open(START_ID, ThemeSchema.parse(t));

/* Qloudy Premium's themes, on the Dashboard under the templates. A member opens one as their theme. Until buying opens nobody takes one,
 * members included, as with premium wallpapers (owned.ts): each tile says Payment required, in the same words as the Marketplace and Qloudy Verse. A theme you got as a present is yours either way. */
export function PremiumThemes() {
  const [said, setSaid] = useState({ id: "", text: "" }), plan = usePlanHere(), member = useCommunity((s) => !!s.me?.premium) && !!plan;
  useOwnedHere();
  const [busy, setBusy] = useState(""), use = async (t: Theme) => { // the server writes down that they took it: that's how it stays theirs when Premium ends
    if (busy) return;
    const { id, name } = t.metadata; setBusy(id); setSaid({ id, text: "" }); const no = await mayTake(name, themeKey(id), true, "use"); setBusy("");
    if (!no) wearPremium(t);
    setSaid({ id, text: no || `${name} is your theme now, and yours to keep. Undo brings the last one back.` });
  };
  const kept = useOwned((s) => s.kept), prices = useOwned((s) => s.prices), offer = (id: string) => offerOf({ kept, prices }, themeKey(id), member, true), yours = (id: string) => offer(id).is === "owned";
  const from = Math.min(...PREMIUM_TEMPLATES.map((t) => offer(t.metadata.id).cents));
  // you come here from the theme's page on Qloudy Verse (#/dashboard?template=aero-dream): at that theme, with Use this ready to press
  const list = useRef<HTMLUListElement>(null), [all, setAll] = useState(false);
  useEffect(() => { const asked = new URLSearchParams(location.hash.split("?")[1]).get("template"); if (asked) list.current?.querySelector<HTMLElement>(`[data-premium="${CSS.escape(asked)}"] [data-use]`)?.focus(); }, [member, kept]);
  if (!PREMIUM_TEMPLATES.length) return null;
  return (
    <section aria-labelledby="prem-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
      <div className="mb-4 flex items-start justify-between gap-3"><div>
        <h2 id="prem-h" className="flex items-center gap-2 font-display text-[19px] font-semibold tracking-tight text-ink"><Crown size={18} aria-hidden className="text-[#f2c14e]" /> Qloudy Premium themes</h2>
        <p className="mt-0.5 text-caption text-ink-3">Whole looks with wallpapers made for QloudUI. {member ? "They come with your Premium." : plan ? `They come with Premium, ${perMonth(plan)}${from ? `, or one at a time from ${cash(from)}` : ""}.` : "Payments are coming soon."}</p>
      </div><button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="btn btn-ghost btn-sm shrink-0">{all ? "Show one row" : `See all ${PREMIUM_TEMPLATES.length}`}</button></div>
      {/* one row that scrolls sideways: twenty-nine whole looks in a grid pushed everything after them ten rows down */}
      <ul ref={list} tabIndex={-1} className={all ? "grid grid-cols-2 gap-3 @3xl:grid-cols-3" : "thing-row in-card"} data-three={all ? undefined : ""}>
        {PREMIUM_TEMPLATES.map((t) => { const say = (text: string) => setSaid({ id: t.metadata.id, text }), here = said.id === t.metadata.id && said.text; return (
          <li key={t.metadata.id} data-premium={t.metadata.id} className="@container">
            <div className="relative" aria-hidden>
              <ThemeStill t={t} />
              <OfferTag o={offer(t.metadata.id)} className="absolute bottom-2 left-2" />
            </div>
            <h3 className="mt-1.5 px-0.5 text-body font-medium text-ink">{t.metadata.name}<span className="sr-only">, {offerWords(offer(t.metadata.id))}</span></h3>
            {t.metadata.description && <p className="px-0.5 text-caption leading-snug text-ink-3 line-clamp-2">{t.metadata.description}</p>}
            {/* only in a developer's build (npm run dev, tauri dev): opens the theme as the draft, to try it on a real desktop before buying exists. Never in a shipped app. */}
            {import.meta.env.DEV && <button type="button" data-dev-try className="btn btn-ghost btn-sm mt-2 mr-2" onClick={() => { useDraft.getState().open(START_ID, ThemeSchema.parse(t)); say(`${t.metadata.name} is now the theme you're editing (developer build only).`); }}>Try (dev)</button>}
            {member || yours(t.metadata.id) ? <button type="button" data-use className="btn btn-primary btn-sm mt-2" aria-disabled={!!busy || undefined} aria-label={`Use this: ${t.metadata.name}`} onClick={() => void use(t)}>{busy === t.metadata.id ? "One moment…" : "Use this"}</button>
              : <PayButton name={t.metadata.name} item={themeKey(t.metadata.id)} what="themes" art={<ThemeArt t={t} />} say={say} className="btn-secondary btn-sm mt-2" />}
            <p role="status" className={here ? "mt-1.5 px-0.5 text-caption text-ink-2" : "sr-only"}>{here}</p>
          </li>
        ); })}
      </ul>
    </section>
  );
}
