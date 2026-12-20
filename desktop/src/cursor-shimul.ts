/*
 * Shimul Flower: the red silk-cotton flower that opens on bare branches at the end of winter, and the white cotton that floats off the tree after it. The arrow is
 * a flower seen from the side, its green cup at the tip; waiting, one opens from the front and lets its cotton go. The pen is a designer's pen tool.
 * The brushes are in cursor-toon.ts, how a fine pack works in cursor-stuff.ts. Every movement is a whole number of turns per loop.
 */
import { dot, fill, line, n2, put, TAU, TIP, wave } from "./cursor-kit";
import type { G, Part, Spin } from "./cursor-kit";
import { across, at, ball, dice, disc, ease, glint, mould, noise, pane, type Around, type Body, type Fine } from "./cursor-stuff";
import { cel, edges, gleam, inked, kit, lamp, lit, onArrow, set, sway, tint, tones } from "./cursor-toon";

const BLOOM = tones("#8a0f1e", "#dc2a2a", "#ff9056"), WINE = tones("#7a0c2a", "#c8203f", "#ff7f96"), MAROON = "#3d0610", CREAM = "#fff1dc";
/** A thick petal, its narrow end at 0 0 and its round end `L` down, `W` wide. */
const petal = (L: number, W: number) => {
  const w = W / 2;
  return `M0 0 C${n2(w * 0.35)} ${n2(L * 0.18)} ${n2(w * 1.15)} ${n2(L * 0.42)} ${n2(w * 0.98)} ${n2(L * 0.78)} C${n2(w * 0.9)} ${n2(L * 0.98)} ${n2(w * 0.45)} ${n2(L)} 0 ${n2(L)} C${n2(-w * 0.45)} ${n2(L)} ${n2(-w * 0.9)} ${n2(L * 0.98)} ${n2(-w * 0.98)} ${n2(L * 0.78)} C${n2(-w * 1.15)} ${n2(L * 0.42)} ${n2(-w * 0.35)} ${n2(L * 0.18)} 0 0 Z`;
};

/* ---------- the waxy red of the petals, with fine veins and a sheen that crosses once a loop ---------- */
const waxy: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.6, 3.4, 0.5), T = red ? WINE : BLOOM;
  return edges(pane(parts, n, 0.6, MAROON, 0.55, (x, y, i, o, p) => {
    const l = lamp(h, n, i); cel(o, p, l + 0.05 * (noise(x * 0.5, y * 0.5, 32, 32) - 0.5), T, -0.1, 0.17);
    const a = Math.atan2(y - TIP[1], x - TIP[0]), r = Math.hypot(x - TIP[0], y - TIP[1]), v = Math.abs(((((a * 30) / TAU + 0.3 * Math.sin(r * 0.45)) % 1) + 1) % 1 - 0.5);
    tint(o, p, [130, 8, 24], 0.4 * (1 - ease(0.05, 0.11, v)) * ease(3, 7, r) * (1 - ease(0.1, 0.2, l)));
    tint(o, p, [255, 222, 186], 0.55 * gleam((x + y) / 60, t, 0.06) * ease(-0.02, 0.06, l));
    tint(o, p, [255, 255, 255], 0.4 * ease(0.17, 0.24, l) * (1 - ease(0.5, 0.9, d[i])));
  }), parts, n, 0.6, [CREAM, 1]);
};

