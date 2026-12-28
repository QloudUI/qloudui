/*
 * The painter's hand. A drawing from Claude is flat shapes with perfect edges; this works over its pixels so it looks painted: edges that
 * wander a little, strokes that follow the shapes, pigment that varies and gathers at the edges, a broken ink line, and lights that spill.
 * Plain arithmetic on the processor, a few seconds for 1920 x 1080: no graphics card, no network, no cost. The app allows no workers, so
 * it works a few rows at a time and gives the window its turn in between.
 */
type Plane = Float32Array;

/** Smooth noise from 0 to 1 that repeats every 256 steps. */
function cloth(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  const t = Float32Array.from({ length: 65536 }, () => { a = (a + 0x6d2b79f5) >>> 0; let v = Math.imul(a ^ (a >>> 15), 1 | a); v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v; return ((v ^ (v >>> 14)) >>> 0) / 4294967296; });
  return (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), r = (j & 255) << 8, s = ((j + 1) & 255) << 8, c = i & 255, d = (i + 1) & 255;
    return (t[r | c] * (1 - p) + t[r | d] * p) * (1 - q) + (t[s | c] * (1 - p) + t[s | d] * p) * q;
  };
}
/** A soft blur: two passes of a running average, across and down. */
function soften(from: Plane, w: number, h: number, r: number): Plane {
  let a = from;
  for (let pass = 0; pass < 2; pass++) {
    const b = new Float32Array(w * h), c = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { const o = y * w; let sum = a[o] * r; for (let i = 0; i < r; i++) sum += a[o + Math.min(i, w - 1)]; for (let x = 0; x < w; x++) { sum += a[o + Math.min(x + r, w - 1)]; b[o + x] = sum / n; sum -= a[o + Math.max(x - r, 0)]; } }
    const sum = new Float32Array(w); // row by row, so the memory is read in order
    for (let i = -r; i < r; i++) { const o = Math.min(Math.max(i, 0), h - 1) * w; for (let x = 0; x < w; x++) sum[x] += b[o + x]; }
    for (let y = 0; y < h; y++) { const add = Math.min(y + r, h - 1) * w, off = Math.max(y - r, 0) * w, o = y * w; for (let x = 0; x < w; x++) { sum[x] += b[add + x]; c[o + x] = sum[x] / n; sum[x] -= b[off + x]; } }
    a = c;
  }
  return a;
}
const grey = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b;
const step = (a: number, b: number, v: number) => { const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return t * t * (3 - 2 * t); };

