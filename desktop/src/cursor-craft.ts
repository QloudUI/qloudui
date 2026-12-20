/*
 * Fine cursor packs made by hand: wet paint, a church window, needle and thread, brass gears, shiny stickers, a comic, balloons and a mirror
 * ball. How a fine pack works is in cursor-stuff.ts. Every movement is a whole number of turns per loop, so no pack has a seam.
 */
import { dot, fill, four, lay, line, n2, poly, put, star, TAU, tap, tick, TIP, turn, wave } from "./cursor-kit";
import type { G, Go, Kit, Part, Spin } from "./cursor-kit";
import { across, at, ball, clamp, dice, disc, dye, ease, glint, glove, knuckles, lean, mould, noise, once, pane, pen, ramp, shine, size, step, stitchRing, trim, TURN, type Around, type Body, type Fine } from "./cursor-stuff";

const bead = (x: number, y: number, r: number) => fill(dot(x, y, Math.max(0.05, r)));
const still = (parts: Part[]) => () => parts;
const sway = (deg: number, grow = 1): Go => [0, 0, deg, TIP[0], TIP[1], grow];
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/* ---------- 13. Paint Splash: wet, shiny, in five colours that flow round each other. It drips ---------- */
const POTS = ["#ff4f5e", "#ffc22e", "#14c9b8", "#3d5bff", "#ff5fb0"].map(rgb), REDS = ["#ff2d3f", "#c40d2b", "#ff6a55", "#e0183a", "#ff8f7a"].map(rgb);
/** Which of the five paints is at a place, with a soft line where two meet. */
function pot(v: number, o: Uint8ClampedArray, p: number, pots: number[][], more: number, lit: number) { const k = (((v % 5) + 5) % 5), i = k | 0, m = ease(0.84, 1, k - i), a = pots[i], b = pots[(i + 1) % 5]; for (let c = 0; c < 3; c++) o[p + c] = (a[c] + (b[c] - a[c]) * m) * lit + more; o[p + 3] = 255; }
const wet: Body = (parts, t, red, n) => {
  const { h } = mould(parts, n, 1.2, 2.8, 0.5);
  return pane(parts, n, 1.2, red ? "#5c0516" : "#2a1a4e", 0.5, (x, y, i, o, p) => {
    const u = x + 2.4 * Math.sin(0.27 * y + TAU * t) + 1.3 * Math.sin(0.5 * y - TAU * t), v = y + 2.2 * Math.sin(0.31 * x - TAU * t), [lx, ly] = lean(h, n, i);
    pot(9 * noise(u * 0.15 + 5, v * 0.15 + 2, 64, 64), o, p, red ? REDS : POTS, 215 * shine(lx, ly, 2.6, 26) + 70 * shine(lx, ly, 2.6, 22, 0.5, 0.6), 0.72 + 0.34 * shine(lx, ly, 2.2, 1));
  });
};
/** A drip that grows out of an edge, lets its drop go, and draws back. */
const drip = (x: number, y: number, long: number, w: number, t: number): Part[] => { const s = t % 1, l = long * (0.35 + 0.65 * ease(0, 0.62, s) * (1 - ease(0.66, 0.96, s))); return [line(`M${x} ${y} V${n2(y + l)}`, w), bead(x, y + l, w * 0.62)]; };
const paintKit: Kit = {
  arrow: (t) => [fill("M6.8 4.8 C6.6 10 7.2 16 7.4 20.4 C8 22 9.6 21.4 10.8 20 C12.4 18.4 15 17.8 18.6 17.6 C21.2 17.6 22.4 16.4 20.6 14.8 C16 11.4 11.4 8 6.8 4.8 Z"), ...drip(8.7, 19, 6.4, 2, t), ...drip(13, 17.4, 8.6, 2.3, t + 0.36), ...drip(17.6, 16.6, 5, 1.9, t + 0.7)], small: still([fill("M6.8 4.8 C6.6 10 7.2 16 7.4 20.4 C8 22 9.6 21.4 10.8 20 C12.4 18.4 15 17.8 18.6 17.6 C21.2 17.6 22.4 16.4 20.6 14.8 C16 11.4 11.4 8 6.8 4.8 Z"), line("M13 17 V21", 2.2)]),
  hand: (t) => ({ parts: [...glove(3.5, 4, 12.6, 4.6), ...drip(15.2, 25.6, 3.4, 1.8, t), ...drip(19.6, 25.6, 2.6, 1.6, t + 0.45)], ink: knuckles(3.5, 12.6, 0.65) }), finger: [13, 4],
  half: (t) => [fill("M16 3.8 C18 6.4 21 8.6 21.4 10.6 C21.6 12.4 19.2 12.6 18 12 V16 H14 V12 C12.8 12.6 10.4 12.4 10.6 10.6 C11 8.6 14 6.4 16 3.8 Z"), bead(16, 15.6 + 0.6 * Math.sin(TAU * t), 2.5)], arm: still([fill("M16 3.8 C17.4 6 19.6 7.4 19.8 9 C19.8 10.4 18.2 10.4 17.4 10 V15 H14.6 V10 C13.8 10.4 12.2 10.4 12.2 9 C12.4 7.4 14.6 6 16 3.8 Z")]), hub: (t) => [bead(16, 16, 3.2 + 0.4 * Math.sin(TAU * t))],
  text: (t) => [line("M16 6.6 V23.4", 2.3), line("M11.8 6 C14 7 18 7 20.2 6", 2.3), line("M11.8 25.4 C14 24.4 18 24.4 20.2 25.4", 2.3), ...drip(19.6, 6, 4.4, 1.5, t), bead(16, 12 + 4 * wave(t), 1.9)],
  aim: [...four([line("M16 5.6 V11.2", 1.9), bead(16, 11.6, 1.2)]), bead(16, 16, 1)], no: (t) => ({ parts: [line(dot(16, 15, 8.6), 3), line("M10.2 9.2 L21.8 20.8", 3), ...drip(11.6, 22, 5, 1.8, t), ...drip(18.8, 23, 6, 2, t + 0.5)] }),
  pen: { parts: [fill("M5 27 C5.4 22.6 7.4 19.6 11 18 C13.4 17.6 15 19.2 14.4 21.4 C12.8 25 9.4 26.8 5 27 Z"), line("M13.8 18.4 L24.4 7.8", 3.2)] }, up: [fill("M16 3.8 C18.6 8 23.6 11.4 24 14.4 C24.2 16.8 21 17 18.8 16.2 V26.4 C18.8 28.8 13.2 28.8 13.2 26.4 V16.2 C11 17 7.8 16.8 8 14.4 C8.4 11.4 13.4 8 16 3.8 Z")],
  ask: (t) => [line("M22.2 12.8 C22 9 28.4 9 28.2 12.8 C28 15.4 25 15.2 25 18", 2.5), bead(25, 21.4 + 2 * ease(0.3, 0.7, t) * (1 - ease(0.86, 1, t)), 1.6)], place: [fill("M25.2 29.6 C24.2 26 20.4 24.6 20.4 20.8 A4.8 4.8 0 0 1 30 20.8 C30 24.6 26.2 26 25.2 29.6 Z")], hole: [bead(25.2, 20.8, 1.7)], who: [bead(25.2, 19.2, 2.8), fill("M20.4 29 C20 25.4 22.2 23.8 25.2 23.8 C28.2 23.8 30.4 25.4 30 29 Z")],
};
/** Drops on their way down from the arrow's drips. */
const drops: Around = (g, shape, t) => { if (shape === "arrow") for (const [x, y, off, c] of [[8.7, 24.4, 0, 0], [13, 24.6, 0.36, 3], [17.6, 21.6, 0.7, 4]] as const) { const s = ((t + off) % 1 - 0.66) / 0.3; if (s > 0 && s < 1) { const Y = y + 6 * s * s, k = 1 - ease(0.7, 1, s); disc(g, x, Y, 1.5 * k, "#2a1a4e"); disc(g, x, Y, 1.1 * k, `rgb(${POTS[c]})`); disc(g, x - 0.35, Y - 0.4, 0.3 * k, "#ffffff"); } } };
const stirred: Spin = (g, x, y, r, t) => { // five paints being stirred, with a wobbling edge, and drops flung off it
  const R = r * 1.1, edge = (a: number) => R * (1 + 0.07 * Math.sin(5 * a + TAU * t) + 0.05 * Math.sin(3 * a - TAU * t * 2));
  for (let i = 0; i < 6; i++) { const s = (t + i / 6) % 1, a = TAU * (dice(i + 30) + 0.12 * s), far = R * (0.95 + 0.5 * Math.sin(Math.PI * Math.min(1, s * 1.3))), k = r * 0.15 * (1 - ease(0.7, 1, s)); disc(g, x + far * Math.cos(a), y + far * Math.sin(a), k + 0.28, "#2a1a4e"); disc(g, x + far * Math.cos(a), y + far * Math.sin(a), k, `rgb(${POTS[i % 5]})`); }
  lay(g, dye(Math.min(176, size(g)), (px, py, _i, o, p) => {
    const dx = px - x, dy = py - y, far = Math.hypot(dx, dy), a = Math.atan2(dy, dx), e = edge(a), k = far / e; if (k > 1.07) return;
    if (k > 1) { o[p] = 42; o[p + 1] = 26; o[p + 2] = 78; o[p + 3] = 255 * (1 - ease(1.04, 1.07, k)); return; }
    const slope = k ** 3 * 0.9, lx = (dx / (far || 1)) * slope, ly = (dy / (far || 1)) * slope; pot((a / TAU) * 10 + 4.4 * Math.sqrt(k) + 0.5 * Math.sin(3 * a + 5 * k + TAU * t) - 5 * t, o, p, POTS, 200 * shine(lx, ly, 1.5, 34) + 60 * ease(0.82, 0.98, k) * clamp(Math.cos(a - 0.9)), 0.78 + 0.3 * shine(lx, ly, 1.4, 1));
  }));
};

