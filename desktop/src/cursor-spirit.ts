/*
 * Anime packs that are places to dream about: a great wave, a whale that swims in the night sky, a train between the stars, a witch's hat and a festival of
 * lanterns. All of it is our own. The brushes are in cursor-toon.ts. Every movement is a whole number of turns per loop.
 */
import { dot, fill, line, n2, star, TAU, TIP, wave } from "./cursor-kit";
import type { G, Part, Spin } from "./cursor-kit";
import { across, at, ball, dice, disc, down, ease, glint, glow, mould, noise, pane, pen, type Around, type Body, type Fine } from "./cursor-stuff";
import { bead, cel, edges, inked, kit, lamp, lit, onArrow, orbit, puff, ribbon, set, sway, tint, tones, track } from "./cursor-toon";

const WHITE = [255, 255, 255], CLOUD: [string, string, string] = ["#ffffff", "#d6e0fb", "#8f9fdc"];

/* ---------- 46. Great Wave: flat blues in bands, like an old woodblock print, with claws of foam ---------- */
const SEA = [[20, 54, 112], [44, 112, 172], [150, 208, 222]], TIDE = [[112, 18, 40], [206, 52, 58], [250, 170, 140]], FOAM = [252, 249, 238], PAPERY = "#f7f0dc", DEEPINK = "#0f2450";
const tide: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.45, 3.2, 0.4), T = red ? TIDE : SEA;
  return edges(pane(parts, n, 0.45, DEEPINK, 0.5, (x, y, i, o, p) => {
    const X = x - 22, Y = y - 22.5, a = Math.atan2(Y, X), u = (((Math.hypot(X, Y) * 0.2 - a / TAU + 0.05 * Math.sin(3 * a + TAU * t) - t) % 1) + 2) % 1; for (let m = 0; m < 3; m++) o[p + m] = T[0][m]; o[p + 3] = 255; tint(o, p, T[1], ease(0.4, 0.44, u) * (1 - ease(0.95, 0.99, u))); tint(o, p, T[2], ease(0.74, 0.78, u) * (1 - ease(0.88, 0.92, u))); // bands that wind out of its hollow
    const rim = 0.9 + 0.8 * Math.abs(Math.sin((x - y) * 0.62 + 0.6 * Math.sin(TAU * t))), top = ease(-0.03, 0.03, lamp(h, n, i)); tint(o, p, [15, 36, 80], top * (1 - ease(rim + 0.32, rim + 0.42, d[i]))); tint(o, p, FOAM, top * (1 - ease(rim, rim + 0.1, d[i])));
  }), parts, n, 0.45, [PAPERY, 1.1]);
};
/** Fingers of foam that reach out from a crest at x y, along `deg`. */
function claws(g: G, x: number, y: number, deg: number, k: number, t: number, n = 6) {
  at(g, x, y, deg, k, k, () => { for (const w of [1, 0]) for (let i = 0; i < n; i++) { const a = -62 + (124 * i) / (n - 1) + 6 * Math.sin(TAU * (t + i * 0.17)), L = 3.1 + 1.5 * dice(i + 7) + 0.5 * Math.sin(TAU * (2 * t + i * 0.3)); at(g, 0, 0, a, 1, 1, () => { const p = new Path2D(`M0 -1.3 C${n2(L * 0.5)} -1.5 ${n2(L)} -1 ${n2(L + 0.7)} 1.2 C${n2(L * 0.8)} 0.4 ${n2(L * 0.5)} 0.8 0 1.2 Z`); if (w) { g.strokeStyle = DEEPINK; g.lineWidth = 1; g.lineJoin = "round"; g.stroke(p); } else { g.fillStyle = "#fcf9ee"; g.fill(p); } }); } disc(g, -0.3, 0, 1.7, "#fcf9ee"); });
}
const spray = (g: G, x: number, y: number, n: number, t: number, wide: number, seed: number) => { for (let i = 0; i < n; i++) { const s = (t + dice(i + seed)) % 1, q = 0.35 + 0.45 * dice(i + seed + 20), X = x + wide * (dice(i + seed + 40) - 0.3) * s, Y = y - 5 * Math.sin(Math.PI * s) * (0.5 + dice(i + seed + 60)) + 4 * s * s, r = q * Math.sin(Math.PI * s); if (r > 0.1) { disc(g, X, Y, r + 0.28, DEEPINK); disc(g, X, Y, r, "#fcf9ee"); } } };
const waveKit = kit({
  arrow: (t) => [{ ...fill("M6.4 4.4 C14.4 4.8 23 8.4 25.8 15 C26.8 18 26 20.4 23.8 20.6 C23.4 18 20.6 16.8 18.8 18.6 C17.2 20.4 18.2 23.2 20.2 25.2 C14.8 27.2 10.4 23.4 8.4 17.6 C7 13.4 6.4 8.8 6.4 4.4 Z"), go: [sway(1.8 * Math.sin(TAU * t))] }], hand: [3.6, 4.1, 12.9, 4.9], head: [fill("M0 0 C1.4 3.6 4.4 5.6 6.8 6.6 C5 7.2 3.6 8.4 3 10 C1.8 8.6 0.8 8.2 0 8.2 C-0.8 8.2 -1.8 8.6 -3 10 C-3.6 8.4 -5 7.2 -6.8 6.6 C-4.4 5.6 -1.4 3.6 0 0 Z")], stem: 2.3, bit: [bead(0, 0, 2)],
  cap: [line("M-5.8 1 C-4.6 -2 -2 -2 -0.4 0.4 C1.4 -2.4 4.8 -2.2 5.8 0.6", 1.9)], no: [line("M16 6.8 C21.4 6.4 25.4 10.6 25.2 16 C25 21.4 20.8 25.4 15.8 25.2 C10.6 25 6.8 20.8 6.8 15.8 C6.8 12.4 8.6 9.4 11.6 7.8", 2.9), line("M9.8 10.6 C13.4 12 18.6 19.4 22.4 21.6", 2.7)], bob: (t) => 0.9 * Math.sin(TAU * t),
});
const crest: Around = (g, shape, t) => { onArrow(g, shape, () => { const a = (1.8 * Math.sin(TAU * t) * Math.PI) / 180; const put = (u: number, v: number, deg: number, k: number, n: number, o: number) => claws(g, TIP[0] + (u - TIP[0]) * Math.cos(a) - (v - TIP[1]) * Math.sin(a), TIP[1] + (u - TIP[0]) * Math.sin(a) + (v - TIP[1]) * Math.cos(a), deg, k, t + o, n); put(18.6, 7.4, -34, 0.42, 4, 0.2); put(24.2, 11.6, -8, 0.52, 5, 0.5); put(24.4, 19, 96, 0.92, 7, 0); }); if (shape === "arrow") spray(g, 22, 24.6, 7, t, 11, 900); else if (shape === "link") { claws(g, 20.6, 26.4, -20, 0.56, t, 5); claws(g, 11.6, 26.6, 200, 0.5, t + 0.5, 5); spray(g, 21, 11, 5, t, 10, 940); } };
const breaker: Spin = (g, x, y, r, t) => { // a wave that chases itself round a red sun
  const k = r / 8.4, big = r > 6, head = TAU * t, N = 90, long = 5.2, R = 9.4 * k; disc(g, x, y, 4.9 * k, PAPERY); disc(g, x, y, 4.3 * k, "#e2402f"); const band = (off: number, w: (q: number) => number, c: string) => { g.lineCap = "round"; g.strokeStyle = c; for (let i = N; i > 0; i--) { const q = 1 - i / N, W = w(q) * k; if (W < 0.05) continue; const a = head - (long * i) / N, b = head - (long * (i - 1)) / N, S = R + off * q * k; g.lineWidth = W; g.beginPath(); g.moveTo(x + S * Math.cos(a), y + S * Math.sin(a)); g.lineTo(x + S * Math.cos(b), y + S * Math.sin(b)); g.stroke(); } };
  band(0, (q) => 7.4 * q ** 0.7 + 1.2, PAPERY); band(0, (q) => 6.4 * q ** 0.7 + 0.4, DEEPINK); band(0, (q) => 5.4 * q ** 0.7, "#143670"); band(0.9, (q) => 3 * q ** 0.8, "#2c70ac"); band(-1.5, (q) => 1 * q, "#96d0de"); band(0.7, (q) => 0.7 * q, "#96d0de");
  for (const w of [1, 0]) for (let i = 0; i < 26; i++) { const q = 0.12 + (0.88 * i) / 26, a = head - long * (1 - q), S = R + (3.1 * q ** 0.7 + 0.1) * k, s = (0.5 + 0.75 * q * (0.7 + 0.5 * dice(i + 960))) * k; disc(g, x + S * Math.cos(a), y + S * Math.sin(a), s + (w ? 0.45 * k : 0), w ? DEEPINK : "#fcf9ee"); }
  claws(g, x + (R + 0.6 * k) * Math.cos(head + 0.06), y + (R + 0.6 * k) * Math.sin(head + 0.06), t * 360 + 100, 1.18 * k, 2 * t, 7); if (big) for (let i = 0; i < 6; i++) { const s = (2 * t + i / 6) % 1, a = head + 0.35 + 0.55 * s, S = R + (dice(i + 980) - 0.35) * 6 * s; disc(g, x + S * Math.cos(a), y + S * Math.sin(a), 0.75 * Math.sin(Math.PI * s) + 0.25, DEEPINK); disc(g, x + S * Math.cos(a), y + S * Math.sin(a), 0.75 * Math.sin(Math.PI * s), "#fcf9ee"); }
};

