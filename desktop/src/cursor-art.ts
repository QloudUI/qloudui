/*
 * The drawing side of the cursor packs (cursor-packs.ts): eight hands at work. Every pack has its own outline for all 17 shapes and its own
 * way of moving (cursor-packs.test.ts checks that no two share an outline). A shape is a list of strokes and fills on a 32 by 32 grid, worked out
 * for a moment `t` of its loop, 0 up to 1. It's painted twice, wider for the edge and then the body, so a whole pack has the same edge.
 * Twelve shapes move. The five you aim, write or pick a place with stay still, and the point that clicks never leaves its place.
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

type G = CanvasRenderingContext2D;
type Paint = string | ((g: G, t: number) => string | CanvasGradient);
/** Where a part goes: along, down, then turned and sized around a point. */
type Go = [dx: number, dy: number, deg?: number, x?: number, y?: number, size?: number];
/** d: an SVG path. w: how thick its line is; left out, the shape is filled. */
type Part = { d: string; w?: number; go?: Go[] };
export type Form = { parts: Part[]; /** drawn on top of the body: the lines between fingers, a cat's face */ ink?: Part[]; /** a small sign in front, with its own edge, and a hole in it */ over?: Part[]; hole?: Part[] };

/* ---------- time ---------- */
const TAU = Math.PI * 2;
/** There and back, softly. */
const wave = (t: number) => 0.5 - 0.5 * Math.cos(TAU * t);
/** A quick press, n times a loop. */
const tap = (t: number, n = 1) => Math.max(0, Math.sin(TAU * t * n)) ** 4;
/** Out fast, a little back, then still. */
const spring = (t: number) => 1.55 * Math.exp(-4.5 * t) * Math.sin(2 * TAU * t);
/** Round in n steps, like a clock's hand. */
const tick = (t: number, n: number) => (Math.floor(t * n) + Math.min(1, ((t * n) % 1) * 3)) / n;
/** 1 at moment b, falling to 0 within `wide` of it. */
const near = (a: number, b: number, wide: number) => Math.max(0, 1 - Math.abs(((a - b + 1.5) % 1) - 0.5) / wide);

/* ---------- geometry ---------- */
const n2 = (x: number) => Math.round(x * 100) / 100;
const dot = (x: number, y: number, r: number) => `M${n2(x - r)} ${n2(y)} A${n2(r)} ${n2(r)} 0 1 1 ${n2(x + r)} ${n2(y)} A${n2(r)} ${n2(r)} 0 1 1 ${n2(x - r)} ${n2(y)} Z`;
const poly = (n: number, x: number, y: number, r: number, deg = 0) => `M${Array.from({ length: n }, (_, i) => { const a = (deg / 360 + i / n) * TAU - Math.PI / 2; return `${n2(x + r * Math.cos(a))} ${n2(y + r * Math.sin(a))}`; }).join(" L")} Z`;
/** A four-pointed star. */
const star = (x: number, y: number, r: number, waist = 0.14) => {
  const q = r * waist, p = (dx: number, dy: number) => `${n2(x + dx)} ${n2(y + dy)}`;
  return `M${p(0, -r)} Q${p(q, -q)} ${p(r, 0)} Q${p(q, q)} ${p(0, r)} Q${p(-q, q)} ${p(-r, 0)} Q${p(-q, -q)} ${p(0, -r)} Z`;
};
const line = (d: string, w: number): Part => ({ d, w }), fill = (d: string): Part => ({ d });
const put = (parts: Part[], ...go: Go[]): Part[] => parts.map((p) => ({ ...p, go: [...(p.go ?? []), ...go] }));
const turn = (parts: Part[], deg: number) => put(parts, [0, 0, deg, 16, 16]);
const about = (parts: Part[], x: number, y: number, size: number) => put(parts, [0, 0, 0, x, y, size]);
const both = (half: Part[]) => [...half, ...turn(half, 180)], four = (one: Part[]) => [0, 90, 180, 270].flatMap((d) => turn(one, d));
const TIP = [6.5, 4.5] as const;

/** What one hand draws. `half` is the upper half of a resize arrow, `arm` one of the four arms of Move. */
type Kit = {
  arrow: (t: number) => Part[]; /** the arrow with something next to it, when it isn't just the arrow */ small?: (t: number) => Part[]; hand: (t: number) => Form; finger: [number, number]; half: (t: number) => Part[]; mid?: (t: number) => Part[]; halfInk?: (t: number) => Part[];
  arm: (t: number) => Part[]; hub?: (t: number) => Part[]; hubInk?: (t: number) => Part[]; text: (t: number) => Part[]; aim: Part[]; no: (t: number) => Form; pen: Form; up: Part[];
  ask: (t: number) => Part[]; place: Part[]; hole?: Part[]; who: Part[];
};

/* ---------- 1. Modern Black: round and calm. Light glides over it, and arrows spring apart ---------- */
const FIST = [line("M16.8 13.2 V18", 3.9), line("M20.3 13.9 V18.5", 3.7), line("M23.6 15.4 V19.6", 3.4), line("M8 17 L12.4 22.6", 3.7), fill("M11.2 17 H25.3 V20.4 C25.3 24.8 22.6 27.2 18.8 27.2 H17.4 C14.6 27.2 12.9 26.2 11.6 24 L10.4 21 Z")];
const modern: Kit = {
  arrow: () => [fill("M7 5 V23.6 L12.5 18.4 H20.2 Z")],
  hand: (t) => ({ parts: [line(`M13 ${n2(6.4 + 2.2 * tap(t))} V18`, 4), ...FIST], ink: [line("M14.9 14 V18.2 M18.5 14.6 V18.2 M22 15.6 V18.6", 0.9)] }), finger: [13, 5],
  half: (t) => [...put([fill("M16 5.4 L20 10.4 H12 Z")], [0, -1.7 * spring(t)]), line("M16 9 V16", 2.3)],
  arm: (t) => [...put([fill("M16 4.9 L19 8.8 H13 Z")], [0, -1.3 * spring(t)]), line("M16 8 V16", 2.3)],
  text: (t) => { const w = 3.2 + 1.5 * spring(t), from = n2(16 - w), to = n2(16 + w); return [line(`M${from} 6.5 H${to} M16 6.5 V25.5 M${from} 25.5 H${to}`, 2)]; },
  aim: [line("M16 5 V12 M16 20 V27 M5 16 H12 M20 16 H27", 2), fill(dot(16, 16, 0.7))],
  no: (t) => ({ parts: [line(dot(16, 16, 8.6), 3), ...turn([line("M10 10 L22 22", 3)], 180 * wave(t / 2))] }),
  pen: { parts: [line("M12.4 19.6 L22.6 9.4", 5.4), fill("M6 26 L9.6 18.8 L13.2 22.4 Z")], ink: [line("M18.4 9.8 L22.2 13.6", 0.9)] },
  up: [fill("M16 5.2 L21.2 12 H10.8 Z"), line("M16 12 V26", 2.6)],
  ask: (t) => put([line("M22 13.8 C22 11.8 23.4 10.7 25.2 10.7 C27 10.7 28.3 11.9 28.3 13.5 C28.3 15.7 25.2 15.9 25.2 18.5", 2.3), fill(dot(25.2, 22, 0.9))], [0, -1.6 * Math.max(0, spring(t))]),
  place: [fill("M25.4 29 C22.4 25.2 21.2 23.4 21.2 21.4 A4.2 4.2 0 0 1 29.6 21.4 C29.6 23.4 28.4 25.2 25.4 29 Z")], hole: [fill(dot(25.4, 21.4, 1.3))],
  who: [fill(dot(25.2, 19.6, 2.1)), fill("M21.4 28.4 C21.4 25.8 22.8 24.6 25.2 24.6 C27.6 24.6 29 25.8 29 28.4 Z")],
};