/* ---------- 14. Stained Glass: coloured panes in lead, lit from behind by a light that walks past ---------- */
const JEWELS = ["#d92344", "#1f52d6", "#f2a51d", "#118a5c", "#7a2bc4", "#12a5c9", "#ef6a2a", "#e84a8f"].map(rgb);
const panes = (parts: Part[], n: number, tall: number) => once(`panes ${tall}`, n, parts, () => { // which pane each pixel is in, and how far from the lead
  const S = 4.3, id = new Uint16Array(n * n), far = new Float32Array(n * n), cell = (i: number, j: number) => [(i + 0.5 + 0.8 * (dice(i * 13 + j * 57) - 0.5)) * S, (j + 0.5 + 0.8 * (dice(i * 29 + j * 31 + 7) - 0.5)) * S * tall];
  for (let k = 0; k < id.length; k++) { const x = ((k % n) + 0.5) * (32 / n), y = (((k / n) | 0) + 0.5) * (32 / n), ci = Math.floor(x / S), cj = Math.floor(y / S / tall); let a = 1e9, b = 1e9, ax = 0, ay = 0, bx = 0, by = 0; for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) { const [X, Y] = cell(i, j), q = (x - X) ** 2 + (y - Y) ** 2; if (q < a) { b = a; bx = ax; by = ay; a = q; ax = X; ay = Y; id[k] = ((i + 40) * 7 + (j + 40) * 13) % 997; } else if (q < b) { b = q; bx = X; by = Y; } } far[k] = (b - a) / (2 * Math.hypot(bx - ax, by - ay) || 1); }
  return { id, far };
});
const church: Body = (parts, t, red, n) => {
  const { d } = mould(parts, n, 0.6, 2, 0.3), { id, far } = panes(parts, n, 1.25);
  return trim(parts, n, 0.6, dye(n, (x, y, i, o, p) => {
    const k = id[i], c = red ? JEWELS[[0, 6, 0, 7][k % 4]] : JEWELS[k % 8], sun = Math.max(0, 1 - Math.abs((((x + y * 0.6) / 52 - t * 1.0 + 2) % 1) - 0.5) * 3.2), l = 0.98 + 0.5 * sun + 0.14 * Math.sin(TAU * (t + dice(k))) + 0.2 * (noise(x * 1.4, y * 0.5, 64, 64) - 0.5), lead = 1 - ease(0.2, 0.42, Math.min(far[i], d[i] - 0.1));
    for (let q = 0; q < 3; q++) o[p + q] = (c[q] * l + 64 * sun * sun) * (1 - lead) + [34, 28, 40][q] * lead; o[p + 3] = 255;
  }, once("near 0.6", n, parts, () => d.map((v, i) => v || (d[i + 1] || d[i - 1] || d[i + n] || d[i - n] ? 0.01 : 0)))), "#16111c", 0.72);
};
const glassKit: Kit = {
  arrow: still([fill("M6.2 4.2 C6.4 11 6 17.4 8 24.6 C9.6 21 11 19.2 13 18.6 C13.6 22 15 25 18.4 27.6 C19.4 24.4 18.8 21 17 17.8 C19.4 17 22 17 25 17.4 C19.6 12 13 8 6.2 4.2 Z")]), small: still([fill("M6.2 4.2 C6.4 11 6 17.4 8 24.6 C10 19.6 15 16.6 25 17.4 C19.6 12 13 8 6.2 4.2 Z")]),
  hand: () => ({ parts: [fill("M11.2 8 C11.2 6 12 4.6 13 3.8 C14 4.6 14.8 6 14.8 8 V13.4 C15 12.4 15.8 11.8 16.8 11.2 C17.8 11.8 18.4 12.6 18.4 14 C18.8 13.2 19.6 12.6 20.4 12.2 C21.4 12.8 22 13.6 22 15 C22.4 14.4 23.2 14 23.8 13.6 C25.2 14.6 25.8 15.8 25.8 17.6 C25.8 22.4 24.6 25.4 22 28.4 H13.6 C12 24.6 9 21.6 6.4 17.8 C7.6 15.8 9.4 15.8 11.2 17.6 Z")], ink: [line("M14.8 14 V18 M18.4 14.8 V18.4 M22 15.8 V18.8", 0.75)] }), finger: [13, 4],
  half: (t) => put([fill("M16 3.6 C17.6 6.4 22 8.4 22.4 12.8 C20.4 11.4 18.6 11.6 17.8 12.8 V16 H14.2 V12.8 C13.4 11.6 11.6 11.4 9.6 12.8 C10 8.4 14.4 6.4 16 3.6 Z")], [0, 0.6 * Math.sin(TAU * t)]), arm: still([fill("M16 3.6 C17.2 6 20 7.4 20.4 10.6 C18.8 9.8 17.6 10.2 17.4 11.4 L17 15 H15 L14.6 11.4 C14.4 10.2 13.2 9.8 11.6 10.6 C12 7.4 14.8 6 16 3.6 Z")]), hub: (t) => turn([fill("M16 12 L20 16 L16 20 L12 16 Z")], 90 * t),
  text: still([fill("M10.4 4.6 H21.6 C21.4 7.4 18.4 8 18 10.6 V21.4 C18.4 24 21.4 24.6 21.6 27.4 H10.4 C10.6 24.6 13.6 24 14 21.4 V10.6 C13.6 8 10.6 7.4 10.4 4.6 Z")]), aim: [...four([fill("M16 4 C17.4 6.6 17.4 10 16 12.6 C14.6 10 14.6 6.6 16 4 Z")]), bead(16, 16, 0.9)],
  no: () => ({ parts: [line("M16 6.2 C21 6.2 25.8 11 25.8 16 C25.8 21 21 25.8 16 25.8 C11 25.8 6.2 21 6.2 16 C6.2 11 11 6.2 16 6.2 Z", 3.2), line("M9.8 9.8 L22.2 22.2", 3.2)] }), pen: { parts: [fill("M4.8 27.2 C6 23 7.4 20.2 8.4 17.6 C13 14.4 18 9.6 22.6 4.8 C24.8 5.4 26.6 7.2 27.2 9.4 C22.4 14 17.6 19 14.4 23.6 C11.8 24.6 9 26 4.8 27.2 Z")] },
  up: [fill("M16 3.6 C18 8 24.6 10.6 25.2 17 C22.6 15 19.8 15 18.8 17 V28 H13.2 V17 C12.2 15 9.4 15 6.8 17 C7.4 10.6 14 8 16 3.6 Z")], ask: still([line("M21.8 13.4 C21.6 8.8 28.8 8.8 28.6 13.2 C28.4 15.8 25.2 15.4 25.2 19", 2.6), fill("M25.2 20.6 L27 22.6 L25.2 24.6 L23.4 22.6 Z")]),
  place: [fill("M25.2 30.4 C24.2 26.6 20 25 20 20.8 C20.4 17.8 23.4 17.4 25.2 15.8 C27 17.4 30 17.8 30.4 20.8 C30.4 25 26.2 26.6 25.2 30.4 Z")], hole: [fill("M25.2 18.8 L27.2 21 L25.2 23.2 L23.2 21 Z")], who: [bead(25.2, 19, 2.9), fill("M20.2 29.2 C20.2 25.6 23 24.8 25.2 22.8 C27.4 24.8 30.2 25.6 30.2 29.2 Z")],
};
const rose: Spin = (g, x, y, r, t) => { // a rose window: rings of petals, the light walking round it
  const R = r * 1.34, N = r > 6 ? 12 : 8, ring = (k: number, n: number, from: number, to: number, wide: number, hue: number, way: number, same: number) => { for (let i = 0; i < n; i++) { const a = (360 / n) * (i + way * same * t), /* its colours repeat after `same` petals, and that's how far it turns */ sun = Math.max(0, Math.cos((TAU * a) / 360 - TAU * t * (way > 0 ? 1 : -1))) ** 2, c = JEWELS[((i % same) * hue + k) % 8]; at(g, x, y, a, 1, 1, () => { const p = new Path2D(`M0 ${-from} C${wide} ${-from - (to - from) * 0.35} ${wide} ${-from - (to - from) * 0.78} 0 ${-to} C${-wide} ${-from - (to - from) * 0.78} ${-wide} ${-from - (to - from) * 0.35} 0 ${-from} Z`); g.fillStyle = `rgb(${c.map((v) => Math.min(255, v * (0.72 + 0.6 * sun) + 120 * sun ** 2) | 0)})`; g.fill(p); g.strokeStyle = "#16111c"; g.lineWidth = r * 0.085; g.stroke(p); }); } };
  g.save(); g.shadowColor = "rgba(255,190,90,.65)"; g.shadowBlur = (2.6 * size(g)) / 32; disc(g, x, y, R, "#16111c"); g.restore(); disc(g, x, y, R * 0.93, ball(g, x, y, R, [0, "#ffd77a"], [0.5, "#2a4fb8"], [1, "#2b1652"]));
  ring(0, N, R * 0.5, R * 0.93, R * 0.22, 3, 1, 4); ring(2, N / 2, R * 0.14, R * 0.56, R * 0.22, 5, -1, 2); disc(g, x, y, R * 0.17, "#16111c"); disc(g, x, y, R * 0.11, "#ffe49a"); g.strokeStyle = "#16111c"; g.lineWidth = r * 0.12; g.beginPath(); g.arc(x, y, R * 0.95, 0, TAU); g.stroke();
};

