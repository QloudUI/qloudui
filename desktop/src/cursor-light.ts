/*
 * Fine cursor packs made of light: glass, the northern sky, a storm, a broken signal, an 80s sunset and a forest at night. How a fine pack
 * works is in cursor-stuff.ts. Every movement is a whole number of turns per loop, so no pack has a seam.
 */
import { dot, fill, four, lay, line, n2, poly, put, tap, TAU, TIP, turn, wave } from "./cursor-kit";
import type { G, Go, Kit, Part, Spin } from "./cursor-kit";
import { across, at, ball, clamp, dice, disc, down, dye, ease, glint, glove, glow, knuckles, lean, mould, noise, pane, pen, ramp, size, step, TURN, type Around, type Body, type Fine } from "./cursor-stuff";

const bead = (x: number, y: number, r: number) => fill(dot(x, y, Math.max(0.05, r)));
const still = (parts: Part[]) => () => parts;
/** A little shake around the point that clicks. */
const sway = (deg: number, grow = 1): Go => [0, 0, deg, TIP[0], TIP[1], grow];

/* ---------- 7. Liquid Glass: clear and thick, with the light going round its rim. Lenses slide over each other ---------- */
const glass: Body = (parts, t, red, n) => {
  const { a: full, d, h } = mould(parts, n, 2.4, 3.6, 0.95), a = TAU * t - 2.2, X = Math.cos(a), Y = Math.sin(a);
  return dye(n, (x, y, i, o, p) => {
    const [gx, gy] = lean(h, n, i), l = Math.hypot(gx, gy) || 1, rim = 1 - ease(0, 3, d[i]), face = (gx * X + gy * Y) / l, spec = rim * (Math.max(0, face) ** 5 + 0.55 * Math.max(0, -face) ** 9), edge = 1 - ease(0.1, 0.85, d[i]);
    const way = Math.atan2(gy, gx), band = rim * (1 - edge) * 0.9, sheen = Math.max(0, 1 - Math.abs((x + y) / 26 - 0.72)) ** 6 * 0.22;
    for (let c = 0; c < 3; c++) o[p + c] = (red ? [255, 96, 118][c] : [196, 218, 255][c]) * (1 - edge * 0.72) + spec * 255 + band * 105 * Math.cos(way * 2 + d[i] * 2.2 - c * 2.1 + TAU * t);
    o[p + 3] = 255 * full[i] * Math.min(1, (red ? 0.5 : 0.3) + 0.4 * rim + 0.5 * edge + spec + sheen);
  }, full);
};
/** A round lens, with its rainbow at the rim. */
function lens(g: G, x: number, y: number, r: number, t: number, tint = "190,212,248") {
  disc(g, x, y, r, ball(g, x, y, r, [0, `rgba(${tint},.3)`], [0.6, `rgba(${tint},.5)`], [0.88, "rgba(255,255,255,.8)"], [0.95, "rgba(70,90,160,.85)"], [1, "rgba(40,56,120,.9)"]));
  g.lineCap = "round"; const a = TAU * t - 2.2;
  for (const [off, w, c, far] of [[0, 0.13, "#ffffff", 0.84], [0.35, 0.07, "#7df3ff", 0.76], [-0.3, 0.07, "#ffb3f0", 0.76], [Math.PI, 0.08, "#fff3b8", 0.82]] as const) { g.beginPath(); g.arc(x, y, r * far, a + off - 0.5, a + off + 0.5); g.lineWidth = r * w; g.strokeStyle = c; g.stroke(); }
}
const glassKit: Kit = {
  arrow: (t) => put([fill("M7.6 5.8 L8.6 21 L13.2 16.9 L20.8 15.8 Z")], sway(2.4 * Math.sin(TAU * t), 1 + 0.025 * Math.sin(2 * TAU * t))),
  hand: (t) => ({ parts: put(glove(4, 3.6, 12.8, 4.8), [0, 0.5 * tap(t)]), ink: put(knuckles(4, 12.8, 0.7), [0, 0.5 * tap(t)]) }), finger: [13, 4],
  half: (t) => put([line("M10.6 10.4 L16 5.2 L21.4 10.4", 3)], [0, 0.9 * Math.sin(TAU * t)]), mid: still([line("M16 11.8 V20.2", 2.6)]),
  arm: (t) => put([line("M13 7.6 L16 4.8 L19 7.6", 2.5)], [0, 0.7 * Math.sin(TAU * t)]), hub: still([bead(16, 16, 3)]),
  text: still([line("M16 5.2 V26.8", 2.4)]), aim: [line(dot(16, 16, 9), 1.9), bead(16, 16, 0.9)], no: () => ({ parts: [line(dot(16, 16, 9.4), 2.9), line("M9.9 9.9 L22.1 22.1", 2.9)] }),
  pen: { parts: [fill("M5.6 26.4 L7.4 20.6 L11.4 24.6 Z"), line("M10.8 21.2 L22.8 9.2", 4.4)] }, up: [line("M9.4 12 L16 5.2 L22.6 12", 3), line("M16 7.4 V26.4", 3)],
  ask: (t) => put([line("M22 12.8 A3.2 3.2 0 1 1 26.2 15.9 Q25.2 16.5 25.2 18", 2.3), bead(25.2, 22.2, 1.3)], [0, 0.5 * Math.sin(TAU * t)]),
  place: [line("M25.2 28.4 L21.6 22.4 A4.2 4.2 0 1 1 28.8 22.4 Z", 1.4), fill("M25.2 28.4 L21.6 22.4 A4.2 4.2 0 1 1 28.8 22.4 Z")], hole: [bead(25.2, 20.4, 1.3)], who: [bead(25.2, 19.6, 2.5), fill("M21.2 28.4 A4 3.4 0 0 1 29.2 28.4 Z")],
};
const lenses: Spin = (g, x, y, r, t) => { for (let i = 0; i < 3; i++) { const a = TAU * (t + i / 3), far = r * (0.62 + 0.2 * Math.sin(TAU * t * 2 + i)); lens(g, x + far * Math.cos(a), y + far * Math.sin(a), r * (0.78 + 0.12 * Math.cos(a)), t + i / 3, ["96,170,255", "255,120,214", "110,245,200"][i]); } };
const slide: Around = (g, shape, t) => { if (shape === "text") lens(g, 16, 16 + 6.6 * Math.sin(TAU * t), 3.7, t); };

