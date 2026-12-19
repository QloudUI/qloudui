import { create } from "zustand";
import { checkTheme, type Theme } from "./schema/theme";

/*
 * Saved themes the app can't open any more (a rule changed, a half-written save): they are never thrown away. The raw text is kept here,
 * apart from the library, the draft and the on-screen copies, until the person exports it or removes it (unopened-note.tsx).
 * shortcut: lives in localStorage like the rest, with no limit (dropping the oldest would lose them); when storage is full the library keeps
 * its own whole copy (library.ts BACKUP). Move to a file store with the library.
 */
export type Unopened = { id: string; from: string; at: number; raw: string; name: string };
const KEY = "theme-unopened";

const read = (): Unopened[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => x && typeof x.raw === "string" && typeof x.id === "string") : []; } catch { return []; }
};
export const useUnopened = create<{ items: Unopened[] }>(() => ({ items: read() }));
const write = (items: Unopened[]) => { useUnopened.setState({ items }); try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* full: still listed until the app closes */ } };

/** A name to show for raw text that failed the check: its theme's own name when it has one. */
const nameOf = (raw: string) => { try { const j = JSON.parse(raw); return String(j?.theme?.metadata?.name ?? j?.draft?.metadata?.name ?? j?.theme?.name ?? j?.metadata?.name ?? j?.name ?? "").slice(0, 60); } catch { return ""; } };

/** Keep text that failed the check, once (the same text is not listed twice). from: where it was found, in a few plain words. */
export function setAside(from: string, raw: string | null) {
  if (!raw || raw === "null" || raw === "[]") return;
  const items = read(); // fresh: the overlay windows write here too
  if (items.some((x) => x.raw === raw)) return;
  write([...items, { id: `${Date.now().toString(36)}-${items.length}`, from, at: Date.now(), raw, name: nameOf(raw) }]);
}
export const removeAside = (id: string) => write(useUnopened.getState().items.filter((x) => x.id !== id));

/** A theme saved under `key` that still passes the check, or null. A copy that fails is set aside, never dropped. */
export function readSaved(key: string, from: string): Theme | null {
  const text = localStorage.getItem(key);
  if (!text) return null;
  try { const r = checkTheme(JSON.parse(text)); if (r.ok) return r.theme; } catch { /* unreadable text: set aside below */ }
  setAside(from, text);
  return null;
}