/* ---------- 15. Embroidery: satin stitch on felt. A needle sews the edge, and a daisy while you wait ---------- */
const SILK = ramp([0, "#b8321f"], [0.35, "#ea6a35"], [0.7, "#f7a83f"], [1, "#ffd87a"]), WOOL = ramp([0, "#7d1026"], [0.5, "#c4213a"], [1, "#f0667a"]);
const sewn: Body = (parts, t, red, n) => {
  const tone = red ? WOOL : SILK, cloth = once(`satin ${red}`, n, parts, () => dye(n, (x, y, _i, o, p) => { // threads side by side, each with light on top, ends in rows that don't line up
    const u = x * 0.82 + y * 0.57, v = (y * 0.82 - x * 0.57) / 0.62, row = Math.floor(v), f = v - row, end = Math.abs((((u + 3.1 * dice(row * 7 + 500)) / 4.2) % 1) - 0.5), s = step(clamp(0.16 + 0.58 * Math.sin(Math.PI * f) + 0.16 * (dice(row + 900) - 0.5) + (x + y) / 110)), dark = end > 0.47 ? 0.8 : 1; for (let c = 0; c < 3; c++) o[p + c] = tone[s + c] * dark; o[p + 3] = 255;
  }));
  return stitchRing(trim(parts, n, 1.3, cloth, red ? "#ffe0dc" : "#fff4df", 1.25), parts, n, 1.3, red ? "#c4213a" : "#1f7a74", -t * 2.2);
};
const daisy = (g: G, x: number, y: number, r: number, deg: number, petals = 8, shown = petals) => { for (let i = 0; i < shown; i++) at(g, x, y, deg + (360 / petals) * i, r / 5, r / 5, () => { g.lineCap = "round"; for (const [dx, w, c] of [[0, 2.6, "#23646a"], [0, 1.9, "#ffffff"], [-0.42, 0.5, "#cfe6e4"], [0.42, 0.5, "#e9f5f3"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(dx * 0.5, -1.5); g.lineTo(dx, -4.3); g.stroke(); } }); disc(g, x, y, r * 0.34, "#23646a"); disc(g, x, y, r * 0.27, "#ffc531"); for (let i = 0; i < 5; i++) disc(g, x + r * 0.13 * Math.cos(i * 1.26), y + r * 0.13 * Math.sin(i * 1.26), r * 0.055, "#d98a10"); };
/** A needle, its eye at x y, pointing along `deg`, with a thread behind it. */
const needle = (g: G, x: number, y: number, deg: number, long: number) => at(g, x, y, deg, long / 9, long / 9, () => { g.lineCap = "round"; g.strokeStyle = "#2e3a48"; g.lineWidth = 1.7; g.beginPath(); g.moveTo(0, 0); g.lineTo(8.6, 0); g.stroke(); g.strokeStyle = "#f4f8fb"; g.lineWidth = 0.9; g.stroke(); g.strokeStyle = "#2e3a48"; g.lineWidth = 0.35; g.beginPath(); g.moveTo(0.3, 0); g.lineTo(1.7, 0); g.stroke(); });
const sewnKit: Kit = {
  arrow: still([fill("M7.8 6 L8.8 21.6 L12.6 18.4 L15.2 24.4 L18.6 22.8 L16 17 L20.8 16 Z")]), small: still([fill("M7.8 6 L8.8 21.6 L13.4 17.4 L20.8 16 Z")]), hand: () => ({ parts: glove(3.2, 5, 13.2, 4.4), ink: knuckles(3.2, 13.2, 0.55) }), finger: [13, 5],
  half: (t) => put([fill("M16 5.4 L20.8 11.2 H17.8 V16 H14.2 V11.2 H11.2 Z")], [0, 0.6 * Math.sin(TAU * t)]), arm: still([fill("M16 5.6 L19.2 9.4 H17.2 V14.6 H14.8 V9.4 H12.8 Z")]), text: still([line("M16 7.4 V24.6", 2.2), line("M12.6 6.6 H19.4 M12.6 25.4 H19.4", 2)]),
  aim: [...four([line("M16 6 V11.6", 1.5)]), bead(16, 16, 0.8)], no: () => ({ parts: [line(dot(16, 16, 8.5), 2.6), line("M10.6 10.6 L21.4 21.4", 2.6)] }), pen: { parts: [fill("M6.4 25.8 L8.4 20.2 L12 23.8 Z"), line("M11.8 20.4 L22.2 10", 3.6)] }, up: [fill("M16 5.4 L22.8 13.2 H18.4 V26.4 H13.6 V13.2 H9.2 Z")],
  ask: still([line("M22.4 13 C22.4 9.8 28 9.8 28 13 C28 15.2 25.2 15.2 25.2 18", 1.9), bead(25.2, 22, 1)]), place: [fill("M25.2 28.4 L21.6 22.6 A4 4 0 1 1 28.8 22.6 Z")], who: [bead(25.2, 19.8, 2.2), fill("M21.6 28 C21.6 25.4 23 24.4 25.2 24.4 C27.4 24.4 28.8 25.4 28.8 28 Z")],
};
const sewing: Around = (g, shape, t) => {
  if (shape === "arrow") { const a = TAU * t, x = 22.6 + 1.7 * Math.sin(a), y = 22.6 + 1.2 * Math.cos(a); g.strokeStyle = "#1f7a74"; g.lineWidth = 0.6; g.lineCap = "round"; g.beginPath(); g.moveTo(17.6, 23.8); g.bezierCurveTo(19 + Math.sin(a), 28, 22 + 2 * Math.cos(a), 28.6, x, y); g.stroke(); needle(g, x, y, -48 + 8 * Math.sin(a), 8); daisy(g, 12, 14.2, 2.7, 45 * t); }
  else if (shape === "link") { daisy(g, 17.6, 23.2, 3, 45 * t); const k = tap(t); needle(g, 20.6 - 4.4 * k, 4.6 + 0.6 * k, 158, 7); }
  else if (shape === "text") { const up = 24 - 16 * ease(0, 0.8, t), y = up + 16 * ease(0.84, 1, t), s = Math.sin(TAU * 4 * t); g.globalAlpha = 1 - ease(0.82, 0.98, t); g.strokeStyle = "#1f7a74"; g.lineWidth = 0.6; g.beginPath(); for (let i = 24; i >= up; i -= 2) { g.moveTo(14.4, i); g.lineTo(17.6, i - 1); } g.stroke(); g.globalAlpha = 1; needle(g, 18.4 + 1.4 * s, y, 188, 6); }
  else if (shape === "move") daisy(g, 16, 16, 3.6, 45 * t); else if (TURN[shape] !== undefined) daisy(g, 16, 16, 3, 45 * t); else if (shape === "pin") daisy(g, 25.2, 21, 2.2, 0, 6); else if (shape === "help") daisy(g, 11, 11.4, 2, 45 * t);
};
const hoop: Spin = (g, x, y, r, t) => { // a hoop with cloth in it, and a daisy sewn on petal by petal, then let go
  const R = r * 1.28, big = r > 6, N = 8, done = Math.min(N, Math.floor(t * 11)), gone = 1 - ease(0.88, 1, t);
  disc(g, x, y, R, "#5a3416"); disc(g, x, y, R * 0.97, across(g, x - R, y - R, x + R, y + R, "#f0c48a", "#b5793c")); disc(g, x, y, R * 0.82, "#5a3416"); disc(g, x, y, R * 0.79, "#fff6e4"); g.globalAlpha = 0.5; g.strokeStyle = "#ecdcbd"; g.lineWidth = r * 0.03; g.beginPath(); for (let i = -6; i <= 6; i++) { const k = i * R * 0.12, l = Math.sqrt(Math.max(0, (R * 0.78) ** 2 - k * k)); g.moveTo(x + k, y - l); g.lineTo(x + k, y + l); g.moveTo(x - l, y + k); g.lineTo(x + l, y + k); } g.stroke(); g.globalAlpha = gone;
  if (done) daisy(g, x, y, R * 0.66, 0, N, done); else disc(g, x, y, R * 0.2, "#ffc531"); g.globalAlpha = 1;
  g.fillStyle = "#d9a441"; g.strokeStyle = "#5a3416"; g.lineWidth = r * 0.07; g.beginPath(); g.roundRect(x - r * 0.16, y - R - r * 0.2, r * 0.32, r * 0.34, r * 0.06); g.fill(); g.stroke();
  if (t < 0.82) { const a = -TAU / 4 + (TAU * Math.min(N, t * 11)) / N, d = R * (0.36 + 0.26 * Math.sin(TAU * t * 11) ** 2); needle(g, x + d * Math.cos(a) + r * 0.5, y + d * Math.sin(a) - r * 0.5, 135, r * (big ? 0.95 : 1.1)); }
};

/* ---------- 16. Clockwork: brass and dark steel. Gears tick, and everything moves one tooth at a time ---------- */
const BRASS = ramp([0, "#3a1d06"], [0.3, "#9a5f1a"], [0.55, "#e0a83e"], [0.8, "#ffe59a"], [1, "#fffbe2"]), COPPER = ramp([0, "#3d0a08"], [0.35, "#a42a1a"], [0.65, "#ee6a44"], [1, "#ffd9c2"]);
const brass: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.3, 1.5, 0.22), tone = red ? COPPER : BRASS;
  return pane(parts, n, 0.3, "#23130a", 0.9, (x, y, i, o, p) => { const [lx, ly] = lean(h, n, i), groove = Math.abs(d[i] - 1.75) < 0.22 ? -0.34 : Math.abs(d[i] - 2.15) < 0.16 ? 0.2 : 0, s = step(0.5 - 0.62 * (0.55 * lx + 0.8 * ly) + 0.1 * (noise(x * 0.4 + y * 0.4, (x - y) * 3.4, 64, 256) - 0.5) + 0.5 * Math.max(0, 1 - Math.abs((x + y) / 60 - ((t * 1.6) % 1.6) + 0.3) * 9) + groove); for (let c = 0; c < 4; c++) o[p + c] = tone[s + c]; });
};
/** A gear with `n` teeth, at a turn counted in teeth. */
function gear(g: G, x: number, y: number, r: number, n: number, teeth: number, tone: [string, string] = ["#ffe08a", "#a8681c"], hub = "#d8354a") {
  at(g, x, y, (360 / n) * teeth, 1, 1, () => {
    const p = new Path2D(), k = TAU / n; for (let i = 0; i < n; i++) for (const [a, q] of [[-0.3, 0.8], [-0.17, 1], [0.17, 1], [0.3, 0.8]]) { const b = k * (i + a); p.lineTo(r * q * Math.cos(b), r * q * Math.sin(b)); } p.closePath();
    const holes = r > 2.4 ? (n % 2 ? n : n / 2) : 0, q0 = r * Math.min(0.15, 0.9 / Math.max(1, holes)); /* as many as fit the teeth, so the loop closes */ for (let i = 0; i < holes; i++) { const a = (TAU * i) / holes; p.moveTo(r * 0.5 * Math.cos(a) + q0, r * 0.5 * Math.sin(a)); p.arc(r * 0.5 * Math.cos(a), r * 0.5 * Math.sin(a), q0, 0, TAU); }
    g.lineJoin = "round"; g.strokeStyle = "#23130a"; g.lineWidth = 0.9; g.stroke(p); g.fillStyle = across(g, -r, -r, r, r, tone[0], tone[1]); g.fill(p, "evenodd");
  }); disc(g, x, y, r * 0.24, "#23130a"); disc(g, x, y, r * 0.16, hub); disc(g, x - r * 0.05, y - r * 0.06, r * 0.055, "#ffffff");
}
const STEEL: [string, string] = ["#c9d6e2", "#44566c"], step1 = (t: number, n: number) => tick(t, n) * n;
const gearKit: Kit = {
  arrow: still([fill("M6.4 4.4 V24 L8.8 24 L12.4 20.2 H14.2 L16.2 17.6 H21 V15.6 L18.6 13.4 V12 H17 L6.4 4.4 Z")]), hand: (t) => ({ parts: put([fill("M11 6 L12 4.4 H14 L15 6 V13.2 H16 L16.8 12.2 H18.2 L19 13.2 V14.2 H19.8 L20.4 13.4 H21.6 L22.4 14.4 V15.4 H23 L23.6 14.8 H24.8 L25.8 16 V22.8 L23.8 25 V28 H13.8 V25.4 L10.6 22.4 L6.8 18.4 V16.8 L8.2 15.6 H9.4 L11 17.2 Z")], [0, 0.8 * (t % 0.25 < 0.08 ? 1 : 0)]), ink: [line("M15 14 V18 M19 15 V18.4 M22.4 16.2 V18.8", 0.7)] }), finger: [13, 5],
  half: (t) => put([fill("M16 3.8 L21.4 10 V11.4 H18.4 V12.6 H17.2 V16 H14.8 V12.6 H13.6 V11.4 H10.6 V10 Z")], [0, -1.2 * (tick(t, 2) * 2 % 1 ? 1 : 0) + 0.9 * Math.sin(TAU * t)]), arm: (t) => put([fill("M16 3.8 L19.8 8 V9.2 H17.6 V14 H14.4 V9.2 H12.2 V8 Z")], [0, 0.6 * Math.sin(TAU * t)]),
  text: still([fill("M10.8 4.6 H21.2 V6.8 H19 L17.4 8.6 V23.4 L19 25.2 H21.2 V27.4 H10.8 V25.2 H13 L14.6 23.4 V8.6 L13 6.8 H10.8 Z")]), aim: [...four([fill("M15.2 4.4 H16.8 V10.4 H17.6 V11.8 H14.4 V10.4 H15.2 Z")]), bead(16, 16, 0.9)], no: () => ({ parts: [line(poly(8, 16, 16, 9.8, 22.5), 2.6), line("M10.4 10.4 L21.6 21.6", 2.6)] }),
  pen: { parts: [fill("M4.8 27.2 L7.8 19.4 L9 19.8 L19.6 9.2 L19 8 L21.6 5.4 L26.6 10.4 L24 13 L22.8 12.4 L12.2 23 L12.6 24.2 Z")] }, up: [fill("M16 3.8 L24.4 13 V14.8 H19.6 V17 H18.4 V26 H20 V28 H12 V26 H13.6 V17 H12.4 V14.8 H7.6 V13 Z")],
  ask: still([line("M22 13.6 V11 L23.6 9.6 H26.8 L28.4 11.2 V14 L25.4 16 V18.6", 2.1), fill(poly(6, 25.4, 22.2, 1.6))]), place: [fill("M25.2 30 L21.4 24.4 L20.2 22 V19 L22.2 16.8 H28.2 L30.2 19 V22 L29 24.4 Z")], who: [fill(poly(8, 25.2, 19.2, 2.9, 22.5)), fill("M20.4 29 V26.4 L22 24.4 H28.4 L30 26.4 V29 Z")],
};
const works: Around = (g, shape, t) => {
  const a = step1(t, 4);
  if (shape === "arrow") { gear(g, 20.6, 23.4, 4.7, 10, a); gear(g, 27.6, 18.4, 3.2, 7, -a + 0.5, STEEL, "#3f7fd9"); gear(g, 10.2, 13.6, 2.2, 8, a, STEEL, "#d8354a"); }
  else if (shape === "link") { gear(g, 18.4, 22.8, 3.7, 9, a); gear(g, 25.6, 25, 2.8, 7, -a + 0.4, STEEL, "#3f7fd9"); }
  else if (shape === "text") gear(g, 16, 16 - 5 * Math.sin(TAU * tick(t, 12)), 3.6, 9, step1(t, 12) / 2); else if (shape === "move") gear(g, 16, 16, 4.3, 10, a); else if (TURN[shape] !== undefined) gear(g, 16, 16, 3.5, 9, a);
  else if (shape === "pin") gear(g, 25.2, 20.8, 2.4, 8, 0, STEEL); else if (shape === "pen") gear(g, 22.2, 9.8, 2.3, 8, 0, STEEL); else if (shape === "help") gear(g, 10, 11.6, 1.9, 8, a, STEEL); else if (shape === "unavailable") gear(g, 16, 16, 2.6, 8, t % 0.5 < 0.1 ? 0.18 : 0, STEEL);
};
const movement: Spin = (g, x, y, r, t) => { const a = step1(t, 8) / 2; if (r > 6) { gear(g, x + r * 0.78, y - r * 0.72, r * 0.56, 8, -a * 1.0 + 0.5, STEEL, "#3f7fd9"); gear(g, x + r * 0.72, y + r * 0.86, r * 0.46, 7, -a + 0.2, ["#f0a98a", "#8a3a1e"], "#ffe08a"); gear(g, x - r * 0.3, y, r * 0.98, 14, a); const k = TAU * tick(t, 8) - TAU / 4; g.lineCap = "round"; for (const [w, c] of [[0.2, "#23130a"], [0.09, "#f4f8fb"]] as const) { g.strokeStyle = c; g.lineWidth = r * w; g.beginPath(); g.moveTo(x - r * 0.3, y); g.lineTo(x - r * 0.3 + r * 0.72 * Math.cos(k), y + r * 0.72 * Math.sin(k)); g.stroke(); } disc(g, x - r * 0.3, y, r * 0.13, "#d8354a"); } else { gear(g, x - r * 0.3, y - r * 0.2, r * 0.92, 10, a); gear(g, x + r * 0.84, y + r * 0.66, r * 0.6, 7, -a + 0.4, STEEL, "#3f7fd9"); } };

