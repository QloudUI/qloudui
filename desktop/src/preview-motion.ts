import { useLayoutEffect, useRef, type RefObject } from "react";
import { clicks } from "./click-sounds";
import { afterPress, byKeyboard, canAnimate, EASE_OUT, lastPress, reduced } from "./motion";

/*
 * Two details of the desktop preview:
 * - a change lights up: a soft accent ring pulses once around the part that changed, so you never hunt for it;
 * Changes made from the keyboard don't animate at all.
 * - a new template falls in as one drop of its own wallpaper, on the side you clicked, and ripples out from where it lands; then
 *   the dock's slots settle one after another. Picked from the keyboard, it simply appears.
 * `parts` maps a part's name (its data-part in the drawing, or "wallpaper") to anything that changes when the part's look does.
 */
export function usePreviewMotion(fig: RefObject<HTMLElement | null>, id: string, background: string, parts: Record<string, string>) {
  const was = useRef<{ id: string; background: string; parts: Record<string, string> } | null>(null), pend = useRef(new Set<string>());
  useLayoutEffect(() => {
    const prev = was.current, el = fig.current;
    was.current = { id, background, parts };
    if (!prev || !canAnimate(el)) return;
    if (prev.id !== id) { if (prev.background !== background) spread(el, prev.background, background); return; } // a save renames the theme: nothing moved
    const changed = Object.keys(parts).filter((k) => parts[k] !== prev.parts[k]);
    if (!changed.length) return;
    changed.forEach((k) => pend.current.add(k));
    // mid-drag the part is already moving under your eyes: ring once, when it is let go
    afterPress(pend, () => { pend.current.forEach((k) => locate(el, k)); pend.current.clear(); });
  });
}

/** The soft ring around one part: it lands in 180 ms, stays a moment and fades. The easing is on the landing only: over the whole
 *  600 ms an ease-out rushed past the peak, and the ring was gone before anyone saw it. A new change to the same part restarts it. Changed from the keyboard, nothing animates. */
export function locate(fig: HTMLElement, part: string) {
  if (byKeyboard()) return;
  const target = part === "wallpaper" ? fig : fig.querySelector<HTMLElement>(`[data-part="${part}"]`);
  if (!target) return; // drawn only when open (a panel, the launcher)
  fig.querySelector(`[data-ring="${part}"]`)?.remove();
  const f = fig.getBoundingClientRect(), r = target.getBoundingClientRect(), pad = part === "wallpaper" ? -4 : 4;
  const ring = document.createElement("div");
  ring.dataset.ring = part;
  ring.setAttribute("aria-hidden", "true");
  Object.assign(ring.style, {
    position: "absolute", pointerEvents: "none", zIndex: "20", borderRadius: "10px", border: "2px solid var(--color-accent-fill)", opacity: "0",
    left: `${r.left - f.left - pad}px`, top: `${r.top - f.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px`,
  });
  fig.append(ring);
  ring.animate(reduced()
    ? [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }]
    : [{ opacity: 0, transform: "scale(1.06)", easing: EASE_OUT }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 1, transform: "scale(1)", offset: 0.6 }, { opacity: 0, transform: "scale(1)" }],
  { duration: 600 }).onfinish = () => ring.remove();
}

