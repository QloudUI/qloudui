import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Minus, Square, X } from "lucide-react";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { isMac } from "./keys";

/** The Windows app draws its own top bar, so src-tauri/src/lib.rs takes Windows' one off. A Mac and the website keep theirs. */
export const ownBar = () => isTauri() && !isMac();

/** Drag it to move the window, double-click it to fill the screen; the page's sky runs behind it, and the cloud pointer works on it.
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
      else if (!hit) getCurrentWindow().startDragging().catch(() => {});
    };
    addEventListener("mousedown", pass, true);
    addEventListener("click", pass, true);
    return () => { removeEventListener("mousedown", pass, true); removeEventListener("click", pass, true); };
  }, []);
  const act = (f: "minimize" | "toggleMaximize" | "close") => () => { getCurrentWindow()[f]().catch((e) => console.error("the window didn't answer", e)); };
  const Size = full ? Copy : Square;
  return createPortal( // outside #root, which the app's dialogs switch off while they're open
    <div ref={bar} role="group" aria-label="Window" className="win-bar" data-tauri-drag-region>
      <button type="button" aria-label="Minimize" onClick={act("minimize")}><span><Minus size={16} aria-hidden /></span></button>
      <button type="button" aria-label={full ? "Restore" : "Maximize"} onClick={act("toggleMaximize")}><span><Size size={13} aria-hidden className={full ? "-scale-x-100" : ""} /></span></button>
      <button type="button" aria-label="Close" data-close onClick={act("close")}><span><X size={16} aria-hidden /></span></button>
    </div>,
    document.body,
  );
}