/* ---------- 17. Holo Sticker: foil in every colour, cut out with a white edge. It tilts in the light, and its corner lifts ---------- */
const foil = (x: number, y: number, t: number, o: Uint8ClampedArray, p: number, red: boolean) => {
  const h = (x * 0.034 + y * 0.052 + 0.34 * noise(x * 0.16, y * 0.16, 64, 64) + t) % 1, band = 0.5 + 0.5 * Math.sin((x - y * 0.5) * 0.9 + TAU * t), tri = ((x * 0.7 + y * 0.4) % 1 + (x * -0.7 + y * 0.4 + 40) % 1) % 1 < 0.5 ? 1 : 0.94, beam = Math.max(0, 1 - Math.abs((((x + y * 0.5) / 44 - t + 2) % 1) - 0.5) * 7) ** 2;
  for (let c = 0; c < 3; c++) { const v = 186 + 70 * Math.cos(TAU * (h * 2 - c / 3)) + 18 * band; o[p + c] = (red ? [255, 64, 96][c] * 0.8 + v * 0.2 : v) * tri + 120 * beam; } o[p + 3] = 255;
  const gx = Math.floor(x * 1.25), gy = Math.floor(y * 1.25), k = dice(gx * 41 + gy * 73); if (k > 0.87) { const on = Math.max(0, Math.sin(TAU * (t + k * 60))) ** 6, q = Math.hypot(x * 1.25 - gx - 0.5, y * 1.25 - gy - 0.5); if (q < 0.42) for (let c = 0; c < 3; c++) o[p + c] += 190 * on; }
};
const holo: Body = (parts, t, red, n) => { const g = pen(n), inner = trim(parts, n, 0.9, pane(parts, n, 0.9, "#7c76a8", 0.2, (x, y, _i, o, p) => foil(x, y, t, o, p, red)), "#ffffff", 1.35); g.drawImage(trim(parts, n, 0.9, inner, "rgba(70,62,120,.75)", 1.62), 0, 0, 32, 32); g.drawImage(inner, 0, 0, 32, 32); return g.canvas; };
const sticker = (g: G, p: Path2D, t: number, colour: string) => { g.lineJoin = "round"; g.strokeStyle = "rgba(70,62,120,.75)"; g.lineWidth = 2.5; g.stroke(p); g.strokeStyle = "#ffffff"; g.lineWidth = 1.9; g.stroke(p); g.fillStyle = across(g, -4 + 3 * Math.sin(TAU * t), -4, 4, 4, "#ffffff", colour, "#c9b8ff"); g.fill(p); };
const holoKit: Kit = {
  arrow: (t) => put([fill("M7.4 5.6 V21.8 L11.2 18.8 L13.8 24.6 L17.4 23 L15 17.4 L20.2 16.6 Z")], sway(2.6 * Math.sin(TAU * t))), small: still([fill("M7.4 5.6 V21.8 L12 18.2 L20.2 16.6 Z")]), hand: (t) => ({ parts: put(glove(3.7, 4.8, 13, 4.2), [0, 0, 2.2 * Math.sin(TAU * t), 13, 5]), ink: put(knuckles(3.7, 13, 0.7), [0, 0, 2.2 * Math.sin(TAU * t), 13, 5]) }), finger: [13, 5],
  half: (t) => put([fill("M16 5 L21 10.8 H18.2 V15.2 H13.8 V10.8 H11 Z")], [0, 0.8 * Math.sin(TAU * t)]), arm: (t) => put([fill("M16 5.2 L19.4 9.2 H17.4 V13 H14.6 V9.2 H12.6 Z")], [0, 0.6 * Math.sin(TAU * t)]), hub: (t) => turn([fill(star(16, 16, 4.6, 0.42))], 90 * t),
  text: still([fill("M12 6 H20 V8.4 H17.4 V23.6 H20 V26 H12 V23.6 H14.6 V8.4 H12 Z")]), aim: [...four([fill("M15 5.4 H17 V11.4 H15 Z")]), bead(16, 16, 0.8)], no: () => ({ parts: [line(dot(16, 16, 8.4), 3), line("M10.4 10.4 L21.6 21.6", 3)] }),
  pen: { parts: [fill("M6.2 25.8 L7.8 19.4 L20.6 6.6 L25.4 11.4 L12.6 24.2 Z")] }, up: [fill("M16 5 L23.4 13.4 H19 V26.6 H13 V13.4 H8.6 Z")], ask: (t) => put([line("M22.4 13.2 C22.4 9.6 28 9.8 28 13 C28 15.2 25.2 15.2 25.2 17.8", 2.3), bead(25.2, 22, 1.2)], [0, 0, 6 * Math.sin(TAU * t), 25.2, 16]),
  place: [fill("M25.2 28.6 L21.2 22.4 A4.6 4.6 0 1 1 29.2 22.4 Z")], hole: [bead(25.2, 20.4, 1.4)], who: [bead(25.2, 19.6, 2.5), fill("M21.2 28.4 C21.2 25.4 22.8 24.2 25.2 24.2 C27.6 24.2 29.2 25.4 29.2 28.4 Z")],
};
const extras: Around = (g, shape, t) => {
  const spot = (x: number, y: number, k: number, deg: number, d: string, c: string) => at(g, x, y, deg, k, k, () => sticker(g, new Path2D(d), t, c)), pentagram = `M${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU - TAU / 4, q = i % 2 ? 1.7 : 3.7; return `${n2(q * Math.cos(a))} ${n2(q * Math.sin(a))}`; }).join(" L")} Z`, heart = "M0 3.2 C-4.6 0 -3.4 -3.2 -1.6 -3.2 C-0.6 -3.2 0 -2.4 0 -1.8 C0 -2.4 0.6 -3.2 1.6 -3.2 C3.4 -3.2 4.6 0 0 3.2 Z";
  if (shape === "arrow") { spot(24.6, 22.6, 1, 14 * Math.sin(TAU * t), pentagram, "#ffd84a"); spot(22.4, 9, 0.62, -12 * Math.sin(TAU * t), heart, "#ff7ab8"); }
  else if (shape === "link") { spot(25.6, 25, 0.86, 12 * Math.sin(TAU * t), heart, "#ff7ab8"); glint(g, 13, 6, 4.6 * tap(t), 60 * t); }
  else if (shape === "text") spot(21.6, 16, 0.6, 16 * Math.sin(TAU * t), pentagram, "#ffd84a"); else if (shape === "person") spot(28, 16.4, 0.42, 10, heart, "#ff7ab8"); else if (shape === "pen") spot(22.4, 9.6, 0.5, 10, pentagram, "#ffd84a");
};
const disk: Spin = (g, x, y, r, t) => { // a compact disc: the colours stand still in the light while it turns under them
  const R = r * 1.34; g.save(); g.shadowColor = "rgba(60,50,120,.4)"; g.shadowBlur = (2 * size(g)) / 32; disc(g, x, y, R, "#5c5590"); g.restore();
  lay(g, dye(Math.min(176, size(g)), (px, py, _i, o, p) => {
    const dx = px - x, dy = py - y, q = Math.hypot(dx, dy) / R; if (q > 0.975 || q < 0.13) return;
    const a = Math.atan2(dy, dx), w = Math.max(0, Math.cos(2 * (a + 0.8 + 0.25 * Math.sin(TAU * t)))) ** 3, u = Math.max(0, Math.cos(2 * (a - 0.5 - 0.2 * Math.sin(TAU * t)))) ** 5, ring = q < 0.36, groove = 0.97 + 0.03 * Math.sin(q * 90);
    for (let c = 0; c < 3; c++) { const rain = 0.5 + 0.5 * Math.cos(TAU * (q * 1.7 + t - c / 3)); o[p + c] = ring ? 214 + 34 * Math.cos(a * 2 + 1) - (q < 0.19 ? 90 : 0) : (150 + 22 * Math.cos(a - 2.4) + (w * 0.9 + u * 0.6) * (250 * rain - 60) + 70 * w ** 4) * groove; } o[p + 3] = ring && q > 0.2 ? 235 : 255;
  }));
  at(g, x, y, 360 * t, 1, 1, () => { g.fillStyle = "rgba(60,50,120,.75)"; g.beginPath(); for (let i = 0; i < 3; i++) g.roundRect(R * 0.44, -R * 0.17 + i * R * 0.13, R * (0.4 - 0.08 * i), R * 0.06, R * 0.03); g.fill(); });
  glint(g, x - R * 0.5, y - R * 0.56, r * 0.6 * (0.5 + 0.5 * Math.sin(TAU * 2 * t)), 90 * t);
};