/* ---------- 47. Sky Whale: the night sky on its back, and it swims through clouds ---------- */
const HEAVEN = [[20, 22, 78], [58, 48, 158], [126, 92, 224], [92, 190, 240]], DAWN = [[92, 14, 58], [196, 44, 92], [255, 116, 120], [255, 196, 150]];
/** The sky at a place: four flat bands, dark to light, with stars that blink. */
const heaven = (o: Uint8ClampedArray, p: number, x: number, y: number, t: number, T: number[][], S = 2.9) => {
  const u = 0.5 + 0.034 * (x * 0.5 + y - 24) + 0.1 * Math.sin(x * 0.36 - y * 0.2 + TAU * t) + 0.1 * (noise(x * 0.4, y * 0.4, 32, 32) - 0.5), c = u < 0.34 ? 0 : u < 0.6 ? 1 : u < 0.82 ? 2 : 3; for (let m = 0; m < 3; m++) o[p + m] = T[c][m]; o[p + 3] = 255;
  const a = Math.floor(x / S), b = Math.floor(y / S), q = dice(a * 41 + b * 67), X = Math.abs(x / S - a - 0.3 - 0.4 * dice(a * 7 + b)), Y = Math.abs(y / S - b - 0.3 - 0.4 * dice(a + b * 13)), on = 0.35 + 0.65 * wave(t * (1 + (q > 0.7 ? 1 : 0)) + q * 5); if (q > 0.34) tint(o, p, [255, 250, 220], on * (1 - ease(0.06, 0.13, X + Y + 5 * X * Y)));
};
const night: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.8, 3.4, 0.4), T = red ? DAWN : HEAVEN;
  return edges(pane(parts, n, 0.8, "#0d0f3c", 0.5, (x, y, i, o, p) => { heaven(o, p, x, y, t, T); const l = lamp(h, n, i); tint(o, p, T[3], 0.75 * ease(0.1, 0.16, l)); tint(o, p, T[0], 0.55 * (1 - ease(-0.2, -0.14, l))); tint(o, p, WHITE, 0.5 * ease(0.1, 0.16, l) * (1 - ease(0.7, 0.8, d[i]))); }), parts, n, 0.8, ["#d7e4ff", 0.95]);
};
const FLUKE = "M0 -1.4 C0.8 1 3.2 2 6.6 0.8 C5.8 4 2.8 5.4 0 4 C-2.8 5.4 -5.8 4 -6.6 0.8 C-3.2 2 -0.8 1 0 -1.4 Z";
const whaleKit = kit({
  arrow: (t) => [fill("M6.4 4.4 C12.4 3.8 19.2 6.8 22.2 11.8 C23.8 14.6 24.4 17.6 25 20.2 L23.4 22.4 C18.6 23.4 12.4 22 9.2 17.4 C6.6 13.6 5.8 8.6 6.4 4.4 Z"), ...set([fill(FLUKE)], 24.2, 21.6, 0.94, -42 + 13 * Math.sin(TAU * t))], hand: [3.7, 4.1, 13, 4.5], head: [fill("M0 0 C3.2 1.8 5.6 5 5.8 8.6 C3.8 7.8 1.8 7.8 0 9 C-1.8 7.8 -3.8 7.8 -5.8 8.6 C-5.6 5 -3.2 1.8 0 0 Z")], stem: 2.3, bit: [fill("M-2.6 0.4 C-2.2 -1.8 1 -2.2 2 -0.4 L3 -1.4 L2.9 1.4 L2 0.8 C0.8 2 -2 2 -2.6 0.4 Z")],
  cap: [fill("M0 2.4 C-0.8 0.4 -3 -0.4 -6.4 0 C-5.6 -2.6 -2.4 -3.4 0 -1.8 C2.4 -3.4 5.6 -2.6 6.4 0 C3 -0.4 0.8 0.4 0 2.4 Z")], no: [line(dot(16, 16, 9.1), 3), line("M9.6 21.2 C13.4 20.6 19.4 14.6 22.2 10.6", 2.8)], bob: (t) => 0.9 * Math.sin(TAU * t),
});
/** A whale from the side, about 22 long, looking right. Its tail beats. */
function whale(g: G, x: number, y: number, k: number, deg: number, t: number, flip: number) {
  at(g, x, y, deg, k, k * flip, () => {
    const b = 0.5 * Math.sin(TAU * t), body = new Path2D(`M10 0.8 C9.8 -3.4 5 -5.4 0 -5 C-4 -4.6 -7 -2.6 -9.6 ${n2(-0.6 + b)} L-9.6 ${n2(0.8 + b)} C-7 2.4 -4.4 4.2 0 4.6 C5 5 10 4.4 10 0.8 Z`), tail = new Path2D(`M-9 ${n2(b)} C-10.6 ${n2(-0.8 + 2 * b)} -11.8 ${n2(-3 + 4 * b)} -14.4 ${n2(-3.6 + 5 * b)} C-14 ${n2(-1.4 + 4 * b)} -13 ${n2(0.2 + 4 * b)} -12 ${n2(0.6 + 3 * b)} C-13 ${n2(1.4 + 4 * b)} -13.4 ${n2(2.8 + 4 * b)} -13.2 ${n2(4.4 + 5 * b)} C-11 ${n2(3.6 + 4 * b)} -10 ${n2(1.8 + 2 * b)} -9 ${n2(0.8 + b)} Z`);
    for (const p of [tail, body]) { g.lineJoin = "round"; g.strokeStyle = "#d7e4ff"; g.lineWidth = 2.3; g.stroke(p); } for (const p of [tail, body]) { g.strokeStyle = "#0d0f3c"; g.lineWidth = 1.3; g.stroke(p); } g.fillStyle = "#4a3cb0"; g.fill(tail); g.fillStyle = across(g, -8, 3, 6, -5, "#2b2780", "#4a3cb0", "#7e5ce0", "#5cbef0"); g.fill(body);
    g.save(); g.clip(body); g.fillStyle = "#e4ecff"; g.beginPath(); g.moveTo(11, 1); g.bezierCurveTo(6, 1.4, 2, 2.6, -4, 4.4); g.lineTo(-2, 7); g.lineTo(11, 7); g.fill(); g.strokeStyle = "#93a2e0"; g.lineWidth = 0.5; g.beginPath(); for (const q of [0.9, 1.9, 2.9]) { g.moveTo(10, 1.2 + q); g.bezierCurveTo(6, 1.6 + q, 3, 2.6 + q * 0.8, -1, 4 + q * 0.5); } g.stroke(); for (let i = 0; i < 7; i++) glint(g, -6 + 2.1 * i, -2.6 - 1.2 * Math.sin(i * 0.5) + 1.8 * dice(i + 5), 0.55 + 0.6 * wave(t + dice(i)), 0, "#fff8dc"); g.restore();
    disc(g, 6, 0.1, 0.8, "#0d0f3c"); disc(g, 6.25, -0.15, 0.28, "#ffffff"); g.strokeStyle = "#0d0f3c"; g.lineWidth = 0.5; g.lineCap = "round"; g.beginPath(); g.moveTo(9.6, 1.3); g.quadraticCurveTo(7.8, 1.2, 7, 2); g.stroke(); at(g, 1.6, 2.6, 18 * Math.sin(TAU * t), 1, 1, () => inked(g, "M0 0 C-0.6 2.2 -2.6 4.2 -5 4.6 C-4.6 2.6 -3 0.4 -1.4 -0.6 Z", "#6a50cc", "#0d0f3c", 0.4));
  });
}
const drift: Around = (g, shape, t) => { if (shape === "arrow") for (const [x, y, r, o, s] of [[26, 9, 2, 0, 400], [10, 26.4, 2.3, 0.5, 420]]) { const u = (t + o) % 1; puff(g, x + 5 * (0.5 - u), y + 5 * (0.5 - u), r, s, Math.sin(Math.PI * u), CLOUD); } };
const belly: Around = (g, shape, t) => {
  onArrow(g, shape, () => {
    g.save(); g.clip(new Path2D("M6.4 4.4 C5.8 8.6 6.6 13.6 9.2 17.4 C12.4 22 18.6 23.4 23.4 22.4 C18.4 20.2 14.6 17 12 13.2 C9.8 10 8 7 6.4 4.4 Z")); g.fillStyle = "#e4ecff"; g.fillRect(0, 0, 32, 32); g.strokeStyle = "#93a2e0"; g.lineWidth = 0.5; g.beginPath(); for (const q of [1.3, 2.6, 3.9]) { g.moveTo(6.4 - q * 0.4, 5 + q); g.bezierCurveTo(8 - q * 0.7, 9.6 + q * 0.6, 11.6 - q * 0.75, 17 + q * 0.6, 22 - q, 21.6 + q * 0.5); } g.stroke(); g.restore();
    disc(g, 12.9, 11, 1, "#0d0f3c"); disc(g, 12.7, 10.6, 0.36, "#ffffff"); at(g, 16, 16.4, -20 + 16 * Math.sin(TAU * t), 1, 1, () => inked(g, "M0 0 C0.8 3 -0.6 6.2 -3.4 7.8 C-4.2 5 -3.2 1.6 -1.6 -0.6 Z", "#6a50cc", "#0d0f3c", 0.45));
  });
  if (shape === "arrow") { const u = (t + 0.25) % 1; puff(g, 25 - 6 * u, 27.6 - 1.5 * u, 1.9, 440, Math.sin(Math.PI * u), CLOUD); } else if (shape === "link") { whale(g, 24 + 0.8 * Math.sin(TAU * t), 8.4 + 0.8 * Math.cos(TAU * t), 0.36, -18 + 6 * Math.sin(TAU * t), 2 * t, 1); puff(g, 17.6, 27.8, 2.1, 460, 1, CLOUD); puff(g, 12.6, 28.2, 1.7, 470, 1, CLOUD); }
};
const breach: Spin = (g, x, y, r, t) => { // it swims round the moon: in front of it, then behind
  const k = r / 8.4, big = r > 6, a = TAU * (t + 0.02), X = x + 7.8 * k * Math.cos(a), Y = y + (1 + 3.9 * Math.sin(a)) * k, near = Math.sin(a), q = (0.52 + 0.14 * near) * k, deg = (Math.atan2(3.9 * Math.cos(a), -7.8 * Math.sin(a)) * 180) / Math.PI, go = () => whale(g, X, Y, q * (big ? 0.97 : 1.04), deg, 3 * t, Math.abs(deg) > 90 ? -1 : 1);
  if (near < 0) go(); lit(g, "rgba(255,240,190,.9)", (2 + 0.8 * wave(t)) * k, () => disc(g, x, y - 1.4 * k, 7.4 * k, ball(g, x - 2.4 * k, y - 4.4 * k, 11 * k, [0, "#fffef4"], [0.5, "#fff0b8"], [1, "#f2c878"]))); for (const [u, v, s] of [[-2.6, -3, 1.5], [2.6, 0.6, 1.9], [2.4, -4.8, 0.9], [-1.6, 2, 1]]) disc(g, x + u * k, y + v * k - 1.4 * k, s * k, "rgba(226,170,90,.28)");
  if (big) for (const [u, v, s, m] of [[-9, 9.4, 3, 480], [8.6, 9.8, 2.8, 490], [-0.6, 11, 3.2, 500]]) puff(g, x + u + 1.1 * Math.sin(TAU * t + u), y + v, s, m, 1, CLOUD); else puff(g, x, y + 5.4 * k, 1.5, 480, 1, CLOUD); if (near >= 0) go(); if (big) for (const [u, v, s] of [[-12, -9, 1.8], [11.6, -10.4, 2.1], [12.6, -2, 1.3], [-12.8, 0, 1.2]]) glint(g, x + u, y + v, s * wave(t + u), 0, "#fff8dc");
};

