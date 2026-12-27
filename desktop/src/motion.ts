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
let keyed = false, at: { x: number; y: number } | null = null, pressing = false, pressedAt = 0;
const waiting = new Map<unknown, () => void>(); // work held back until a drag or a slider is let go
if (typeof addEventListener === "function") {
  addEventListener("keydown", (e) => { if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) keyed = true; }, true);
  addEventListener("pointerdown", (e) => { keyed = false; pressing = true; at = { x: e.clientX, y: e.clientY }; pressedAt = e.timeStamp; }, true);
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
/** As if someone pressed there: where Qloudy's drop lands when he shows how it works (tour.tsx). */
export const pressAt = (x: number, y: number) => { at = { x, y }; keyed = false; };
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
/** A panel (launcher, Start, Quick settings, notifications) that grows out of the edge it sits by, in the theme's motion style. Without `motion` it just appears, as before. */
/** How long a closing panel stays to play its way out: the opening move backwards and a little quicker. 0 when it should just go. */
export const leaveMs = (t: Theme) => { const m = t.motion && typeof Element !== "undefined" && typeof Element.prototype.animate === "function" ? motionOf(t) : null; return m?.move ? Math.round(m.ms * 0.7) : 0; };
/** While a panel or a window is on its way in, its buttons aren't where they will be: it is marked `data-moving`, so nothing measures it
 *  half way (desktop-play.tsx lays real buttons over what is drawn), and it says when it has arrived, the way a CSS animation does. */
