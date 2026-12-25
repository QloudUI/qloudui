// The picture of the day and Random on Qloudy Verse, for the build (scripts/verse.mjs) and the browser (verse.js): the same code, so both pick the same.
export const START = '2026-12-25'; // the first picture of the day
/** A picture's fixed place in the shuffle, out of its id alone (FNV-1a). */
const place = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
export const today = (now = new Date()) => now.toISOString().slice(0, 10); // UTC, so it's the same picture for everyone
export const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const after = (d) => today(new Date(Date.parse(`${d}T12:00:00Z`) + 864e5));
/** Every day's picture from START to `until`, newest first, as [day, id]. walls: [id, day added]. None repeats until all were shown. A picture joins
 *  the day after it was added, so adding one changes neither a day that has passed nor today. */
export function daily(walls, until) {
  const order = [...walls].sort((a, b) => place(a[0]) - place(b[0])), shown = new Set(), days = [], end = until > START ? until : START;
  for (let d = START; d <= end; d = after(d)) {
    const can = order.filter(([, added]) => !added || added < d);
    let pick = can.find(([id]) => !shown.has(id));
    if (!pick) { shown.clear(); pick = can[0]; }
    if (!pick) continue;
    shown.add(pick[0]); days.unshift([d, pick[0]]);
  }
  return days;
}
/** The next random picture: none again until all were seen, and never the one you're on. seen: what this computer kept, which may be anything. */
export function randomOf(ids, seen, here, r = Math.random()) {
  let kept = Array.isArray(seen) ? seen.filter((id) => ids.includes(id)) : [], left = ids.filter((id) => id !== here && !kept.includes(id));
  if (!left.length) { kept = []; left = ids.filter((id) => id !== here); }
  const id = left[Math.floor(r * left.length)];
  return { id, seen: [...kept, id] };
}
