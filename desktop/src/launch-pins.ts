import "./zod-setup"; // first, so zod is set up before this file makes its schemas
import { z } from "zod";
import { create } from "zustand";

/*
 * The apps the Quick Launch widget opens: their names, as this computer's own app list (find_apps) gives them, kept here only and never
 * written into a theme, so a shared theme names no app on anyone's PC. Opening one goes through openSlot (native-actions.ts), which finds
 * the name in that same list again: nothing stored here is ever a path.
 */
export const MAX_PINS = 8;
const KEY = "qloud-launch-pins";
const Pins = z.array(z.string().min(1).max(120)).max(MAX_PINS);
const read = (): string[] => { try { const v = localStorage.getItem(KEY); return v ? Pins.parse(JSON.parse(v)) : []; } catch { return []; } };

export const useLaunchPins = create<{ pins: string[]; setPins: (pins: string[]) => void }>((set) => ({
  pins: read(),
  setPins: (pins) => {
    const next = [...new Set(pins)].slice(0, MAX_PINS);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* blocked storage: works until the app closes */ }
    set({ pins: next });
  },
}));

// the Widgets page and the desk are different windows: a change in one shows in the other at once
if (typeof window !== "undefined") addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) useLaunchPins.setState({ pins: read() }); });