/* ---------- 48. Star Train: a night train with lit windows that runs along the edge of whatever you point with ---------- */
const DUSKY = [[16, 20, 60], [30, 42, 108], [52, 76, 160], [90, 130, 206]], EMBER = [[70, 12, 40], [150, 30, 62], [214, 70, 70], [255, 150, 110]], RAIL = "#f3d58a";
const galaxy: Body = (parts, t, red, n) => {
  const T = red ? EMBER : DUSKY; // a rail runs round it
  return edges(pane(parts, n, 1, "#0b0e30", 0.4, (x, y, _i, o, p) => { heaven(o, p, x, y, t, T, 2.5); const milky = Math.abs((x - y) * 0.7 + 3 * noise(x * 0.3, y * 0.3, 32, 32) - 1.5); tint(o, p, [196, 190, 255], 0.4 * (1 - ease(0.8, 2.2, milky))); }), parts, n, 1, [RAIL, 0.85], ["#0b0e30", 1.25]);
};
/** A part of the train on the rail: 0 the engine, then its cars. Its wheels are at y 0. */
function wagon(g: G, x: number, y: number, deg: number, k: number, i: number, n: number) {
  at(g, x, y, deg, k, k, () => {
    const box = new Path2D(); if (i) box.roundRect(-2.1, -3.1, 4.2, 2.6, 0.7); else { box.roundRect(-2.2, -3.6, 2.2, 3.1, 0.5); box.roundRect(-0.6, -2.7, 3.2, 2.2, 0.9); box.rect(1.2, -3.9, 0.8, 1.4); }
    if (!i) { g.fillStyle = across(g, 2.6, 0, 7.6, 0, "rgba(255,236,150,.75)", "rgba(255,236,150,0)"); g.beginPath(); g.moveTo(2.6, -2); g.lineTo(7.6, -3.6); g.lineTo(7.6, 0.2); g.lineTo(2.6, -1.2); g.fill(); } inked(g, box, i ? (i % 2 ? "#c93a4e" : "#2f8f9a") : "#3a3f63", "#0b0e30", 0.5); if (i) { g.fillStyle = "#fff6df"; g.fillRect(-2, -3, 4, 0.5); }
    lit(g, "#ffce4a", 1.1, () => { g.fillStyle = "#ffe68a"; if (i) for (const u of [-1.5, -0.35, 0.8]) g.fillRect(u, -2.1, 0.75, 0.85); else { g.fillRect(-1.7, -2.9, 1.1, 0.9); disc(g, 2.4, -1.6, 0.45, "#fffbe0"); } }); for (const u of i ? [-1.3, 1.3] : [-1.5, 0.2, 1.7]) { disc(g, u, -0.3, 0.6, "#0b0e30"); disc(g, u, -0.3, 0.28, RAIL); } if (i === n - 1) disc(g, -2.2, -1.2, 0.35, "#ff6a5a");
  });
}
/** The train on a track of its own: smoke of small stars trails behind the engine. */
function train(g: G, way: (d: number) => [x: number, y: number, deg: number, k?: number], k: number, n: number, t: number, only?: (d: number) => boolean) {
  for (let i = 1; i < 9; i++) { const d = -1.6 * i * k, [x, y, deg, q = 1] = way(d + 1.6 * k); if (only && !only(d + 1.6 * k)) continue; const m = (deg * Math.PI) / 180, up = (4.2 + 0.34 * i) * k * q; glint(g, x + up * Math.sin(m), y - up * Math.cos(m), (1.5 - 0.13 * i) * k * q * (0.7 + 0.5 * wave(3 * t + i * 0.3)), 20 * i, i % 2 ? "#ffffff" : "#ffe9a0"); }
  for (let i = n - 1; i >= 0; i--) { const d = -4.75 * i * k, [x, y, deg, q = 1] = way(d); if (!only || only(d)) wagon(g, x, y, deg, k * q, i, n); }
}
const trainArrow: Part[] = [fill("M7.8 6.2 C12.4 8.6 18 11.8 22.4 15.4 C20.6 16.6 18.2 17 16.6 18.2 C15.2 19.6 14.4 21.8 13 23.8 C10.8 18.4 8.8 12 7.8 6.2 Z")];
const trainHand: Part[] = [{ d: "M13.2 7.6 V18", w: 3 }, { d: "M16.4 13.6 V18.4", w: 3 }, { d: "M19.2 14.4 V18.8", w: 2.8 }, { d: "M21.4 16 V19.4", w: 2.4 }, { d: "M8.8 17 L12 22", w: 2.8 }, fill("M11.6 17 H22.6 V20.2 C22.6 22.8 21 23.8 20.6 26 H13 C12.4 24 11.6 23.2 10.8 21.2 Z")];
const trainKit = { ...kit({
  arrow: () => trainArrow, hand: [3, 6.1, 13.6, 4], hands: () => ({ parts: trainHand, ink: [0.5, 1.45, 2.3].map((q, i) => ({ d: `M${13.2 + 3.1 * q} ${14.8 + 0.6 * i} V18.4`, w: 0.55 })) }), head: [fill("M0 0 L5.4 7 C3.4 7 1.6 7.4 0 8.2 C-1.6 7.4 -3.4 7 -5.4 7 Z")], stem: 2.2, bit: [fill(star(0, 0, 2.9, 0.34))], cap: [line("M-4.8 0 H4.8", 1.5), line("M-2.8 -1.6 V1.6", 0.9), line("M2.8 -1.6 V1.6", 0.9)],
  no: [line(dot(16, 16, 8.4), 2.2), line("M10.4 10.4 L21.6 21.6", 2.2), line("M21.6 10.4 L10.4 21.6", 1.2)],
}), finger: [13, 5] as [number, number] };
const ride: Around = (g, shape, t) => {
  const parts: Part[] | null = shape === "arrow" || shape === "help" || shape === "working" ? trainArrow : shape === "link" ? trainHand : null;
  const run = (p: Part[], k: number, n: number) => { const way = track(p, 1, 0.75); train(g, (d) => way.at(way.long * t + d), k, n, t); };
  if (parts && shape !== "link") onArrow(g, shape, () => run(parts, 0.78, 4)); else if (parts) run(parts, 0.7, 4); else if (shape === "text") glint(g, 16, 16 + 7 * Math.sin(TAU * t), 2.4, 90 * t, "#ffe68a"); else if (shape === "move") glint(g, 16, 16, 1.4 + 1.2 * wave(2 * t), 0, "#ffe68a");
};
const ringed: Spin = (g, x, y, r, t) => { // a small planet whose ring is a railway
  const k = r / 8.4, big = r > 6, tilt = -20, RX = 11.7 * k, RY = 4.3 * k, c = Math.cos((tilt * Math.PI) / 180), s = Math.sin((tilt * Math.PI) / 180), L = TAU * 9.2 * k, ang = (d: number) => TAU * t + (d / L) * TAU;
  const way = (d: number): [number, number, number, number] => { const a = ang(d), u = RX * Math.cos(a), v = RY * Math.sin(a), du = -RX * Math.sin(a), dv = RY * Math.cos(a), deg = (Math.atan2(s * du + c * dv, c * du - s * dv) * 180) / Math.PI; return [x + c * u - s * v, y + s * u + c * v, deg, 0.94 + 0.22 * Math.sin(a)]; };
  const rail = (w: -1 | 1) => at(g, x, y, tilt, 1, 1, () => { for (const [W, C] of [[1.9, "#0b0e30"], [0.95, RAIL]] as const) { g.strokeStyle = C; g.lineWidth = W * k; g.beginPath(); g.ellipse(0, 0, RX, RY, 0, w > 0 ? 0 : Math.PI, w > 0 ? Math.PI : TAU); g.stroke(); } }), m = (big ? 0.92 : 1.05) * k;
  const cars = (w: -1 | 1) => train(g, way, m, big ? 5 : 4, t, (d) => Math.sin(ang(d)) * w >= 0);
  rail(-1); cars(-1); lit(g, "rgba(150,140,255,.9)", 2.4 * k, () => disc(g, x, y, 7 * k, "#0b0e30")); disc(g, x, y, 6.5 * k, ball(g, x - 2.4 * k, y - 3 * k, 11 * k, [0, "#ffd9f0"], [0.45, "#c98af0"], [1, "#5a44c0"])); g.save(); g.beginPath(); g.arc(x, y, 6.5 * k, 0, TAU); g.clip(); at(g, x, y, tilt, 1, 1, () => { for (const [v, w, C] of [[-3.4, 1.3, "rgba(255,255,255,.3)"], [-0.6, 1.7, "rgba(90,68,192,.35)"], [2.6, 1.2, "rgba(255,255,255,.22)"]] as const) { g.fillStyle = C; g.beginPath(); g.ellipse(2 * Math.sin(TAU * t), v * k, 8 * k, w * k * 0.6, 0, 0, TAU); g.fill(); } }); g.restore();
  rail(1); cars(1); if (big) for (const [u, v, q] of [[-11, -10, 2], [10, 10.6, 1.8], [-8, 11.6, 1.3], [12.4, -9, 1.2]]) glint(g, x + u, y + v, q * (0.4 + 0.6 * wave(t + v)), 0, "#fff6d8");
};

