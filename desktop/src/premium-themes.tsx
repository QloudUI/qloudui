import { useState } from "react";
import { Crown } from "lucide-react";
import { Preview } from "./preview";
import { PREMIUM_TEMPLATES } from "./schema/theme";
import { PAY_SOON } from "./premium";
import { THEME_PARTS } from "./schema/catalogue";
import { SampleApps } from "./sample-apps";
import { useDraft } from "./theme-state";
import { TEMPLATES } from "./schema/theme";

const START_ID = TEMPLATES[0].metadata.id; // a draft is always based on a template: a premium theme is no template
import type { Looks } from "./dock-look";

/** A card shows the theme as it comes: its own dock, bar and widgets, not the looks and widgets installed on this computer. */
export const AS_SHIPPED: Looks = { ...Object.fromEntries(THEME_PARTS.map((k) => [k, null])), widgets: [] };

/* Qloudy Premium's themes, on the Themes page under the templates. Until buying opens nobody takes one, Premium members included,
 * as with premium wallpapers (owned.ts): each tile says Payment required, in the same words as the Marketplace and Qloudy Verse. */
export function PremiumThemes() {
  const [said, setSaid] = useState("");
  if (!PREMIUM_TEMPLATES.length) return null;
  return (
    <section aria-labelledby="prem-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
      <div className="mb-4">
        <h2 id="prem-h" className="flex items-center gap-2 font-display text-[19px] font-semibold tracking-tight text-ink"><Crown size={18} aria-hidden className="text-[#f2c14e]" /> Qloudy Premium themes</h2>
        <p className="mt-0.5 text-caption text-ink-3">Whole looks with wallpapers made for QloudUI. Payments are coming soon.</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 @3xl:grid-cols-3">
        {PREMIUM_TEMPLATES.map((t) => (
          <li key={t.metadata.id} data-premium={t.metadata.id} className="@container">
            <div className="relative" aria-hidden>
              <SampleApps.Provider value><Preview t={t} looks={AS_SHIPPED} /></SampleApps.Provider>
              <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-caption font-medium text-white"><Crown size={12} className="text-[#f2c14e]" /> Premium</span>
            </div>
            <h3 className="mt-1.5 px-0.5 text-body font-medium text-ink">{t.metadata.name}</h3>
            {t.metadata.description && <p className="px-0.5 text-caption leading-snug text-ink-3 line-clamp-2">{t.metadata.description}</p>}
            {/* only in a developer's build (npm run dev, tauri dev): opens the theme as the draft, to try it on a real desktop before buying exists. Never in a shipped app. */}
            {import.meta.env.DEV && <button type="button" data-dev-try className="btn btn-ghost btn-sm mt-2 mr-2" onClick={() => { useDraft.getState().open(START_ID, structuredClone(t)); setSaid(`${t.metadata.name} is now the theme you're editing (developer build only).`); }}>Try (dev)</button>}
            <button type="button" className="btn btn-secondary btn-sm mt-2" aria-label={`Payment required: ${t.metadata.name}`} onClick={() => setSaid(PAY_SOON(t.metadata.name, "themes"))}>
              <Crown size={13} aria-hidden className="text-[#f2c14e]" /> Payment required
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className={said ? "mt-3 text-body text-ink-2" : "sr-only"}>{said}</p>
    </section>
  );
}