/* ---------- the shapes ---------- */
const CALYX = "M6.5 4.5 C7.6 6 10 7.6 12.4 8.8 C11.6 10.6 10 11.8 8.4 12.8 C7.2 10.4 6.6 7.6 6.5 4.5 Z";
/** The three petals of the arrow: where each starts, which way it points, how long and wide. The two at the sides breathe. */
const PETALS = (t: number): [x: number, y: number, deg: number, L: number, W: number][] => { const s = 2.2 * Math.sin(TAU * t); return [[7.4, 10.4, -2 + s, 14.2, 5.4], [10.6, 8.2, -66 - s, 13.6, 5.2], [9.2, 9.6, -36, 15.8, 6.4]]; };
const SWAY = (t: number) => 1.4 * Math.sin(TAU * t);
const flowerArrow = (t: number): Part[] => put([fill(CALYX), ...PETALS(t).flatMap(([x, y, deg, L, W]) => set([fill(petal(L, W))], x, y, 1, deg))], sway(SWAY(t)));
/** A small flower of five petals, about 4 across. */
const FIVE: Part[] = [0, 72, 144, 216, 288].flatMap((deg) => set([fill(petal(2.2, 1.9))], 0, 0, 1, deg + 180));
/** The pen tool: a nib with its tip at 0 0, pointing up. */
const NIB = "M0 0 C1.2 -2.6 3.4 -5.6 3.6 -8.4 C3.7 -9.8 3 -10.8 2.2 -11.2 H-2.2 C-3 -10.8 -3.7 -9.8 -3.6 -8.4 C-3.4 -5.6 -1.2 -2.6 0 0 Z";
const shimulKit = kit({
  arrow: flowerArrow, hand: [3.5, 4.4, 13.1, 4.6], stem: 2.2, bob: (t) => 0.8 * Math.sin(TAU * t),
  head: [fill("M0 0 C1.6 2.4 4.6 4.8 6.6 6.2 C4.2 6.6 2 7.2 0 8.6 C-2 7.2 -4.2 6.6 -6.6 6.2 C-4.6 4.8 -1.6 2.4 0 0 Z")], bit: FIVE,
  cap: [fill("M-5.4 0.6 C-4.6 -1.8 -1.4 -2.4 0 -0.6 C1.4 -2.4 4.6 -1.8 5.4 0.6 C3 1.6 -3 1.6 -5.4 0.6 Z")],
  no: [line(dot(16, 16.4, 8.6), 2.9), line("M10.2 10.6 L21.8 22.2", 2.7)],
  pen: [...set([fill(NIB)], 5, 27, 1, 45), ...set([fill("M-2.6 -12 H2.6 V-15.4 H-2.6 Z")], 5, 27, 1, 45)],
});