const FALL = 190; // ms: long enough to see it fall, short enough that the press still feels answered at once
let dropped = 0;
/** One ring on the water, from a point given in percent. Also played when a theme lands on the real desktop (apply-here.tsx). */
export function ripple(el: HTMLElement, x: number, y: number, delay = 0) {
  if (!canAnimate(el) || reduced() || byKeyboard()) return;
  const r = document.createElement("div");
  r.dataset.drop = "";
  r.setAttribute("aria-hidden", "true");
  Object.assign(r.style, { position: "absolute", left: `${x}%`, top: `${y}%`, width: "46%", aspectRatio: "1", margin: "-23% 0 0 -23%", borderRadius: "50%",
    border: "3px solid rgb(255 255 255 / .9)", boxShadow: "0 0 0 1px rgb(0 0 0 / .12)", pointerEvents: "none", zIndex: "20", opacity: "0" });
  el.append(r);
  r.animate([{ transform: "scale(.04)", opacity: 0.9 }, { transform: "scale(1)", opacity: 0 }], { duration: 620, delay, easing: EASE_OUT }).onfinish = () => r.remove();
}
/** The drop: a bead of the new wallpaper that falls from the preview's top edge to where it lands. */
function drop(fig: HTMLElement, bg: string, x: number, y: number, height: number) {
  const d = document.createElement("div");
  d.dataset.drop = "";
  d.setAttribute("aria-hidden", "true");
  Object.assign(d.style, { position: "absolute", left: `${x}%`, top: `${y}%`, width: "20px", height: "20px", margin: "-10px", borderRadius: "0 50% 50% 50%",
    background: bg, border: "1.5px solid #fff", boxShadow: "0 2px 6px rgb(0 0 0 / .35)", pointerEvents: "none", zIndex: "21" });
  fig.append(d);
  d.animate([{ transform: `translateY(${-(height * y) / 100 - 16}px) rotate(45deg)` }, { transform: "translateY(0) rotate(45deg)" }],
    { duration: FALL, easing: "cubic-bezier(.45,.05,.85,.55)", fill: "forwards" }).onfinish = () => d.remove(); // it speeds up, as falling things do
  if (performance.now() - dropped > 300) { dropped = performance.now(); setTimeout(() => clicks.play("drop"), FALL); } // two previews on one page, one sound
}

/** The new wallpaper ripples out from where its drop lands, on the side you clicked, then the dock settles. */
export function spread(fig: HTMLElement, from: string, to: string) {
  fig.querySelectorAll("[data-spread], [data-drop]").forEach((x) => x.remove()); // a second quick switch finishes the first at once
  fig.querySelectorAll<HTMLElement>('[data-part="dock"] > span').forEach((t) => t.getAnimations?.().forEach((a) => a.finish()));
  if (byKeyboard()) return;
  const layer = (bg: string) => {
    const d = document.createElement("div");
    d.dataset.spread = "";
    d.setAttribute("aria-hidden", "true");
    Object.assign(d.style, { position: "absolute", inset: "0", pointerEvents: "none", background: bg });
    const live = fig.querySelector(":scope > [data-live]");
    if (live) live.after(d); else fig.prepend(d); // under the clock and the dock, over a living wallpaper's scene
    return d;
  };
  if (reduced()) { // a short cross-fade instead of the circle
    const old = layer(from);
    old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease" }).onfinish = () => old.remove();
    return;
  }
  const f = fig.getBoundingClientRect(), p = lastPress();
  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  let x = p && f.width ? clamp(((p.x - f.left) / f.width) * 100) : 50, y = p && f.height ? clamp(((p.y - f.top) / f.height) * 100) : 50, wait = 0;
  if (f.width > 260 && !document.documentElement.hasAttribute("data-lite")) { // a small card's preview, and a slow computer, get the plain circle
    x = Math.min(80, Math.max(20, x)); y = Math.min(62, Math.max(34, y)); wait = FALL;
    drop(fig, to, x, y, f.height); ripple(fig, x, y, wait);
  }
  const next = layer(to), old = layer(from); // each goes first, so the old one ends up underneath and the new one opens over it
  next.animate([{ clipPath: `circle(0% at ${x}% ${y}%)` }, { clipPath: `circle(150% at ${x}% ${y}%)` }], { duration: 560, delay: wait, easing: EASE_OUT, fill: "backwards" })
    .onfinish = () => { next.remove(); old.remove(); };
  fig.querySelectorAll<HTMLElement>('[data-part="dock"] > span:not([aria-hidden])').forEach((tile, i) =>
    tile.animate([{ opacity: 0, transform: "translateY(8px) scale(0.96)" }, { opacity: 1, transform: "none" }],
      { duration: 240, delay: wait + 140 + i * 40, easing: EASE_OUT, fill: "backwards" }));
}
