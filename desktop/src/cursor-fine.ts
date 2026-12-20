/*
 * The six fine cursor packs: each is made of a material and not of a colour. Metal that mirrors a sky, water with fish in it, petals, stone
 * on fire, cut gems and ink on a brush. The outlines are kits like the first eight's (cursor-art.ts); what they're made of is worked out pixel
 * by pixel (cursor-stuff.ts), and what lives around them (fish, petals, sparks) is drawn behind and in front.
 * Every movement is a whole number of turns per loop, so no pack has a seam.
 */
import { dot, fill, four, lay, line, n2, near, put, spring, stamp, tap, TAU, TIP, turn, wave } from "./cursor-kit";
import type { CursorShape, G, Go, Kit, Part, Spin } from "./cursor-kit";
import { at, blur, clamp, cover, depth, dice, disc, dome, dye, ease, glint, lean, mould, noise, once, peek, pen, ramp, size, step, trail, trim, TURN, type Around, type Body, type Fine } from "./cursor-stuff";


/* ---------- 1. Liquid Chrome: drops of metal that join where they touch, under a sky that slides over them ---------- */
const METAL = ramp([0, "#26335f"], [0.16, "#5f7fc4"], [0.34, "#cfe0ff"], [0.46, "#ffffff"], [0.5, "#f6f8ff"], [0.535, "#14163a"], [0.62, "#3d3c74"], [0.76, "#a094d0"], [0.88, "#ffe6f5"], [1, "#ffffff"]);
const metal: Body = (parts, t, red, n) => {
  const w = 0.42 * (32 / n) + 0.02, { soft, d, h } = once("metal", n, parts, () => { const soft = blur(cover(parts, n, 1.1), n, 0.62), d = depth(soft, n); return { soft, d, h: dome(d, n, 5, 0.75) }; });
  return dye(n, (x, y, i, o, p) => {
    const a = ease(0.5 - w, 0.5 + w, soft[i]); if (!a) return;
    const [lx, ly] = lean(h, n, i), rx = lx * 4.1 + 0.13 * Math.sin(TAU * (0.07 * x + 0.05 * y + t)), ry = ly * 4.1 + 0.13 * Math.cos(TAU * (0.04 * x - 0.08 * y - t)), z = 1 / Math.sqrt(1 + rx * rx + ry * ry);
    const u = 2 * z * z * rx, v = 2 * z * z * ry, s = step(0.5 + 0.5 * (v + 0.2 * Math.sin(2.4 * u + TAU * t))), hue = 2.6 * u + 1.4 * v + TAU * t;
    const spot = Math.max(0, 1 - 5.5 * ((rx * z + 0.46) ** 2 + (ry * z + 0.5) ** 2)) ** 3 * 190, rim = 0.35 + 0.65 * ease(0, 0.9, d[i]), tint = red ? [1.3, 0.46, 0.56] : [0.92 + 0.12 * Math.cos(hue), 0.9 + 0.1 * Math.cos(hue - 2.1), 0.98 + 0.08 * Math.cos(hue + 2.1)];
    for (let c = 0; c < 3; c++) o[p + c] = METAL[s + c] * tint[c] * rim + spot;
    o[p + 3] = 255 * a;
  }, soft);
};
const bead = (x: number, y: number, r: number) => fill(dot(x, y, Math.max(0.05, r)));
/** Three drops that run into one, and come apart a third of a turn on. */
const drops = (x: number, y: number, r: number, t: number): Part[] => [bead(x, y, r * (0.62 - 0.34 * wave(t))), ...[0, 1, 2].map((i) => { const a = TAU * (i / 3 + t / 3 + 0.12 * Math.sin(TAU * t)), far = r * 0.98 * wave(t); return bead(x + far * Math.cos(a), y + far * Math.sin(a), r * (0.4 + 0.1 * wave(t))); })];
const chromeKit: Kit = {
  arrow: (t) => { const out = wave(t) ** 1.4; return [fill("M5.6 3.4 C6 10 5.8 17 7 22 C7.8 25 10.2 24.8 11.4 22.2 C12.4 20 13.6 18.8 16 18.2 C20 17.4 23.6 17.4 24.2 15.2 C24.6 13.2 20.8 11.8 17.2 10 C12.8 7.8 9.4 5.6 5.6 3.4 Z"), bead(15.6 + 8 * out, 19.4 + 7 * out, 2.7 - 0.5 * out), bead(15.4 + 3.6 * out, 19 + 3.4 * out, 1.9 - 1.1 * out)]; },
  small: () => [fill("M5.6 3.4 C6 10 5.8 17 7 22 C7.8 25 10.2 24.8 11.4 22.2 C12.4 20 13.6 18.8 16 18.2 C20 17.4 23.6 17.4 24.2 15.2 C24.6 13.2 20.8 11.8 17.2 10 C12.8 7.8 9.4 5.6 5.6 3.4 Z")],
  hand: (t) => ({ parts: [line("M13 6.4 V18", 4.2), line("M17.5 13.6 V18 M21.6 15 V19.4", 3.5), line("M7.8 16.4 L12 22", 3.7), fill("M11 17.4 H23.4 V21 C23.4 25.4 21 27.6 17.4 27.6 C13.8 27.6 11.8 25.6 10.6 22 Z"), bead(25.8, 24 + 3.6 * Math.sin(TAU * t), 1.5)] }), finger: [13, 4],
  half: (t) => [fill("M16 3.2 C17.2 6.8 20.8 8.4 20.8 11.2 A4.8 4.4 0 0 1 11.2 11.2 C11.2 8.4 14.8 6.8 16 3.2 Z"), line("M16 11 V16", 0.7 + 2.5 * (1 - wave(t)))], mid: (t) => [bead(16, 16, 1.1 + 1.6 * wave(t))],
  arm: (t) => [bead(16, 10.4 - 2 * wave(t), 2.3), fill("M16 3.4 C16.8 5.8 18.6 7 18.6 9 A2.6 2.6 0 0 1 13.4 9 C13.4 7 15.2 5.8 16 3.4 Z")], hub: (t) => [bead(16, 16, 4.2 - 1.6 * wave(t))],
  text: (t) => [line("M16 7 V25", 1.5), fill("M11 6.2 C13 5 19 5 21 6.2 C20 8 17.4 7.6 16 9.6 C14.6 7.6 12 8 11 6.2 Z"), fill("M11 25.8 C13 27 19 27 21 25.8 C20 24 17.4 24.4 16 22.4 C14.6 24.4 12 24 11 25.8 Z"), bead(16, 16 + 6.4 * Math.sin(TAU * t), 2)],
  aim: four([fill("M16 12.4 C15 9.4 14.4 8 14.4 6.4 A1.6 1.6 0 0 1 17.6 6.4 C17.6 8 17 9.4 16 12.4 Z")]).concat(bead(16, 16, 0.9)),
  no: (t) => { const a = TAU * t; return { parts: [line(dot(16, 16, 8.6), 2.6), line("M10.4 10.4 L21.6 21.6", 2.8), bead(16 + 8.6 * Math.cos(a), 16 + 8.6 * Math.sin(a), 2.5)] }; },
  pen: { parts: [fill("M4.8 27.2 C7 23.4 7 20.4 10 17.4 L14.6 22 C11.6 25 8.6 25 4.8 27.2 Z"), line("M13.4 18.6 L22.4 9.6", 4.6), bead(24.6, 7.4, 2.6)] },
  up: [fill("M16 3.2 C17.6 8 23 10 23 14 C23 17 19.4 16.4 16 16.4 C12.6 16.4 9 17 9 14 C9 10 14.4 8 16 3.2 Z"), line("M16 15 V21", 2.4), bead(16, 25.4, 2)],
  ask: (t) => [line("M22 13 C22 9.4 28.6 9.4 28.6 13.2 C28.6 15.8 25.4 15.6 25.4 18.4", 2.5), bead(25.4, 23 - 1.6 * Math.max(0, spring(t)), 1.7)],
  place: [fill("M25.2 29.6 C24 26.6 20.6 24.8 20.6 21.2 A4.6 4.6 0 0 1 29.8 21.2 C29.8 24.8 26.4 26.6 25.2 29.6 Z")], hole: [fill(dot(25.2, 21.2, 1.5))],
  who: [bead(25.2, 19.4, 2.7), fill("M20.4 29 C20.2 25.4 22.4 24.2 25.2 24.2 C28 24.2 30.2 25.4 30 29 Z")],
};