/* ---------- 18. Pop Art: thick ink, dots and flat colour. It's drawn again and again, so its lines never sit still ---------- */
/** The same shape in another drawing: six a loop, each a little off. */
const redraw = (t: number, seed = 0, x: number = TIP[0], y: number = TIP[1]): Go => { const k = Math.floor(t * 6 + 1e-6) + seed * 9; return [0, 0, 4.4 * (dice(k * 7 + 3) - 0.5), x, y, 1 + 0.05 * (dice(k * 5 + 1) - 0.5)]; };
const comic: Body = (parts, t, red, n) => {
  const g = pen(n), k = Math.floor(t * 6 + 1e-6), { h } = mould(parts, n, 0.2, 3, 0.4), go: Go = [1.5 + 0.5 * dice(k), 1.5 + 0.4 * dice(k + 5)];
  g.drawImage(trim(put(parts, go), n, 0.2, dye(8, (_x, _y, _i, o, p) => { o[p] = red ? 20 : 0; o[p + 1] = red ? 18 : 180; o[p + 2] = red ? 30 : 255; o[p + 3] = 255; }), "#0d0c14", 0.5), 0, 0, 32, 32);
  g.drawImage(pane(parts, n, 0.2, "#0d0c14", 1.05, (x, y, i, o, p) => { const u = (x + y) * 0.62, v = (x - y) * 0.62, q = Math.hypot(u - Math.round(u), v - Math.round(v)), big = clamp((x * 0.4 + y - 11) / 22) * 0.62, on = 1 - ease(big - 0.05, big + 0.05, q), [lx, ly] = lean(h, n, i), white = shine(lx, ly, 3, 9) > 0.62 ? 1 : 0, a = red ? [255, 60, 60] : [255, 224, 20], b = red ? [150, 0, 30] : [255, 60, 70]; for (let c = 0; c < 3; c++) o[p + c] = white ? 255 : a[c] * (1 - on) + b[c] * on; o[p + 3] = 255; }), 0, 0, 32, 32);
  return g.canvas;
};
const burstOf = (x: number, y: number, r: number, spikes: number, seed: number, deep = 0.62) => new Path2D(`M${Array.from({ length: spikes * 2 }, (_, i) => { const a = (i / (spikes * 2)) * TAU, q = r * (i % 2 ? deep : 0.84 + 0.3 * dice(seed * 31 + i)); return `${n2(x + q * Math.cos(a))} ${n2(y + q * Math.sin(a))}`; }).join(" L")} Z`);
const popKit: Kit = {
  arrow: (t) => put([fill("M6.4 4.6 L7.2 23.4 L11.8 19.6 L15 26.4 L19.4 24.2 L16 17.8 L22.4 16.8 Z")], redraw(t)), small: (t) => put([fill("M6.4 4.6 L7.2 23.4 L12.4 18.8 L22.4 16.8 Z")], redraw(t)),
  hand: (t) => ({ parts: put([fill("M10.8 6.2 C11 4.6 14.8 4.4 15.2 6 L15.4 12.6 C16 11.6 18.8 11.8 19 13.4 C19.8 12.6 22 13 22.4 14.6 C23.2 14 25.4 14.4 25.6 16.4 C26 20.6 25 24.6 22.8 28 L13.4 28.2 C12.6 24.8 9.2 21.4 6.6 18 C6.2 15.4 8.6 14.6 10.8 17 Z")], redraw(t, 1, 13, 5)), ink: put([line("M15.4 13 L15.6 17.8 M19 14 L19.2 18.2 M22.4 15.4 L22.4 18.8", 0.95)], redraw(t, 1, 13, 5)) }), finger: [13, 5],
  half: (t) => put([fill("M16.2 3.6 L22.8 11.8 L18.6 11.4 L18.8 16 L13.4 16 L13.6 11.6 L9.4 12.2 Z")], redraw(t, 2, 16, 16), [0, t % 0.5 < 0.17 ? -0.8 : 0.4]), arm: (t) => put([fill("M16.2 3.6 L20.8 9.2 L18 9 L18.2 14 L14 14 L14.2 9.2 L11.4 9.4 Z")], redraw(t, 3, 16, 16)),
  text: (t) => put([fill("M10.6 4.8 L21.2 4.4 L21.4 7.6 L17.8 7.8 L17.6 24.2 L21.2 24.4 L21 27.6 L10.8 27.4 L10.8 24.4 L14.4 24.2 L14.2 7.8 L10.8 7.8 Z")], redraw(t, 4, 16, 16)), aim: [...four([fill("M14.7 4.4 L17.2 4.6 L16.8 12 L15.2 12 Z")]), bead(16, 16, 0.9)],
  no: (t) => ({ parts: put([line("M16.2 6.6 C21.6 6.4 25.6 11 25.2 16.2 C25 21.6 20.6 25.6 15.6 25.2 C10.4 25 6.6 20.8 6.8 15.6 C7 10.4 11 6.8 16.2 6.6 Z", 3), line("M10 9.6 L22.2 22.4", 3.2)], redraw(t, 5, 16, 16)) }), pen: { parts: [fill("M4.8 27.2 L7.6 18.2 L20.8 4.8 L27.2 10.8 L13.8 24.4 Z")], ink: [line("M8 18.6 L13.4 24 M17.8 8 L24 14.2", 0.9)] }, up: [fill("M16.2 3.8 L25 14.4 L19.4 14 L19.6 28 L12.6 28.2 L12.8 14.2 L7.2 14.8 Z")],
  ask: (t) => put([fill("M21 13.6 L20.8 10.4 L23 8.4 L27.4 8.4 L29.6 10.8 L29 14.6 L26.8 16.6 L26.8 18.8 L23.4 18.8 L23.6 15 L26 12.8 L25 11.6 L24.2 13.6 Z"), fill("M23.4 20.6 L26.8 20.4 L26.8 23.8 L23.4 23.8 Z")], redraw(t, 6, 25, 16), [-1.4, -0.4]), place: put([fill("M25.4 30.2 L20.2 22.6 L20.6 18.2 L24.8 15.8 L29.4 17.8 L30.4 22.2 Z")], [-1.2, -0.9]), hole: put([bead(25.2, 20.8, 1.5)], [-1.2, -0.9]), who: put([fill(poly(9, 25.2, 19.2, 3)), fill("M20 29.2 L21.4 24.6 L28.8 24.4 L30.4 29.2 Z")], [-1.2, -0.5]),
};
const BANG = ["#ff3d55", "#ffe014", "#14b8ff"];
const bang = (g: G, x: number, y: number, r: number, k: number, c: string, dots = true) => { const p = burstOf(x, y, r, 10, k); g.lineJoin = "miter"; g.miterLimit = 6; g.strokeStyle = "#0d0c14"; g.lineWidth = Math.max(0.9, r * 0.14); g.stroke(p); g.fillStyle = c; g.fill(p); if (dots) { g.save(); g.clip(p); g.fillStyle = "rgba(255,255,255,.85)"; const s = r * 0.24; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const X = (i + (j % 2 ? 0.5 : 0)) * s, Y = j * s * 0.86, q = s * 0.46 * clamp((X + Y) / r / 1.3 + 0.35); if (q > 0.04) { g.beginPath(); g.arc(x + X, y + Y, q, 0, TAU); g.fill(); } } g.restore(); } };
const bangs: Around = (g, shape, t) => { const k = Math.floor(t * 6 + 1e-6); if (shape === "link") bang(g, 13, 6.4, [0, 3, 4.6, 5, 4.4, 0][k], k, BANG[1], false); else if (shape === "arrow") { const s = [3.4, 4.4, 4, 3.6, 4.4, 4][k]; bang(g, 25, 23.6, s, k, BANG[k % 2 ? 0 : 2], false); } };
const speed: Around = (g, shape, t) => { const deg = TURN[shape], k = Math.floor(t * 6 + 1e-6); if (shape !== "move" && deg === undefined) return; g.strokeStyle = "#0d0c14"; g.lineWidth = 0.8; g.lineCap = "round"; for (const a of shape === "move" ? [45, 135, 225, 315] : [deg! + 90, deg! - 90]) at(g, 16, 16, a, 1, 1, () => { g.beginPath(); for (const x of [-1.8, 0, 1.8]) { const l = 1.6 + 1.6 * dice(k * 3 + x + a); g.moveTo(x, -5.6); g.lineTo(x, -5.6 - l); } g.stroke(); }); };
const kapow: Spin = (g, x, y, r, t) => { // an explosion in three drawings: each grows out of the one before it
  const k = Math.floor(t * 12 + 1e-6), s = [0.5, 0.86, 1.04, 1][k % 4], i = Math.floor(k / 4), R = r * 1.3; bang(g, x, y, R, i * 4 + 1 + (k % 4 === 3 ? 1 : 0), BANG[i]); bang(g, x, y, R * 0.68 * s, i * 3 + 9, BANG[(i + 1) % 3], false); bang(g, x, y, R * 0.36 * s * (k % 2 ? 1 : 1.12), i * 5 + 21, "#ffffff", false);
};

