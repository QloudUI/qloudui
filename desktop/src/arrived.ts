/*
 * What came to the Marketplace since you last looked. New things come from our site, not with an update of the app, so this is how
 * they get noticed. Only their ids are kept, on this computer. A first visit has nothing to compare with, so nothing is "new" then.
 */
const KEY = "market-seen";
let before: Set<string> | null | undefined; // as it was when the app opened, so the row stays until the next time
const read = () => { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null"); return Array.isArray(v) ? new Set(v.filter((x) => typeof x === "string")) : null; } catch { return null; } };

export function arrived(ids: string[]): Set<string> {
  if (before === undefined) before = read();
  return new Set(before ? ids.filter((id) => !before!.has(id)) : []);
}
export function looked(ids: string[]) {
  if (!ids.length) return; // still loading: not a look
  if (before === undefined) before = read();
  // added to what was seen, never in its place: offline, the list is the shorter one the app was built with
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...(read() ?? []), ...ids])])); } catch { /* blocked: no row next time */ }
}
/** For tests: the app is opened again. */
export const reopen = () => { before = undefined; };
