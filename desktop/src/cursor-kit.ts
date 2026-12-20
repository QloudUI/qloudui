/*
 * What every cursor pack is drawn with: the 17 shapes, time, geometry, and how a shape becomes paint. The packs themselves are in
 * cursor-art.ts (the first eight), cursor-fine.ts (materials), cursor-light.ts (light), cursor-craft.ts (made by hand), cursor-dream.ts
 * (little worlds), and the anime ones: cursor-anime.ts, cursor-fight.ts and cursor-spirit.ts, and cursor-shimul.ts.
 */
import type { CursorItem } from "./schema/catalogue";

export type PackId = CursorItem["pack"];

/** In the order a Windows cursor scheme lists them: our name, Windows' registry name, what people call it, and the CSS cursor it stands in for. */
export const SHAPES = [
  ["arrow", "Arrow", "Normal select", "default"], ["help", "Help", "Help", "help"], ["working", "AppStarting", "Working", "progress"], ["busy", "Wait", "Busy", "wait"],
  ["precision", "Crosshair", "Precision", "crosshair"], ["text", "IBeam", "Text", "text"], ["pen", "NWPen", "Handwriting", "default"], ["unavailable", "No", "Unavailable", "not-allowed"],
  ["resize-vertical", "SizeNS", "Resize up and down", "ns-resize"], ["resize-horizontal", "SizeWE", "Resize left and right", "ew-resize"],
  ["resize-diagonal-1", "SizeNWSE", "Resize corner", "nwse-resize"], ["resize-diagonal-2", "SizeNESW", "Resize other corner", "nesw-resize"],
  ["move", "SizeAll", "Move", "move"], ["up", "UpArrow", "Alternate", "default"], ["link", "Hand", "Link", "pointer"], ["pin", "Pin", "Location", "pointer"], ["person", "Person", "Person", "pointer"],
] as const;
export type CursorShape = (typeof SHAPES)[number][0];

export type G = CanvasRenderingContext2D;
export type Paint = string | ((g: G, t: number) => string | CanvasGradient);
/** Where a part goes: along, down, then turned and sized around a point. */
export type Go = [dx: number, dy: number, deg?: number, x?: number, y?: number, size?: number];
/** d: an SVG path. w: how thick its line is; left out, the shape is filled. */
export type Part = { d: string; w?: number; go?: Go[] };
export type Form = { parts: Part[]; /** drawn on top of the body: the lines between fingers, a cat's face */ ink?: Part[]; /** a small sign in front, with its own edge, and a hole in it */ over?: Part[]; hole?: Part[] };

/* ---------- time ---------- */
export const TAU = Math.PI * 2;
/** There and back, softly. */
export const wave = (t: number) => 0.5 - 0.5 * Math.cos(TAU * t);
/** A quick press, n times a loop. */
export const tap = (t: number, n = 1) => Math.max(0, Math.sin(TAU * t * n)) ** 4;
/** Out fast, a little back, then still. */
export const spring = (t: number) => 1.55 * Math.exp(-4.5 * t) * Math.sin(2 * TAU * t);
/** Round in n steps, like a clock's hand. */
export const tick = (t: number, n: number) => (Math.floor(t * n) + Math.min(1, ((t * n) % 1) * 3)) / n;
/** 1 at moment b, falling to 0 within `wide` of it. */
export const near = (a: number, b: number, wide: number) => Math.max(0, 1 - Math.abs(((a - b + 1.5) % 1) - 0.5) / wide);

