import { create } from "zustand";

/*
 * Small settings the Catalogue's plugins need from the person, kept on this computer and shared with the part windows (they hear a
 * change through the storage event, as they do for installed items): the place for sunrise, the apps in the three app slots, what is
 * switched by hand (Quick toggles, and hotkeys that toggle), and whether a full-screen app has the screen. A recipe from anyone can name
 * a slot, never a program: only the person fills a slot, from the list of apps on their own PC.
 */
export const KEY = "qloudui.tools";
export type Toggles = { hideWidgets?: boolean; keepAwake?: boolean; focus?: boolean; mute?: boolean };
type State = { place?: string; slots: Partial<Record<"1" | "2" | "3", string>>; toggles: Toggles; fullscreen: boolean };
const empty = (): State => ({ slots: {}, toggles: {}, fullscreen: false });

function read(): State {
  const out = empty();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<State> | null;
    if (typeof raw?.place === "string") out.place = raw.place.slice(0, 30);
    for (const k of ["1", "2", "3"] as const) { const v = raw?.slots?.[k]; if (typeof v === "string" && v.length <= 120) out.slots[k] = v; }
    for (const k of ["hideWidgets", "keepAwake", "focus", "mute"] as const) if (typeof raw?.toggles?.[k] === "boolean") out.toggles[k] = raw.toggles[k];
    out.fullscreen = raw?.fullscreen === true;
  } catch { /* nothing kept, or unreadable: start empty */ }
  return out;
}
export const useTools = create<State>(() => read());
useTools.subscribe((s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full: it lasts until the app closes */ } });
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) useTools.setState(read(), true); });

export const setPlace = (place: string | undefined) => useTools.setState({ place });
export const setSlot = (slot: "1" | "2" | "3", app: string | undefined) => useTools.setState((s) => { const slots = { ...s.slots }; if (app) slots[slot] = app; else delete slots[slot]; return { slots }; });
export const setToggle = (k: keyof Toggles, on: boolean | undefined) => useTools.setState((s) => { const toggles = { ...s.toggles }; if (on === undefined) delete toggles[k]; else toggles[k] = on; return { toggles }; });
export const setFullscreen = (fullscreen: boolean) => { if (useTools.getState().fullscreen !== fullscreen) useTools.setState({ fullscreen }); };
export const resetTools = () => useTools.setState(empty(), true);