/* ---------- 19. Balloon: blown up tight and shiny. It squeaks and wobbles, and others float up and pop ---------- */
const RUBBER = ramp([0, "#c2185b"], [0.3, "#ff4d2e"], [0.7, "#ff8f1f"], [1, "#ffd05a"]), CHERRY = ramp([0, "#5a0018"], [0.4, "#d1062f"], [0.8, "#ff4a5c"], [1, "#ffa8a8"]);
const rubber: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 2.6, 5.2, 0.9), tone = red ? CHERRY : RUBBER, a = 0.12 * Math.sin(TAU * t);
  return pane(parts, n, 2.6, red ? "#4a0014" : "#8e1140", 0.35, (_x, _y, i, o, p) => { const [lx, ly] = lean(h, n, i), s = step(0.1 + 0.86 * shine(lx, ly, 4, 1.3, -0.3 + a, -0.5)), hot = ease(0.965, 0.985, shine(lx, ly, 4, 1, -0.46 + a, -0.6)) * 235 + ease(0.975, 0.99, shine(lx, ly, 4, 1, -0.16 + a, -0.78)) * 120, back = (1 - ease(0, 1.6, d[i])) * clamp(0.5 * lx + 0.7 * ly) * 150; for (let c = 0; c < 3; c++) o[p + c] = tone[s + c] + hot + back * [1, 0.6, 0.8][c]; o[p + 3] = 255; });
};
/** It swells and shrinks, sideways against up. */
const squeak = (t: number, x: number = TIP[0], y: number = TIP[1]): Go => [0, 0, 1.6 * Math.sin(TAU * t), x, y, 1 + 0.045 * Math.sin(2 * TAU * t)];
const balloonKit: Kit = {
  arrow: (t) => put([fill("M7.8 6 C7 10.6 7.4 15.4 8.6 20 C9.4 21.6 10.8 20.6 12 19.2 C14 17.2 16.8 16.6 19.8 16.4 C21.4 16.2 21.2 14.8 20 13.8 C16.6 10.8 12.4 7.8 7.8 6 Z"), line("M14.4 18.8 L17 23.8", 3)], squeak(t)), small: (t) => put([fill("M7.8 6 C7 10.6 7.4 15.4 8.6 20 C9.4 21.6 10.8 20.6 12 19.2 C14 17.2 16.8 16.6 19.8 16.4 C21.4 16.2 21.2 14.8 20 13.8 C16.6 10.8 12.4 7.8 7.8 6 Z")], squeak(t)),
  hand: (t) => ({ parts: put(glove(4.3, 4, 13, 4.6), squeak(t, 13, 5)) }), finger: [13, 4], half: (t) => put([line("M11.6 10.8 L16 6.2 L20.4 10.8", 4.2), line("M16 8 V16", 3.8)], [0, 0.7 * Math.sin(TAU * t)]), arm: (t) => put([line("M13.4 8.6 L16 6 L18.6 8.6", 3.3), line("M16 7 V15", 3)], [0, 0.5 * Math.sin(TAU * t)]),
  text: (t) => put([line("M16 7 V25", 3.1), line("M12.4 6.6 H19.6 M12.4 25.4 H19.6", 3.1)], [0, 0, 0, 16, 16, 1 + 0.04 * Math.sin(2 * TAU * t)]), aim: [...four([line("M16 6 V10.8", 2.4)]), bead(16, 16, 0.9)], no: (t) => ({ parts: put([line(dot(16, 16, 8.2), 4), line("M11 11 L21 21", 3.8)], [0, 0, 0, 16, 16, 1 + 0.03 * Math.sin(2 * TAU * t)]) }),
  pen: { parts: [fill("M6.4 25.6 C6.8 23 7.4 21 8.8 19.8 L12.2 23.2 C11 24.6 9 25.2 6.4 25.6 Z"), line("M12 20 L22 10", 4.8)] }, up: [line("M10.6 12.4 L16 6.4 L21.4 12.4", 4.4), line("M16 9 V25.6", 4.2)], ask: (t) => put([line("M22.4 13 C22.4 9.4 28 9.6 28 13 C28 15.2 25.2 15.2 25.2 17.6", 3), bead(25.2, 22.2, 1.5)], [0, 0.5 * Math.sin(TAU * t)]),
  place: [fill("M25.2 28.6 C24.4 26 21 24.4 21 20.8 A4.2 4.2 0 0 1 29.4 20.8 C29.4 24.4 26 26 25.2 28.6 Z")], who: [bead(25.2, 19.6, 2.5), fill("M21.4 28.4 C21 25.8 22.8 24.8 25.2 24.8 C27.6 24.8 29.4 25.8 29 28.4 C27 29 23.4 29 21.4 28.4 Z")],
};
const string = (g: G, x: number, y: number, long: number, t: number, w = 0.6) => { const p = new Path2D(); p.moveTo(x, y); for (let i = 1; i <= 12; i++) p.lineTo(x + (i / 12) * 1.5 * Math.sin(TAU * t + i * 0.75), y + (long * i) / 12); g.lineCap = g.lineJoin = "round"; g.strokeStyle = "rgba(60,20,50,.75)"; g.lineWidth = w + 0.5; g.stroke(p); g.strokeStyle = "#ffffff"; g.lineWidth = w; g.stroke(p); };
/** One round balloon with its knot. */
function balloon(g: G, x: number, y: number, r: number, tone: string[]) {
  g.fillStyle = tone[2]; g.beginPath(); g.moveTo(x, y + r * 1.04); g.lineTo(x - r * 0.2, y + r * 1.36); g.lineTo(x + r * 0.2, y + r * 1.36); g.closePath(); g.fill(); g.beginPath(); g.ellipse(x, y, r * 0.92, r * 1.1, 0, 0, TAU); g.fillStyle = ball(g, x - r * 0.3, y - r * 0.4, r * 1.7, [0, tone[0]], [0.5, tone[1]], [1, tone[2]]); g.fill();
  at(g, x - r * 0.4, y - r * 0.52, 34, 1, 1, () => { g.beginPath(); g.ellipse(0, 0, r * 0.13, r * 0.28, 0, 0, TAU); g.fillStyle = "rgba(255,255,255,.92)"; g.fill(); }); g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = r * 0.09; g.lineCap = "round"; g.beginPath(); g.ellipse(x, y, r * 0.74, r * 0.9, 0, 0.3, 1.2); g.stroke();
}
const SKINS = [["#ffd05a", "#ff7a1f", "#d1235b"], ["#9fe8ff", "#2b8cff", "#1c3fb8"], ["#ffc4e4", "#ff4f9e", "#a8156a"], ["#c9ffb0", "#33c46a", "#0f7a55"]];
const strings: Around = (g, shape, t) => { if (shape === "arrow") string(g, 17.4, 24.8, 6, t); else if (shape === "link") string(g, 16.6, 26.8, 3.6, t); };
const floating: Around = (g, shape, t) => { if (shape === "arrow") { const y = 23.4 + 0.9 * Math.sin(TAU * t); balloon(g, 25.8 + 0.6 * Math.cos(TAU * t), y - 3, 2.6, SKINS[1]); } };
const party: Spin = (g, x, y, r, t) => { // three balloons, one after the other: blown up, let go, popped
  const N = 3; for (let i = 0; i < N; i++) { const s = (t + i / N) % 1, X = x + r * [-0.62, 0.66, 0.02][i] + r * 0.12 * Math.sin(TAU * s * 2), Y = y + r * (0.8 - 1.5 * ease(0.12, 0.9, s)), R = r * 0.6 * ease(0, 0.3, s) ** 0.6, tone = SKINS[(i * 1 + 1) % 4];
    if (s < 0.88) { if (s > 0.04) string(g, X, Y + R * 1.3, r * 0.5 * ease(0, 0.3, s), t + i / 3, r * 0.05); balloon(g, X, Y, R * (1 + 0.1 * ease(0.8, 0.88, s)), tone); } else { const k = (s - 0.88) / 0.12; g.globalAlpha = 1 - k * k; g.strokeStyle = tone[1]; g.lineCap = "round"; g.lineWidth = r * 0.13; g.beginPath(); for (let j = 0; j < 8; j++) { const a = (TAU * j) / 8 + 0.2; g.moveTo(X + R * (0.5 + 0.5 * k) * Math.cos(a), Y + R * (0.5 + 0.5 * k) * Math.sin(a)); g.lineTo(X + R * (0.9 + 0.8 * k) * Math.cos(a), Y + R * (0.9 + 0.8 * k) * Math.sin(a)); } g.stroke(); g.globalAlpha = 1; } }
};