/* ---------- 8. Northern Lights: a window on a winter night. Curtains of light wave across it and spill out ---------- */
const SKY = ramp([0, "#050a24"], [0.55, "#0a2350"], [1, "#12406a"]);
/** How much of the curtains is at a place, and how high in them: three sheets of light, each with its own fold. */
function curtain(x: number, y: number, t: number, base: number): [number, number] {
  let all = 0, high = 0;
  for (let k = 0; k < 3; k++) {
    const foot = base - k * 4.4 + 2.3 * Math.sin(0.24 * x + k * 2 + TAU * t) + 1.2 * Math.sin(0.55 * x - k - TAU * t), up = foot - y; if (up < -0.6) continue;
    const rays = 0.45 + 0.55 * noise(x * 0.9 + k * 9 + 1.8 * Math.sin(TAU * t + k), 3 * t, 64, 3), v = (up < 0 ? 1 + up / 0.6 : Math.exp(-up / (4.6 + 1.5 * k))) * rays; all += v; high += v * clamp(up / 11);
  }
  return [Math.min(1.25, all), all ? high / all : 0];
}
const aurora = (o: Uint8ClampedArray, p: number, v: number, high: number) => { o[p] += v * (70 + 190 * high); o[p + 1] += v * (250 - 170 * high); o[p + 2] += v * (150 + 105 * high); };
const PEAKS = (x: number, at: number) => at - 2.6 * Math.abs(Math.sin(0.42 * x + 1)) - 1.3 * Math.abs(Math.sin(1.1 * x));
const night: Body = (parts, t, red, n) => glow(pane(parts, n, 0.9, (g) => across(g, 4, 3, 26, 28, ...(red ? ["#ffd0d8", "#ff6d8c"] : ["#eafff6", "#8df7d0", "#b9a4ff"])), 0.85, (x, y, _i, o, p) => {
  const s = step(y / 30); for (let c = 0; c < 3; c++) o[p + c] = red ? [70, 8, 34][c] : SKY[s + c]; o[p + 3] = 255;
  const [v, high] = curtain(x, y, t, 20); if (red) { o[p] += 230 * v; o[p + 1] += 60 * v * high; o[p + 2] += 90 * v; } else aurora(o, p, v, high);
  const q = dice(((x * 1.7) | 0) * 31 + ((y * 1.7) | 0) * 7); if (q > 0.93) { const k = (0.4 + 0.6 * Math.sin(TAU * (t + q * 40)) ** 2) * 190 * (1 - v * 0.6); for (let c = 0; c < 3; c++) o[p + c] += k; }
}), n, ["rgba(70,255,190,.55)", 2.6]);
/** The light that gets out: a curtain hanging off the shape. */
const spill = (g: G, t: number, x1: number, x2: number, base: number, strong: number) => g.drawImage(dye(72, (x, y, _i, o, p) => { const k = ease(x1, x1 + 5, x) * (1 - ease(x2 - 6, x2, x)) * ease(0, 6, y); if (!k) return; const [v, high] = curtain(x * 1.1, y, t, base + 2 * Math.sin(0.4 * x + TAU * t)); aurora(o, p, 1, high); o[p + 3] = 255 * Math.min(0.85, v * k * strong); }), 0, 0, 32, 32);
const peaks: Spin = (g, x, y, r, t) => { // a round window: stars, curtains, mountains with snow, and a falling star
  const R = r * 1.34, k = 16 / R; g.save(); g.shadowColor = "rgba(70,255,190,.6)"; g.shadowBlur = (2.4 * size(g)) / 32; disc(g, x, y, R, "#d9fff0"); g.restore();
  lay(g, dye(Math.min(160, size(g)), (px, py, _i, o, p) => {
    const X = (px - x) * k + 16, Y = (py - y) * k + 16; if (Math.hypot(X - 16, Y - 16) > 14.6) return;
    const s = step(Y / 32), top = PEAKS(X, 25), v0 = dice(((X * 1.3) | 0) * 31 + ((Y * 1.3) | 0) * 7); for (let c = 0; c < 3; c++) o[p + c] = SKY[s + c]; o[p + 3] = 255;
    if (Y > top) { const snow = Y < top + 1.5 + Math.sin(X * 2.4); o[p] = snow ? 206 : 14; o[p + 1] = snow ? 240 : 34; o[p + 2] = snow ? 244 : 60; return; }
    const [v, high] = curtain(X, Y, t, 21); aurora(o, p, v, high); if (v0 > 0.95) for (let c = 0; c < 3; c++) o[p + c] += 150;
  }));
  const s = ease(0.5, 0.78, t); if (s > 0 && s < 1) { const X = x + R * (0.7 - 1.3 * s), Y = y + R * (-0.75 + 0.6 * s); g.strokeStyle = across(g, X, Y, X + R * 0.5, Y - R * 0.24, "#ffffff", "rgba(255,255,255,0)"); g.lineWidth = r * 0.12; g.lineCap = "round"; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + R * 0.5, Y - R * 0.24); g.stroke(); }
};
const northKit: Kit = {
  arrow: still([fill("M6.4 4.4 C8.4 11.6 9 18.2 8.6 25.4 C10.8 21.4 13.2 19.2 16 18.4 C18.8 17.6 22 17.8 25.4 19 C20.6 13 14 8.2 6.4 4.4 Z")]),
  hand: () => ({ parts: glove(3.3, 4.2, 12, 5.2), ink: knuckles(3.3, 12, 0.6) }), finger: [13, 4],
  half: (t) => put([fill("M16 3.6 C17.4 7.6 19.8 10.2 23 12 C19.6 11.8 17.4 12.6 16 14.6 C14.6 12.6 12.4 11.8 9 12 C12.2 10.2 14.6 7.6 16 3.6 Z")], [0, 0.7 * Math.sin(TAU * t)]), mid: still([line("M16 13 V19", 1.2)]),
  arm: (t) => put([fill("M16 3.8 C16.8 6.8 18.2 8.6 20.4 10 C18 9.8 16.8 10.6 16 12.4 C15.2 10.6 14 9.8 11.6 10 C13.8 8.6 15.2 6.8 16 3.8 Z")], [0, 0.6 * Math.sin(TAU * t)]), hub: still([fill("M16 13 L19 16 L16 19 L13 16 Z")]),
  text: still([line("M16 8 V24", 1.8), fill("M10.8 4.8 C13.4 6.4 18.6 6.4 21.2 4.8 C19.6 7.4 17.4 8.4 16 10.6 C14.6 8.4 12.4 7.4 10.8 4.8 Z"), fill("M10.8 27.2 C13.4 25.6 18.6 25.6 21.2 27.2 C19.6 24.6 17.4 23.6 16 21.4 C14.6 23.6 12.4 24.6 10.8 27.2 Z")]),
  aim: [...four([fill("M16 4.6 C16.5 7.4 16.8 9.6 16 12.4 C15.2 9.6 15.5 7.4 16 4.6 Z")]), bead(16, 16, 0.8)], no: () => ({ parts: [line(dot(16, 16, 9.2), 2.3), line("M10 10.2 C14 13 18 19 22 21.8", 2.5)] }),
  pen: { parts: [fill("M5.2 26.8 C6.2 22.6 8 19.4 11 17.2 L24 5.8 C25.4 7 26.2 8.4 26.6 9.8 L14.8 21 C12.4 24 9.4 26 5.2 26.8 Z")] }, up: [fill("M16 3.6 C18 9.4 21.2 13.4 25.2 16 C21 15.8 18.6 17 17.6 19.6 L17 28 H15 L14.4 19.6 C13.4 17 11 15.8 6.8 16 C10.8 13.4 14 9.4 16 3.6 Z")],
  ask: still([line("M22 13.4 C21.6 9.2 28.6 9 28.4 13 C28.2 15.8 25 15.6 25.2 18.8", 1.8), fill("M25.2 20.6 L26.6 22.2 L25.2 23.8 L23.8 22.2 Z")]),
  place: [fill("M25.2 29.8 C24.4 26.2 20.4 24.4 20.6 20.6 C20.8 18 22.8 16.4 25.2 16.4 C27.6 16.4 29.6 18 29.8 20.6 C30 24.4 26 26.2 25.2 29.8 Z")], hole: [fill("M25.2 18.8 L27 20.8 L25.2 22.8 L23.4 20.8 Z")], who: [bead(25.2, 19.2, 2.3), fill("M20.8 29 C21.4 25 23.2 23.4 25.2 23.4 C27.2 23.4 29 25 29.6 29 C27 28 23.4 28 20.8 29 Z")],
};