function arriving(el: HTMLElement, a: Animation) {
  el.dataset.moving = "";
  const done = () => { delete el.dataset.moving; el.dispatchEvent(new Event("animationend", { bubbles: true })); };
  if (a?.finished) a.finished.then(done, done); else done();
}
/** leaving: it is on its way out (ShellLayer keeps it for leaveMs), so it plays the move backwards and takes no more clicks. */
export function usePanelMotion(t: Theme, leaving = false) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!t.motion || !canAnimate(el)) return;
    const m = motionOf(t);
    if (!m.move && !m.ms) return; // still
    if (!m.move) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: m.ms, easing: m.ease }); return; } // reduced motion: a short fade
    // Out of the edge it belongs to: a panel in the top half of the desktop slides down from behind its own top edge, one in the bottom half
    // rises from behind its bottom edge. The clip stays on that line while the panel moves, so its far end shows first and the content rides
    // with it instead of fading in afterwards. `translate` is its own property, so the frame's centring in `transform` is left alone.
    const host = (el.offsetParent ?? el.parentElement)?.getBoundingClientRect(), r = el.getBoundingClientRect();
    const top = !!host && r.top + r.height / 2 < host.top + host.height / 2, room = "-48px"; // the other three sides keep their shadow
    const clip = (near: string) => (top ? `inset(${near} ${room} ${room} ${room})` : `inset(${room} ${room} ${near} ${room})`);
    const away = { translate: `0 ${top ? "-100%" : "100%"}`, clipPath: clip("100%") }, home = { translate: "0 0", clipPath: clip("0%") };
    if (leaving) { // back behind its edge, speeding up as it goes; it stays there until it is taken away
      el.style.pointerEvents = "none";
      el.animate([home, away], { duration: leaveMs(t), easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" });
      return;
    }
    arriving(el, el.animate([away, home], { duration: m.ms, easing: m.ease }));
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: m.ms * 0.3, easing: "ease-out" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- only when it appears
  return ref;
}

/*
 * App windows and the icons that open them. A window grows out of the icon that was pressed for it and goes back into it when closed,
 * in the theme's motion style (glide, normal for a theme without one); opened from the keyboard or drawn open by a page, it only
 * settles into place. A still theme's window just appears. Scale and opacity only: the window's centring lives in `translate`.
 */
// A window is the biggest thing that moves, and it starts as small as an icon: with a panel's sharp ease-out it would be most of its
// size two frames in and never be seen leaving the icon. So it starts gently, takes a little longer than a panel, and a spring theme's
// goes a touch past its size before it settles.
const WINDOW_EASE = { spring: "cubic-bezier(.25,.1,.25,1.3)", glide: "cubic-bezier(.2,0,0,1)" } as const;
function windowMotion(t: Theme) {
  if (typeof Element === "undefined" || typeof Element.prototype.animate !== "function") return { move: false, ms: 0, ease: "linear" };
  const m = motionOf(t);
  return m.move ? { move: true, ms: Math.round(m.ms * 0.9 + 110), ease: WINDOW_EASE[t.motion?.panels === "spring" ? "spring" : "glide"] } : m;
}
/** How long a closed window stays to play its way back. 0 when it should just go. */
export const windowLeaveMs = (t: Theme) => Math.round(windowMotion(t).ms * 0.7);
let cameFrom: { x: number; y: number } | null = null; // where the open window grew from, for its way back
let opening: Animation | null = null; // the open window's way in: closed before it is over, it turns back from where it has got to
export function useWindowMotion(t: Theme, leaving = false) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, m = windowMotion(t);
    if (!m.ms || !canAnimate(el)) return;
    if (leaving) el.style.pointerEvents = "none";
    const out = { duration: windowLeaveMs(t), easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" as const };
    if (!m.move) { el.animate(leaving ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], leaving ? out : { duration: m.ms, easing: m.ease }); return; } // reduced motion
    const r = el.getBoundingClientRect(), desk = el.closest("figure")?.getBoundingClientRect(), hit = (b: DOMRect, p: { x: number; y: number }) => p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom;
    // a press just now on this desktop, outside the window: an icon. An older press is not what opened it (a command, a page that draws it open)
    if (!leaving) { const p = keyed || performance.now() - pressedAt > 1000 ? null : at; cameFrom = p && desk && hit(desk, p) && !hit(r, p) ? p : null; }
    const from = cameFrom && r.width ? cameFrom : null;
    el.style.transformOrigin = from ? `${((from.x - r.left) / r.width) * 100}% ${((from.y - r.top) / r.height) * 100}%` : "50% 60%";
    const small = { scale: from ? 0.08 : 0.94, opacity: 0 }, full = { scale: 1, opacity: 1 };
    // it is solid for most of the way: only the part nearest the icon is see-through, so the window is read as one thing that travels
    if (leaving) {
      const p = opening?.effect?.getComputedTiming().progress; // null once it has arrived
      opening = null;
      if (typeof p === "number" && p < 1) el.animate([{ scale: small.scale + (1 - small.scale) * p, opacity: Math.min(1, p / 0.4) }, small], out);
      else el.animate([full, { opacity: 1, offset: 0.55 }, small], out);
    } else arriving(el, opening = el.animate([small, { opacity: 1, offset: 0.4 }, full], { duration: m.ms, easing: m.ease }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- only when it appears
  return ref;
}
const held = new WeakMap<Element, Animation>();
/** An icon sinks a little while the pointer holds it down, and comes back when it is let go (rise). Nothing in a still theme or with reduced motion. */
export function sink(el: Element | null | undefined, t: Theme) {
  if (!canAnimate(el) || !motionOf(t).move) return;
  held.get(el)?.cancel();
  held.set(el, el.animate([{ scale: 1 }, { scale: 0.88 }], { duration: 110, easing: "ease-out", fill: "forwards" }));
}
export function rise(el: Element | null | undefined) {
  const a = el && held.get(el);
  if (!a) return;
  held.delete(el);
  a.reverse(); // back the way it came; played backwards it ends before its first frame, where nothing is held
}
/** The icon that was pressed answers: it hops away from the edge its dock sits on, starting from however far it had sunk. A still
 *  theme (or reduced motion) only blinks. */
export function hop(el: Element | null | undefined, t: Theme, edge: "top" | "bottom" | "left" | "right") {
  if (!canAnimate(el)) return;
  const m = motionOf(t);
  if (!m.move) { el.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 160, easing: "ease-out" }); return; }
  const now = getComputedStyle(el).scale, from = !now || now === "none" ? "1" : now, up = { bottom: "0 -26%", top: "0 26%", left: "26% 0", right: "-26% 0" }[edge];
  el.animate([{ translate: "0 0", scale: from }, { translate: "0 0", scale: 0.86, offset: 0.2 }, { translate: up, scale: 1.03, offset: 0.55 }, { translate: "0 0", scale: 1 }], { duration: Math.max(320, m.ms * 1.1), easing: "ease-in-out" });
}
