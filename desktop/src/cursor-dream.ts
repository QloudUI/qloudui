/*
 * Fine cursor packs that are little worlds: the deep sea, a butterfly, a day and a night, a cup of boba and a snow globe. How a fine pack works
 * is in cursor-stuff.ts. Every movement is a whole number of turns per loop, so no pack has a seam.
 */
import { dot, fill, four, line, n2, poly, put, tap, TAU, TIP, wave } from "./cursor-kit";
import type { G, Go, Kit, Part, Spin } from "./cursor-kit";
import { across, at, ball, blur, clamp, dice, disc, down, dye, ease, glint, glove, glow, knuckles, lean, mould, noise, once, pane, pen, ramp, shine, size, step, TURN, type Around, type Body, type Fine } from "./cursor-stuff";

const bead = (x: number, y: number, r: number) => fill(dot(x, y, Math.max(0.05, r)));
const still = (parts: Part[]) => () => parts;
const sway = (deg: number, grow = 1): Go => [0, 0, deg, TIP[0], TIP[1], grow];

/* ---------- 21. Jellyfish: see-through and lit from inside. Light runs through it, its arms trail behind ---------- */
const DEEP = ramp([0, "#5ff4ff"], [0.35, "#4f8dff"], [0.7, "#9a4dff"], [1, "#ff5fd2"]), CORAL = ramp([0, "#ffc79a"], [0.4, "#ff5c66"], [1, "#c90f52"]);
const jelly: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 1.8, 4.4, 0.6), tone = red ? CORAL : DEEP, S = 2.7;
  return glow(pane(parts, n, 1.8, red ? "#7a0a3c" : "#33209a", 0.42, (x, y, i, o, p) => {
    const [lx, ly] = lean(h, n, i), rim = 1 - ease(0, 2.1, d[i]), run = wave(2 * t - d[i] * 0.16 - y * 0.02), s = step((y - 3) / 25 + 0.12 * Math.sin(TAU * t + x * 0.3)), lit = 0.6 + 0.42 * rim + 0.34 * run, hot = 190 * shine(lx, ly, 3.4, 30);
    const cx = Math.floor(x / S), cy = Math.floor(y / S), k = dice(cx * 37 + cy * 61), q = Math.hypot(x / S - cx - 0.3 - 0.4 * dice(cx + cy * 19), y / S - cy - 0.3 - 0.4 * dice(cx * 23 + cy)), spot = k > 0.45 ? (1 - ease(0.08, 0.26, q)) * (0.35 + 0.65 * wave(t + k * 9)) * ease(0.8, 1.8, d[i]) : 0;
    for (let c = 0; c < 3; c++) o[p + c] = tone[s + c] * lit + hot + 210 * spot + 46 * rim; o[p + 3] = 255 * (0.8 + 0.2 * Math.max(rim, spot));
  }), n, [red ? "rgba(255,80,130,.6)" : `rgba(110,120,255,${n2(0.45 + 0.35 * wave(2 * t))})`, 2.4]);
};
/** One arm in the water: it starts at x y, hangs `long` along `deg`, and its wave runs to the tip. */
function tentacle(g: G, x: number, y: number, deg: number, long: number, t: number, off: number, w: number, from: string, to: string, swing = 1.3) {
  at(g, x, y, deg, 1, 1, () => {
    const p = new Path2D(); p.moveTo(0, 0); let X = 0; for (let i = 1; i <= 14; i++) { const k = i / 14; X = swing * k * Math.sin(TAU * (t - k * 0.8 + off)); p.lineTo(X, long * k); }
    g.lineCap = g.lineJoin = "round"; g.strokeStyle = down(g, 0, long, "rgba(51,32,154,.75)", "rgba(51,32,154,0)"); g.lineWidth = w + 0.6; g.stroke(p); g.strokeStyle = down(g, 0, long, from, to); g.lineWidth = w; g.stroke(p); if (w < 1) disc(g, X, long, w * 0.5, "rgba(255,225,255,.75)");
  });
}
const bubble = (g: G, x: number, y: number, r: number) => { if (r < 0.12) return; disc(g, x, y, r, "rgba(190,240,255,.35)"); g.strokeStyle = "rgba(120,190,255,.95)"; g.lineWidth = Math.max(0.28, r * 0.24); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); disc(g, x - r * 0.32, y - r * 0.34, r * 0.26, "#ffffff"); };
/** Bubbles going up from x y. */
const rising = (g: G, x: number, y: number, up: number, n: number, t: number, r = 0.9) => { for (let i = 0; i < n; i++) { const s = (t + i / n) % 1, k = dice(i + 220); bubble(g, x + 5 * (k - 0.5) + 0.8 * Math.sin(TAU * (s * 2 + k)), y - up * s, r * (0.55 + 0.6 * k) * ease(0, 0.15, s) * (1 - ease(0.82, 1, s))); } };
const jellyKit: Kit = {
  arrow: (t) => put([fill("M6.8 4.8 C6.4 10 7 15 8.2 19.6 Q9.8 21.8 11.4 19.4 Q13.2 20.8 14.6 18.2 Q16.6 19.2 17.8 16.8 Q20.2 17.4 20.8 14.8 C16.8 10.8 12 7.4 6.8 4.8 Z")], sway(1.8 * Math.sin(TAU * t), 1 + 0.035 * Math.sin(2 * TAU * t))),
  hand: (t) => ({ parts: put(glove(3.4, 4, 12.8, 4.6), [0, 0.5 * tap(t)]), ink: put(knuckles(3.4, 12.8, 0.6), [0, 0.5 * tap(t)]) }), finger: [13, 4],
  half: (t) => put([fill("M16 4 C20 5.4 22.2 8.6 22.4 12.4 Q20.8 14 19.4 12.4 Q17.8 14.2 16 12.6 Q14.2 14.2 12.6 12.4 Q11.2 14 9.6 12.4 C9.8 8.6 12 5.4 16 4 Z")], [0, 0.7 * Math.sin(TAU * t)]), mid: still([line("M16 12 V20", 1.6)]),
  arm: (t) => put([fill("M16 4 C18.8 5 20.2 7.2 20.4 10 Q19 11.2 18 10 Q17 11.4 16 10.2 Q15 11.4 14 10 Q13 11.2 11.6 10 C11.8 7.2 13.2 5 16 4 Z")], [0, 0.6 * Math.sin(TAU * t)]), hub: (t) => [bead(16, 16, 2.6 + 0.4 * Math.sin(2 * TAU * t))],
  text: (t) => [line("M16 8 V24", 2), fill("M10.6 7.8 C10.8 5.4 13 4.4 16 4.4 C19 4.4 21.2 5.4 21.4 7.8 Q19.8 9.2 18.4 8 Q17.2 9.4 16 8.2 Q14.8 9.4 13.6 8 Q12.2 9.2 10.6 7.8 Z"), line("M12.4 26 Q16 24.4 19.6 26", 1.9), bead(16, 16 + 5 * Math.sin(TAU * t), 1.6)], aim: [...four([line("M16 5.4 V11.4", 1.5), bead(16, 5.6, 1.1)]), bead(16, 16, 0.9)],
  no: () => ({ parts: [line(dot(16, 16, 8.9), 2.9), line("M10.2 10.2 L21.8 21.8", 2.9)] }), pen: { parts: [fill("M5 27 C6 23 7.4 20.6 9.6 18.8 L13.2 22.4 C11.4 24.6 9 26 5 27 Z"), line("M12.4 19.6 L23.4 8.6", 3.6)] }, up: [fill("M16 3.8 C21 6 24 10 24.2 15 Q22.2 17 20.4 15 Q18.4 17.2 16 15.4 Q13.6 17.2 11.6 15 Q9.8 17 7.8 15 C8 10 11 6 16 3.8 Z"), line("M16 14 V26.6", 2.4)],
  ask: (t) => put([line("M22.2 13 C22 9.2 28.4 9.2 28.2 13 C28 15.4 25.2 15.2 25.2 18", 2.2), bead(25.2, 22, 1.4)], [0, 0.6 * Math.sin(TAU * t)]), place: [fill("M25.2 29.6 C24.4 26 20.4 24.6 20.4 20.6 A4.8 4.8 0 0 1 30 20.6 C30 24.6 26 26 25.2 29.6 Z")], hole: [bead(25.2, 20.6, 1.5)], who: [bead(25.2, 19.2, 2.6), fill("M20.6 28.2 C20.4 25.2 22.4 23.8 25.2 23.8 C28 23.8 30 25.2 29.8 28.2 Q28.2 29.8 26.8 28.4 Q25.2 29.8 23.6 28.4 Q22.2 29.8 20.6 28.2 Z")],
};
const PINK = ["rgba(255,130,225,.95)", "rgba(255,130,225,.25)"], AQUA = ["rgba(120,235,255,.95)", "rgba(140,160,255,.2)"];
const arms: Around = (g, shape, t) => {
  if (shape === "arrow") { for (const [x, y, l, c, w] of [[9.6, 19.4, 7.4, AQUA, 0.8], [12.2, 18.6, 9.4, PINK, 1.2], [14.6, 17.6, 8, AQUA, 0.8], [16.8, 16.8, 9.2, PINK, 1.1], [19.2, 15.6, 7, AQUA, 0.8]] as const) tentacle(g, x, y, -22, l, t, x * 0.07, w, c[0], c[1]); rising(g, 25, 27, 17, 3, t); }
  else if (shape === "working" || shape === "help") for (const x of [9.6, 12, 14.6]) tentacle(g, x, 24.4 - 0.72 * x, -22, 5, t, x * 0.07, 0.8, PINK[0], PINK[1], 0.9);
  else if (shape === "link") { for (const x of [13.6, 16.4, 19.2]) tentacle(g, x, 26.4, 0, 4.6, t, x * 0.07, 0.8, AQUA[0], AQUA[1], 0.9); rising(g, 25, 14, 11, 3, t, 0.8); }
  else if (shape === "up") for (const x of [10, 12.6, 19.4, 22]) tentacle(g, x, 15, 0, 8, 0.2, x * 0.07, 0.8, PINK[0], PINK[1], 0.9);
};
const medusa: Spin = (g, x, y, r, t) => { // it swims: the bell squeezes, the body goes up, then it drifts back
  const s = 0.5 + 0.5 * Math.sin(TAU * 2 * t), big = r > 6, w = r * (0.82 + 0.22 * s), h = r * (1.04 - 0.16 * s), Y = y - r * 0.12 + r * 0.16 * Math.sin(TAU * 2 * t + 1.2), k = r / 8.4;
  if (big) rising(g, x + r * 1.1, y + r * 1.2, r * 2.2, 3, t, 1); if (big) rising(g, x - r * 1.25, y + r, r * 1.9, 2, t + 0.3, 0.8);
  for (let i = 0; i < 6; i++) tentacle(g, x + w * (-0.8 + 0.32 * i), Y, (i - 2.5) * -5 * (1 + s), r * (1.15 + 0.22 * dice(i + 8)), 2 * t, i * 0.17, 0.75 * k + 0.12, ...((i % 2 ? PINK : AQUA) as [string, string]), 1.5 * k);
  for (let i = 0; i < 3; i++) tentacle(g, x + w * 0.28 * (i - 1), Y - 0.4, 0, r * 0.95, 2 * t, i * 0.3 + 0.1, 1.9 * k, "rgba(255,190,240,.95)", "rgba(255,120,220,.15)", 1.2 * k);
  const bell = new Path2D(`M${n2(x - w)} ${n2(Y)} C${n2(x - w * 1.06)} ${n2(Y - h * 1.36)} ${n2(x + w * 1.06)} ${n2(Y - h * 1.36)} ${n2(x + w)} ${n2(Y)} ${[0.75, 0.25, -0.25, -0.75].map((m) => `Q${n2(x + w * m)} ${n2(Y + r * 0.3)} ${n2(x + w * (m - 0.25))} ${n2(Y)}`).join(" ")} Z`);
  g.save(); g.shadowColor = "rgba(120,110,255,.9)"; g.shadowBlur = ((2 + 2 * s) * k * size(g)) / 32; g.fillStyle = ball(g, x, Y - h * 0.25, r * 1.25, [0, "rgba(255,170,240,.95)"], [0.35, "rgba(176,104,255,.92)"], [0.75, "rgba(84,130,255,.92)"], [1, "rgba(110,240,255,.98)"]); g.fill(bell); g.restore();
  g.lineJoin = "round"; g.strokeStyle = "#33209a"; g.lineWidth = 0.5 * k + 0.16; g.stroke(bell); g.save(); g.clip(bell); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 0.4 * k; for (const m of [-0.62, -0.22, 0.22, 0.62]) { g.beginPath(); g.moveTo(x, Y - h); g.quadraticCurveTo(x + w * m * 1.3, Y - h * 0.7, x + w * m, Y); g.stroke(); } g.restore();
  for (const m of [-0.3, 0, 0.3]) disc(g, x + w * m, Y - h * (m ? 0.42 : 0.5), r * 0.1, `rgba(255,240,255,${n2(0.5 + 0.5 * s)})`); at(g, x - w * 0.46, Y - h * 0.62, 40, 1, 1, () => { g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.ellipse(0, 0, r * 0.08, r * 0.2, 0, 0, TAU); g.fill(); });
};

