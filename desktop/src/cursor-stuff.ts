/*
 * What the fine cursor packs (cursor-fine.ts and its neighbours) are made of, worked out pixel by pixel: how far a point is inside a shape, how light falls
 * on it, and noise that comes back to where it began, so a loop has no seam. Distances are in the 32 by 32 grid, whatever the picture's size.
 */
import { canvas, MEMORY, path, stamp, star, TAU, type CursorShape, type Form, type G, type Kit, type Part, type Spin } from "./cursor-kit";

/** An empty square to draw on, `n` pixels wide, in the grid's measure. */
export const pen = (n: number): G => { const g = canvas(n).getContext("2d", MEMORY) as G; g.scale(n / 32, n / 32); return g; };

/* ---------- a fine pack ---------- */
export type Body = (parts: Part[], t: number, red: boolean, n: number) => HTMLCanvasElement;
export type Around = (g: G, shape: CursorShape, t: number) => void;
/** `ink` draws lines on top of the body. `behind` and `front` are what lives around it. */
export type Fine = { kit: Kit; /** a loop, in seconds */ loop: number; body: Body; ink: string; hole: string; shadow?: string; spin: Spin; behind?: Around; front?: Around };
/** A material is thicker than a flat shape, so the little pin and person move in from the edge. */
export const BADGE: [number, number] = [-1, -1];
/** A shape of a fine pack, painted once at `n` pixels. Every size a cursor needs is taken from it. */
export function paintFine(f: Fine, shape: CursorShape, form: Form, t: number, n: number): HTMLCanvasElement {
  const g = pen(n), red = shape === "unavailable", put = (parts: Part[]) => { g.save(); if (f.shadow) { g.shadowColor = f.shadow; g.shadowBlur = (2 * n) / 32; g.shadowOffsetY = (0.8 * n) / 32; } g.drawImage(f.body(parts, t, red, n), 0, 0, 32, 32); g.restore(); };
  f.behind?.(g, shape, t);
  if (form.parts.length) put(form.parts);
  if (form.ink) { g.fillStyle = g.strokeStyle = f.ink; stamp(g, form.ink, 0, 0); }
  if (form.over) put(form.over);
  if (form.hole) { g.fillStyle = f.hole; stamp(g, form.hole, 0, 0); }
  if (shape === "busy") f.spin(g, 16, 16, 8.4, t);
  if (shape === "working") f.spin(g, 23.4, 23, 4.1, t);
  if (shape === "pin" || shape === "person") g.translate(...BADGE);
  f.front?.(g, shape, t);
  return g.canvas;
}
/** The four ways a double-headed cursor points, as the turn of its upper half. */
export const TURN: Partial<Record<CursorShape, number>> = { "resize-vertical": 0, "resize-horizontal": 90, "resize-diagonal-1": -45, "resize-diagonal-2": 45 };
export const size = (g: G) => g.canvas.width;
/** Draws something with its own middle, turn and size. */
export const at = (g: G, x: number, y: number, deg: number, sx: number, sy: number, draw: () => void) => { g.save(); g.translate(x, y); g.rotate((deg * Math.PI) / 180); g.scale(sx, sy); draw(); g.restore(); };
export const disc = (g: G, x: number, y: number, r: number, colour: string | CanvasGradient) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = colour; g.fill(); };
export const glint = (g: G, x: number, y: number, r: number, deg = 0, colour = "#ffffff") => { if (r > 0.25) at(g, x, y, deg, 1, 1, () => { g.fillStyle = colour; g.fill(new Path2D(star(0, 0, r, 0.1))); }); };

/* ---------- what doesn't change from frame to frame is worked out once ---------- */
const LOT = new Map<string, unknown>();
export function once<T>(what: string, n: number, parts: Part[], make: () => T): T {
  const key = `${what} ${n} ${JSON.stringify(parts)}`; let v = LOT.get(key) as T | undefined;
  if (v === undefined) { if (LOT.size > 48) LOT.clear(); LOT.set(key, (v = make())); }
  return v;
}
/** A shape as numbers: how much of each pixel it covers, how deep inside each is, and its rounded top. */
export const mould = (parts: Part[], n: number, round: number, w: number, soft: number) => once(`mould ${round} ${w} ${soft}`, n, parts, () => { const a = cover(parts, n, round), d = depth(a, n); return { a, d, h: dome(d, n, w, soft), most: d.reduce((m, v) => Math.max(m, v), 0.6) }; });