/* ---------- 20. Disco: little mirrors all over, each throwing back its own light. The ball turns in the round ---------- */
const LAMPS = [[255, 72, 196], [60, 220, 255], [255, 206, 72], [140, 110, 255]];
/** What a small mirror shows when it faces `way`, by a chance of its own. */
function mirror(nx: number, ny: number, chance: number, t: number): number[] {
  const on = Math.max(0, Math.sin(TAU * (t * (1 + (chance * 3 | 0)) + chance * 37))) ** 8, lamp = LAMPS[(chance * 97 | 0) % 4], base = 118 + 118 * clamp(0.5 - 0.5 * ny - 0.3 * nx) + 84 * (chance - 0.5), k = Math.max(0, Math.cos(TAU * (t + nx * 0.35 + ny * 0.2 + chance * 0.24))) ** 5 * 0.7;
  return [0, 1, 2].map((c) => base * [0.86, 0.9, 1.08][c] * (1 - k) + lamp[c] * k * 1.1 + 235 * on);
}
const tiles: Body = (parts, t, red, n) => {
  const S = 1.95, { h } = mould(parts, n, 0.8, 3.6, 0.5), made = once("tiles", n, parts, () => Array.from({ length: 18 * 18 }, (_, i) => { const x = ((i % 18) + 0.5) * S, y = (((i / 18) | 0) + 0.5) * S, at = Math.min(n - 1, ((y / 32) * n) | 0) * n + Math.min(n - 1, ((x / 32) * n) | 0), [lx, ly] = lean(h, n, at); return [lx * 2.4 + 0.5 * (dice(i * 3 + 70) - 0.5), ly * 2.4 + 0.5 * (dice(i * 7 + 71) - 0.5), dice(i * 11 + 72)]; })), lit = made.map(([a, b, c]) => mirror(a, b, c, t));
  return pane(parts, n, 0.8, red ? "#3d0616" : "#191528", 0.9, (x, y, _i, o, p) => { const u = x / S, v = y / S, i = Math.min(17, u | 0) + 18 * Math.min(17, v | 0), fu = u % 1, fv = v % 1, gap = Math.min(fu, 1 - fu, fv, 1 - fv) < 0.07, c = lit[i], bevel = fu + fv < 0.5 ? 28 : fu + fv > 1.5 ? -26 : 0; for (let q = 0; q < 3; q++) o[p + q] = gap ? [58, 50, 92][q] : (red ? c[q] * [1, 0.34, 0.45][q] + [40, 0, 10][q] : c[q]) + bevel; o[p + 3] = 255; });
};
const discoKit: Kit = {
  arrow: still([fill("M6.4 4.4 C8 10.4 7.2 17 6.8 24 C9.4 22.8 11.2 21 12.4 19 C13 22.4 14.4 25.6 17.6 28 C19.6 27.2 20.6 26 21 24.2 C18.6 22.2 17.6 19.6 17.4 17 C19.8 17.2 22.4 16.8 24.6 15 C18 12.8 12 9 6.4 4.4 Z")]), small: still([fill("M6.4 4.4 C8 10.4 7.2 17 6.8 24 C11.4 21.8 14 17.6 24.6 15 C18 12.8 12 9 6.4 4.4 Z")]),
  hand: () => ({ parts: [fill("M10.8 6.6 C10.8 3.8 15.2 3.8 15.2 6.6 V13 C15.6 11.2 18.8 11.2 19 13.6 C19.6 12.2 22.4 12.4 22.6 14.8 C23.4 13.8 25.8 14.2 26 16.8 C26.4 22 22.8 23.6 23.8 28.2 H12.4 C13.4 24.4 8.8 22.2 6.4 18.4 C5.6 15.8 8.6 14.4 10.8 17 Z")], ink: [line("M15.2 13.6 V17.8 M19 14.4 V18.2 M22.6 15.6 V18.6", 0.75)] }), finger: [13, 5],
  half: (t) => put([fill("M16 3.6 C17.8 7.2 20.4 9.6 24 11.4 C21.6 12.6 19.4 12.6 18.2 12 C17.8 13.4 18 14.8 18.6 16 H13.4 C14 14.8 14.2 13.4 13.8 12 C12.6 12.6 10.4 12.6 8 11.4 C11.6 9.6 14.2 7.2 16 3.6 Z")], [0, 0.6 * Math.sin(TAU * t)]), arm: still([fill("M16 3.6 C17.2 6.2 19 7.8 21.4 9 C19.8 10 18.4 10 17.4 9.6 C17.2 11 17.4 12.6 18 14 H14 C14.6 12.6 14.8 11 14.6 9.6 C13.6 10 12.2 10 10.6 9 C13 7.8 14.8 6.2 16 3.6 Z")]),
  text: still([fill("M9.8 4.4 C13 5.6 19 5.6 22.2 4.4 C21.8 7.4 18.4 8.2 18 11 C17.6 14 17.6 18 18 21 C18.4 23.8 21.8 24.6 22.2 27.6 C19 26.4 13 26.4 9.8 27.6 C10.2 24.6 13.6 23.8 14 21 C14.4 18 14.4 14 14 11 C13.6 8.2 10.2 7.4 9.8 4.4 Z")]), aim: [...four([fill("M14.6 4.2 C15.4 5 16.6 5 17.4 4.2 C16.8 7 16.6 9.6 16.8 12.2 H15.2 C15.4 9.6 15.2 7 14.6 4.2 Z")]), bead(16, 16, 0.8)],
  no: () => ({ parts: [line(dot(16, 16, 9.1), 3.5), line("M10 10 L22 22", 3.5)] }), pen: { parts: [fill("M4.8 27.2 C7 24.2 6.6 20.8 7.4 18.4 C11.4 14.6 17 10.4 20.4 4.6 C23.4 5 26.8 8.4 27.4 11.6 C21.6 15 17.4 20.6 13.6 24.6 C11.2 25.4 7.8 25 4.8 27.2 Z")] }, up: [fill("M16 3.6 C18 8.6 21.6 12 26 14.2 C23.4 16 20.8 16 18.8 15.2 C18.4 19.6 18.8 24.2 20.2 28.4 H11.8 C13.2 24.2 13.6 19.6 13.2 15.2 C11.2 16 8.6 16 6 14.2 C10.4 12 14 8.6 16 3.6 Z")],
  ask: still([fill("M20.8 12.8 C20.6 7.6 29.8 7.4 29.6 13.2 C29.4 16.4 26.6 16.2 27 19.4 H23.4 C23 15.8 26 15.6 26 13.2 C26 11.2 24 11.4 24 13 C23 13.6 21.8 13.6 20.8 12.8 Z"), bead(25.2, 22.6, 1.7)]), place: [fill("M25.2 30.2 C24.6 26.4 19.8 25 19.8 20.8 C20 14.8 30.4 14.8 30.6 20.8 C30.6 25 25.8 26.4 25.2 30.2 Z")], hole: [bead(25.2, 20.6, 1.6)], who: [bead(25.2, 19, 3), fill("M20 29.4 C21 27 20.4 25.4 22.4 24 C24 23.2 26.4 23.2 28 24 C30 25.4 29.4 27 30.4 29.4 Z")],
};
/** Spots of light going round the room. */
const spots = (g: G, x: number, y: number, R: number, n: number, t: number, r: number) => { for (let i = 0; i < n; i++) { const a = TAU * (i / n + t / 2), j = i % (n / 2), far = R * (0.86 + 0.3 * dice(j + 60)), X = x + far * Math.cos(a), Y = y + far * Math.sin(a), k = 0.55 + 0.45 * Math.sin(TAU * (2 * t + j / 3)); g.globalAlpha = k; disc(g, X, Y, r * 1.9, ball(g, X, Y, r * 1.9, [0, `rgba(${LAMPS[j % 4]},.9)`], [1, `rgba(${LAMPS[j % 4]},0)`])); at(g, X, Y, (a * 360) / TAU, 1, 1, () => { g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(-r * 0.45, -r * 0.6, r * 0.9, r * 1.2, r * 0.2); g.fill(); }); g.globalAlpha = 1; } };
const mirrorball: Spin = (g, x, y, r, t) => {
  const R = r * (r > 6 ? 1.06 : 1.12), ROWS = r > 6 ? 11 : 8, COLS = ROWS * 2, tilt = 0.28, ct = Math.cos(tilt), st = Math.sin(tilt); if (r > 6) spots(g, x, y, r * 1.5, 8, t, r * 0.13);
  g.strokeStyle = "#191528"; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(x, y - R * 1.36); g.lineTo(x, y - R); g.stroke(); disc(g, x, y, R * 1.07, "#191528");
  lay(g, dye(Math.min(176, size(g)), (px, py, _i, o, p) => {
    const X = (px - x) / R, Y = (py - y) / R, q = X * X + Y * Y; if (q > 1) return; const Z = Math.sqrt(1 - q), y2 = Y * ct - Z * st, z2 = Y * st + Z * ct, lat = (Math.asin(clamp(y2 * 0.5 + 0.5) * 2 - 1) / Math.PI + 0.5) * ROWS, row = Math.min(ROWS - 1, lat | 0), cols = Math.max(4, Math.round((COLS * Math.sin(Math.PI * ((row + 0.5) / ROWS))) / 2) * 2), lon = ((Math.atan2(X, z2) / TAU + 1) * cols + 2 * t) % cols, col = lon | 0, fu = lon - col, fv = lat - row;
    if (Math.min(fu, 1 - fu) < 0.07 || Math.min(fv, 1 - fv) < 0.07) { o[p] = 24; o[p + 1] = 20; o[p + 2] = 40; o[p + 3] = 255; return; }
    const face = col - 2 * t + 0.5, c = mirror(Math.sin((TAU * face) / cols), y2, dice((col % 2) * 19 + row * 23 + 72), t), dim = 0.62 + 0.5 * clamp(Z - 0.3 * X - 0.45 * Y); for (let k = 0; k < 3; k++) o[p + k] = c[k] * dim; o[p + 3] = 255;
  }));
  glint(g, x - R * 0.36, y - R * 0.42, r * (0.5 + 0.35 * Math.sin(TAU * 2 * t)), 45 * t); if (r > 6) glint(g, x + R * 0.5, y + R * 0.16, r * 0.42 * wave(t + 0.3), -45 * t);
};
const room: Around = (g, shape, t) => { if (shape === "arrow") { spots(g, 18, 18, 10, 6, t, 0.75); glint(g, 9.4, 11, 4 * wave(2 * t), 45 * t); } else if (shape === "link") { glint(g, 13, 6.4, 4.4 * tap(t), 45 * t); spots(g, 18, 18, 11, 4, t, 0.7); } else if (shape === "move") lay(g, (() => { const c = pen(size(g)); mirrorball(c, 16, 16, 4.1, t); return c.canvas; })()); else if (shape === "text") glint(g, 16, 16 - 8 * Math.cos(TAU * t), 3.4, 90 * t); };