/* ---------- 22. Butterfly: the pointer is a wing, blue that changes as it turns. Real ones land on it ---------- */
const MORPHO = ramp([0, "#0b1f86"], [0.35, "#1557f0"], [0.7, "#25b4ff"], [1, "#c9fbff"]), MONARCH = ramp([0, "#a31208"], [0.4, "#ef3d12"], [0.75, "#ff8a1c"], [1, "#ffdf8a"]);
const wing: Body = (parts, t, red, n) => {
  const { d, h, most } = mould(parts, n, 1.1, 3.4, 0.4), tone = red ? MONARCH : MORPHO, wide = Math.min(1.8, most * 0.4), S = 1.75;
  return pane(parts, n, 1.1, red ? "#ffd9b0" : "#a9d4ff", 0.42, (x, y, i, o, p) => {
    const [lx, ly] = lean(h, n, i), a = Math.atan2(y - 25, x - 15), vein = Math.abs(Math.sin(a * 8.5 + 0.12 * Math.hypot(x - 15, y - 25))), scale = 0.06 * (noise(x * 3.2, y * 3.2, 128, 128) - 0.5), s = step(0.5 + 0.3 * Math.sin(a * 2 + 0.16 * (x + y) - TAU * t) + scale * 2 - 0.5 * (0.5 * lx + 0.8 * ly) + 0.32 * Math.max(0, 1 - Math.abs((((x - y * 0.5) / 34 - t + 2.4) % 1) - 0.5) * 6));
    const edge = 1 - ease(wide * 0.82, wide * 1.06, d[i] + 0.35 * Math.sin(a * 17)), dark = Math.max(edge, 0.8 * (1 - ease(0.06, 0.17, vein)) * +(most > 2)), cx = Math.floor(x / S), cy = Math.floor(y / S), q = Math.hypot(x / S - cx - 0.5, y / S - cy - 0.5), dotted = edge * (1 - ease(0.16, 0.3, q)) * +(dice(cx * 17 + cy * 43) > 0.3) * ease(0.25, 0.55, d[i]);
    for (let c = 0; c < 3; c++) o[p + c] = (tone[s + c] * (1 - dark) + [16, 14, 40][c] * dark) * (1 - dotted) + [255, 250, 236][c] * dotted; o[p + 3] = 255;
  });
};
const UPPER = "M0.3 -0.6 C2.4 -7.6 8.6 -11 10.2 -8.4 C11 -4.6 7.4 0.6 0.4 0.8 Z", LOWER = "M0.3 0.4 C5.2 0 8.8 2.6 7.8 6 C6.8 9.8 2.6 9 0.4 2.4 Z";
/** A butterfly 20 wide at size 1. `open` is how far its wings are spread, 0 to 1. */
function flutter(g: G, x: number, y: number, k: number, open: number, deg: number, tone: [string, string, string] = ["#d2fbff", "#1f8dff", "#0c2da8"]) {
  at(g, x, y, deg, k, k, () => {
    const low = new Path2D(LOWER), up = new Path2D(UPPER);
    for (const side of [-1, 1]) at(g, 0, 0, 0, side * Math.max(0.12, open), 1, () => {
      g.lineJoin = "round"; g.strokeStyle = "rgba(169,212,255,.9)"; g.lineWidth = 2; g.stroke(low); g.stroke(up); g.strokeStyle = "#100e28"; g.lineWidth = 1.1; g.stroke(low); g.stroke(up);
      for (const [p, m] of [[low, 0.74], [up, 0.78]] as const) { g.fillStyle = "#100e28"; g.fill(p); at(g, 0.3, 0, 0, m, m, () => { g.fillStyle = ball(g, 1, 0, 11.5, [0, tone[2]], [0.45, tone[1]], [1, tone[0]]); g.fill(p); }); }
      g.strokeStyle = "rgba(16,14,40,.55)"; g.lineWidth = 0.45; g.beginPath(); for (const [a, b] of [[7.2, -6.6], [7.6, -3.4], [5.8, -0.8], [5.8, 3.6], [3.6, 5.8]]) { g.moveTo(0.4, 0); g.lineTo(a, b); } g.stroke();
      for (const [a, b, r] of [[9.2, -7.6, 0.62], [9.2, -5.2, 0.5], [7.9, -2.6, 0.45], [7.2, 4.4, 0.5], [5.8, 7, 0.5], [3.6, 7.2, 0.42]]) disc(g, a, b, r, "#fffaec");
    });
    g.lineCap = "round"; for (const [w, c] of [[2.4, "#100e28"], [0.7, "#5a5f9a"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, -2.4); g.lineTo(0, 4.6); g.stroke(); } g.strokeStyle = "#100e28"; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(-0.6, -5.6, -2.4, -7); g.moveTo(0, -3); g.quadraticCurveTo(0.6, -5.6, 2.4, -7); g.stroke();
  });
}
/** How open the wings are when they flap `n` times a loop: quick down, slow up. */
const flap = (t: number, n: number) => 0.2 + 0.8 * wave(n * t + 0.08 * Math.sin(TAU * n * t)) ** 0.8;
const dust = (g: G, x: number, y: number, R: number, n: number, t: number, r = 0.5) => { for (let i = 0; i < n; i++) { const s = (t + i / n) % 1, a = TAU * dice(i + 330), q = r * (1 - s) * ease(0, 0.12, s); if (q > 0.06) glint(g, x + R * (0.35 + 0.65 * s) * Math.cos(a), y + R * (0.35 + 0.65 * s) * Math.sin(a) + 2.4 * s * s, q * 2.6, 90 * s, i % 3 ? "#7fd6ff" : "#fff3b8"); } };
const wingKit: Kit = {
  arrow: (t) => put([fill("M6.4 4.4 C13 5.4 20.6 9 25 15.4 C26 17.4 24 18.8 21.2 18.4 C19 18.2 17.4 18.4 16 19.4 C17 22.4 15.4 26 12.4 26.2 C9 26 7.2 21.4 6.6 16.4 C6.2 12.4 6 8.4 6.4 4.4 Z")], sway(1.6 * Math.sin(TAU * t))),
  hand: () => ({ parts: glove(3.5, 4, 12.8, 4.6), ink: knuckles(3.5, 12.8, 0.7) }), finger: [13, 4], half: (t) => put([fill("M16 3.8 C20.4 5.4 23.4 8.6 23.2 11.6 C22.6 13.6 19.6 13.4 17.4 12.4 L17.2 16 H14.8 L14.6 12.4 C12.4 13.4 9.4 13.6 8.8 11.6 C8.6 8.6 11.6 5.4 16 3.8 Z")], [0, 0.7 * Math.sin(TAU * t)]),
  arm: (t) => put([fill("M16 3.8 C19 5 21 7.2 20.8 9.4 C20.4 10.8 18.4 10.6 17 10 L16.8 14 H15.2 L15 10 C13.6 10.6 11.6 10.8 11.2 9.4 C11 7.2 13 5 16 3.8 Z")], [0, 0.6 * Math.sin(TAU * t)]), text: still([line("M16 6.6 V25.4", 2), fill("M16 8.4 C13.6 8.8 10.4 7.6 10 5 C12.4 3.8 15 4.8 16 6.6 C17 4.8 19.6 3.8 22 5 C21.6 7.6 18.4 8.8 16 8.4 Z"), fill("M16 23.6 C13.6 23.2 10.4 24.4 10 27 C12.4 28.2 15 27.2 16 25.4 C17 27.2 19.6 28.2 22 27 C21.6 24.4 18.4 23.2 16 23.6 Z")]),
  aim: [...four([fill("M16 4.4 C17.8 6.4 17.8 9.6 16 12.2 C14.2 9.6 14.2 6.4 16 4.4 Z")]), bead(16, 16, 0.9)], no: () => ({ parts: [line(dot(16, 16, 8.9), 3.4), line("M10.2 10.2 L21.8 21.8", 3.2)] }), pen: { parts: [fill("M4.8 27.2 C6.4 22.6 8.2 19.6 11 17.2 C14.6 12 19.8 7 25.4 5 C27.2 6.4 27 8.8 25.6 11.4 C22.8 16 18.6 19.4 14.6 21.2 C12.2 23.8 9.2 25.8 4.8 27.2 Z")] },
  up: [fill("M16 3.8 C22 6 25.8 10.6 25.4 14.6 C24.6 17.4 20.6 17 18.4 15.6 L17.8 27.6 H14.2 L13.6 15.6 C11.4 17 7.4 17.4 6.6 14.6 C6.2 10.6 10 6 16 3.8 Z")], ask: still([line("M22 13.2 C21.8 9 28.6 9 28.4 13.2 C28.2 15.8 25 15.4 25.2 18.6", 2.3), bead(25.2, 22.4, 1.5)]), place: [fill("M25.2 30 C24.2 26.4 20 25 20 20.8 C20.2 16.6 23.4 15.8 25.2 17.4 C27 15.8 30.2 16.6 30.4 20.8 C30.4 25 26.2 26.4 25.2 30 Z")],
  who: [bead(25.2, 19.2, 2.9), fill("M20 29 C20 25.4 22 23.8 25.2 23.8 C28.4 23.8 30.4 25.4 30.4 29 Z")],
};
const VIOLET: [string, string, string] = ["#ffe0fb", "#c25cff", "#5a1fa8"], SUNNY: [string, string, string] = ["#fff2b8", "#ffb52e", "#d1571a"];
const visitors: Around = (g, shape, t) => {
  if (shape === "arrow") { dust(g, 21, 20, 7, 6, t); flutter(g, 23.4 + 1.1 * Math.sin(TAU * t), 23.8 + 0.8 * Math.sin(TAU * 2 * t), 0.5, flap(t, 3), 22 + 8 * Math.sin(TAU * t), VIOLET); }
  else if (shape === "link") { const k = ease(0, 0.2, t) * (1 - ease(0.8, 1, t)); flutter(g, 21.8 - 3.2 * k, 7 + 0.2 * k, 0.36, k > 0.98 ? 0.35 + 0.4 * wave(2 * t) : flap(t, 5), 30, VIOLET); flutter(g, 21, 23.4, 0.34, flap(t, 1), -24, SUNNY); }
  else if (shape === "text") flutter(g, 16 + 1.2 * Math.sin(TAU * 2 * t), 16 + 5 * Math.sin(TAU * t), 0.36, flap(t, 4), 0, VIOLET); else if (shape === "move") flutter(g, 16, 16, 0.42, flap(t, 2), 0, VIOLET); else if (TURN[shape] !== undefined) flutter(g, 16, 16, 0.4, flap(t, 2), 0, VIOLET); else if (shape === "pin") flutter(g, 25.2, 21.4, 0.3, 0.9, 0, SUNNY); else if (shape === "help") flutter(g, 12.4, 12, 0.3, flap(t, 2), 24, VIOLET);
};
const morpho: Spin = (g, x, y, r, t) => { const big = r > 6; if (big) dust(g, x, y, r * 1.5, 10, t, 0.6); flutter(g, x + r * 0.1 * Math.sin(TAU * t), y - r * 0.1 * Math.cos(TAU * 4 * t), r * (big ? 0.128 : 0.14), flap(t, 4), 6 * Math.sin(TAU * t)); };

/* ---------- 23. Day and Night: a cloud that goes from noon to dusk to night to dawn, with the sun and the moon going round it ---------- */
const HOURS = [[[255, 255, 255], [132, 180, 240]], [[255, 222, 176], [232, 104, 146]], [[178, 168, 250], [50, 44, 128]], [[255, 226, 238], [150, 134, 226]]], WRATH = [[255, 176, 170], [196, 26, 62]];
/** The light and the shade of a cloud at a time of the loop. Noon is 0, midnight a half. */
function hour(t: number): number[][] { const k = (((t * 4) % 4) + 4) % 4, i = k | 0, m = ease(0.2, 0.8, k - i), a = HOURS[i], b = HOURS[(i + 1) % 4]; return [0, 1].map((j) => a[j].map((v, c) => v + (b[j][c] - v) * m)); }
const dark = (t: number) => ease(0.1, 0.8, -Math.cos(TAU * t));
/** Heaps of vapour: many round tops pushed into each other, as heights. */
const heaps = (n: number) => once("heaps", n, [], () => {
  const out = new Float32Array(n * n), u = 32 / n;
  for (let j = -1; j < 11; j++) for (let i = -1; i < 11; i++) { const X = 3.2 * (i + (j % 2 ? 0.5 : 0) + 0.5 * dice(i * 7 + j * 31 + 40)), Y = 3 * (j + 0.5 * dice(i * 19 + j * 11 + 90)), R = 2.5 + 0.9 * dice(i * 3 + j * 5 + 60); for (let y = Math.max(0, ((Y - R) / u) | 0); y < Math.min(n, (Y + R) / u); y++) for (let x = Math.max(0, ((X - R) / u) | 0); x < Math.min(n, (X + R) / u); x++) { const q = R * R - ((x + 0.5) * u - X) ** 2 - ((y + 0.5) * u - Y) ** 2; if (q > 0) out[y * n + x] = Math.max(out[y * n + x], Math.sqrt(q) / 3.4); } }
  return blur(out, n, 0.2);
});
const cloud: Body = (parts, t, red, n) => {
  const m = mould(parts, n, 0.7, 3.6, 0.4), d = m.d, h = once("vapour", n, parts, () => { const b = heaps(n); return m.h.map((v, i) => v + 0.62 * b[i] * v); }), [l, s] = red ? WRATH : hour(t), a = TAU * t, hx = 0.6 * Math.sin(a) * (Math.cos(a) < 0 ? -1 : 1), far = dark(t);
  return pane(parts, n, 0.7, `rgb(${s.map((v) => (v * 0.48) | 0)})`, 0.6, (x, y, i, o, p) => {
    const [lx, ly] = lean(h, n, i), k = clamp(1.5 * shine(lx, ly, 2.6, 1.5, hx * 0.8, -0.66) - 0.16), cx = Math.floor(x / 2.3), cy = Math.floor(y / 2.3), c0 = dice(cx * 29 + cy * 47), q = Math.abs(x / 2.3 - cx - 0.5) * Math.abs(y / 2.3 - cy - 0.5) * 60 + Math.hypot(x / 2.3 - cx - 0.5, y / 2.3 - cy - 0.5) * 2.2, star = red || c0 < 0.62 ? 0 : far * (1 - ease(0.35, 1, q)) * wave(2 * t + c0 * 9) * ease(0.7, 1.4, d[i]);
    for (let c = 0; c < 3; c++) o[p + c] = s[c] + (l[c] - s[c]) * k + 190 * star; o[p + 3] = 255;
  });
};
function sun(g: G, x: number, y: number, r: number, deg: number) {
  g.save(); g.shadowColor = "rgba(255,190,60,.8)"; g.shadowBlur = (r * size(g)) / 32; at(g, x, y, deg, 1, 1, () => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (TAU * i) / 10, q = r * (i % 2 ? 1.55 : 1.78); g.moveTo(r * 1.12 * Math.cos(a - 0.17), r * 1.12 * Math.sin(a - 0.17)); g.lineTo(q * Math.cos(a), q * Math.sin(a)); g.lineTo(r * 1.12 * Math.cos(a + 0.17), r * 1.12 * Math.sin(a + 0.17)); } g.lineJoin = "round"; g.strokeStyle = g.fillStyle = "#ffb52e"; g.lineWidth = r * 0.14; g.stroke(); g.fill(); }); g.restore();
  disc(g, x, y, r, "#e8861a"); disc(g, x, y, r * 0.92, ball(g, x - r * 0.3, y - r * 0.35, r * 1.5, [0, "#fffbd6"], [0.5, "#ffd84a"], [1, "#ff9d2e"]));
}
function moon(g: G, x: number, y: number, r: number, deg: number) {
  at(g, x, y, deg, 1, 1, () => { const p = new Path2D(`M${n2(r * 0.5)} ${n2(-r * 0.92)} A${n2(r * 1.05)} ${n2(r * 1.05)} 0 1 0 ${n2(r * 0.92)} ${n2(r * 0.5)} A${n2(r * 0.86)} ${n2(r * 0.86)} 0 0 1 ${n2(r * 0.5)} ${n2(-r * 0.92)} Z`); g.save(); g.shadowColor = "rgba(190,190,255,.95)"; g.shadowBlur = (r * 0.9 * size(g)) / 32; g.lineJoin = "round"; g.strokeStyle = "#4a3f9e"; g.lineWidth = r * 0.22; g.stroke(p); g.restore(); g.fillStyle = across(g, -r, -r, r, r, "#fffdf0", "#ffe9a8"); g.fill(p); for (const [a, b, q] of [[-0.5, 0.1, 0.14], [-0.16, 0.58, 0.11], [-0.42, -0.4, 0.09]]) disc(g, r * a, r * b, r * q, "rgba(214,178,96,.6)"); });
}
/** The sun and the moon on one wheel, half a turn apart. Whichever is under the horizon has gone out. */
function wheel(g: G, x: number, y: number, R: number, r: number, t: number) {
  const a = TAU * t, up = (c: number) => ease(-0.6, -0.2, c); g.globalAlpha = up(Math.cos(a)); if (g.globalAlpha) sun(g, x + R * Math.sin(a), y - R * Math.cos(a), r, 72 * t);
  g.globalAlpha = up(-Math.cos(a)); if (g.globalAlpha) moon(g, x - R * Math.sin(a), y + R * Math.cos(a), r * 1.02, 0); g.globalAlpha = 1;
}
const puffs = (...p: [number, number, number][]): Part[] => p.map(([x, y, r]) => bead(x, y, r));
const CLOUD: [number, number, number][] = [[8.7, 8.8, 1.7], [9.1, 12.6, 2.2], [9.4, 16.2, 2.3], [10, 19.6, 1.9], [10.9, 9.2, 1.8], [13.6, 11.4, 2.1], [12.8, 15, 3], [16.6, 13.5, 2.2], [17, 15.6, 2], [19.8, 15.4, 1.9]];
const skyKit: Kit = {
  arrow: (t) => put([fill("M6.6 4.8 L8.6 20 L13 17 L21 16 Z"), ...puffs(...CLOUD, [14.9, 19.4, 2.1], [16.4, 22.6, 2])], sway(0, 1 + 0.02 * Math.sin(TAU * t))), small: (t) => put([fill("M6.6 4.8 L8.6 20 L13 17 L21 16 Z"), ...puffs(...CLOUD)], sway(0, 1 + 0.02 * Math.sin(TAU * t))),
  hand: (t) => ({ parts: [line("M13 6.4 V18", 3.7), ...puffs([13, 5.9, 2.2], [16.9, 14, 2.3], [20.4, 15, 2.2], [23.4, 16.8, 2], [8.6, 17, 2.1], [10.4, 19.6, 2.3], [13.4, 19.4, 3.6], [18.4, 19.6, 4], [22.4, 21, 3], [12.8, 24, 2.7], [16.6, 25 + 0.2 * Math.sin(TAU * t), 3.1], [20.4, 24.8, 2.8])] }), finger: [13, 4],
  half: (t) => put([fill("M16 4 L21 10.6 H11 Z"), line("M16 9 V16", 2.8), ...puffs([16, 6, 2], [13.6, 8.8, 2], [18.4, 8.8, 2], [11.6, 11, 1.9], [20.4, 11, 1.9], [16, 10.6, 2.4])], [0, 0.6 * Math.sin(TAU * t)]), arm: (t) => put([fill("M16 4 L19.4 8.6 H12.6 Z"), line("M16 8 V14", 2.2), ...puffs([16, 5.8, 1.8], [14, 8, 1.7], [18, 8, 1.7], [16, 9, 1.9])], [0, 0.5 * Math.sin(TAU * t)]), hub: still([bead(16, 16, 2.8)]),
  text: still([line("M16 7 V25", 2.5), ...puffs([12.6, 6.4, 1.7], [15, 5.6, 1.8], [17.4, 5.8, 1.8], [19.6, 6.6, 1.6], [12.6, 25.6, 1.7], [15, 26.3, 1.7], [17.4, 26.2, 1.7], [19.6, 25.5, 1.6])]), aim: [...four([line("M16 6 V11", 1.8), bead(16, 6.2, 1.5)]), bead(16, 16, 0.9)],
  no: (t) => ({ parts: [...Array.from({ length: 14 }, (_, i) => { const a = (TAU * i) / 14; return bead(16 + 9 * Math.cos(a), 16 + 9 * Math.sin(a), 2.3 + 0.25 * Math.sin(TAU * t + i * 1.8)); }), line(dot(16, 16, 9), 2.6), line("M10 10 L22 22", 3.6)] }), pen: { parts: [fill("M5 27 L7.6 19.4 L12.6 24.4 Z"), line("M11.4 20.6 L23 9", 4.2), ...puffs([23.4, 8.8, 2.8], [20.6, 10.4, 2.5], [17.8, 14.4, 2.6], [14.4, 17.4, 2.6], [10.6, 20.6, 2.8])] },
  up: [fill("M16 4 L24 14.4 H8 Z"), line("M16 12 V25.4", 3.6), ...puffs([16, 6.4, 2.4], [13, 9.6, 2.6], [19, 9.6, 2.6], [10.2, 13.2, 2.4], [21.8, 13.2, 2.4], [16, 12.6, 3.2], [16, 25.4, 2.4])], ask: (t) => put([line("M22 13 C22 9 28.4 9 28.4 13 C28.4 15.6 25.2 15.4 25.2 18", 2.7), bead(25.2, 22.2, 1.6)], [0, 0.5 * Math.sin(TAU * t)]),
  place: [fill("M25.2 29.8 L21 22.6 H29.4 Z"), ...puffs([22.6, 20.6, 2.4], [27.8, 20.6, 2.4], [25.2, 18.8, 2.6], [25.2, 22.6, 2.6])], who: [bead(25.2, 19.2, 2.9), ...puffs([22.2, 27, 2.3], [25.2, 26, 2.6], [28.2, 27, 2.3])],
};
const orbit: Around = (g, shape, t) => { if (shape === "arrow") wheel(g, 18.2, 17.2, 8, 2.6, t); else if (shape === "link") wheel(g, 18.8, 17, 8.8, 2.1, t); };
const onTop: Around = (g, shape, t) => { if (shape === "text") { const a = TAU * t; if (Math.cos(a) > 0) sun(g, 16, 16 - 5.4 * Math.sin(a), 1.7, 72 * t); else moon(g, 16, 16 + 5.4 * Math.sin(a), 1.9, 0); } else if (shape === "pin") sun(g, 25.2, 20.8, 1.2, 0); else if (shape === "move") { const k = dark(t); g.globalAlpha = 1 - k; if (k < 1) sun(g, 16, 16, 1.9, 72 * t); g.globalAlpha = k; if (k > 0) moon(g, 16, 16, 2.1, 0); g.globalAlpha = 1; } };
const skies: Spin = (g, x, y, r, t) => { // it rises out of the cloud, crosses the sky and goes down behind it
  const k = r / 8.4, far = dark(t); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.06 + 0.146 * i), q = r * (1.0 + 0.4 * dice(i + 90)); g.globalAlpha = far; glint(g, x + q * Math.cos(a), y + r * 0.2 + q * Math.sin(a), k * (0.9 + 1.1 * wave(2 * t + dice(i + 70))), 0, "#ffe9a8"); g.globalAlpha = 1; }
  wheel(g, x, y + r * 0.36, r * 0.98, r * 0.42, t);
  const parts = puffs(...([[-0.86, 0.72, 0.36], [-0.46, 0.46, 0.46], [0.06, 0.3, 0.54], [0.54, 0.5, 0.44], [0.9, 0.74, 0.34], [-0.4, 0.8, 0.38], [0.1, 0.78, 0.44], [0.5, 0.84, 0.34]] as [number, number, number][]).map(([a, b, q]): [number, number, number] => [x + a * r, y + b * r, q * r])); g.drawImage(cloud(parts, t, false, size(g)), 0, 0, 32, 32);
};