/* ---------- 2. Koi Pond: water with light moving on it, and koi that swim with their whole body ---------- */
const WATER = ramp([0, "#c9fff5"], [0.16, "#5fe0dc"], [0.45, "#1696ab"], [1, "#07485f"]), BLOOD = ramp([0, "#ffe0d6"], [0.16, "#ff8b73"], [0.45, "#e2342f"], [1, "#7d0f1f"]);
const water: Body = (parts, t, red, n) => {
  const { d, h, most } = mould(parts, n, 1.4, 3, 0.35), deep = red ? BLOOD : WATER, far = Math.min(4.4, most * 1.15);
  return trim(parts, n, 1.4, dye(n, (x, y, i, o, p) => {
    const u = 0.62 * x + 1.1 * Math.sin(0.52 * y + TAU * t), v = 0.62 * y + 1.1 * Math.sin(0.47 * x - TAU * t), net = Math.max(0, 1 - 0.95 * Math.abs(Math.sin(u) + Math.sin(v) + 0.8 * Math.sin(0.8 * (u - v) + TAU * t))) ** 2.4;
    const [lx, ly] = lean(h, n, i), s = step(d[i] / far), shine = 360 * Math.max(0, -0.6 * lx - 0.8 * ly) ** 1.2 + 105 * net * ease(0.2, 1.6, d[i]);
    for (let c = 0; c < 3; c++) o[p + c] = deep[s + c] + shine;
    o[p + 3] = 238;
  }, once("rim", n, parts, () => blur(d, n, 0.3))), "#f2fffc", 0.95);
};
type Skin = { body: string; spots: string; fin: string };
const KOHAKU: Skin = { body: "#fffaf0", spots: "#ff4d16", fin: "rgba(255,214,190,.92)" }, GOLD: Skin = { body: "#ffb52e", spots: "#ff7a00", fin: "rgba(255,226,150,.92)" };
/** A koi along a path: `way` says where a point of it is, so the fish bends with its path, and its tail beats on top of that. */
function koi(g: G, way: (u: number) => [number, number], u: number, long: number, wide: number, beat: number, skin: Skin) {
  const N = 16, mid: [number, number][] = [], side: [number, number][] = [];
  for (let i = 0; i <= N + 4; i++) {
    const s = i / N, [x, y] = way(u - s * long), [a, b] = way(u - s * long + 0.004), l = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / l, ny = (a - x) / l, sway = wide * 0.62 * Math.min(1.25, s) ** 1.5 * Math.sin(TAU * beat - 4.4 * s);
    mid.push([x + nx * sway, y + ny * sway]); side.push([nx, ny]);
  }
  const W = [0.16, 0.34, 0.44, 0.49, 0.5, 0.5, 0.48, 0.45, 0.41, 0.36, 0.31, 0.26, 0.21, 0.17, 0.13, 0.11, 0.1], on = (i: number, k: number): [number, number] => [mid[i][0] + side[i][0] * k * wide, mid[i][1] + side[i][1] * k * wide];
  const body = new Path2D(); body.moveTo(...mid[0]);
  for (let i = 0; i <= N; i++) body.lineTo(...on(i, W[i]));
  for (let i = N; i >= 0; i--) body.lineTo(...on(i, -W[i]));
  body.closePath();
  const fins = new Path2D(), flap = 0.16 * Math.sin(TAU * beat);
  for (const k of [1, -1]) {
    fins.moveTo(...on(4, 0.4 * k)); fins.quadraticCurveTo(...on(5, (1.25 + flap) * k), ...on(9, (1.15 + flap) * k)); fins.quadraticCurveTo(...on(8, 0.7 * k), ...on(7, 0.4 * k)); fins.closePath();
    fins.moveTo(...on(N - 1, 0)); fins.quadraticCurveTo(...on(N + 1, 0.3 * k), ...on(N + 4, 0.62 * k)); fins.quadraticCurveTo(...on(N + 3, 0.16 * k), ...on(N + 2, 0)); fins.closePath();
  }
  g.lineJoin = g.lineCap = "round"; g.strokeStyle = "rgba(4,46,66,.8)"; g.lineWidth = 1; g.stroke(fins); g.stroke(body);
  g.fillStyle = skin.fin; g.fill(fins); g.fillStyle = skin.body; g.fill(body);
  g.save(); g.clip(body); g.fillStyle = skin.spots;
  for (const [i, k, r] of [[2, 0.02, 0.4], [6, -0.2, 0.42], [7, 0.12, 0.36], [11, 0.1, 0.34]]) { g.beginPath(); g.arc(...on(i, k), r * wide, 0, TAU); g.fill(); }
  g.restore();
  g.fillStyle = "#06222e"; for (const k of [0.3, -0.3]) { g.beginPath(); g.arc(...on(1, k), 0.085 * wide, 0, TAU); g.fill(); }
}
const round = (x: number, y: number, rx: number, ry = rx) => (u: number): [number, number] => [x + rx * Math.cos(TAU * u), y + ry * Math.sin(TAU * u)];
const ripple = (g: G, x: number, y: number, r: number, t: number, w = 0.7, flat = 1) => { for (const k of [0, 0.5]) { const s = (t + k) % 1; g.globalAlpha = (1 - s) * ease(0, 0.15, s); g.beginPath(); g.ellipse(x, y, r * s, r * s * flat, 0, 0, TAU); g.lineWidth = w + 0.5; g.strokeStyle = "rgba(6,72,95,.55)"; g.stroke(); g.lineWidth = w; g.strokeStyle = "#eafffb"; g.stroke(); } g.globalAlpha = 1; };
const AROUND = round(17.2, 18.4, 8.2, 7), LENS = "M16 2.6 C20.4 6.4 20.4 11.4 16 15.4 C11.6 11.4 11.6 6.4 16 2.6 Z";
const pondKit: Kit = {
  arrow: () => [fill("M6.8 4.8 C6.6 11 6.8 17 8.2 22.4 C8.8 24.4 10.8 24.2 11.8 22.4 C12.8 20.4 14.2 19.4 16.4 18.8 C18.6 18.2 21 18 22.8 16.8 C24.2 15.8 23.8 14.2 22.2 13.4 C16.8 11 11.6 8.2 6.8 4.8 Z")],
  hand: () => ({ parts: [fill("M13 5.4 C14.6 5.4 15 6.6 15 8 V13.6 C17 12.6 18.6 13 19 14.4 C20.8 13.6 22.2 14.2 22.4 15.8 C24.2 15.4 25.2 16.4 25.2 18 C25.2 24 22.8 27.2 18 27.2 C13.6 27.2 11.8 24.8 10 21.4 C9 19.4 7.6 17.8 7.4 16.6 C7.4 15 9.4 14.6 11 16.8 V8 C11 6.6 11.4 5.4 13 5.4 Z")], ink: [line("M15 14.4 V17.6 M19 15.2 V18 M22.4 16.6 V18.6", 0.8)] }), finger: [13, 5],
  half: () => [fill(LENS)], arm: () => [fill("M16 3.4 C18.8 6 19.4 9.6 16 14.6 C12.6 9.6 13.2 6 16 3.4 Z")],
  text: () => [line("M16 8.6 V23.6", 1.9), line("M11.6 5.6 C13.4 8.4 18.6 8.4 20.4 5.6", 1.8), line("M11.6 26.6 C13.4 23.8 18.6 23.8 20.4 26.6", 1.8)],
  aim: [line(dot(16, 16, 9), 1.3), line(dot(16, 16, 4), 1.1), fill(dot(16, 16, 0.5))],
  no: () => ({ parts: [line("M22.6 9.4 A9.3 9.3 0 1 1 9.4 22.6 A9.3 9.3 0 0 1 22.6 9.4 Z", 2.6), line("M10.6 13 C14 11.6 18 20.4 21.4 19", 2.8)] }),
  pen: { parts: [fill("M5.4 26.8 C6 22 8.6 19 12 18.6 L13.6 20.2 C13.2 23.6 10.2 26.2 5.4 26.8 Z"), line("M13.6 18.4 L24.8 7.2", 2.2)], ink: [line("M16.6 14.2 L17.8 15.4 M20 10.8 L21.2 12", 0.7)] },
  up: [fill("M16 2.8 C23 9.6 23.4 19 16 28.4 C8.6 19 9 9.6 16 2.8 Z")],
  ask: (t) => [line("M22.2 12.6 C22.4 9.2 28.2 9.2 28.4 12.8 C28.5 15.4 25.2 15.6 25.2 18.2", 2.1), fill(dot(25.2, 22.2 + 0.7 * Math.sin(TAU * t), 1.1))],
  place: [fill("M25.2 22.8 L29 19.4 A5 5 0 1 1 24.2 17.9 Z")], who: [fill(dot(25.2, 19.8, 2.6)), fill("M20.6 28.8 C20.6 26.4 22.4 25.2 25.2 25.2 C28 25.2 29.8 26.4 29.8 28.8 C28.4 29.6 22 29.6 20.6 28.8 Z")],
};
const upward = (x: number, from: number, to: number) => (u: number): [number, number] => [x, from + (to - from) * u];
const pondLife: Around = (g, shape, t) => {
  const deg = TURN[shape];
  if (shape === "arrow" && Math.sin(TAU * t + 0.6) >= 0) koi(g, AROUND, t, 0.24, 4.2, 2 * t, KOHAKU); // in front of the arrow for half of its round
  else if (shape === "link") ripple(g, 13, 5.4, 6.4, t, 0.7, 0.62);
  else if (shape === "text") { const y = 8.6 + 14.4 * t, k = ease(0, 0.14, t) * (1 - ease(0.88, 1, t)); disc(g, 16, y, 2 * k, "#f2fffc"); disc(g, 16, y, 1.3 * k, "#1696ab"); if (t > 0.8) ripple(g, 16, 24.6, 5, ((t - 0.8) * 5) / 2, 0.6, 0.5); }
  else if (deg !== undefined) for (const k of [0, 180]) at(g, 16, 16, deg + k, 1, 1, () => koi(g, upward(0, 0, -11.6), 1, 0.72, 4, 2 * t + k / 360, k ? GOLD : KOHAKU));
  else if (shape === "up") koi(g, upward(16, 26.6, 5), 1, 0.74, 7, 0.1, KOHAKU);
  else if (shape === "move") { // a lotus that opens and closes
    for (const [ring, len, pink] of [[45, 7.4, "#ffc2da"], [0, 11.4, "#ff86b4"]] as const) for (let i = 0; i < 4; i++) at(g, 16, 16, ring + 90 * i, 0.84 + 0.16 * wave(t), 0.9 + 0.1 * wave(t), () => { const c = g.createLinearGradient(0, 0, 0, -len); c.addColorStop(0, "#fff6fa"); c.addColorStop(1, pink); g.fillStyle = c; g.strokeStyle = "#a82f66"; g.lineWidth = 0.7; const p = new Path2D(`M0 0 C${-len * 0.42} ${-len * 0.36} ${-len * 0.26} ${-len * 0.78} 0 ${-len} C${len * 0.26} ${-len * 0.78} ${len * 0.42} ${-len * 0.36} 0 0 Z`); g.fill(p); g.stroke(p); });
    disc(g, 16, 16, 2, "#ffd24a"); disc(g, 16, 16, 1, "#f09a1a");
  } else if (shape === "pin") at(g, 25.6, 22.6, 20, 0.8, 0.8, () => { for (let i = 0; i < 5; i++) at(g, 0, 0, 72 * i, 1, 1, () => { g.beginPath(); g.ellipse(0, -1.7, 1.1, 1.8, 0, 0, TAU); g.fillStyle = "#ffd9e8"; g.fill(); }); disc(g, 0, 0, 1, "#ffc53a"); });
};
/** A round pond with koi going round it: two when it's large, as yin and yang, one when it's small. */
const pond: Spin = (g, x, y, r, t) => {
  const big = r > 6, R = r * (big ? 1.5 : 1.4);
  lay(g, water([fill(dot(x, y, R))], t, false, size(g)));
  if (big) ripple(g, x, y, R * 0.62, t, 0.6);
  for (const k of big ? [0, 0.5] : [0]) koi(g, round(x, y, R * (big ? 0.62 : 0.5)), t + k, big ? 0.36 : 0.5, r * (big ? 0.62 : 0.72), 2 * t + k, k ? GOLD : KOHAKU);
};