/* ---------- geometry ---------- */
export const n2 = (x: number) => Math.round(x * 100) / 100;
export const dot = (x: number, y: number, r: number) => `M${n2(x - r)} ${n2(y)} A${n2(r)} ${n2(r)} 0 1 1 ${n2(x + r)} ${n2(y)} A${n2(r)} ${n2(r)} 0 1 1 ${n2(x - r)} ${n2(y)} Z`;
export const poly = (n: number, x: number, y: number, r: number, deg = 0) => `M${Array.from({ length: n }, (_, i) => { const a = (deg / 360 + i / n) * TAU - Math.PI / 2; return `${n2(x + r * Math.cos(a))} ${n2(y + r * Math.sin(a))}`; }).join(" L")} Z`;
/** A four-pointed star. */
export const star = (x: number, y: number, r: number, waist = 0.14) => {
  const q = r * waist, p = (dx: number, dy: number) => `${n2(x + dx)} ${n2(y + dy)}`;
  return `M${p(0, -r)} Q${p(q, -q)} ${p(r, 0)} Q${p(q, q)} ${p(0, r)} Q${p(-q, q)} ${p(-r, 0)} Q${p(-q, -q)} ${p(0, -r)} Z`;
};
export const line = (d: string, w: number): Part => ({ d, w }), fill = (d: string): Part => ({ d });
export const put = (parts: Part[], ...go: Go[]): Part[] => parts.map((p) => ({ ...p, go: [...(p.go ?? []), ...go] }));
export const turn = (parts: Part[], deg: number) => put(parts, [0, 0, deg, 16, 16]);
export const about = (parts: Part[], x: number, y: number, size: number) => put(parts, [0, 0, 0, x, y, size]);
export const both = (half: Part[]) => [...half, ...turn(half, 180)], four = (one: Part[]) => [0, 90, 180, 270].flatMap((d) => turn(one, d));
export const TIP = [6.5, 4.5] as const;

/** What one hand draws. `half` is the upper half of a resize arrow, `arm` one of the four arms of Move. */
export type Kit = {
  arrow: (t: number) => Part[]; /** the arrow with something next to it, when it isn't just the arrow */ small?: (t: number) => Part[]; hand: (t: number) => Form; finger: [number, number]; half: (t: number) => Part[]; mid?: (t: number) => Part[]; halfInk?: (t: number) => Part[];
  arm: (t: number) => Part[]; hub?: (t: number) => Part[]; hubInk?: (t: number) => Part[]; text: (t: number) => Part[]; aim: Part[]; no: (t: number) => Form; pen: Form; up: Part[];
  ask: (t: number) => Part[]; place: Part[]; hole?: Part[]; who: Part[];
};

/** The shapes you aim, write or pick a place with: they hold still in every pack. */
export const REST: readonly CursorShape[] = ["precision", "pen", "up", "pin", "person"];

export const moves = (shape: CursorShape) => !REST.includes(shape);

/* ---------- painting ---------- */
export const path = (p: Part) => {
  const one = new Path2D(p.d);
  if (!p.go?.length) return one;
  const m = new DOMMatrix(), all = new Path2D();
  for (const [dx, dy, deg = 0, x = 0, y = 0, size = 1] of [...p.go].reverse()) m.translateSelf(dx + x, dy + y).rotateSelf(deg).scaleSelf(size).translateSelf(-x, -y);
  all.addPath(one, m); return all;
};
/** Every part at once as one flat shape, `grow` wider all round. */
export function stamp(g: G, parts: Part[], round: number, grow: number, sharp = false) {
  g.lineJoin = sharp ? "miter" : "round"; g.lineCap = sharp ? "square" : "round"; g.miterLimit = 3;
  for (const p of parts) {
    const at = path(p), size = (p.go ?? []).reduce((s, x) => s * (x[5] ?? 1), 1), w = (p.w === undefined ? round : p.w * size) + grow * 2;
    if (p.w === undefined) g.fill(at);
    if (w > 0) { g.lineWidth = w; g.stroke(at); }
  }
}
/** A square to draw on, in a page or in a worker. */
export const canvas = (px: number): HTMLCanvasElement => { if (typeof document === "undefined") return new OffscreenCanvas(px, px) as unknown as HTMLCanvasElement; const c = document.createElement("canvas"); c.width = c.height = px; return c; };
/** Cursors are drawn in plain memory: hundreds of small pictures on the graphics card hold up the whole page. */
export const MEMORY = { willReadFrequently: true };
export const sheet = (px: number) => { const g = canvas(px).getContext("2d", MEMORY) as G; g.scale(px / 32, px / 32); return g; };
export const lay = (g: G, c: HTMLCanvasElement) => g.drawImage(c, 0, 0, 32, 32);
export const arc = (g: G, x: number, y: number, r: number, from: number, to: number, w: number, colour: string | CanvasGradient) => { g.beginPath(); g.arc(x, y, r, from, to); g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = colour; g.stroke(); };
/* ---------- waiting ---------- */
export type Spin = (g: G, x: number, y: number, r: number, t: number) => void;
/** How lit the i-th of n things in a circle is, as the light goes round. */
export const lit = (t: number, i: number, n: number) => 1 - ((((t * n - i) % n) + n) % n) / n;
