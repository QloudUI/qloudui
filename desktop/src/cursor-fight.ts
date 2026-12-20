/*
 * Anime packs about a fight: one punch, two forces that crash into each other, a hunter and a giant, a king of shadows, a ninja and a dragon. Each is a small
 * story that fits in a loop. All of it is our own: the moves people love, and nobody's character. The brushes are in cursor-toon.ts.
 */
import { dot, fill, line, n2, poly, TAU, TIP, wave } from "./cursor-kit";
import type { G, Spin } from "./cursor-kit";
import { across, at, ball, clamp, dice, disc, down, ease, glint, glow, mould, noise, pane, pen, type Around, type Body, type Fine } from "./cursor-stuff";
import { burning, cel, edges, gleam, hold, inked, kit, lamp, lit, onArrow, puff, ribbon, set, sway, tint, tones } from "./cursor-toon";

const WHITE = [255, 255, 255];
/** Lines that rush at a point, from `out` to `near` it. A new set every twelfth of a loop. */
const rush = (g: G, x: number, y: number, near: number, out: number, n: number, t: number, w: number, colour: string) => { const j = Math.floor(t * 12) * 31; g.fillStyle = colour; for (let i = 0; i < n; i++) { const a = (TAU * (i + 0.7 * dice(i + j))) / n, q = near + (out - near) * 0.45 * dice(i + j + 60), m = w * (0.4 + 0.9 * dice(i + j + 120)); at(g, x, y, (a * 180) / Math.PI, 1, 1, () => { g.beginPath(); g.moveTo(q, 0); g.lineTo(out, -m); g.lineTo(out, m); g.fill(); }); } };
/** A burst with uneven spikes. */
const burst = (x: number, y: number, R: number, n: number, seed: number, deep = 0.56) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = (Math.PI * i) / n + 0.2 * dice(seed + i), q = R * (i % 2 ? deep + 0.1 * dice(seed + i + 40) : 0.74 + 0.26 * dice(seed + i + 80)); p.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } p.closePath(); return p; };
/** A line that jumps about between two places. */
const jag = (x: number, y: number, X: number, Y: number, n: number, off: number, seed: number) => { const p = new Path2D(), L = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / L, ny = (X - x) / L; for (let i = 0; i <= n; i++) { const k = i / n, o = i && i < n ? (dice(seed + i) - 0.5) * 2 * off : 0; p.lineTo(x + (X - x) * k + nx * o, y + (Y - y) * k + ny * o); } return p; };
const ringOf = (g: G, x: number, y: number, R: number, w: number, colour: string) => { if (w < 0.05) return; g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, R), 0, TAU); g.stroke(); };

/* ---------- 40. Final Punch: it winds up, and one hit turns the whole picture inside out ---------- */
/** The pictures where the hit lands: black turns white and white black, twice. */
const flash = (t: number) => (t >= 0.41 && t < 0.465) || (t >= 0.55 && t < 0.6);
const HIT = 0.41, INK = "#111116", HEAT = [255, 74, 36];
const inkBody: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.5, 3, 0.25), inv = flash(t), hot = hold(t, 0.04, 0.4, 0.6, 0.95);
  return edges(pane(parts, n, 0.5, inv ? "#ffffff" : INK, 1, (x, y, i, o, p) => {
    const l = lamp(h, n, i), hatch = Math.abs((((x + y * 1.15) * 0.92 + 40) % 1) - 0.5) * 2, dark = Math.max(1 - ease(-0.14, -0.1, l), (1 - ease(-0.02, 0.02, l)) * ease(0.42, 0.56, hatch)), v = inv ? 255 * dark + 17 * (1 - dark) : 17 * dark + 250 * (1 - dark);
    o[p] = o[p + 1] = o[p + 2] = v; o[p + 3] = 255; if (!inv) tint(o, p, red ? [226, 24, 48] : HEAT, (red ? 0.9 : hot * ease(0.4, 2.6, d[i])) * (1 - dark));
  }), parts, n, 0.5, [inv ? INK : "#ffffff", 1.6]);
};
const punchKit = kit({
  arrow: (t) => [{ ...fill("M6.4 4.4 L24.6 11.4 L19.8 12.6 L28.6 18.2 L20.4 17.6 L26.8 25 L18.4 20.6 L19.8 28 L14 21.4 L12 26 L9.9 20.4 L7.4 22 Z"), go: [sway(0, 1 - 0.07 * hold(t, 0.1, 0.36, 0.39, 0.42) + 0.07 * hold(t, 0.39, 0.42, 0.45, 0.7))] }],
  hand: [3.8, 4.2, 13.2, 4], head: [fill("M0 0 L7 8.6 L3.6 8 L4.2 11 L0 8.8 L-4.2 11 L-3.6 8 L-7 8.6 Z")], stem: 2.6, bit: [fill("M0 -3 L1 -1 L3 -1.4 L1.6 0.4 L2.4 2.6 L0 1.5 L-2.4 2.6 L-1.6 0.4 L-3 -1.4 L-1 -1 Z")], mark: "M21.6 12.4 L23.4 9.8 L27.4 10 L28.6 13.2 L25.4 15.6 L25.2 18.2",
  cap: [fill("M-6.4 -2.6 L-2 -1.6 L0 -3 L2 -1.6 L6.4 -2.6 L4.4 0 L5.4 1.8 L0 1.4 L-5.4 1.8 L-4.4 0 Z")], no: [line("M16.8 7.2 C22 7 25.2 11.4 24.8 16.4 C24.4 21.6 20.4 25 15.6 24.8 C10.4 24.6 7 20.6 7.2 15.6 C7.4 11.4 10.4 7.8 14.4 7.2", 2.8), line("M9.8 9.4 L22.6 22.6", 2.8)], bob: (t) => 1.6 * hold(t, 0.39, 0.42, 0.46, 0.7) - 0.5 * hold(t, 0.1, 0.36, 0.39, 0.42),
});
/** The air cracks like glass, and heals. */
const cracks = (g: G, x: number, y: number, R: number, t: number) => { const k = hold(t, HIT, HIT + 0.04, 0.66, 0.9); if (k <= 0) return; g.globalAlpha = k; g.lineCap = "round"; g.lineJoin = "miter"; for (const [w, c] of [[1.15, "#ffffff"], [0.5, INK]] as const) { g.strokeStyle = c; g.lineWidth = w; for (let i = 0; i < 7; i++) { const a = TAU * (i / 7 + 0.05 * dice(i + 510)), q = R * (0.7 + 0.3 * dice(i + 520)), X = x + q * Math.cos(a), Y = y + q * Math.sin(a); g.stroke(jag(x, y, X, Y, 4, 1.1, 530 + i * 7)); const m = q * 0.6; g.stroke(jag(x + m * Math.cos(a), y + m * Math.sin(a), x + q * 0.9 * Math.cos(a + 0.42), y + q * 0.9 * Math.sin(a + 0.42), 2, 0.6, 590 + i * 5)); } } g.globalAlpha = 1; };
/** Everything the hit does to the air round x y. */
function impact(g: G, x: number, y: number, R: number, t: number) {
  const s = clamp((t - HIT) / 0.4), inv = flash(t); if (t < HIT) { g.globalAlpha = 0.9 * ease(0.04, 0.3, t); rush(g, x, y, R * (0.95 - 0.35 * ease(0.1, 0.4, t)), R * 1.04, 22, t, 0.36, INK); g.globalAlpha = 1; return; }
  if (s < 0.5) { const p = burst(x, y, R * (0.98 + 0.08 * ease(0, 0.2, s)), 12, inv ? 700 : 760, 0.66); inked(g, p, inv ? INK : "#ffd23e", inv ? "#ffffff" : INK, 0.6); rush(g, x, y, R * 0.45, R * 0.9, 18, t, 0.3, inv ? "#ffffff" : "#ff4a24"); }
  cracks(g, x, y, R, t); const q = 1 - s; if (s < 1) { ringOf(g, x, y, R * (0.35 + 0.62 * ease(0, 0.9, s)), 2.4 * q, INK); ringOf(g, x, y, R * (0.35 + 0.62 * ease(0, 0.9, s)), 1.5 * q, "#ffffff"); }
}
const blow: Around = (g, shape, t) => { if (shape === "arrow") impact(g, 16.2, 16, 14, t); else if (shape === "link") impact(g, 15.4, 14.6, 13.6, t); else if (shape === "help") impact(g, 13, 12, 10.4, t); };
/** A bandaged fist from the front, about 16 across. */
function fist(g: G, x: number, y: number, k: number, deg: number, inv: boolean) {
  const P = inv ? INK : "#fbf7ee", S = inv ? "#3a3a46" : "#cfc3b4", L = inv ? "#ffffff" : INK;
  at(g, x, y, deg, k, k, () => {
    const box = (X: number, Y: number, w: number, h: number, r: number) => { const p = new Path2D(); p.roundRect(X, Y, w, h, r); return p; };
    inked(g, box(-8, -5.4, 16, 12.6, 3.4), P, L, 1.7); inked(g, box(-8, -5.4, 16, 12.6, 3.4), P, L, 0.8);
    for (let i = 0; i < 4; i++) { const X = -8 + 4 * i, Y = -7.2 + [0.7, 0, 0.1, 0.9][i]; inked(g, box(X + 0.15, Y, 3.7, 10.4, 1.7), P, L, 0.42); g.fillStyle = S; g.fill(box(X + 0.5, Y + 6.2, 3, 3.8, 1.3)); g.strokeStyle = L; g.lineWidth = 0.38; g.beginPath(); for (const y2 of [2.2, 3.7, 5.2]) { g.moveTo(X + 0.6, Y + y2 + (i % 2 ? 0.5 : 0)); g.lineTo(X + 3.5, Y + y2 + (i % 2 ? 0 : 0.5)); } g.stroke(); }
    at(g, -1.2, 5, -9, 1, 1, () => { inked(g, box(-6.6, -2.1, 12.4, 4.3, 2.1), P, L, 0.5); g.fillStyle = S; g.fill(box(-5.6, 0.5, 10.4, 1.4, 0.7)); g.strokeStyle = L; g.lineWidth = 0.38; g.beginPath(); for (const X of [-3.4, -1.8, 0.2, 1.8]) { g.moveTo(X, -1.8); g.lineTo(X + 0.7, 1.9); } g.stroke(); });
  });
}
const onePunch: Spin = (g, x, y, r, t) => { // a fist waits, comes at you, and lands
  const k = r / 8.4, big = r > 6, go = hold(t, 0.37, HIT, 0.56, 0.96), inv = flash(t), R = (big ? 14.6 : 13) * k; impact(g, x, y, R, t);
  const shake = hold(t, 0.4, 0.41, 0.46, 0.66) * 0.8 * k, j = Math.floor(t * 36); fist(g, x + shake * (dice(j + 800) - 0.5) * 2, y + 0.4 * k + shake * (dice(j + 830) - 0.5) * 2, (0.66 - 0.1 * hold(t, 0.06, 0.34, 0.36, 0.4) + 0.52 * go) * k, 5 * Math.sin(TAU * t) * (1 - go), inv);
};