/* ---------- 3. Sakura: the arrow is one large petal. Small ones blow off it, and a blossom opens while you wait ---------- */
/** A cherry petal: its point at 0 0, its notch at the far end, 19.6 long. */
const PETAL = "M0 0 C-2 4 -7.4 7 -7.6 12.4 C-7.7 16 -5.4 18.8 -2.4 19.6 C-1.4 19.7 -0.7 18.6 0 17.2 C0.7 18.6 1.4 19.7 2.4 19.6 C5.4 18.8 7.7 16 7.6 12.4 C7.4 7 2 4 0 0 Z";
const SILK = ramp([0, "#ffc4da"], [0.35, "#ffdbe8"], [0.75, "#fff1f6"], [1, "#ffffff"]), WINE = ramp([0, "#c01f4e"], [0.5, "#ef4f77"], [1, "#ffc1cf"]);
const silk: Body = (parts, _t, red, n) => once(`silk ${red}`, n, parts, () => {
  const { h } = mould(parts, n, 0.8, 4.6, 0.5), tone = red ? WINE : SILK;
  return trim(parts, n, 0.8, dye(n, (x, y, i, o, p) => { const [lx, ly] = lean(h, n, i), s = step(0.62 - 0.75 * (0.5 * lx + 0.8 * ly) * 1.6 - 0.012 * (y - x * 0.2)); for (let c = 0; c < 4; c++) o[p + c] = tone[s + c]; }), red ? "#8a1238" : "#c23a73", 0.85);
});
/** One petal from its point outward, `long` from point to notch; `flip` is how far it's turned away, 1 flat to us. */
function petal(g: G, x: number, y: number, deg: number, long: number, flip = 1, deep = "#ff6fa5", edge = 0.6) {
  const k = long / 19.6; if (k < 0.02) return;
  at(g, x, y, deg, k * flip, k, () => { const c = g.createLinearGradient(0, 0, 0, 19); c.addColorStop(0, deep); c.addColorStop(0.45, "#ffc0d8"); c.addColorStop(1, "#fff4f8"); const p = new Path2D(PETAL); g.lineWidth = (edge * 2) / k; g.lineJoin = "round"; g.strokeStyle = "#b5326a"; g.stroke(p); g.fillStyle = c; g.fill(p); });
}
/** A blossom; `open` says how far each petal is out. */
function blossom(g: G, x: number, y: number, r: number, deg: number, open: (i: number) => number, edge = 0.5) {
  for (let i = 0; i < 5; i++) { const o = open(i); petal(g, x, y, deg + 72 * i + 180, r * (0.3 + 0.7 * o), 0.5 + 0.62 * o, "#f2447f", edge); }
  g.strokeStyle = "#d42a66"; g.lineCap = "round"; g.lineWidth = r * 0.05;
  for (let i = 0; i < 10; i++) { const a = ((deg + 36 * i + 18) * Math.PI) / 180, l = r * (i % 2 ? 0.3 : 0.42); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); disc(g, x + Math.cos(a) * l, y + Math.sin(a) * l, r * 0.055, "#ffcf4d"); }
  disc(g, x, y, r * 0.12, "#e0286a");
}
/** Petals on the wind: each crosses the picture once a loop, tumbling, and is gone before it starts again. */
const wind = (g: G, t: number, n: number, from: [number, number], to: [number, number], long: number) => {
  for (let i = 0; i < n; i++) {
    const s = (t + i / n) % 1, k = dice(40 + i), x = from[0] + (to[0] - from[0]) * s + 3.4 * Math.sin(TAU * (s + k)) * (0.4 + s), y = from[1] + (to[1] - from[1]) * s ** 1.3 + (k - 0.5) * 8 * s;
    g.globalAlpha = ease(0, 0.14, s) * (1 - ease(0.8, 1, s)); petal(g, x, y, 360 * (s + k), long * (0.75 + 0.5 * dice(60 + i)), 0.3 + 0.5 * Math.abs(Math.cos(TAU * (s + k))), "#ff5c98", 0.45); g.globalAlpha = 1;
  }
};
const bough = (t: number): Go => [0, 0, 3.4 * Math.sin(TAU * t), ...TIP], asPetal = (deg: number, x: number, y: number, k = 1): Part => ({ d: PETAL, go: [[0, 0, 0, 0, 0, k], [x, y, deg, 0, 0]] });
const sakuraKit: Kit = {
  arrow: (t) => put([asPetal(-39, 6.3, 4.4, 1.04)], bough(t)), small: () => [asPetal(-39, 6.3, 4.4, 1.04)],
  hand: () => ({ parts: [line("M12.8 6.6 V18", 2.9), line("M16 11.8 V18", 2.8), line("M19 12.8 V18.4", 2.7), line("M21.8 14.8 V19", 2.5), line("M8.4 17.2 L12 21.6", 2.8), fill("M11.4 17 H23 V20 C23 23 21.6 24.2 21 27.6 H13.8 C13.6 25 11.6 23.6 10.6 21 Z")], ink: [line("M14.5 13.6 V18 M17.6 13.8 V18.2 M20.5 15.4 V18.6", 0.6)] }), finger: [12, 5],
  half: (t) => put([asPetal(0, 16, 3.2, 0.56), line("M16 12 V16", 1.1)], [0.5 * Math.sin(TAU * t), 0, 4 * Math.sin(TAU * t), 16, 16]),
  arm: (t) => put([asPetal(0, 16, 3.4 + 0.9 * wave(t), 0.5)], [0, 0]),
  text: () => [line("M16 5.6 C15.2 11 16.8 20 16 26.4", 1.4), line("M16 8.6 L12.4 5.4 M16 8 L19.4 5.2", 1.1), line("M16 24 L12.6 26.8 M16 24.4 L19.4 26.8", 1.1)],
  aim: [...[0, 72, 144, 216, 288].flatMap((d) => turn([line("M16 6 V11.4", 1.3)], d)), fill(dot(16, 16, 1))],
  no: (t) => ({ parts: [...Array.from({ length: 12 }, (_, i) => { const a = 30 * (i + t), q = (a * Math.PI) / 180; return asPetal(a + 14, 16 + 9.4 * Math.cos(q), 16 + 9.4 * Math.sin(q), 0.25); }), line("M10.6 10.6 L21.4 21.4", 2.2)] }),
  pen: { parts: [fill("M5.4 26.8 C6.6 23 8.2 20.6 10.6 19.2 L13 21.6 C11.6 24 9.2 25.6 5.4 26.8 Z"), line("M12.6 19.6 C16 16 19 13.4 24.6 7.6", 2)] },
  up: [asPetal(0, 16, 3.4, 0.8), line("M16 17 C16.8 20 15.4 23 16 27.4", 1.5)],
  ask: (t) => put([line("M22.2 12.6 C22.2 9 28 9.2 28 12.8 C28 15.2 25 15.4 25 18", 1.8)], [0, 0, 5 * Math.sin(TAU * t), 25, 18]),
  place: [asPetal(180, 25.2, 29.6, 0.6)], who: [fill(dot(25.2, 19.6, 2.5)), fill("M21 28.8 C21.2 25.6 23.4 24.4 25.2 26 C27 24.4 29.2 25.6 29.4 28.8 Z")],
};
const sakuraBack: Around = (g, shape, t) => { if (shape === "arrow") petal(g, 6.3, 4.4, -31 + 5 * Math.sin(TAU * t + 0.9), 19.6, 1.04, "#ff4d8d", 0.8); };
const sakuraFront: Around = (g, shape, t) => {
  if (shape === "arrow" || shape === "help") {
    const k = shape === "help" ? 0.74 : 1; // the veins of the large petal
    at(g, TIP[0], TIP[1], (shape === "help" ? 0 : 3.4 * Math.sin(TAU * t)), k, k, () => at(g, -0.2, -0.1, -39, 1.04, 1.04, () => { g.lineCap = "round"; for (const [x, y, w] of [[0, 14, 0.7], [-3, 15.6, 0.55], [3, 15.6, 0.55], [-5, 12.6, 0.45], [5, 12.6, 0.45]]) { const c = g.createLinearGradient(0, 0, 0, 15); c.addColorStop(0, "rgba(235,50,120,.95)"); c.addColorStop(1, "rgba(255,130,175,0)"); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 1.4); g.quadraticCurveTo(x * 0.35, y * 0.55, x, y); g.stroke(); } }));
  }
  if (shape === "arrow") wind(g, t, 4, [15, 14], [29, 27], 4.6);
  else if (shape === "link") { blossom(g, 21.6, 25, 4.4, 72 * t, () => 0.86 + 0.14 * wave(t)); wind(g, t, 2, [14, 4], [30, 16], 3.8); }
  else if (shape === "text") { blossom(g, 16, 16.4, 3.1, 72 * t, () => 0.9); wind(g, t, 1, [17, 8], [23, 26], 3.6); }
  else if (shape === "move") blossom(g, 16, 16, 3.4, 72 * t, () => 0.8 + 0.2 * wave(t), 0.35);
  else if (TURN[shape] !== undefined) blossom(g, 16, 16, 3, 72 * t, () => 1, 0.35);
  else if (shape === "pen") { blossom(g, 23.6, 8.4, 4, 10, () => 1); disc(g, 19, 11.4, 1.1, "#ff6fa5"); }
  else if (shape === "pin") blossom(g, 25.2, 20.4, 2.7, 0, () => 1, 0.3);
  else if (shape === "person") blossom(g, 27.4, 17.6, 2.1, 0, () => 1, 0.3);
  if (shape === "help") blossom(g, 25, 22.8, 2.6, 72 * t, () => 0.9, 0.4);
};
/** A bud that opens one petal after another, stays a moment, and lets them go on the wind while the next bud is already there. */
const opening: Spin = (g, x, y, r, t) => {
  const big = r > 6, R = r * (big ? 1.36 : 1.5);
  if (t > 0.72) for (let i = 0; i < 5; i++) { const s = ease(0.72 + i * 0.015, 1, t), a = ((72 * (i + 1) + 90) * Math.PI) / 180; g.globalAlpha = 1 - s; petal(g, x + s * R * (0.5 * Math.cos(a) + 0.75), y + s * R * (0.45 * Math.sin(a) + 0.45), 72 * (i + 1) + 180 + 150 * s, R * (1 - 0.35 * s), 1.12 * Math.abs(Math.cos(3 * s)), "#f2447f", big ? 0.55 : 0.4); g.globalAlpha = 1; }
  const bud = t > 0.8 ? ease(0.8, 1, t) * 0.12 : 0;
  blossom(g, x, y, R, 72 * t * (t > 0.72 ? 1 : 1), (i) => (t > 0.72 ? bud - 0.3 * (1 - ease(0.8, 1, t)) : 0.12 + 0.88 * ease(0.03 + i * 0.07, 0.3 + i * 0.07, t)), big ? 0.55 : 0.4);
};

