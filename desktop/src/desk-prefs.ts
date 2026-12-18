import { useEffect, useState } from "react";
import { create } from "zustand";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { partAwake } from "./part-awake";

/*
 * How the theme's parts behave on this PC (src-tauri/src/desk.rs), apart from how they look: yours to switch in Settings, never set
 * by a theme file. Starting with Windows isn't kept here: Windows' own start-up list is the only record.
 */
const KEY = "crackedui.desk.aside";
const read = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
/** The parts hide while something is full screen. The Rust side starts with it on, so it hears the choice at start and on every change. */
export const tellAside = () => { if (isTauri()) invoke("set_aside", { on: useAside.getState().on }).catch(() => {}); };
export const useAside = create<{ on: boolean; set: (on: boolean) => void }>((put) => ({
  on: read(),
  set: (on) => {
    put({ on });
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* blocked storage: the choice still applies now */ }
    tellAside();
  },
}));

/** The dock slides away while a window is over it (dock-hide.ts). On until you turn it off; the dock's own window reads it from the same storage. */
export const DOCK_HIDE_KEY = "crackedui.dock.hide";
export const readDockHide = () => { try { return localStorage.getItem(DOCK_HIDE_KEY) !== "off"; } catch { return true; } };
export const useDockHide = create<{ on: boolean; set: (on: boolean) => void }>((put) => ({
  on: readDockHide(),
  set: (on) => {
    put({ on });
    try { localStorage.setItem(DOCK_HIDE_KEY, on ? "on" : "off"); } catch { /* blocked storage: the choice still applies now */ }
  },
}));

export type PcStats = { cpu: number; memory: number; disk: number; down: number; up: number };
/** How busy this PC is, asked every two seconds while the bar shows it and is on the screen (part-awake.ts). */
/** `disk`: also read how full the system drive is (a Catalogue widget shows it); left out, the drives are not looked at. */
export function usePcStats(on: boolean, disk = false): PcStats | null {
  const [v, setV] = useState<PcStats | null>(null);
  useEffect(() => {
    if (!on) { setV(null); return; }
    let live = true;
    const ask = () => partAwake() && invoke<PcStats | null>("pc_stats", { disk }).then((s) => { if (live && s) setV(s); }).catch(() => { if (live) setV(null); }); // an old reading shown as a live one would be a lie
    ask();
    const timer = setInterval(ask, 2000);
    return () => { live = false; clearInterval(timer); };
  }, [on, disk]);
  return v;
}