export const CRAFT = {
  "paint-splash": { kit: paintKit, loop: 2.4, body: wet, ink: "rgba(42,26,78,.55)", hole: "#ffffff", shadow: "rgba(30,14,60,.35)", spin: stirred, front: drops },
  "stained-glass": { kit: glassKit, loop: 2.4, body: church, ink: "#16111c", hole: "#ffe49a", shadow: "rgba(255,190,96,.85)", spin: rose },
  embroidery: { kit: sewnKit, loop: 2.4, body: sewn, ink: "rgba(120,36,14,.7)", hole: "#fff4df", shadow: "rgba(60,30,10,.45)", spin: hoop, front: sewing },
  clockwork: { kit: gearKit, loop: 2.4, body: brass, ink: "#23130a", hole: "#23130a", shadow: "rgba(20,8,0,.5)", spin: movement, front: works },
  "holo-sticker": { kit: holoKit, loop: 2.4, body: holo, ink: "rgba(90,82,150,.6)", hole: "#5c5590", shadow: "rgba(50,40,110,.45)", spin: disk, behind: extras },
  "pop-art": { kit: popKit, loop: 1.8, body: comic, ink: "#0d0c14", hole: "#0d0c14", spin: kapow, behind: (g, shape, t) => { bangs(g, shape, t); speed(g, shape, t); } },
  balloon: { kit: balloonKit, loop: 2.4, body: rubber, ink: "#8e1140", hole: "#fff0f5", shadow: "rgba(90,10,50,.35)", spin: party, behind: (g, shape, t) => { strings(g, shape, t); floating(g, shape, t); } },
  disco: { kit: discoKit, loop: 2.4, body: tiles, ink: "#191528", hole: "#191528", shadow: "rgba(150,90,255,.5)", spin: mirrorball, front: room },
} satisfies Record<string, Fine>;
