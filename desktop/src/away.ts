import { isTauri } from "@tauri-apps/api/core";

/** While another app is in front, the small endless loops (the clouds' float, blink and drift) pause: App.css, `.away`. One of them
 *  running redraws the whole glass window 60 times a second, and Windows doesn't tell the page when it's merely covered. */
export function restWhileAway() {
  const set = (away: boolean) => document.documentElement.classList.toggle("away", away);
  addEventListener("blur", () => set(true));
  addEventListener("focus", () => set(false));
  set(isTauri() && !document.hasFocus()); // the app can start behind another window, and then never has a focus to lose
}
