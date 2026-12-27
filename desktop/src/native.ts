import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";

/* The installed app behaves like an app, not like a web page: no browser menu on a right-click, no links or pictures that come loose
 * under the pointer (App.css, .native), and the window keeps the page's own colour behind it, so a fast resize never shows white. */
const FIELD = 'input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="button"]), textarea, [contenteditable="true"]';

/** The browser's menu stays where it's useful: in a text field, and over words you selected. */
export function keepsMenu(e: MouseEvent) {
  const at = e.target, words = getSelection();
  return at instanceof Element && (!!at.closest(FIELD) || (!!words?.toString() && words.getRangeAt(0).intersectsNode(at)));
}
/** For every window of the app, the dock's and the desk's too. A developer keeps Inspect. */
export const noBrowserMenu = () => { if (import.meta.env.PROD) addEventListener("contextmenu", (e) => { if (!keepsMenu(e)) e.preventDefault(); }); };

export function actNative() {
  const root = document.documentElement;
  root.classList.add("native");
  noBrowserMenu();
  const colour = () => { getCurrentWebviewWindow().setBackgroundColor(root.dataset.theme === "dark" ? "#060b1c" : "#e4f2ff").catch(() => {}); };
  colour();
  new MutationObserver(colour).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}

let told = false;
/** The first picture is up: the window, hidden until now, opens (src-tauri/src/window.rs). In a built app public/boot.js has said so already. */
export function drawn() {
  if (told) return;
  told = true;
  const say = () => { invoke("main_drawn").catch(() => {}); };
  const wait = setTimeout(say, 120); // a hidden window may not draw frames at all
  requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(wait); say(); }));
}