/* ---------- 49. Midnight Witch: a velvet hat full of stars, a broom that flies round it, and a potion ---------- */
const VELVET = tones("#2c1560", "#5a35ad", "#9a74ee"), CRIMSON = tones("#5c0a34", "#b01f58", "#ff7fa6"), MOONLET = "M0.5 -1 A1.05 1.05 0 1 0 0.9 0.6 A0.85 0.85 0 1 1 0.5 -1 Z";
const velvet: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.7, 3.4, 0.4), T = red ? CRIMSON : VELVET, g = pen(n); g.drawImage(pane(parts, n, 0.7, "#1b0b40", 0.6, (x, y, i, o, p) => { const fold = 0.06 * Math.sin((x - y) * 0.9 + 1.4 * noise(x * 0.3, y * 0.3, 32, 32)); cel(o, p, lamp(h, n, i) + fold, T, -0.06, 0.15); tint(o, p, T[2], 0.35 * (1 - ease(0.5, 0.6, d[i]))); }), 0, 0, 32, 32);
  g.globalCompositeOperation = "source-atop"; const S = 4.6; for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const q = dice(a * 17 + b * 29 + 3), x = S * (a + (b % 2) * 0.5) + q, y = S * b + 1 + dice(a + b * 5), on = 0.45 + 0.55 * wave(t * (q > 0.5 ? 2 : 1) + q * 3); if (q < 0.25) at(g, x, y, -30, 1.1, 1.1, () => { g.fillStyle = `rgba(255,216,110,${n2(on)})`; g.fill(new Path2D(MOONLET)); }); else glint(g, x, y, (0.9 + 0.8 * q) * on + 0.3, 0, q > 0.6 ? "#ffd86e" : "#fff4d0"); }
  return edges(g.canvas, parts, n, 0.7, ["#e6d6ff", 1.05]);
};
const HATDEG = -42;
const witchKit = kit({
  arrow: (t) => { const b = 0.8 * Math.sin(TAU * t); return set([fill(`M0 0 C1.8 0.8 ${n2(2.4 + b * 0.5)} 2.8 ${n2(2.8 + b * 0.4)} 5.2 C3.4 8.8 4.8 12 6.4 15 H-6.4 C-4.8 11.6 ${n2(-2.8 + b * 0.3)} 8.6 ${n2(-2 + b * 0.5)} 5.4 C-1.4 3 -1 1.2 0 0 Z`), fill(`M-11 ${n2(14 + b * 0.5)} C-8.4 16 8.4 16 11 ${n2(14 - b * 0.5)} C10.6 18.6 5.4 20.2 0 20.2 C-5.4 20.2 -10.6 18.6 -11 ${n2(14 + b * 0.5)} Z`)], TIP[0], TIP[1], 1, HATDEG); },
  hand: [3.4, 4.1, 12.6, 5.1], head: [fill("M0 0 C1.4 2.6 2.4 4.4 3.4 5.8 C4.6 6.4 6.2 6.2 7 5.8 C6.6 8.6 3.6 9.4 0 9.4 C-3.6 9.4 -6.6 8.6 -7 5.8 C-6.2 6.2 -4.6 6.4 -3.4 5.8 C-2.4 4.4 -1.4 2.6 0 0 Z")], stem: 2.1, bit: [fill(star(0, 0, 2.9, 0.42))],
  cap: [fill("M-6 1.4 C-6.8 -1.6 -3.8 -3.4 -1.6 -2.2 C-3.2 -1.6 -3 0 -1.4 0 H1.4 C3 0 3.2 -1.6 1.6 -2.2 C3.8 -3.4 6.8 -1.6 6 1.4 C4 2.4 -4 2.4 -6 1.4 Z")], no: [line("M22.4 8.4 A9.6 9.6 0 1 0 25.2 18", 2.8), line("M22.4 8.4 C24.4 10.6 25.6 14 25.2 18", 1.8), line("M10 10.8 L21.6 21.8", 2.6)],
  pen: [fill("M5 27 C5.2 22.6 7 19.4 10.4 18 L14 21.6 C12.6 25 9.4 26.8 5 27 Z"), line("M12.4 19.6 L25.4 6.6", 1.9)],
});
/** A broom, flying to the right. */
const broom = (g: G, x: number, y: number, k: number, deg: number, t: number, flip = 1) => at(g, x, y, deg, k, k * flip, () => { g.lineCap = "round"; for (const [w, c] of [[2.2, "#2a1206"], [1.1, "#c98544"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(3, -0.9, 7.4, -0.2); g.stroke(); } const q = 0.5 * Math.sin(TAU * 3 * t); inked(g, `M-1.8 -0.9 C-4 -2.4 -6.4 -2.4 -8.6 ${n2(-1.8 + q)} L-7.8 ${n2(-0.6 + q)} L-9 ${n2(0.2 + q)} L-7.8 ${n2(0.9 + q)} L-8.4 ${n2(2.2 + q)} C-6 2.4 -4 2 -1.8 0.9 Z`, "#f2c065", "#2a1206", 0.5); g.strokeStyle = "#b9762c"; g.lineWidth = 0.4; g.beginPath(); g.moveTo(-3.4, -0.6); g.lineTo(-7, -0.9 + q); g.moveTo(-3.4, 0.6); g.lineTo(-7, 1.1 + q); g.stroke(); inked(g, "M-2.6 -1.2 H-1.2 V1.2 H-2.6 Z", "#ff6f9f", "#2a1206", 0.35); });
const flight = (side: -1 | 1, g: G, t: number) => { const a = TAU * t, cx = 18, cy = 17, rx = 11.6, ry = 4, m = -0.5, near = Math.sin(a), u = rx * Math.cos(a), v = ry * near, deg = (Math.atan2(Math.sin(m) * -rx * Math.sin(a) + Math.cos(m) * ry * Math.cos(a), Math.cos(m) * -rx * Math.sin(a) - Math.sin(m) * ry * Math.cos(a)) * 180) / Math.PI; orbit(g, cx, cy, rx, ry, (m * 180) / Math.PI, a - 0.3, 2.6, 1.5, (k) => `rgba(255,224,130,${n2(0.85 * k)})`, side); if (near * side >= 0) broom(g, cx + Math.cos(m) * u - Math.sin(m) * v, cy + Math.sin(m) * u + Math.cos(m) * v, 0.6 + 0.08 * near, deg, t, Math.abs(deg) > 90 ? -1 : 1); };
const beneath: Around = (g, shape, t) => { if (shape === "arrow") flight(-1, g, t); };
const band: Around = (g, shape, t) => {
  onArrow(g, shape, () => at(g, TIP[0], TIP[1], HATDEG, 1, 1, () => { inked(g, "M-5.2 11.8 Q0 13.8 5.2 11.8 L6.5 14.8 Q0 17 -6.5 14.8 Z", "#ff7f5a", "#1b0b40", 0.5); lit(g, "#ffd86e", 1.4 * wave(2 * t), () => inked(g, star(0, 14.4, 2.9, 0.42), "#ffd86e", "#8a4a10", 0.35)); }));
  if (shape === "arrow") { flight(1, g, t); for (let i = 0; i < 5; i++) { const s = (t + i / 5) % 1; glint(g, 20 + 8 * dice(i + 30), 22 + 7.4 * s, 1.6 * Math.sin(Math.PI * s), 90 * s, i % 2 ? "#ffd86e" : "#ffffff"); } }
  else if (shape === "link") { broom(g, 24 + 1 * Math.sin(TAU * t), 8.4 + 0.9 * Math.sin(TAU * 2 * t), 0.56, -22 + 5 * Math.sin(TAU * t), t); for (let i = 0; i < 3; i++) glint(g, 18.6 - 1.4 * i, 11 + 0.9 * i, (1.3 - 0.3 * i) * wave(2 * t - i * 0.2), 0, "#ffd86e"); }
};
const BREW = [[255, 110, 190], [150, 96, 255], [70, 214, 220]];
const potion: Spin = (g, x, y, r, t) => { // the brew turns from pink to violet to green, and its bubbles burst into stars
  const k = r / 8.4, big = r > 6, u = t * 3, i = Math.floor(u) % 3, m = ease(0.2, 0.8, u % 1), mixed = (l: number) => `rgb(${BREW[i].map((v, c) => Math.round(Math.min(255, (v + (BREW[(i + 1) % 3][c] - v) * m) * l + (l > 1 ? 40 : 0)))).join(",")})`; at(g, x, y + 2 * k, 4 * Math.sin(TAU * t), k, k, () => {
    const R = 8.4, glass = new Path2D(`M-2.6 -11 V-7.6 A${R} ${R} 0 1 0 2.6 -7.6 V-11 Z`); g.lineJoin = "round"; g.strokeStyle = "#e6d6ff"; g.lineWidth = 2.8; g.stroke(glass); g.strokeStyle = "#1b0b40"; g.lineWidth = 1.5; g.stroke(glass); g.fillStyle = "rgba(232,222,255,.5)"; g.fill(glass); g.save(); g.clip(glass);
    const slosh = Math.sin(TAU * t) * 1.1; lit(g, mixed(1), 3, () => { g.fillStyle = mixed(0.78); g.beginPath(); g.moveTo(-10, -2 + slosh); for (let q = -10; q <= 10; q++) g.lineTo(q, -2.2 + (slosh * -q) / 9 + 0.5 * Math.sin(q * 0.9 + TAU * 2 * t)); g.lineTo(10, 12); g.lineTo(-10, 12); g.fill(); }); g.fillStyle = mixed(1.12); g.beginPath(); g.ellipse(-1.4, 4, 5.8, 4.4, 0.3, 0, TAU); g.fill(); for (let q = 0; q < 6; q++) { const s = (2 * t + dice(q + 70)) % 1; disc(g, -5 + 10 * dice(q + 80), 7 - 9 * s, (0.5 + 0.6 * dice(q + 90)) * ease(0, 0.2, s), "rgba(255,255,255,.75)"); } glint(g, 1.6, 3.2, 2.6 + 0.8 * Math.sin(TAU * 2 * t), 90 * t, "#fff6cf"); g.restore();
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1; g.lineCap = "round"; g.beginPath(); g.arc(0, 0.4, 6.4, -2.9, -2.1); g.stroke(); inked(g, "M-3.3 -11.8 H3.3 V-10 H-3.3 Z", "#f2c065", "#1b0b40", 0.45); inked(g, "M-2.4 -8.4 H2.4 V-7.2 H-2.4 Z", "#ff7f5a", "#1b0b40", 0.3);
  });
  for (let q = 0; q < (big ? 7 : 4); q++) { const s = (t + q / 7) % 1, X = x + (9 * (dice(q + 20) - 0.5) * s + 2 * Math.sin(TAU * (s + dice(q)))) * k, Y = y - (9.6 + 4.4 * s) * k; if (s < 0.6) { const b = (0.5 + 1 * s) * k; disc(g, X, Y, b, "rgba(255,255,255,.5)"); g.strokeStyle = mixed(0.8); g.lineWidth = 0.35; g.stroke(new Path2D(dot(X, Y, b))); } else glint(g, X, Y, 3 * k * Math.sin((Math.PI * (s - 0.6)) / 0.4), 40 * s, q % 2 ? "#ffd86e" : "#ffffff"); }
};

/* ---------- 50. Lantern Night: paper lit from inside, small lanterns that float away, and fireworks ---------- */
const PAPER = [[178, 34, 30], [240, 92, 40], [255, 168, 62], [255, 232, 150]], GHOST = [[92, 10, 34], [164, 20, 46], [214, 44, 60], [255, 120, 110]];
/** A flame is never still: how bright it is now. */
const flicker = (t: number) => 0.82 + 0.1 * Math.sin(TAU * 2 * t) + 0.08 * Math.sin(TAU * 5 * t + 1);
const paper: Body = (parts, t, red, n) => {
  const { d, h, most } = mould(parts, n, 0.55, 3.6, 0.5), T = red ? GHOST : PAPER, f = flicker(t);
  return glow(pane(parts, n, 0.55, "#4a0e14", 0.6, (x, y, i, o, p) => {
    const v = (d[i] / Math.max(2.2, most)) * 1.15 * f + 0.22 + 0.4 * lamp(h, n, i), c = v < 0.3 ? 0 : v < 0.56 ? 1 : v < 0.86 ? 2 : 3; for (let m = 0; m < 3; m++) o[p + m] = T[c][m]; o[p + 3] = 255;
    const rib = Math.abs((((x * 0.62 + y * 0.78 + 0.012 * (x - y) ** 2) / 2.5 + 40) % 1) - 0.5); tint(o, p, [120, 20, 24], 0.6 * (1 - ease(0.06, 0.12, rib))); tint(o, p, WHITE, 0.3 * ease(0.1, 0.16, lamp(h, n, i)));
  }), n, [red ? "rgba(255,70,80,.6)" : `rgba(255,170,60,${n2(0.95 * f)})`, 2.4 + 0.8 * f]);
};
const lampKit = kit({
  arrow: (t) => [{ ...fill("M6.4 4.4 C13.6 4.8 21.6 8.4 23.6 13.8 C24.6 17.2 22.8 19.2 20.4 20.4 C19.2 22.8 17.2 24.6 13.8 23.6 C8.4 21.6 6.2 12.6 6.4 4.4 Z"), go: [sway(2.4 * Math.sin(TAU * t))] }], hand: [3.6, 4.2, 12.7, 4.3], head: [fill("M0 0 C2.6 1.8 5.6 4.2 6.6 6.8 C5 8 2.6 8.2 0 8.2 C-2.6 8.2 -5 8 -6.6 6.8 C-5.6 4.2 -2.6 1.8 0 0 Z")], stem: 2.5, bit: [fill("M0 -2.4 C1.6 -2.4 2.2 -1.2 2.2 0 C2.2 1.2 1.6 2.4 0 2.4 C-1.6 2.4 -2.2 1.2 -2.2 0 C-2.2 -1.2 -1.6 -2.4 0 -2.4 Z")],
  cap: [fill("M-5.6 -2.2 C-2 -3 2 -3 5.6 -2.2 L4.4 1 C2 1.8 -2 1.8 -4.4 1 Z")], no: [line(dot(16, 16, 8.9), 3.2), line("M10.6 21.8 C13 18.6 19 12.8 21.8 10.4", 2.8)],
});
/** A paper lantern that flies, with its flame below. */
const floater = (g: G, x: number, y: number, k: number, t: number, a = 1) => { if (a <= 0.02) return; g.globalAlpha = a; at(g, x, y, 6 * Math.sin(TAU * t), k, k, () => lit(g, "#ff9a2e", 2.2 * k * flicker(t), () => { inked(g, "M-3 -3.4 C-1.4 -4.6 1.4 -4.6 3 -3.4 L2.2 3 H-2.2 Z", down(g, -4, 3, "#e0512e", "#ff9a3e", "#ffe9a0"), "#5e1414", 0.4); disc(g, 0, 2.6, 0.7, "#fffbe0"); })); g.globalAlpha = 1; };
const tassel = (g: G, x: number, y: number, t: number, k = 1) => { at(g, x, y, 0, k, k, () => { for (const [w, c] of [[1, "#4a0e14"], [0.45, "#ffd45e"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(0.5 * Math.sin(TAU * t), 2.2); g.stroke(); } disc(g, 0.5 * Math.sin(TAU * t), 2.4, 0.95, "#4a0e14"); disc(g, 0.5 * Math.sin(TAU * t), 2.4, 0.6, "#ffd45e"); for (const q of [-12, 0, 12]) ribbon(g, 0.5 * Math.sin(TAU * t), 3, q, 4.6, 0.7, 1, t, 0.8, q ? "#e8404a" : "#ff6a5a", "#4a0e14", 0.3); }); };
const away: Around = (g, shape, t) => { if (shape === "arrow") for (const [x, o, k] of [[27.4, 0, 0.56], [10.4, 0.45, 0.44], [23, 0.72, 0.36]]) { const s = (t + o) % 1; floater(g, x + 1.2 * Math.sin(TAU * (s + o)), 29.4 - 20 * s * (x > 12 ? 1 : 0.4), k, s + o, Math.sin(Math.PI * s) ** 0.6); } };
const hang: Around = (g, shape, t) => {
  onArrow(g, shape, () => { const m = (2.4 * Math.sin(TAU * t) * Math.PI) / 180, X = 20.9 - TIP[0], Y = 20.9 - TIP[1], x = TIP[0] + X * Math.cos(m) - Y * Math.sin(m), y = TIP[1] + X * Math.sin(m) + Y * Math.cos(m); tassel(g, x + 0.6, y + 0.8, t, 0.96); at(g, x, y, -45 + 2.4 * Math.sin(TAU * t), 1, 1, () => { inked(g, "M-3.9 -1.4 H3.9 L3.2 1 H-3.2 Z", "#2a2030", "#4a0e14", 0.4); g.fillStyle = "#ffd45e"; g.fillRect(-3.6, -1.1, 7.2, 0.6); }); });
  if (shape === "link") for (const [x, o, k] of [[23.6, 0, 0.6], [8, 0.5, 0.42]]) { const s = (t + o) % 1; floater(g, x + 0.9 * Math.sin(TAU * s), 15 - 10 * s, k, s, Math.sin(Math.PI * s) ** 0.6); } else if (shape === "pin" || shape === "person") floater(g, 22.4, 8.4, 0.56, 0.1);
};
/** A firework: it climbs, opens, and its sparks fall. */
const firework = (g: G, x: number, y: number, R: number, s: number, colour: string, seed: number) => { if (s <= 0 || s >= 1) return; const o = ease(0, 0.55, s), a = 1 - ease(0.5, 1, s); g.globalAlpha = a; lit(g, colour, 1.2, () => { g.lineCap = "round"; g.strokeStyle = colour; g.lineWidth = 0.6; for (let i = 0; i < 14; i++) { const q = TAU * (i / 14) + seed, l = R * o * (i % 2 ? 1 : 0.66), b = l * (0.62 + 0.3 * s), fall = 1.6 * s * s; g.beginPath(); g.moveTo(x + b * Math.cos(q), y + b * Math.sin(q) + fall * 0.8); g.lineTo(x + l * Math.cos(q), y + l * Math.sin(q) + fall); g.stroke(); disc(g, x + l * Math.cos(q), y + l * Math.sin(q) + fall, 0.5 * a + 0.1, i % 3 ? "#ffffff" : colour); } }); g.globalAlpha = 1; };
const festival: Spin = (g, x, y, r, t) => {
  const k = r / 8.4, big = r > 6, f = flicker(t), S = (o: number) => ((t + o) % 1) * 1.7; if (big) { firework(g, x - 7.6, y - 7, 6.6, S(0), "#ff7fc0", 0.1); firework(g, x + 8, y - 6.4, 6.4, S(0.62), "#6fe0ff", 0.3); firework(g, x + 7.4, y + 7.4, 5.6, S(0.34), "#ffe07a", 0.2); firework(g, x - 8.4, y + 6.6, 5, S(0.8), "#b79bff", 0.4); } else firework(g, x, y, 7 * k * 1.6, S(0), "#ffe07a", 0.1);
  const a = 7 * Math.sin(TAU * t); at(g, x, y - 12 * k, a, k, k, () => { g.strokeStyle = "#4a0e14"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, 4); g.stroke(); const body = new Path2D("M-4.4 4.2 C-9 6.4 -9.4 16 -4.4 18.6 H4.4 C9.4 16 9 6.4 4.4 4.2 Z"); lit(g, "#ff9a2e", 4 * f, () => inked(g, body, ball(g, 0, 11.6, 8.8, [0, "#fff6c8"], [0.3 * f, "#ffe08a"], [0.62, "#ff9436"], [1, "#d8362a"]), "#4a0e14", 0.65));
    g.save(); g.clip(body); g.strokeStyle = "rgba(130,24,24,.55)"; g.lineWidth = 0.45; g.beginPath(); for (let i = 1; i < 7; i++) { const Y = 4.2 + 2.06 * i; g.moveTo(-9, Y); g.quadraticCurveTo(0, Y + 1.1, 9, Y); } g.stroke(); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(-5.4, 9.4, 1, 2.8, 0.2, 0, TAU); g.fill(); g.restore(); g.fillStyle = "#b3201f"; for (let i = 0; i < 5; i++) at(g, 0, 11.4, i * 72, 1, 1, () => g.fill(new Path2D("M0 -0.5 C-1.7 -1.6 -1.6 -3.4 -0.6 -3.9 L0 -3.3 L0.6 -3.9 C1.6 -3.4 1.7 -1.6 0 -0.5 Z"))); disc(g, 0, 11.4, 0.6, "#ffe9a0");
    for (const [Y, w] of [[3, 4.6], [18.2, 4.6]]) { inked(g, `M${-w} ${Y} H${w} L${w - 0.5} ${Y + 1.9} H${-w + 0.5} Z`, "#2a2030", "#4a0e14", 0.4); g.fillStyle = "#ffd45e"; g.fillRect(-w + 0.4, Y + 0.6, 2 * w - 0.8, 0.5); } if (big) tassel(g, 0, 20, t, 0.66); });
};

export const SPIRIT = {
  "great-wave": { kit: waveKit, loop: 2.4, body: tide, ink: "rgba(15,36,80,.8)", hole: "#fcf9ee", shadow: "rgba(10,26,60,.3)", spin: breaker, front: crest },
  "sky-whale": { kit: whaleKit, loop: 2.4, body: night, ink: "rgba(215,228,255,.6)", hole: "#fff0b8", shadow: "rgba(10,12,60,.35)", spin: breach, behind: drift, front: belly },
  "star-train": { kit: trainKit, loop: 2.4, body: galaxy, ink: "rgba(243,213,138,.75)", hole: "#ffe68a", shadow: "rgba(8,10,40,.35)", spin: ringed, front: ride },
  "midnight-witch": { kit: witchKit, loop: 2.4, body: velvet, ink: "rgba(27,11,64,.8)", hole: "#ffd86e", shadow: "rgba(20,8,50,.35)", spin: potion, behind: beneath, front: band },
  "lantern-night": { kit: lampKit, loop: 2.4, body: paper, ink: "rgba(94,20,20,.8)", hole: "#4a0e14", spin: festival, behind: away, front: hang },
} satisfies Record<string, Fine>;
