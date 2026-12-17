import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { redoKeys } from "./keys";
import { History, Shuffle, Timer, Undo2 } from "lucide-react";
import { describe } from "./change-words";
import { dayPicks, mix } from "./mix";
import { pictureUrl, usePictures } from "./pictures";
import { FONT } from "./preview";
import { FONT_NAME } from "./look-check";
import { templateById, useDraft } from "./theme-state";
import { useTrial } from "./trial";
import type { UiFont } from "./schema/theme";

/* Two Dashboard cards: a new mix to try each day, and your last changes in plain words with a way back to any of them. */
const card = "rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]";

export function TodaysDesktop() {
  const urls = usePictures((s) => s.urls);
  const [, tick] = useState(0); // once a minute, so a window left open past midnight moves on to the new day's mix, and the clock keeps time
  useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 60_000); return () => clearInterval(id); }, []);
  const p = dayPicks(), day = new Date().toLocaleDateString(undefined, { day: "numeric", month: "long" });
  const t = { ...mix(p), metadata: { ...mix(p).metadata, name: `Today's desktop, ${day}` } };
  const wall = templateById(p.wallpaper), a = wall.assets.find((x) => x.id === wall.displays[0].wallpaper.asset), u = a && pictureUrl(a, urls, true);
  const font = t.designTokens.typography.ui as UiFont;
  return (
    <section aria-labelledby="today-h" className={card}>
      <h2 id="today-h" className="text-body font-semibold text-ink-2">Today's desktop</h2>
      <div className="mt-3 flex gap-4">
        <span className="relative h-24 w-40 shrink-0 overflow-hidden rounded-lg border border-line bg-surface-2">
          {u && <img src={u} alt="" className="size-full object-cover" />}
          <span aria-hidden className="absolute right-1.5 top-1 text-title font-semibold drop-shadow" style={{ fontFamily: FONT[font], color: t.designTokens.color.text }}>{new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</span>
        </span>
        <div className="min-w-0">
        <p className="text-body text-ink-2">
          {wall.metadata.name}'s wallpaper and colours, {FONT_NAME[font]} type, {templateById(p.dock).metadata.name}'s dock and {templateById(p.clock).metadata.name}'s clock. A new mix every day.
        </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => useTrial.getState().start(t.metadata.name, () => useDraft.getState().open(p.wallpaper, t))}>
          <Timer size={14} aria-hidden /> Try it for 15 seconds
        </button>
        <Link to="/studio?mode=mix" state={{ picks: p }} className="btn btn-secondary btn-sm"><Shuffle size={14} aria-hidden /> Change it in Studio</Link>
      </div>
        </div>
      </div>
    </section>
  );
}

const SHOWN = 5;
export function RecentChanges() {
  const past = useDraft((s) => s.past), draft = useDraft((s) => s.draft);
  const heading = useRef<HTMLElement>(null), [said, setSaid] = useState("");
  // change i turned past[i] into the next step; newest first, unnamed steps (nothing visible changed) left out
  const steps = past.map((s, i) => ({ i, words: describe(s.draft, past[i + 1]?.draft ?? draft) })).filter((x) => x.words).reverse().slice(0, SHOWN);
  if (!steps.length) return said ? <p role="status" ref={(el) => { heading.current = el; }} tabIndex={-1} className={`${card} text-body text-ink-2 outline-none`}>{said}</p> : null; // stays, so the keyboard keeps its place
  const undoTo = (i: number, words: string, newest: boolean) => {
    const s = useDraft.getState(); for (let n = s.past.length - i; n > 0; n--) useDraft.getState().back();
    setSaid(newest ? `Undid: ${words}.` : `Undid ${words} and everything after it.`);
    requestAnimationFrame(() => heading.current?.focus()); // the pressed row is gone; keep the place in the card
  };
  return (
    <section aria-labelledby="recent-h" className={card}>
      <h2 id="recent-h" ref={(el) => { heading.current = el; }} tabIndex={-1} className="outline-none flex items-center gap-1.5 text-body font-semibold text-ink-2"><History size={14} aria-hidden /> Your recent changes</h2>
      <ol className="mt-2">
        {steps.map((x, n) => (
          <li key={x.i} className="flex items-center gap-3 border-t border-line py-2 first:border-t-0">
            <span className="min-w-0 flex-1 truncate text-body text-ink">{x.words}</span>
            <button type="button" className="btn btn-secondary btn-sm shrink-0" aria-label={`${n === 0 ? "Undo" : "Undo this and newer"}: ${x.words}`} onClick={() => undoTo(x.i, x.words!, n === 0)}>
              <Undo2 size={13} aria-hidden /> {n === 0 ? "Undo" : "Undo this and newer"}
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-caption text-ink-3">{redoKeys()} brings back what you undid, until you make a new change. This list starts fresh each time the app opens.</p>
      <p role="status" className="sr-only">{said}</p>
    </section>
  );
}