/* ---------- 24. Boba: milk tea that jiggles, with brown sugar running down it and pearls inside ---------- */
const TEA = ramp([0, "#8f4c1f"], [0.35, "#cf9059"], [0.7, "#f0cb9c"], [1, "#fff6e4"]), BERRY = ramp([0, "#9e1238"], [0.35, "#ee4a68"], [0.7, "#ff9aa8"], [1, "#fff0ee"]);
const pearl = (g: G, x: number, y: number, r: number, red = false) => { if (r < 0.1) return; disc(g, x, y, r, red ? "#7a0a26" : "#23100a"); disc(g, x, y, r * 0.88, ball(g, x - r * 0.3, y - r * 0.35, r * 1.5, [0, red ? "#ff6f7e" : "#8a5236"], [0.5, red ? "#c4163a" : "#4a2415"], [1, red ? "#7a0a26" : "#23100a"])); disc(g, x - r * 0.34, y - r * 0.38, r * 0.22, "#ffffff"); };
const milk: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 2.2, 4.2, 0.7), tone = red ? BERRY : TEA, g = pen(n);
  const held = once("pearls", n, parts, () => { const out: [number, number, number, number][] = []; for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const x = 1.4 + 2.9 * i + (j % 2) * 1.45, y = 1.4 + 2.6 * j, at = Math.min(n - 1, ((y / 32) * n) | 0) * n + Math.min(n - 1, ((x / 32) * n) | 0); if (d[at] > 1.5 && dice(i * 41 + j * 17 + 5) < (y - 7) / 15) out.push([x, y, dice(i * 13 + j * 7), 1.24 * ease(1.45, 2, d[at])]); /* smaller near the edge, so none blinks as the edge moves */ } return out; });
  g.drawImage(pane(parts, n, 2.2, red ? "#7a0a26" : "#5a2c14", 0.6, (x, y, i, o, p) => {
    const [lx, ly] = lean(h, n, i), run = noise(x * 0.55 + 3, y * 0.16 - 2 * t, 64, 2), sugar = ease(0.58, 0.76, run) * (1 - ease(9, 20, y)), s = step(clamp(0.42 + 0.5 * shine(lx, ly, 3.4, 1.2) + 0.04 * Math.sin(TAU * t + y * 0.4)) * (1 - 0.62 * sugar)), hot = 230 * ease(0.95, 0.985, shine(lx, ly, 3.4, 1, -0.46, -0.6)); for (let c = 0; c < 3; c++) o[p + c] = tone[s + c] + hot; o[p + 3] = 255;
  }), 0, 0, 32, 32);
  for (const [x, y, k, r] of held) if (r > 0.5) pearl(g, x + 0.34 * Math.sin(TAU * (t + k)), y + 0.42 * Math.sin(TAU * (2 * t + k * 5)), r, red);
  return g.canvas;
};
/** It shakes like pudding: wider as it gets shorter. */
const jiggle = (t: number, x: number = TIP[0], y: number = TIP[1]): Go => [0, 0, 2.2 * Math.sin(2 * TAU * t), x, y, 1 + 0.03 * Math.sin(2 * TAU * t + 1.4)];
/** A striped straw from one place to another; its stripes climb. */
function straw(g: G, x1: number, y1: number, x2: number, y2: number, w: number, t: number) {
  const L = Math.hypot(x2 - x1, y2 - y1); at(g, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, 1, 1, () => {
    const p = new Path2D(); p.roundRect(0, -w / 2, L, w, w * 0.2); g.lineJoin = "round"; g.strokeStyle = "#5a2c14"; g.lineWidth = 1; g.stroke(p); g.fillStyle = "#fffaf2"; g.fill(p); g.save(); g.clip(p); g.fillStyle = "#ff7fa6"; for (let i = -2; i < L / 1.8 + 2; i++) { const s = i * 2.4 + 2.4 * (t % 1); g.beginPath(); g.moveTo(s, w); g.lineTo(s + 1.2, w); g.lineTo(s + 2.4, -w); g.lineTo(s + 1.2, -w); g.fill(); } g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(0, -w * 0.34, L, w * 0.18); g.restore(); });
}
const bobaKit: Kit = {
  arrow: (t) => put([fill("M7.6 5.6 C7 10.8 7.2 16 8.4 20.8 C9.2 22.6 11 21.8 12.4 20.2 C14.4 18.2 17 17.4 20.4 17.2 C22.4 17 22.4 15 20.8 13.8 C17 10.6 12.6 7.6 7.6 5.6 Z")], jiggle(t)), hand: (t) => ({ parts: put(glove(3.9, 4.2, 13, 4.8), jiggle(t, 13, 5)), ink: put(knuckles(3.9, 13, 0.6), jiggle(t, 13, 5)) }), finger: [13, 4],
  half: (t) => put([fill("M16 4.6 C18.4 6.8 21.8 9.6 22 11.8 C21.6 13.4 19.8 13.2 18.2 12.8 V16 H13.8 V12.8 C12.2 13.2 10.4 13.4 10 11.8 C10.2 9.6 13.6 6.8 16 4.6 Z")], [0, 0.8 * Math.sin(TAU * t)]), arm: (t) => put([fill("M16 4.6 C17.8 6.4 20 8.2 20.2 9.8 C19.8 11 18.6 10.8 17.6 10.6 V14 H14.4 V10.6 C13.4 10.8 12.2 11 11.8 9.8 C12 8.2 14.2 6.4 16 4.6 Z")], [0, 0.6 * Math.sin(TAU * t)]), hub: still([bead(16, 16, 3)]),
  text: still([line("M16 6.8 V25.2", 2.6), line("M12.4 6.4 H19.6 M12.4 25.6 H19.6", 2.6)]), aim: [...four([line("M16 6 V11", 2)]), bead(16, 16, 0.9)], no: (t) => ({ parts: put([line(dot(16, 16, 8.4), 3.8), line("M10.8 10.8 L21.2 21.2", 3.6)], [0, 0, 2 * Math.sin(2 * TAU * t), 16, 16]) }), pen: { parts: [fill("M6 26 C6.6 23 7.6 20.8 9 19.4 L12.6 23 C11.2 24.6 9 25.4 6 26 Z"), line("M12 20 L22.4 9.6", 4.6)] },
  up: [fill("M16 4.4 C19.4 8 24 12 24.2 14.8 C23.6 17 21 16.6 18.8 16 V26 C18.6 28 13.4 28 13.2 26 V16 C11 16.6 8.4 17 7.8 14.8 C8 12 12.6 8 16 4.4 Z")], ask: (t) => put([line("M22.4 13 C22.4 9.4 28.2 9.4 28.2 13 C28.2 15.2 25.2 15.2 25.2 17.8", 2.7)], [0, 0, 5 * Math.sin(TAU * t), 25.2, 18]), place: [fill("M25.2 29 C24.4 26.2 20.8 24.8 20.8 20.8 A4.4 4.4 0 0 1 29.6 20.8 C29.6 24.8 26 26.2 25.2 29 Z")], who: [bead(25.2, 19.5, 2.6), fill("M21 28.6 C20.8 25.8 22.6 24.4 25.2 24.4 C27.8 24.4 29.6 25.8 29.4 28.6 Z")],
};
const straws: Around = (g, shape, t) => { if (shape === "arrow") straw(g, 15, 17, 21.4, 28.6, 2.5, t); };
const pearls: Around = (g, shape, t) => {
  if (shape === "text") for (let i = 0; i < 3; i++) { const s = (t + i / 3) % 1; pearl(g, 16, 24.4 - 16.8 * s, 1.25 * ease(0, 0.12, s) * (1 - ease(0.88, 1, s))); } else if (shape === "help") pearl(g, 25.2, 22 - 1.4 * tap(t), 1.6); else if (shape === "link") { const k = tap(t); if (k > 0.3) for (const [a, b] of [[-5, -1], [5.2, -0.6]]) pearl(g, 13 + a * k, 6 + b - 2.4 * Math.sin(Math.PI * k) + 2.4, 0.9); } else if (shape === "arrow") { const s = (t * 2) % 1; pearl(g, 24.6 + 1.4 * Math.cos(TAU * t), 23.4 - 3.4 * Math.sin(Math.PI * s), 1.35); }
  else if (shape === "precision") pearl(g, 16, 16, 0.95); else if (shape === "pin") pearl(g, 25.2, 20.8, 1.6);
};
const cup: Spin = (g, x, y, r, t) => { // it fills up, then somebody drinks it
  const k = r / 8.4, full = 0.34 + 0.6 * ease(0.02, 0.5, t) * (1 - ease(0.6, 0.98, t)), sip = t > 0.58 && t < 0.98, lean2 = 3 * Math.sin(TAU * 2 * t);
  at(g, x, y + 0.8 * k, lean2, k, k, () => {
    straw(g, 1.2, 6.4, 4.4, -12.6, 2.1, sip ? t * 5 : 0);
    const body = new Path2D("M-7 -6 L-5.2 8.4 C-5 10.2 5 10.2 5.2 8.4 L7 -6 Z"); g.lineJoin = "round"; g.strokeStyle = "#5a2c14"; g.lineWidth = 1.5; g.stroke(body); g.fillStyle = "#fffaf2"; g.fill(body); g.save(); g.clip(body);
    const top = 9.6 - 15 * full; g.fillStyle = down(g, top, 10, "#fbe3c2", "#dca36c", "#b06a38"); g.beginPath(); g.moveTo(-9, 12); for (let i = -9; i <= 9; i += 0.75) g.lineTo(i, top + 0.5 * Math.sin(i * 0.8 + TAU * 2 * t) + 0.3 * Math.sin(i * 1.5 - TAU * 3 * t)); g.lineTo(9, 12); g.fill();
    g.fillStyle = "rgba(112,52,20,.55)"; for (const [a, w, l] of [[-5.6, 1.6, 8], [-2.6, 1, 5], [3.4, 1.2, 6.4], [5.8, 1.5, 9]]) { g.beginPath(); g.ellipse(a, -6, w / 2, l + Math.sin(TAU * t + a), 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 9; i++) pearl(g, -3.8 + 1.9 * (i % 5) + (i > 4 ? 0.9 : 0), (i > 4 ? 5.9 : 7.6) - 1.1 * Math.abs(Math.sin(TAU * (2 * t + dice(i + 12)))), 1.15); g.restore();
    if (sip) for (let i = 0; i < 2; i++) { const s = ((t - 0.58) / 0.4 + i / 2) % 1; pearl(g, 1.2 + 3.2 * s, 6.4 - 19 * s, 0.85 * ease(0, 0.1, s) * (1 - ease(0.88, 1, s))); }
    const lid = new Path2D("M-7.6 -6.8 H7.6 V-5.2 H-7.6 Z"); g.strokeStyle = "#5a2c14"; g.lineWidth = 1.3; g.stroke(lid); g.fillStyle = "#ffa3bf"; g.fill(lid);
    if (r > 6) { for (const a of [-2.5, 2.5]) { if (t > 0.48 && t < 0.54) { g.strokeStyle = "#3a1a0c"; g.lineWidth = 0.6; g.lineCap = "round"; g.beginPath(); g.moveTo(a - 0.7, 0.4); g.lineTo(a + 0.7, 0.4); g.stroke(); } else { disc(g, a, 0.2, 0.85, "#3a1a0c"); disc(g, a - 0.25, -0.1, 0.3, "#ffffff"); } disc(g, a * 1.7, 1.9, 0.8, "rgba(255,110,140,.6)"); } g.strokeStyle = "#3a1a0c"; g.lineWidth = 0.6; g.lineCap = "round"; g.beginPath(); if (sip) g.arc(0, 1.9, 0.5, 0, TAU); else g.arc(0, 1.2, 0.95, 0.35, Math.PI - 0.35); g.stroke(); }
    g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 0.8; g.lineCap = "round"; g.beginPath(); g.moveTo(-5.4, -3.6); g.lineTo(-4.3, 5); g.stroke();
  });
};

/* ---------- 25. Snow Globe: clear ice with fresh snow on top of it, and more on its way down ---------- */
const ICE = ramp([0, "#1f5fb0"], [0.35, "#58b0ea"], [0.7, "#bfeaff"], [1, "#ffffff"]);
/** Where snow lies on a shape: a layer on everything that has open sky above it. 1 is deep in the snow, 0 is none. */
const drift = (parts: Part[], n: number) => once("drift", n, parts, () => {
  const { a } = mould(parts, n, 0.5, 2.6, 0.25), out = new Float32Array(n * n), u = 32 / n;
  for (let x = 0; x < n; x++) for (let y = 1; y < n; y++) if (a[y * n + x] > 0.5 && a[(y - 1) * n + x] <= 0.5) { // the top of a column of ice
    let run = 0; while (y + run < n && a[(y + run) * n + x] > 0.5) run++; const deep = Math.min(run * u * 0.6, 1.5 + 1.5 * noise(x * u * 0.75, y * u * 0.1, 64, 64)), up = 0.62 * ease(0, 2, run * u);
    for (let k = -Math.ceil(up / u); k * u < deep; k++) { const i = (y + k) * n + x; if (i >= 0 && i < out.length) out[i] = Math.max(out[i], clamp((deep - k * u) / 0.5)); }
  }
  return blur1(out, n);
});
/** Softens a layer by one pixel each way, so its edge isn't a staircase. */
const blur1 = (a: Float32Array, n: number) => a.map((v, i) => (4 * v + (a[i - 1] ?? 0) + (a[i + 1] ?? 0) + (a[i - n] ?? 0) + (a[i + n] ?? 0)) / 8);
const ice: Body = (parts, t, red, n) => {
  const { h } = mould(parts, n, 0.5, 2.6, 0.25), g = pen(n), snow = drift(parts, n);
  g.drawImage(pane(parts, n, 0.5, red ? "#8a0f2a" : "#1c4f96", 0.62, (x, y, i, o, p) => {
    const [lx, ly] = lean(h, n, i), u = x * 0.3 + y * 0.12, v = y * 0.26 - x * 0.1, fu = u - Math.floor(u), fv = v - Math.floor(v), half = fu > fv ? 1 : 0, face = dice(Math.floor(u) * 13 + Math.floor(v) * 37 + half * 5), crack = Math.min(Math.abs(fu - fv), fu, fv), beam = Math.max(0, 1 - Math.abs((((x + y * 0.7) / 48 - t + 2) % 1) - 0.5) * 7), hot = 200 * shine(lx, ly, 3, 24);
    if (red) { const s = (((x + y) * 0.17 - t) % 1 + 1) % 1, r = ease(0, 0.06, s) * (1 - ease(0.5, 0.56, s)), k = 0.7 + 0.36 * shine(lx, ly, 3, 1.2); for (let c = 0; c < 3; c++) o[p + c] = ([255, 250, 250][c] * (1 - r) + [226, 22, 52][c] * r) * k + hot; }
    else { const s = step(0.52 - 0.6 * (0.5 * lx + 0.8 * ly) + 0.42 * (face - 0.5) + 0.4 * beam); for (let c = 0; c < 3; c++) o[p + c] = ICE[s + c] + hot + (crack < 0.045 ? 70 : 0); }
    o[p + 3] = 255;
  }), 0, 0, 32, 32);
  g.drawImage(dye(n, (_x, _y, i, o, p) => { const v = snow[i], k = ease(0.1, 0.9, v); o[p] = 168 + 87 * k; o[p + 1] = 206 + 49 * k; o[p + 2] = 246 + 9 * k; o[p + 3] = 255 * ease(0.1, 0.5, v); }, snow), 0, 0, 32, 32);
  return g.canvas;
};

const flake = (g: G, x: number, y: number, k: number, deg: number) => { const arm = new Path2D("M0 0 V-3.2 M-1 -2.6 L0 -1.6 L1 -2.6"); g.lineCap = "round"; for (const [w, c] of [[1.5, "#1c4f96"], [0.66, "#ffffff"]] as const) for (let a = 0; a < 360; a += 60) at(g, x, y, deg + a, k, k, () => { g.strokeStyle = c; g.lineWidth = w; g.stroke(arm); }); };
/** Snow falling past: each flake comes down once a loop, on its own line. */
const falling = (g: G, t: number, x1: number, x2: number, y1: number, y2: number, n: number, r = 0.62) => { for (let i = 0; i < n; i++) { const k = dice(i + 510), s = (t + i * 0.618) % 1, x = x1 + (x2 - x1) * ((i + 0.5) / n) + 1.2 * Math.sin(TAU * (s + k)), y = y1 + (y2 - y1) * s, q = r * (0.6 + 0.7 * k) * ease(0, 0.1, s) * (1 - ease(0.88, 1, s)); if (q > 0.08) { disc(g, x, y, q + 0.26, "rgba(60,120,190,.85)"); disc(g, x, y, q, "#ffffff"); } } };
const iceKit: Kit = {
  arrow: still([fill("M6.4 4.6 L7.4 22.6 L9 20.6 L9.8 23.6 L11.6 19.4 L14.6 25.8 L16.4 23.6 L18 24.2 L15.8 17.6 L22.6 16.6 Z")]), small: still([fill("M6.4 4.6 L7.4 22.6 L9 20.6 L9.8 23 L12.4 18.8 L22.6 16.6 Z")]), hand: () => ({ parts: [fill("M11.2 6 L12.4 4.4 H13.8 L15 6 V13 L16.4 11.8 H17.8 L18.8 13.2 V14 L20 13 H21.2 L22.2 14.2 V15.2 L23.4 14.4 L25.4 15.6 L25.6 21.4 L23.2 25.6 L22.8 28.6 L21 27.2 L19.4 29.2 L17.6 27.4 L15.6 28.8 L13.8 27 L13.2 25 L9.6 21.6 L6.6 18 L8 15.6 L9.4 15.6 L11.2 17.4 Z")], ink: [line("M15 14 V17.8 M18.8 15 V18.2 M22.2 16 V18.6", 0.6)] }), finger: [13, 5],
  half: (t) => put([fill("M16 3.8 L22 11.4 L18.2 10.8 L18 16 H14 L13.8 10.8 L10 11.4 Z")], [0, 0.6 * Math.sin(TAU * t)]), arm: (t) => put([fill("M16 3.8 L20.2 9.4 L17.6 9 L17.4 14 H14.6 L14.4 9 L11.8 9.4 Z")], [0, 0.5 * Math.sin(TAU * t)]), text: still([fill("M10.8 5.2 L21.2 5 L20.8 8 L17.5 8.4 L17.4 23.8 L21 24.4 L21.2 27 L10.8 27 L11 24.4 L14.6 23.8 L14.5 8.4 L11.2 8 Z")]),
  aim: [...four([line("M16 5.2 V11.8 M14.2 5.8 L16 7.6 L17.8 5.8 M14.6 8.4 L16 9.8 L17.4 8.4", 1)]), bead(16, 16, 0.8)], no: () => ({ parts: [line(dot(16, 16.2, 8.8), 3.2), line("M10.4 10.6 L21.6 21.8", 3)] }), pen: { parts: [fill("M4.8 27.2 L7.6 18.6 L21 5.2 L26.8 11 L13.4 24.4 Z")] }, up: [fill("M16 4 L24.4 14.8 L18.8 14 L18.4 27.6 L16.8 25.8 L15.6 28.4 L13.6 26.6 L13.2 14 L7.6 14.8 Z")],
  ask: still([line("M22.2 13.4 V11 L23.6 9.6 H26.8 L28.2 11 V13.8 L25.2 16 V18.6", 2.2), fill(poly(6, 25.2, 22.2, 1.6))]), place: [fill("M25.2 30 L20.4 21.8 L21.8 17.8 L25.2 16.4 L28.6 17.8 L30 21.8 Z")], hole: [fill(poly(6, 25.2, 21.2, 1.3))], who: [fill(poly(8, 25.2, 19.4, 2.9, 22.5)), fill("M20.4 29.2 L21.4 25.4 L25.2 23.8 L29 25.4 L30 29.2 Z")],
};
const weather: Around = (g, shape, t) => {
  if (shape === "arrow") { falling(g, t, 11, 30, 3, 29, 7); flake(g, 24.6, 23.6 + 0.6 * Math.sin(TAU * t), 1.05, 60 * t); } else if (shape === "link") { falling(g, t, 16, 29, 2, 12, 4, 0.5); flake(g, 18.2, 22.4, 0.92, 60 * t); } else if (shape === "text") falling(g, t, 11, 21, 8, 26, 3, 0.5);
  else if (shape === "move") flake(g, 16, 16, 1.2, 60 * t); else if (TURN[shape] !== undefined) flake(g, 16, 16, 0.95, 60 * t); else if (shape === "help") falling(g, t, 9, 27, 4, 20, 4, 0.45); else if (shape === "up") flake(g, 16, 18.6, 0.7, 0);
};
const fir = (g: G, x: number, y: number, k: number) => at(g, x, y, 0, k, k, () => { g.fillStyle = "#5a3416"; g.fillRect(-0.4, -1, 0.8, 1.2); for (const [b, w, h] of [[-0.8, 2.4, 2.8], [-2.5, 1.9, 2.5], [-4, 1.35, 2.2]]) { g.fillStyle = "#12553f"; g.beginPath(); g.moveTo(-w, b); g.lineTo(0, b - h); g.lineTo(w, b); g.fill(); g.fillStyle = "#f4fbff"; g.beginPath(); g.moveTo(-w * 0.5, b - h * 0.5); g.lineTo(0, b - h - 0.1); g.lineTo(w * 0.5, b - h * 0.5); g.lineTo(w * 0.16, b - h * 0.36); g.lineTo(-w * 0.12, b - h * 0.5); g.fill(); } });
const globe: Spin = (g, x, y, r, t) => { // a cabin in the snow, shaken up once a loop
  const k = r / 8.4; at(g, x, y - 0.8 * k, 3 * Math.sin(TAU * 2 * t) * (1 - ease(0.1, 0.5, t)) * ease(0, 0.06, t), k, k, () => {
    const R = 9.6, foot = new Path2D("M-7.2 7.4 H7.2 L8.6 12 C8.6 13 -8.6 13 -8.6 12 Z"); g.lineJoin = "round"; g.strokeStyle = "#3a1c0c"; g.lineWidth = 1.2; g.stroke(foot); g.fillStyle = across(g, -8, 0, 8, 0, "#8a4a24", "#d98c4c", "#7a3c1a"); g.fill(foot); g.fillStyle = "#ffd45a"; g.beginPath(); g.roundRect(-2.6, 9.4, 5.2, 1.7, 0.5); g.fill();
    disc(g, 0, 0, R + 0.6, "#1c4f96"); disc(g, 0, 0, R, ball(g, 0, 2, R * 1.2, [0, "#7fb6f0"], [0.55, "#3a6cc0"], [1, "#152f78"])); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
    disc(g, 4.6, -4.8, 1.5, "#fff6cf"); g.fillStyle = "#dff1ff"; g.beginPath(); g.ellipse(-3, 8.4, 10, 4.2, 0, 0, TAU); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(4, 9, 9, 4, 0, 0, TAU); g.fill(); fir(g, -5.6, 5.4, 1.05); fir(g, 6.3, 5.8, 0.86);
    g.fillStyle = "#7a3c1a"; g.fillRect(-2.6, 1.6, 5.4, 4); g.fillStyle = "#4a220e"; for (const b of [2.7, 3.8, 4.9]) g.fillRect(-2.6, b, 5.4, 0.22); g.fillStyle = "#4a220e"; g.fillRect(1, 3, 1.3, 2.6); g.save(); g.shadowColor = "#ffce5a"; g.shadowBlur = ((1.6 + 0.8 * Math.sin(TAU * 3 * t)) * k * size(g)) / 32; g.fillStyle = "#ffe27a"; g.fillRect(-1.8, 2.7, 1.7, 1.6); g.restore();
    g.fillStyle = "#5a2c14"; g.fillRect(1.2, -2.6, 1, 2.4); g.fillStyle = "#ffffff"; g.strokeStyle = "#b9d8f4"; g.lineWidth = 0.4; g.beginPath(); g.moveTo(-3.6, 2); g.lineTo(0.1, -1.6); g.lineTo(3.8, 2); g.quadraticCurveTo(3, 2.6, 2.4, 1.9); g.quadraticCurveTo(0.8, 2.6, 0.1, 1.8); g.quadraticCurveTo(-1.2, 2.6, -2.2, 1.9); g.quadraticCurveTo(-3, 2.6, -3.6, 2); g.fill(); g.stroke();
    for (let i = 0; i < 3; i++) { const s = (t + i / 3) % 1; disc(g, 1.7 + 0.7 * Math.sin(TAU * s) + s, -3 - 4 * s, 0.35 + 0.5 * s, `rgba(255,255,255,${n2(0.6 * (1 - s))})`); }
    for (let i = 0; i < 26; i++) { const a = dice(i + 610), b = dice(i + 650), s = (t + b) % 1; disc(g, -9 + 18 * a + 1.6 * Math.sin(TAU * (s + a)), -9.6 + 17.6 * s, 0.26 + 0.3 * dice(i + 690), "#ffffff"); } g.restore();
    g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R * 0.82, -2.7, -1.95); g.stroke(); g.lineWidth = 0.7; g.strokeStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(0, 0, R * 0.86, 0.3, 0.9); g.stroke();
  });
};

export const DREAM = {
  jellyfish: { kit: jellyKit, loop: 2.4, body: jelly, ink: "rgba(51,32,154,.6)", hole: "#ffffff", spin: medusa, behind: arms },
  butterfly: { kit: wingKit, loop: 2.4, body: wing, ink: "rgba(16,14,40,.8)", hole: "#fffaec", shadow: "rgba(20,20,70,.35)", spin: morpho, front: visitors },
  "day-and-night": { kit: skyKit, loop: 2.4, body: cloud, ink: "rgba(90,80,160,.5)", hole: "#ffffff", spin: skies, behind: orbit, front: onTop },
  boba: { kit: bobaKit, loop: 2.4, body: milk, ink: "rgba(90,44,20,.6)", hole: "#23100a", shadow: "rgba(70,30,10,.35)", spin: cup, behind: straws, front: pearls },
  "snow-globe": { kit: iceKit, loop: 2.4, body: ice, ink: "rgba(28,79,150,.7)", hole: "#1c4f96", shadow: "rgba(20,50,110,.35)", spin: globe, front: weather },
} satisfies Record<string, Fine>;