/* ---------- 4. Wildfire: black stone, cracked and alight. The flames are worked out from the stone below them ---------- */
const FLAME = ramp([0, "#7a0c00", 0], [0.1, "#a81400", 0.25], [0.26, "#e23300", 0.86], [0.46, "#ff7a0a", 1], [0.68, "#ffc22e", 1], [0.88, "#fff0a0", 1], [1, "#ffffff", 1]);
const STONE = ramp([0, "#050304"], [0.5, "#1b0d10"], [0.8, "#4a2420"], [1, "#ff9a5c"]);
const burning: Body = (parts, t, red, n) => {
  const m = 112, high = red ? 4.4 : 8.6, { low, warm } = once(`fuel ${high}`, m, parts, () => { const low = blur(trail(cover(parts, m, 0.5), m, -1, 0.2, high), m, 0.42); return { low, warm: blur(low, m, 1.2) }; });
  const fire = dye(m, (x, y, _i, o, p) => {
    const big = noise(x * 0.3 + 3, y * 0.22 + 4 * t, 64, 4), fine = noise(x * 0.72, y * 0.5 + 8 * t, 64, 8), f = peek(low, m, x + (big - 0.5) * 4.4, y + 0.6) * 1.42 - 0.56 * big - 0.36 * fine + 0.06, s = step(f * ease(0, 3.4, y));
    for (let c = 0; c < 4; c++) o[p + c] = FLAME[s + c];
  }, warm);
  const { d, shade, crack, when } = once("stone", n, parts, () => { // the stone: how lit it is, where it's cracked, and when each crack glows
    const { d, h } = mould(parts, n, 0.5, 2.6, 0.25), shade = new Uint16Array(n * n), crack = new Float32Array(n * n), when = new Float32Array(n * n);
    for (let i = 0; i < d.length; i++) if (d[i]) { const x = ((i % n) + 0.5) * (32 / n), y = (((i / n) | 0) + 0.5) * (32 / n), [lx, ly] = lean(h, n, i); shade[i] = step(0.3 - 1.5 * (0.6 * lx + 0.8 * ly)); crack[i] = (1 - ease(0, 0.085, Math.abs(noise(x * 0.3 + 7, y * 0.3 + 2, 64, 64) - 0.5 + 0.16 * (noise(x * 0.9, y * 0.9, 64, 64) - 0.5)))) * ease(0.3, 1.1, d[i]); when[i] = noise(x * 0.2, y * 0.2, 64, 64) * 2; }
    return { d, shade, crack, when };
  });
  const stone = dye(n, (x, _y, i, o, p) => {
    const s = shade[i], live = 0.62 + 0.38 * Math.sin(TAU * (t + when[i])), c0 = crack[i] * live, edge = (1 - ease(0.1, 0.95, d[i])) * (0.8 + 0.2 * Math.sin(TAU * t + x));
    const hot = step(red ? 0.27 + 0.1 * Math.sin(TAU * t) * live + 0.5 * edge ** 3 + 0.2 * c0 : Math.max(edge * 0.86, c0 * 0.8)), k = red ? 1 : Math.min(1, Math.max(edge, c0) * 1.5);
    for (let c = 0; c < 3; c++) o[p + c] = STONE[s + c] * (1 - k) + FLAME[hot + c] * k;
    o[p + 3] = 255;
  }, once("rim", n, parts, () => blur(d, n, 0.3)));
  const g = pen(n); lay(g, fire); g.shadowColor = "rgba(255,90,0,.75)"; g.shadowBlur = (2 * n) / 32; lay(g, trim(parts, n, 0.5, stone, "transparent", 0)); g.shadowColor = "transparent";
  return g.canvas;
};
/** Sparks that fly up from a line, sway, and go out. */
const embers = (g: G, t: number, n: number, [x1, y1, x2, y2]: [number, number, number, number], high: number) => {
  for (let i = 0; i < n; i++) { const s = (t + dice(i + 5)) % 1, k = dice(i + 90), x = x1 + (x2 - x1) * k + 1.8 * Math.sin(TAU * (s + k)) + 2 * s, y = y1 + (y2 - y1) * k - high * s, r = 0.62 * (1 - s) + 0.14; g.globalAlpha = 1 - s ** 2; disc(g, x, y, r * 1.7, "rgba(255,120,10,.28)"); disc(g, x, y, r, s < 0.4 ? "#fff3b0" : "#ffb02e"); g.globalAlpha = 1; }
};
const fireKit: Kit = {
  arrow: () => [fill("M6.6 4.8 L7.4 24 L11.6 20.4 L14.8 27 L18.4 25.2 L15.4 18.8 L21.2 18.6 Z")],
  hand: () => ({ parts: [fill("M10.8 7.6 L13 4.8 L15.2 7.6 V13.2 L17.2 12 L19 13.8 L20.8 13 L22.6 14.8 L24.6 14.4 L26 16.6 V21.8 L23.2 28 H13.8 L6.8 18.2 L8.4 15.4 L10.8 17.6 Z")], ink: [line("M15.2 14.4 V18.6 M19 15 V18.8 M22.6 16 V19", 0.8)] }), finger: [13, 5],
  half: () => [fill("M16 5 L21.4 12.6 L17.4 11.6 V16 H14.6 V11.6 L10.6 12.6 Z")], arm: () => [fill("M16 5 L19.8 10.4 L17.2 9.8 V16 H14.8 V9.8 L12.2 10.4 Z")],
  text: () => [fill("M11.6 6.6 L16 8.2 L20.4 6.6 L17.2 10.4 V22.6 L20.4 26.6 L16 25 L11.6 26.6 L14.8 22.6 V10.4 Z")],
  aim: [...four([fill("M16 12.6 L14.8 6 L16 4.6 L17.2 6 Z")]), fill(dot(16, 16, 0.7))],
  no: () => ({ parts: [line("M16 7.4 L22.6 10.6 L24.2 17.6 L19.8 23.6 L12.2 23.6 L7.8 17.6 L9.4 10.6 Z", 2.4), line("M11 11.8 L21 21.4", 2.6)] }),
  pen: { parts: [fill("M5 27.2 L8 18.4 L10.2 19 L23 6.4 L26.2 9.6 L13.4 22.2 L13.8 24.4 Z")] }, up: [fill("M16 4.8 L23.6 15.6 L18.2 13.6 L19 27.6 L16 25.2 L13 27.6 L13.8 13.6 L8.4 15.6 Z")],
  ask: () => [fill("M21.8 13.6 L22.6 10.8 L25.4 9.8 L28.4 11 L29 13.6 L26.8 16.6 L26.4 19 H24.2 V16 L26.6 13.4 L25.4 12 L24 13.8 Z"), fill("M25.3 20.8 L26.8 22.4 L25.3 24 L23.8 22.4 Z")],
  place: [fill("M25.2 30 L21 22 L22.6 18.4 H27.8 L29.4 22 Z")], hole: [fill("M25.2 20.4 L26.8 22 L25.2 23.8 L23.6 22 Z")], who: [fill("M25.2 17.2 L27.8 19.4 L26.8 22.4 H23.6 L22.6 19.4 Z"), fill("M20.6 29.2 L22.6 24.4 H27.8 L29.8 29.2 Z")],
};
const sparksUp: Around = (g, shape, t) => { if (shape === "arrow") embers(g, t, 7, [11, 8, 22, 20], 13); else if (shape === "link") embers(g, t, 5, [13, 10, 26, 18], 11); else if (shape === "text") { const y = 9 + 14 * t, k = ease(0, 0.14, t) * (1 - ease(0.86, 1, t)); disc(g, 16, y, 2.5 * k, "rgba(255,140,20,.5)"); disc(g, 16, y, 1.2 * k, "#fff6c8"); glint(g, 16, y, (4.4 - 1.6 * wave(6 * t)) * k, 360 * t, "#ffe27a"); } };
/** A ring of fire chasing its own tail: thin and dark behind, white-hot at the head. */
const firering: Spin = (g, x, y, r, t) => {
  const m = Math.min(192, size(g)), R = r * 0.92;
  lay(g, dye(m, (px, py, _i, o, p) => {
    const dx = px - x, dy = py - y, far = Math.hypot(dx, dy) / r; if (far > 1.9) return;
    const a = Math.atan2(dy, dx) / TAU + 0.5, back = (((t - a) % 1) + 1) % 1, heat = back > 0.9 ? ease(0.9, 1, back) : 1 - 0.82 * ease(0, 0.9, back), off = far - R / r;
    const tongue = noise(a * 12, far * 2 - 5 * t, 12, 5), fine = noise(a * 26, far * 4.2 - 10 * t, 26, 10), reach = off > 0 ? off / (0.26 + 0.5 * heat) : -off / (0.1 + 0.14 * heat);
    const f = 0.5 + 0.78 * heat - reach * 0.92 - (0.5 * tongue + 0.26 * fine) * (0.5 + 0.7 * clamp(reach)) + 0.1, s = step(f); for (let c = 0; c < 4; c++) o[p + c] = FLAME[s + c];
  }));
  embers(g, t, r > 6 ? 5 : 2, [x - r, y, x + r, y - r * 0.5], r * 1.1);
};

