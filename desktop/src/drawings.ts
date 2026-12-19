/*
 * The text of the wallpapers Qloudy drew, by the sha256 of the picture each became, so "a bigger moon" changes the drawing instead of
 * paying Claude to draw it all again. Only drawings made here are in it, the last few, and it goes out only with a Premium message.
 */
const KEY = "qloudui.drawings", MOST = 30, LONGEST = 16_000;
/** Without the addresses an SVG file starts with: they say nothing here, and cost words each time the drawing is sent. xlink:href needs its address, plain href doesn't. */
export const bare = (svg: string) => svg.replace(/\sxmlns(:\w+)?=("[^"]*"|'[^']*')/g, "").replace(/\sxlink:href=/g, " href=");
/** In front of the words a picture was ordered with (paint_wallpaper), kept in the same place as the drawings. */
export const ORDERED = "ordered: ";
/** A picture from the server, when it is one. */
export function photoOf(x: unknown): { media_type: string; data: string } | null {
  const p = x as { media_type?: unknown; data?: unknown } | null | undefined;
  return p && typeof p.media_type === "string" && /^image\/(jpeg|png|webp)$/.test(p.media_type) && typeof p.data === "string" && /^[A-Za-z0-9+/]+={0,2}$/.test(p.data) ? { media_type: p.media_type, data: p.data } : null;
}
const read = (): [sha: string, svg: string][] => {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x): x is [string, string] => Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string").slice(0, MOST) : []; } catch { return []; }
};
export const drawingOf = (sha?: string) => read().find(([s]) => s === sha)?.[1] ?? "";
export function keepDrawing(sha: string, svg: string) {
  if (svg.length > LONGEST) return; // too long to send along: the next change draws a new one
  try { localStorage.setItem(KEY, JSON.stringify([[sha, svg], ...read().filter(([s]) => s !== sha)].slice(0, MOST))); } catch { /* storage full: this one can't be retouched */ }
}
/** The drawing with the changes made, or null when none of them could be. A piece that isn't there exactly once is left alone: guessing which one would spoil the picture. */
export function retouch(svg: string, changes: unknown): string | null {
  let out = svg, done = 0;
  for (const c of Array.isArray(changes) ? changes.slice(0, 12) : []) {
    const find: unknown = c?.find, put: unknown = c?.put;
    if (typeof find !== "string" || typeof put !== "string" || !find || find === put) continue;
    const at = out.indexOf(find);
    if (at < 0 || out.indexOf(find, at + 1) >= 0) continue;
    out = out.slice(0, at) + put + out.slice(at + find.length); done++;
  }
  return done ? out : null;
}
