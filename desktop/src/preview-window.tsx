import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { emit, listen } from "@tauri-apps/api/event";

/*
 * The preview over a taskbar icon (src-tauri/src/preview.rs). Windows draws the app's real window into the top of this window
 * (a DWM thumbnail), so the page only draws the frame and the title under it. A click brings that window forward; the pointer
 * going in and out is told to the bar, which keeps the preview up while it's over it.
 */
type Shown = { id: number; title: string };

export function PreviewWindow() {
  const [shown, setShown] = useState<Shown | null>(null);
  useEffect(() => {
    let off: (() => void) | undefined, live = true;
    listen<Shown>("preview", (e) => setShown(e.payload)).then((f) => { if (live) off = f; else f(); }).catch(() => {});
    invoke<Shown | null>("preview_now").then((s) => { if (live && s) setShown(s); }).catch(() => {});
    return () => { live = false; off?.(); };
  }, []);
  const over = (on: boolean) => { emit("preview-over", on).catch(() => {}); };
  const pick = () => {
    if (!shown) return;
    over(false);
    invoke("focus_app", { id: shown.id, raise: true }).catch(() => {}); // only ever forward: the app in front isn't put away
    invoke("hide_preview").catch(() => {});
  };
  return (
    <div role="button" aria-label={shown?.title ?? "Preview"} onClick={pick} onPointerEnter={() => over(true)} onPointerLeave={() => over(false)}
      style={{ position: "fixed", inset: 0, background: "#202124", boxShadow: "inset 0 0 0 1px #ffffff2e", borderRadius: 8, cursor: "default", color: "#fff", font: "12px system-ui, sans-serif" }}>
      <div style={{ position: "absolute", left: 8, right: 8, bottom: 8, height: 24, lineHeight: "24px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", textAlign: "center" }}>{shown?.title}</div>
    </div>
  );
}
