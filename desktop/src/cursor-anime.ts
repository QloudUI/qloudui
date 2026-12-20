/*
 * Anime packs about heroes and magic: a magical girl, a spirit fox, a blade under the moon, a giant robot, a power that wakes up and a spell circle.
 * All of it is our own: the worlds people love, and nobody's character. The brushes are in cursor-toon.ts. Every movement is a whole number of turns per loop.
 */
import { dot, fill, line, n2, poly, star, tap, TAU, TIP, wave } from "./cursor-kit";
import type { G, Spin } from "./cursor-kit";
import { across, at, ball, clamp, dice, disc, ease, glint, glow, mould, noise, pane, pen, TURN, type Around, type Body, type Fine } from "./cursor-stuff";
import { burning, cel, edges, gleam, inked, kit, lamp, lit, onArrow, orbit, ribbon, set, sway, sweep, tint, tones } from "./cursor-toon";

const WHITE = [255, 255, 255];
/** Small stars that open and close around a place, each at its own moment. */
const twinkle = (g: G, spots: readonly (readonly [number, number, number])[], t: number, colour = "#ffffff", n = 1) => spots.forEach(([x, y, r], i) => glint(g, x, y, r * Math.max(0, Math.sin(TAU * (n * t + dice(i + 900)))) ** 2, 0, colour));

/* ---------- 34. Magical Girl: a heart cut like a gem, set in gold, with wings and ribbons ---------- */
const HEART = "M0 0 C2.4 3.6 8.8 6.2 8.8 11.6 C8.8 15.6 5.4 17.2 2.8 16.2 C1.2 15.6 0.3 14.4 0 13.2 C-0.3 14.4 -1.2 15.6 -2.8 16.2 C-5.4 17.2 -8.8 15.6 -8.8 11.6 C-8.8 6.2 -2.4 3.6 0 0 Z";
const ROSE = tones("#e2408f", "#ff78b8", "#ffc3e2"), RUBY = tones("#8f1038", "#e02c55", "#ff8f9f");
const GOLD = (g: G) => across(g, 4, 4, 28, 28, "#fff6c2", "#ffcb45", "#e58a2c");
const gem: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 1, 3.2, 0.5), T = red ? RUBY : ROSE;
  return edges(pane(parts, n, 1, GOLD, 0.95, (x, y, i, o, p) => {
    const table = ease(2.1, 2.3, d[i]), l = lamp(h, n, i); cel(o, p, l, T, -0.06, 0.12);
    if (table) { const s = (x * 0.8 + y) / 13; tint(o, p, T[1], table); tint(o, p, T[2], table * (gleam(s * 0.5, 0.1, 0.07) * 0.75 + gleam(s * 0.5 + 0.13, 0.1, 0.02) * 0.75)); tint(o, p, T[0], table * 0.35 * ease(16, 24, x * 0.4 + y)); }
    tint(o, p, WHITE, 0.85 * gleam((x + y) / 44, t, 0.045));
  }), parts, n, 1, [red ? "#5a0a2c" : "#8d2f74", 1.5]);
};
/** A small wing of three feathers, its root at x y. `side` -1 mirrors it. */
function plume(g: G, x: number, y: number, k: number, deg: number, side: number, shade = "#d9c6ff", ink = "#9a63c9") {
  at(g, x, y, deg, k * side, k, () => {
    inked(g, "M0 1.4 C1 -4 5.4 -7.6 10.6 -7.4 C10.4 -5.6 9.4 -4.6 8 -4 C9 -3.6 8.6 -2 6.6 -1.4 C7.2 -0.6 5.6 1.8 0 1.4 Z", "#ffffff", ink, 0.55);
    g.strokeStyle = shade; g.lineWidth = 0.8; g.beginPath(); g.moveTo(7.8, -4.2); g.quadraticCurveTo(4.6, -3.6, 2.8, -1.6); g.moveTo(6.2, -1.6); g.quadraticCurveTo(4, -1.2, 2.4, 0); g.stroke();
  });
}
/** A bow with two tails. */
function bow(g: G, x: number, y: number, k: number, deg: number, t: number, colour = "#ff5fa8", ink = "#8d2f74") {
  at(g, x, y, deg, k, k, () => {
    for (const s of [-1, 1]) ribbon(g, 0, 0.4, -26 * s, 6, 1.5, 2.2, t + (s > 0 ? 0.2 : 0), 0.7, colour, ink, 0.4);
    for (const s of [-1, 1]) at(g, 0, 0, 0, s, 1 + 0.06 * Math.sin(TAU * 2 * t), () => { inked(g, "M0 0 C1.6 -3.4 5.4 -4 6 -2.6 C6.4 -1 6.4 1 6 2.4 C5.4 3.8 1.6 3.2 0 0 Z", colour, ink, 0.5); g.fillStyle = "rgba(120,10,80,.28)"; g.fill(new Path2D("M0 0 C1.8 0.4 4 0.2 5 1 C4.6 3 1.6 2.6 0 0 Z")); });
    disc(g, 0, 0, 1.75, ink); disc(g, 0, 0, 1.3, "#ffd257"); disc(g, -0.4, -0.4, 0.4, "#fffbe0");
  });
}
const girlKit = kit({
  arrow: (t) => set([fill(HEART)], TIP[0], TIP[1], 1 + 0.035 * tap(t, 2), -43), hand: [3.5, 4, 12.8, 4.4], head: set([fill(HEART)], 0, 0, 0.52), stem: 2.3, bit: set([fill(HEART)], 0, 2.4, 0.27, 180), bob: (t) => 0.9 * Math.sin(TAU * t),
  cap: [fill("M0 1.6 C-1.2 -1.8 -5.4 -2.6 -5.8 -0.4 C-6 1.6 -2.4 2.2 0 1.6 C2.4 2.2 6 1.6 5.8 -0.4 C5.4 -2.6 1.2 -1.8 0 1.6 Z")], no: [line(set([fill(HEART)], 0, 0)[0].d, 2.4)].flatMap((p) => set([p], 16, 25.4, 1.12, 180)).concat(line("M9.6 9.4 L22.4 22.2", 2.4)),
  pen: [fill("M5 27 C6.4 23.8 7.6 21.8 9.6 20.2 L11.8 22.4 C10.2 24.4 8.2 25.6 5 27 Z"), line("M10.8 21.2 L20 12", 2.1), ...set([fill(HEART)], 18.4, 13.6, 0.62, 225)],
});
const charms: Around = (g, shape, t) => onArrow(g, shape, () => {
  for (const [a, off] of [[-62, 0], [-30, 0.25]] as const) ribbon(g, 15.6, 14.6, a + 3 * Math.sin(TAU * t), 15.5, 1.6, 2.6, t + off, 1.5, a < -40 ? "#ffd1ea" : "#ff8fc6", "#8d2f74", 0.45);
  const f = 12 * Math.sin(TAU * 2 * t); plume(g, 18.6, 7.4, 0.84, 18 - f, 1); plume(g, 8.6, 17.2, 0.84, -108 + f, -1);
});
const sparkle: Around = (g, shape, t) => {
  if (shape === "arrow") { twinkle(g, [[25, 13.4, 2.2], [12.6, 24.6, 2], [28, 21, 1.4]], t, "#fff3b0"); twinkle(g, [[21.4, 28, 1.5], [28.4, 9.4, 1.2]], t + 0.4, "#ffffff"); }
  else if (shape === "link") { bow(g, 16.6, 26.6, 0.72, 0, t); twinkle(g, [[20.4, 6.4, 2], [23.4, 10, 1.3], [8.6, 9, 1.5]], t, "#ffe27a"); }
  else if (shape === "move" || TURN[shape] !== undefined) glint(g, 16, 15.6, 1.2 + 1 * wave(2 * t), 0); else if (shape === "pin" || shape === "person") bow(g, 17.6, 27.6, 0.6, 0, 0.1);
};
const heartGem = (g: G, x: number, y: number, k: number) => at(g, x, y, 180, k, k, () => { // a heart the right way up, its middle at x y
  g.translate(0, -8.8); inked(g, HEART, "#8d2f74", "#8d2f74", 1.5); inked(g, HEART, across(g, 8, 16, -8, 2, "#fff6c2", "#ffcb45", "#e58a2c"), "#ffcb45", 0.8); at(g, 0, 1.4, 0, 0.86, 0.86, () => { g.fillStyle = across(g, 6, 15, -5, 4, "#ffb4dc", "#ff6db2", "#d92f86"); g.fill(new Path2D(HEART)); });
  g.fillStyle = "rgba(255,255,255,.55)"; g.fill(new Path2D("M6.6 11.4 C6.6 13.8 4.6 14.8 3.2 14.2 C4.4 13.4 5 12 4.8 10 Z")); g.fillStyle = "rgba(255,255,255,.28)"; g.fill(new Path2D("M-5.6 12.4 L4 6 L1.8 4.2 L-6.8 10.6 Z"));
});
const transform: Spin = (g, x, y, r, t) => { // a ribbon flies round a beating heart, and its wings open
  const k = r / 8.4, big = r > 6, f = 14 * Math.sin(TAU * 2 * t), band = (c: string) => () => c, run = (way: -1 | 1) => { for (const [w, c] of [[3, "#8d2f74"], [2.1, "#ff9fd0"], [0.7, "#fff0f8"]] as const) { orbit(g, x, y + 1.4 * k, 12 * k, 4.4 * k, -16, TAU * t, 3.6, w * k, band(c), way); if (big) orbit(g, x, y + 1.4 * k, 12 * k, 4.4 * k, -16, TAU * t + Math.PI, 2, w * 0.7 * k, band(c === "#ff9fd0" ? "#ffd257" : c), way); } };
  run(-1); plume(g, x + 4.4 * k, y - 0.6 * k, 0.8 * k, 8 - f, 1); plume(g, x - 4.4 * k, y - 0.6 * k, 0.8 * k, -8 + f, -1);
  lit(g, "rgba(255,120,200,.8)", 2.4 * k, () => heartGem(g, x, y, (0.74 + 0.05 * tap(t, 2)) * k)); run(1);
  twinkle(g, [[x - 9 * k, y - 9 * k, 2.6 * k], [x + 9.4 * k, y - 10 * k, 2 * k], [x + 8 * k, y + 10 * k, 2.4 * k], [x - 8 * k, y + 9.6 * k, 1.8 * k]], t, "#fff0a0");
};