/* ---------- 9. Thunder: storm cloud dark, with lightning that crawls over it and strikes ---------- */
/** Lightning from one place to another: it bends off its line, and some of it branches. New for every `seed`. */
function strike(g: G, x1: number, y1: number, x2: number, y2: number, seed: number, w: number, colour = "#8fd0ff", branch = 1) {
  const p: [number, number][] = [[x1, y1]], L = Math.hypot(x2 - x1, y2 - y1), N = Math.max(3, Math.round(L / 1.7)); if (L < 0.5) return;
  for (let i = 1; i < N; i++) { const k = i / N, off = (dice(seed * 17 + i * 5) - 0.5) * 0.36 * Math.min(L, 9) * Math.sin(Math.PI * k) ** 0.5; p.push([x1 + (x2 - x1) * k - ((y2 - y1) / L) * off, y1 + (y2 - y1) * k + ((x2 - x1) / L) * off]); }
  p.push([x2, y2]); const way = new Path2D(`M${p.map((c) => c.map(n2).join(" ")).join(" L")}`);
  g.save(); g.lineJoin = "miter"; g.lineCap = "round"; g.globalAlpha *= 0.4; g.strokeStyle = colour; g.lineWidth = w * 4.4; g.stroke(way); g.globalAlpha *= 2; g.lineWidth = w * 2.1; g.stroke(way); g.globalAlpha = 1; g.strokeStyle = "#ffffff"; g.lineWidth = w; g.stroke(way); g.restore();
  if (branch) for (let i = 1; i < N - 1; i++) if (dice(seed * 13 + i) > 0.66) { const a = Math.atan2(y2 - y1, x2 - x1) + (dice(seed + i * 3) > 0.5 ? 0.9 : -0.9), l = L * 0.3 * (0.5 + dice(seed + i)); strike(g, p[i][0], p[i][1], p[i][0] + l * Math.cos(a), p[i][1] + l * Math.sin(a), seed + i * 7, w * 0.6, colour, 0); }
}
/** A flash: full at once, then an afterglow. */
const flash = (t: number, when: number) => { const s = (((t - when) % 1) + 1) % 1; return s < 0.03 ? 1 : s < 0.07 ? 0.25 : s < 0.1 ? 0.8 : Math.max(0, 0.5 - (s - 0.1) * 3.4); };
const storm: Body = (parts, t, red, n) => {
  const { h } = mould(parts, n, 0.5, 3, 0.3), f = Math.max(flash(t, 0.12), 0.8 * flash(t, 0.62));
  return glow(pane(parts, n, 0.5, (g) => across(g, 5, 3, 24, 28, ...(red ? ["#ffc2b0", "#ff4a5e"] : ["#f2fbff", "#7cc4ff", "#8a6bff"])), 0.8, (x, y, i, o, p) => {
    const cloud = 0.6 * noise(x * 0.24 + 4 * t, y * 0.34, 4, 64) + 0.4 * noise(x * 0.5 + 8 * t, y * 0.7, 8, 64), [lx, ly] = lean(h, n, i), k = clamp(1.5 * (cloud - 0.42) - 0.55 * (0.5 * lx + 0.8 * ly) + f * (0.25 + 0.8 * cloud));
    o[p] = (red ? 70 : 20) + k * (red ? 190 : 128); o[p + 1] = 10 + k * (red ? 60 : 130); o[p + 2] = (red ? 24 : 52) + k * (red ? 70 : 200); o[p + 3] = 255;
  }), n, [red ? "rgba(255,60,80,.6)" : `rgba(110,150,255,${n2(0.45 + 0.5 * f)})`, 1.6 + 2.4 * f]);
};
const SPIKE = [fill("M16 4.4 L17.2 8.6 L16.4 8.8 L16.8 12.6 L15 9.2 L15.8 9 Z"), fill("M16 27.6 L14.8 23.4 L15.6 23.2 L15.2 19.4 L17 22.8 L16.2 23 Z")];
const thunderKit: Kit = {
  arrow: still([fill("M6.4 4.4 L8 19.6 L12 16.6 L15 21.4 L13 22.2 L21.4 29.4 L18 21.6 L20.2 20.6 L16.2 14.8 L21.6 13.6 Z")]), small: still([fill("M6.4 4.4 L8 19.6 L12 16.6 L15.4 24.6 L18.8 23 L16 14.8 L21.6 13.6 Z")]),
  hand: () => ({ parts: [fill("M11 7.4 L13.6 4.2 L15 8 L14.8 13 L17.6 11.8 L18.6 14.2 L20.6 12.8 L22 15.4 L24 14.4 L25.8 17.6 L24.6 23.4 L21.4 28.2 H14 L11.4 24 L6.2 18.4 L8.4 15.8 L11.2 18 Z")], ink: [line("M14.9 14 L15.5 17.8 M18.7 15 L19 18.4 M22.2 16 L22 19", 0.7)] }), finger: [13, 4],
  half: (t) => put([fill("M16 3.6 L21.8 11.4 L17.8 10.6 L18.8 14.4 L15.2 16.6 L14.6 10.8 L10.2 11.4 Z")], [0, t % 0.5 < 0.08 ? -0.9 : 0]), arm: (t) => put([fill("M16 3.8 L19.6 8.8 L17.2 8.4 L17.6 13 L14.8 14 L14.9 8.4 L12.4 8.8 Z")], [0, t % 0.5 < 0.08 ? -0.8 : 0]), hub: still([fill(poly(6, 16, 16, 2.8))]),
  text: still([fill("M10.6 4.6 L15.4 5.8 L21.4 4.6 L17.4 8.4 L18 14.6 L16.6 15 L18 23.6 L21.4 27.4 L16 26.2 L10.6 27.4 L14.6 23.6 L14 17 L15.4 16.6 L14.4 8.4 Z")]), aim: [...SPIKE, ...turn(SPIKE, 90), bead(16, 16, 0.8)],
  no: () => ({ parts: [line(poly(7, 16, 16, 9.8, 12), 2.2), fill("M9.6 8.8 L17.6 14.6 L16.4 16 L23.4 23 L14.2 17.2 L15.4 15.8 Z")] }),
  pen: { parts: [fill("M4.8 27.2 L8.2 17.8 L11.8 18.6 L22 5.4 L27 9.6 L17.4 19.2 L19.6 20 Z")] }, up: [fill("M16 3.4 L24.4 14.6 L19 13.6 L21 19.6 L18.2 20 L19.4 28.6 L13.2 18.8 L15.4 18.4 L13.8 13.4 L7.6 14.6 Z")],
  ask: still([fill("M21.4 13.8 L22.2 10.2 L25.8 8.8 L29 11 L28.6 14.8 L26.2 16.4 L26.8 19.4 H24.2 L23.8 15.2 L26.2 13.4 L25.4 11.6 L23.8 13.6 Z"), fill("M25.6 20.8 L27 23 L25 24.4 L23.8 22.4 Z")]),
  place: [fill("M25.2 30.2 L20.4 21.6 L22.2 17.6 L25.4 16.4 L28.4 17.6 L30 21.4 Z")], hole: [fill("M25.8 18.4 L23.6 21.8 H25.2 L24.6 24.4 L27 20.8 H25.4 Z")], who: [fill(poly(6, 25.2, 19.2, 2.9)), fill("M20.4 29.2 L21.8 25 L25.2 23.6 L28.6 25 L30 29.2 Z")],
};
/** The moment a bolt is drawn anew: ten times a loop. */
const jolt = (t: number) => Math.floor(t * 10 + 1e-6);
const bolts: Around = (g, shape, t) => {
  const k = jolt(t), show = (x1: number, y1: number, x2: number, y2: number, i: number, w = 0.34) => { if (dice(k * 3 + i * 11) > 0.34) strike(g, x1, y1, x2, y2, k * 5 + i * 31, w); };
  if (shape === "arrow" || shape === "working" || shape === "help") {
    const s = shape === "arrow" ? 1 : 0.74; show(7.4, 8, 6.4 + 15 * s, 4.4 + 9.4 * s, 1); show(7.4, 9, 6.4 + 2 * s, 4.4 + 15 * s, 2);
    if (shape === "arrow") { show(16.4, 15, 21, 28, 3); if (flash(t, 0.12) > 0.2) strike(g, 21, 28.6, 29, 18, k, 0.5, "#ffe27a"); }
  } else if (shape === "link") { show(13, 5, 10, 18, 1); show(15, 14, 25, 18, 2); if (flash(t, 0.62) > 0.2) strike(g, 13, 5, 25, 9, k, 0.5, "#ffe27a"); }
  else if (shape === "text") { show(16, 7, 16, 25, 1, 0.42); show(12, 6, 20, 6, 2, 0.24); }
  else if (TURN[shape] !== undefined || shape === "move") for (const d of shape === "move" ? [0, 90] : [TURN[shape]!]) at(g, 16, 16, d, 1, 1, () => show(0, -9, 0, 9, 1 + d, 0.4));
};
const plasma: Spin = (g, x, y, r, t) => { // a plasma ball: a glass globe with lightning feeling its way along the inside
  const R = r * 1.32, k = jolt(t), N = r > 6 ? 5 : 3; g.save(); g.shadowColor = "#7a6bff"; g.shadowBlur = (3 * size(g)) / 32;
  disc(g, x, y, R, ball(g, x, y, R, [0, "#b68cff"], [0.22, "#5a2bb8"], [0.7, "#1a0d4a"], [0.93, "#100a34"], [1, "#b9d8ff"])); g.restore();
  g.save(); g.beginPath(); g.arc(x, y, R * 0.97, 0, TAU); g.clip();
  for (let i = 0; i < N; i++) { const a = TAU * (t + i / N) + 0.5 * Math.sin(TAU * t * 2 + i * 2), X = x + R * 0.95 * Math.cos(a), Y = y + R * 0.95 * Math.sin(a); strike(g, x, y, X, Y, k * 7 + i * 23, r * 0.05, i % 2 ? "#ff8df0" : "#7fc8ff", +(r > 6)); disc(g, X, Y, r * 0.2, "rgba(255,190,250,.75)"); }
  g.restore(); disc(g, x, y, r * (0.24 + 0.04 * dice(k + 3)), "#ffffff"); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineCap = "round"; g.lineWidth = r * 0.1; g.beginPath(); g.arc(x, y, R * 0.8, -2.6, -1.9); g.stroke();
};