/* ---------- 41. Void Burst: red and blue pull at each other, crash, and leave a violet hole ---------- */
const BLUE = [64, 148, 255], SCARLET = [255, 58, 86], VIOLET = [196, 104, 255];
/** How far apart the two are, 1 to 0, and how strong the burst is. */
const apart = (t: number) => 1 - hold(t, 0.12, 0.48, 0.74, 0.98), boom = (t: number) => hold(t, 0.46, 0.5, 0.54, 0.8);
const abyss: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.5, 3, 0.4), b = boom(t);
  return glow(edges(pane(parts, n, 0.5, "#08040f", 0.4, (x, y, i, o, p) => {
    const X = x - 16, Y = y - 16, r = Math.hypot(X, Y), arm = Math.sin(2 * Math.atan2(Y, X) + r * 0.62 + 2 * TAU * t), side = lamp(h, n, i) + 0.016 * (X - Y), rim = 1 - ease(0.5, 1.9, d[i]), c = side > 0 ? SCARLET : BLUE, hot = Math.max(rim * Math.min(1, Math.abs(side) * 9), 0);
    for (let m = 0; m < 3; m++) o[p + m] = [13, 8, 28][m]; o[p + 3] = 255; tint(o, p, [62, 30, 120], ease(0.5, 0.62, arm)); tint(o, p, VIOLET, 0.55 * ease(0.86, 0.92, arm)); tint(o, p, red ? SCARLET : c, 0.95 * hot * (1 - b)); tint(o, p, red ? SCARLET : VIOLET, rim * b);
    const S = 2.5, cx = Math.floor(x / S), cy = Math.floor(y / S), q = Math.hypot(x / S - cx - 0.5, y / S - cy - 0.5); if (dice(cx * 29 + cy * 53) > 0.72) tint(o, p, WHITE, (1 - ease(0.1, 0.17, q)) * wave(t + dice(cx + cy * 7)));
  }), parts, n, 0.5, ["#d9c8ff", 0.8]), n, [`rgba(160,90,255,${n2(0.5 + 0.5 * b)})`, 1.6 + 2 * b]);
};
const voidKit = kit({
  arrow: (t) => { const q = 0.5 + 0.9 * wave(t) + 1.6 * boom(t); return [fill("M6.4 4.4 L23.4 14.4 L15.6 15.6 L9.6 23.2 Z"), { ...fill("M17.2 17.2 L24.8 16.2 L21.6 21 Z"), go: [[q * 0.8, q * 0.5, 8 * wave(t), 21, 18]] }, { ...fill("M14.6 18 L19.4 20.6 L16.2 25.2 Z"), go: [[q * 0.5, q * 0.7, -10 * wave(t), 17, 21]] }, { ...fill("M11.6 22 L13.4 24.2 L10.6 26.6 Z"), go: [[0, q * 0.6, 14 * wave(t), 12, 24]] }]; },
  hand: [3.5, 4, 12.7, 4.9], head: [fill("M0 0 L5.8 8.6 L0.8 6.8 L-5.8 8.6 Z"), fill("M-2 9 L0 8 L2 9 L0 10.6 Z")], stem: 2, bit: [line(dot(0, 0, 1.9), 1.2)], mark: "M22 13.6 C21.4 9.4 28.8 8.8 28.4 13.4 C28.2 16 24.8 15.6 25.2 18.4",
  cap: [fill("M-6 -1.4 L-1 -2.6 L0 -0.8 L1 -2.6 L6 -1.4 L2 1 L0 2.6 L-2 1 Z")], no: [line("M20.6 24 A9.2 9.2 0 0 1 8 11.4", 2.6), line("M11.4 8 A9.2 9.2 0 0 1 24 20.6", 2.6), line("M10.2 10.2 L21.8 21.8", 2.6)], bob: (t) => 1.8 * boom(t),
});
/** A ball of one force, its light turning inward. */
const force = (g: G, x: number, y: number, r: number, c: number[], t: number, way: number) => { if (r < 0.15) return; const C = (a: number) => `rgba(${c.join(",")},${a})`; lit(g, C(1), r * 0.9, () => disc(g, x, y, r, ball(g, x, y, r, [0, "#ffffff"], [0.34, "#ffffff"], [0.46, C(1)], [1, C(0.75)]))); g.strokeStyle = C(0.95); g.lineWidth = r * 0.2; g.lineCap = "round"; for (const q of [0, 1, 2]) { const a = way * TAU * (3 * t + q / 3); g.beginPath(); g.arc(x, y, r * 1.45, a, a + 1.1); g.stroke(); } };
/** Black lightning with a burning edge. */
const blackbolt = (g: G, x: number, y: number, X: number, Y: number, seed: number, k = 1, c = "#d68bff") => { g.lineJoin = "miter"; g.lineCap = "round"; const p = jag(x, y, X, Y, 6, 1.7 * k, seed); for (const [w, col] of [[1.7, c], [0.85, "#0a0414"]] as const) { g.strokeStyle = col; g.lineWidth = w * k; g.stroke(p); } };
/** The two forces meet at x y. `k` is how large it all is. */
function clash(g: G, x: number, y: number, k: number, t: number) {
  const q = apart(t), b = boom(t), a = TAU * 2 * t + 0.6, R = 5.6 * k * q, s = clamp((t - 0.48) / 0.32);
  if (s > 0 && s < 1) { const W = (1 - s) ** 1.5; lit(g, "#a94bff", 3 * k, () => disc(g, x, y, 7.6 * k * b, ball(g, x, y, 7.6 * k * b, [0, "#12061f"], [0.34, "#12061f"], [0.42, "#ffffff"], [0.62, "#d79bff"], [1, "rgba(120,50,255,.35)"]))); ringOf(g, x, y, (3 + 8.6 * ease(0, 1, s)) * k, 2 * k * W, "#e9d2ff"); const j = Math.floor(t * 18) * 17; for (let i = 0; i < 4; i++) { const m = TAU * ((i + 0.6 * dice(j + i)) / 4 + dice(j)); if (b > 0.25) blackbolt(g, x + 2 * k * Math.cos(m), y + 2 * k * Math.sin(m), x + 9.6 * k * Math.cos(m + 0.3), y + 9.6 * k * Math.sin(m + 0.3), j + i * 9, k * 0.8); } }
  const size = 2.3 * k * ease(0.04, 0.5, q) * (1 - ease(0.47, 0.5, t) * (1 - ease(0.78, 0.8, t))); for (const [c, o] of [[BLUE, 0], [SCARLET, Math.PI]] as const) force(g, x + R * Math.cos(a + o), y + R * 0.8 * Math.sin(a + o), size, c as unknown as number[], t, o ? -1 : 1);
}
const crash: Around = (g, shape, t) => { if (shape === "arrow") clash(g, 22, 21.4, 0.84, t); else if (shape === "link") clash(g, 22.6, 9, 0.66, t); else if (shape === "move") clash(g, 16, 16, 0.5, t); };
const hole: Spin = (g, x, y, r, t) => { const k = r / 8.4, big = r > 6; if (big) { const q = apart(t), R = 13 * k; disc(g, x, y, R, "rgba(13,8,28,.9)"); for (const [c, w] of [["64,148,255", 1], ["255,58,86", -1]] as const) for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(${c},${n2(0.25 + 0.55 * q)})`; g.lineWidth = 0.7; g.beginPath(); for (let m = 0; m <= 20; m++) { const a = (w > 0 ? 0 : Math.PI) + i * 0.22 + m * 0.13 + TAU * t, s = R * (1 - m / 22); g.lineTo(x + s * Math.cos(a), y + s * Math.sin(a)); } g.stroke(); } ringOf(g, x, y, R, 0.9, "#d9c8ff"); } clash(g, x, y, (big ? 1.35 : 1.7) * k, t); };

/* ---------- 42. Giant Hunter: a hook on a wire, steam, and something very large behind the wall ---------- */
const IRON = tones("#6d7690", "#c5cde0", "#ffffff"), RUST = tones("#7a1420", "#dc3a36", "#ffb0a0");
const iron: Body = (parts, t, red, n) => {
  const { h } = mould(parts, n, 0.3, 2.2, 0.15), T = red ? RUST : IRON;
  return edges(pane(parts, n, 0.3, "#20232f", 0.6, (x, y, i, o, p) => {
    cel(o, p, lamp(h, n, i), T, -0.05, 0.15); const u = ((x * 0.35 + y * 0.94) / 5.6 + 40) % 1; tint(o, p, [50, 56, 76], 0.55 * (1 - ease(0.035, 0.07, Math.abs(u - 0.5)))); // the lines a blade snaps off at
    tint(o, p, [255, 240, 190], 0.9 * gleam((x + y) / 42, t + 0.1, 0.035));
  }), parts, n, 0.3, ["#e8dcc0", 0.95]);
};
/** The hook is shot: a kick, a tight wire, then it goes slack. */
const shot = (t: number) => hold(t, 0.2, 0.24, 0.5, 0.8);
const hunterKit = kit({
  arrow: (t) => set([fill("M0 0 L4.4 6.6 L8.8 15.6 L6.2 15 L2.3 11.8 L2.1 21 H-2.1 L-2.3 11.8 L-6.2 15 L-8.8 15.6 L-4.4 6.6 Z")], TIP[0], TIP[1], 1 - 0.06 * hold(t, 0.14, 0.2, 0.2, 0.26), -43), hand: [3.6, 4, 13, 5.2], head: [fill("M0 0 L6.8 8 L5.6 10.4 L1.4 7.4 H-1.4 L-5.6 10.4 L-6.8 8 Z")], stem: 2.4, bit: [fill(poly(6, 0, 0, 2.2)), line("M0 -2.4 V2.4", 0.8)],
  cap: [fill("M-6 -2.2 L-3.6 -2.8 L0 -1 L3.6 -2.8 L6 -2.2 L4 0.8 H1.4 V2.4 H-1.4 V0.8 H-4 Z")], no: [line(poly(6, 16, 16, 10.2, 30), 2.7), line("M10.4 10.6 L21.6 21.4", 2.7)], bob: (t) => 1.5 * shot(t) - 0.5,
  pen: [fill("M5 27 L8.4 18.8 L22.6 4.6 L27.4 9.4 L13.2 23.6 Z")],
});
const wire = (g: G, x: number, y: number, X: number, Y: number, slack: number, t: number) => { const p = new Path2D(); for (let i = 0; i <= 20; i++) { const k = i / 20, w = slack * Math.sin(Math.PI * k) * Math.sin(TAU * (1.4 * k - 2 * t)); p.lineTo(x + (X - x) * k + 0.7 * w, y + (Y - y) * k - 0.7 * w); } g.lineCap = "round"; for (const [w, c] of [[1.5, "#20232f"], [0.7, "#e8ecf6"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); } };
const CLOAK = "#b4482e", CLOAKINK = "#4a1a10";
const tackle: Around = (g, shape, t) => onArrow(g, shape, () => {
  const q = shot(t), x = TIP[0] + 0.682 * 21, y = TIP[1] + 0.731 * 21; wire(g, x, y, 29.6, 29.4, 1.9 * (1 - q), t);
  for (let i = 0; i < 4; i++) { const s = clamp((t - 0.2 - i * 0.035) / 0.42); if (s > 0 && s < 1) puff(g, x + 1.6 + (i % 2 ? 4.6 : 1.4) * s + i * 0.5, y + (i % 2 ? 1.2 : 5) * s - 1.4 * s, (1 + 2.1 * ease(0, 0.6, s)) * (1 - ease(0.7, 1, s) * 0.5), 20 + i * 11, 1 - ease(0.5, 1, s), ["#ffffff", "#e3dccb", "#8d8676"]); }
  for (const [a, o] of [[-74, 0], [-12, 0.3]] as const) ribbon(g, x - 1.4, y - 1.6, a + (a < -40 ? 12 : -12) * q, 11, 2, 4.2, 2 * t + o, 0.9 + 0.6 * q, CLOAK, CLOAKINK, 0.45, 0.7);
});
const collar: Around = (g, shape, t) => { onArrow(g, shape, () => at(g, TIP[0], TIP[1], -43, 1, 1, () => { inked(g, "M-2.9 18.8 H2.9 L2.6 22 H-2.6 Z", across(g, -3, 0, 3, 0, "#ffe7a6", "#d99a3c", "#8a5320"), "#20232f", 0.45); disc(g, 0, 20.4, 0.65, "#20232f"); })); if (shape === "link") { const s = hold(t, 0.3, 0.36, 0.6, 0.8); wire(g, 13, 9 + 0.1, 13 + 15.6 * s, 9 - 5.4 * s, 0.4, t); glint(g, 13 + 15 * s, 9 - 5.4 * s, 2.4 * s, 20, "#fff2b8"); } };
/** The giant and the wall, in a square of 28 round 0 0. */
function siege(g: G, t: number, big: boolean) {
  const up = hold(t, 0.1, 0.34, 0.74, 0.96), R = 13.2, bolt = t > 0.06 && t < 0.14; g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
  g.fillStyle = bolt ? "#fff3c0" : down(g, -R, 6, "#6b3a5e", "#d8643f", "#ffc36a"); g.fillRect(-R, -R, 2 * R, 2 * R); disc(g, 7, -3.4, 3, "#ffe9a8"); if (bolt) { g.strokeStyle = "#ffffff"; g.lineWidth = 1.6; g.stroke(jag(-2, -R, 0, 3, 6, 2.6, 41)); }
  for (const [x, y, r, s] of [[-9, -2, 3.4, 5], [9.6, 1, 3, 25], [-3, 1.6, 2.6, 45]]) puff(g, x + 1.2 * Math.sin(TAU * t + s), y, r, s, 0.5 + 0.4 * up, ["#fff4df", "#f4cfa4", "#e0a878"]);
  const Y = 13.4 * (1 - up) + 0.3 * Math.sin(TAU * 3 * t) * up, eyes = hold(t, 0.28, 0.36, 0.66, 0.74); // the giant: a head of rock, cracked and hot inside
  at(g, 0, Y - 1.6, 1.5 * Math.sin(TAU * t), 1, 1, () => {
    inked(g, "M-6.6 9 L-7 -2 L-5.6 -6.6 L-2.4 -8.4 L0.6 -8 L3.2 -8.8 L6.2 -6 L7 -1.4 L6.6 9 Z", "#4a3346", "#1d1320", 0.6); g.fillStyle = "#6b4c5e"; g.fill(new Path2D("M-6.4 -1 L-5.2 -6.2 L-2.4 -7.8 L0.4 -7.4 L-1 -4.6 L-4.4 -3.6 Z")); g.fillStyle = "#33212f"; g.fill(new Path2D("M-5.8 -2.6 L-1.2 -1.4 L0 0.6 L1.2 -1.4 L5.8 -2.6 L5.2 1.6 L1 1.8 L0 3 L-1 1.8 L-5.2 1.6 Z"));
    g.strokeStyle = `rgba(255,150,60,${n2(0.35 + 0.65 * eyes)})`; g.lineWidth = 0.5; g.stroke(jag(3, -8.4, 4.8, -3.4, 3, 0.7, 61)); g.stroke(jag(-6.6, 3, -3, 5, 3, 0.6, 71)); g.stroke(jag(2, 3.6, 6, 5, 3, 0.6, 81));
    if (eyes > 0.02) for (const s of [-1, 1]) lit(g, "#ffb02e", 2.4, () => at(g, s * 3.1, -0.4, 0, s, 1, () => { g.fillStyle = "#fff6cf"; g.fill(new Path2D(`M-1.9 ${n2(0.5 * eyes)} L1.9 ${n2(-1.1 * eyes)} L1.5 ${n2(0.9 * eyes)} L-0.9 ${n2(1.1 * eyes)} Z`)); }));
  });
  const T = 3.2; g.fillStyle = "#b9a48c"; g.fillRect(-R, T, 2 * R, R); g.fillStyle = "#d9c7ac"; g.fillRect(-R, T, 2 * R, 1.5); g.strokeStyle = "#7a6552"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-R, T); g.lineTo(R, T); for (let j = 0; j < 4; j++) { const y = T + 1.5 + j * 2.6; g.moveTo(-R, y); g.lineTo(R, y); for (let i = -4; i < 5; i++) { const x = i * 4.4 + (j % 2 ? 2.2 : 0); g.moveTo(x, y); g.lineTo(x, y + 2.6); } } g.stroke();
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (8.9 - i * 1.55), q = ease(0.3, 0.8, up); if (q > 0.05) { const p = new Path2D(); p.roundRect(x - 0.72, T - 0.9 + (1 - q) * 3 * 0, 1.44, 3.3 * q, 0.7); inked(g, p, "#5a4154", "#1d1320", 0.35); } }
  if (big) { const s = clamp((t - 0.4) / 0.36); if (s > 0 && s < 1) { const x = -13 + 26 * s, y = -2.4 + 7.4 * Math.sin(Math.PI * s) - 4 * s; g.strokeStyle = "#20232f"; g.lineWidth = 0.36; g.beginPath(); g.moveTo(1, -15); g.lineTo(x, y); g.stroke(); at(g, x, y, 60 - 110 * s, 1.25, 1.25, () => { inked(g, "M0 -0.4 C-1.6 -0.6 -3.6 0.2 -4.6 1.8 C-3 1.8 -1.6 2 0 1.4 Z", "#d0603c", CLOAKINK, 0.32); disc(g, 0.5, -0.5, 0.95, "#20232f"); disc(g, 0.6, -0.5, 0.6, "#ffd9b0"); g.strokeStyle = "#ffffff"; g.lineWidth = 0.42; g.beginPath(); g.moveTo(0.8, 0.8); g.lineTo(3.4, -0.6); g.moveTo(0.6, 1.2); g.lineTo(3, 2.2); g.stroke(); }); } }
  const c = clamp((t - 0.58) / 0.16); if (c > 0 && c < 1) lit(g, "#ffffff", 1.4, () => { g.globalAlpha = 1 - ease(0.5, 1, c); for (const s of [-1, 1]) at(g, 0, -2.4, 24 * s, 1, 1, () => { g.fillStyle = "#ffffff"; const L = 11 * ease(0, 0.4, c); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -0.9, L, 0); g.quadraticCurveTo(0, 0.9, -L, 0); g.fill(); }); g.globalAlpha = 1; });
  const st = hold(t, 0.7, 0.8, 0.88, 1); if (st > 0) for (let i = 0; i < 5; i++) puff(g, -7 + 3.5 * i, 1.6 - 5 * ease(0.7, 1, t) * dice(i + 5), 3 * st, 90 + i * 11, 0.9 * st, ["#ffffff", "#f3e2cc", "#e0c8ac"]); g.restore();
}
const overWall: Spin = (g, x, y, r, t) => { const k = r / 8.4, big = r > 6, m = big ? k : k * 0.94; at(g, x, y, 0, m, m, () => { disc(g, 0, 0, 14.4, "#e8dcc0"); disc(g, 0, 0, 13.9, "#20232f"); siege(g, t, big); }); };

/* ---------- 43. Shadow King: smoke that looks back at you, and an army that gets up when it's called ---------- */
const DUSK = tones("#0b0720", "#17103a", "#3b2f9a"), WINE = tones("#2a0418", "#5e0a2c", "#e02a5a"), SMOKE = [[44, 28, 150], [86, 74, 246], [150, 160, 255]], CURSED = [[120, 8, 60], [230, 30, 84], [255, 150, 170]];
const shade: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.4, 2.8, 0.3), g = pen(n); g.drawImage(burning(parts, n, t, 8 + 1.6 * Math.sin(TAU * t), red ? CURSED : SMOKE, { wide: 0.5, side: 1.6, speed: 1, bite: 0.5 }), 0, 0, 32, 32);
  g.drawImage(pane(parts, n, 0.4, red ? "#ff6f96" : "#8d93ff", 0.42, (x, y, i, o, p) => { cel(o, p, lamp(h, n, i) + 0.12 * (noise(x * 0.5, y * 0.5 + 4 * t, 32, 4) - 0.5), red ? WINE : DUSK, -0.05, 0.16); tint(o, p, red ? [255, 60, 110] : [104, 96, 255], 0.8 * (1 - ease(0.25, 0.8, d[i]))); }), 0, 0, 32, 32); return g.canvas;
};
const kingKit = kit({
  arrow: (t) => [{ ...fill("M6.4 4.4 L25.2 14.8 L21.4 16 L25.6 20.8 L20 19.8 L21.2 25.6 L16.4 21.4 L15 28 L12 22 L8.6 24.6 Z"), go: [sway(1.4 * Math.sin(TAU * t))] }], hand: [3.4, 4, 12.5, 4.1], head: [fill("M0 0 L6.4 7.4 L3 6.8 L2.2 9.4 L0 7.4 L-2.2 9.4 L-3 6.8 L-6.4 7.4 Z")], stem: 2.3, bit: [fill("M-2.6 1.8 L-3 -1.8 L-1.3 -0.4 L0 -2.6 L1.3 -0.4 L3 -1.8 L2.6 1.8 Z")],
  cap: [fill("M-4.6 2 L-6.6 -2.6 L-2.8 -0.8 L0 -3.6 L2.8 -0.8 L6.6 -2.6 L4.6 2 Z")], no: [line("M16 6.6 L22.4 9.4 L25.4 16 L22.4 22.6 L16 25.4 L9.6 22.6 L6.6 16 L9.6 9.4 Z", 2.6), line("M10.6 10.6 L21.4 21.4", 2.6)], mark: "M22 12.8 L24 9.8 L27.6 10.6 L28.2 13.6 L25.2 15.8 V18.4",
});
/** Two eyes that burn in the dark. `on` is how wide they are. */
const stare = (g: G, x: number, y: number, k: number, deg: number, on: number, c = "#7fa0ff") => { if (on < 0.04) return; at(g, x, y, deg, k, k, () => lit(g, c, 1.8 * k, () => { for (const s of [-1, 1]) at(g, s * 1.9, 0, 0, s, 1, () => { g.fillStyle = "#f4f7ff"; g.fill(new Path2D(`M-1.3 ${n2(0.5 * on)} L1.5 ${n2(-1 * on)} L1.1 ${n2(0.6 * on)} Q0 ${n2(1.2 * on)} -1.3 ${n2(0.5 * on)} Z`)); }); })); };
/** Open most of the time, shut for a moment. */
const lids = (t: number, when: number) => 1 - clamp(1 - Math.abs(((t - when + 1.5) % 1) - 0.5) / 0.06);
const CROWN = "M-5 2.6 L-5.8 -2.8 L-2.8 -0.2 L0 -4.4 L2.8 -0.2 L5.8 -2.8 L5 2.6 Z";
/** A helmet with horns, about 14 across. Its eyes are drawn apart. */
const helm = (g: G, x: number, y: number, k: number) => at(g, x, y, 0, k, k, () => {
  for (const s of [-1, 1]) at(g, 0, 0, 0, s, 1, () => inked(g, "M5 -4.6 C9 -5.8 10.4 -9.4 9.2 -12.8 C8 -9.8 5.8 -8.6 3 -7.8 Z", "#2c2478", "#8d93ff", 0.4)); inked(g, "M-6 6.4 L-6.6 -1 C-6.4 -6 -3 -8.4 0 -9.2 C3 -8.4 6.4 -6 6.6 -1 L6 6.4 L2.6 9.6 L0 7.4 L-2.6 9.6 Z", "#17103a", "#8d93ff", 0.5);
  g.fillStyle = "#2c2478"; g.fill(new Path2D("M-6 -1 C-5.8 -5.4 -3 -7.6 -0.4 -8.4 L-0.4 -2.6 L-5.6 -0.6 Z")); g.fillStyle = "#070414"; g.fill(new Path2D("M-5.4 -0.8 L0 -1.8 L5.4 -0.8 L4.6 2.6 L1 2 L0.8 7 L0 7.6 L-0.8 7 L-1 2 L-4.6 2.6 Z"));
});
const army: Around = (g, shape, t) => {
  if (shape === "arrow") { stare(g, 13.8, 13.6, 1.05, -12, lids(t, 0.2)); for (const [x, o, k] of [[21.4, 0.1, 0.34], [27.2, 0.6, 0.28]]) { const s = hold((t + o) % 1, 0.08, 0.3, 0.66, 0.9); if (s > 0.02) { g.globalAlpha = Math.min(1, 1.6 * s); for (const [w, c] of [[1, "#5c54ff"], [0.78, "#0b0720"]] as const) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 29.9, 13.4 * k * w, 3.4 * k * w, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; g.save(); g.beginPath(); g.rect(0, 0, 32, 30.1); g.clip(); g.globalAlpha = Math.min(1, 1.6 * s); helm(g, x, 33.4 - 6.6 * s, k * 1.1); g.globalAlpha = 1; stare(g, x, 33.5 - 6.6 * s, k * 1.25, 0, s); g.restore(); } } }
  else if (shape === "working") stare(g, 11.6, 11.2, 0.76, -12, lids(t, 0.2)); else if (shape === "link") { stare(g, 17, 21.2, 0.86, 0, lids(t, 0.2)); const y = 8.6 + 0.6 * Math.sin(TAU * t); at(g, 23.4, y, 8 * Math.sin(TAU * t), 0.62, 0.62, () => lit(g, "#8d93ff", 2, () => inked(g, CROWN, down(g, -4, 3, "#fff2b0", "#f2a93a"), "#4a2a10", 0.7))); }
  else if (shape === "pin" || shape === "person") stare(g, 17, 21.2, 0.86, 0, 1); else if (shape === "up") stare(g, 16, 11.6, 0.8, 0, 1);
};
const rise: Spin = (g, x, y, r, t) => { // a knight of shadow climbs out of a dark pool, and the crown comes down on it
  const k = r / 8.4, big = r > 6, up = hold(t, 0.04, 0.34, 0.78, 0.98), on = hold(t, 0.36, 0.42, 0.74, 0.82), low = y + 10.8 * k, pool = (w: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, low, w * k, w * 0.3 * k, 0, 0, TAU); g.fill(); };
  if (big) for (let i = 0; i < 16; i++) { const s = (t + dice(i + 840)) % 1, X = x + 24 * (dice(i + 860) - 0.5) * k, q = (1.5 + 1.2 * dice(i + 880)) * k * Math.sin(Math.PI * s); g.fillStyle = i % 2 ? "#5c54ff" : "#3422b2"; g.beginPath(); g.ellipse(X + Math.sin(TAU * (s + dice(i))), low - 18 * k * s, q * 0.42, q, 0, 0, TAU); g.fill(); }
  lit(g, "#5c54ff", 2.4 * k, () => pool(13 + 0.8 * Math.sin(TAU * 2 * t), "#3422b2")); pool(11.8 + 0.8 * Math.sin(TAU * 2 * t), "#0b0720");
  g.save(); g.beginPath(); g.rect(x - 16 * k, y - 18 * k, 32 * k, 29 * k); g.clip(); lit(g, "rgba(92,84,255,.95)", 2.6 * k, () => helm(g, x, y + (3.6 + 18.5 * (1 - up)) * k, 0.96 * k)); stare(g, x, y + (4.2 + 18.5 * (1 - up)) * k, 1.24 * k, 0, Math.max(on, 0.5 * up) * lids(t, 0.6)); g.restore();
  const land = ease(0.3, 0.5, t), gone = 1 - ease(0.76, 0.86, t); if (gone > 0.02 && t > 0.2) { g.globalAlpha = gone * ease(0.2, 0.3, t); at(g, x, y + (-6.9 - 3 * (1 - land) + 18.5 * (1 - up) * +(t > 0.7)) * k, 0, 0.9 * k * Math.cos(TAU * (1 - land)), 0.9 * k, () => lit(g, "#ffd25a", 2 * k, () => inked(g, CROWN, down(g, -4, 3, "#fff6c8", "#ffc13e", "#d9822b"), "#3a1f0c", 0.6))); g.globalAlpha = 1; }
};

/* ---------- 44. Shadow Ninja: a throwing knife that splits into five, and is gone in a puff of smoke ---------- */
const NAVY = tones("#1c2340", "#4a5684", "#b9c6ee"), LACQUER = tones("#5a0c1e", "#c92440", "#ff9aa2");
const kunaiBody: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.2, 3.4, 0.12), T = red ? LACQUER : NAVY;
  return edges(pane(parts, n, 0.2, "#0c1022", 0.6, (x, y, i, o, p) => { cel(o, p, lamp(h, n, i), T, -0.02, 0.17); tint(o, p, [214, 224, 255], 0.85 * (1 - ease(0.5, 0.62, d[i]))); tint(o, p, WHITE, gleam((x + y) / 34, 2 * t, 0.06)); }), parts, n, 0.2, ["#dfe5ff", 0.9]);
};
/** The copies fan out, wait, and snap back. */
const fan = (t: number) => hold(t, 0.14, 0.3, 0.58, 0.66);
const KUNAI = "M0 0 L5 9.4 L1.7 16.2 H-1.7 L-5 9.4 Z";
const ninjaKit = kit({
  arrow: (t) => set([fill(KUNAI)], TIP[0], TIP[1], 1, -45 + 2 * Math.sin(TAU * t) * (1 - fan(t))), hand: [3.3, 4, 12.4, 4.5], head: [fill("M0 0 L5.4 8.2 L0 11.4 L-5.4 8.2 Z")], stem: 1.9, bit: [fill("M0 -3 L0.9 -0.9 L3 0 L0.9 0.9 L0 3 L-0.9 0.9 L-3 0 L-0.9 -0.9 Z")],
  cap: [fill("M0 -2.8 L6 -0.6 L0 2.6 L-6 -0.6 Z")], no: [line(poly(4, 16, 16, 11.4, 45), 2.5), line("M11 11 L21 21", 2.5)], pen: [fill("M5 27 L8.6 16.8 L15.2 23.4 Z"), line("M12.6 19.4 L21 11", 2.3), line(dot(23.4, 8.6, 2.3), 1.5)],
});
const grip = (g: G, deg: number) => at(g, TIP[0], TIP[1], deg, 1, 1, () => { ringOf(g, 0, 26.4, 2, 2.1, "#0c1022"); ringOf(g, 0, 26.4, 2, 1, "#b9c6ee"); inked(g, "M-1.35 16.4 H1.35 V24.4 H-1.35 Z", "#e2384f", "#0c1022", 0.55); g.strokeStyle = "#7d1428"; g.lineWidth = 0.5; g.beginPath(); for (const y of [17.8, 19.6, 21.4, 23.2]) { g.moveTo(-1.35, y); g.lineTo(1.35, y + 1); } g.stroke(); });
const clones: Around = (g, shape, t) => onArrow(g, shape, () => { const f = fan(t), q = Math.SQRT1_2; if (f > 0.01) for (const [off, back, k, c, l] of [[12.4, 8.6, 0.43, "#9a90f6", "#c4beff"], [8, 6.4, 0.62, "#7467e2", "#a197f4"]] as const) for (const s of [-1, 1]) { g.globalAlpha = Math.min(1, 2.4 * f); at(g, TIP[0] + q * f * (back + s * off), TIP[1] + q * f * (back - s * off), -45, k, k, () => { ringOf(g, 0, 26, 1.8, 2.2, "#2a1f70"); ringOf(g, 0, 26, 1.8, 1, l); for (const [w, e] of [[1.9, "#f0ecff"], [0.8, "#2a1f70"]] as const) { inked(g, "M-1.3 16 H1.3 V24.4 H-1.3 Z", "#b03a80", e, w); inked(g, KUNAI, c, e, w); } g.fillStyle = l; g.fill(new Path2D("M0 0.8 L0 15.8 L-1.5 15.8 L-4.6 9.4 Z")); }); } g.globalAlpha = 1; });
const scarf: Around = (g, shape, t) => {
  onArrow(g, shape, () => { const a = -45 + 2 * Math.sin(TAU * t) * (1 - fan(t)), m = (a * Math.PI) / 180, x = TIP[0] - 26.4 * Math.sin(m), y = TIP[1] + 26.4 * Math.cos(m); for (const [d, o] of [[84, 0], [112, 0.3]] as const) ribbon(g, x, y, d, 11.5, 1.6, 2.4, 2 * t + o, 1.5, o ? "#b81f3a" : "#ff4a62", "#4a0c1c", 0.4); grip(g, a); });
  if (shape === "arrow") for (let i = 0; i < 6; i++) { const s = clamp((t - 0.6 - 0.012 * i) / 0.34), a = TAU * (i / 6) + 0.5; if (s > 0 && s < 1) puff(g, 17.4 + (2.6 + 5.4 * ease(0, 1, s)) * Math.cos(a), 17.6 + (2.2 + 4.6 * ease(0, 1, s)) * Math.sin(a), 3.6 * ease(0, 0.14, s) * (1 - 0.55 * s), 300 + i * 11, 1 - ease(0.45, 1, s)); }
  if (shape === "link") { const s = t * 2 % 1, q = Math.sin(Math.PI * s); star4(g, 23.4, 8.6, 0.36 * (0.4 + 0.6 * q), 360 * s); }
};
/** A throwing star. */
function star4(g: G, x: number, y: number, k: number, deg: number) {
  at(g, x, y, deg, k, k, () => { const p = new Path2D("M0 -11 C1 -6.4 2.6 -3.6 3 -3 C3.6 -2.6 6.4 -1 11 0 C6.4 1 3.6 2.6 3 3 C2.6 3.6 1 6.4 0 11 C-1 6.4 -2.6 3.6 -3 3 C-3.6 2.6 -6.4 1 -11 0 C-6.4 -1 -3.6 -2.6 -3 -3 C-2.6 -3.6 -1 -6.4 0 -11 Z"); inked(g, p, "#4a5684", "#dfe5ff", 1.1); inked(g, p, "#4a5684", "#0c1022", 0.6); for (const a of [0, 90, 180, 270]) at(g, 0, 0, a, 1, 1, () => { g.fillStyle = "#b9c6ee"; g.fill(new Path2D("M0 -10.4 C-0.9 -6.4 -2.5 -3.6 -2.9 -3 L0 0 Z")); }); disc(g, 0, 0, 1.9, "#0c1022"); disc(g, 0, 0, 1.1, "#e2384f"); });
}
const shuriken: Spin = (g, x, y, r, t) => { // one star becomes three, they circle, and they're one again
  const k = r / 8.4, big = r > 6, s = hold(t, 0.2, 0.42, 0.62, 0.84), turnBy = 360 * 2 * t; for (let i = 0; i < 4; i++) { const a = TAU * (2 * t + i / 4); for (const [w, c] of [[1.7, "rgba(12,16,34,.5)"], [0.9, "#cfd8ff"]] as const) { g.strokeStyle = c; g.lineWidth = w * k * 0.8; g.lineCap = "round"; g.beginPath(); g.arc(x, y, (12.6 + 0.8 * (i % 2)) * k, a, a + 0.75); g.stroke(); } }
  if (big && s > 0.02 && s < 0.98) for (let i = 0; i < 3; i++) puff(g, x + 3 * k * Math.cos(i * 2.1), y + 3 * k * Math.sin(i * 2.1), 2.6 * k * Math.sin(Math.PI * s), 340 + i * 11, 0.85 * Math.sin(Math.PI * s)); for (let i = 0; i < 3; i++) { const a = TAU * (i / 3 + t) - 1.57, R = 6.8 * k * s; if (i && s < 0.02) continue; star4(g, x + R * Math.cos(a), y + R * Math.sin(a), (0.98 - 0.46 * s) * k, turnBy * (i ? -1 : 1)); }
};

/* ---------- 45. Jade Dragon: scales of green stone, and a long dragon wound round them ---------- */
const JADE = tones("#0d7a5e", "#27c08a", "#a8f5cf"), CORAL = tones("#8f1a26", "#e8443c", "#ffb59a");
const scales: Body = (parts, t, red, n) => {
  const { d, h } = mould(parts, n, 0.8, 3.2, 0.3), T = red ? CORAL : JADE, W = 3.4, H = 2.1;
  return edges(pane(parts, n, 0.8, (g) => across(g, 4, 4, 28, 28, "#fff3b4", "#f7c148", "#c47a22"), 0.75, (x, y, i, o, p) => {
    let edge = 1, deep = 0; for (let j = Math.floor(y / H); j >= Math.floor(y / H) - 1; j--) { const u = x / W + (j % 2 ? 0.5 : 0), q = Math.hypot((u - Math.floor(u) - 0.5) * W, y - j * H) / (W * 0.58); if (q < 1) { edge = q; deep = j; break; } } // each scale lies over the row below it
    const l = lamp(h, n, i) + 0.1 - 0.24 * edge + 0.1 * Math.sin(TAU * (t * 2 - (x + deep * H) / 22)); cel(o, p, l, T, -0.11, 0.1); tint(o, p, T[0], 0.75 * ease(0.82, 0.92, edge)); tint(o, p, [255, 246, 190], 0.75 * gleam((x + y) / 44, t, 0.035) * ease(0.5, 0.9, d[i]));
  }), parts, n, 0.8, [red ? "#4a0a14" : "#0a3d33", 1.25]);
};
const dragonKit = kit({
  arrow: (t) => [{ ...fill("M6.4 4.4 C12 8.2 18.6 10.4 25 11.2 C22.6 12.8 20.6 14.4 19.6 16.6 C22 18.2 23.8 20.6 24.4 23.8 C21.4 21.8 18.8 21.4 16.4 22 C15.4 23.6 14.2 25.6 13 27.4 C11.4 19.6 8.6 11.8 6.4 4.4 Z"), go: [sway(1.2 * Math.sin(TAU * t))] }], hand: [3.7, 4.2, 13.1, 4.6], head: [fill("M0 0 C1.6 2.6 3.8 4.8 6.8 6.4 C4.6 6.6 3 7 2 8.4 C1.4 7.4 0.6 7 0 7 C-0.6 7 -1.4 7.4 -2 8.4 C-3 7 -4.6 6.6 -6.8 6.4 C-3.8 4.8 -1.6 2.6 0 0 Z")], stem: 2.6, bit: [fill(dot(0, 0, 2.3))],
  cap: [line("M-5.4 0.6 C-6.6 -2.4 -2.8 -3.2 -2.8 -0.8 C-2.6 1 -0.6 1.4 0 1.4 C0.6 1.4 2.6 1 2.8 -0.8 C2.8 -3.2 6.6 -2.4 5.4 0.6", 1.5)], no: [line("M15.4 6.8 C21 6.2 25.6 10.6 25.2 16.4 C24.8 21.8 20.4 25.4 15.4 25 C10.2 24.6 6.6 20.4 7 15.4 C7.2 12.6 8.4 10.4 10.2 9", 2.7), line("M10.2 9 L22 22.4", 2.5)],
});
type Way = (s: number) => [x: number, y: number, near: number];
/** A long dragon on a way: its head is at `head`, its tail `long` behind. Side -1 draws what is behind, 1 what is in front, 0 all. */
function dragon(g: G, way: Way, head: number, long: number, k: number, t: number, side: -1 | 0 | 1) {
  const N = 84, pts = Array.from({ length: N + 1 }, (_, i) => way(head - (long * i) / N)), R = (i: number) => 1.75 * k * (i < 9 ? 0.78 + 0.0244 * i : 1 - 0.88 * ((i - 9) / (N - 9)) ** 1.8), seen = (i: number) => !side || pts[i][2] * side >= 0;
  const dir = (i: number) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; }, each = (f: (i: number, x: number, y: number, r: number, u: number, v: number) => void, by = 1) => { for (let i = N; i >= 0; i -= by) if (seen(i)) { const [u, v] = dir(i); f(i, pts[i][0], pts[i][1], R(i), u, v); } };
  each((i, x, y, r, u, v) => { if (i < 4 || i > N - 8) return; const s = 1.25 * r; g.fillStyle = "#7a2f0c"; g.beginPath(); g.moveTo(x + u * 1.5 * r, y + v * 1.5 * r); g.quadraticCurveTo(x + v * (r + s * 0.5), y - u * (r + s * 0.5), x + v * (r + s) - u * 1.5 * r, y - u * (r + s) - v * 1.5 * r); g.lineTo(x - u * 0.8 * r, y - v * 0.8 * r); g.fill(); }, 6); each((_, x, y, r) => disc(g, x, y, r + 0.42 * k + 0.1, "#0a3d33"));
  each((i, x, y, r, u, v) => { if (i < 4 || i > N - 8) return; const s = 0.9 * r; g.fillStyle = "#ffb52e"; g.beginPath(); g.moveTo(x + u * 1.1 * r, y + v * 1.1 * r); g.quadraticCurveTo(x + v * (r + s * 0.5), y - u * (r + s * 0.5), x + v * (r + s) - u * 1.2 * r, y - u * (r + s) - v * 1.2 * r); g.lineTo(x - u * 0.5 * r, y - v * 0.5 * r); g.fill(); }, 6);
  each((_, x, y, r) => disc(g, x, y, r, "#1fb585")); each((i, x, y, r, u, v) => disc(g, x - v * 0.55 * r, y + u * 0.55 * r, r * 0.42, i % 4 ? "#fff0b8" : "#e2b25a")); each((i, x, y, r, u, v) => { if (i % 4 === 2) { g.strokeStyle = "#0d7a5e"; g.lineWidth = 0.3 * k; g.beginPath(); g.arc(x + v * 0.35 * r, y - u * 0.35 * r, r * 0.5, Math.atan2(v, u) - 1.2, Math.atan2(v, u) + 1.2); g.stroke(); } }); each((_, x, y, r, u, v) => disc(g, x + v * 0.62 * r, y - u * 0.62 * r, r * 0.14, "#a8f5cf"));
  if (seen(N)) { const [u, v] = dir(N); at(g, pts[N][0], pts[N][1], (Math.atan2(-v, -u) * 180) / Math.PI, k, k, () => inked(g, "M-0.8 0 C0.6 -1.8 2.6 -1.6 4 -2.2 C3.2 -0.8 3.4 0 4.6 0.8 C3 1 1.6 1.6 -0.8 0 Z", "#ffb52e", "#7a2f0c", 0.35)); }
  if (!seen(0)) return; const [u, v] = dir(0), face = (Math.atan2(v, u) * 180) / Math.PI;
  at(g, pts[0][0], pts[0][1], face, 1.12 * k, 1.12 * k * (Math.abs(face) > 90 ? -1 : 1), () => {
    g.lineCap = "round"; for (const [w, c] of [[1, "#7a2f0c"], [0.5, "#ffd45e"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const s of [0, 1]) { g.moveTo(3.4, 0.4 + 0.5 * s); g.bezierCurveTo(3.6, 2.6 + 0.5 * Math.sin(TAU * 2 * t), 1, 2.6 + s, -0.6, 3.6 + s + 0.6 * Math.sin(TAU * 2 * t + s)); } g.stroke(); }
    inked(g, "M-0.6 -1.6 L-4.6 -3.2 L-3 -1.2 L-5.2 -0.2 L-3 0.8 L-4.2 2.6 L-0.6 1.7 Z", "#ffb52e", "#7a2f0c", 0.4); for (const [w, c] of [[1.5, "#0a3d33"], [0.8, "#fff0b8"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-0.2, -1.8); g.quadraticCurveTo(-1.6, -3.4, -4, -3.8); g.moveTo(-1.7, -3); g.lineTo(-1.5, -4.2); g.stroke(); }
    inked(g, "M-1.9 -1.7 C0 -2.8 1.6 -2 2.5 -1.2 C4 -1.4 5.1 -0.7 5 0.3 C4.9 1.2 3.8 1.5 2.7 1.4 C1.4 2.4 -0.5 2.3 -1.9 1.6 Z", "#27c08a", "#0a3d33", 0.5); g.fillStyle = "#a8f5cf"; g.fill(new Path2D("M-1.4 -1.4 C0 -2.3 1.4 -1.7 2.2 -1 L0.4 -0.9 Z")); disc(g, 1, -0.5, 0.78, "#0a3d33"); disc(g, 1.1, -0.5, 0.55, "#fff6c8"); disc(g, 1.3, -0.5, 0.26, "#c8102e"); disc(g, 4.3, -0.3, 0.24, "#0a3d33"); g.strokeStyle = "#0a3d33"; g.lineWidth = 0.35; g.beginPath(); g.moveTo(4.8, 0.6); g.quadraticCurveTo(3, 0.6, 1.8, 1.1); g.stroke();
  });
}
/** Round the arrow's shaft: behind it, then in front. */
const coil: Way = (s) => { const a = TAU * s, u = 11.6 * Math.cos(a), v = 4.6 * Math.sin(a) + 1.3 * Math.sin(3 * a), q = Math.SQRT1_2; return [17.2 + q * (u + v), 17 + q * (v - u), Math.sin(a)]; };
const wind = (side: -1 | 1): Around => (g, shape, t) => { if (shape === "arrow") dragon(g, coil, t, 0.84, 0.82, t, side); else if (shape === "link") dragon(g, (s) => { const a = TAU * s; return [16.4 + 10.6 * Math.cos(a), 23.4 + 3 * Math.sin(a) + 0.9 * Math.sin(2 * a), Math.sin(a)]; }, t, 0.78, 0.7, t, side); };
const pearl: Spin = (g, x, y, r, t) => { // it chases its tail round a pearl that shines
  const k = r / 8.4, big = r > 6, s = 0.5 + 0.5 * Math.sin(TAU * 2 * t); lit(g, "#ffe9a0", (2 + 2.6 * s) * k, () => disc(g, x, y, 4.4 * k, ball(g, x - 1.2 * k, y - 1.4 * k, 6 * k, [0, "#ffffff"], [0.4, "#fff4d8"], [0.75, "#ffd3e0"], [1, "#b9b4ff"]))); ringOf(g, x, y, 4.4 * k, 0.4 * k, "#b98a3a"); disc(g, x - 1.5 * k, y - 1.6 * k, 0.9 * k, "#ffffff");
  dragon(g, (q) => { const a = TAU * q, R = (8.9 + 0.6 * Math.sin(3 * a + 1)) * k; return [x + R * Math.cos(a), y + R * Math.sin(a), 0]; }, t, big ? 0.86 : 0.82, (big ? 1.06 : 1.16) * k, t, 0); if (big) for (let i = 0; i < 3; i++) { const q = (t + i / 3) % 1, a = TAU * dice(i + 60); glint(g, x + 6.4 * Math.cos(a), y + 6.4 * Math.sin(a), 1.6 * Math.sin(Math.PI * q), 0, "#fff6c8"); }
};

export const FIGHT = {
  "final-punch": { kit: punchKit, loop: 2.4, body: inkBody, ink: "rgba(17,17,22,.85)", hole: "#ff4a24", spin: onePunch, behind: blow },
  "void-burst": { kit: voidKit, loop: 2.4, body: abyss, ink: "rgba(217,200,255,.55)", hole: "#c468ff", spin: hole, front: crash },
  "giant-hunter": { kit: hunterKit, loop: 2.4, body: iron, ink: "rgba(32,35,47,.85)", hole: "#b4482e", shadow: "rgba(30,20,20,.35)", spin: overWall, behind: tackle, front: collar },
  "shadow-king": { kit: kingKit, loop: 2.4, body: shade, ink: "rgba(141,147,255,.75)", hole: "#8d93ff", spin: rise, front: army },
  "shadow-ninja": { kit: ninjaKit, loop: 2.4, body: kunaiBody, ink: "rgba(12,16,34,.85)", hole: "#e2384f", shadow: "rgba(12,16,40,.35)", spin: shuriken, behind: clones, front: scarf },
  "jade-dragon": { kit: dragonKit, loop: 2.4, body: scales, ink: "rgba(10,61,51,.8)", hole: "#ffe9a0", shadow: "rgba(6,50,40,.3)", spin: pearl, behind: wind(-1), front: wind(1) },
} satisfies Record<string, Fine>;