/* ---------- 5. Diamond: every shape is cut into facets. The light goes round, and each flashes its colours in turn ---------- */
type Pt = [number, number];
const cut = (...p: Pt[]): Part => fill(`M${p.map(([x, y]) => `${n2(x)} ${n2(y)}`).join(" L")} Z`);
const bar = (x1: number, y1: number, x2: number, y2: number, w: number): Part => { const l = Math.hypot(x2 - x1, y2 - y1), a = ((x2 - x1) / l) * (w / 2), b = ((y2 - y1) / l) * (w / 2), q = 0.8; return cut([x1 - b * q, y1 + a * q], [x1 - a, y1 - b], [x1 + b * q, y1 - a * q], [x2 + b * q, y2 - a * q], [x2 + a, y2 + b], [x2 - b * q, y2 + a * q]); };
const gon = (x: number, y: number, r: number, n = 8, deg = 22.5) => cut(...Array.from({ length: n }, (_, i): Pt => { const a = ((deg + (360 / n) * i) * Math.PI) / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }));
/** A part's corners, once everything that moves it is done. */
const corners = (p: Part): Pt[] => { const v = p.d.match(/-?[\d.]+/g)!.map(Number), out: Pt[] = []; for (let i = 0; i < v.length; i += 2) { let [x, y] = [v[i], v[i + 1]]; for (const [dx, dy, deg = 0, cx = 0, cy = 0, k = 1] of p.go ?? []) { const a = (deg * Math.PI) / 180, u = (x - cx) * k, w = (y - cy) * k; x = u * Math.cos(a) - w * Math.sin(a) + cx + dx; y = u * Math.sin(a) + w * Math.cos(a) + cy + dy; } out.push([x, y]); } return out; };
const ICE = ramp([0, "#2746b0"], [0.3, "#4f8cf2"], [0.6, "#a5dcff"], [0.85, "#eafaff"], [1, "#ffffff"]), RUBY = ramp([0, "#7d0426"], [0.35, "#e01645"], [0.7, "#ff8fa6"], [1, "#fff0f2"]);
/** The light a facet throws back: how bright, and how much red, green and blue it splits off. `way` is where it faces, `tilt` how steeply. */
const sparkle = (way: number, tilt: number, t: number): [number, number, number, number] => { const a = way + 6.2 * tilt - TAU * t, f = (c: number) => Math.max(0, Math.cos(a + c)) ** 9 * 215; return [0.46 + 0.4 * Math.cos(way * 2 + 4 * tilt + TAU * t), f(-0.36), f(0), f(0.36)]; };
type Facets = { x0: number; y0: number; W: number; H: number; kind: Uint16Array; seam: Uint8Array; kinds: [way: number, tilt: number][]; path: Path2D };
/** One gem, cut: which facet each of its pixels is on. Edges lean out, the next ring less, and the table on top is nearly flat. */
const facet = (part: Part, n: number): Facets | null => once("facet", n, [part], () => {
  const k = n / 32, p = corners(part), N = p.length, turned = Math.sign(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % N]; return s + x * v - u * y; }, 0)) || 1;
  const E = p.map(([x, y], i) => { const [u, v] = p[(i + 1) % N], l = Math.hypot(u - x, v - y) || 1; return { x, y, dx: (u - x) / l, dy: (v - y) / l, l, way: Math.atan2(-(u - x) * turned, (v - y) * turned) }; });
  const xs = p.map((c) => c[0]), ys = p.map((c) => c[1]), x0 = Math.max(0, Math.floor(Math.min(...xs) * k) - 1), y0 = Math.max(0, Math.floor(Math.min(...ys) * k) - 1), W = Math.min(n - x0, Math.ceil(Math.max(...xs) * k) + 2 - x0), H = Math.min(n - y0, Math.ceil(Math.max(...ys) * k) + 2 - y0);
  if (W < 1 || H < 1) return null;
  const D = new Float32Array(W * H), I = new Uint8Array(W * H), S = new Float32Array(W * H), kind = new Uint16Array(W * H), seam = new Uint8Array(W * H), kinds: [number, number][] = [], known = new Map<string, number>(), inside = cover([part], n);
  let most = 0.01;
  for (let j = 0; j < D.length; j++) { const x = ((j % W) + x0 + 0.5) / k, y = (((j / W) | 0) + y0 + 0.5) / k; let best = 1e9; for (let i = 0; i < N; i++) { const e = E[i], u = Math.max(0, Math.min(e.l, (x - e.x) * e.dx + (y - e.y) * e.dy)), q = Math.hypot(x - e.x - u * e.dx, y - e.y - u * e.dy); if (q < best) { best = q; I[j] = i; S[j] = (u / e.l) * 2 - 1; } } D[j] = best; if (inside[(((j / W) | 0) + y0) * n + (j % W) + x0] > 0.5 && best > most) most = best; }
  const cx = xs.reduce((a, b) => a + b) / N, cy = ys.reduce((a, b) => a + b) / N, fine = 0.16 / most;
  for (let j = 0; j < D.length; j++) {
    const rel = D[j] / most, s = S[j], side = s < 0 ? -1 : 1; let way = E[I[j]].way, tilt = 0.18;
    if (rel < 0.4) { const r = rel / 0.4, split = Math.abs(s) > 1 - r * 0.9; way += split ? side * 0.62 : 0; tilt = split ? 0.8 : 1; seam[j] = +(Math.abs(Math.abs(s) - 1 + r * 0.9) < 0.1 || Math.abs(rel - 0.4) < fine); }
    else if (rel < 0.74) { way += side * 0.3; tilt = 0.5; seam[j] = +(Math.abs(rel - 0.74) < fine); }
    else way = Math.round((Math.atan2((((j / W) | 0) + y0 + 0.5) / k - cy, ((j % W) + x0 + 0.5) / k - cx) / TAU) * 8) * (TAU / 8);
    const key = `${n2(way)} ${tilt}`; let at = known.get(key); if (at === undefined) { known.set(key, (at = kinds.length)); kinds.push([way, tilt]); } kind[j] = at;
  }
  return { x0, y0, W, H, kind, seam, kinds, path: new Path2D(`M${p.map((c) => c.join(" ")).join(" L")} Z`) };
});
const gems: Body = (parts, t, red, n) => {
  const g = pen(n), tone = red ? RUBY : ICE; g.lineJoin = "miter"; g.miterLimit = 2;
  for (const part of parts) {
    const f = facet(part, n); if (!f) continue;
    const one = pen(n), pic = one.createImageData(f.W, f.H), o = pic.data, paint = f.kinds.map(([way, tilt]) => { const [b, R, G, B] = sparkle(way, tilt, t), q = step(b); return [tone[q] + R, tone[q + 1] + G * (red ? 0.5 : 1), tone[q + 2] + B * (red ? 0.6 : 1)]; });
    for (let j = 0, z = 0; j < f.kind.length; j++, z += 4) { const c = paint[f.kind[j]], more = f.seam[j] ? 74 : 0; o[z] = c[0] + more; o[z + 1] = c[1] + more; o[z + 2] = c[2] + more; o[z + 3] = 255; }
    one.putImageData(pic, f.x0, f.y0);
    g.strokeStyle = red ? "#4c0118" : "#172a78"; g.lineWidth = 1.9; g.stroke(f.path); g.save(); g.clip(f.path); lay(g, one.canvas); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 0.55; g.stroke(f.path); g.restore();
  }
  return g.canvas;
};
const gemKit: Kit = {
  arrow: () => [cut([6.5, 4.5], [7, 21.8], [12.2, 17.2], [20.6, 15.6]), cut([13, 18.4], [16.6, 17.4], [21.4, 24], [20, 26.8], [17, 26.2])],
  hand: (t) => { const y = 0.9 * tap(t); return { parts: [cut([13, 4.4 + y], [15.2, 7 + y], [15.2, 14.6], [13, 17], [10.8, 14.6], [10.8, 7 + y]), cut([17.6, 12], [19.4, 13.6], [19.4, 17], [17.6, 18.6], [15.8, 17], [15.8, 13.6]), cut([21.6, 13.2], [23.2, 14.8], [23.2, 18], [21.6, 19.4], [20, 18], [20, 14.8]), cut([7.6, 15.4], [9.8, 16], [12, 19.6], [11, 21.4], [8.8, 20.6], [6.6, 17.4]), cut([12.6, 18.2], [17.6, 19.6], [23, 19.6], [24, 21.4], [21.4, 27.6], [14.6, 27.6], [11.4, 22.6])] }; }, finger: [13, 4],
  half: () => [cut([16, 3.6], [21, 9.8], [16, 13], [11, 9.8])], mid: () => [gon(16, 16, 2.5, 6, 0)],
  arm: () => [cut([16, 3.6], [19, 8], [16, 11.4], [13, 8])], hub: () => [gon(16, 16, 3.5)],
  text: () => [cut([16, 7.6], [17.4, 9.4], [17.4, 22.6], [16, 24.4], [14.6, 22.6], [14.6, 9.4]), cut([16, 8], [11.4, 6.8], [11.4, 4.8], [16, 5.6], [20.6, 4.8], [20.6, 6.8]), cut([16, 24], [11.4, 25.2], [11.4, 27.2], [16, 26.4], [20.6, 27.2], [20.6, 25.2])],
  aim: [...four([cut([16, 4.6], [17.3, 7.6], [16, 12.6], [14.7, 7.6])]), gon(16, 16, 1.2, 4, 0)],
  no: () => ({ parts: [...Array.from({ length: 8 }, (_, i) => { const a = (i * TAU) / 8 + TAU / 16, b = a + TAU / 8, q = 9.8; return bar(16 + q * Math.cos(a), 16 + q * Math.sin(a), 16 + q * Math.cos(b), 16 + q * Math.sin(b), 3); }), bar(10.8, 10.8, 21.2, 21.2, 3)] }),
  pen: { parts: [cut([5.2, 26.8], [7.4, 19.8], [12.2, 24.6]), cut([8.2, 18.8], [20.4, 6.6], [25.4, 11.6], [13.2, 23.8])] }, up: [cut([16, 3.8], [22.8, 13], [16, 17.6], [9.2, 13]), cut([16, 18.8], [18.8, 21.4], [16, 28], [13.2, 21.4])],
  ask: () => [bar(22, 12.2, 24, 9.8, 2.4), bar(24.4, 9.6, 27.6, 10.4, 2.4), bar(28, 10.8, 27.4, 14.2, 2.4), bar(27, 14.6, 25.2, 18, 2.4), gon(25, 22.2, 1.7, 4, 0)],
  place: [cut([25.2, 30], [20.6, 21.8], [22.6, 17.8], [27.8, 17.8], [29.8, 21.8])], who: [gon(25.2, 19.4, 2.8, 6, 30), cut([20.6, 29], [22.4, 24.4], [28, 24.4], [29.8, 29])],
};
const glints: Around = (g, shape, t) => {
  const spots: Partial<Record<CursorShape, [number, number, number][]>> = { arrow: [[7, 21.6, 0.1], [20.4, 15.6, 0.45], [19.6, 26, 0.78]], link: [[15, 7.4, 0.2], [23.4, 20.6, 0.65]], text: [[16, 6, 0.1], [16, 26, 0.6]], move: [[16, 5, 0], [27, 16, 0.25], [16, 27, 0.5], [5, 16, 0.75]], unavailable: [[9, 9, 0.2], [23, 22, 0.7]] };
  for (const [x, y, when] of spots[shape] ?? []) glint(g, x, y, 5 * near(t, when, 0.13), 24 * (t - when));
};
/** A round brilliant in three dimensions, seen a little from above, turning about its point. Its eighth of a turn looks like where it began. */
const brilliant: Spin = (g, x, y, r, t) => {
  type V = [number, number, number];
  const a = (i: number, rad: number, h: number): V => { const q = (TAU / 8) * (i + t); return [rad * Math.cos(q), h, rad * Math.sin(q)]; }, P = 0.46, see = ([u, v, w]: V): V => [u, v * Math.cos(P) + w * Math.sin(P), -v * Math.sin(P) + w * Math.cos(P)], R = r * 1.36, top = -0.46, faces: V[][] = [];
  for (let i = 0; i < 8; i++) faces.push([a(i, 0.56, top), a(i + 1, 0.56, top), a(i + 0.5, 0.84, -0.24)], [a(i + 0.5, 0.84, -0.24), a(i, 0.56, top), a(i, 1, -0.04), a(i, 0.56, top), a(i - 0.5, 0.84, -0.24)], [a(i, 1, -0.04), a(i + 0.5, 0.84, -0.24), a(i + 1, 1, -0.04)], [a(i, 1, -0.04), a(i + 1, 1, -0.04), a(i + 0.5, 0.5, 0.48)], [a(i + 0.5, 0.5, 0.48), a(i + 1, 1, -0.04), a(i + 1.5, 0.5, 0.48), [0, 1.02, 0]]);
  faces.push(Array.from({ length: 8 }, (_, i) => a(i, 0.56, top)));
  const lit = faces.map((f) => { const v = f.map(see), [p, q, s] = [v[0], v[1], v[2]], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [s[0] - p[0], s[1] - p[1], s[2] - p[2]]; let N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...N) || 1; N = N.map((c) => c / l); const m = v.reduce((c, e) => [c[0] + e[0] / v.length, c[1] + e[1] / v.length, c[2] + e[2] / v.length], [0, 0, 0]); if (N[0] * m[0] + N[1] * (m[1] - 0.2) + N[2] * m[2] < 0) N = N.map((c) => -c); return { v, N, z: m[2] }; }).sort((p, q) => p.z - q.z);
  const draw = (v: V[]) => { g.beginPath(); v.forEach(([u, w], i) => (i ? g.lineTo(x + u * R, y - R * 0.1 + w * R) : g.moveTo(x + u * R, y - R * 0.1 + w * R))); g.closePath(); };
  g.lineJoin = "round"; g.strokeStyle = "#172a78"; g.lineWidth = r * 0.24; for (const f of lit) { draw(f.v); g.stroke(); }
  for (const { v, N } of lit) {
    const front = N[2] > 0, way = Math.atan2(N[1], N[0]), f = (c: number) => Math.max(0, Math.cos(3 * way + 5 * N[2] + c)) ** 6 * 205, q = step(0.14 + 0.42 * (0.5 - 0.5 * N[1]) + 0.4 * Math.cos(5 * way + 3 * N[2]));
    draw(v); g.globalAlpha = front ? 0.8 : 1; g.fillStyle = `rgb(${ICE[q] + f(-0.4)} ${ICE[q + 1] + f(0)} ${ICE[q + 2] + f(0.4)})`; g.fill(); g.globalAlpha = front ? 0.75 : 0.2; g.lineWidth = r * 0.045; g.strokeStyle = "#fff"; g.stroke(); g.globalAlpha = 1;
  }
  glint(g, x - R * 0.52, y - R * 0.52, r * 0.8 * near(t, 0.25, 0.2), 30 * t); glint(g, x + R * 0.8, y - R * 0.06, r * 0.66 * near(t, 0.7, 0.2), -30 * t);
};