/* ---------- 10. Glitch: a signal that keeps breaking. Code runs down it, and its colours slip apart ---------- */
const CELL = 1.7;
const code: Body = (parts, t, red, n) => pane(parts, n, 0, red ? "#ff3355" : "#f4fff8", 0.7, (x, y, _i, o, p) => {
  const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), fall = (((2 * t + dice(cx * 7) - cy / 20) % 1) + 1) % 1, head = fall > 0.93 ? 1 : 0, v = 0.22 + 0.78 * fall ** 2, u = ((x / CELL - cx) * 4) | 0, w = ((y / CELL - cy) * 4) | 0;
  const on = u < 3 && w < 3 && dice(cx * 91 + cy * 37 + u * 5 + w * 13 + (dice(cx + cy * 9) > 0.7 ? Math.floor(t * 6 + 1e-6) * 101 : 0)) > 0.42 ? 1 : 0, scan = (y * 1.5) % 1 < 0.25 ? 0.7 : 1;
  o[p] = (8 + on * (red ? 255 : 60) * v + on * head * 200) * scan; o[p + 1] = (10 + on * (red ? 60 : 255) * v + on * head * 255) * scan; o[p + 2] = (16 + on * (red ? 90 : 140) * v + on * head * 220) * scan; o[p + 3] = 255;
});
/** How hard it's breaking, 0 to 1: two bursts a loop, in steps. */
const burst = (t: number) => [0.1, 0.1, 0.1, 1, 0.5, 0.1, 0.1, 0.1, 0.1, 0.7, 1, 0.1][Math.floor(t * 12 + 1e-6) % 12];
/** Takes the finished picture apart: its red and blue slip to the sides, and slices of it jump. The click point stays. */
const broken: Around = (g, shape, t) => {
  const b = ["precision", "pen", "up", "pin", "person"].includes(shape) ? 0.1 : burst(t), k = Math.floor(t * 12 + 1e-6), n = size(g), was = pen(n); was.drawImage(g.canvas, 0, 0, 32, 32); g.setTransform(n / 32, 0, 0, n / 32, 0, 0); /* it redraws all of it, so in place */
  const one = (colour: string) => { const c = pen(n); c.drawImage(was.canvas, 0, 0, 32, 32); c.globalCompositeOperation = "source-in"; c.fillStyle = colour; c.fillRect(0, 0, 32, 32); return c.canvas; }, red = one("#ff1f6b"), blue = one("#12f0ff"), off = 0.75 + 1.3 * b;
  g.clearRect(0, 0, 32, 32); g.save(); g.globalAlpha = 0.95;
  for (let y = 0; y < 32; ) {
    const h = 1.4 + 4 * dice(k * 7 + Math.floor(y * 3)), jump = b > 0.4 && y > 8 && dice(k * 11 + Math.floor(y * 5)) > 0.5 ? (dice(k + Math.floor(y * 9)) - 0.5) * 7 * b : 0, sy = (y / 32) * n, sh = Math.min(n - sy, (h / 32) * n);
    for (const [pic, dx] of [[red, -off], [blue, off], [was.canvas, 0]] as const) g.drawImage(pic, 0, sy, n, sh, dx + jump, y, 32, (sh / n) * 32);
    y += h;
  }
  g.restore();
  if (b > 0.4) for (let i = 0; i < 5; i++) { g.fillStyle = ["#12f0ff", "#ff1f6b", "#e9ff3d"][i % 3]; g.fillRect(8 + 20 * dice(k * 5 + i), 6 + 22 * dice(k * 3 + i * 7), 1 + 4 * dice(k + i), 0.6); }
};
const glitchKit: Kit = {
  arrow: still([fill("M6.4 4.4 V22.8 H9 V20.4 H11.4 V24.8 H13.6 V27.2 H17 V22.6 H14.8 V18.4 H20.8 V15.8 H18.4 V13.4 H16 V11 H13.4 V8.8 H11 V6.6 H8.8 V4.4 Z")]), small: still([fill("M6.4 4.4 V22.8 H9 V20.4 H11.4 V18.4 H20.8 V15.8 H18.4 V13.4 H16 V11 H13.4 V8.8 H11 V6.6 H8.8 V4.4 Z")]),
  hand: () => ({ parts: [fill("M11 4.4 H15 V12 H18.6 V13.2 H22.2 V14.4 H25.6 V22.6 H23.6 V28 H13.6 V25.4 H11 V22.6 H8.8 V20 H6.6 V16 H9.4 V18 H11 Z")], ink: [line("M15 13 V17.6 M18.6 14.2 V17.8 M22.2 15.4 V18.4", 0.7)] }), finger: [13, 5],
  half: still([fill("M14.8 3.8 H17.2 V6.4 H19.6 V8.8 H22 V11.6 H17.6 V16 H14.4 V11.6 H10 V8.8 H12.4 V6.4 H14.8 Z")]), arm: still([fill("M15 3.8 H17 V6 H19.2 V8.6 H17.2 V13.4 H14.8 V8.6 H12.8 V6 H15 Z")]), hub: still([fill("M13.6 13.6 H18.4 V18.4 H13.6 Z")]),
  text: still([fill("M11 4.8 H21 V7.2 H17.3 V24.8 H21 V27.2 H11 V24.8 H14.7 V7.2 H11 Z")]), aim: [...four([fill("M15.3 4.6 H16.7 V12 H15.3 Z")]), fill("M15.2 15.2 H16.8 V16.8 H15.2 Z")],
  no: () => ({ parts: [fill("M11.4 5.6 H20.6 V8.4 H11.4 Z M11.4 23.6 H20.6 V26.4 H11.4 Z M5.6 11.4 H8.4 V20.6 H5.6 Z M23.6 11.4 H26.4 V20.6 H23.6 Z"), fill("M8 8 H11.6 V11.6 H8 Z M20.4 8 H24 V11.6 H20.4 Z M8 20.4 H11.6 V24 H8 Z M20.4 20.4 H24 V24 H20.4 Z"), fill("M11.4 11.4 H14.8 V14.4 H17.6 V17.4 H20.8 V20.6 H17.4 V17.6 H14.4 V14.6 H11.4 Z")] }),
  pen: { parts: [fill("M4.8 27.2 V22.4 H7 V20 H9.4 V17.6 H11.8 V15.2 H14.2 V12.8 H16.6 V10.4 H19 V8 H21.4 V5.6 H24.4 V7.8 H26.6 V10.8 H24.2 V13.2 H21.8 V15.6 H19.4 V18 H17 V20.4 H14.6 V22.8 H12.2 V25 H9.8 V27.2 Z")] }, up: [fill("M14.8 3.8 H17.2 V6.6 H19.8 V9.2 H22.4 V11.8 H25 V15.2 H18.2 V28 H13.8 V15.2 H7 V11.8 H9.6 V9.2 H12.2 V6.6 H14.8 Z")],
  ask: still([fill("M21.4 9.2 H28.8 V15.6 H26.4 V18.4 H23.8 V14 H26.2 V11.6 H23.8 V13 H21.4 Z"), fill("M23.8 20.4 H26.4 V23 H23.8 Z")]), place: [fill("M21.6 16.6 H28.8 V18.6 H30.4 V23.6 H28.4 V26.2 H26.4 V29.4 H24 V26.2 H22 V23.6 H20 V18.6 H21.6 Z")], hole: [fill("M24 19.6 H26.4 V22 H24 Z")], who: [fill("M23 16.8 H27.4 V21.6 H23 Z"), fill("M20.6 23.8 H29.8 V29 H20.6 Z")],
};
const matrix: Spin = (g, x, y, r, t) => { // a block of code that rewrites itself, its left half mirrored on its right, with a line reading down it
  const N = 7, R = r * 1.08, c = (2 * R) / N, k = Math.floor(t * 9 + 1e-6), read = Math.floor(t * 18 + 1e-6) % 9; g.fillStyle = "#0a0c12"; g.fillRect(x - R - 0.7, y - R - 0.7, 2 * R + 1.4, 2 * R + 1.4); g.strokeStyle = "#f4fff8"; g.lineWidth = 0.6; g.strokeRect(x - R - 0.7, y - R - 0.7, 2 * R + 1.4, 2 * R + 1.4);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const m = Math.min(i, N - 1 - i), age = (k - Math.floor(dice(m * 5 + j * 29) * 9) + 9) % 9, on = dice(m * 17 + j * 41 + (age < 4 ? 50 : 0)) > 0.48; if (!on && j !== read) continue;
    g.fillStyle = j === read ? "#e9ff3d" : age < 2 ? "#ffffff" : (m + j) % 5 ? "#2dff8f" : "#12f0ff"; g.globalAlpha = j === read && !on ? 0.35 : 1; g.fillRect(x - R + i * c + c * 0.08, y - R + j * c + c * 0.08, c * 0.84, c * 0.84);
  }
  g.globalAlpha = 1;
};