/* ---------- 2. Soft White: a paper kite and a mitten. It breathes in and out, and its arrows drift ---------- */
const soft: Kit = {
  arrow: (t) => about([fill("M7 5 L25 12.6 L16.6 16.2 L12.8 24.6 Z")], ...TIP, 0.94 + 0.1 * wave(t)),
  hand: (t) => ({ parts: about([line("M13.4 7.2 V18", 4.8), line("M8.6 17.4 L12.6 22.6", 3.6), fill("M11.6 16 C13 13.8 15.6 13.4 18 13.4 H20 C23.8 13.4 25.6 15.8 25.6 19 C25.6 24 22.6 27 18.4 27 C14.6 27 12.2 25.6 10.8 22.4 Z")], 13.4, 5, 0.94 + 0.08 * wave(t)) }), finger: [13, 5],
  half: (t) => put([line("M11.2 11 L16 6.4 L20.8 11", 2.9)], [0, 1.2 - 2.4 * wave(t)]), mid: (t) => [fill(dot(16, 16, 2.3 - 1.1 * wave(t)))],
  arm: (t) => put([line("M12.8 9 L16 5.9 L19.2 9", 2.6)], [0, 1 - 1.9 * wave(t)]), hub: (t) => [fill(dot(16, 16, 2.2 - wave(t)))],
  text: (t) => [line(`M16 ${n2(7.4 - 1.8 * wave(t))} V${n2(24.6 + 1.8 * wave(t))}`, 3)],
  aim: [line(dot(16, 16, 7.4), 1.8), fill(dot(16, 16, 1))],
  no: (t) => ({ parts: put([line("M10 10 L22 22 M22 10 L10 22", 4.4)], [1.8 * Math.sin(3 * TAU * t) * wave(t), 0]) }),
  pen: { parts: [line("M13 19 L22.4 9.6", 7), fill("M5.6 26.4 L8.2 17.2 L14.8 23.8 Z")] },
  up: [line("M10 13.4 L16 7 L22 13.4 M10 22.4 L16 16 L22 22.4", 3)],
  ask: (t) => about([line("M22.4 12.8 A3 3 0 1 1 27 15.6 C25.8 16.3 25.4 17 25.4 18.4", 3), fill(dot(25.4, 22.6, 1.4))], 25.4, 17, 0.92 + 0.14 * wave(t)),
  place: [fill(dot(25.2, 23, 4.6))], hole: [fill(dot(25.2, 23, 1.7))],
  who: [fill(dot(25.2, 19, 2.7)), fill("M20.6 28.6 A4.6 4.6 0 0 1 29.8 28.6 Z")],
};

/* ---------- 3. Studio Black: the classic, sharp, with a tail that wags. The rest moves in steps, like a clock ---------- */
const studio: Kit = {
  arrow: (t) => [fill("M7 4.6 V22.8 L11.4 18.2 H20.4 Z"), ...put([line("M12.4 16 L16.2 25.4", 3.1)], [0, 0, 13 * Math.sin(TAU * t), 12.4, 16])],
  hand: (t) => ({
    parts: [line(`M12.8 ${n2(6.6 + 2 * tap(t, 2))} V18`, 3.4), line("M16.4 11.6 V18 M19.8 12.4 V18", 3.2), line("M23 14 V19", 3), line("M7.8 14.8 L11.6 20.8", 3.2), fill("M11 17 H24.6 V20.6 C24.6 22.2 23.6 23.4 23 24.6 H13.4 C12.2 23.4 11 21.8 9.8 20 Z"), line("M13.6 27.6 H22.8", 2)],
    ink: [line("M14.6 13 V18.4 M18.1 13.2 V18.4 M21.4 14.8 V18.8", 0.8)],
  }), finger: [12, 5],
  half: (t) => [...put([fill("M16 4.6 L21.4 11 H10.6 Z")], [0, t < 0.5 ? 0.6 : -0.9]), line("M16 10 V15", 1.9)], mid: () => [line("M10.4 16 H21.6", 2)],
  arm: () => [fill("M16 4.2 L19.8 8.8 H12.2 Z"), line("M16 8 V12", 1.8)], hub: (t) => [fill(poly(4, 16, 16, 3, 90 * tick(t, 2)))],
  text: (t) => [line(`M12.4 6.2 C14.6 6.2 16 6.8 16 8.8 V23.2 C16 25.2 14.6 25.8 12.4 25.8 M19.6 6.2 C17.4 6.2 16 6.8 16 8.8 M16 23.2 C16 25.2 17.4 25.8 19.6 25.8 M13.2 ${t < 0.5 ? 20 : 17.6} H18.8`, 1.7)],
  aim: [line("M16 4.6 V27.4 M4.6 16 H27.4", 1.3), line("M13 13 H19 V19 H13 Z", 1.3)],
  no: (t) => ({ parts: [line(poly(8, 16, 16, 9.8, 22.5), 2.6), ...turn([line("M11.6 16 H20.4", 3)], 45 + 180 * tick(t, 2))] }),
  pen: { parts: [fill("M5.4 26.6 L8 16.6 L15.4 24 Z"), line("M13 19 L23.4 8.6", 4.2)], ink: [line("M6.6 25.4 L11.4 20.6 M14.6 14 L18 17.4", 0.8)] },
  up: [fill("M16 4.4 L22.4 12.4 H9.6 Z"), line("M16 12 V24", 3), line("M11 26.4 H21", 2)],
  ask: (t) => put([line("M22 13.4 C22 11.2 23.4 10.4 25.2 10.4 C27.2 10.4 28.4 11.6 28.4 13.2 C28.4 15.8 25.2 15.6 25.2 18.6", 1.9), line("M25.2 22 V22.4", 2.2)], [0, 0, t < 0.5 ? -9 : 9, 25.2, 17]),
  place: [line("M21.8 18 V28.6", 1.4), fill("M22.4 17.8 H30 L28 20.6 L30 23.4 H22.4 Z")],
  who: [fill("M23 17 H27.6 V21.4 H23 Z"), fill("M20.8 28.6 L22.2 24.4 H28.4 L29.8 28.6 Z")],
};