/* ---------- 6. Sumi Ink: a loaded brush. The ink runs into the paper, a drop falls, and a circle paints itself ---------- */
/** One pull of the brush through points that each say how hard it's pressed. */
function brush(...p: [x: number, y: number, w: number][]): Part {
  const run: [number, number, number][] = [], on = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 8; k++) { const t = k / 8, [a, b, c, d] = [on(i - 1), on(i), on(i + 1), on(i + 2)]; run.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)) as [number, number, number]); }
  run.push(p[p.length - 1]);
  const side = (k: number) => run.map(([x, y, w], i) => { const [a, b] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return `${n2(x - ((b[1] - a[1]) / l) * (Math.max(0.1, w) / 2) * k)} ${n2(y + ((b[0] - a[0]) / l) * (Math.max(0.1, w) / 2) * k)}`; });
  return fill(`M${[...side(1), ...side(-1).reverse()].join(" L")} Z`);
}
const sumi: Body = (parts, t, red, n) => {
  const { tone, ink, deep } = once(`stroke ${red}`, n, parts, () => { // the brush runs dry toward the end of its pull, and its hairs show
    const a = cover(parts, n, 0.35), d = depth(a, n), tone = new Float32Array(n * n), ink = new Float32Array(n * n), deep = new Float32Array(n * n);
    for (let i = 0; i < d.length; i++) if (a[i]) {
      const x = ((i % n) + 0.5) * (32 / n), y = (((i / n) | 0) + 0.5) * (32 / n), grain = noise(x * 1.7 + y * 0.5, y * 1.7 - x * 0.5, 64, 64), hair = 0.62 * noise((x - y) * 1.7 + 40, (x + y) * 0.13, 256, 64) + 0.38 * noise((x - y) * 4.1 + 40, (x + y) * 0.2, 256, 64), tired = ease(14, 54, x + y);
      ink[i] = 255 * a[i] * ease(0.02, 0.5, d[i] + 0.6 * grain) * (1 - 0.86 * ease(0.78 - 0.3 * tired, 0.88 - 0.26 * tired, hair) * ease(0.25, 0.9, d[i])); tone[i] = 15 + 40 * hair * tired; deep[i] = ease(0.6, 1.8, d[i]);
    }
    return { tone, ink, deep };
  });
  const stroke = dye(n, (x, y, i, o, p) => { const wet = Math.max(0, 1 - Math.abs(((x + y) / 64 - t * 1.4 + 0.2) * 7)) * deep[i], v = tone[i] + 62 * wet; o[p] = red ? 200 + 34 * wet : v; o[p + 1] = red ? 30 + 50 * wet : v + 2; o[p + 2] = red ? 32 + 44 * wet : v + 12; o[p + 3] = ink[i]; }, ink);
  const g = pen(n); g.shadowColor = "rgba(255,253,246,.9)"; g.shadowBlur = (0.8 * n) / 32; g.fillStyle = g.strokeStyle = "#fffdf6"; stamp(g, parts, 0.35, 0.8); g.shadowColor = "transparent"; lay(g, stroke);
  return g.canvas;
};
const seal = (g: G, x: number, y: number, s: number, deg = -6) => at(g, x, y, deg, s / 5, s / 5, () => { g.fillStyle = "#fffdf6"; g.beginPath(); g.roundRect(-3.1, -3.1, 6.2, 6.2, 1.2); g.fill(); g.fillStyle = "#d3261f"; g.beginPath(); g.roundRect(-2.5, -2.5, 5, 5, 0.8); g.fill(); g.fillStyle = "#fffdf6"; g.fill(new Path2D("M-1.2 1.2 A0.95 0.95 0 0 1 -1.3 -0.7 A1.3 1.3 0 0 1 1.1 -0.9 A1.05 1.05 0 0 1 1.2 1.2 Z")); });
const inkKit: Kit = {
  arrow: () => [brush([6.4, 4.3, 0.3], [7, 10, 2.2], [7.6, 17, 2.9], [8.2, 23.6, 0.5]), brush([6.4, 4.3, 0.3], [12.4, 9.2, 3.2], [18, 13.4, 3.4], [23.8, 16.6, 0.4]), brush([8, 22.4, 0.6], [12, 17.4, 3.4], [17, 16.2, 2.6], [22.6, 16.4, 0.6]), fill("M7 6 L8.4 20.6 L12.4 16.8 L19.4 15.4 Z"), brush([12.6, 15.6, 2.6], [15.6, 20.6, 3.5], [18.2, 25, 2.6], [19.6, 28.4, 0.3])],
  small: () => [brush([6.4, 4.3, 0.3], [7, 10, 2.2], [7.6, 17, 2.9], [8.2, 23.6, 0.5]), brush([6.4, 4.3, 0.3], [12.4, 9.2, 3.2], [18, 13.4, 3.4], [23.8, 16.6, 0.4]), fill("M7 6 L8.4 20.6 L12.4 16.8 L19.4 15.4 Z"), brush([8, 22.4, 0.6], [12, 17.4, 3.4], [17, 16.2, 2.6], [22.6, 16.4, 0.6])],
  hand: () => ({ parts: [brush([13, 4.6, 2.2], [13.2, 10, 3.7], [13, 18, 3.6]), brush([17, 11.8, 2.4], [17.2, 15, 3.5], [17, 19, 3.2]), brush([20.6, 13, 2.2], [20.8, 16, 3.3], [20.6, 20, 3]), brush([23.8, 15, 1.8], [24, 17.6, 2.9], [23.4, 21, 2.6]), brush([7, 15.4, 2], [9.4, 18.4, 3.6], [12.4, 22.6, 3.4]), fill("M11.4 17.6 C15 17 21 18 24.8 19 C25 23 23 26 21.4 28 C18.8 27 16.4 28.4 14.2 27.4 C13 25 11.4 23.4 10.6 21 Z")], ink: [line("M15.1 13.4 L15.3 18.4 M18.9 14.4 L19 18.8 M22.3 16 L22.2 19.4", 0.7)] }), finger: [13, 4],
  half: (t) => put([brush([10.2, 11.6, 0.5], [13.4, 8.2, 2.5], [16, 4.2, 0.9]), brush([16, 4.2, 0.9], [18.8, 8.4, 2.9], [22.2, 11.2, 0.3]), brush([16, 5.4, 1], [15.8, 10.6, 2.4], [16, 16.4, 1.7])], [0, 0.6 - 1.2 * wave(t)]),
  arm: (t) => put([brush([16, 3.8, 0.4], [16.5, 7, 3.1], [16, 12.4, 0.7]), brush([13, 8, 0.4], [14.8, 6.6, 1.8], [16, 4.2, 0.4])], [0, 0.5 - wave(t)]),
  text: () => [brush([16.2, 5, 1], [15.6, 10, 2.6], [16.2, 17, 1.9], [15.8, 23, 2.8], [16.2, 27, 0.4]), brush([11.4, 6.8, 0.6], [14.4, 5.4, 2], [20.8, 6, 0.4]), brush([11.8, 26.2, 0.4], [16, 25.4, 2], [20.4, 26.6, 0.5])],
  aim: [brush([16, 4.6, 0.4], [16.3, 8, 1.8], [16, 12.4, 0.4]), brush([27.4, 16, 0.4], [24, 16.3, 1.8], [19.6, 16, 0.4]), brush([16, 27.4, 0.4], [15.7, 24, 1.8], [16, 19.6, 0.4]), brush([4.6, 16, 0.4], [8, 15.7, 1.8], [12.4, 16, 0.4]), fill(dot(16, 16, 0.7))],
  no: () => ({ parts: [brush([23.4, 8.6, 0.8], [16, 5.8, 3], [7.6, 11, 3.6], [7, 19.8, 3.2], [14, 26, 2.8], [23.2, 23, 2.2], [26, 15, 1.4], [24.4, 10.4, 0.4]), brush([9.4, 10, 1.2], [15.8, 16.2, 3.4], [23, 23.4, 0.6])] }),
  pen: { parts: [fill("M4.8 27.4 C6 23.6 6.4 20.2 10.2 18 C12 17.6 14.4 20 14 21.8 C11.8 25.6 8.4 26 4.8 27.4 Z"), line("M13.4 18.6 L24.6 7.4", 2.8)], ink: [line("M11 17.4 L14.6 21", 1)] },
  up: [brush([8, 14.2, 0.5], [12.4, 10, 3], [16, 4, 0.6]), brush([16, 4, 0.6], [19.4, 10.2, 3.4], [24.2, 13.6, 0.3]), brush([16, 6, 1.2], [15.6, 14, 3], [16.4, 22, 2.4], [15.8, 28.2, 0.3])],
  ask: () => [brush([21.6, 13, 0.8], [23.4, 9.8, 2.2], [27.4, 10.2, 2.6], [27.8, 14, 2.4], [25.2, 16, 1.8], [24.9, 19, 0.6])],
  place: [brush([24.9, 30, 0.3], [21.4, 24.4, 2], [21.6, 19.6, 2.2], [25.4, 17.4, 2], [29, 20, 2.2], [28.6, 24.8, 1.8], [25.4, 29.8, 0.3])], who: [fill(dot(25.2, 19.2, 2.4)), brush([20.6, 28.8, 1], [22.4, 25.2, 2.6], [25.4, 24.6, 2.8], [28.2, 25.6, 2.6], [29.8, 28.8, 0.8])],
};
/** A drop that swells, lets go, falls and bursts. */
const drip = (g: G, x: number, y: number, fall: number, t: number) => {
  const s = ease(0.3, 1, (t - 0.3) / 0.7) ** 1.6, r = 1.25 * ease(0, 0.3, t), Y = y + fall * (t < 0.3 ? 0 : ((t - 0.3) / 0.45) ** 2);
  if (t < 0.75) { disc(g, x, Y, r + 0.7, "#fffdf6"); disc(g, x, Y, r, "#14151c"); } else for (let i = 0; i < 6; i++) { const a = TAU * (i / 6 + 0.08), k = (t - 0.75) / 0.25, R = 3 * Math.sqrt(k); g.globalAlpha = 1 - k; disc(g, x + R * Math.cos(a), y + fall + R * 0.6 * Math.sin(a), 0.62 * (1 - 0.5 * s), "#14151c"); g.globalAlpha = 1; }
};
const inkLife: Around = (g, shape, t) => {
  if (shape === "arrow") { seal(g, 25, 22.4, 4.6); drip(g, 8.3, 23.6, 5, t); }
  else if (shape === "link") seal(g, 19.2, 24.2, 4);
  else if (shape === "help") disc(g, 24.8, 22.8, 1.5, "#d3261f"); else if (shape === "move") disc(g, 16, 16, 1.9 + 0.5 * tap(t), "#d3261f"); else if (shape === "pen") disc(g, 25.4, 6.6, 1.4, "#d3261f"); else if (shape === "text") disc(g, 16, 16 + 5.4 * Math.sin(TAU * t), 1.5 + 0.3 * Math.cos(2 * TAU * t), "#d3261f"); else if (shape === "pin") seal(g, 25.2, 22.4, 3);
};
/** A circle in one pull of the brush, hair by hair. It paints itself, dries out at the end, and fades as the next one starts over it. */
const enso: Spin = (g, x, y, r, t) => {
  const big = r > 6, R = r * (big ? 1.14 : 1.16), one = (age: number) => {
    const done = ease(-0.04, 0.56, age) * 0.95, left = 1 - ease(0.92, 1.2, age); if (done <= 0.001 || left <= 0) return;
    const from = -TAU * 0.3, wide = (u: number) => r * (big ? 0.7 : 0.74) * (0.42 + 0.62 * Math.sin(Math.PI * (0.12 + 0.74 * u)) - 0.36 * u);
    g.globalAlpha = left; g.lineCap = "round";
    g.lineCap = "butt"; g.strokeStyle = "#fffdf6"; for (let i = 0; i < 48; i++) { const u = i / 48; if (u > done) break; g.lineWidth = wide(u) + r * 0.2; g.beginPath(); g.arc(x, y, R, from + TAU * (u - 0.008), from + TAU * Math.min(done + 0.008, u + 1 / 36)); g.stroke(); }
    g.lineCap = "round";
    const hairs = big ? 15 : 9;
    for (let h = 0; h < hairs; h++) {
      const o = (h / (hairs - 1)) * 2 - 1, ends = 0.92 - 0.36 * dice(200 + h) * (0.3 + Math.abs(o)), starts = 0.045 * dice(230 + h) * (0.4 + Math.abs(o)), gap = 0.46 + 0.3 * dice(260 + h); g.lineWidth = ((wide(0.4) * 1.5) / hairs) * (0.8 + 0.5 * dice(290 + h)); g.strokeStyle = `rgb(${18 + 26 * dice(320 + h)} ${19 + 26 * dice(320 + h)} ${28 + 30 * dice(320 + h)})`; g.beginPath(); let down = false;
      for (let i = 0; i <= 64; i++) { const u = i / 64; if (u < starts || u > Math.min(done, ends + 0.1) || (u > gap && u < gap + 0.12 * dice(350 + h) && h % 2 === 0)) { down = false; continue; } const a = from + TAU * u, q = R + (o * wide(u)) / 2; if (down) g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); else { g.moveTo(x + q * Math.cos(a), y + q * Math.sin(a)); down = true; } }
      g.stroke();
    }
    if (big && age > 0.56) { g.globalAlpha = left * ease(0.56, 0.6, age); const k = 1 + 0.6 * (1 - ease(0.56, 0.64, age)); seal(g, x + 8.2, y + 8.6, 5 * k); }
    g.globalAlpha = 1;
  };
  one(t + 1); one(t);
};

