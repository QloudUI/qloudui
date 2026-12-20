import { useMemo } from "react";
import { create } from "zustand";
import { Entry, ItemFile, PART_KINDS, THEME_PARTS, type Item, type PartItem, type PartKind, type PluginItem } from "./schema/catalogue";

/*
 * What you downloaded from the Marketplace, kept on this computer so it works offline (docs/catalogue-plan.md, sections 2 and 4).
 * `items` is everything you have; `on` is what's on the desktop, so you can own many and switch. `on[kind]` is the order items of that kind were installed in. Dock, taskbar, island, start and launcher show the last one, and
 * removing it puts the one before it back, or the theme's own part when none is left. Widgets and plugins add up: all of them are on.
 * A theme item is put in the stack of every part it has a look for, in one setState, so installing it and removing it are each one
 * step. Nothing here touches the theme file, so a theme looks as it always did. Whatever is read back from storage is checked again,
 * so a damaged or edited entry is dropped, never drawn. Kept apart from the client (catalogue.ts) so the parts' own windows can read
 * it without loading the server code.
 */
export const KEY = "qloudui.catalogue";
/** by: who made it, when it came from the community. Left out, it's QloudUI's own. */
export type Maker = { id: string; name: string };
export type Stored = { entry: Entry; item: Item; by?: Maker };
type Stacks = Partial<Record<string, string[]>>;
export type State = { items: Record<string, Stored>; on: Stacks };

/** The stacks an item goes into: its own kind, or for a theme every part it has a look for. */
export const stacksOf = (item: Item): string[] => (item.kind === "theme" ? THEME_PARTS.filter((p) => item.parts[p]) : item.kind === "wallpaper" ? [] : [item.kind]);
/** Widgets and plugins are all on at once; every other kind shows only its last. */
export const ADDS = (kind: string) => kind === "widget" || kind === "plugin";

export function read(text = localStorage.getItem(KEY)): State {
  const out: State = { items: {}, on: {} };
  try {
    const raw = JSON.parse(text ?? "null") as { items?: Record<string, { entry?: unknown; item?: unknown; by?: Partial<Maker> }>; on?: Record<string, unknown>; docks?: unknown } | null;
    for (const [id, s] of Object.entries(raw?.items && typeof raw.items === "object" ? raw.items : {})) {
      const entry = Entry.safeParse(s?.entry), item = ItemFile.safeParse(s?.item);
      if (entry.success && item.success && entry.data.id === id && item.data.kind === entry.data.kind) out.items[id] = { entry: entry.data, item: item.data, ...(typeof s.by?.id === "string" && typeof s.by.name === "string" && { by: { id: s.by.id, name: s.by.name } }) };
    }
    const saved: Record<string, unknown> = { ...(raw?.on && typeof raw.on === "object" ? raw.on : {}) };
    if (saved.dock === undefined && Array.isArray(raw?.docks)) saved.dock = raw.docks; // the first version kept only docks
    for (const [kind, ids] of Object.entries(saved)) {
      if (!Array.isArray(ids)) continue;
      const list = ids.filter((d, i, a): d is string => typeof d === "string" && a.indexOf(d) === i && !!out.items[d] && stacksOf(out.items[d].item).includes(kind));
      if (list.length) out.on[kind] = list;
    }
  } catch { /* nothing kept, or unreadable: start empty */ }
  return out;
}

