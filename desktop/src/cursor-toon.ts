/*
 * What the anime packs (cursor-anime.ts, cursor-fight.ts and cursor-spirit.ts) share: flat light with hard edges, coloured outlines, ribbons that wave, and a way to make all
 * 17 shapes from a pack's own few. How a fine pack works is in cursor-stuff.ts.
 */
import { dot, fill, four, line, put, stamp, tap, TAU, TIP, type CursorShape, type G, type Go, type Kit, type Part } from "./cursor-kit";
import { at, blur, cover, dice, disc, dye, ease, glove, knuckles, lean, noise, once, peek, pen, trail } from "./cursor-stuff";

export const bead = (x: number, y: number, r: number) => fill(dot(x, y, Math.max(0.05, r)));
export const still = (parts: Part[]) => () => parts;
export const sway = (deg: number, grow = 1): Go => [0, 0, deg, TIP[0], TIP[1], grow];
/** Parts drawn round 0 0, put somewhere. */
export const set = (parts: Part[], x: number, y: number, size = 1, deg = 0): Part[] => put(parts, [x, y, deg, 0, 0, size]);

/* ---------- flat light ---------- */
export type RGB = number[];
export const rgb = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** The three flat colours of a thing: in the shade, its own, and where light hits. */
export const tones = (...c: [shade: string, own: string, light: string]): RGB[] => c.map(rgb);
/** How much the surface faces the lamp at pixel i: below 0 it looks away. */
export const lamp = (h: Float32Array, n: number, i: number) => { const [x, y] = lean(h, n, i); return -0.55 * x - 0.83 * y; };
/** Paints pixel p in one of three flat colours, with a hard edge between them. */
export function cel(o: Uint8ClampedArray, p: number, l: number, T: RGB[], low = -0.08, high = 0.13) {
  const s = ease(low - 0.03, low + 0.03, l), b = ease(high - 0.03, high + 0.03, l);
  for (let c = 0; c < 3; c++) { const v = T[0][c] + (T[1][c] - T[0][c]) * s; o[p + c] = v + (T[2][c] - v) * b; }
  o[p + 3] = 255;
}
/** Lays a colour over pixel p. */
export const tint = (o: Uint8ClampedArray, p: number, c: RGB, k: number) => { for (let i = 0; i < 3; i++) o[p + i] += (c[i] - o[p + i]) * k; };
/** A bar of light that crosses once a loop: `v` is how far along a pixel is, `w` how wide the bar. 0 or 1, with a hard edge. */
export const gleam = (v: number, t: number, w: number) => { const q = Math.abs(((v - t + 3) % 1) - 0.5); return 1 - ease(w, w + 0.02, q); };
/** Wider edges behind a picture, the inner one first. */
export function edges(pic: HTMLCanvasElement, parts: Part[], n: number, round: number, ...list: [colour: string, wide: number][]): HTMLCanvasElement {
  const g = pen(n); g.drawImage(pic, 0, 0, 32, 32); g.globalCompositeOperation = "destination-over";
  for (const [c, w] of list) { g.fillStyle = g.strokeStyle = c; stamp(g, parts, round, w); }
  return g.canvas;
}

/** Flames in three flat colours that climb off a shape: `long` how high, `side` how far they lean over, `speed` whole runs per loop, `bite` how ragged. */
export function burning(parts: Part[], n: number, t: number, long: number, colours: RGB[], { wide = 0.7, side = 0.8, speed = 3, bite = 0.4 } = {}) {
  const a = trail(once(`flames ${wide}`, n, parts, () => blur(cover(parts, n, 1, wide), n, 0.35)), n, -1, 0, long);
  return dye(n, (x, y, _i, o, p) => { // the trail, bent sideways and bitten into by waves that run up
    const near = peek(a, n, x, y); if (near <= 0.02) return; const room = ease(0, 4.5, y) * ease(0.2, 1.6, Math.min(x, 32 - x)), v = -1.1 * (1 - room) + peek(a, n, x + side * Math.sin(TAU * (y * 0.08 + speed * t + 0.07 * x)) * (1 - 0.6 * near), y) - 0.95 * (1 - Math.abs(Math.sin(x * 0.52 + 0.7 * Math.sin(TAU * t + y * 0.22) + 0.4))) ** 1.4 * ease(0, 0.75, 1 - near) - (0.1 + bite * noise(x * 0.62, y * 0.28 + 3 * speed * t, 32, 3 * speed)) * ease(0, 0.6, 1 - near); if (v <= 0.02) return;
    const c = colours[v > 0.8 ? 2 : v > 0.42 ? 1 : 0]; for (let i = 0; i < 3; i++) o[p + i] = c[i]; o[p + 3] = 240 * ease(0.03, 0.09, v);
  });
}