/* ---------- 11. Synthwave: the sun goes down over a grid that never ends ---------- */
const DUSK = ramp([0, "#1c0a52"], [0.4, "#7a1fa2"], [0.72, "#ff3d9a"], [1, "#ffb05c"]), SUN = ramp([0, "#fff07a"], [0.5, "#ff9a4d"], [1, "#ff2d87"]);
/** The view: sky, a striped sun and the moving grid, its horizon at `line`. */
function miami(x: number, y: number, t: number, o: Uint8ClampedArray, p: number, mid: number, far: number, R: number) {
  o[p + 3] = 255;
  if (y < far) {
    const s = step(y / far), off = Math.hypot(x - mid, y - far + R * 0.5) / R, low = (y - (far - 1.5 * R)) / (1.5 * R), bar = (low * 6 + 2 * t) % 1; for (let c = 0; c < 3; c++) o[p + c] = DUSK[s + c];
    if (off < 1 && !(low > 0.42 && bar < (low - 0.36) * 0.9)) { const q = step(low); for (let c = 0; c < 3; c++) o[p + c] = SUN[q + c]; } else if (off < 1.5) { const k = (1.5 - off) * 90; o[p] += k; o[p + 2] += k * 0.4; }
    return;
  }
  const deep = (y - far) / 32 + 0.012, z = 0.32 / deep, side = ((x - mid) / 32 / deep) * 0.62, e = 0.055 + 0.05 / (deep * 22), gz = Math.abs((z + 2 * t) % 1 - 0.5), gx = Math.abs((((side % 1) + 1) % 1) - 0.5), on = Math.max(ease(0.5 - e * 2.2, 0.5 - e * 0.6, gz), ease(0.5 - e * 2, 0.5 - e * 0.6, gx)) * ease(0, 0.06, deep);
  o[p] = 26 + 30 * on + 190 * (1 - ease(0, 0.1, deep)); o[p + 1] = 6 + 238 * on; o[p + 2] = 70 + 185 * on;
}
const retro: Body = (parts, t, red, n) => glow(pane(parts, n, 0.2, (g) => across(g, 5, 3, 25, 28, ...(red ? ["#ffd36b", "#ff2d5e"] : ["#ffffff", "#ff7ae0", "#35f0ff"])), 0.95, (x, y, _i, o, p) => { miami(x, y, t, o, p, parts.length === 1 ? 13 : 16, 16.4, 8); if (red) { o[p] = 120 + o[p] * 0.55; o[p + 1] *= 0.35; o[p + 2] *= 0.5; } }), n, ["rgba(255,60,180,.6)", 2]);
const synthKit: Kit = {
  arrow: still([fill("M6.4 4.4 L9.4 25 L14.4 18.8 L26 17.8 Z")]), small: still([fill("M6.4 4.4 L9 24 L13.8 18.2 L25 17.2 Z")]),
  hand: () => ({ parts: [fill("M11.6 4.6 H15.2 L15.6 12.6 H18.8 L19 13.8 H22 L22.2 15 H25.4 L26 20.6 L22.4 28 H13.4 L6.6 18.4 L9.2 15.4 L11.8 17.8 Z")], ink: [line("M15.6 13.4 L15.8 17.8 M19 14.6 L19.2 18.2 M22.2 15.8 L22.4 18.8", 0.7)] }), finger: [13, 5],
  half: (t) => put([fill("M16 3.6 L23.4 12.2 H18.2 L17.4 16 H14.6 L13.8 12.2 H8.6 Z")], [0, 0.8 * Math.sin(TAU * t)]), arm: (t) => put([fill("M16 3.6 L21 9.8 H17.4 L16.9 13.4 H15.1 L14.6 9.8 H11 Z")], [0, 0.7 * Math.sin(TAU * t)]), hub: still([fill("M16 12.8 L19.2 16 L16 19.2 L12.8 16 Z")]),
  text: still([fill("M10.2 4.6 H21.8 L19.8 7.4 H17.2 V24.6 H19.8 L21.8 27.4 H10.2 L12.2 24.6 H14.8 V7.4 H12.2 Z")]), aim: [...four([fill("M14.8 4.4 H17.2 L16.4 12.4 H15.6 Z")]), bead(16, 16, 0.8)], no: () => ({ parts: [line(dot(16, 16, 9.3), 2.8), fill("M8.6 11.2 L11.2 8.6 L23.4 20.8 L20.8 23.4 Z")] }),
  pen: { parts: [fill("M4.8 27.2 L8 17.4 L20.8 4.6 L27.4 11.2 L14.6 24 Z")] }, up: [fill("M16 3.6 L25.4 14.4 H19 L18 28 H14 L13 14.4 H6.6 Z")],
  ask: still([fill("M21 12.6 L22.2 9 H28.2 L29.4 11.4 L28 15 L26.4 16 V18.4 H23.6 V15 L26 12.6 L25.4 11.6 H24.4 L23.6 12.6 Z"), fill("M23.6 20.4 H26.4 V23.2 H23.6 Z")]), place: [fill("M25.2 30 L20 20.8 L22.2 16.6 H28.2 L30.4 20.8 Z")], hole: [fill("M25.2 19 L27 20.8 L25.2 23.4 L23.4 20.8 Z")], who: [bead(25.2, 19.4, 2.6), fill("M20.2 29 L22 24 H28.4 L30.2 29 Z")],
};
const sunset: Spin = (g, x, y, r, t) => { // the view on its own, round, with a neon edge
  const R = r * 1.34, k = 15 / R; g.save(); g.shadowColor = "#ff3db4"; g.shadowBlur = (2.6 * size(g)) / 32; disc(g, x, y, R, across(g, x - R, y - R, x + R, y + R, "#ffffff", "#ff7ae0", "#35f0ff")); g.restore();
  lay(g, dye(Math.min(160, size(g)), (px, py, _i, o, p) => { const X = (px - x) * k + 16, Y = (py - y) * k + 16; if (Math.hypot(X - 16, Y - 16) <= 13.9) miami(X, Y, t, o, p, 16, 19.5, 8.6 + 0.4 * Math.sin(TAU * t)); }));
};
const beam: Around = (g, shape, t) => { if (shape === "text") { const y = 16 + 8 * Math.sin(TAU * t); g.save(); g.shadowColor = "#35f0ff"; g.shadowBlur = (2 * size(g)) / 32; g.fillStyle = "#ffffff"; g.fillRect(12.4, y - 0.5, 7.2, 1); g.restore(); } else if (shape === "link") glint(g, 13, 5.4, 4.6 * tap(t), 45 * t, "#fff6c8"); };