/* ---------- 35. Spirit Fox: a white tail with a red tip, and blue fox fire that follows it ---------- */
const SNOW = tones("#b3a9ec", "#f3efff", "#ffffff"), TIPS = tones("#b01c46", "#f0465c", "#ff9a8c");
const fur: Body = (parts, t, red, n) => {
  const { h } = mould(parts, n, 0.65, 4, 0.5);
  return edges(pane(parts, n, 0.65, "#3d2c6e", 0.8, (x, y, i, o, p) => {
    const hair = 0.07 * Math.sin((x * 0.75 - y * 0.66) * 3 + 5 * noise(x * 0.4, y * 0.4, 64, 64)), zig = 1.3 * Math.abs((((x - y) * 0.36 + 40) % 1) * 2 - 1), tip = red ? 1 : 1 - ease(-0.12, 0.12, 0.62 * x + y - 14.4 - zig * 1.5), l = lamp(h, n, i) + hair;
    cel(o, p, l, SNOW, -0.1, 0.2); if (red) tint(o, p, WHITE, 0.6 * gleam((x + y) / 46, t, 0.05)); if (tip) { const q = new Uint8ClampedArray(4); cel(q, 0, l, TIPS, -0.1, 0.2); tint(o, p, [q[0], q[1], q[2]], tip * (red ? 1 - 0.5 * gleam((x + y) / 46, t, 0.05) : 1)); }
  }), parts, n, 0.65, ["#ffffff", 1.05]);
};
const FIRE: [string, string, string] = ["#2f7bff", "#6fd8ff", "#f2ffff"];
/** A little flame by itself, in three flat colours. */
function wisp(g: G, x: number, y: number, k: number, t: number, c = FIRE, deg = 0) {
  const d = (s: number) => `M0 3 C${n2(-3.2)} 3 -3.6 0 -2.1 -1.7 C-1.7 -0.7 -1.1 -0.5 -0.7 -0.9 C-1.2 -2.8 ${n2(0.2 + s)} -4.6 ${n2(1.5 + s * 2)} -5.6 C1.1 -3.8 3.3 -2.2 3.1 0.4 C2.9 2.2 1.7 3 0 3 Z`, s = 0.5 * Math.sin(TAU * 3 * t);
  at(g, x, y, deg + 7 * Math.sin(TAU * t), k, k * (1 + 0.08 * Math.sin(TAU * 4 * t)), () => lit(g, c[0], 1.8 * k, () => { g.fillStyle = c[0]; g.fill(new Path2D(d(s))); g.shadowColor = "transparent"; at(g, 0.1, 0.7, 0, 0.7, 0.7, () => { g.fillStyle = c[1]; g.fill(new Path2D(d(-s))); }); at(g, 0.1, 1.5, 0, 0.36, 0.36, () => { g.fillStyle = c[2]; g.fill(new Path2D(d(s))); }); }));
}
const foxKit = kit({
  arrow: (t) => [{ d: "M6.4 4.4 C11.6 4.8 17.8 7.2 20.6 11.4 L22.8 10.8 C23.8 13.6 24.2 16 23.8 18.4 L26 18.9 C26.4 21.8 26.2 24.6 25 26.8 C22.2 26.8 19.6 25.9 17.6 24.2 L16.8 26.2 C13.4 24.4 10.8 21.8 9.4 18.6 L7.2 19.2 C5.8 14.8 5.6 8.8 6.4 4.4 Z", go: [sway(3 * Math.sin(TAU * t), 1 + 0.02 * Math.sin(2 * TAU * t))] }],
  hand: [3.6, 4, 13, 4.2], head: [fill("M0 0 C3.2 1.6 6 4.2 6.2 7.4 L3.8 6.6 L2.2 8.4 L0 7 L-2.2 8.4 L-3.8 6.6 L-6.2 7.4 C-6 4.2 -3.2 1.6 0 0 Z")], stem: 2.5, bit: [fill("M0 -2.4 C2.4 -0.8 2.4 2.2 0 2.2 C-2.4 2.2 -2.4 -0.8 0 -2.4 Z")],
  cap: [fill("M-6.4 -2.4 Q0 -0.4 6.4 -2.4 L5.8 0.2 Q0 1.6 -5.8 0.2 Z"), line("M-3.8 1 V2.6", 1.2), line("M3.8 1 V2.6", 1.2)], no: [line(dot(16, 16, 9), 2.7), line("M10 22 C13 18.6 18.6 13.4 22 10", 2.7)],
});
const follow: Around = (g, shape, t) => {
  if (shape === "arrow") for (const [off, k] of [[0, 0.74], [0.5, 0.56]] as const) { const a = TAU * (t + off); wisp(g, 21.6 + 6.2 * Math.cos(a), 19.4 + 7.4 * Math.sin(a), k, t + off); }
  else if (shape === "link") { wisp(g, 23 + 0.8 * Math.sin(TAU * t), 9.4 + 1.2 * Math.cos(TAU * t), 0.66, t); wisp(g, 7.4 + 0.7 * Math.cos(TAU * t), 11.6 + Math.sin(TAU * t), 0.46, t + 0.4); }
  else if (shape === "text") wisp(g, 21.6, 16.4 + 1.6 * Math.sin(TAU * t), 0.5, t); else if (shape === "pin" || shape === "person") wisp(g, 21.6, 9, 0.5, 0.2);
};
const TAILS = "M0 0 C-3.4 -3 -4.6 -8 -3 -12.6 C-2.2 -14.8 -0.8 -16.4 0.8 -17.2 C2.8 -14.4 4.2 -10.4 3.6 -6.4 C3.2 -3.6 1.6 -1.2 0 0 Z", TAILTIP = "M-2.7 -13.3 C-2 -15 -0.8 -16.4 0.8 -17.2 C2 -15.6 2.9 -13.6 3.4 -11.6 L1.8 -12.8 L0.6 -11 L-1 -12.8 Z";
const ninetails: Spin = (g, x, y, r, t) => {
  const k = r / 8.4, big = r > 6, n = big ? 9 : 5, mid = (n - 1) / 2;
  for (const i of Array.from({ length: n }, (_, j) => (j % 2 ? n - 1 - (j >> 1) : j >> 1))) { const q = i - mid; at(g, x, y + 5.4 * k, q * (big ? 24 : 38) + 7 * Math.sin(TAU * (t - Math.abs(q) * 0.09 + (q < 0 ? 0.5 : 0))), k, k * (1 - 0.018 * q * q), () => { inked(g, TAILS, across(g, -4, 0, 4, 0, "#c9c0f6", "#ffffff"), "#3d2c6e", 0.6); g.fillStyle = "#f0465c"; g.fill(new Path2D(TAILTIP)); }); }
  if (big) for (let i = 0; i < 4; i++) { const a = TAU * (t + i / 4); wisp(g, x + 13 * k * Math.cos(a), y + 1.5 + 11.4 * k * Math.sin(a), 0.5, t + i * 0.25); }
  at(g, x, y + 4.4 * k + 0.4 * k * Math.sin(TAU * 2 * t), 0, 0.98 * k, 0.98 * k, () => { // the mask
    inked(g, "M-5.8 -7 L-2.4 -4 Q0 -4.6 2.4 -4 L5.8 -7 C6.8 -2.2 5.8 0.8 4.2 2.8 Q2 5.6 0 6.2 Q-2 5.6 -4.2 2.8 C-5.8 0.8 -6.8 -2.2 -5.8 -7 Z", "#ffffff", "#3d2c6e", 0.7);
    for (const s of [-1, 1]) at(g, 0, 0, 0, s, 1, () => { g.fillStyle = "#f0465c"; g.fill(new Path2D("M5.2 -5.4 L3.2 -3.4 Q4.4 -2.8 5 -1.8 Q5.6 -3.6 5.2 -5.4 Z")); g.fill(new Path2D("M4.9 0.6 Q3.6 1 2.6 2 Q3.8 2.2 4.4 1.6 Z")); g.strokeStyle = "#3d2c6e"; g.lineWidth = 0.85; g.lineCap = "round"; g.beginPath(); g.moveTo(1.4, 0.5); g.quadraticCurveTo(2.6, -1.2, 4.2, -1.3); g.stroke(); g.strokeStyle = "#f0465c"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(1.7, -0.9); g.quadraticCurveTo(2.8, -2.1, 4, -2.3); g.stroke(); });
    g.fillStyle = "#f0465c"; g.fill(new Path2D("M0 -3.6 C0.9 -2.6 0.8 -1.6 0 -0.9 C-0.8 -1.6 -0.9 -2.6 0 -3.6 Z")); disc(g, 0, 3.4, 0.75, "#3d2c6e"); g.strokeStyle = "#3d2c6e"; g.lineWidth = 0.45; g.beginPath(); g.moveTo(-1.3, 4.5); g.quadraticCurveTo(-0.5, 5, 0, 4.2); g.quadraticCurveTo(0.5, 5, 1.3, 4.5); g.stroke();
  });
};