/* ---------- shapes as numbers ---------- */
/** How much of each pixel a shape covers, 0 to 1. */
export function cover(parts: Part[], n: number, round = 0, grow = 0): Float32Array {
  const g = pen(n); g.fillStyle = g.strokeStyle = "#000"; stamp(g, parts, round, grow);
  const d = g.getImageData(0, 0, n, n).data, out = new Float32Array(n * n);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] / 255;
  return out;
}
/** Softens a picture of numbers by `r` of the grid, all round. */
export function blur(a: Float32Array, n: number, r: number): Float32Array {
  const w = Math.max(1, Math.round((r * n) / 32)), size = 2 * w + 1;
  let from: Float32Array = a, to: Float32Array = new Float32Array(a.length);
  for (let pass = 0; pass < 4; pass++) {
    const step = pass % 2 ? n : 1, row = pass % 2 ? 1 : n;
    for (let l = 0; l < n; l++) {
      let sum = 0; const at = l * row;
      for (let i = 0; i <= w && i < n; i++) sum += from[at + i * step];
      for (let i = 0; i < n; i++) { to[at + i * step] = sum / size; if (i + w + 1 < n) sum += from[at + (i + w + 1) * step]; if (i - w >= 0) sum -= from[at + (i - w) * step]; }
    }
    const was = from; from = to; to = was === a ? new Float32Array(a.length) : was;
  }
  return from;
}
/** How deep inside the shape each pixel is: 0 outside, then the distance to the nearest edge (Felzenszwalb and Huttenlocher's two sweeps). */
export function depth(a: Float32Array, n: number): Float32Array {
  const far = 1e6, d = new Float32Array(n * n), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
  for (let i = 0; i < d.length; i++) d[i] = a[i] > 0.5 ? far : 0;
  const sweep = (at: number, step: number) => {
    for (let i = 0; i < n; i++) f[i] = d[at + i * step];
    let k = 0; v[0] = 0; z[0] = -far; z[1] = far;
    for (let q = 1; q < n; q++) {
      let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); }
      v[++k] = q; z[k] = s; z[k + 1] = far;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[at + q * step] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < n; x++) sweep(x, n);
  for (let y = 0; y < n; y++) sweep(y * n, 1);
  const unit = 32 / n;
  for (let i = 0; i < d.length; i++) d[i] = d[i] ? Math.max(0.01, Math.sqrt(d[i]) - 0.5) * unit : 0;
  return d;
}
/** A rounded top for a shape, `w` from its edge to flat, as heights. */
export function dome(d: Float32Array, n: number, w: number, soft: number): Float32Array {
  const h = new Float32Array(d.length);
  for (let i = 0; i < h.length; i++) { const s = 1 - Math.min(1, d[i] / w); h[i] = Math.sqrt(1 - s * s); }
  return blur(h, n, soft);
}
/** Which way the surface leans at pixel i: along, down. */
export const lean = (h: Float32Array, n: number, i: number): [number, number] => { const x = i % n, k = n / 64; return [((x ? h[i - 1] : h[i]) - (x < n - 1 ? h[i + 1] : h[i])) * k, ((i >= n ? h[i - n] : h[i]) - (i < h.length - n ? h[i + n] : h[i])) * k]; };

/** How much light a surface throws back when it leans by lx, ly: `k` how high the shape is, `hard` how small the bright spot. The light comes from hx, hy. */
export const shine = (lx: number, ly: number, k: number, hard: number, hx = -0.4, hy = -0.55) => Math.max(0, (lx * k * hx + ly * k * hy + Math.sqrt(Math.max(0, 1 - hx * hx - hy * hy))) / Math.sqrt(1 + (lx * lx + ly * ly) * k * k)) ** hard;