/** Paints over RGBA pixels in place. */
export async function brush(px: Uint8ClampedArray, w: number, h: number) {
  let since = performance.now();
  const turn = new MessageChannel(); // not a timer: those slow down to one a second when the window is hidden
  const rest = async () => { if (performance.now() - since > 12) { await new Promise<void>((ok) => { turn.port1.onmessage = () => ok(); turn.port2.postMessage(0); }); since = performance.now(); } };
  const rows = async (n: number, row: (y: number) => void) => { for (let y = 0; y < n; y++) { row(y); await rest(); } };
  const k = w / 1920, size = w * h, wander = cloth(3), pigment = cloth(11), hairs = cloth(23), wash = cloth(31);
  // 1. the flow: the way the edges run near each place, on a quarter of the size, and a slow swirl where nothing is near
  const q = 4, W = Math.max(2, Math.ceil(w / q)), H = Math.max(2, Math.ceil(h / q)), L = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (Math.min(y * q, h - 1) * w + Math.min(x * q, w - 1)) * 4; L[y * W + x] = grey(px[i], px[i + 1], px[i + 2]); }
  const smooth = soften(L, W, H, 1);
  let xx: Plane = new Float32Array(W * H), yy: Plane = new Float32Array(W * H), xy: Plane = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, gx = smooth[i + 1] - smooth[i - 1], gy = smooth[i + W] - smooth[i - W], m = 1 / (8 + Math.hypot(gx, gy)); xx[i] = gx * gx * m; yy[i] = gy * gy * m; xy[i] = gx * gy * m; }
  const busy = soften(xx.map((v, i) => v + yy[i]), W, H, 3);
  xx = soften(xx, W, H, 9); yy = soften(yy, W, H, 9); xy = soften(xy, W, H, 9);
  const fx = new Float32Array(W * H), fy = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, free = (wander(x / 90 + 9, y / 70) - 0.5) * 1.3 + 0.15, calm = 0.12; // the double angle, so a line and its opposite are the same way
    const two = Math.atan2(2 * xy[i] + Math.sin(2 * free + Math.PI) * calm, xx[i] - yy[i] + Math.cos(2 * free + Math.PI) * calm);
    fx[i] = Math.cos(two); fy[i] = Math.sin(two);
  }
  // 2. colour pulled along the flow, from edges that wander a little; bristles are noise pulled along the same way
  const R = new Float32Array(size), G = new Float32Array(size), B = new Float32Array(size), S = new Float32Array(size), reach = 7;
  const grain = 1 / (3.4 * k);
  await rows(h, (y) => { for (let x = 0; x < w; x++) {
    const X = Math.min(W - 1.001, x / q), Y = Math.min(H - 1.001, y / q), j = (Y | 0) * W + (X | 0), u = X - (X | 0), v = Y - (Y | 0), mix = (p: Plane) => (p[j] * (1 - u) + p[j + 1] * u) * (1 - v) + (p[j + W] * (1 - u) + p[j + W + 1] * u) * v;
    const c2 = mix(fx), s2 = mix(fy), long = Math.hypot(c2, s2) || 1, dy = Math.sqrt(Math.max(0, (1 + c2 / long) / 2)), dx = -Math.sqrt(Math.max(0, (1 - c2 / long) / 2)) * (s2 < 0 ? -1 : 1); // a quarter turn from half the angle: along the edge
    const fine = 1 - step(0.4, 7, mix(busy)), len = (0.45 + 1.5 * fine) * k, ux = dx * len, uy = dy * len;
    const ox = (wander(x / (26 * k), y / (26 * k)) - 0.5) * 5 * k * (0.25 + 0.75 * fine), oy = (wander(x / (26 * k) + 80, y / (26 * k) + 40) - 0.5) * 5 * k * (0.25 + 0.75 * fine);
    const bx = dx * 4.2 * k, by = dy * 4.2 * k;
    let r = 0, g = 0, b = 0, s = 0;
    for (let n = -reach; n <= reach; n++) {
      const sx = x + ox + ux * n, sy = y + oy + uy * n, cx = sx < 0 ? 0 : sx >= w ? w - 1 : sx | 0, cy = sy < 0 ? 0 : sy >= h ? h - 1 : sy | 0;
      if (n > -4 && n < 4) { const i = (cy * w + cx) * 4; r += px[i]; g += px[i + 1]; b += px[i + 2]; }
      s += hairs((x + bx * n) * grain, (y + by * n) * grain);
    }
    const i = y * w + x; R[i] = r / 7; G[i] = g / 7; B[i] = b / 7; S[i] = (s / (2 * reach + 1) - 0.5) * (0.3 + 0.7 * fine) * (0.3 + 0.7 * step(0.25, 3, mix(busy))); // a clear sky is painted with a wide soft brush
  } });
  // 3. what the eye reads as pigment, ink and light
  const lum = new Float32Array(size), glowR = new Float32Array(W * H), glowG = new Float32Array(W * H), glowB = new Float32Array(W * H);
  let all = 0;
  for (let i = 0; i < size; i++) all += lum[i] = grey(R[i], G[i], B[i]);
  const night = 1 - step(70, 150, all / size), spill = 0.3 + 0.6 * night; // lights spill at night; a day is bright already
  await rest(); const tip = soften(lum, w, h, Math.max(1, Math.round(k)));
  await rest(); const near = soften(lum, w, h, Math.max(2, Math.round(4 * k)));
  await rest(); const wide = soften(lum, w, h, Math.max(1, Math.round(26 * k)));
  await rest();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = Math.min(y * q, h - 1) * w + Math.min(x * q, w - 1), j = y * W + x, hot = step(150, 245, Math.max(R[i], G[i], B[i])) * step(8, 60, lum[i] - wide[i]); glowR[j] = R[i] * hot; glowG[j] = G[i] * hot; glowB[j] = B[i] * hot; }
  const gr = soften(glowR, W, H, 14), gg = soften(glowG, W, H, 14), gb = soften(glowB, W, H, 14);
  await rows(h, (y) => { for (let x = 0; x < w; x++) {
    const i = y * w + x, j = Math.min(H - 1, (y / q) | 0) * W + Math.min(W - 1, (x / q) | 0), l = lum[i], mid = step(4, 50, l) * (1 - 0.8 * step(95, 200, l));
    const a = (x * 0.8 + y * 0.6) / k, e = (y * 0.8 - x * 0.6) / k, sway = wash(a / 90, e / 90) * 1.6, patch = pigment(a / 210 + sway, e / 130 + sway * 0.7) * 0.65 + pigment(a / 80 + sway * 2 + 7, e / 52 + 3) * 0.35 - 0.5, temper = wash(a / 240 + 40, e / 200 + 9) - 0.5; // turned and bent, so its grid never shows
    const pool = Math.max(-1, Math.min(1, (tip[i] - wide[i]) / 70)), line = step(7, 30, near[i] - tip[i]) * (0.35 + 0.65 * wander(a / 22 + 50, e / 22)); // from softened pixels, or the drawing's own grain would be inked too
    const lift = 1 + mid * (S[i] * 1.2 + patch * 0.26) + pool * 0.12 - line * 0.36 + 0.06 * night, warm = temper * 20 * mid + pool * 6, tone = 2 * step(120, 230, l), o = i * 4; // tone: light is a touch warmer
    for (let c = 0; c < 3; c++) {
      const v = (c === 0 ? R[i] : c === 1 ? G[i] : B[i]) * lift + (c === 0 ? warm + tone : c === 2 ? -warm - tone : (warm + tone) * 0.15), glow = (c === 0 ? gr[j] : c === 1 ? gg[j] : gb[j]) * spill;
      px[o + c] = l + (v - l) * 1.1 + glow * (1 - Math.max(0, v) / 255);
    }
  } });
  turn.port1.close();
}

/** The same picture with the painter's hand on it, or as it came when this window can't work on its pixels. */
export async function painted(png: Blob): Promise<Blob> {
  try {
    const pic = await createImageBitmap(png), c = document.createElement("canvas"); c.width = pic.width; c.height = pic.height;
    const g = c.getContext("2d", { willReadFrequently: true })!; // kept off the graphics card
    g.drawImage(pic, 0, 0); pic.close();
    const all = g.getImageData(0, 0, c.width, c.height);
    await brush(all.data, c.width, c.height);
    g.putImageData(all, 0, 0);
    return (await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"))) ?? png;
  } catch { return png; }
}