/* ---------- 4. RGB Flow: two blades. Every colour runs around the edge while the blades open and close ---------- */
const rgb: Kit = {
  arrow: (t) => { const a = 4.5 * wave(t); return [...put([fill("M6.5 4.5 L8 25.6 L13.2 19 Z")], [0, 0, a, ...TIP]), ...put([fill("M6.5 4.5 L26 13.4 L18 16.2 Z")], [0, 0, -a, ...TIP])]; },
  hand: (t) => { const at: Go = [0, 1.1 * tap(t, 2)]; return { parts: put([fill("M11.4 5.2 H14.8 V12.2 H24.4 L26 13.8 V20.8 L22.4 27 H13.8 L6.8 18.4 L9 15.8 L11.4 17.6 Z")], at), ink: put([line("M14.8 12.8 V17.4 M18.6 12.8 V17.4 M22.2 12.8 V17.4", 1)], at) }; }, finger: [13, 5],
  half: (t) => put([fill("M16 4.2 L22.6 12.2 L16 9.6 L9.4 12.2 Z")], [0, 0.9 - 1.8 * wave(t)]), mid: (t) => [line("M12.4 16 H19.6", 1.4 + 1.8 * wave(t))],
  arm: (t) => put([fill("M16 4.2 L20.6 10 L16 8.2 L11.4 10 Z")], [0, 0.7 - 1.3 * wave(t)]), hub: (t) => [fill(poly(6, 16, 16, 2.9, 60 * t))],
  text: (t) => [line("M11.8 5.8 L16 8.8 L20.2 5.8 M16 8.8 V23.2 M11.8 26.2 L16 23.2 L20.2 26.2", 1.5), fill(poly(4, 16, 16 + 4.6 * Math.sin(TAU * t), 2.3))],
  aim: [line("M6.6 11 V6.6 H11 M21 6.6 H25.4 V11 M25.4 21 V25.4 H21 M11 25.4 H6.6 V21", 1.8), fill(poly(4, 16, 16, 1.5))],
  no: (t) => ({ parts: [line(poly(6, 16, 16, 10), 2.4), line("M11.4 11.4 L20.6 20.6", 2 + 1.6 * tap(t, 2))] }),
  pen: { parts: [fill("M5.4 26.6 L8.2 17.6 L20.6 5.2 L26.8 11.4 L14.4 23.8 Z")], ink: [line("M9 17.8 L14.2 23 M18 7.8 L24.2 14", 0.9)] },
  up: [fill("M16 4 L23.6 15 L16 11.4 L8.4 15 Z"), fill("M16 16.4 L21.6 24.6 L16 22 L10.4 24.6 Z")],
  ask: (t) => [line("M22.6 11.6 H28.4 V16 H25.6 V18.6", 1.9), fill(poly(4, 25.6, 23, 1.4 + 0.7 * wave(t)))],
  place: [fill("M25.4 16 L30.2 21.4 L25.4 29.4 L20.6 21.4 Z")], hole: [fill(poly(4, 25.4, 21.6, 1.6))],
  who: [fill(poly(6, 24.6, 18.8, 2.7)), fill("M20.4 28 L22.4 24.2 H26.8 L28.8 28 Z")],
};

/* ---------- 5. Neon Glow: a sign bent out of thin tubes. It hums, and now and then a tube loses contact ---------- */
const neon: Kit = {
  arrow: () => [fill("M7 5 L22.6 9.6 L15.6 13.6 L11.6 20.6 Z"), line("M18.2 16.2 L24.6 22.6", 2)],
  hand: () => ({ parts: [fill("M13 5.6 C14.4 5.6 15 6.4 15 7.6 V13.8 C15.8 12.4 18.2 12.6 18.4 14.4 C19.4 13 21.6 13.4 21.8 15.2 C23 14.2 25 15 25 16.8 V21 C25 25.2 22.2 27.4 18.4 27.4 C14.8 27.4 12.8 25.6 11.2 22.6 L8.2 17.8 C7.4 16.2 9.4 14.8 10.6 16.2 L11 16.8 V7.6 C11 6.4 11.6 5.6 13 5.6 Z")] }), finger: [13, 4],
  half: () => [line("M10.6 10.8 L16 5 L21.4 10.8 M16 5.6 V13", 1.2)],
  arm: () => [line("M12.8 8.4 L16 5 L19.2 8.4", 1.1)], hub: () => [line(dot(16, 16, 2.8), 1.1)],
  text: () => [line("M11.6 5.8 H13.6 C15.2 5.8 16 6.6 16 8.2 V23.8 C16 25.4 16.8 26.2 18.4 26.2 H20.4", 1.4)],
  aim: [line(dot(16, 16, 5.4), 1.2), line("M16 4.6 V8 M16 24 V27.4 M4.6 16 H8 M24 16 H27.4", 1.2)],
  no: () => ({ parts: [line(dot(16, 16, 9), 1.4), line("M12.6 12.6 L19.4 19.4 M19.4 12.6 L12.6 19.4", 1.4)] }),
  pen: { parts: [line("M6 26 L8.4 18.8 L20 7.2 L24.8 12 L13.2 23.6 Z", 1.2)] },
  up: [line("M9.4 12 L16 5 L22.6 12 M16 6 V26.4", 1.4)],
  ask: () => [line("M22.8 11.6 C22.8 7.6 28.8 7.8 28.8 11.4 C28.8 13.8 25.8 13.8 25.8 16.6", 1.2), fill(dot(25.8, 20.4, 0.6))],
  place: [line("M25.4 28.4 C22.4 25 21.4 23.2 21.4 21.4 A4 4 0 0 1 29.4 21.4 C29.4 23.2 28.4 25 25.4 28.4 Z", 1)],
  who: [line(dot(25.2, 19.4, 2.2), 1), line("M20.8 28.4 C20.8 23.2 29.6 23.2 29.6 28.4", 1)],
};

/* ---------- 6. 3D Pixel is made of blocks: pixels(), below ---------- */