/** A picture from a rule for each pixel: its place on the grid, its number, and where its red, green, blue and see-through go. Pixels that are 0 in `where` stay empty. */
export function dye(n: number, f: (x: number, y: number, i: number, out: Uint8ClampedArray, o: number) => void, where?: Float32Array): HTMLCanvasElement {
  const g = pen(n), pic = g.createImageData(n, n), k = 32 / n;
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) if (!where || where[i]) f((x + 0.5) * k, (y + 0.5) * k, i, pic.data, i * 4);
  g.putImageData(pic, 0, 0);
  return g.canvas;
}
/** Colours on the way from one to the next, 0 to 1: 256 steps of red, green, blue and see-through. */
export function ramp(...stops: [at: number, colour: string, alpha?: number][]): Float32Array {
  const out = new Float32Array(256 * 4), rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  for (let i = 0; i < 256; i++) {
    const v = i / 255, b = Math.max(1, stops.findIndex((s) => s[0] >= v)), [p, q] = [stops[b - 1], stops[b]], k = Math.min(1, Math.max(0, (v - p[0]) / (q[0] - p[0]))), [A, B] = [rgb(p[1]), rgb(q[1])];
    for (let c = 0; c < 3; c++) out[i * 4 + c] = A[c] + (B[c] - A[c]) * k;
    out[i * 4 + 3] = 255 * ((p[2] ?? 1) + ((q[2] ?? 1) - (p[2] ?? 1)) * k);
  }
  return out;
}
/** Where a value from 0 to 1 starts in a ramp. */
export const step = (v: number) => (v <= 0 ? 0 : v >= 1 ? 255 : (v * 255) | 0) * 4;
export const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** From 0 at a to 1 at b, with soft ends. */
export const ease = (a: number, b: number, v: number) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };

const DICE = (() => { let s = 20261220; return Float32Array.from({ length: 4096 }, () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 8) / 16777216; }); })();
/** The i-th of a fixed row of chance numbers, 0 to 1, so a pack is the same on every computer. */
export const dice = (i: number) => DICE[i & 4095];
/** Smooth noise, 0 to 1, that repeats after `px` along and `py` down: moved by a whole repeat, it's back where it was. */
export function noise(x: number, y: number, px: number, py: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = ((xi % px) + px) % px, b = (a + 1) % px, c = (((yi % py) + py) % py) * 67, d = ((((yi + 1) % py) + py) % py) * 67;
  const top = DICE[(a + c) & 4095] + (DICE[(b + c) & 4095] - DICE[(a + c) & 4095]) * sx, low = DICE[(a + d) & 4095] + (DICE[(b + d) & 4095] - DICE[(a + d) & 4095]) * sx;
  return top + (low - top) * sy;
}
/** A trail that leaves a shape and fades over `long` of the grid: up for a flame (way -1), down for ink in water (way 1), leaning as it goes. */
export function trail(a: Float32Array, n: number, way: -1 | 1, side: number, long: number): Float32Array {
  const out = Float32Array.from(a), fade = 32 / n / long;
  for (let r = 1; r < n; r++) {
    const y = way < 0 ? n - 1 - r : r, from = (y - way) * n;
    for (let x = 0; x < n; x++) {
      const sx = Math.min(n - 1.001, Math.max(0, x - side)), l = sx | 0, v = out[from + l] + (out[from + l + 1] - out[from + l]) * (sx - l) - fade, i = y * n + x;
      if (v > out[i]) out[i] = v;
    }
  }
  return out;
}
/** A value between the pixels of a picture of numbers, at a place on the grid. */
export function peek(a: Float32Array, n: number, x: number, y: number): number {
  const u = Math.min(n - 1.001, Math.max(0, (x * n) / 32 - 0.5)), v = Math.min(n - 1.001, Math.max(0, (y * n) / 32 - 0.5)), l = u | 0, t = v | 0, i = t * n + l, p = u - l, q = v - t;
  return (a[i] * (1 - p) + a[i + 1] * p) * (1 - q) + (a[i + n] * (1 - p) + a[i + n + 1] * p) * q;
}
/** Colours every pixel of `pic` only where the shape is, and puts an edge of `w` round it, behind. */
export function trim(parts: Part[], n: number, round: number, pic: HTMLCanvasElement, edge: string | ((g: G) => CanvasGradient), w: number): HTMLCanvasElement {
  const g = pen(n); g.fillStyle = g.strokeStyle = "#000"; stamp(g, parts, round, 0); g.globalCompositeOperation = "source-in"; g.drawImage(pic, 0, 0, 32, 32);
  g.globalCompositeOperation = "destination-over"; g.fillStyle = g.strokeStyle = typeof edge === "string" ? edge : edge(g); stamp(g, parts, round, w);
  return g.canvas;
}
/** A shape as a window: what's in it comes from a rule for each pixel, and it has an edge. */
export const pane = (parts: Part[], n: number, round: number, edge: string | ((g: G) => CanvasGradient), w: number, f: (x: number, y: number, i: number, out: Uint8ClampedArray, o: number) => void) =>
  trim(parts, n, round, dye(n, f, once(`near ${round}`, n, parts, () => blur(cover(parts, n, round), n, 0.4))), edge, w);
