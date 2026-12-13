import { useEffect, useState } from "react";
import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { checkTheme, PinnedApp, type DockComponent, type Theme } from "./schema/theme";

/*
 * Your own apps, in the app only: the ones pinned to Windows' taskbar and the ones on the dock you have on screen. Apply puts them
 * on every theme's dock (dock-window.tsx), so the previews draw them there too, with their real icons. On the website this stays
 * empty (a page can't see your apps) and the previews keep their plain slots.
 */
export type Pin = { name: string; path: string };
export const DOCK_KEY = "crackedui.dock";
const dockOf = (t: Theme) => t.components.find((c): c is DockComponent => c.type === "dock");

/** The dock last put on the screen; a saved theme that no longer passes the rules is dropped. */
export function savedDock(): Theme | null {
  try { const r = checkTheme(JSON.parse(localStorage.getItem(DOCK_KEY) ?? "null")); return r.ok && dockOf(r.theme) ? r.theme : null; }
  catch { return null; }
}

/** Apps you added to a dock yourself. They stay yours when you switch themes, until you untick them in Studio's dock settings.
 *  The taskbar's aren't kept: they're read again every time, so one you unpin there leaves at the next Apply. */
export const KEPT_KEY = "crackedui.dock.apps";
const good = (v: unknown): Pin[] => (Array.isArray(v) ? v.filter((p): p is Pin => PinnedApp.safeParse(p).success) : []);
export function keptApps(): Pin[] {
  const raw = localStorage.getItem(KEPT_KEY);
  if (raw !== null) try { return good(JSON.parse(raw)); } catch { return []; }
  const last = savedDock(); return last ? dockOf(last)!.props.pinned : []; // a dock put up before this list was
}

/** Apps you unticked. A theme saved with one still on its dock doesn't bring it back; adding it again does. */
const OFF_KEY = "crackedui.dock.off";
export function offApps(): Pin[] { try { return good(JSON.parse(localStorage.getItem(OFF_KEY) ?? "[]")); } catch { return []; } }
function setOff(off: Pin[]) { localStorage.setItem(OFF_KEY, JSON.stringify(off)); useMyApps.setState({ off }); }

/** bar: the apps pinned to Windows' own taskbar (src-tauri/src/launcher.rs). */
type Mine = { bar: Pin[]; kept: Pin[]; off: Pin[] };
export const useMyApps = create<Mine>(() => ({ bar: [], kept: [], off: [] }));
/** Reads them again, for Apply and for every preview. */
export async function readMyApps() {
  const next = { bar: good(await invoke("taskbar_pins").catch(() => null)), kept: keptApps(), off: offApps() }, { bar, kept, off } = useMyApps.getState();
  if (JSON.stringify({ bar, kept, off }) !== JSON.stringify(next)) useMyApps.setState(next); // the same list again redraws nothing
  return next;
}
const same = (a: Pin, b: Pin) => a.path.toLowerCase() === b.path.toLowerCase() || a.name.toLowerCase() === b.name.toLowerCase();
const join = (...lists: Pin[][]) => lists.flat().reduce<Pin[]>((to, p) => (to.length < 24 && !to.some((x) => same(x, p)) ? [...to, { name: p.name, path: p.path }] : to), []);
export function keepApps(kept: Pin[]) { localStorage.setItem(KEPT_KEY, JSON.stringify(kept)); useMyApps.setState({ kept }); }
/** Apps taken off in Studio don't follow you to the next theme either, nor come back with an older one. */
export function dropApps(off: Pin[]) {
  if (!off.length) return;
  setOff(join(off, offApps())); // shortcut: remembers the last 24, more if anyone unticks that many
  const was = keptApps(), kept = was.filter((p) => !off.some((x) => same(x, p)));
  if (kept.length < was.length) keepApps(kept);
}
/** Apps ticked or added again. */
export function wantApps(on: Pin[]) {
  const was = offApps(), off = was.filter((p) => !on.some((x) => same(x, p)));
  if (off.length < was.length) setOff(off);
}
/** Undo or redo changed the apps of the theme you're editing: each of those is ticked or unticked again, as it was at that step (off). */
export function retick(was: Theme, now: Theme, off: Pin[]) {
  if (was.metadata.id !== now.metadata.id) return;
  const pins = (t: Theme) => dockOf(t)?.props.pinned ?? [], without = (a: Pin[], b: Pin[]) => a.filter((p) => !b.some((x) => same(x, p)));
  const lost = without(pins(was), pins(now)), back = without(pins(now), pins(was));
  dropApps(lost.filter((p) => off.some((x) => same(x, p)))); wantApps(without(back, off));
}
/** A theme's own apps, without those you unticked since. */
export const ownApps = (t: Theme, off: Pin[]) => (dockOf(t)?.props.pinned ?? []).filter((p) => !off.some((x) => same(x, p)));

/** What goes on a theme's dock: its own apps (left out for a theme file someone else made), then yours, then your taskbar's.
 *  kept: yours from here on. */
export function dockApps(t: Theme, ownPins: boolean, mine: Mine): { apps: Pin[]; kept: Pin[] } {
  const kept = join(ownPins ? ownApps(t, mine.off) : [], mine.kept);
  return { apps: join(kept, mine.bar), kept };
}
/** The theme with those apps on its dock. */
export function withApps(t: Theme, apps: Pin[]): Theme {
  return { ...t, components: t.components.map((c) => (c.type === "dock" ? { ...c, props: { ...c.props, pinned: apps } } : c)) };
}

const icons = new Map<string, Promise<string | null>>();
/** An app's icon as a picture the page can show, or null where Windows has none (src-tauri/src/dock.rs). The dock's own window may
 *  only ask by place in the dock (pin_icon); the main window asks by path (app_icon). */
function pinIcon(path: string, place: number | null, size = 64): Promise<string | null> {
  const key = path.toLowerCase();
  return readIcon(key, () => (place === null ? invoke<ArrayBuffer>("app_icon", { path, size }) : invoke<ArrayBuffer>("pin_icon", { i: place, size })));
}
/** Asks Windows for an icon once per key and turns its pixels into a picture; null where there is none. */
export function readIcon(key: string, ask: () => Promise<ArrayBuffer>): Promise<string | null> {
  if (!icons.has(key)) icons.set(key, ask().then((buf) => {
    const v = new DataView(buf), w = v.getUint32(0, true), h = v.getUint32(4, true), c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d");
    if (!g || buf.byteLength !== 8 + w * h * 4) return null;
    g.putImageData(new ImageData(new Uint8ClampedArray(buf, 8), w, h), 0, 0);
    return c.toDataURL();
  }).catch(() => { icons.delete(key); return null; })); // a failed read is tried again next time
  return icons.get(key)!;
}
/** The icons for a list of apps, by path, filled in as Windows hands them over. inDock: asked by the dock's own window. */
export function usePinIcons(paths: string[], inDock = false): Record<string, string> {
  const [got, setGot] = useState<Record<string, string>>({}), key = paths.join("|");
  useEffect(() => {
    let live = true;
    paths.forEach((p, i) => pinIcon(p, inDock ? i : null).then((u) => { if (u && live) setGot((g) => ({ ...g, [p]: u })); }));
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- key is the list
  return got;
}
