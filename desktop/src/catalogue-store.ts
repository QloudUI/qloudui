import { create } from "zustand";
import { Entry, ItemFile, type Item } from "./schema/catalogue";

/*
 * What is installed from the Catalogue, kept on this computer so it works offline (docs/catalogue-plan.md, sections 2 and 4).
 * `docks` is the order docks were installed in: the last one is on the desktop, and removing it puts the one before it back, or the
 * theme's own dock when none is left. Nothing here touches the theme, so a theme looks as it always did. Whatever is read back from
 * storage is checked again, so a damaged or edited entry is dropped, never drawn. Kept apart from the client (catalogue.ts) so the
 * dock's own window can read it without loading the server code.
 */
export const KEY = "qloudui.catalogue";
export type Stored = { entry: Entry; item: Item };
type State = { items: Record<string, Stored>; docks: string[] };

function read(): State {
  const out: State = { items: {}, docks: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as { items?: Record<string, { entry?: unknown; item?: unknown }>; docks?: unknown } | null;
    for (const [id, s] of Object.entries(raw?.items && typeof raw.items === "object" ? raw.items : {})) {
      const entry = Entry.safeParse(s?.entry), item = ItemFile.safeParse(s?.item);
      if (entry.success && item.success && entry.data.id === id && item.data.kind === entry.data.kind) out.items[id] = { entry: entry.data, item: item.data };
    }
    if (Array.isArray(raw?.docks)) out.docks = raw.docks.filter((d, i, a): d is string => typeof d === "string" && out.items[d]?.entry.kind === "dock" && a.indexOf(d) === i);
  } catch { /* nothing kept, or unreadable: start empty */ }
  return out;
}

export const useCatalogue = create<State>(() => read());
useCatalogue.subscribe((s) => { try { localStorage.setItem(KEY, JSON.stringify({ items: s.items, docks: s.docks })); } catch { /* storage full: it works until the app closes */ } });
// the dock's own window is another page: when this one installs or removes, that one hears it
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) useCatalogue.setState(read(), true); });

/** The look on the desktop now, or null: the theme's own dock. */
export const activeDock = (s: State): Stored | null => s.items[s.docks[s.docks.length - 1]] ?? null;
export const useActiveDock = () => useCatalogue((s) => activeDock(s)?.item ?? null);

/** Put an item in place. Only the dock changes; the dock before it is remembered. */
export function keep(entry: Entry, item: Item) {
  useCatalogue.setState((s) => ({ items: { ...s.items, [entry.id]: { entry, item } }, docks: [...s.docks.filter((d) => d !== entry.id), entry.id] }));
}
/** Take an item away. If it was on the desktop, the dock installed before it comes back. */
export function drop(id: string) {
  useCatalogue.setState((s) => { const items = { ...s.items }; delete items[id]; return { items, docks: s.docks.filter((d) => d !== id) }; });
}