/** A picture with light around it. */
export function glow(pic: HTMLCanvasElement, n: number, ...lights: [colour: string, wide: number][]): HTMLCanvasElement {
  const g = pen(n); for (const [colour, wide] of lights) { g.shadowColor = colour; g.shadowBlur = (wide * n) / 32; g.drawImage(pic, 0, 0, 32, 32); }
  return g.canvas;
}
export const across = (g: G, x1: number, y1: number, x2: number, y2: number, ...stops: string[]) => { const l = g.createLinearGradient(x1, y1, x2, y2); stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c)); return l; };
export const down = (g: G, y1: number, y2: number, ...stops: string[]) => across(g, 0, y1, 0, y2, ...stops);
export const ball = (g: G, x: number, y: number, r: number, ...stops: [number, string][]) => { const l = g.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r)); stops.forEach(([p, c]) => l.addColorStop(p, c)); return l; };

/** Stitches round the edge of a shape that has one: `from` is how far along they've been sewn. */
export function stitchRing(pic: HTMLCanvasElement, parts: Part[], n: number, round: number, colour: string, from: number): HTMLCanvasElement {
  const edge = once("edge", n, parts, () => { const m = pen(n); m.fillStyle = m.strokeStyle = "#000"; stamp(m, parts, round, 1); m.globalCompositeOperation = "destination-out"; stamp(m, parts, round, 0.28); return m.canvas; });
  const s = pen(n); s.strokeStyle = colour; s.lineCap = "butt"; s.setLineDash([1.35, 0.85]); s.lineDashOffset = from; for (const p of parts) { s.lineWidth = (p.w ?? round) + 2.6; s.stroke(path(p)); }
  s.globalCompositeOperation = "destination-in"; s.drawImage(edge, 0, 0, 32, 32);
  const g = pen(n); g.drawImage(pic, 0, 0, 32, 32); g.drawImage(s.canvas, 0, 0, 32, 32); return g.canvas;
}

/* ---------- outlines that packs vary ---------- */
/** A pointing hand: `w` how thick its fingers are, `top` where the pointing one ends, `fist` how far down the others start, `cuff` how wide it is below. */
export const glove = (w: number, top: number, fist = 13, cuff = 5): Part[] => [
  { d: `M13 ${top + w / 2} V18`, w }, { d: `M${13 + w * 0.98} ${fist} V18.4`, w: w * 0.94 }, { d: `M${13 + w * 1.9} ${fist + 0.9} V18.8`, w: w * 0.9 }, { d: `M${13 + w * 2.72} ${fist + 2.3} V19.6`, w: w * 0.82 }, { d: `M${9.6 - w * 0.5} ${16.2 + w * 0.1} L12.4 22.2`, w: w * 0.92 },
  { d: `M11.2 17 H${13 + w * 3.1} V20.6 C${13 + w * 3.1} 24 ${17 + cuff} 25 ${16.6 + cuff} 28 H${16.6 - cuff * 0.72} C${16 - cuff * 0.6} 25.4 11.6 24 10.4 21.4 Z` }];
/** The lines between its fingers. */
export const knuckles = (w: number, fist = 13, thick = 0.8): Part[] => [0.5, 1.45, 2.32].map((k, i) => ({ d: `M${13 + w * k} ${fist + 1 + i * 0.8} V${18 + i * 0.3}`, w: thick }));