export const useCatalogue = create<State>(() => read());
useCatalogue.subscribe((s) => { try { localStorage.setItem(KEY, JSON.stringify({ items: s.items, on: s.on })); } catch { /* storage full: it works until the app closes */ } });
/** How the id of an item that isn't the Catalogue's own starts: the shelves list those from what you have, so they can be taken off there. */
export const MADE = "made-";
/** An item from a design file, ready to add to yours: where you have another one under the same id, it gets an id of its own. */
export function fitIn(x: Stored, items: State["items"]): Stored {
  const same = (id: string) => !items[id] || JSON.stringify(items[id].item) === JSON.stringify(x.item);
  if (same(x.entry.id)) return x;
  let n = 2; const id = () => `${MADE}${x.entry.id.replace(/^made-/, "").slice(0, 31).replace(/-+$/, "")}-${n}`; // an id is 40 letters at most
  while (!same(id())) n++;
  return { item: x.item, entry: { ...x.entry, id: id(), preview: null, file: `${x.entry.kind}/${id()}/${x.entry.version}/item.json` } };
}
/** Adds the looks and widgets a design file brings (setup.ts), on top of yours. Plugins and wallpaper packs are left to setup.ts. */
export function addCatalogue(got: State) {
  const s = useCatalogue.getState(), items = { ...s.items }, on: Stacks = { ...s.on }, ids: Record<string, string> = {};
  for (const [id, x] of Object.entries(got.items)) {
    if (x.item.kind === "plugin" || x.item.kind === "wallpaper" || x.item.kind === "cursor") continue; // a pointer is put on by hand
    const y = fitIn(x, items);
    ids[id] = y.entry.id; items[y.entry.id] ??= y;
  }
  for (const [kind, list] of Object.entries(got.on)) { if (kind === "cursor") continue; const mine = list!.flatMap((id) => ids[id] ?? []); if (mine.length) on[kind] = [...(on[kind] ?? []).filter((id) => !mine.includes(id)), ...mine]; }
  useCatalogue.setState({ items, on });
}
// a part's own window is another page: when this one installs or removes, that one hears it
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) useCatalogue.setState(read(), true); });

/** What `kind` looks like as a part item: the item itself, or the theme's look for it. Cached so the same object comes back each time. */
const pieces = new WeakMap<object, Partial<Record<PartKind, PartItem>>>();
function pieceOf(item: Item, kind: PartKind): PartItem | null {
  if (item.kind === "plugin" || item.kind === "wallpaper" || item.kind === "cursor") return null;
  if (item.kind !== "theme") return item.kind === kind ? item : null;
  const look = (item.parts as Partial<Record<PartKind, PartItem["look"]>>)[kind];
  if (!look) return null;
  const mine = pieces.get(item) ?? {}; pieces.set(item, mine);
  return (mine[kind] ??= { format: 1, kind, name: item.name, look, palette: item.palette });
}

/** The id on the desktop for a kind that shows one at a time, or undefined: the theme's own part. */
export const topId = (s: State, kind: string) => s.on[kind]?.[s.on[kind]!.length - 1];
/** The look on the desktop now for a part, or null: the theme's own. A widget is not here: they add up (see `widgetsOn`). */
export function activeLook(s: State, kind: PartKind): PartItem | null {
  const id = topId(s, kind), got = id ? s.items[id] : undefined;
  return got ? pieceOf(got.item, kind) : null;
}
export const useActiveLook = (kind: PartKind) => useCatalogue((s) => activeLook(s, kind));
/** Kept for the dock's own window and its tests. */
export const activeDock = (s: State) => (topId(s, "dock") ? s.items[topId(s, "dock")!] ?? null : null);
export const useActiveDock = () => useActiveLook("dock");

/** The edge a taskbar look asks to stand on (a theme's taskbar part, or a taskbar item): "left", or undefined for the theme's own top or bottom. */
export const placeOf = (item: Item | null | undefined): "left" | undefined => (item?.kind === "theme" ? item.parts.taskbar?.box.place : item?.kind === "taskbar" ? item.look.box.place : undefined);
/** The same for what is on the desktop now, read without a component (the real bar and Start windows ask this). */
export const barPlaceNow = () => placeOf(activeLook(useCatalogue.getState(), "taskbar"));

