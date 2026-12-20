import { useEffect, useRef, useState } from "react";
import type { Theme } from "./schema/theme";
/*
 * Shared motion rules for the small details: the strong ease-out for things that appear, the in-out for things that move
 * across the screen, transform and opacity only. A change made from the keyboard doesn't move at all, and reduced motion gets a
 * plain fade. WAAPI is used so a new change can cancel one still running.
 */
export const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
export const EASE_MOVE = "cubic-bezier(0.77, 0, 0.175, 1)";

// how the last action came: a key press (not a lone modifier) or a pointer press, and where that press was
let keyed = false, at: { x: number; y: number } | null = null, pressing = false;
const waiting = new Map<unknown, () => void>(); // work held back until a drag or a slider is let go
if (typeof addEventListener === "function") {
  addEventListener("keydown", (e) => { if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) keyed = true; }, true);
  addEventListener("pointerdown", (e) => { keyed = false; pressing = true; at = { x: e.clientX, y: e.clientY }; }, true);
  const up = () => { pressing = false; const all = [...waiting.values()]; waiting.clear(); all.forEach((f) => f()); };
  addEventListener("pointerup", up, true);
  addEventListener("pointercancel", up, true);
  addEventListener("blur", up); // a press that never comes back up (the window lost focus mid-drag) must not hold work forever
}
/** Runs f now, or once the pointer that is held down is let go. A later call with the same key replaces the one waiting. */
export const afterPress = (key: unknown, f: () => void) => { if (pressing) waiting.set(key, f); else f(); };
export const byKeyboard = () => keyed;
/** Where the last pointer press was, in window coordinates. */
export const lastPress = () => at;
export const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Elements can't animate in this browser (jsdom, very old WebViews): every detail falls back to the plain change. */
export const canAnimate = (el: Element | null | undefined): el is HTMLElement => !!el && typeof (el as HTMLElement).animate === "function";

/*
 * The theme's own motion style (Theme.motion), for every part the app draws: dock, island, Start, Quick settings, notifications,
 * dashboard. A theme without `motion` keeps each part's own timing exactly as it was. Reduced motion always wins.
 */
const SPRING = "cubic-bezier(.34,1.4,.64,1)", GLIDE = "cubic-bezier(.22,1,.36,1)";
const EASE = { spring: SPRING, glide: GLIDE } as const;
const MS = { calm: 520, normal: 360, quick: 220 } as const;
/** How panels move, from the theme's motion part (a theme without one reads as glide, normal). Reduced motion gives a short fade. */
export function motionOf(t: Theme) {
  const m = t.motion ?? { panels: "glide" as const, speed: "normal" as const };
  if (reduced()) return { move: false, ms: 150, ease: "ease" };
  return m.panels === "still" ? { move: false, ms: 0, ease: "linear" } : { move: true, ms: MS[m.speed], ease: EASE[m.panels] };
}
/** The bar's own motion: a theme with `motion` brings its taskbar in from the edge it sits on and makes its buttons answer the pointer,
 *  in the same style and speed as its panels (App.css, "the bar's own motion"). Without `motion` the bar gets nothing and draws as before.
 *  Spread `attrs` on the bar and `vars` into its style. Reduced motion is handled in the CSS. */
export function barMotion(t: Theme, from: "top" | "bottom" | "left", arriving = false) {
  if (!t.motion) return { attrs: {}, vars: {} };
  const p = t.motion.panels;
  return { attrs: { "data-motion": p, "data-from": from, ...(arriving && { "data-arriving": "" }) }, vars: { "--m-ms": `${MS[t.motion.speed]}ms`, "--m-ease": p === "still" ? "ease" : EASE[p] } as Record<string, string> };
}
/** True for the first moments after a part is drawn. Its buttons' entrance plays only then, so a button added later (the tile of an app
 *  that was just opened) simply appears instead of arriving late. */
export function useArriving(ms = 1200) {
  const [on, set] = useState(true);
  useEffect(() => { const id = setTimeout(() => set(false), ms); return () => clearTimeout(id); }, [ms]);
  return on;
}
/** The timing for a part that already moved before themes could say how: its own `today` unless the theme picked a motion style. */
export const partMotion = (t: Theme, today: { ms: number; ease: string }) => (t.motion || reduced() ? motionOf(t) : { move: true, ...today });
/** A panel (Start, Quick settings, notifications) that appears in the theme's motion style. Without `motion` it just appears, as before. */
export function usePanelMotion(t: Theme) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!t.motion || !canAnimate(el)) return;
    const m = motionOf(t);
    if (!m.move && !m.ms) return; // still
    // translate and scale are their own properties, so the frame's centring in `transform` is left alone
    el.animate(m.move ? [{ opacity: 0, translate: "0 10px", scale: "0.97" }, { opacity: 1, translate: "0 0", scale: "1" }] : [{ opacity: 0 }, { opacity: 1 }], { duration: m.ms, easing: m.ease });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- only when it appears
  return ref;
}
