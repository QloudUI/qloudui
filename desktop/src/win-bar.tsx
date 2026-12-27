import { useEffect, useRef, useState, type MouseEvent as Press } from "react";
import { createPortal } from "react-dom";
import { Copy, Minus, Square, X } from "lucide-react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { isMac } from "./keys";

/** The app draws its own top bar: on Windows with its buttons (src-tauri/src/lib.rs takes Windows' bar off), on a Mac as an empty strip
 *  under Apple's own three (titleBarStyle in tauri.conf.json). The website has the browser's. */
export const ownBar = () => isTauri();

/** Windows moves the window itself (src-tauri/src/window.rs says why not Tauri's way); on a Mac Tauri's attribute on the bar does it. */
const drag = () => { invoke("main_drag").catch(() => {}); };
const act = (f: "minimize" | "toggleMaximize" | "close") => () => { getCurrentWindow()[f]().catch((e) => console.error("the window didn't answer", e)); };

/** Drag it to move the window, double-click it to fill the screen, right-click it for Windows' own menu; the page's sky runs behind it, and the cloud pointer works on it.
 *  shortcut: resting on the middle button doesn't open Windows' layout picker (Windows + Z does), answer WM_NCHITTEST if people miss it. */
export function WinBar() {
  const [full, setFull] = useState(false), bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = getCurrentWindow(), read = () => { w.isMaximized().then(setFull, () => {}); };
    read();
    addEventListener("resize", read);
    return () => removeEventListener("resize", read);
  }, []);
  // a modal <dialog> switches off everything outside it, this bar too: a press on the bar's strip lands on the dialog's backdrop, and is passed on
  useEffect(() => {
    const pass = (e: MouseEvent) => {
      const b = bar.current, d = e.target;
      if (!b || e.button || e.clientY >= b.offsetHeight || !(d instanceof HTMLDialogElement)) return;
      const r = d.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientX >= r.left && e.clientX < r.right) return; // the dialog itself reaches up here
      e.stopPropagation(); // or the press would close the dialog as well
      const hit = [...b.querySelectorAll("button")].find((x) => { const q = x.getBoundingClientRect(); return e.clientX >= q.left && e.clientX < q.right; });
      if (e.type === "click") hit?.click();
      else if (!hit) { if (e.detail === 2) act("toggleMaximize")(); else drag(); }
    };
    addEventListener("mousedown", pass, true);
    addEventListener("click", pass, true);
    return () => { removeEventListener("mousedown", pass, true); removeEventListener("click", pass, true); };
  }, []);
  const press = (e: Press) => { // only the bar itself: its buttons have presses of their own
    if (e.button || e.target !== e.currentTarget) return;
    e.preventDefault(); // no text cursor
    if (e.detail === 2) act("toggleMaximize")(); else drag();
  };
  const menu = (e: Press) => { e.preventDefault(); if (e.target === e.currentTarget) invoke("main_menu").catch(() => {}); };
  const Size = full ? Copy : Square;
  return createPortal( // outside #root, which the app's dialogs switch off while they're open
    <div ref={bar} role="group" aria-label="Window" className="win-bar" {...(isMac() ? { "data-tauri-drag-region": true } : { onMouseDown: press, onContextMenu: menu })}>
      {!isMac() && <>
      <button type="button" aria-label="Minimize" onClick={act("minimize")}><span><Minus size={16} aria-hidden /></span></button>
      <button type="button" aria-label={full ? "Restore" : "Maximize"} onClick={act("toggleMaximize")}><span><Size size={13} aria-hidden className={full ? "-scale-x-100" : ""} /></span></button>
      <button type="button" aria-label="Close" data-close onClick={act("close")}><span><X size={16} aria-hidden /></span></button>
      </>}
    </div>,
    document.body,
  );
}
