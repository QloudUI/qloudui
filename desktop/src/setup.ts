import { create } from "zustand";
import { addCatalogue, fitIn, KEY as CATALOGUE, keep, pluginsOn, read, useCatalogue, type Stored } from "./catalogue-store";
import { isFirstVisit } from "./first-visit";

/*
 * What you set up on the website that isn't part of the theme: widgets, looks and automations from the Catalogue or Qloudy, and a few
 * switches that change how the desktop looks. Apply to my PC puts it beside the theme in the design file (bundle.ts), so the installed
 * app opens with the same preview. A fixed list, and only text: the app's own apps, app slots and paths aren't on it, so a file can
 * never bring a program, and your to-dos and photos aren't either. Each of these is checked again by the store that reads it.
 * Anyone can make such a file, so its automations wait until you have read what each one does and turned them on (useWaiting).
 */
const KEYS = [CATALOGUE, "taskbar-extras", "tray-apps", "live-wallpaper", "window-layout", "wall-schedule", "crackedui.clicks", "crackedui.match-wall", "crackedui.dock.hide"];
export type Setup = Record<string, string>;

export const setupNow = (): Setup => {
  try { return Object.fromEntries(KEYS.flatMap((k) => { const v = localStorage.getItem(k); return v === null ? [] : [[k, v]]; })); } catch { return {}; }
};
/** The setup in a design file, keeping only what's on the list. null: it can't be read. */
export function readSetup(b: Uint8Array): Setup | null {
  try {
    const raw: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(b));
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    return Object.fromEntries(KEYS.flatMap((k) => { const v = (raw as Setup)[k]; return typeof v === "string" ? [[k, v]] : []; }));
  } catch { return null; }
}

/** An app nothing has been made, picked or installed in yet. Only then may a design from the website open by itself. */
const YOURS = ["theme-library", "applied-themes", "crackedui.template-chosen", "qloudui.tools", "qloudui.deskapps", "qloudui.photos", "qloudui.wallpacks"];
export const untouched = () => { try { return isFirstVisit() && !Object.keys(setupNow()).length && !YOURS.some((k) => localStorage.getItem(k) !== null); } catch { return false; } };

/** The names of the looks and widgets a setup puts on, to say before they're added. What was only downloaded comes along without a word: it changes nothing. */
export const namesIn = (s: Setup) => { const { items, on } = read(s[CATALOGUE] ?? null), used = new Set(Object.values(on).flat()); return Object.values(items).filter((x) => used.has(x.entry.id) && x.item.kind !== "plugin" && x.item.kind !== "cursor").map((x) => x.item.name); };

// the automations that came with a design and aren't on yet, kept so a restart doesn't lose them
const WAITING = "qloudui.waiting";
const waiting = () => { const s = read(localStorage.getItem(WAITING)); return (s.on.plugin ?? []).map((id) => s.items[id]); };
export const useWaiting = create<{ list: Stored[] }>(() => ({ list: (() => { try { return waiting(); } catch { return []; } })() }));
export function wait(list: Stored[]) {
  useWaiting.setState({ list });
  try { if (list.length) localStorage.setItem(WAITING, JSON.stringify({ items: Object.fromEntries(list.map((x) => [x.entry.id, x])), on: { plugin: list.map((x) => x.entry.id) } })); else localStorage.removeItem(WAITING); } catch { /* storage full: they wait until the app closes */ }
}
export const turnOnWaiting = () => { for (const x of useWaiting.getState().list) { const y = fitIn(x, useCatalogue.getState().items); keep(y.entry, y.item); } wait([]); };
export const leaveWaiting = () => wait([]);

/** Bring a setup into this app. In an app nothing was done in yet that's all of it, read at the reload that follows. In one already in
 *  use only the looks and widgets made with the design are added, and your own switches stay as they are. */
export function bringSetup(s: Setup, fresh: boolean) {
  const got = read(s[CATALOGUE] ?? null), left = useWaiting.getState().list, have = [...pluginsOn(useCatalogue.getState()), ...left.map((x) => x.item)].map((p) => JSON.stringify(p));
  addCatalogue(got);
  const more = (got.on.plugin ?? []).map((id) => got.items[id]).filter((x) => !have.includes(JSON.stringify(x.item)));
  wait([...left, ...more.map((x) => fitIn(x, Object.fromEntries(left.map((y) => [y.entry.id, y]))))]); // what an earlier design left undecided still waits
  if (fresh) for (const [k, v] of Object.entries(s)) if (k !== CATALOGUE) try { localStorage.setItem(k, v); } catch { /* storage full: the theme itself is already here */ }
}
