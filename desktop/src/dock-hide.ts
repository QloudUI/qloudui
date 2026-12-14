import { useEffect, useState, type RefObject } from "react";
import { invoke } from "@tauri-apps/api/core";
import { DOCK_HIDE_KEY, readDockHide } from "./desk-prefs";

/*
 * When the dock on the real screen (dock-window.tsx) slides out of the way. src-tauri/src/dock.rs looks at the window in front once
 * a second and tells this page when one reaches the dock; while the dock is away only a thin strip at its screen edge takes the
 * pointer, and touching it calls the dock back. Leaving, the dock waits a moment before it goes again.
 */
export type HideMode = "never" | "overlap" | "always";
export const LEAVE_MS = 500;

/** The theme's own "hide until pointed at" always hides; otherwise Settings decides whether an app over the dock does. */
export const hideMode = (autoHide: boolean, onOverlap: boolean): HideMode => (autoHide ? "always" : onOverlap ? "overlap" : "never");
/** Away while nothing touches the dock or its edge, and either the theme hides it for good or a window reaches it. */
export const isAway = (mode: HideMode, covered: boolean, touched: boolean) => !touched && (mode === "always" || (mode === "overlap" && covered));
/** What dock_away tells the Rust side: 0 it never slides away, 1 in view but may, 2 away (only the edge strip takes the pointer). */
export const awayState = (mode: HideMode, away: boolean) => (mode === "never" ? 0 : away ? 2 : 1);

/** Whether the dock is slid away. Idle it does nothing: the Rust side sends an event when something changes. */
export function useDockAway(stage: RefObject<HTMLElement | null>, autoHide: boolean): boolean {
  const [onOverlap, setOnOverlap] = useState(readDockHide), [covered, setCovered] = useState(false), [touched, setTouched] = useState(false);
  useEffect(() => {
    let timer = 0, live = true;
    const touch = () => { clearTimeout(timer); setTouched(true); };
    const leave = () => { clearTimeout(timer); timer = window.setTimeout(() => setTouched(false), LEAVE_MS); };
    const front = (e: Event) => setCovered(!!(e as CustomEvent<boolean>).detail);
    const pref = (e: StorageEvent) => { if (e.key === DOCK_HIDE_KEY) setOnOverlap(readDockHide()); }; // Settings, in the main window
    const s = stage.current;
    s?.addEventListener("pointerenter", touch);
    s?.addEventListener("pointerleave", leave);
    window.addEventListener("dock-edge", touch);
    window.addEventListener("dock-front", front);
    window.addEventListener("storage", pref);
    invoke<boolean>("dock_front").then((v) => { if (live) setCovered(!!v); }, () => {}); // a page loaded after the last change asks once
    return () => {
      live = false; clearTimeout(timer);
      s?.removeEventListener("pointerenter", touch);
      s?.removeEventListener("pointerleave", leave);
      window.removeEventListener("dock-edge", touch);
      window.removeEventListener("dock-front", front);
      window.removeEventListener("storage", pref);
    };
  }, [stage]);
  const mode = hideMode(autoHide, onOverlap), away = isAway(mode, covered, touched);
  useEffect(() => { invoke("dock_away", { state: awayState(mode, away) }).catch(() => {}); }, [mode, away]);
  return away;
}
