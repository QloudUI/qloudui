import { create } from "zustand";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { isMac } from "./keys";

/*
 * Pictures for the screens beside the main one: yours, on this PC only. The theme file describes one screen and doesn't carry them.
 * Apply puts the theme's wallpaper on every screen, then each picture picked here on its own (src-tauri/src/screens.rs).
 */
/** A connected screen as Windows names it, its size in pixels, and where it stands seen from the main one. */
export type Other = { id: string; w: number; h: number; side: "left" | "right" | "above" | "below" };
/** The screens beside the main one, left to right. None outside the Windows app. */
export async function otherScreens(): Promise<Other[]> {
  if (!isTauri() || isMac()) return [];
  const all = await invoke<Other[]>("other_screens").catch(() => null);
  return Array.isArray(all) ? all : [];
}
export const screenName = (i: number) => `Screen ${i + 2}`; // the main one is the first

const KEY = "qloudui.screens";
/** Screen id to a picture's sha256; a screen that isn't in it shows the main screen's picture. */
export type Picks = Record<string, string>;
export function parsePicks(raw: string | null): Picks {
  try {
    const v: unknown = JSON.parse(raw ?? "null");
    return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, sha]) => typeof sha === "string" && /^[0-9a-f]{64}$/.test(sha))) : {};
  } catch { return {}; }
}
const saved = () => { try { return parsePicks(localStorage.getItem(KEY)); } catch { return {}; } };
export const useScreenPicks = create<{ picks: Picks; pick: (id: string, sha: string | null) => void }>((set, get) => ({
  picks: saved(),
  pick: (id, sha) => {
    const { [id]: _, ...rest } = get().picks, picks = sha ? { ...rest, [id]: sha } : rest;
    set({ picks });
    try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch { /* blocked storage: the choice still counts until the app closes */ }
  },
}));
