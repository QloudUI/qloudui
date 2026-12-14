/*
 * Sunrise and sunset, worked out on this PC from the date and a place's latitude and longitude (the standard sunrise equation, good to a
 * few minutes). Nothing is asked from a server. A place where the sun doesn't rise or set that day gives null.
 */
const rad = Math.PI / 180, deg = 180 / Math.PI, J2000 = 2451545, UNIX_JD = 2440587.5, DAY = 864e5;
const norm = (x: number) => ((x % 360) + 360) % 360;
export type Sun = { rise: Date; set: Date };
export function sunTimes(day: Date, lat: number, lon: number): Sun | null {
  const noon = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12), n = Math.round(noon.getTime() / DAY + UNIX_JD - J2000 + lon / 360);
  const js = n - lon / 360, M = norm(357.5291 + 0.98560028 * js), Mr = M * rad;
  const C = 1.9148 * Math.sin(Mr) + 0.02 * Math.sin(2 * Mr) + 0.0003 * Math.sin(3 * Mr), L = norm(M + C + 180 + 102.9372) * rad;
  const transit = J2000 + js + 0.0053 * Math.sin(Mr) - 0.0069 * Math.sin(2 * L), sinD = Math.sin(L) * Math.sin(23.4397 * rad), cosD = Math.cos(Math.asin(sinD));
  const cosW = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sinD) / (Math.cos(lat * rad) * cosD);
  if (cosW < -1 || cosW > 1) return null;
  const w = Math.acos(cosW) * deg, at = (j: number) => new Date((j - UNIX_JD) * DAY);
  return { rise: at(transit - w / 360), set: at(transit + w / 360) };
}
/** Is the sun up at this moment? Where it can't tell (no place picked, or polar day and night), 07:00 to 19:00 stands in. */
export function sunIsUp(now: Date, place: { lat: number; lon: number } | null): boolean {
  const t = place && sunTimes(now, place.lat, place.lon);
  if (!t) { const h = now.getHours() + now.getMinutes() / 60; return h >= 7 && h < 19; }
  return now >= t.rise && now < t.set;
}