/* ---------- 7. Galaxy: a small ship. Sparks fly off it, stars turn and twinkle ---------- */
const sparks = (t: number): Part[] => [0, 1].flatMap((i) => { const a = (t + i / 2) % 1, side = i ? 2.6 : -2.6, r = 2.5 * Math.sin(Math.PI * a); return r < 0.5 ? [] : [fill(star(21.4 + 5.4 * a + side, 21.4 + 5.4 * a - side, r))]; });
const SHIP = fill("M6.6 4.6 C12.4 8 19.6 10.2 25.2 15.6 C20.6 15.2 17.8 16 16.2 17.8 C14.6 19.6 14 22.4 14.6 26.6 C10 21.2 7.8 13 6.6 4.6 Z");
const circling = (t: number, far: number, r: number) => fill(dot(16 + far * Math.cos(TAU * t), 16 + far * Math.sin(TAU * t), r));
const galaxy: Kit = {
  arrow: (t) => [SHIP, ...sparks(t)], small: () => [SHIP],
  hand: (t) => ({ parts: [line("M12.6 7 V18", 3.1), line("M15.9 12.6 V18 M19 13.4 V18.4", 3), line("M22 15 V19.4", 2.8), line("M8.2 15.8 L12 21.8", 3), fill("M10.8 17 H23.4 V20.6 C23.4 24.8 21.2 27.2 17.6 27.2 C14.2 27.2 12.4 25.6 11 22.4 Z"), ...put([fill(star(24.4, 7, 1.6 + 1.9 * wave(t)))], [0, 0, 90 * t, 24.4, 7])] }), finger: [12, 5],
  half: () => [fill("M16 3.4 C17.6 6.4 19.6 8.2 22.4 9.6 C18.4 8.9 13.6 8.9 9.6 9.6 C12.4 8.2 14.4 6.4 16 3.4 Z")], mid: (t) => turn([fill(star(16, 16, 2.4 + 1.2 * wave(2 * t)))], 90 * t),
  arm: () => [fill("M16 3.4 C16.8 5.6 17.9 7 19.6 8 C17.4 7.5 14.6 7.5 12.4 8 C14.1 7 15.2 5.6 16 3.4 Z")], hub: (t) => [fill(dot(16, 16, 1.7)), circling(t, 4.4, 0.5)],
  text: (t) => [line("M16 8 V24", 1.3), fill(star(16, 6.8, 2.6 + 1.6 * wave(t))), fill(star(16, 25.2, 4.2 - 1.6 * wave(t)))],
  aim: [fill(star(16, 16, 11.4, 0.06))],
  no: (t) => ({ parts: [line(dot(16, 16, 8.4), 2), line("M9.8 21 C14 19.4 19.4 14 22.2 11", 2.2), circling(t, 8.4, 2.4)] }),
  pen: { parts: [fill("M9 23 C9 16.4 14.6 9.2 25.2 6.8 C22.8 17.4 15.6 23 9 23 Z"), line("M10 22 L5.8 26.2", 1.3), fill("M10.6 15 L6 17.6 L9.6 19.6 Z"), fill("M17 21.4 L14.4 26 L12.4 22.4 Z")], ink: [line(dot(19, 13, 1.3), 1)] },
  up: [fill("M16 4 C20 7.8 21 12.6 20 18.4 H12 C11 12.6 12 7.8 16 4 Z"), fill("M11.8 13.4 L7.6 21 L12.4 18.8 Z"), fill("M20.2 13.4 L24.4 21 L19.6 18.8 Z"), fill("M13.8 21 L16 27.4 L18.2 21 Z")],
  ask: (t) => [line("M22 13.6 C22 9.6 28.4 9.8 28.4 13.4 C28.4 15.6 25.2 15.8 25.2 18", 1.9), ...put([fill(star(25.2, 22.6, 2.6))], [0, 0, 90 * t, 25.2, 22.6])],
  place: [fill(star(25, 23, 4.8, 0.26))],
  who: [fill(dot(25.2, 19.6, 3.2)), fill("M21.2 28.8 C21.2 25.6 22.6 25 25.2 25 C27.8 25 29.2 25.6 29.2 28.8 Z")],
};

/* ---------- 8. Cat Paw: plump, with a cat behind it that peeks out and blinks. Tails sway, a paw kneads ---------- */
/** A paw's pads; `on` says how far each toe is pressed. */
const pads = (x: number, y: number, r: number, on: (i: number) => number = () => 0.5): Part[] => [fill(dot(x, y + r * 0.36, r * 0.4)), ...[[-0.58, -0.06], [-0.22, -0.46], [0.22, -0.46], [0.58, -0.06]].map(([dx, dy], i) => fill(dot(x + dx * r, y + dy * r, r * (0.12 + 0.1 * on(i)))))];
const knead = (t: number) => (i: number) => Math.max(0, Math.cos(TAU * (t - i / 4))) ** 2;
const CAT = [fill("M17 21 L17.4 15.8 L21.2 18.6 Z"), fill("M28.6 21 L28.2 15.8 L24.4 18.6 Z"), fill("M17 22.8 C17 19.6 19.6 18.2 22.8 18.2 C26 18.2 28.6 19.6 28.6 22.8 C28.6 25.8 26.2 27.4 22.8 27.4 C19.4 27.4 17 25.8 17 22.8 Z")];
const cat: Kit = {
  arrow: () => [fill("M7 5 C6.8 10 7 16 7.6 20.4 C7.8 22 9.4 22.4 10.4 21.2 L13 18.2 L17 17.6 C18.6 17.4 19 15.8 17.8 14.8 C14.2 11.8 10.6 8.4 7 5 Z")],
  hand: (t) => { const size = 1 - 0.05 * tap(t); return { parts: about([line("M16 14 V23.4", 8.6), fill(dot(16, 11.8, 6.2))], 16, 28, size), ink: about(pads(16, 11.4, 5.6, knead(t)), 16, 28, size) }; }, finger: [16, 5],
  half: () => [fill("M10.8 11.6 C11.2 8.6 13.4 5.8 16 4.8 C18.6 5.8 20.8 8.6 21.2 11.6 C18 10.4 14 10.4 10.8 11.6 Z")], halfInk: () => [fill("M13.6 9.4 C14 8 14.8 7 16 6.4 C17.2 7 18 8 18.4 9.4 C16.8 9 15.2 9 13.6 9.4 Z")],
  mid: (t) => { const b = 3.4 * Math.sin(TAU * t); return [line(`M16 11 C${n2(16 - b)} 13.6 ${n2(16 + b)} 18.4 16 21`, 2)]; },
  arm: (t) => put([fill("M12.8 9.4 C13 7.4 14.4 5.6 16 4.9 C17.6 5.6 19 7.4 19.2 9.4 C17.2 8.6 14.8 8.6 12.8 9.4 Z")], [0, 0.5 - 1.3 * wave(t)]), hub: (t) => [fill(dot(16, 16, 3.6 - 0.5 * tap(t, 2)))], hubInk: (t) => pads(16, 16, 3.5, knead(t)),
  text: (t) => [line("M16 9 V22", 1.3), fill("M16 4.8 L19 9.4 H13 Z"), line("M12.8 13 H19.2 M13.4 16.4 H18.6 M14 19.6 H18", 1.1), ...put([fill("M16 21.8 L19.2 26.6 L16 25.4 L12.8 26.6 Z")], [0, 0, 16 * Math.sin(TAU * t), 16, 21.8])],
  aim: [...four([fill(dot(16, 8.4, 2))]), fill(dot(16, 16, 1.1))],
  no: (t) => {
    const at: Go = [1.5 * Math.sin(2 * TAU * t), 0];
    return { parts: put([fill("M6.8 14.4 L7.4 5.6 L14 9.6 Z"), fill("M25.2 14.4 L24.6 5.6 L18 9.6 Z"), fill("M6.6 17.4 C6.6 11.8 10.6 9.4 16 9.4 C21.4 9.4 25.4 11.8 25.4 17.4 C25.4 22.8 21.2 25.4 16 25.4 C10.8 25.4 6.6 22.8 6.6 17.4 Z")], at), ink: put([line("M9.8 13.8 L13.4 16.4 L9.8 19 M22.2 13.8 L18.6 16.4 L22.2 19", 1.5), line("M14 21.6 H18", 1.3)], at) };
  },
  pen: { parts: [line("M12.6 19.4 L21.6 10.4", 6), fill("M5.8 26.2 L8.8 18 L14 23.2 Z"), fill(dot(24.4, 7.6, 2.6))], ink: [line("M18.4 9.2 L22.8 13.6", 1)] },
  up: [fill("M9.6 12.6 C10.2 9.2 12.8 5.8 16 4.6 C19.2 5.8 21.8 9.2 22.4 12.6 C18.2 11.2 13.8 11.2 9.6 12.6 Z"), line("M16 12 C13.4 15 18.8 19 16 22 C15 23.2 15.6 25.4 18 25.6", 2.4)],
  ask: (t) => put([line("M21.8 13.2 C21.8 9.6 27.4 9.8 27.4 13.2 C27.4 15.4 24.6 15.6 24.6 18", 2.7), fill(dot(24.6, 22.8, 1.4))], [0, 0, 8 * Math.sin(TAU * t), 24.6, 23]),
  place: [fill("M24.4 27.8 C20.8 25 19.7 23.1 19.7 21.2 C19.7 18.4 23.3 17.6 24.4 20.1 C25.5 17.6 29.1 18.4 29.1 21.2 C29.1 23.1 28 25 24.4 27.8 Z")],
  who: put(CAT, [1.6, 0], [0, 0, 0, 25, 24, 0.76]),
};