export const FINE = {
  "liquid-chrome": { kit: chromeKit, loop: 2.4, body: metal, ink: "#0d1026", hole: "#0d1026", shadow: "rgba(20,24,60,.5)", spin: (g, x, y, r, t) => lay(g, metal(drops(x, y, r * 1.2, t), t, false, size(g))) },
  "koi-pond": { kit: pondKit, loop: 2.4, body: water, ink: "rgba(242,255,252,.9)", hole: "#f2fffc", shadow: "rgba(2,40,58,.45)", spin: pond, behind: (g, shape, t) => { if (shape === "arrow" && Math.sin(TAU * t + 0.6) < 0) koi(g, AROUND, t, 0.24, 4.2, 2 * t, KOHAKU); }, front: pondLife },
  sakura: { kit: sakuraKit, loop: 2.4, body: silk, ink: "#d94f87", hole: "#c23a73", shadow: "rgba(120,20,70,.3)", spin: opening, behind: sakuraBack, front: sakuraFront },
  wildfire: { kit: fireKit, loop: 1.8, body: burning, ink: "#ffb02e", hole: "#ffb02e", spin: firering, front: sparksUp },
  diamond: { kit: gemKit, loop: 2.4, body: gems, ink: "#ffffff", hole: "#ffffff", shadow: "rgba(16,30,110,.45)", spin: brilliant, front: glints },
  "sumi-ink": { kit: inkKit, loop: 2.4, body: sumi, ink: "#fffdf6", hole: "#fffdf6", spin: enso, front: inkLife },
} satisfies Record<string, Fine>;