/* ---------- 36. Moon Blade: cold steel that catches the moon, and the cut it leaves in the air ---------- */
const STEEL = tones("#7d88cf", "#d5dcfb", "#ffffff"), BLOOD = tones("#8d1238", "#f04468", "#ffc2c6");
const steel: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.5, 2.4, 0.2), T = red ? BLOOD : STEEL;
  return glow(pane(parts, n, 0.5, "#241c55", 0.6, (x, y, i, o, p) => {
    cel(o, p, lamp(h, n, i) + 0.05, T, -0.02, 0.22); const wavy = 0.7 + 0.28 * Math.sin((x + y) * 1.5) + 0.12 * Math.sin((x + y) * 3.7); tint(o, p, WHITE, 0.6 * (1 - ease(wavy, wavy + 0.12, d[i]))); // the wavy line of a hardened edge
    tint(o, p, [196, 132, 255], 0.5 * gleam((x + y) / 40 + 0.12, t, 0.05)); tint(o, p, WHITE, gleam((x + y) / 40, t, 0.05));
  }), n, [`rgba(150,120,255,${n2(0.45 + 0.35 * wave(t))})`, 2]);
};
/** When the cut happens, 0 to 1 while it lasts. */
const cutting = (t: number) => clamp((t - 0.42) / 0.36);
const strike = (t: number) => 7 * ease(0.36, 0.42, t) * (1 - ease(0.44, 0.62, t)) - 3 * ease(0.1, 0.34, t) * (1 - ease(0.36, 0.42, t));
const bladeKit = kit({
  arrow: (t) => set([fill("M0 0 C1.9 1.5 2.7 3.2 2.8 5.4 C3 10.4 2.5 15.6 1.6 20.6 H-2 C-1.1 15.4 -0.8 10 -0.9 5.6 C-0.9 3.4 -0.6 1.6 0 0 Z")], TIP[0], TIP[1], 1, -45 + strike(t)), hand: [3.3, 4, 12.6, 5], head: [fill("M0 0 L5.6 9.8 C3.4 8.2 1.8 7.8 0 7.8 C-1.8 7.8 -3.4 8.2 -5.6 9.8 Z")], stem: 2, bit: [fill("M0 -2.8 L1.7 0 L0 2.8 L-1.7 0 Z")],
  cap: [fill("M-6 -2.6 C-3 -0.4 3 -0.4 6 -2.6 C4.6 1.4 1.8 2.4 0 2.4 C-1.8 2.4 -4.6 1.4 -6 -2.6 Z")], no: [line("M16 6.8 A9.2 9.2 0 1 1 9.5 9.5", 2.6), line("M8.4 8.4 L23 23", 2.4)], pen: [fill("M5 27 C5.8 23.6 7 21.4 9 19.4 L21.2 7.2 C23.2 6 24.6 6.2 25.2 6.8 C25.8 7.4 26 8.8 24.8 10.8 L12.6 23 C10.6 25 8.4 26.2 5 27 Z")],
});
const hilt: Around = (g, shape, t) => {
  onArrow(g, shape, () => at(g, TIP[0], TIP[1], -45 + (shape === "arrow" || shape === "help" || shape === "working" ? strike(t) : 0), 1, 1, () => {
    ribbon(g, -1.2, 29.2, 46, 4.8, 0.9, 1.6, t, 1.1, "#ff5d8f", "#241c55", 0.4); inked(g, "M-1.6 21.4 H1.2 L0.4 30 Q-0.9 30.6 -2.2 29.8 Z", "#4a2f9e", "#241c55", 0.6); g.fillStyle = "#e9e2ff"; for (const y of [23.2, 25.5, 27.8]) g.fill(new Path2D(`M${n2(-0.2 - (y - 22) * 0.1)} ${n2(y - 1)} L${n2(0.9 - (y - 22) * 0.1)} ${y} L${n2(-0.2 - (y - 22) * 0.1)} ${n2(y + 1)} L${n2(-1.3 - (y - 22) * 0.1)} ${y} Z`));
    inked(g, "M-3.8 19.9 Q-0.2 18.9 3.4 19.9 Q4.2 20.7 3.4 21.5 Q-0.2 22.4 -3.8 21.5 Q-4.6 20.7 -3.8 19.9 Z", across(g, -4, 0, 4, 0, "#fff0b0", "#f5b43c", "#b8691d"), "#241c55", 0.55);
  }));
  const c = cutting(t);
  if (shape === "arrow" && c > 0 && c < 1) lit(g, "#a06bff", 2.4, () => { g.globalAlpha = 1 - ease(0.45, 1, c); const a = 2.5 - 3.3 * ease(0, 0.4, c), b = 2.5 - 3.3 * ease(0.25, 1, c) * 0.5; sweep(g, 15, 14.6, 13.6, b, a, 3.4 * (1 - 0.5 * c), "#b58cff"); sweep(g, 15, 14.6, 13.4, b - 0.06, a + 0.06, 1.8 * (1 - 0.5 * c), "#ffffff"); g.globalAlpha = 1; });
  if (shape === "link") { const s = clamp((t - 0.46) / 0.3); if (s > 0 && s < 1) lit(g, "#a06bff", 2, () => { g.globalAlpha = 1 - s; sweep(g, 13, 9, 8.4, -2.6, -2.6 + 2.5 * ease(0, 0.5, s), 2.2, "#c9a8ff"); g.globalAlpha = 1; }); twinkle(g, [[22.6, 9.4, 1.8], [25, 14, 1.2]], t, "#d9c8ff"); }
};
/** A full moon with its seas. */
const moon = (g: G, x: number, y: number, R: number, c: [string, string, string] = ["#fffdf0", "#ffe9a8", "#e8b86a"]) => { disc(g, x, y, R, ball(g, x - R * 0.35, y - R * 0.4, R * 1.5, [0, c[0]], [0.55, c[1]], [1, c[2]])); g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); for (const [a, b, q] of [[-0.35, -0.2, 0.26], [0.3, 0.28, 0.32], [0.42, -0.42, 0.15], [-0.28, 0.5, 0.17], [0, -0.66, 0.12]]) disc(g, x + a * R, y + b * R, q * R, "rgba(196,140,70,.26)"); g.restore(); };
const cutMoon: Spin = (g, x, y, r, t) => { // one cut through the moon: it slides apart, then closes again
  const k = r / 8.4, R = 9.6 * k, s = ease(0.2, 0.34, t) * (1 - ease(0.66, 0.94, t)), flash = clamp(1 - Math.abs(t - 0.2) / 0.1);
  for (const side of [-1, 1]) lit(g, "rgba(170,130,255,.85)", 2.6 * k, () => at(g, x + side * 1.7 * k * s, y + side * 1.7 * k * s * -0.1, 0, 1, 1, () => at(g, 0, 0, 45, 1, 1, () => {
    const half = pen(g.canvas.width); half.translate(16, 16); half.beginPath(); half.rect(-20, side > 0 ? -20 : 0, 40, 20); half.clip(); half.rotate(-Math.PI / 4); disc(half, 0, 0, R + 0.6 * k, "#241c55"); moon(half, 0, 0, R); half.rotate(Math.PI / 4); half.fillStyle = "#fff8df"; if (s > 0.02) half.fillRect(-R, side > 0 ? -0.45 * k : 0, 2 * R, 0.45 * k);
    g.translate(side * -1.5 * k * s, side * -0.9 * k * s); g.drawImage(half.canvas, -16, -16, 32, 32);
  })));
  if (flash > 0) at(g, x, y, 45, 1, 1, () => lit(g, "#b58cff", 2 * k, () => { g.fillStyle = "#ffffff"; g.beginPath(); const L = 14.5 * k * ease(0, 0.7, flash); g.moveTo(-L, 0); g.quadraticCurveTo(0, -1.3 * k * flash, L, 0); g.quadraticCurveTo(0, 1.3 * k * flash, -L, 0); g.fill(); }));
  for (let i = 0; i < 7; i++) { const q = clamp((t - 0.22 - 0.03 * i) / 0.5), a = dice(i + 70) * TAU; if (q > 0 && q < 1) glint(g, x + (R + 3.4 * k * q) * Math.cos(a), y + (R + 3.4 * k * q) * Math.sin(a), 1.7 * k * (1 - q), 60 * q, i % 2 ? "#ffffff" : "#d0b0ff"); }
};