/** The shapes you aim, write or pick a place with: they hold still in every pack. */
export const REST: readonly CursorShape[] = ["precision", "pen", "up", "pin", "person"];

/* ---------- 3D Pixel: blocks on a 16 by 16 grid. It moves in hard steps, and its hand goes down like an arcade button ---------- */
/** # the face, + a dark line in it, . nothing. The edge and the thick side are added around it. */
const PIXELS: Record<CursorShape, { at: [number, number]; hot: [number, number]; rows: string[] }[]> = (() => {
  const arrow = ["#", "##", "###", "####", "#####", "######", "#######", "########", "#####", "##.##", "#..##", "....##", "....##"], small = ["#", "##", "###", "####", "#####", "######", "####", "#.##", "..##"];
  const hand = ["...##", "...##", "...##", "...##+##", "...##+##+##", "##.##+##+##+#", "#####+##+##+#", ".############", "..###########", "..##########", "...#########", "...########"];
  const palm = ["..##", "..##", "..##", "..##+#", "..##+#+##", "#.##+#+##", "#########", ".########", "..######", "..######"];
  const tall = ["....#", "...###", "..#####", ".#######", "...###", "...###", "...###", "...###", ".#######", "..#####", "...###", "....#"], flip = (r: string[]) => Array.from({ length: Math.max(...r.map((x) => x.length)) }, (_, i) => r.map((x) => x[i] ?? ".").join(""));
  const slant = Array.from({ length: 12 }, (_, y) => Array.from({ length: 12 }, (_, x) => (x + y < 6 || x + y > 16 || Math.abs(x - y) < 2 ? "#" : ".")).join("")), mirror = slant.map((r) => [...r].reverse().join(""));
  const cross = ["......#", ".....###", "....#####", "...+++#+++", "..#+++#+++#", ".##+++#+++##", "#############"], sand = ["#####", ".###", "..#", ".###", "#####"];
  const one = (at: [number, number], hot: [number, number], rows: string[], ...more: { at: [number, number]; rows: string[] }[]) => [{ at, hot, rows }, ...more.map((m) => ({ ...m, hot }))];
  const tip: [number, number] = [1, 1], mid: [number, number] = [8, 8], finger: [number, number] = [5, 1];
  return {
    arrow: one([1, 1], tip, arrow), help: one([1, 1], tip, small, { at: [9, 4], rows: [".###", "...##", "...##", "..##", "..##", "", "", "..##", "..##"] }),
    working: one([1, 1], tip, small, { at: [9, 9], rows: sand }), busy: one([4, 2], mid, ["#######", ".#####", ".#####", "..###", "...#", "..###", ".#####", ".#####", "#######"]),
    precision: one([2, 2], mid, ["......#", "......#", "......#", "......#", "", "", "####..#..####", "", "", "......#", "......#", "......#", "......#"]),
    text: one([5, 2], mid, ["##.##", "..#", "..#", "..#", "..#", "..#", "..#", "..#", "..#", "..#", "##.##"]),
    pen: one([1, 2], [1, 12], [".........##", "........####", ".......####", "......####", ".....####", "....####", "...####", "..####", ".+###", ".++#", "#++"]),
    unavailable: one([2, 2], mid, ["...#####", "..#######", ".##.....##", "##.##....##", "##..##...##", "##...##..##", "##....##.##", ".##.....##", "..#######", "...#####"]),
    "resize-vertical": one([3, 1], [7, 7], tall), "resize-horizontal": one([1, 3], [7, 7], flip(tall)), "resize-diagonal-1": one([1, 1], [7, 7], slant), "resize-diagonal-2": one([1, 1], [7, 7], mirror),
    move: one([1, 1], [7, 7], [...cross, ...cross.slice(0, 6).reverse()]),
    up: one([4, 1], [7, 1], ["...#", "..###", ".#####", "#######", "..###", "..###", "..###", "..###", "..###", "..###", "..###"]),
    link: one([1, 1], finger, hand), pin: one([1, 1], [4, 1], palm, { at: [10, 8], rows: [".###", "##+##", "#####", ".###", "..#"] }), person: one([1, 1], [4, 1], palm, { at: [10, 8], rows: [".###", ".###", "", "#####", "#####"] }),
  };
})();
function pixels(g: G, shape: CursorShape, px: number, t: number) {
  const on = new Map<string, string>(), key = (x: number, y: number) => `${x},${y}`, spot = (k: string) => k.split(",").map(Number), each = (f: (x: number, y: number, k: string) => void) => { for (const k of [...on.keys()]) { const [x, y] = spot(k); f(x, y, k); } };
  const step = Math.floor(t * 12), pressed = shape === "link" && step >= 7 && step < 10, by = pressed ? 1 : 0;
  for (const { at: [ax, ay], rows } of PIXELS[shape]) rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ".") on.set(key(ax + x + by, ay + y + by), c); }));
  if (shape === "busy") { // the sand runs down, then the glass is full again
    const n = Math.floor(t * 8), gone = new Set(["7,3", "6,3", "8,3", "7,4", "6,4", "8,4", "5,3", "9,3"].slice(0, n)), fell = new Set(["7,9", "6,9", "8,9", "5,9", "9,9", "7,8", "6,8", "8,8"].slice(0, n));
    each((_, y, k) => on.set(k, y === 2 || y === 10 ? "#" : y === 6 || fell.has(k) || (y < 6 && !gone.has(k)) ? "o" : "-"));
  } else if (shape === "working") { // the same glass, small
    const n = Math.floor(t * 8);
    each((x, y, k) => { if (x >= 9) on.set(k, y === 11 || (y < 11 ? n < (y === 9 ? 6 : 3) : n >= (y === 13 ? 2 : 5)) ? "o" : "-"); });
  } else if (!REST.includes(shape) && shape !== "unavailable" && !pressed) { // a gleam goes over it, a row of blocks at a time: on arrows, from the middle out
    const out = shape.startsWith("resize") || shape === "move";
    each((x, y, k) => { if (on.get(k) === "#" && (out ? Math.floor(Math.hypot(x - 7, y - 6.5)) : shape === "text" ? y - 2 : (x + y) >> 1) === step - 1) on.set(k, "g"); });
  }
  const edge = new Set<string>(), side = new Set<string>();
  each((x, y) => { for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) if (!on.has(key(x + dx, y + dy))) edge.add(key(x + dx, y + dy)); });
  if (!pressed) for (const k of [...edge, ...on.keys()]) { const [x, y] = spot(k), to = key(x + 1, y + 1); if (!on.has(to) && !edge.has(to)) side.add(to); } // pressed in, it has no side left
  const lit = step % 6 < 3, rows = (y: number) => `hsl(${300 - y * 6} 100% ${88 - y * 2.4}%)`, red = (y: number) => (lit ? `hsl(${350 - y} 100% ${80 - y * 1.6}%)` : `hsl(${350 - y} 80% ${58 - y * 1.4}%)`), size = px / 16;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const block = (k: string, colour: string) => { const [x, y] = spot(k), l = Math.round(x * size), u = Math.round(y * size); g.fillStyle = colour; g.fillRect(l, u, Math.round((x + 1) * size) - l, Math.round((y + 1) * size) - u); };
  for (const k of side) block(k, "#8a2be2");
  for (const k of edge) block(k, "#160a26");
  for (const [k, c] of on) { const y = spot(k)[1]; block(k, c === "+" ? "#160a26" : c === "g" ? "#ffffff" : c === "o" ? "#ffd447" : c === "-" ? "#4a2a73" : shape === "unavailable" ? red(y) : rows(y)); }
  g.restore();
}