/* ---------- 12. Firefly Forest: moss, leaves and a glowing mushroom. Fireflies go round it at their own pace ---------- */
const MOSS = ramp([0, "#12301a"], [0.4, "#2f6b2c"], [0.75, "#7fb53a"], [1, "#d9ef7a"]), EMBER = ramp([0, "#3d0b16"], [0.45, "#a3243a"], [0.8, "#ef6a5a"], [1, "#ffd0a0"]), FERN: [string, string] = ["#2f7a3a", "#7fcf6a"];
const moss: Body = (parts, t, red, n) => {
  const { h } = mould(parts, n, 1, 3.6, 0.3), tone = red ? EMBER : MOSS;
  return pane(parts, n, 1, red ? "#2a060d" : "#0b2313", 0.8, (x, y, i, o, p) => { const [lx, ly] = lean(h, n, i), tuft = noise(x * 1.7, y * 1.7, 64, 64) - 0.5 + 0.7 * (noise(x * 3.6, y * 3.6, 128, 128) - 0.5), s = step(0.56 - 1.1 * (0.5 * lx + 0.8 * ly) + 0.34 * tuft + 0.1 * Math.sin(TAU * t + x * 0.3)); for (let c = 0; c < 4; c++) o[p + c] = tone[s + c]; });
};
function leaf(g: G, x: number, y: number, deg: number, long: number, tone: [string, string] = ["#3f8f35", "#a9dc55"]) {
  at(g, x, y, deg, long / 10, long / 10, () => { const p = new Path2D("M0 0 C-3.6 -2.4 -3.8 -7 0 -10 C3.8 -7 3.6 -2.4 0 0 Z"); g.lineWidth = 14 / long; g.lineJoin = "round"; g.strokeStyle = "#0b2313"; g.stroke(p); g.fillStyle = down(g, -10, 0, tone[1], tone[0]); g.fill(p); g.strokeStyle = "rgba(11,35,19,.55)"; g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, -0.6); g.lineTo(0, -8); g.stroke(); });
}
/** A mushroom whose cap lights up and dims; `s` is its size. */
function shroom(g: G, x: number, y: number, s: number, lit: number, deg = 0) {
  at(g, x, y, deg, s, s, () => {
    const stem = new Path2D("M-1.2 0 C-0.8 -1.8 -0.9 -3 -0.9 -4 H0.9 C0.9 -3 0.8 -1.8 1.2 0 Z"), cap = new Path2D("M-4 -3.6 C-4 -7 -2 -8.8 0 -8.8 C2 -8.8 4 -7 4 -3.6 C2.4 -3 -2.4 -3 -4 -3.6 Z");
    g.lineJoin = "round"; g.strokeStyle = "#0b2313"; g.lineWidth = 1.4; g.stroke(stem); g.stroke(cap); g.fillStyle = "#f4eccb"; g.fill(stem);
    g.save(); g.shadowColor = `rgba(90,255,220,${n2(lit)})`; g.shadowBlur = (3.4 * lit * s * size(g)) / 32; g.fillStyle = down(g, -8.8, -3, "#8ffbe6", "#1c9fb4"); g.fill(cap); g.restore();
    g.globalAlpha = 0.55 + 0.45 * lit; for (const [a, b, r] of [[-1.7, -5.4, 0.8], [1.2, -6.8, 0.65], [2.1, -4.7, 0.6], [-0.4, -4.4, 0.42]]) disc(g, a, b, r, "#f2fffb"); g.globalAlpha = 1;
  });
}
const fly = (g: G, x: number, y: number, r: number, lit: number) => { if (lit > 0.02) { g.globalAlpha = lit; disc(g, x, y, r * 4, ball(g, x, y, r * 4, [0, "rgba(246,255,120,.85)"], [0.35, "rgba(214,255,70,.35)"], [1, "rgba(190,255,60,0)"])); disc(g, x, y, r, "#fffde0"); g.globalAlpha = 1; } };
/** Fireflies: each has its own loop of the air and its own blink. */
const swarm = (g: G, t: number, x: number, y: number, R: number, n: number, r = 0.55) => { for (let i = 0; i < n; i++) { const k = dice(i + 400), way = i % 2 ? 1 : -1; fly(g, x + R * (0.7 + 0.4 * k) * Math.cos(way * TAU * t + TAU * k), y + R * 0.8 * Math.sin(way * TAU * t * (i % 3 ? 1 : 2) + TAU * k * 3), r, 0.25 + 0.75 * wave(t * (1 + (i % 3)) + k)); } };
const forestKit: Kit = {
  arrow: still([fill("M6.8 4.8 C7.8 11 7.6 17 8.8 21.4 C9.6 23 10.8 22.4 11.8 20.8 C12.4 19.8 13.2 19.6 13.8 20.8 C14.8 23 15 26 17.2 28 C18.6 29 20.4 28 19.8 26.2 C18.8 23.6 16.8 21.4 17.2 18.8 C17.6 17.6 20.4 17.8 21.6 16.8 C22.4 15.6 21.6 14.8 20 13.8 C15.6 11 11.2 7.8 6.8 4.8 Z")]), small: still([fill("M6.8 4.8 C7.8 11 7.6 17 8.8 21.4 C9.6 23 10.8 22.4 11.8 20.8 C13.4 18.4 18.6 18.6 21.6 16.8 C22.4 15.6 21.6 14.8 20 13.8 C15.6 11 11.2 7.8 6.8 4.8 Z")]),
  hand: () => ({ parts: [line("M13 6.2 C12.4 10 13.6 14 13 18", 3.1), line("M17 12.8 C16.4 14.6 17.4 16.4 17 18.4", 3), line("M20.6 13.8 C20.2 15.4 21 17 20.6 18.8", 2.9), line("M23.8 15.4 C23.4 16.8 24 18 23.8 19.6", 2.6), line("M7.6 16.2 C9.6 17.6 10 20 12.4 22", 3), fill("M11 17.2 H25 C25.4 21 23.6 24 22 25.4 C21.6 26.6 22.4 27.4 22.2 28.4 H13.4 C14 27 12.6 24.6 10.4 21 Z")], ink: [line("M15 14.4 V18 M18.8 15.2 V18.4 M22.2 16.6 V19", 0.6)] }), finger: [13, 5],
  half: (t) => put([line("M16 4.6 C15.4 8 16.8 12 16 16", 2.2)], [0, 0, 3 * Math.sin(TAU * t), 16, 16]), arm: still([line("M16 5.4 C15.6 8 16.4 11 16 14", 2)]), hub: still([bead(16, 16, 2.8)]),
  text: still([line("M16 6 C15 11 17 20 16 26", 2), line("M16 7.4 C14.8 5.4 13.2 5 11.4 5.4 M16 7.4 C17.2 5.4 18.8 5 20.6 5.4", 1.5), line("M16 24.8 C14.8 26.6 13.2 27 11.4 26.6 M16 24.8 C17.2 26.6 18.8 27 20.6 26.6", 1.5)]),
  aim: [...four([line("M16 5 C15.6 7.4 16.4 9.6 16 12", 1.3)]), bead(16, 16, 0.8)], no: () => ({ parts: [line("M16 6.6 C22 6.2 25.8 11 25.4 16.4 C25 22 20.8 25.6 15.6 25.4 C10 25 6.4 21 6.6 15.6 C6.8 10.6 10.6 7 16 6.6 Z", 2.5), line("M10 9.8 C13 14 19 17.6 22.4 22.2", 2.5)] }),
  pen: { parts: [fill("M5.2 26.8 C6.4 23 8 20.8 10.2 19.4 L13 22.2 C11.2 24.6 9 26 5.2 26.8 Z"), line("M12 20.4 C15 16.6 19.6 13.2 23.8 8", 2.6)] }, up: [line("M16 12 C15.2 17 17 22 16 27.4", 2.6)],
  ask: (t) => put([line("M22.2 13 C21.4 9 28.6 8.8 28.2 13 C28 15.4 25 15.6 25.4 18.6", 1.9)], [0, 0, 4 * Math.sin(TAU * t), 25, 19]), place: [fill("M25.2 29.8 C24.8 26 20.2 24.6 20.6 20.4 C21 17.6 23 16.6 25.2 16.6 C27.4 16.6 29.4 17.6 29.8 20.4 C30.2 24.6 25.6 26 25.2 29.8 Z")], who: [bead(25.2, 19.4, 2.5), fill("M20.6 29 C20.6 25.6 22.6 24 25.2 24 C27.8 24 29.8 25.6 29.8 29 Z")],
};
const forestLife: Around = (g, shape, t) => {
  const breeze = 5 * Math.sin(TAU * t), deg = TURN[shape];
  if (shape === "arrow") { leaf(g, 20.6, 15.8, 64 + breeze, 5.4); leaf(g, 19.4, 16.4, 108 - breeze, 4.4, FERN); shroom(g, 10.6, 21.8, 0.62, 0.4 + 0.6 * wave(t), -14); swarm(g, t, 19, 18, 9, 5); }
  else if (shape === "help") { leaf(g, 15.6, 13.4, 70 + breeze, 4); shroom(g, 25.4, 24.8, 0.5, 0.4 + 0.6 * wave(t)); }
  else if (shape === "working") leaf(g, 15.6, 13.4, 70 + breeze, 4);
  else if (shape === "link") { leaf(g, 22.4, 27, 60 + breeze, 5); leaf(g, 13.6, 27, -64 - breeze, 4.6, FERN); fly(g, 13 + 5.4 * Math.cos(TAU * t), 5 + 2.2 * Math.sin(TAU * t), 0.6, 0.5 + 0.5 * wave(2 * t)); swarm(g, t, 20, 16, 8, 3); }
  else if (shape === "text") { leaf(g, 16, 14.6, 62 + breeze, 4.4); leaf(g, 16, 19, -62 - breeze, 4.4, FERN); fly(g, 16 + 3.4 * Math.sin(TAU * t), 16 - 8 * Math.cos(TAU * t), 0.55, 0.9); }
  else if (deg !== undefined) for (const k of [0, 180]) at(g, 16, 16, deg + k + 3 * Math.sin(TAU * t), 1, 1, () => { leaf(g, 0, -5.4, 0, 8); leaf(g, 0, -3.6, 52 + breeze, 4.6, FERN); leaf(g, 0, -3.6, -52 - breeze, 4.6, FERN); });
  else if (shape === "move") { for (const k of [0, 90, 180, 270]) at(g, 16, 16, k, 1, 1, () => leaf(g, 0, -5.4, breeze * 0.8, 7.6)); fly(g, 16, 16, 1, 0.5 + 0.5 * wave(t)); }
  else if (shape === "up") { leaf(g, 16, 14.4, 0, 11.4); leaf(g, 16, 18, 58, 6, FERN); leaf(g, 16, 18, -58, 6, FERN); }
  else if (shape === "pen") { leaf(g, 23, 9, 45, 7); leaf(g, 19, 12.6, 4, 4.6, FERN); }
  else if (shape === "pin") shroom(g, 25.2, 24.6, 0.62, 0.7); else if (shape === "person") leaf(g, 25.6, 17, 30, 3.6);
};
const ringOfLight: Spin = (g, x, y, r, t) => { // a mushroom that breathes light, and fireflies circling it with their tails behind them
  if (r > 6) { leaf(g, x - 0.6, y + r * 0.9, -74, r * 0.8); leaf(g, x + 0.6, y + r * 0.9, 74, r * 0.8, FERN); }
  shroom(g, x, y + r * 0.92, r * 0.2, 0.35 + 0.65 * wave(2 * t));
  for (let k = 0; k < 3; k++) for (let i = 9; i >= 0; i--) { const a = TAU * (t + k / 3 - i * 0.016), X = x + r * 1.22 * Math.cos(a), Y = y + r * 0.8 * Math.sin(a) + r * 0.24 * Math.sin(2 * a); if (i) { g.globalAlpha = 0.5 * (1 - i / 10); disc(g, X, Y, r * 0.075 * (1 - i / 13), "#e6ff5c"); g.globalAlpha = 1; } else fly(g, X, Y, r * 0.1, 1); }
};

