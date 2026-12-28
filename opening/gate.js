// The New Year opening (Shimul, 27 Dec 2026): until 1 January 2027, 00:00 where the visitor is, every page of qloudui.com is the countdown.
// "Where" is what their internet address says, so a VPN to New Zealand opens the site early. That's allowed, and meant to be fun.
// Used by netlify/edge-functions/opening.ts on the live site and by scripts/opening-preview.mjs on this computer.
const WALL = Date.UTC(2027, 0, 1), HOUR = 3_600_000;
/** From here on it's 2027 everywhere, and nothing is closed any more. */
export const LAST = WALL + 12 * HOUR;
export const HOME = 'Europe/Rome'; // for the rare visitor whose place isn't known

const clock = (zone) => new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
export const isZone = (zone) => { try { return typeof zone === 'string' && !!zone && !!clock(zone); } catch { return false; } };
/** How far that place's clocks are ahead of UTC at a moment, in ms. */
function ahead(zone, at) {
  const p = Object.fromEntries(clock(zone).formatToParts(at).map((x) => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - at;
}
/** The moment 1 January 2027, 00:00 comes in a time zone, in ms. */
export const opensAt = (zone) => WALL - ahead(zone, WALL - ahead(zone, WALL));

// What installed apps, signing in, the law and search engines need stays open. A file (it has an extension) is never closed, only pages are.
const ALWAYS = /^\/(catalogue|library|privacy|terms|opening|check|google1b427c1f6e8336ab\.html|assets|\.netlify|\.well-known)(\/|$)/;
export const isPage = (path) => !ALWAYS.test(path) && (/\.html$/i.test(path) || !/\.[a-z0-9]+$/i.test(path));

/** Closed or open for this request. Closed comes with the moment it opens. */
export function gate({ path, zone, now }) {
  if (now >= LAST || !isPage(path)) return { open: true };
  const at = opensAt(isZone(zone) ? zone : HOME);
  return now >= at ? { open: true } : { open: false, at, zone: isZone(zone) ? zone : HOME };
}
