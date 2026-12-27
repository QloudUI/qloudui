import { useDeferredValue, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CloudTrio } from "./cloud";
import { useOs } from "./computer";
import type { Looks } from "./dock-look";
import { reduced } from "./motion";
import { Near } from "./near";
import { Preview } from "./preview";
import { SampleApps } from "./sample-apps";
import { THEME_PARTS } from "./schema/catalogue";
import { PREMIUM_TEMPLATES, type Theme } from "./schema/theme";
import { useDraft } from "./theme-state";

/* What Premium looks like, to touch: a desktop you swipe through (ThemeStage) and a screen or card that leans to your pointer (Tilt). */

/** Leans toward the mouse, with the light on it following. A finger, a pen and reduced motion get it flat. */
export function Tilt({ className = "", children }: { className?: string; children: ReactNode }) {
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const el = e.currentTarget, r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`); el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    el.style.setProperty("--lx", `${x * 100}%`); el.style.setProperty("--ly", `${y * 100}%`);
  };
  const rest = (e: PointerEvent<HTMLDivElement>) => { for (const k of ["--rx", "--ry"]) e.currentTarget.style.removeProperty(k); };
  return <div className={`tilt ${className}`} onPointerMove={lean} onPointerLeave={rest}><div className="tilt-face">{children}</div></div>;
}
/** A card shows the theme as it comes: its own dock, bar and widgets, not the looks and widgets installed on this computer. */
export const AS_SHIPPED: Looks = { ...Object.fromEntries(THEME_PARTS.map((k) => [k, null])), widgets: [] };
const STILLS = import.meta.glob<string>("../../verse/templates/small/*.webp", { eager: true, query: "?url", import: "default" });
/** A theme as it comes, on a card: its picture (scripts/template-pictures.mjs), as 29 live desktops side by side are too much for a slow computer. On a Mac, where parts are drawn differently, the live one. */
export function ThemeStill({ t }: { t: Theme }) {
  const src = STILLS[`../../verse/templates/small/${t.metadata.id}.webp`];
  return useOs() === "mac" || !src ? <Near><ThemeArt t={t} /></Near>
    : <img src={src} alt="" loading="lazy" decoding="async" width={640} height={360} className="aspect-video w-full rounded-[10px] border border-line bg-surface-2 object-cover" />;
}
/** A Premium theme as it comes, drawn live. */
export const ThemeArt = ({ t }: { t: Theme }) => <SampleApps.Provider value><Preview t={t} looks={AS_SHIPPED} /></SampleApps.Provider>;

const FIRST = ["attic-rain", "aero-dream", "garden-day", "pastel-pop", "pixel-night", "ink-frame"]; // far apart in mood, so each swipe is a surprise; any other comes after
const rank = (t: Theme) => (FIRST.indexOf(t.metadata.id) + 1 || FIRST.length + 1);
const THEMES = [...PREMIUM_TEMPLATES].sort((a, b) => rank(a) - rank(b));

const DAY = "#5aaeff"; // over your own desktop it is an ordinary day
/** The colour a theme gives the sky: its accent, or its background when the accent is white. */
const toneOf = (t: Theme) => { const { accent, background } = t.designTokens.color; return /^#f[0-9a-f]f[0-9a-f]f[0-9a-f]$/i.test(accent) ? background ?? DAY : accent; };

/** Your own desktop, then the same screen in each theme that comes with Premium. It goes to the first one by itself, once, so you see the change happen; after that it only moves when you do. */
export function ThemeStage() {
  const mine = useDraft((s) => s.draft), n = THEMES.length + 1, [at, setAt] = useState(() => (reduced() ? 1 : 0)), touched = useRef(false);
  const box = useRef<HTMLDivElement>(null), from = useRef<{ x: number; t: number; wide: number; on: boolean } | null>(null);
  const go = (by: number) => { touched.current = true; setAt((x) => x + by); };
  useEffect(() => { const id = setTimeout(() => { if (!touched.current) setAt((x) => x || 1); }, 1100); return () => clearTimeout(id); }, []);
  const came = Math.sign(at - useDeferredValue(at)) * 2; // the desktop just coming in at the far side can't be seen yet: it's drawn once the slide is on its way, so the slide doesn't wait for it
  const now = ((at % n) + n) % n, t = now ? THEMES[now - 1] : null, tone = t ? toneOf(t) : DAY;
  useEffect(() => { // the sky is the chat's own, behind everything: this only tells it the colour
    const panel = box.current?.closest(".chat-sky ~ *")?.parentElement;
    if (!panel) return;
    panel.dataset.toned = ""; panel.style.setProperty("--tone", tone);
    return () => { delete panel.dataset.toned; panel.style.removeProperty("--tone"); };
  }, [tone]);

  const move = (e: PointerEvent) => {
    const f = from.current, el = box.current!;
    if (!f) return;
    const dx = e.clientX - f.x;
    if (!f.on && !e.buttons) { from.current = null; return; } // let go outside the row, before it was a drag
    if (!f.on) { if (Math.abs(dx) < 6) return; f.on = true; el.dataset.drag = ""; el.setPointerCapture(e.pointerId); }
    el.style.setProperty("--drag", String(Math.max(-1.4, Math.min(1.4, dx / f.wide))));
  };
  const end = (e: PointerEvent) => {
    const f = from.current, el = box.current!; from.current = null;
    if (!f?.on) return;
    delete el.dataset.drag; el.style.removeProperty("--drag");
    const dx = e.clientX - f.x, flick = Math.abs(dx) / Math.max(1, performance.now() - f.t) > 0.4; // a quick flick counts, however short
    if (e.type === "pointerup" && (flick || Math.abs(dx) > f.wide * 0.3)) go(dx < 0 ? 1 : -1);
  };
  return (
    <div role="group" aria-label="Themes that come with Premium" className="stage"
      onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); go(by); } }}>
      <CloudTrio is={t ? "together" : "alone"} className="stage-cloud" />
      <div ref={box} aria-hidden className="stage-row" onPointerDown={(e) => { if (e.button) return; const card = box.current!.querySelector<HTMLElement>("[data-o='0']"); from.current = { x: e.clientX, t: performance.now(), wide: (card?.offsetWidth || 300) * 0.86, on: false }; touched.current = true; }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
        {[-2, -1, 0, 1, 2].map((o) => { const i = (((at + o) % n) + n) % n, c = i ? THEMES[i - 1] : null; return (
          <div key={c?.metadata.id ?? "mine"} data-o={o} className="stage-card" style={{ "--o": o } as React.CSSProperties} onClick={o ? () => go(o) : undefined}>
            {o && o === came ? null : <Tilt className="stage-screen">{c ? <ThemeArt t={c} /> : <Preview t={mine} />}</Tilt>}
          </div>
        ); })}
      </div>
      <div className="stage-say">
        <button type="button" aria-label="Previous theme" className="btn btn-secondary btn-icon" onClick={() => go(-1)}><ChevronLeft size={17} aria-hidden /></button>
        <p role="status" className="min-w-0 flex-1 text-center">
          <b className="block truncate text-label font-semibold text-ink">{t?.metadata.name ?? "Your desktop now"}</b>
          <span className="block text-caption text-ink-2">{t ? `Premium theme ${now} of ${THEMES.length}` : `See it in ${THEMES.length} Premium themes`}</span>
        </p>
        <button type="button" aria-label="Next theme" className="btn btn-secondary btn-icon" onClick={() => go(1)}><ChevronRight size={17} aria-hidden /></button>
      </div>
    </div>
  );
}

/** Your Premium, as a card you'd want to hold. `line`: until when. */
export function MemberCard({ name, line, arrive }: { name: string; line: string; arrive?: boolean }) {
  return (
    <Tilt className={`member-card ${arrive ? "is-arriving" : ""}`}>
      <span className="flex items-start justify-between"><b className="member-brand">Qloudy Premium</b><CloudTrio is="together" className="size-16 -mt-3 -mr-1" /></span>
      <span className="block"><span className="member-name">{name}</span><span className="member-line">{line}</span></span>
    </Tilt>
  );
}