/* ---------- 37. Mecha: armour plates that unlock, light in the gaps and fire behind ---------- */
const PLATE = tones("#a3aac4", "#eef1fa", "#ffffff"), WARN = tones("#8c1222", "#e8303f", "#ff9a8a"), ORANGE = [255, 122, 36], CYAN = [70, 240, 255];
const armour: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.2, 1.7, 0.15), T = red ? WARN : PLATE;
  return pane(parts, n, 0.2, "#1b2036", 0.62, (x, y, i, o, p) => {
    cel(o, p, lamp(h, n, i), T, -0.1, 0.16); const inset = ease(2.1, 2.25, d[i]), seam = ease(1.75, 1.9, d[i]) * (1 - inset);
    tint(o, p, red ? [120, 12, 30] : y > 21 ? [52, 60, 92] : ORANGE, inset); tint(o, p, [27, 32, 54], seam); tint(o, p, CYAN, seam * gleam((x + y) / 24, 2 * t, 0.16)); tint(o, p, WHITE, 0.55 * inset * gleam((x - y) / 9, 0.2, 0.06)); if (red) tint(o, p, WHITE, 0.75 * gleam((x + y) / 44, t, 0.045));
  });
};
/** Locked, then open, then locked: quick, like a machine. */
const open = (t: number) => ease(0.12, 0.2, t) * (1 - ease(0.7, 0.78, t));
const ARM = "M0.45 1.4 L9.4 18.2 L8.6 21.4 L5.9 19.4 L5 16.4 L3.2 18.4 L0.45 15.4 Z";
const mechaKit = kit({
  arrow: (t) => { const q = 1.15 * open(t); return [...set([fill(ARM)], TIP[0] + 0.74 * q, TIP[1] - 0.2 * q, 1, -41), ...[fill(ARM.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${-a} ${b}`).replace("M", "M"))].flatMap((p) => set([p], TIP[0] - 0.1 * q, TIP[1] + 0.8 * q, 1, -41))]; },
  hand: [3.7, 4, 13.2, 4.8], head: [fill("M0 0 L6.4 7 L5 9.8 L1.6 7.2 H-1.6 L-5 9.8 L-6.4 7 Z")], stem: 2.7, bit: [fill(poly(6, 0, 0, 2.3, 30))], cap: [fill("M-6 -2 L-4.8 -2.8 H4.8 L6 -2 L4.6 0.8 H1.8 V2.4 H-1.8 V0.8 H-4.6 Z")],
  no: [line(poly(8, 16, 16, 10, 22.5), 2.9), line("M9.8 9.8 L22.2 22.2", 2.9)], bob: (t) => 1.1 * (ease(0.12, 0.2, t) * (1 - ease(0.7, 0.78, t))) - 0.4,
});
/** Fire from a nozzle: three flat tongues, pulsing. */
const jet = (g: G, x: number, y: number, deg: number, k: number, t: number) => at(g, x, y, deg, k, k, () => lit(g, "#23c8ff", 2, () => { const L = 7 + 1.3 * Math.sin(TAU * 6 * t) + 0.8 * Math.sin(TAU * 9 * t); for (const [w, l, c] of [[2.1, L, "#1f9dff"], [1.4, L * 0.72, "#7df3ff"], [0.7, L * 0.45, "#ffffff"]] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.9, l * 0.5, 0, l); g.quadraticCurveTo(w * 0.9, l * 0.5, w, 0); g.fill(); } }));
const engine: Around = (g, shape, t) => onArrow(g, shape, () => at(g, TIP[0], TIP[1], -41, 1, 1, () => {
  const q = open(t); jet(g, -3.6, 18.6, 8, 0.6 + 0.5 * q, t); jet(g, 3.6, 18.6, -8, 0.6 + 0.5 * q, t + 0.5); lit(g, "#38e6ff", 2.2 * q, () => inked(g, "M0 3.6 L1.5 7 V16.6 L0 18.4 L-1.5 16.6 V7 Z", `rgb(${Math.round(60 + 120 * q)},${Math.round(200 + 45 * q)},255)`, "#1b2036", 0.55));
  g.fillStyle = "rgba(10,60,110,.75)"; for (const y of [9, 11.4, 13.8]) g.fillRect(-1.2, y, 2.4, 0.7);
}));
const aimAt: Around = (g, shape, t) => { // a target closes in on what you point at
  if (shape !== "link") return; const s = ease(0.05, 0.3, t), gone = 1 - ease(0.8, 1, t), R = 6.4 - 1.8 * s; g.globalAlpha = gone * s; g.strokeStyle = t > 0.36 ? "#ff7a24" : "#2fd9ff"; g.lineWidth = 0.85; g.lineCap = "butt";
  at(g, 22.4, 8.8, 90 * (1 - s), 1, 1, () => { for (const a of [0, 90, 180, 270]) at(g, 0, 0, a, 1, 1, () => { g.beginPath(); g.moveTo(-R, -R + 2.2); g.lineTo(-R, -R); g.lineTo(-R + 2.2, -R); g.stroke(); }); }); if (t > 0.36) disc(g, 22.4, 8.8, 0.8 + 0.4 * tap(t, 4), "#ff7a24"); g.globalAlpha = 1;
};
const reactor: Spin = (g, x, y, r, t) => {
  const k = r / 8.4, big = r > 6, ring = (R: number, w: number, n: number, gap: number, deg: number, c: string) => at(g, x, y, deg, 1, 1, () => { g.lineCap = "butt"; for (const [W, C] of [[w + 1.1 * k, "#1b2036"], [w, c]] as const) { g.strokeStyle = C; g.lineWidth = W; for (let i = 0; i < n; i++) { const a = (TAU * i) / n, m = W === w ? gap : gap - 0.5 * k / R; g.beginPath(); g.arc(0, 0, R, a + m, a + TAU / n - m); g.stroke(); } } }), kick = ease(0, 0.1, (t * 3) % 1) + Math.floor(t * 3);
  ring(11.4 * k, 2.6 * k, 3, 0.17, kick * 40, "#eef1fa"); if (big) ring(11.4 * k, 0.7 * k, 3, 0.5, kick * 40, "#ff7a24"); ring(7.6 * k, 1.9 * k, 6, 0.12, -360 * t, "#ff7a24"); disc(g, x, y, 5.5 * k, "#1b2036");
  lit(g, "#38e6ff", (2 + 1.4 * tap(t, 3)) * k, () => { g.fillStyle = ball(g, x, y, 4.6 * k, [0, "#ffffff"], [0.4, "#a8f8ff"], [1, "#17a8f0"]); g.fill(new Path2D(poly(6, x, y, (4.3 + 0.3 * tap(t, 3)) * k, 60 * t))); });
  at(g, x, y, 60 * t, 1, 1, () => { g.strokeStyle = "rgba(10,70,130,.7)"; g.lineWidth = 0.5 * k; g.stroke(new Path2D(poly(6, 0, 0, 2.5 * k))); }); if (big) for (const a of [0, 1, 2, 3]) at(g, x, y, 45 + a * 90, 1, 1, () => { g.strokeStyle = "#2fd9ff"; g.lineWidth = 0.6; const R = 14 + 0.5 * tap(t, 3); g.beginPath(); g.arc(0, 0, R, -0.22, 0.22); g.stroke(); });
};

/* ---------- 38. Power Up: the aura builds, stones lift off the ground, and it bursts ---------- */
const HERO = tones("#ff9d1e", "#ffe04a", "#fffbe0"), RAGE = tones("#a30d3a", "#ff3d56", "#ffd0c0"), AURA = [[255, 106, 16], [255, 176, 30], [255, 232, 120]], RAGED = [[170, 10, 60], [255, 60, 70], [255, 200, 180]];
/** How strong the aura is: it grows, jumps, and settles. */
const force = (t: number) => 0.45 + 0.55 * ease(0.05, 0.62, t) * (1 - ease(0.8, 1, t)) + 0.3 * tap(t, 3);
const aura: Body = (parts, t, red, n) => {
  const A = red ? RAGED : AURA, { h } = mould(parts, n, 0.6, 2.6, 0.2), T = red ? RAGE : HERO, g = pen(n); g.drawImage(burning(parts, n, t, 7 + 6 * force(t), A), 0, 0, 32, 32);
  g.drawImage(pane(parts, n, 0.6, red ? "#5c0626" : "#b24a00", 0.6, (x, y, i, o, p) => { cel(o, p, lamp(h, n, i), T, -0.06, 0.12); tint(o, p, WHITE, 0.8 * gleam((y - x * 0.2) / -26, 2 * t, 0.08)); }), 0, 0, 32, 32); return g.canvas;
};
const powerKit = kit({
  arrow: (t) => [{ d: "M6.4 4.4 L23.8 12.4 L18.6 14.6 L25.4 20.4 L18 19.6 L19 26.6 L13.8 20.8 L9.6 25 Z", go: [sway(0, 1 + 0.03 * tap(t, 3))] }], hand: [3.4, 4.2, 12.9, 4.2], head: [fill("M0 0 L6.6 9.4 L3 8.2 L2.2 11 L0 8.6 L-2.2 11 L-3 8.2 L-6.6 9.4 Z")], stem: 2.2, bit: [fill("M0 -2.9 L0.9 -0.9 L2.9 0 L0.9 0.9 L0 2.9 L-0.9 0.9 L-2.9 0 L-0.9 -0.9 Z")],
  cap: [fill("M0 2.2 L-1.6 0.2 L-6.4 -0.6 L-3.2 -1.4 L-4.4 -3.2 L0 -1.6 L4.4 -3.2 L3.2 -1.4 L6.4 -0.6 L1.6 0.2 Z")], no: [line(dot(16, 16.6, 8.2), 2.6), line("M10.6 11 L21.4 22.2", 2.6)], bob: (t) => 1.1 * tap(t, 3) - 0.4,
});
/** Stones that lift off the ground and crumble. */
const stones = (g: G, x: number, y: number, wide: number, up: number, n: number, t: number, k = 1) => { for (let i = 0; i < n; i++) { const s = (t + dice(i + 130)) % 1, X = x + wide * (dice(i + 140) - 0.5), q = (0.7 + 0.8 * dice(i + 150)) * k * ease(0, 0.1, s) * (1 - ease(0.8, 1, s)); at(g, X, y - up * s * s, 200 * s + 90 * i, q, q, () => inked(g, "M-1.1 -0.5 L0.1 -1.2 L1.2 -0.3 L0.8 1 L-0.7 1 Z", "#8a6a86", "#3f2748", 0.45)); } };
/** A spark that jumps: a new way every twelfth of a loop. */
const arcOf = (g: G, x: number, y: number, R: number, seed: number, t: number, colour = "#58c6ff") => { const j = Math.floor(t * 12) * 13 + seed; if (dice(j) < 0.35) return; const a = TAU * dice(j + 1); lit(g, colour, 1.4, () => { g.strokeStyle = "#f2fcff"; g.lineWidth = 0.55; g.lineJoin = "miter"; g.beginPath(); for (let i = 0; i < 5; i++) { const b = a + 0.2 * i, q = R + (dice(j + i + 3) - 0.5) * R * 0.42; g.lineTo(x + q * Math.cos(b), y + q * Math.sin(b)); } g.stroke(); }); };
const rubble: Around = (g, shape, t) => {
  if (shape === "arrow") { stones(g, 20, 29.6, 20, 18, 5, t, 0.72); arcOf(g, 15, 15, 9, 5, t); arcOf(g, 17, 17, 9.4, 41, t); } else if (shape === "link") { stones(g, 17, 29.6, 26, 18, 4, t, 0.72); arcOf(g, 16, 18, 8.6, 77, t); } else if (shape === "working") arcOf(g, 14, 12, 6.4, 23, t);
};
const charge: Spin = (g, x, y, r, t) => { // light is drawn in, the ball swells and bursts
  const k = r / 8.4, big = r > 6, grow = ease(0, 0.78, t), burst = clamp((t - 0.8) / 0.2), R = (3.4 + 3.6 * grow + 0.4 * Math.sin(TAU * 12 * t)) * k * (1 - 0.5 * ease(0, 0.5, burst));
  for (let i = 0; i < (big ? 18 : 9); i++) { const s = (2 * t + dice(i + 10)) % 1, a = TAU * dice(i + 30), far = (14 - 10 * s) * k, q = 1.6 * k * (0.4 + s); g.strokeStyle = i % 3 ? "#ffce2e" : "#7fdcff"; g.globalAlpha = ease(0, 0.2, s) * (1 - burst); g.lineWidth = 0.7 * k; g.lineCap = "round"; g.beginPath(); g.moveTo(x + far * Math.cos(a), y + far * Math.sin(a)); g.lineTo(x + (far + q) * Math.cos(a), y + (far + q) * Math.sin(a)); g.stroke(); } g.globalAlpha = 1;
  if (big) stones(g, x, y + 13.2, 24, 19, 6, t);
  const spikes = (S: number, c: string, turn: number) => { const p = new Path2D(), N = 12; for (let i = 0; i < N * 2; i++) { const a = (TAU * i) / (N * 2) + turn, q = S * (i % 2 ? 0.72 : 1 + 0.22 * Math.sin(TAU * (4 * t + dice(i + 50)))); p.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } p.closePath(); g.fillStyle = c; g.fill(p); };
  lit(g, "#ff9a1a", 2.6 * k, () => spikes(R * 1.62, "#ff8a14", 0.3 * t * TAU * (1 / 3.6))); spikes(R * 1.32, "#ffce2e", -0.3); disc(g, x, y, R, ball(g, x - R * 0.2, y - R * 0.25, R * 1.1, [0, "#ffffff"], [0.62, "#fffbe0"], [1, "#ffe04a"]));
  if (burst > 0) { g.strokeStyle = `rgba(255,240,170,${n2(1 - burst)})`; g.lineWidth = 2.6 * k * (1 - burst) + 0.2; g.beginPath(); g.arc(x, y, (5 + 9.4 * ease(0, 1, burst)) * k, 0, TAU); g.stroke(); } if (big) { arcOf(g, x, y, 9.6, 9, t); arcOf(g, x, y, 8.4, 61, t); }
};

/* ---------- 39. Spell Circle: signs light up one by one, and circles turn against each other ---------- */
const NIGHT = tones("#1a1452", "#3a2fa0", "#6a5cf0"), HEX = tones("#5a0a3a", "#b81f5e", "#ff6f9a");
/** Eight signs of our own, in strokes inside a square of 2. They mean nothing. */
const SIGNS = ["M0 -1 V1 M-0.7 -0.4 L0 -1 L0.7 -0.4 M-0.6 0.5 H0.6", "M-0.7 -0.8 L0.7 0 L-0.7 0.8 M0.7 -0.8 V0.8", "M0 -1 L0.7 0 L0 1 L-0.7 0 Z M0 -0.3 V0.3", "M-0.7 -0.9 V0.9 M-0.7 0 H0.2 A0.5 0.5 0 1 0 0.2 -0.9", "M-0.8 0.8 L0 -0.9 L0.8 0.8 M0 0.1 V0.9", "M-0.7 -0.7 H0.7 M0 -0.7 V0.2 M-0.6 0.9 Q0 -0.1 0.6 0.9", "M0.6 -0.9 Q-0.9 -0.5 0 0 Q0.9 0.5 -0.6 0.9 M-0.7 -0.2 L-0.2 -0.6", "M-0.7 -0.9 L0 -0.1 L0.7 -0.9 M0 -0.1 V1 M-0.5 0.5 H0.5"].map((d) => d);
const sign = (g: G, i: number, x: number, y: number, k: number, deg: number, colour: string, w = 0.36) => at(g, x, y, deg, k, k, () => { g.strokeStyle = colour; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.stroke(new Path2D(SIGNS[((i % 8) + 8) % 8])); });
const spell: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.5, 2.6, 0.25), T = red ? HEX : NIGHT, g = pen(n), base = pane(parts, n, 0.5, GOLD, 0.62, (x, y, i, o, p) => { cel(o, p, lamp(h, n, i), T, -0.05, 0.14); tint(o, p, T[2], 0.7 * (1 - ease(0.3, 1, d[i]))); tint(o, p, [150, 240, 255], 0.5 * gleam((x + y) / 36, t, 0.04)); });
  g.drawImage(base, 0, 0, 32, 32); g.globalCompositeOperation = "source-atop"; const S = 4.1; // the signs climb the shape in slanted rows
  for (let a = -2; a < 10; a++) for (let b = -2; b < 10; b++) { const x = S * (a + (b % 2 ? 0.5 : 0)) + 1, y = S * 0.92 * (b - ((t * 2) % 2)) + 1, i = a * 3 + (b % 2 ? 5 : 0), on = wave(t * 2 + dice(i + 300)); if (Math.hypot(x - 16, y - 16) < 21) sign(g, i, x, y, 1.12, -20, `rgba(255,${Math.round(214 + 30 * on)},${Math.round(110 + 110 * on)},${n2(0.35 + 0.65 * on)})`, 0.42); }
  return edges(g.canvas, parts, n, 0.5, [red ? "#3a0626" : "#150f40", 1.05]);
};
/** A circle of signs, its rings turning against each other, as seen from above or lying down (`flat`). */
function circle(g: G, x: number, y: number, R: number, t: number, flat = 1, tilt = 0, ink = 1, full = true) {
  at(g, x, y, tilt, 1, flat, () => lit(g, "#3fd0ff", 1.5, () => {
    const c = `rgba(150,240,255,${ink})`, gold = `rgba(255,214,96,${ink})`, w = Math.max(0.34, R * 0.045), ring = (q: number, W: number, C: string) => { g.strokeStyle = C; g.lineWidth = W; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); };
    ring(R, w * 1.5, c); ring(R * 0.74, w, c); const N = full ? 10 : 6; for (let i = 0; i < N; i++) { const a = TAU * (i / N + t / 2), on = wave((2 * i) / N - 2 * t); sign(g, i % (N / 2), R * 0.87 * Math.sin(a), -R * 0.87 * Math.cos(a), R * 0.082, (a * 360) / TAU, on > 0.5 ? "#fff6d0" : gold, 0.5); }
    g.lineWidth = w; g.strokeStyle = gold; g.lineJoin = "miter"; at(g, 0, 0, -90 * t, 1, 1, () => { g.stroke(new Path2D(poly(4, 0, 0, R * 0.72))); g.stroke(new Path2D(poly(4, 0, 0, R * 0.72, 45))); }); if (full) { ring(R * 0.4, w, c); at(g, 0, 0, 90 * t, 1, 1, () => { g.fillStyle = gold; for (let i = 0; i < 4; i++) at(g, 0, 0, i * 90, 1, 1, () => g.fill(new Path2D(star(0, -R * 0.4, R * 0.13, 0.2)))); }); }
  }));
}
const spellKit = kit({
  arrow: (t) => [...set([fill("M0 0 C1.6 5.6 4.6 12.6 8.2 18.4 C5.4 17.4 2.4 16 0 14.2 C-2.4 16 -5.4 17.4 -8.2 18.4 C-4.6 12.6 -1.6 5.6 0 0 Z")], TIP[0], TIP[1], 1, -42), ...set([fill("M0 -3 L1.9 0 L0 3 L-1.9 0 Z")], TIP[0] + 0.669 * (20.4 + 0.8 * Math.sin(TAU * t)), TIP[1] + 0.743 * (20.4 + 0.8 * Math.sin(TAU * t)), 1, -42)],
  hand: [3.5, 4, 12.5, 4.7], head: [fill("M0 0 C1.4 3.8 3.4 7 6 10 C3.8 9.6 1.8 8.8 0 7.6 C-1.8 8.8 -3.8 9.6 -6 10 C-3.4 7 -1.4 3.8 0 0 Z")], stem: 2.1, bit: [fill(star(0, 0, 3, 0.3))], cap: [fill("M0 2.4 C-1.2 0.4 -3 -0.4 -6 -0.6 C-4.4 -1.8 -2 -2.6 0 -1.2 C2 -2.6 4.4 -1.8 6 -0.6 C3 -0.4 1.2 0.4 0 2.4 Z")],
  no: [line(dot(16, 16, 9.2), 2.5), line(poly(4, 16, 16, 5, 0), 1.6), line("M9.6 9.6 L22.4 22.4", 2)],
});
const cast: Around = (g, shape, t) => {
  if (shape === "arrow") circle(g, 19.8, 19.4, 10.6, t, 0.62, -42); else if (shape === "link") circle(g, 16.2, 24.6, 11.6, t, 0.42, 0, 0.95); else if (shape === "help") circle(g, 15.4, 14.8, 7.4, t, 0.62, -42, 0.9, false); else if (shape === "text") circle(g, 16, 16, 7.4, t, 0.34, 0, 0.9, false); else if (shape === "up" || shape === "pen") circle(g, 16, 18, 10, 0, 0.4, 0, 0.75);
};
const casting: Spin = (g, x, y, r, t) => {
  const k = r / 8.4, big = r > 6; if (big) { disc(g, x, y, 13.6 * k, "rgba(26,20,82,.82)"); g.globalAlpha = 0.5; disc(g, x, y, 13.6 * k, ball(g, x, y, 13.6 * k, [0, "rgba(106,92,240,.9)"], [1, "rgba(26,20,82,0)"])); g.globalAlpha = 1; } else disc(g, x, y, 7 * k * 1.75, "rgba(26,20,82,.8)");
  circle(g, x, y, (big ? 13.4 : 12.4) * k, t, 1, 0, 1, big); lit(g, "#ffd860", (1.6 + 1.4 * wave(2 * t)) * k, () => glint(g, x, y, (4 + 1.6 * wave(2 * t)) * k, 0, "#fff8dc")); if (big) for (let i = 0; i < 8; i++) { const s = (t + i / 8) % 1, a = TAU * dice(i + 410); glint(g, x + 10 * Math.cos(a), y + 10 * Math.sin(a) - 6 * s, 1.5 * Math.sin(Math.PI * s), 0, i % 2 ? "#aef4ff" : "#ffe27a"); }
};

export const ANIME = {
  "magical-girl": { kit: girlKit, loop: 2.4, body: gem, ink: "rgba(141,47,116,.75)", hole: "#fff6d8", shadow: "rgba(90,10,70,.3)", spin: transform, behind: charms, front: sparkle },
  "spirit-fox": { kit: foxKit, loop: 2.4, body: fur, ink: "rgba(61,44,110,.75)", hole: "#f0465c", shadow: "rgba(40,20,90,.35)", spin: ninetails, front: follow },
  "moon-blade": { kit: bladeKit, loop: 2.4, body: steel, ink: "rgba(36,28,85,.8)", hole: "#4a2f9e", spin: cutMoon, front: hilt },
  mecha: { kit: mechaKit, loop: 2.4, body: armour, ink: "#1b2036", hole: "#2fd9ff", shadow: "rgba(10,14,40,.35)", spin: reactor, behind: engine, front: aimAt },
  "power-up": { kit: powerKit, loop: 1.8, body: aura, ink: "rgba(178,74,0,.85)", hole: "#b24a00", spin: charge, front: rubble },
  "spell-circle": { kit: spellKit, loop: 2.4, body: spell, ink: "rgba(255,214,96,.8)", hole: "#ffe27a", spin: casting, behind: cast },
} satisfies Record<string, Fine>;