/* ---------- painting ---------- */
const path = (p: Part) => {
  const one = new Path2D(p.d);
  if (!p.go?.length) return one;
  const m = new DOMMatrix(), all = new Path2D();
  for (const [dx, dy, deg = 0, x = 0, y = 0, size = 1] of [...p.go].reverse()) m.translateSelf(dx + x, dy + y).rotateSelf(deg).scaleSelf(size).translateSelf(-x, -y);
  all.addPath(one, m); return all;
};
/** Every part at once as one flat shape, `grow` wider all round. */
function stamp(g: G, parts: Part[], round: number, grow: number, sharp = false) {
  g.lineJoin = sharp ? "miter" : "round"; g.lineCap = sharp ? "square" : "round"; g.miterLimit = 3;
  for (const p of parts) {
    const at = path(p), size = (p.go ?? []).reduce((s, x) => s * (x[5] ?? 1), 1), w = (p.w === undefined ? round : p.w * size) + grow * 2;
    if (p.w === undefined) g.fill(at);
    if (w > 0) { g.lineWidth = w; g.stroke(at); }
  }
}
const sheet = (px: number) => { const c = document.createElement("canvas"); c.width = c.height = px; const g = c.getContext("2d")!; g.scale(px / 32, px / 32); return g; };
const lay = (g: G, c: HTMLCanvasElement) => g.drawImage(c, 0, 0, 32, 32);
const down = (...stops: string[]): Paint => (g) => { const l = g.createLinearGradient(6, 4, 18, 28); stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c)); return l; };
/** The whole rainbow, sliding along the shape once per loop. */
const flow: Paint = (g, t) => { const x = g.createLinearGradient(4, 2, 24, 30); for (let i = 0; i <= 12; i++) x.addColorStop(i / 12, `hsl(${(30 * i + 360 * t) % 360} 100% 60%)`); return x; };
const arc = (g: G, x: number, y: number, r: number, from: number, to: number, w: number, colour: string | CanvasGradient) => { g.beginPath(); g.arc(x, y, r, from, to); g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = colour; g.stroke(); };
/** A band of light that crosses the shape in the first half of the loop, then leaves it alone. */
const sheen = (g: G, t: number) => {
  const x = -8 + 66 * Math.min(1, t / 0.6), l = g.createLinearGradient(x - 7, 0, x + 3, 5);
  l.addColorStop(0, "rgba(92,200,255,0)"); l.addColorStop(0.6, "rgba(120,210,255,.95)"); l.addColorStop(1, "rgba(120,210,255,0)"); g.fillStyle = l; g.fillRect(0, 0, 32, 32);
};
const STARS = [[8.2, 9, 0.6], [10.5, 14, 0.9], [8.6, 19, 0.5], [14, 16.6, 0.7], [12.8, 11.4, 0.45], [17, 18, 0.5], [16.4, 22.4, 0.8], [21, 21, 0.6], [19.6, 25.2, 0.45], [13.2, 22, 0.5], [23.6, 17.8, 0.5], [13, 8, 0.5], [16, 13, 0.5], [16, 5.6, 0.5], [16, 26.6, 0.5], [6, 16, 0.5], [26.4, 16, 0.5]];
const stars = (g: G, t: number) => STARS.forEach(([x, y, s], i) => { g.globalAlpha = 0.45 + 0.55 * Math.max(0, Math.sin(TAU * (t + i * 0.37))); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.globalAlpha = 1; });
/** The light of a sign with a loose contact: a slow hum, and two short dips. */
const hum = (t: number) => (0.86 + 0.14 * Math.cos(TAU * t)) * (1 - 0.62 * near(t, 0.56, 0.06)) * (1 - 0.4 * near(t, 0.7, 0.05));
const CREAM = "#fff7ee", FUR = "#5a3b46", PINK = "#ff8fab";
/** The cat behind the arrow: it comes up, blinks, and goes down a little. */
function peek(g: G, t: number) {
  const at: Go = [0.6 - 1.4 * wave(t), 1.3 - 1.7 * wave(t)], body = put(CAT, at), shut = near(t, 0.62, 0.07) > 0;
  g.fillStyle = g.strokeStyle = FUR; stamp(g, body, 0.8, 1.1); g.fillStyle = g.strokeStyle = CREAM; stamp(g, body, 0.8, 0);
  g.strokeStyle = FUR; stamp(g, put([shut ? line("M19.5 22.4 H21.3 M24.5 22.4 H26.3", 0.9) : line("M20.4 21.9 V22.8 M25.4 21.9 V22.8", 1.7)], at), 0, 0);
  g.strokeStyle = PINK; stamp(g, put([line("M22.6 24.5 H23.2", 1.2)], at), 0, 0);
}