/* ---------- what lives around it ---------- */
/** A tuft of silk cotton: a seed and its white hairs, which float it. */
const fluff = (g: G, x: number, y: number, k: number, deg: number, a = 1) => {
  if (a <= 0.02) return; g.globalAlpha = a;
  at(g, x, y, deg, k, k, () => {
    disc(g, 0, 0, 2.5, "rgba(255,255,255,.3)"); disc(g, 0, 0, 1.6, "rgba(255,255,255,.55)"); g.lineCap = "round";
    for (const [w, c] of [[0.85, "rgba(110,70,96,.4)"], [0.4, "#ffffff"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 14; i++) { const q = (TAU * i) / 14 + 0.3 * dice(i + 300), L = 2.1 + 1.3 * dice(i + 310); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.55 * Math.cos(q + 0.4), L * 0.55 * Math.sin(q + 0.4), L * Math.cos(q), L * Math.sin(q)); } g.stroke(); }
    disc(g, 0, 0, 0.6, "#5a3020");
  });
  g.globalAlpha = 1;
};
/** Tufts that leave from a place and float up and away: `n` of them, each a whole run per loop. */
const floating = (g: G, t: number, n: number, from: [number, number], to: [number, number], k: number, seed: number) => {
  for (let i = 0; i < n; i++) { const s = (t + i / n) % 1, q = dice(seed + i), x = from[0] + (to[0] - from[0]) * s + 1.6 * Math.sin(TAU * (s + q)), y = from[1] + (to[1] - from[1]) * s ** 0.8; fluff(g, x, y, k * (0.8 + 0.3 * q), 25 * Math.sin(TAU * (s + q)), Math.sin(Math.PI * s) ** 0.7); }
};
/** Its golden stamens, a bunch that pokes out of the flower along `deg`. */
const stamens = (g: G, x: number, y: number, deg: number, L: number, t: number, n = 7) => {
  for (const pass of [0, 1]) for (let i = 0; i < n; i++) {
    const a = ((deg + (i - (n - 1) / 2) * 7 + 3 * Math.sin(TAU * t + i)) * Math.PI) / 180, l = L * (0.8 + 0.3 * dice(i + 320)), X = x + l * Math.cos(a), Y = y + l * Math.sin(a);
    if (!pass) { g.strokeStyle = "rgba(61,6,16,.7)"; g.lineWidth = 0.8; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); disc(g, X, Y, 0.95, MAROON); }
    else { g.strokeStyle = "#ffe7a6"; g.lineWidth = 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); disc(g, X, Y, 0.6, i % 2 ? "#ffd24a" : "#ffb53a"); }
  }
};
/** The green cup at the tip, and the line where the middle petal lies over the others. */
const cup = (g: G, t: number) => {
  const [x, y, deg, L, W] = PETALS(t)[2];
  at(g, ...TIP, SWAY(t), 1, 1, () => {
    g.translate(-TIP[0], -TIP[1]);
    at(g, x, y, deg, 1, 1, () => { g.strokeStyle = "rgba(61,6,16,.7)"; g.lineWidth = 0.45; g.lineJoin = "round"; g.stroke(new Path2D(petal(L, W))); });
    for (const [u, v, d, l, w] of PETALS(t)) at(g, u, v, d, 1, 1, () => { g.strokeStyle = "rgba(255,170,120,.85)"; g.lineWidth = 0.55; g.lineCap = "round"; g.beginPath(); g.moveTo(w * 0.36, l * 0.84); g.quadraticCurveTo(0, l * 1.02, -w * 0.36, l * 0.84); g.stroke(); }); // the lips of the petals curl back
    stamens(g, 10.4, 10.2, 51, 7.4, t);
    inked(g, CALYX, across(g, 6.5, 4.5, 11.6, 11, "#c2dc72", "#73902f", "#3a4a16"), "#1e2408", 0.4);
    g.strokeStyle = "rgba(230,240,190,.75)"; g.lineWidth = 0.5; g.lineCap = "round"; g.beginPath(); g.moveTo(7.4, 6.6); g.quadraticCurveTo(8.2, 8.4, 9.8, 9.4); g.stroke();
  });
};
/** A shimul from the front: five thick petals round a ring of stamens. Five petals look the same after a fifth of a turn, so it turns that far each loop. */
function flower(g: G, x: number, y: number, k: number, t: number, open = 1) {
  at(g, x, y, 72 * t, k, k, () => {
    const L = 10.6 * open, ps = [0, 72, 144, 216, 288].map((d) => { const m = new DOMMatrix().rotateSelf(d + 180), p = new Path2D(); p.addPath(new Path2D(petal(L, 5.1)), m); return p; });
    g.lineJoin = "round"; g.strokeStyle = CREAM; g.lineWidth = 2.4; for (const p of ps) g.stroke(p);
    g.strokeStyle = MAROON; g.lineWidth = 1.2; for (const p of ps) g.stroke(p);
    g.fillStyle = ball(g, 0, 0, L, [0, "#5e0816"], [0.32, "#b81c28"], [0.72, "#ec3a2c"], [1, "#ff8a4c"]); for (const p of ps) g.fill(p);
    g.strokeStyle = "rgba(255,214,170,.55)"; g.lineWidth = 0.5; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < 5; i++) { const a = ((i * 72 - 90 - 10) * Math.PI) / 180; g.moveTo(3.6 * Math.cos(a), 3.6 * Math.sin(a)); g.lineTo(L * 0.86 * Math.cos(a), L * 0.86 * Math.sin(a)); } g.stroke();
    g.strokeStyle = "rgba(110,6,22,.55)"; g.lineWidth = 0.35; g.beginPath(); for (let i = 0; i < 5; i++) for (const s of [-8, 8]) { const a = ((i * 72 - 90 + s) * Math.PI) / 180; g.moveTo(2.8 * Math.cos(a), 2.8 * Math.sin(a)); g.lineTo(L * 0.7 * Math.cos(a), L * 0.7 * Math.sin(a)); } g.stroke();
    g.strokeStyle = "rgba(255,170,120,.85)"; g.lineWidth = 0.55; g.beginPath(); for (let i = 0; i < 5; i++) at(g, 0, 0, i * 72 + 180, 1, 1, () => { g.moveTo(1.8, L * 0.84); g.quadraticCurveTo(0, L * 1.02, -1.8, L * 0.84); }); g.stroke();
    disc(g, 0, 0, 3, MAROON); disc(g, 0, 0, 2.3, "#7a1424");
    for (let i = 0; i < 20; i++) { const a = (i * 18 * Math.PI) / 180, l = 3.6 + 1.8 * dice(500 + (i % 4)), X = l * Math.cos(a), Y = l * Math.sin(a); g.strokeStyle = "#ffe7a6"; g.lineWidth = 0.35; g.beginPath(); g.moveTo(0.6 * Math.cos(a), 0.6 * Math.sin(a)); g.lineTo(X, Y); g.stroke(); disc(g, X, Y, 0.55, MAROON); disc(g, X, Y, 0.36 + 0.14 * wave(2 * t + (i % 4) / 4), i % 2 ? "#ffd24a" : "#ffb53a"); }
    disc(g, 0, 0, 0.8, "#ffd24a");
  });
}
const bloom: Spin = (g, x, y, r, t) => {
  const k = r / 8.4, big = r > 6;
  if (big) for (let q = 0; q < 5; q++) { const s = (t + q / 5) % 1, a = TAU * (q / 5) + Math.PI * s - Math.PI / 2, R = (6.5 + 6.6 * s) * k; fluff(g, x + R * Math.cos(a), y + R * Math.sin(a) - 2 * s, 0.8, 30 * Math.sin(TAU * (s + q / 5)), Math.sin(Math.PI * s) ** 0.8); }
  lit(g, "rgba(255,120,60,.55)", 2 * k, () => flower(g, x, y, k * (big ? 0.84 : 0.9), t, 0.94 + 0.06 * wave(t)));
};