/* ---------- things that are drawn ---------- */
/** From 0 to 1 between a and b, then back to 0 between c and d. */
export const hold = (t: number, a: number, b: number, c: number, d: number) => ease(a, b, t) * (1 - ease(c, d, t));
/** Smoke in flat colours: a few round puffs, the shade below. */
export const puff = (g: G, x: number, y: number, r: number, seed: number, k = 1, c: [string, string, string] = ["#ffffff", "#cfd3e6", "#4b4a6a"]) => { if (r < 0.2) return; g.globalAlpha = k; for (const [w, col, dy, s] of [[0.45, c[2], 0, 1], [0, c[1], 0, 1], [0, c[0], -0.22, 0.8]] as const) for (let i = 0; i < 5; i++) { const a = TAU * (i / 5 + dice(seed + i)), q = r * (0.55 + 0.35 * dice(seed + i + 9)); disc(g, x + r * 0.6 * Math.cos(a), y + r * 0.45 * Math.sin(a) + dy * r, q * s + w, col); } g.globalAlpha = 1; };
/** A shape with a line round it. */
export const inked = (g: G, d: string | Path2D, colour: string | CanvasGradient, edge: string, w: number) => { const p = typeof d === "string" ? new Path2D(d) : d; g.lineJoin = g.lineCap = "round"; g.strokeStyle = edge; g.lineWidth = w * 2; g.stroke(p); g.fillStyle = colour; g.fill(p); };
/** Light around whatever is drawn. */
export const lit = (g: G, colour: string, wide: number, draw: () => void) => { g.save(); g.shadowColor = colour; g.shadowBlur = (wide * g.canvas.width) / 32; draw(); g.restore(); };
/** On the arrow, and on the small arrow that Help and Working carry. */
export const onArrow = (g: G, shape: CursorShape, draw: () => void) => {
  if (shape === "arrow") draw(); else if (shape === "help" || shape === "working") { g.save(); g.translate(...TIP); g.scale(0.74, 0.74); g.translate(-TIP[0], -TIP[1]); draw(); g.restore(); }
};
/** A ribbon in the wind: from x y, `long` along `deg` (0 is down), `w` wide where it starts and `end` at its tip. */
export function ribbon(g: G, x: number, y: number, deg: number, long: number, w: number, end: number, t: number, swing: number, colour: string | CanvasGradient, edge: string, ink = 0.45, waves = 0.8) {
  at(g, x, y, deg, 1, 1, () => {
    const a: [number, number][] = [], b: [number, number][] = [];
    for (let i = 0; i <= 18; i++) { const k = i / 18, X = swing * k * Math.sin(TAU * (t - k * waves)), half = (w + (end - w) * k) / 2; a.push([X - half, long * k]); b.unshift([X + half, long * k]); }
    const p = new Path2D(); [...a, ...b].forEach(([u, v], i) => (i ? p.lineTo(u, v) : p.moveTo(u, v))); p.closePath(); inked(g, p, colour, edge, ink);
  });
}
/** A streak that flies round an oval, thin at its tail. Draw it with way -1 before what's in the middle and with way 1 after, and it goes round it. */
export function orbit(g: G, x: number, y: number, rx: number, ry: number, tilt: number, head: number, long: number, w: number, colour: (k: number) => string, way: -1 | 0 | 1) {
  at(g, x, y, tilt, 1, 1, () => {
    g.lineCap = "round"; const N = 44;
    for (let i = N; i > 0; i--) { const a = head - (long * i) / N, b = head - (long * (i - 1)) / N, m = Math.sin((a + b) / 2); if (way && m * way < 0) continue; const k = 1 - i / N; g.strokeStyle = colour(k); g.lineWidth = w * (0.12 + 0.88 * k) * (1 + 0.22 * m); g.beginPath(); g.moveTo(rx * Math.cos(a), ry * Math.sin(a)); g.lineTo(rx * Math.cos(b), ry * Math.sin(b)); g.stroke(); }
  });
}
/** The sweep a blade leaves: part of a circle, thick in its middle. `from` and `to` are angles. */
export function sweep(g: G, x: number, y: number, R: number, from: number, to: number, w: number, colour: string | CanvasGradient) {
  const p = new Path2D(), N = 26; for (let i = 0; i <= N; i++) { const a = from + ((to - from) * i) / N; p.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)); }
  for (let i = N; i >= 0; i--) { const u = i / N, a = from + (to - from) * u, q = R - w * Math.sin(Math.PI * u) ** 0.8; p.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } p.closePath(); g.fillStyle = colour; g.fill(p);
}
/** The outer line of a shape, walked at an even pace: place and direction at any part of the way round, 0 to 1. */
export const track = (parts: Part[], round: number, out: number) => once(`track ${round} ${out}`, 96, parts, () => {
  const n = 96, a = cover(parts, n, round, out), on = (x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n && a[y * n + x] > 0.5, s = a.findIndex((v) => v > 0.5), pts: [number, number][] = [];
  let x = s % n, y = (s / n) | 0, dx = 1, dy = 0; const [X, Y] = [x, y];
  do { // along the seam between in and out, with the shape on the right
    pts.push([(x * 32) / n, (y * 32) / n]); x += dx; y += dy;
    const ax = x + (dx - 1) / 2, ay = y + (dy - 1) / 2, left = on(Math.round(ax + dy / 2), Math.round(ay - dx / 2)), right = on(Math.round(ax - dy / 2), Math.round(ay + dx / 2));
    if (left) [dx, dy] = [dy, -dx]; else if (!right) [dx, dy] = [-dy, dx];
  } while ((x !== X || y !== Y) && pts.length < 4000);
  const N = pts.length, soft = pts.map((_, i) => { let u = 0, v = 0; for (let k = -5; k <= 5; k++) { const q = pts[(i + k + N) % N]; u += q[0]; v += q[1]; } return [u / 11, v / 11]; });
  const far = [0]; for (let i = 0; i < N; i++) { const p = soft[i], q = soft[(i + 1) % N]; far.push(far[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const long = far[N], spot = (d: number) => { const w = ((d % long) + long) % long; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= w) lo = m; else hi = m; } const p = soft[lo], q = soft[(lo + 1) % N], k = (w - far[lo]) / (far[lo + 1] - far[lo] || 1); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  return { long, at: (d: number): [x: number, y: number, deg: number] => { const p = spot(d), b = spot(d - 0.5), f = spot(d + 0.5); return [p[0], p[1], (Math.atan2(f[1] - b[1], f[0] - b[0]) * 180) / Math.PI]; } };
});

/* ---------- 17 shapes from a pack's own few ---------- */
export type Own = {
  arrow: Kit["arrow"]; small?: Kit["small"]; /** the hand: how thick a finger, where it ends, where the fist starts, how wide the cuff */ hand: [w: number, top: number, fist: number, cuff: number];
  /** an arrow's head, its tip at 0 0 and looking up */ head: Part[]; stem: number; /** the top end of the text bar */ cap: Part[]; /** a small thing of its own, about 4 across */ bit: Part[];
  no: Part[]; pen?: Part[]; mark?: string; /** how the resize arrows move */ bob?: (t: number) => number; hands?: Kit["hand"];
};
export function kit(o: Own): Kit {
  const [w, top, fist, cuff] = o.hand, bob = o.bob ?? ((t) => 0.7 * Math.sin(TAU * t)), press = (t: number): Go => [0, 0.6 * tap(t)];
  return {
    arrow: o.arrow, small: o.small, finger: [13, top], hand: o.hands ?? ((t) => ({ parts: put(glove(w, top, fist, cuff), press(t)), ink: put(knuckles(w, fist, 0.65), press(t)) })),
    half: (t) => put([...set(o.head, 16, 3.9), line("M16 9.6 V16", o.stem)], [0, bob(t)]), mid: still(set(o.bit, 16, 16, 1.05)),
    arm: (t) => put([...set(o.head, 16, 3.9, 0.68), line("M16 8.4 V15", o.stem * 0.86)], [0, 0.8 * bob(t)]), hub: still(set(o.bit, 16, 16, 1.2)),
    text: (t) => [line("M16 8 V24", o.stem * 0.8), ...set(o.cap, 16, 6.6 - 0.3 * bob(t)), ...set(o.cap, 16, 25.4 + 0.3 * bob(t), 1, 180)],
    aim: [...four([...set(o.bit, 16, 6.4, 0.62), line("M16 9.2 V11.8", 1.2)]), bead(16, 16, 0.9)], no: () => ({ parts: o.no }),
    pen: { parts: o.pen ?? [fill("M5 27 L7.2 20.6 L11.4 24.8 Z"), line("M9.6 22.4 L23 9", o.stem * 1.1), ...set(o.bit, 24.4, 7.6, 0.95, 45)] },
    up: [...set(o.head, 16, 3.9, 1.42), line("M16 13 V25.4", o.stem * 1.2), ...set(o.bit, 16, 26.4, 0.8)],
    ask: (t) => put([line(o.mark ?? "M22 13.4 C21.8 9.2 28.4 9.2 28.2 13.4 C28 15.8 25.2 15.6 25.2 18.2", 2.2), ...set(o.bit, 25.2, 22.2, 0.62)], [0, 0.5 * Math.sin(TAU * t)]),
    place: [fill("M25.2 29.8 C24.2 26.2 20 24.8 20 20.6 A5.2 5.2 0 0 1 30.4 20.6 C30.4 24.8 26.2 26.2 25.2 29.8 Z")], hole: set(o.bit, 25.2, 20.5, 0.72), who: [bead(25.2, 19.2, 2.7), fill("M20.2 28.6 C20.2 25.2 22.2 23.7 25.2 23.7 C28.2 23.7 30.2 25.2 30.2 28.6 Z")],
  };
}