/* ---------- waiting ---------- */
type Spin = (g: G, x: number, y: number, r: number, t: number) => void;
/** A ring with a bright arc that stretches and catches up with itself, one smooth loop. */
const ring: Spin = (g, x, y, r, t) => {
  const w = r * 0.36, head = TAU * (2 * t) - Math.PI / 2, long = TAU * (0.34 + 0.2 * Math.sin(TAU * t)), from = "rgba(76,194,255,0)", to = "#4cc2ff";
  arc(g, x, y, r, 0, TAU, w + r * 0.28, "#ffffff"); arc(g, x, y, r, 0, TAU, w, "#15161a");
  const c = g.createConicGradient(head - long, x, y); c.addColorStop(0, from); c.addColorStop(long / TAU, to); c.addColorStop(Math.min(1, long / TAU + 0.08), to); c.addColorStop(1, from);
  arc(g, x, y, r, head - long, head, w, c);
};
/** How lit the i-th of n things in a circle is, as the light goes round. */
const lit = (t: number, i: number, n: number) => 1 - ((((t * n - i) % n) + n) % n) / n;
/** Dots in a circle, each lighting up in turn. */
const dots: Spin = (g, x, y, r, t) => {
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8 - Math.PI / 2, on = lit(t, i, 8), s = r * (0.15 + 0.13 * on), cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
    g.beginPath(); g.arc(cx, cy, s + r * 0.1, 0, TAU); g.fillStyle = "rgba(255,255,255,.95)"; g.fill();
    g.globalAlpha = 0.28 + 0.72 * on; g.beginPath(); g.arc(cx, cy, s, 0, TAU); g.fillStyle = "#2f7bff"; g.fill(); g.globalAlpha = 1;
  }
};
/** A flower of petals with a bright one travelling round. */
const petals: Spin = (g, x, y, r, t) => {
  g.beginPath(); g.arc(x, y, r * 1.34, 0, TAU); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(x, y, r * 1.2, 0, TAU); g.fillStyle = "#17181c"; g.fill();
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10 - Math.PI / 2;
    g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46); g.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9);
    g.lineCap = "round"; g.lineWidth = r * 0.24; g.strokeStyle = `hsl(${i * 36} 90% 64% / ${0.22 + 0.78 * lit(t, i, 10)})`; g.stroke();
  }
};
/** Bars that jump to music, in a six-sided frame the colours run around. */
const bars: Spin = (g, x, y, r, t) => {
  const hex = new Path2D(poly(6, x, y, r * 1.26)); g.lineJoin = "miter";
  g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = r * 0.36; g.stroke(hex); g.fillStyle = "#0b0b10"; g.fill(hex);
  const c = g.createConicGradient(TAU * t, x, y); for (let i = 0; i <= 12; i++) c.addColorStop(i / 12, `hsl(${i * 30} 100% 60%)`);
  g.strokeStyle = c; g.lineWidth = r * 0.22; g.stroke(hex);
  for (let i = 0; i < 4; i++) { const h = r * (0.44 + 0.66 * wave((i % 2 ? 2 : 3) * t + i * 0.29)); g.fillStyle = `hsl(${(i * 70 + 360 * t) % 360} 100% 62%)`; g.fillRect(x + (i * 0.36 - 0.67) * r, y + r * 0.56 - h, r * 0.26, h); }
};
/** Two tubes of light that turn against each other. */
const tubes: Spin = (g, x, y, r, t) => {
  arc(g, x, y, r * 0.86, 0, TAU, r * 1.1, "rgba(9,7,22,.72)");
  g.save(); g.shadowBlur = r * 0.9 * (g.getTransform().a || 1); // a blur is in real pixels, the rest in the grid's
  for (const [at, size, colour] of [[TAU * t, 1, "#ff3df0"], [-TAU * t + 1, 0.56, "#25e6ff"]] as const) {
    g.shadowColor = colour; arc(g, x, y, r * size, at, at + 4.1, r * 0.24, colour); arc(g, x, y, r * size, at, at + 4.1, r * 0.09, "#fff");
  }
  g.restore();
};
/** A small planet with a moon going round it, in front and then behind. */
const planet: Spin = (g, x, y, r, t) => {
  const a = TAU * t, mx = x + Math.cos(a) * r * 1.16, my = y + Math.sin(a) * r * 0.42;
  const moon = () => { g.beginPath(); g.arc(mx, my, r * 0.27, 0, TAU); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(mx, my, r * 0.19, 0, TAU); g.fillStyle = "#ffd98a"; g.fill(); };
  const half = (from: number) => { g.beginPath(); g.ellipse(x, y, r * 1.16, r * 0.42, 0, from, from + Math.PI); g.lineWidth = r * 0.12; g.strokeStyle = "rgba(214,196,255,.9)"; g.stroke(); };
  g.save(); g.translate(x, y); g.rotate(-0.35); g.translate(-x, -y);
  half(Math.PI); if (Math.sin(a) < 0) moon();
  g.beginPath(); g.arc(x, y, r * 0.84, 0, TAU); g.fillStyle = "#fff"; g.fill();
  const c = g.createRadialGradient(x - r * 0.3, y - r * 0.34, r * 0.06, x, y, r * 0.8); c.addColorStop(0, "#ffb3ec"); c.addColorStop(0.45, "#8b4dff"); c.addColorStop(1, "#1c1250");
  g.beginPath(); g.arc(x, y, r * 0.72, 0, TAU); g.fillStyle = c; g.fill();
  half(0); if (Math.sin(a) >= 0) moon();
  g.restore();
};
/** A round paw; each toe presses in turn. */
const paw: Spin = (g, x, y, r, t) => {
  g.beginPath(); g.arc(x, y, r * 1.26, 0, TAU); g.fillStyle = FUR; g.fill(); g.beginPath(); g.arc(x, y, r * 1.08, 0, TAU); g.fillStyle = CREAM; g.fill();
  g.fillStyle = PINK; for (const p of pads(x, y, r * 1.02, knead(t))) g.fill(new Path2D(p.d));
};

