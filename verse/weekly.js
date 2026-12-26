// The weekly set on Qloudy Verse: a Premium template, Premium wallpapers and a free cursor pack that belong together. A new set every Monday (UTC).
// The build (scripts/verse.mjs) writes every set into the page, and the browser (verse.js) shows the ones whose day has come, so a Monday needs no new build.
// To add one: a line at the end, dated the Monday after the last. The build stops when something in a set doesn't exist, and says how many weeks are left.
export const SETS = [
  { from: '2026-12-28', name: 'Rain outside', line: 'Three rainy evenings, seen from somewhere dry, and fireflies for your mouse.', template: 'attic-rain', walls: ['rain-bus-stop', 'neon-window'], pack: 'firefly-forest' },
  { from: '2027-01-04', name: 'Ink and embers', line: 'A crane in ink, a red mask, and lanterns under the cherry trees.', template: 'ink-frame', walls: ['oni-mask', 'sakura-bridge'], pack: 'sumi-ink' },
  { from: '2027-01-11', name: 'After sunset', line: 'The hour when the sky goes blue and the windows light up.', template: 'blue-hour', walls: ['rooftop-dusk', 'dusk-train'], pack: 'butterfly' },
  { from: '2027-01-18', name: 'Above the clouds', line: 'A whale over the rooftops, a tower over the fog, and a lot of sky.', template: 'aero-dream', walls: ['sky-whale', 'above-fog'], pack: 'sky-whale' },
  { from: '2027-01-25', name: 'Out after dark', line: 'A pixel town, a wet alley and a mountain road, all past midnight.', template: 'pixel-night', walls: ['ramen-alley', 'midnight-pass'], pack: 'pixel-3d' },
  { from: '2027-02-01', name: 'Far out', line: 'A statue in cobalt blue, and one astronaut a long way from home.', template: 'cobalt-console', walls: ['star-sea'], pack: 'galaxy' },
  { from: '2027-02-08', name: 'Soft pink', line: 'Clay shapes, a pink sea, and a balloon for a pointer.', template: 'pastel-pop', walls: ['tide-girl'], pack: 'balloon' },
  { from: '2027-02-15', name: 'Quiet desk', line: 'Graphite, black glass and nothing in the way.', template: 'desk-grid', walls: ['obsidian-glass'], pack: 'studio-black' },
  { from: '2027-02-22', name: 'The black cat', line: 'There is a black cat in both pictures. See if you can find it.', template: 'garden-day', walls: ['tower-library'], pack: 'cat-paw' },
];
/** Which set is on, which ones are out (newest first), and the day of the next, if there is one. A clock that's behind still gets the first set. */
export function weekly(until, sets = SETS) {
  const out = sets.filter((s, i) => !i || s.from <= until).reverse();
  return { now: out[0], out, next: sets[out.length]?.from ?? '' };
}
/** The day of your last visit, for "new since": seen is what this computer kept, [the visit before, the last day here], and may be anything. */
export function visit(seen, now) {
  const [before, last] = Array.isArray(seen) ? seen.map((d) => (/^\d{4}-\d\d-\d\d$/.test(d) && d <= now ? d : '')) : [];
  return last === now ? [before || '', now] : [last || '', now];
}