const behind: Around = (g, shape, t) => { if (shape === "arrow") floating(g, t, 2, [22, 13], [27.4, 4.6], 0.62, 340); };
const front: Around = (g, shape, t) => {
  onArrow(g, shape, () => cup(g, t));
  if (shape === "arrow") floating(g, t + 0.5, 2, [18.4, 21.4], [26.6, 15.6], 0.7, 360);
  else if (shape === "link") { flower(g, 22.6, 24.6, 0.34, t); floating(g, t, 2, [15.4, 5.6], [22, 1.8], 0.56, 380); }
  else if (shape === "text") fluff(g, 20.6, 13.6 - 1.2 * Math.sin(TAU * t), 0.52, 20 * Math.sin(TAU * t));
  else if (shape === "unavailable") { flower(g, 16, 7.6, 0.24, t); }
  else if (shape === "move") lit(g, "rgba(255,120,60,.5)", 1.2, () => flower(g, 16, 16, 0.3, t));
  else if (shape === "pen") at(g, 5, 27, 45, 1, 1, () => { // the pen tool's slit and hole, and the curve it draws
    g.strokeStyle = MAROON; g.lineWidth = 0.6; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -1.4); g.lineTo(0, -6.2); g.stroke(); disc(g, 0, -7, 1, MAROON); disc(g, 0, -7, 0.5, CREAM);
  });
  if (shape === "pen") { g.lineCap = "round"; for (const [w, c] of [[1.9, MAROON], [1.1, "#ffd24a"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(8.6, 29.4); g.bezierCurveTo(14, 30, 20, 26.6, 23, 20.4); g.stroke(); } g.strokeStyle = MAROON; g.lineWidth = 0.7; g.beginPath(); g.moveTo(18.6, 17.6); g.lineTo(27.4, 23.2); g.stroke(); for (const [u, v] of [[18.6, 17.6], [27.4, 23.2]]) { disc(g, u, v, 1.3, MAROON); disc(g, u, v, 0.85, "#ffd24a"); } inked(g, "M21.9 19.3 H24.1 V21.5 H21.9 Z", CREAM, MAROON, 0.35); }
  if (shape === "busy" || shape === "working") return;
  if (shape === "pin" || shape === "person" || shape === "help") glint(g, 27.4, 6.4, 1.3 * wave(t) + 0.2, 0, "#ffd24a");
};

export const SHIMUL = {
  shimul: { kit: shimulKit, loop: 2.4, body: waxy, ink: "rgba(61,6,16,.75)", hole: "#ffd24a", shadow: "rgba(90,10,20,.3)", spin: bloom, behind, front },
} satisfies Record<string, Fine>;