/** The ids of what is on for a kind that adds up. Equal while nothing changes, so a selector on it doesn't redraw. */
export const idsOn = (kind: "widget" | "plugin") => (s: State) => s.on[kind];
export const useWidgets = () => { const ids = useCatalogue(idsOn("widget")), items = useCatalogue((s) => s.items); return useMemoList(ids, items, "widget") as PartItem[]; };
export const usePlugins = () => { const ids = useCatalogue(idsOn("plugin")), items = useCatalogue((s) => s.items); return useMemoList(ids, items, "plugin") as PluginItem[]; };
function useMemoList(ids: string[] | undefined, items: State["items"], kind: "widget" | "plugin"): Item[] {
  return useMemo(() => (ids ?? []).map((id) => items[id]?.item).filter((x): x is Item => !!x && x.kind === kind), [ids, items, kind]);
}
/** The same, read without a component. */
export const pluginsOn = (s: State): PluginItem[] => (s.on.plugin ?? []).map((id) => s.items[id]?.item).filter((x): x is PluginItem => x?.kind === "plugin");

/** Put an item in place. Only the parts it is for change; what was there is remembered for Remove. A theme is one step. */
export function keep(entry: Entry, item: Item) {
  useCatalogue.setState((s) => {
    const on = { ...s.on };
    for (const k of stacksOf(item)) on[k] = [...(k === "cursor" ? [] : on[k] ?? []).filter((d) => d !== entry.id), entry.id]; // Windows has one pointer, and Stop using goes back to the one from before any pack
    return { items: { ...s.items, [entry.id]: { ...s.items[entry.id], entry, item } }, on };
  });
}
/** Save an item on this computer without putting it on. You can have as many as you like; what's on is `on`. */
export const own = (entry: Entry, item: Item, by?: Maker) => useCatalogue.setState((s) => ({ items: { ...s.items, [entry.id]: { ...s.items[entry.id], entry, item, ...(by && { by }) } } }));
/** On the desktop now: the last one of a part, and every widget and plugin that's switched on. A wallpaper pack is on while its pictures are yours (useWallPacks). */
export const isOn = (s: State, e: Pick<Entry, "id" | "kind">) => (ADDS(e.kind) ? !!s.on[e.kind]?.includes(e.id) : Object.values(s.on).some((ids) => ids?.[ids.length - 1] === e.id));
const without = (on: Stacks, id: string): Stacks => Object.fromEntries(Object.entries(on).map(([k, ids]) => [k, (ids ?? []).filter((d) => d !== id)]).filter(([, ids]) => ids.length));
/** Take an item off the desktop and keep it. Whatever it replaced comes back, in every part it was for. */
export const rest = (id: string) => useCatalogue.setState((s) => ({ on: without(s.on, id) }));
/** The same, and off this computer too. */
export const drop = (id: string) => useCatalogue.setState((s) => { const items = { ...s.items }; delete items[id]; return { items, on: without(s.on, id) }; });
/** The installed items after taking what changed from one state to another, for Undo and Redo: only what differs between the two moves,
 *  each back to its own place in the order (the last look is the one on show), and anything installed since stays. */
export function swap(from: State, to: State) {
  useCatalogue.setState((now) => {
    const moved = new Set([...Object.keys(from.items), ...Object.keys(to.items)].filter((id) => from.items[id] !== to.items[id])), items = { ...now.items }, on: Stacks = {};
    for (const id of moved) if (to.items[id]) items[id] = to.items[id]; else delete items[id];
    for (const k of new Set([...Object.keys(now.on), ...Object.keys(to.on)])) {
      const list = (now.on[k] ?? []).filter((id) => !moved.has(id)), then = to.on[k] ?? [];
      then.forEach((id, n) => { if (moved.has(id)) list.splice(list.indexOf(then.slice(0, n).reverse().find((x) => list.includes(x)) ?? "") + 1, 0, id); }); // after the one it followed, or first
      if (list.length) on[k] = list;
    }
    return { items, on };
  }, true);
}
export { PART_KINDS };