export const LIGHT = {
  "liquid-glass": { kit: glassKit, loop: 2.4, body: glass, ink: "rgba(54,76,130,.7)", hole: "rgba(40,60,110,.85)", shadow: "rgba(20,34,80,.42)", spin: lenses, front: slide },
  "northern-lights": { kit: northKit, loop: 2.4, body: night, ink: "rgba(214,255,240,.85)", hole: "#d9fff0", spin: peaks, behind: (g, shape, t) => { if (shape === "arrow") spill(g, t, 11, 32, 25, 0.8); else if (shape === "link") spill(g, t, 12, 32, 14, 0.62); } },
  thunder: { kit: thunderKit, loop: 1.8, body: storm, ink: "#bfe2ff", hole: "#ffe27a", spin: plasma, front: bolts },
  glitch: { kit: glitchKit, loop: 1.8, body: code, ink: "#f4fff8", hole: "#f4fff8", spin: matrix, front: broken },
  synthwave: { kit: synthKit, loop: 2.4, body: retro, ink: "#ffffff", hole: "#ffffff", spin: sunset, front: beam },
  "firefly-forest": { kit: forestKit, loop: 2.4, body: moss, ink: "#0b2313", hole: "#0b2313", shadow: "rgba(150,235,90,.6)", spin: ringOfLight, front: forestLife },
} satisfies Record<string, Fine>;
