import { isTauri } from "@tauri-apps/api/core";

/** Not touched for this long, the app rests as if another one were in front. The first move wakes it. */
export const REST_MS = 60_000;
/** Sent to the window when it wakes, for what draws in code (live-wall.tsx). */
export const AWAKE = "crackedui:awake";
/** Nobody is looking: another app is in front, or this one hasn't been touched for a minute. */
export const isAway = () => document.documentElement.classList.contains("away");

/** While you're away, everything that moves by itself rests: the small endless loops (App.css, `.away`) and the living wallpaper. One
 *  of them running makes the whole glass window redraw, and Windows doesn't tell the page when it's merely covered. */
export function restWhileAway() {
  const covered = () => isTauri() && !document.hasFocus(); // the app can start behind another window, and then never has a focus to lose
  let behind = covered();
  let last = performance.now(), timer = 0;
  const set = (away: boolean) => {
    if (away === isAway()) return;
    document.documentElement.classList.toggle("away", away);
    if (!away) dispatchEvent(new Event(AWAKE));
  };
  const check = () => {
    const left = REST_MS - (performance.now() - last);
    timer = left > 0 ? window.setTimeout(check, left) : 0;
    if (!timer) set(true);
  };
  const touched = () => {
    last = performance.now();
    if (behind) return; // the mouse passing over it while you work in another app
    if (!timer) timer = window.setTimeout(check, REST_MS);
    set(false);
  };
  addEventListener("blur", () => { behind = true; set(true); });
  addEventListener("focus", () => { behind = false; touched(); });
  // back on its browser tab: a click on the tab leaves the focus with the browser, so no focus event comes
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { behind = covered(); touched(); } });
  for (const e of ["pointermove", "pointerdown", "wheel", "keydown", "scroll"]) addEventListener(e, touched, { passive: true, capture: true });
  if (behind) set(true); else touched();
}