/* ---------- the eight ---------- */
type Look = {
  kit: Kit; /** how round the corners are, and how wide the edge is */ round: number; edge: number; sharp?: boolean; body: Paint; rim: Paint; ink: string; spin: Spin; no?: Paint; noInk?: string;
  /** what is drawn inside the body */ inside?: (g: G, t: number) => void; /** what is drawn behind the arrow */ behind?: (g: G, t: number) => void; shadow?: string;
  /** a tube of light: the edge glows and the middle is nearly empty */ glow?: boolean; /** a loop, in seconds */ loop: number;
};
const RED = down("#ff7b7b", "#e5243f"), LOOKS: Record<PackId, Look | null> = {
  "modern-black": { kit: modern, round: 2, edge: 1.35, body: down("#2a2c33", "#050507"), rim: "#ffffff", ink: "rgba(255,255,255,.75)", spin: ring, no: RED, inside: sheen, shadow: "rgba(0,0,0,.35)", loop: 2.2 },
  "soft-white": {
    kit: soft, round: 2.2, edge: 0.4, rim: "rgba(38,52,82,.5)", ink: "rgba(70,90,130,.5)", spin: dots, no: RED, shadow: "rgba(10,22,52,.6)", loop: 2.8,
    body: (g, t) => { const l = g.createLinearGradient(6, 4, 20, 28), w = wave(t); l.addColorStop(0, "#ffffff"); l.addColorStop(1, `rgb(${Math.round(227 - 80 * w)} ${Math.round(233 - 38 * w)} ${Math.round(243 + 12 * w)})`); return l; }, // blue comes into it as it breathes in
  },
  "studio-black": { kit: studio, round: 0.5, edge: 1.2, body: "#000000", rim: "#ffffff", ink: "#ffffff", spin: petals, shadow: "rgba(0,0,0,.4)", loop: 1.2 },
  "rgb-flow": { kit: rgb, round: 0, edge: 1.3, sharp: true, body: down("#1b1c24", "#050508"), rim: flow, ink: "rgba(255,255,255,.55)", spin: bars, shadow: "rgba(0,0,0,.5)", loop: 2.4 },
  "neon-glow": { kit: neon, round: 1.4, edge: 1.35, body: "rgba(12,8,30,.55)", rim: (g) => { const l = g.createLinearGradient(5, 3, 22, 28); l.addColorStop(0, "#ff5cf4"); l.addColorStop(0.5, "#b26bff"); l.addColorStop(1, "#2be8ff"); return l; }, ink: "#b79bff", spin: tubes, glow: true, loop: 3 },
  "pixel-3d": null,
  galaxy: { kit: galaxy, round: 1.2, edge: 1.1, body: (g) => { const l = g.createLinearGradient(5, 3, 23, 27); l.addColorStop(0, "#ff8bd8"); l.addColorStop(0.3, "#8a3ffc"); l.addColorStop(0.62, "#3a1c9c"); l.addColorStop(1, "#0f5fb8"); return l; }, rim: "#f3eaff", ink: "rgba(255,255,255,.9)", spin: planet, inside: stars, shadow: "rgba(20,4,60,.55)", loop: 2.6 },
  "cat-paw": { kit: cat, round: 2, edge: 1.2, body: down("#ffffff", "#ffe3ea"), rim: FUR, ink: PINK, spin: paw, no: down("#ffc2cd", "#ff8ca4"), noInk: FUR, behind: peek, shadow: "rgba(90,40,60,.3)", loop: 2.4 },
};
export const moves = (shape: CursorShape) => !REST.includes(shape);
export const loopOf = (id: PackId) => LOOKS[id]?.loop ?? 1.6;

/** One shape of a pack at a moment of its loop. Null for the pack made of blocks, which has its own way (pixels). */
export function formOf(id: PackId, shape: CursorShape, t = 0): Form | null {
  const k = LOOKS[id]?.kit;
  if (!k) return null;
  const small = () => about((k.small ?? k.arrow)(t), ...TIP, 0.74), resize = (deg: number): Form => ({ parts: turn([...(k.mid?.(t) ?? []), ...both(k.half(t))], deg), ink: k.halfInk && turn(both(k.halfInk(t)), deg) });
  switch (shape) {
    case "arrow": return { parts: k.arrow(t) };
    case "help": return { parts: [...small(), ...k.ask(t)] };
    case "working": return { parts: small() };
    case "busy": return { parts: [] };
    case "precision": return { parts: k.aim };
    case "text": return { parts: k.text(t) };
    case "pen": return k.pen;
    case "unavailable": return k.no(t);
    case "resize-vertical": return resize(0);
    case "resize-horizontal": return resize(90);
    case "resize-diagonal-1": return resize(-45);
    case "resize-diagonal-2": return resize(45);
    case "move": return { parts: [...four(k.arm(t)), ...(k.hub?.(t) ?? [])], ink: k.hubInk?.(t) };
    case "up": return { parts: k.up };
    case "link": return k.hand(t);
    case "pin": return { ...k.hand(0), over: k.place, hole: k.hole };
    case "person": return { ...k.hand(0), over: k.who };
  }
}
/** The point that clicks, on the 32 grid. */
export function hotOf(id: PackId, shape: CursorShape): [number, number] {
  const k = LOOKS[id]?.kit;
  if (!k) { const [x, y] = PIXELS[shape][0].hot; return [x * 2, y * 2]; }
  switch (shape) {
    case "arrow": case "help": case "working": return [6, 4];
    case "link": case "pin": case "person": return k.finger;
    case "pen": return [5, 27];
    case "up": return [16, 4];
    default: return [16, 16];
  }
}

/** Draw one shape of a pack, `px` pixels large, at a moment of its loop (0 up to 1). */
export function drawCursor(g: G, id: PackId, shape: CursorShape, px: number, t = 0) {
  const l = LOOKS[id], form = formOf(id, shape, t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, px, px); g.imageSmoothingEnabled = true;
  if (!l || !form) return pixels(g, shape, px, t);
  const k = px / 32, no = shape === "unavailable", still = !moves(shape), inside = no || (still && l.inside === sheen) ? undefined : l.inside;
  /** A flat shape on its own sheet, filled with a paint, and with what belongs inside it kept within its lines. */
  const cut = (parts: Part[], round: number, grow: number, paint: Paint, within?: Look["inside"]) => {
    const s = sheet(px);
    s.fillStyle = s.strokeStyle = "#000"; stamp(s, parts, round, grow, l.sharp);
    s.globalCompositeOperation = "source-in"; s.fillStyle = typeof paint === "string" ? paint : paint(s, t); s.fillRect(0, 0, 32, 32);
    if (within) { s.globalCompositeOperation = "source-atop"; within(s, t); }
    return s.canvas;
  };
  const layer = (parts: Part[]) => {
    const outer = cut(parts, l.round, l.edge, l.rim);
    g.save();
    if (l.glow) { // the light around the tube; drawn twice, so it reads as light and not as a shadow
      const on = still ? 1 : hum(t);
      g.globalAlpha = on; g.shadowBlur = 4.2 * on * k; g.shadowColor = "#e040ff"; lay(g, outer); g.shadowColor = "#37d9ff"; g.shadowBlur *= 0.5; lay(g, outer); g.shadowColor = "transparent";
      lay(g, cut(parts, l.round, l.edge * 0.72, "#ffffff")); lay(g, cut(parts, l.round, l.edge * 0.36, l.rim));
      g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; lay(g, cut(parts, l.round, 0, "#000"));
    } else { if (l.shadow) { g.shadowColor = l.shadow; g.shadowBlur = 2.2 * k; g.shadowOffsetY = 0.9 * k; } lay(g, outer); }
    g.restore();
    lay(g, cut(parts, l.round, 0, (no && l.no) || l.body, inside));
  };
  g.setTransform(k, 0, 0, k, 0, 0);
  if (shape === "arrow") l.behind?.(g, t);
  if (form.parts.length) layer(form.parts);
  if (form.ink) { g.fillStyle = g.strokeStyle = (no && l.noInk) || l.ink; stamp(g, form.ink, 0, 0, l.sharp); }
  if (form.over) layer(form.over);
  if (form.hole) lay(g, cut(form.hole, 0, 0, l.rim));
  if (shape === "busy") l.spin(g, 16, 16, 8.4, t);
  if (shape === "working") l.spin(g, 23.4, 23, 4.1, t);
}
