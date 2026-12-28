/*
 * The detail in a wallpaper Qloudy draws. Claude places a <paint kind="skyline" .../> and the app draws its thousand windows, so a rich
 * picture costs a few words of Claude's answer. Every value is read as a number, a colour, a word off our own list or an outline of path letters and numbers, never as free text: what
 * comes out is our own shapes (drawn-svg.ts puts them in the drawing). Claude reads about it in "The paint box" in qloudy-prompt.ts.
 */
const W = 1920, H = 1080;
type Point = [x: number, y: number];
type Args = { n: (name: string, or: number, min: number, max: number) => number; c: (name: string, or: string) => string; t: (name: string) => string; p: (name: string, or: Point[]) => Point[]; id: string };
type Random = () => number;
const dice = (seed: number): Random => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const r1 = (v: number) => Math.round(v * 10) / 10;
const dot = (x: number, y: number, r: number) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`;
const rect = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}z`;
/** The box a thing is drawn in. */
const box = ({ n }: Args, y = 0, h = H - y, least = 1) => { const x = n("x", 0, -W, 2 * W), w = n("w", W, 1, 3 * W), top = n("y", y, -H, 2 * H); return { x, w, y: top, h: n("h", Math.max(least, h + y - top), 1, 3 * H) }; };
const fade = (id: string, stops: [at: number, color: string, opacity?: number][], down = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${down ? 0 : 1}" y2="${down ? 1 : 0}">${stops.map(([at, c, o]) => `<stop offset="${at}" stop-color="${c}"${o === undefined ? "" : ` stop-opacity="${o}"`}/>`).join("")}</linearGradient>`;

/** Ground drawn over a box that ends inside the picture fades out at that side, so it never stops at a straight wall. */
const melt = (b: { x: number; w: number }, id: string, ground: string) => (b.x <= 0 && b.x + b.w >= W ? ground
  : `<defs><linearGradient id="${id}s"><stop offset="0" stop-color="#fff" stop-opacity="${b.x > 0 ? 0 : 1}"/><stop offset=".25" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${b.x + b.w < W ? 0 : 1}"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="${b.x}" y="${-3 * H}" width="${b.w}" height="${9 * H}"><rect x="${b.x}" y="${-3 * H}" width="${b.w}" height="${9 * H}" fill="url(#${id}s)"/></mask></defs><g mask="url(#${id}m)">${ground}</g>`);
/** A smooth closed line through the points. */
const loop = (p: Point[]) => { const at = (i: number) => p[(i + p.length) % p.length]; return `M${r1(p[0][0])} ${r1(p[0][1])}${p.map((b, i) => { const a = at(i - 1), c = at(i + 1), e = at(i + 2); return `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`; }).join("")}z`; };
/** Marks strewn over the box in three depths: the far ones small and faint, the near ones big and clear. */
function strewn(a: Args, count: number, size: number, mark: (x: number, y: number, s: number, rnd: Random) => string, o: { stroke?: boolean; thin?: number } = {}) {
  const b = box(a), rnd = dice(a.n("seed", 7, 0, 1e6)), many = count * a.n("amount", 50, 1, 100) / 50 * Math.min(1, (b.w * b.h) / (W * H)), s = a.n("size", size, 0.2, 400), c = a.c("color", "#ffffff"), c2 = a.c("color2", c);
  return [[0.5, 0.45, 0.35], [0.8, 0.35, 0.6], [1.35, 0.2, 0.95]].map(([scale, share, opacity], depth) => {
    let d = "";
    for (let i = 0; i < Math.min(900, many * share); i++) d += mark(b.x + rnd() * b.w, b.y + rnd() ** (o.thin ?? 1) * b.h, s * scale * (0.6 + rnd() * 0.8), rnd);
    const paint = depth === 1 ? c2 : c;
    return `<path d="${d || "M0 0"}" ${o.stroke ? `fill="none" stroke="${paint}" stroke-width="${r1(1.1 * scale)}" stroke-linecap="round"` : `fill="${paint}"`} opacity="${opacity}"/>`;
  }).join("");
}
/** Points of a ridge, made by halving: the rougher, the more each half wanders. */
function ridge(rnd: Random, rough: number, steps: number) {
  let p = [rnd() * 0.5 + 0.25, rnd() * 0.5 + 0.25];
  for (let sway = 0.55; p.length < steps; sway *= 0.36 + rough * 0.26) p = p.flatMap((v, i) => (i + 1 < p.length ? [v, (v + p[i + 1]) / 2 + (rnd() - 0.5) * sway] : [v]));
  const lo = Math.min(...p), hi = Math.max(...p);
  return p.map((v) => (v - lo) / (hi - lo || 1));
}
/* Soft things (clouds, fog, beams, grain) are small pictures worked out here and stretched by the browser: the same with SVG filters took seconds a picture. */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
/** A PNG of w x h RGBA pixels, not compressed, as a data: address. */
function png(w: number, h: number, pixel: (x: number, y: number) => [r: number, g: number, b: number, a: number]): string {
  const raw = new Uint8Array(h * (w * 4 + 1)), chunks: Uint8Array[] = [];
  for (let y = 0, i = 0; y < h; y++) { i++; for (let x = 0; x < w; x++, i += 4) raw.set(pixel(x, y), i); } // a filter byte of 0, then the row
  const be = (v: number) => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255], chunk = (name: string, data: Uint8Array) => {
    const c = new Uint8Array(data.length + 12);
    c.set(be(data.length)); c.set([...name].map((x) => x.charCodeAt(0)), 4); c.set(data, 8);
    let crc = ~0; for (let i = 4; i < data.length + 8; i++) crc = CRC[(crc ^ c[i]) & 255] ^ (crc >>> 8);
    c.set(be(~crc >>> 0), data.length + 8); chunks.push(c);
  };
  const blocks = Math.ceil(raw.length / 65535), z = new Uint8Array(raw.length + blocks * 5 + 6);
  let at = 2, s1 = 1, s2 = 0; z.set([0x78, 1]);
  for (let i = 0; i < raw.length; i += 65535) { const part = raw.subarray(i, i + 65535), n = part.length; z.set([i + 65535 >= raw.length ? 1 : 0, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255], at); z.set(part, at + 5); at += n + 5; }
  for (const v of raw) { s1 = (s1 + v) % 65521; s2 = (s2 + s1) % 65521; }
  z.set(be(((s2 << 16) | s1) >>> 0), at);
  chunks.push(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  chunk("IHDR", Uint8Array.from([...be(w), ...be(h), 8, 6, 0, 0, 0])); chunk("IDAT", z); chunk("IEND", new Uint8Array());
  let text = "";
  for (const c of chunks) for (let i = 0; i < c.length; i += 8192) text += String.fromCharCode(...c.subarray(i, i + 8192));
  return `data:image/png;base64,${btoa(text)}`;
}
const rgb = (hex: string) => { const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Smooth noise from 0 to 1; wrap makes it repeat after that many steps. */
function noise(seed: number, wrap = 256) {
  const rnd = dice(seed), t = Float32Array.from({ length: 65536 }, rnd), v = (x: number, y: number) => t[((((y % wrap) + wrap) % wrap) * 256 + (((x % wrap) + wrap) % wrap)) & 65535];
  return (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w); return (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b; };
}
const layers = (f: ReturnType<typeof noise>, x: number, y: number, many: number) => { let sum = 0, part = 0.5, all = 0; for (let k = 0; k < many; k++) { sum += f(x, y) * part; all += part; part *= 0.52; x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; } return sum / all; };
const picture = (b: { x: number; y: number; w: number; h: number }, data: string) => `<image x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" preserveAspectRatio="none" href="${data}"/>`;
/** Clouds or fog: color where the light falls, color2 in the shade, fading out at the top and bottom of the box, and at a side that ends inside the picture. */
function drift(a: Args, o: { size: number; stretch: number; cover: number; soft: number; detail: number }) {
  const b = box(a), f = noise(a.n("seed", 7, 0, 1e6)), size = a.n("size", o.size, 20, 2000), cover = a.n("amount", o.cover, 1, 100) / 100, lit = rgb(a.c("color", "#ffffff")), shade = rgb(a.c("color2", a.c("color", "#ffffff"))), w = 400, h = Math.max(24, Math.min(400, Math.round((w * b.h) / b.w)));
  const thick = (x: number, y: number) => { const u = ((x / w) * b.w) / (size * o.stretch), v = ((y / h) * b.h) / size, bend = f(u * 0.7 + 40, v * 0.7 + 8) * 1.4; return layers(f, u + bend, v + bend * 0.6, o.detail); }, from = 0.57 - cover * 0.36;
  return picture(b, png(w, h, (x, y) => {
    const d = thick(x, y), light = ease(-0.07, 0.09, d - thick(x - 2, y - 4)), edge = ease(0, 0.3, y / h) * ease(0, 0.3, 1 - y / h) * (b.x > 0 ? ease(0, 0.25, x / w) : 1) * (b.x + b.w < W ? ease(0, 0.25, 1 - x / w) : 1);
    return [0, 1, 2].map((i) => Math.round(shade[i] + (lit[i] - shade[i]) * light)).concat(Math.round(255 * edge * ease(from, from + o.soft, d))) as [number, number, number, number];
  }));
}

/* Bodies. An outline is blown up into a rounded surface, lit, and covered in what it is made of, so nothing Claude draws has to be a flat shape. */
/** The outline a path draws, as closed rings of points; null for anything that isn't a path. */
function ringsOf(d: string): Point[][] | null {
  if (!/^\s*[Mm][\sMLHVCSQTAZmlhvcsqtaz\d.,e+-]{5,6000}$/.test(d)) return null;
  const rings: Point[][] = []; let ring: Point[] = [], x = 0, y = 0, sx = 0, sy = 0, hx = 0, hy = 0, last = "";
  const need: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  const curve = (p: number[]) => { const n = p.length === 6 ? 3 : 2, [ox, oy] = [x, y]; for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; ring.push(n === 3 ? [u * u * u * ox + 3 * u * u * t * p[0] + 3 * u * t * t * p[2] + t * t * t * p[4], u * u * u * oy + 3 * u * u * t * p[1] + 3 * u * t * t * p[3] + t * t * t * p[5]] : [u * u * ox + 2 * u * t * p[0] + t * t * p[2], u * u * oy + 2 * u * t * p[1] + t * t * p[3]]); } hx = p[p.length - 4]; hy = p[p.length - 3]; x = p[p.length - 2]; y = p[p.length - 1]; };
  for (const [, letter, rest] of d.matchAll(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi)) {
    let k = letter.toUpperCase(); const rel = letter !== k, num = "[+-]?(?:\\d*\\.\\d+|\\d+\\.?)(?:e[+-]?\\d+)?", v = (k === "A" ? [...rest.matchAll(new RegExp(`(${num})[\\s,]*(${num})[\\s,]*(${num})[\\s,]*([01])[\\s,]*([01])[\\s,]*(${num})[\\s,]*(${num})`, "gi"))].flatMap((m) => m.slice(1)) : rest.match(new RegExp(num, "gi")) ?? []).map(Number); // an arc's two flags may be written with nothing between them and the next number
    if (k === "Z") { if (ring.length > 2) rings.push(ring); ring = []; x = sx; y = sy; last = k; continue; }
    for (let i = 0; i + need[k] <= v.length; i += need[k === "L" && letter.toUpperCase() === "M" ? "L" : k]) {
      const q = v.slice(i, i + need[k]), at = (j: number) => q[j] + (rel ? (j % 2 ? y : x) : 0);
      if (k === "M") { if (ring.length > 2) rings.push(ring); x = sx = at(0); y = sy = at(1); ring = [[x, y]]; k = "L"; last = "M"; continue; }
      if (!ring.length) ring.push([x, y]);
      if (k === "L") { [x, y] = [at(0), at(1)]; ring.push([x, y]); }
      else if (k === "H") { x = at(0); ring.push([x, y]); }
      else if (k === "V") { y = q[0] + (rel ? y : 0); ring.push([x, y]); }
      else if (k === "C" || k === "Q") curve(q.map((_, j) => at(j)));
      else if (k === "S" || k === "T") { const same = k === "S" ? /[CS]/.test(last) : /[QT]/.test(last); curve([same ? 2 * x - hx : x, same ? 2 * y - hy : y, ...q.map((_, j) => at(j))]); }
      else { // an arc, by its centre
        const [ex, ey] = [q[5] + (rel ? x : 0), q[6] + (rel ? y : 0)], turn = (q[2] * Math.PI) / 180, co = Math.cos(turn), si = Math.sin(turn), mx = (co * (x - ex) + si * (y - ey)) / 2, my = (co * (y - ey) - si * (x - ex)) / 2;
        let rx = Math.abs(q[0]) || 1, ry = Math.abs(q[1]) || 1; const over = Math.sqrt((mx / rx) ** 2 + (my / ry) ** 2); if (over > 1) { rx *= over; ry *= over; }
        const m = (q[3] === q[4] ? -1 : 1) * Math.sqrt(Math.max(0, 1 / ((mx / rx) ** 2 + (my / ry) ** 2 || 1) - 1)), kx = (m * rx * my) / ry, ky = (-m * ry * mx) / rx, from = Math.atan2((my - ky) / ry, (mx - kx) / rx);
        let by = Math.atan2((-my - ky) / ry, (-mx - kx) / rx) - from; if (q[4] && by < 0) by += 2 * Math.PI; if (!q[4] && by > 0) by -= 2 * Math.PI;
        const cx = co * kx - si * ky + (x + ex) / 2, cy = si * kx + co * ky + (y + ey) / 2;
        for (let j = 1; j <= 16; j++) { const t = from + (by * j) / 16; ring.push([cx + co * rx * Math.cos(t) - si * ry * Math.sin(t), cy + si * rx * Math.cos(t) + co * ry * Math.sin(t)]); }
        x = ex; y = ey;
      }
      last = k;
    }
  }
  if (ring.length > 2) rings.push(ring);
  return rings.length && rings.every((r) => r.every((p) => Number.isFinite(p[0] + p[1]) && Math.abs(p[0]) < 3 * W && Math.abs(p[1]) < 3 * W)) ? rings : null;
}
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const hex = (c: number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
/** From the deepest shade to the highest light, as a painter mixes them: the shade is cool and never black, the turn between the two is the richest colour. */
function tones(lit: number[], shade: number[], rim: number[]) {
  const grey = (c: number[]) => (c[0] + c[1] + c[2]) / 3, rich = (c: number[], k: number) => c.map((v) => grey(c) + (v - grey(c)) * k), stops = [mix(shade, [16, 14, 38], 0.42), shade, rich(mix(lit, shade, 0.5), 1.3), lit, mix(lit, rim, 0.6)];
  return (t: number) => { const v = Math.min(3.999, Math.max(0, t * 4)), i = Math.floor(v); return mix(stops[i], stops[i + 1], v - i); };
}
type Surface = { light: (x: number, y: number) => number; out: (x: number, y: number) => Point; inside: (x: number, y: number) => boolean; image: string };
/** The outline blown up like a balloon (a sphere for a circle), with bumps on it, and lit: how light each spot is, which way it faces, and a picture of it. */
function surface(rings: Point[][], b: { x: number; y: number; w: number; h: number }, angle: number, deep: number, color: (t: number) => number[], bump?: (x: number, y: number) => number, shine = 0): Surface {
  const cell = Math.max(b.w, b.h) / Math.min(bump ? 140 : 110, Math.max(14, Math.max(b.w, b.h) / 4)), gw = Math.ceil(b.w / cell) + 6, gh = Math.ceil(b.h / cell) + 6, ox = b.x - 3 * cell, oy = b.y - 3 * cell, inn = new Uint8Array(gw * gh), u = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) { // even and odd crossings, row by row
    const y = oy + (j + 0.5) * cell, cross: number[] = [];
    for (const r of rings) for (let i = 0, k = r.length - 1; i < r.length; k = i++) if (r[i][1] > y !== r[k][1] > y) cross.push(r[i][0] + ((y - r[i][1]) / (r[k][1] - r[i][1])) * (r[k][0] - r[i][0]));
    cross.sort((p, q) => p - q);
    for (let k = 0; k + 1 < cross.length; k += 2) for (let i = Math.max(1, Math.ceil((cross[k] - ox) / cell - 0.5)); i < gw - 1 && ox + (i + 0.5) * cell < cross[k + 1]; i++) if (j && j < gh - 1) inn[j * gw + i] = 1;
  }
  for (let go = 0; go < 130; go++) for (let j = 1; j < gh - 1; j++) for (let i = 1, o = j * gw + 1; i < gw - 1; i++, o++) if (inn[o]) u[o] += 1.86 * ((u[o - 1] + u[o + 1] + u[o - gw] + u[o + gw] + 1) / 4 - u[o]);
  const high = new Float32Array(gw * gh); for (let o = 0; o < high.length; o++) if (inn[o]) high[o] = 2 * Math.sqrt(Math.max(0, u[o])) + (bump ? (bump(ox + ((o % gw) + 0.5) * cell, oy + (Math.floor(o / gw) + 0.5) * cell) / cell) * Math.min(1, u[o] / 3) : 0);
  const lx = Math.cos(angle) * 0.74, ly = Math.sin(angle) * 0.74, lz = 0.67, light = new Float32Array(gw * gh).fill(-1), nx = new Float32Array(gw * gh), ny = new Float32Array(gw * gh);
  for (let o = gw + 1; o < high.length - gw - 1; o++) if (inn[o]) {
    const dx = (high[o - 1] - high[o + 1]) / 2, dy = (high[o - gw] - high[o + gw]) / 2, l = Math.hypot(dx, dy, 1), lam = (dx * lx + dy * ly + lz) / l;
    nx[o] = dx / l; ny[o] = dy / l;
    const back = Math.max(0, -(dx * lx + dy * ly) / l - 0.55) * 0.5; // light thrown back from the ground onto the dark side
    light[o] = Math.max(0, 0.62 + (ease(-0.5, 1, lam) - 0.62) * (0.45 + deep * 0.9) + back + (shine > 0.5 ? 0.2 * Math.sin((dy / l) * 7 + (dx / l) * 2.5) : 0) + (shine ? shine * Math.max(0, 2 * lam * (1 / l) - lz) ** 14 : 0));
  }
  for (let go = 0; go < 3; go++) { const was = light.slice(); for (let o = gw + 1; o < light.length - gw - 1; o++) if (inn[o] && (!bump || u[o] < 2.5)) { let sum = 0, n = 0; for (const k of [o, o - 1, o + 1, o - gw, o + gw]) if (inn[k]) { sum += was[k]; n++; } light[o] = sum / n; } } // the steps of the grid along the outline, smoothed away
  for (let go = 0; go < 3; go++) { const was = light.slice(); for (let o = gw + 1; o < light.length - gw - 1; o++) if (was[o] < 0) { let sum = 0, n = 0; for (const k of [o - 1, o + 1, o - gw, o + gw]) if (was[k] >= 0) { sum += was[k]; n++; } if (n) light[o] = sum / n; } } // a little past the outline, so the cut shows no dark line
  const spot = (x: number, y: number) => Math.min(gh - 1, Math.max(0, Math.floor((y - oy) / cell))) * gw + Math.min(gw - 1, Math.max(0, Math.floor((x - ox) / cell)));
  return { light: (x, y) => Math.max(0, light[spot(x, y)]), out: (x, y) => [nx[spot(x, y)], ny[spot(x, y)]], inside: (x, y) => x > ox && y > oy && inn[spot(x, y)] === 1, image: picture({ x: r1(ox), y: r1(oy), w: r1(gw * cell), h: r1(gh * cell) }, png(gw, gh, (x, y) => { const l = light[y * gw + x], c = color(Math.max(0, l)); return [Math.min(255, Math.max(0, c[0])), Math.min(255, Math.max(0, c[1])), Math.min(255, Math.max(0, c[2])), l < 0 ? 0 : 255]; })) };
}
/** Many small marks, each in the tone its place has, laid row over row: what is drawn later lies on top. */
function marks(color: (t: number) => number[]) {
  const rows = new Map<number, Map<number, string>>();
  return { add: (row: number, tone: number, d: string) => { const r = rows.get(row) ?? new Map<number, string>(), k = Math.min(15, Math.max(0, Math.round(tone * 15))); r.set(k, (r.get(k) ?? "") + d); rows.set(row, r); },
    out: () => [...rows].sort((p, q) => p[0] - q[0]).map(([, r]) => [...r].map(([k, d]) => `<path d="${d}" fill="${hex(color(k / 15))}"/>`).join("")).join("") };
}
/** Leaves laid over round puffs, each lit by where it sits on its puff: dark ones inside, bright ones on the side of the light, loose ones at the edge. group says which depth a puff belongs to, at most about 14 of them. */
function foliage(puffs: { x: number; y: number; r: number; leaf: number; group: number }[], color: (t: number) => number[], angle: number, rnd: Random, most: number, cover = 8) {
  const m = marks(color), lx = Math.cos(angle) * 0.74, ly = Math.sin(angle) * 0.74, wanted = puffs.map((p) => cover * (p.r / p.leaf) ** 2), share = Math.min(1, most / wanted.reduce((v, n) => v + n, 0));
  puffs.forEach((p, i) => {
    m.add(p.group * 4, 0.3, dot(p.x, p.y, p.r * 0.62));
    const size = p.leaf * Math.min(1.9, 1 / Math.sqrt(share));
    for (let k = 0; k < wanted[i] * share; k++) {
      const t = rnd() * 6.283, q = Math.sqrt(rnd()) * (rnd() < 0.12 ? 1.18 : 1), ox = Math.cos(t) * q, oy = Math.sin(t) * q, tone = 0.1 + 0.8 * ease(-0.55, 0.95, ox * lx + oy * ly + Math.sqrt(Math.max(0, 1 - q * q)) * 0.6) + (rnd() - 0.5) * 0.3, way = t + (rnd() - 0.5) * 2.4, l = size * (0.75 + rnd() * 0.75), ux = Math.cos(way) * l, uy = Math.sin(way) * l;
      m.add(p.group * 4 + (tone < 0.36 ? 1 : tone < 0.66 ? 2 : 3), tone, `M${r1(p.x + ox * p.r)} ${r1(p.y + oy * p.r)}q${r1(ux * 0.4 - uy * 0.62)} ${r1(uy * 0.4 + ux * 0.62)} ${r1(ux)} ${r1(uy)}q${r1(-ux * 0.6 + uy * 0.62)} ${r1(-uy * 0.6 - ux * 0.62)} ${r1(-ux)} ${r1(-uy)}z`);
    }
  });
  return m.out();
}
/** A rounded thing of any outline, lit from one side, in its skin: fur, scales, feathers, cloth, stone, bark, metal, or smooth. */
function body(a: Args): string {
  const own = ringsOf(a.t("d")); if (a.t("d") && !own && !a.t("points")) return ""; // an outline that can't be read is left out, not swapped for a blob
  const pts = a.p("points", [[860, 640], [900, 500], [1020, 460], [1120, 540], [1100, 680], [960, 720]]), d = own ? a.t("d").trim() : loop(pts), rings = own ?? ringsOf(d)!, all = rings.flat();
  const xs = all.map((v) => v[0]), ys = all.map((v) => v[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(1, Math.max(...xs) - x), h = Math.max(1, Math.max(...ys) - y), b = { x, y, w, h }, thin = Math.min(w, h);
  const skin = a.t("skin"), angle = (a.n("angle", 235, 0, 360) * Math.PI) / 180, flow = (a.n("flow", 90, -360, 360) * Math.PI) / 180, rnd = dice(a.n("seed", 7, 0, 1e6)), f = noise(a.n("seed", 7, 0, 1e6)), mixed = tones(rgb(a.c("color", "#d9a07c")), rgb(a.c("color2", "#27415a")), rgb(a.c("rim", "#fff1d6"))), color = skin && skin !== "smooth" ? mixed : (v: number) => mixed(0.17 + v * 0.83); // skin, clay and petals let light through: their shade never goes deep
  const fx = Math.cos(flow), fy = Math.sin(flow), along = (px: number, py: number) => px * fx + py * fy, across = (px: number, py: number) => py * fx - px * fy, s = a.n("size", { fur: thin / 26, scales: thin / 11, feathers: thin / 7, cloth: thin / 5, stone: thin / 3, bark: thin / 9 }[skin] ?? thin / 12, 2, 300);
  const bump = skin === "cloth" ? (px: number, py: number) => { const v = across(px, py) / s + 1.6 * f(along(px, py) / s / 4, across(px, py) / s / 3); return s * 0.42 * (Math.abs(((v % 1) + 1) % 1 - 0.5) * 2) ** 1.6 * (0.4 + f(along(px, py) / s / 5 + 9, v / 3)); }
    : skin === "stone" ? (px: number, py: number) => s * 0.75 * (layers(f, px / s, py / s, 5) + 0.5 * Math.abs(layers(f, px / s + 30, py / s + 7, 4) - 0.5))
    : skin === "bark" ? (px: number, py: number) => s * 1.1 * Math.abs(layers(f, across(px, py) / s + f(px / s / 3, py / s / 3), along(px, py) / s / 6, 4) - 0.5) * 2 : undefined;
  const on = surface(rings, b, angle, a.n("amount", 50, 0, 100) / 100, color, bump, skin === "metal" ? 0.8 : skin === "" || skin === "smooth" ? 0.12 : 0), m = marks(color); let over = "", loose = "";
  if (skin === "fur") { // tufts that stand out past the outline, so the edge is hair and not a cut
    const step = Math.max(s * 0.62, Math.sqrt((w * h) / 5200)), many: [number, number][] = [];
    for (let py = y - step; py < y + h + step; py += step) for (let px = x - step; px < x + w + step; px += step) many.push([px + (rnd() - 0.5) * step * 1.3, py + (rnd() - 0.5) * step * 1.3]);
    for (const [px, py] of many) if (on.inside(px, py)) {
      const o = on.out(px, py), edge = Math.hypot(o[0], o[1]) ** 3, turn = (f(px / s / 9, py / s / 9) - 0.5) * 1.5 + (rnd() - 0.5) * 0.5, gx = fx * Math.cos(turn) - fy * Math.sin(turn) + o[0] * edge * 1.1, gy = fy * Math.cos(turn) + fx * Math.sin(turn) + o[1] * edge * 1.1, g = Math.hypot(gx, gy) || 1, l = s * (1.7 + rnd() * 1.5), ux = (gx / g) * l, uy = (gy / g) * l, k = s * 0.24 / l, bend = (rnd() - 0.5) * 0.5;
      m.add(-Math.round(along(px, py) / s / 1.5), on.light(px, py) + (rnd() - 0.5) * 0.24, `M${r1(px - uy * k)} ${r1(py + ux * k)}q${r1(ux * 0.55 - uy * bend)} ${r1(uy * 0.55 + ux * bend)} ${r1(ux + uy * k)} ${r1(uy - ux * k)}q${r1(-ux * 0.5 - uy * bend * 0.6 + uy * k)} ${r1(-uy * 0.5 + ux * bend * 0.6 - ux * k)} ${r1(-ux + uy * k)} ${r1(-uy - ux * k)}z`);
    }
    loose = m.out();
  } else if (skin === "scales" || skin === "feathers") { // rows laid like roof tiles, the first ones over the next
    const plume = skin === "feathers", len = s * (plume ? 2.3 : 1.25), row = plume ? s * 0.95 : s * 0.62, corner = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]], a0 = Math.min(...corner.map((p) => along(p[0], p[1]))) - len, a1 = Math.max(...corner.map((p) => along(p[0], p[1]))), c0 = Math.min(...corner.map((p) => across(p[0], p[1]))) - s, c1 = Math.max(...corner.map((p) => across(p[0], p[1]))) + s, gap = Math.max(1, Math.sqrt(((a1 - a0) * (c1 - c0)) / row / s / 2600));
    for (let i = 0, v = a0; v < a1; v += row * gap, i++) for (let q = c0 + (i % 2) * s * gap * 0.5; q < c1; q += s * gap) {
      const cx = v * fx - q * fy, cy = v * fy + q * fx, mid = [cx + fx * len * 0.5, cy + fy * len * 0.5]; if (!on.inside(mid[0], mid[1]) && !on.inside(cx, cy)) continue;
      const o = on.out(mid[0], mid[1]), tone = on.light(mid[0], mid[1]) + (rnd() - 0.5) * 0.13, wide = s * gap * (1.12 - 0.35 * Math.hypot(o[0], o[1]) ** 4) / 2, at = (l: number, k: number, z = 1) => `${r1(cx + fx * l * len * z - fy * k * wide * z)} ${r1(cy + fy * l * len * z + fx * k * wide * z)}`;
      const tile = (z: number) => plume ? `M${at(0, -0.7, z)}C${at(0.4, -1.15, z)} ${at(0.8, -0.8, z)} ${at(1, 0, z)}C${at(0.8, 0.8, z)} ${at(0.4, 1.15, z)} ${at(0, 0.7, z)}z` : `M${at(0, -1, z)}C${at(0.6, -1.05, z)} ${at(0.92, -0.55, z)} ${at(1, 0, z)}C${at(0.92, 0.55, z)} ${at(0.6, 1.05, z)} ${at(0, 1, z)}z`;
      m.add(-3 * i, tone + (plume ? 0.12 : 0.2), tile(1)); m.add(-3 * i + 1, tone - 0.02, tile(plume ? 0.95 : 0.9)); m.add(-3 * i + 2, tone - 0.13, tile(plume ? 0.6 : 0.58));
      if (plume) { over += `M${at(0.1, 0)}L${at(0.95, 0)}`; for (const j of [0.3, 0.45, 0.6, 0.75]) over += `M${at(j, 0)}L${at(j + 0.16, 0.72)}M${at(j, 0)}L${at(j + 0.16, -0.72)}`; }
    }
    over = m.out() + (over ? `<path d="${over}" fill="none" stroke="${hex(color(0.95))}" stroke-width="${r1(Math.max(0.8, s * 0.05))}" opacity=".35"/>` : "");
  } else { // the hand of the painter: fine strokes round the form, more of them where it is rough
    const grain = skin === "stone" ? 1.5 : skin === "metal" ? 0.35 : skin === "bark" || skin === "cloth" ? 0.8 : 0.45, step = Math.max(5, Math.sqrt((w * h) / 2600));
    for (let py = y; py < y + h; py += step) for (let px = x; px < x + w; px += step) { const qx = px + rnd() * step, qy = py + rnd() * step; if (!on.inside(qx, qy)) continue; const o = on.out(qx, qy), g = Math.hypot(o[0], o[1]), run = bump && skin !== "stone" ? [fx, fy] : g > 0.12 ? [-o[1] / g, o[0] / g] : [fx, fy], l = step * (skin === "stone" ? 0.5 + rnd() : 1.6 + rnd() * 2.4), t = step * (skin === "stone" ? 0.32 : 0.2), v = [run[0] * l, run[1] * l]; m.add(0, on.light(qx, qy) + (rnd() - 0.5) * 0.3 * grain, `M${r1(qx - v[0] / 2)} ${r1(qy - v[1] / 2)}q${r1(v[0] / 2 - run[1] * t)} ${r1(v[1] / 2 + run[0] * t)} ${r1(v[0])} ${r1(v[1])}q${r1(-v[0] / 2 + run[1] * t)} ${r1(-v[1] / 2 - run[0] * t)} ${r1(-v[0])} ${r1(-v[1])}z`); }
    over = `<g opacity=".6">${m.out()}</g>`;
  }
  const lx = Math.cos(angle), ly = Math.sin(angle), rim = Math.min(7, Math.max(1.2, thin * 0.02)), cut = `<clipPath id="${a.id}c"><path d="${d}"${own ? ' clip-rule="evenodd"' : ""}/></clipPath>`, under = a.n("shadow", 0, 0, 100);
  return `<defs>${cut}${under ? `<filter id="${a.id}b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${r1(Math.max(3, thin * 0.07))}"/></filter>` : ""}</defs>`
    + (under ? `<path d="${d}" transform="translate(${r1(-lx * thin * 0.09)} ${r1(Math.max(0, -ly) * thin * 0.09 + thin * 0.03)})" fill="${hex(color(0))}" opacity="${(under / 100).toFixed(2)}" filter="url(#${a.id}b)"/>` : "")
    + `<g clip-path="url(#${a.id}c)">${on.image}${over}${skin === "fur" ? "" : `<path d="M${r1(x - w)} ${r1(y - h)}h${r1(3 * w)}v${r1(3 * h)}h${r1(-3 * w)}z${d}" transform="translate(${r1(-lx * rim)} ${r1(-ly * rim)})" fill="${hex(color(1))}" fill-rule="evenodd" opacity=".7"/>`}</g>${loose}`;
}
/** A lock of hair, a tail, a mane, a flame: strands that run along a line from the root to the tip, each its own tone, with a band of shine. */
function hair(a: Args): string {
  const p = a.p("points", [[900, 300], [860, 450], [900, 620], [840, 780]]).slice(0, 12), size = a.n("size", 70, 4, 600), rnd = dice(a.n("seed", 7, 0, 1e6)), angle = (a.n("angle", 235, 0, 360) * Math.PI) / 180, color = tones(rgb(a.c("color", "#b8784a")), rgb(a.c("color2", "#3c2230")), rgb(a.c("rim", hex(mix(rgb(a.c("color", "#b8784a")), [255, 236, 226], 0.5))))), curl = a.n("amount", 30, 0, 100) / 100;
  const line: Point[] = []; for (let i = 0; i + 1 < p.length; i++) { const at = (k: number) => p[Math.min(p.length - 1, Math.max(0, k))]; for (let k = 0; k < 8; k++) { const t = k / 8, [q, r, s, u] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; line.push([0, 1].map((c) => 0.5 * (2 * r[c] + (s[c] - q[c]) * t + (2 * q[c] - 5 * r[c] + 4 * s[c] - u[c]) * t * t + (3 * r[c] - q[c] - 3 * s[c] + u[c]) * t * t * t)) as Point); } } line.push(p[p.length - 1]);
  const n = line.length - 1, side = line.map((_, i) => { const q = line[Math.max(0, i - 1)], r = line[Math.min(n, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] as Point; }), wide = (t: number) => (size / 2) * (0.3 + 0.7 * Math.sin(Math.min(1, t * 3.2) * 1.57)) * (1 - ease(0.42, 1.02, t) * 0.97);
  /** One strand from step i0 to i1, k of the width off the middle, at most t thick. */
  const strand = (k: number, i0: number, i1: number, t: number, wave: number, stray = 0) => { const one: Point[] = [], two: Point[] = []; for (let i = i0; i <= i1; i++) { const u = i / n, v = (i - i0) / Math.max(1, i1 - i0), off = wide(u) * k + Math.sin(u * 7 + wave) * size * 0.05 * curl + stray * u * u * size, half = (t / 2) * Math.sin(Math.PI * (0.06 + v * 0.94)) ** 0.7; one.push([line[i][0] + side[i][0] * (off + half), line[i][1] + side[i][1] * (off + half)]); two.unshift([line[i][0] + side[i][0] * (off - half), line[i][1] + side[i][1] * (off - half)]); } return `M${[...one, ...two].map((q) => `${r1(q[0])} ${r1(q[1])}`).join("L")}z`; };
  const m = marks(color), many = Math.round(Math.min(90, Math.max(9, size / 2.1))), t = Math.max(1.6, (size / many) * 2.6), edge = [[line[0][0] * 1.5 - line[1][0] * 0.5, line[0][1] * 1.5 - line[1][1] * 0.5], ...line.map((q, i) => [q[0] + side[i][0] * wide(i / n), q[1] + side[i][1] * wide(i / n)]), ...line.map((q, i) => [q[0] - side[i][0] * wide(i / n), q[1] - side[i][1] * wide(i / n)]).reverse()];
  const facing = (k: number, i: number) => { const s = side[i], across = (s[0] * Math.cos(angle) + s[1] * Math.sin(angle)) * k; return 0.4 + across * 0.36 - Math.abs(k) ** 3 * 0.16; };
  for (let i = 0; i < many; i++) { const k = (((i * 0.618) % 1) * 2 - 1) * 0.97, from = rnd() < 0.7 ? 0 : Math.floor(rnd() * n * 0.4), to = rnd() < 0.6 ? n : Math.floor(n * (0.7 + rnd() * 0.3)), wave = rnd() * 0.8 + k * 1.5, tone = facing(k, Math.floor(n / 2)) + (rnd() - 0.5) * 0.3; m.add(Math.floor(i / 6), tone, strand(k, from, to, t * (0.6 + rnd() * 0.8), wave, rnd() < 0.08 ? (rnd() - 0.5) * 0.35 : 0)); }
  for (const [at, long, much] of [[0.24, 0.13, 0.75], [0.6, 0.08, 0.35]]) for (let i = 0; i < many * much; i++) { const k = (rnd() * 2 - 1) * 0.86, c = Math.round(n * (at + (rnd() - 0.5) * 0.07 + k * k * 0.05)), l = Math.max(1, Math.round(n * long * (0.4 + rnd()))); m.add(99, Math.min(1, facing(k, c) + 0.42 + rnd() * 0.12), strand(k, Math.max(0, c - l), Math.min(n, c + l), t * 0.62, k * 1.5 + 0.4)); }
  return `<path d="M${edge.map((q) => `${r1(q[0])} ${r1(q[1])}`).join("L")}z" fill="${hex(color(0.16))}"/>${m.out()}`;
}
/** A hand or paw closed round something held: x, y = the middle of the grip, angle = the way the held thing runs, the wrist on its upper side (side -1: on the lower). Four fingers, a thumb, each one round and lit. */
function hand(a: Args): string {
  const s = a.n("size", 90, 6, 900), lit = rgb(a.c("color", "#ffd9bd")), shade = rgb(a.c("color2", "#d98d78")), furry = a.t("skin") === "fur", flip = a.n("side", 1, -1, 1) < 0 ? -1 : 1, line = hex(mix(shade, [40, 14, 34], 0.45)), rnd = dice(a.n("seed", 7, 0, 1e6)), v = (k: number) => r1(k * s);
  const finger = (x: number, y0: number, y1: number, w: number) => `M${v(x - w)} ${v(y0)}C${v(x - w * 1.08)} ${v(y0 - w * 1.25)} ${v(x + w * 1.08)} ${v(y0 - w * 1.25)} ${v(x + w)} ${v(y0)}L${v(x + w * 0.9)} ${v(y1)}C${v(x + w * 0.8)} ${v(y1 + w * 1.2)} ${v(x - w * 0.8)} ${v(y1 + w * 1.2)} ${v(x - w * 0.9)} ${v(y1)}z`;
  const each = [[-0.33, -0.1, 0.17], [-0.11, -0.15, 0.23], [0.11, -0.13, 0.21], [0.32, -0.06, 0.13]].map(([x, p, q]) => finger(x, p, furry ? q * 0.6 : q, furry ? 0.125 : 0.112)), skin = `fill="url(#${a.id}h)" stroke="${line}" stroke-width="${v(0.016)}" stroke-linejoin="round"`;
  const tufts = furry ? Array.from({ length: 34 }, () => { const x = (rnd() - 0.5) * 0.8, y = -0.56 + rnd() * 0.34, l = 0.1 + rnd() * 0.1, w = 0.022; return `M${v(x - w)} ${v(y)}Q${v(x + w)} ${v(y + l * 0.5)} ${v(x + (rnd() - 0.5) * 0.06)} ${v(y + l)}Q${v(x + w * 2)} ${v(y + l * 0.4)} ${v(x + w)} ${v(y)}z`; }) : [];
  return `<defs><linearGradient id="${a.id}h" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${v(-0.5)}" y2="${v(0.36)}"><stop stop-color="${hex(lit)}"/><stop offset=".62" stop-color="${hex(mix(lit, shade, 0.3))}"/><stop offset="1" stop-color="${hex(shade)}"/></linearGradient>${[["w", hex(lit)], ["l", line]].map(([k, c]) => `<linearGradient id="${a.id}${k}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${v(-0.7)}" y2="${v(-0.42)}"><stop stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("")}</defs><g transform="translate(${r1(a.n("x", 960, -W, 2 * W))} ${r1(a.n("y", 540, -H, 2 * H))}) rotate(${r1(a.n("angle", 0, -360, 360))}) scale(1 ${flip})">`
    + `<path d="M${v(-0.3)} ${v(-0.72)}C${v(-0.32)} ${v(-0.5)} ${v(-0.5)} ${v(-0.34)} ${v(-0.45)} ${v(-0.08)}L${v(0.43)} ${v(-0.04)}C${v(0.5)} ${v(-0.3)} ${v(0.32)} ${v(-0.5)} ${v(0.28)} ${v(-0.72)}" fill="url(#${a.id}w)" stroke="url(#${a.id}l)" stroke-width="${v(0.016)}"/>${tufts.length ? `<path d="${tufts.filter((_, i) => i % 2).join("")}" fill="${hex(mix(lit, [255, 255, 255], 0.3))}"/><path d="${tufts.filter((_, i) => !(i % 2)).join("")}" fill="${hex(mix(lit, shade, 0.6))}"/>` : ""}${each.map((d) => `<path d="${d}" ${skin}/>`).join("")}`
    + `<path d="${[-0.36, -0.14, 0.08, 0.29].map((x, i) => `M${v(x)} ${v([-0.13, -0.18, -0.16, -0.09][i])}q${v(0.03)} ${v(-0.05)} ${v(0.07)} ${v(-0.03)}`).join("")}" fill="none" stroke="${hex(mix(lit, [255, 255, 255], 0.6))}" stroke-width="${v(0.026)}" stroke-linecap="round" opacity=".8"/><path d="M${v(-0.45)} ${v(-0.26)}C${v(-0.62)} ${v(-0.12)} ${v(-0.6)} ${v(0.06)} ${v(-0.42)} ${v(0.1)}C${v(-0.3)} ${v(0.12)} ${v(-0.2)} ${v(0.05)} ${v(-0.22)} ${v(-0.02)}C${v(-0.32)} ${v(0)} ${v(-0.4)} ${v(-0.06)} ${v(-0.33)} ${v(-0.2)}z" ${skin}/></g>`;
}
/** One eye with everything a drawn eye needs: the white with the lid's shadow on it, an iris with its threads, pupil, light, lashes. side -1 is the one on the left of the picture. */
function eye(a: Args): string {
  const x = a.n("x", 960, -W, 2 * W), y = a.n("y", 540, -H, 2 * H), s = a.n("size", 90, 6, 900), flip = a.n("side", 1, -1, 1) < 0 ? -1 : 1, open = 0.34 + a.n("amount", 70, 5, 100) / 100 * 0.62, lit = rgb(a.c("color", "#6fb7d8")), dark = rgb(a.c("color2", "#1d3557")), lash = a.c("rim", "#2a1a24"), rnd = dice(a.n("seed", 7, 0, 1e6)), turn = (a.n("angle", 90, 0, 360) * Math.PI) / 180, away = a.n("gaze", 0, 0, 100) / 100, round = a.t("look") === "round", h = s * open * (round ? 1 : 0.78);
  const q = (px: number, py: number) => `${r1(px * s * 0.5)} ${r1(py * h * 0.5)}`, white = round ? `M${q(-1, 0)}C${q(-1, -1.33)} ${q(1, -1.33)} ${q(1, 0)}C${q(1, 1.33)} ${q(-1, 1.33)} ${q(-1, 0)}z` : `M${q(-0.92, 0.18)}C${q(-0.74, -0.86)} ${q(-0.2, -1.12)} ${q(0.26, -1.02)}C${q(0.66, -0.92)} ${q(0.94, -0.4)} ${q(1, 0.02)}C${q(0.86, 0.72)} ${q(0.42, 1)} ${q(0, 0.99)}C${q(-0.42, 0.98)} ${q(-0.78, 0.7)} ${q(-0.92, 0.18)}z`;
  const ry = Math.max(h * 0.5, s * 0.27) * (round ? 0.9 : 0.98), rx = Math.min(ry * (round ? 1 : 0.82), s * 0.42), ix = Math.cos(turn) * away * s * 0.16 * flip, iy = Math.sin(turn) * away * h * 0.14; let threads = ["", ""];
  for (let i = 0; i < 64; i++) { const t = (i / 64) * 6.283 + rnd() * 0.07, r0 = 0.44 + rnd() * 0.12, r = 0.7 + rnd() * 0.24, w = 0.022 + rnd() * 0.03, at = (k: number, z: number) => `${r1(ix + Math.cos(t + z) * rx * k)} ${r1(iy + Math.sin(t + z) * ry * k)}`; threads[i % 2] += `M${at(r0, -w)}L${at(r, 0)}L${at(r0, w)}z`; }
  const up = round ? "" : `<path d="M${q(-1.02, 0.3)}C${q(-0.84, -0.94)} ${q(-0.24, -1.34)} ${q(0.28, -1.2)}C${q(0.72, -1.08)} ${q(1.02, -0.56)} ${q(1.26, -0.34)}C${q(1.12, -0.22)} ${q(1.06, -0.12)} ${q(1.02, 0.12)}C${q(0.9, -0.44)} ${q(0.62, -0.84)} ${q(0.24, -0.9)}C${q(-0.2, -0.98)} ${q(-0.68, -0.66)} ${q(-1.02, 0.3)}z${[[0.62, -1, 0.98, -1.42], [0.86, -0.76, 1.24, -1.02], [0.34, -1.16, 0.56, -1.56]].map(([ax, ay, bx, by]) => `M${q(ax - 0.1, ay)}Q${q((ax + bx) / 2 + 0.04, (ay + by) / 2 + 0.12)} ${q(bx, by)}Q${q((ax + bx) / 2 + 0.12, (ay + by) / 2 + 0.22)} ${q(ax + 0.08, ay + 0.14)}z`).join("")}M${q(0.95, 0.42)}C${q(0.74, 0.92)} ${q(0.4, 1.08)} ${q(0.02, 1.06)}C${q(0.4, 1)} ${q(0.7, 0.8)} ${q(0.95, 0.42)}z" fill="${lash}"/><path d="M${q(-0.66, -1.12)}C${q(-0.2, -1.62)} ${q(0.5, -1.62)} ${q(0.98, -1.06)}" fill="none" stroke="${lash}" stroke-width="${r1(s * 0.018)}" stroke-linecap="round" opacity=".5"/>`;
  const light = (px: number, py: number, k: number, o: number) => `<ellipse cx="${r1((ix + px * rx) * 1)}" cy="${r1(iy + py * ry)}" rx="${r1(rx * k)}" ry="${r1(ry * k * 1.1)}" fill="#ffffff" opacity="${o}"/>`;
  return `<defs><clipPath id="${a.id}c"><path d="${white}"/></clipPath><linearGradient id="${a.id}g" x2="0" y2="1"><stop stop-color="${hex(mix(dark, [8, 6, 20], 0.35))}"/><stop offset=".45" stop-color="${hex(mix(dark, lit, 0.35))}"/><stop offset="1" stop-color="${hex(mix(lit, [255, 255, 255], 0.18))}"/></linearGradient><linearGradient id="${a.id}w" x2="0" y2="1"><stop stop-color="${hex(mix([196, 190, 214], dark, 0.25))}"/><stop offset=".42" stop-color="#f6f2f4"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>`
    + `<g transform="translate(${r1(x)} ${r1(y)}) scale(${flip} 1)"><path d="${white}" fill="url(#${a.id}w)"/><g clip-path="url(#${a.id}c)"><ellipse cx="${r1(ix)}" cy="${r1(iy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${a.id}g)" stroke="${hex(mix(dark, [8, 6, 20], 0.5))}" stroke-width="${r1(rx * 0.09)}"/><path d="${threads[0]}" fill="${hex(mix(lit, [255, 255, 255], 0.35))}" opacity=".5"/><path d="${threads[1]}" fill="${hex(mix(dark, [8, 6, 20], 0.3))}" opacity=".5"/><ellipse cx="${r1(ix)}" cy="${r1(iy + ry * 0.62)}" rx="${r1(rx * 0.62)}" ry="${r1(ry * 0.26)}" fill="${hex(mix(lit, [255, 255, 255], 0.5))}" opacity=".6"/><ellipse cx="${r1(ix)}" cy="${r1(iy)}" rx="${r1(rx * 0.42)}" ry="${r1(ry * 0.46)}" fill="${hex(mix(dark, [6, 4, 14], 0.75))}"/><path d="M${q(-1.1, -1.4)}H${r1(s * 0.6)}V${r1(-h * 0.24)}Q${q(0, -0.86)} ${q(-1.1, -0.1)}z" fill="${hex(mix(dark, [20, 10, 40], 0.6))}" opacity=".3"/></g>`
    + `${light(-0.34 * flip, -0.4, 0.27, 0.96)}${light(0.38 * flip, 0.42, 0.12, 0.85)}${light(0.14 * flip, -0.62, 0.07, 0.8)}${round ? `<path d="${white}" fill="none" stroke="${lash}" stroke-width="${r1(s * 0.05)}"/>` : up}</g>`;
}
const KINDS: Record<string, (a: Args) => string> = {
  /** A row of buildings with lit windows, water tanks, steps and masts. y is the roof line's height, haze the colour they sink into. */
  skyline(a) {
    const b = box(a, 560), rnd = dice(a.n("seed", 7, 0, 1e6)), wide = a.n("size", 90, 16, 400), lit = a.n("amount", 35, 0, 100) / 100, c = a.c("color", "#0d1424"), light = a.c("light", "#ffd28a"), foot = b.y + b.h;
    let walls = "", on = "", dim = "";
    const roof = ridge(rnd, 0.9, 64);
    for (let x = b.x - wide * rnd(); x < b.x + b.w;) {
      const w = wide * (0.55 + rnd() * 0.9), tall = roof[Math.min(roof.length - 1, Math.max(0, Math.floor(((x - b.x) / b.w) * roof.length)))], top = b.y + (1 - tall) * b.h * 0.42 + (rnd() - 0.5) * wide * 0.7, kind = rnd();
      walls += rect(x, top, w, foot - top);
      if (kind < 0.22) walls += rect(x + w * 0.18, top - wide * 0.3, w * 0.64, wide * 0.3) + rect(x + w * 0.36, top - wide * 0.55, w * 0.28, wide * 0.3) + rect(x + w * 0.49, top - wide * 1.3, Math.max(1, w * 0.025), wide * 0.9);
      else if (kind < 0.38) walls += `M${r1(x + w * 0.3)} ${r1(top - wide * 0.12)}v${r1(-wide * 0.22)}l${r1(w * 0.13)} ${r1(-wide * 0.13)}l${r1(w * 0.13)} ${r1(wide * 0.13)}v${r1(wide * 0.22)}z` + rect(x + w * 0.32, top - wide * 0.14, w * 0.03, wide * 0.15) + rect(x + w * 0.51, top - wide * 0.14, w * 0.03, wide * 0.15);
      else if (kind < 0.5) walls += rect(x + w * 0.7, top - wide * 0.5, Math.max(1, w * 0.02), wide * 0.5);
      else if (kind < 0.6) walls += `M${r1(x)} ${r1(top)}l${r1(w)} ${r1(-wide * 0.35)}v${r1(wide * 0.4)}h${r1(-w)}z`;
      const gap = Math.max(5, wide * 0.13), pane = gap * 0.46, busy = lit * (0.4 + rnd() * 1.1);
      if (lit > 0) for (let wy = top + gap; wy < Math.min(foot, b.y + b.h * 0.8); wy += gap * 1.35) for (let wx = x + gap * 0.7; wx < x + w - gap * 0.8; wx += gap) if (on.length + dim.length < 260_000 && rnd() < busy * 0.75) { if (rnd() < 0.35) on += rect(wx, wy, pane, pane * 1.5); else dim += rect(wx, wy, pane, pane * 1.5); }
      x += w + (rnd() < 0.2 ? wide * 0.25 * rnd() : 0);
    }
    return `<defs><linearGradient id="${a.id}" gradientUnits="userSpaceOnUse" x1="0" y1="${b.y}" x2="0" y2="${foot}"><stop offset="0" stop-color="${c}"/><stop offset=".85" stop-color="${a.c("haze", c)}"/></linearGradient></defs><path d="${walls}" fill="url(#${a.id})"/><path d="${dim || "M0 0"}" fill="${light}" opacity=".38"/><path d="${on || "M0 0"}" fill="${light}" opacity=".9"/>`;
  },
  /** Mountains (rough 100), hills or dunes (0). rim is the light along the crest. */
  ridge(a) {
    const b = box(a, 620), rough = a.n("rough", 60, 0, 100) / 100, p = ridge(dice(a.n("seed", 7, 0, 1e6)), rough, 200), tall = a.n("size", 260, 10, 1000), c = a.c("color", "#24324a");
    const at = p.map((v, i): [number, number] => [b.x + (i / (p.length - 1)) * b.w, b.y + (1 - v) * tall]), line = at.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("");
    const f = noise(a.n("seed", 7, 0, 1e6) + 3), haze = rgb(a.c("haze", c)), base = rgb(c), light = mix(base, rgb(a.c("rim", "#ffffff")), 0.42), dark = mix(base, [18, 20, 48], 0.34), deep = Math.max(tall * 1.5, 200), w = 420, h = 130, side = Math.cos((a.n("angle", 235, 0, 360) * Math.PI) / 180) < 0 ? 1 : -1; // slopes cut by spurs and gullies that run down from the crest, one side in the light
    const high = (x: number, y: number) => 1 - 2 * Math.abs(layers(f, x / (tall * 0.42) + f(x / tall, y / tall) * 1.3 + y / (tall * 0.9), y / (tall * 1.1), 4) - 0.5);
    const snow = a.n("snow", 0, 0, 100) / 100, crest = (i: number) => p[Math.min(p.length - 1, Math.round((i / w) * (p.length - 1)))];
    const face = png(w, h, (i, j) => { const x = (i / w) * b.w, y = (j / h) * (tall + deep), low = y - (1 - crest(i)) * tall, k = Math.max(-1, Math.min(1, (high(x + tall * 0.05, y) - high(x, y)) * side * (3 + rough * 7) + (crest(i + 4) - crest(i)) * side * 5)), cold = snow ? ease(0.1, -0.06, y / tall - snow * (0.55 + 0.75 * high(x, y * 0.6))) * 0.94 : 0, rock = k > 0 ? mix(base, light, k) : mix(base, dark, -k), v = mix(cold ? mix(rock, k > 0 ? [252, 250, 248] : mix([226, 232, 246], dark, -k * 0.45), cold) : rock, haze, ease(0, 1, low / deep) * 0.96); return [v[0], v[1], v[2], 255]; });
    return `<defs><clipPath id="${a.id}c"><path d="${line}V${b.y + b.h + tall}H${b.x}z"/></clipPath></defs>${melt(b, a.id, `<g clip-path="url(#${a.id}c)"><path d="${rect(b.x, b.y - 2, b.w, b.h + tall + 2)}" fill="${a.c("haze", c)}"/>${picture({ x: b.x, y: b.y, w: b.w, h: tall + deep }, face)}</g><path d="${line}" fill="none" stroke="${a.c("rim", c)}" stroke-width="1.6" stroke-linejoin="round" opacity=".4"/>`)}`;
  },
  /** A line of pine trees, taller and shorter, standing on y + size. */
  pines(a) {
    const b = box(a, 760), rnd = dice(a.n("seed", 7, 0, 1e6)), tall = a.n("size", 190, 10, 900), c = a.c("color", "#101a1c"), hills = ridge(rnd, 0.4, 64);
    let d = "", lit = "";
    const ground = (x: number) => { const p = Math.max(0, Math.min(62.99, ((x - b.x) / b.w) * 63)), i = Math.floor(p); return b.y + tall * (1.15 - 0.3 * (hills[i] + (hills[i + 1] - hills[i]) * (p - i))); };
    const step = Math.max(tall * 0.14, (tall * 0.2 * 50) / a.n("amount", 50, 5, 100));
    for (let x = b.x - tall * 0.2; x < b.x + b.w + tall * 0.2; x += step * (0.6 + rnd() * 0.9)) {
      const h = tall * (0.45 + rnd() * 0.6), foot = ground(x), half = h * (0.15 + rnd() * 0.05), tiers = 9;
      let left = "", right = "";
      for (let i = 1; i <= tiers; i++) { const y = foot - h + (h * i) / tiers, out = half * (i / tiers) * (0.8 + rnd() * 0.4); right += `L${r1(x + out)} ${r1(y)}L${r1(x + out * 0.45)} ${r1(y - h * 0.025)}`; left = `L${r1(x - out * 0.45)} ${r1(y - h * 0.025)}L${r1(x - out)} ${r1(y)}${left}`; }
      lit += `M${r1(x)} ${r1(foot - h)}V${r1(foot)}${left}z`; d += `M${r1(x)} ${r1(foot - h)}${right}V${r1(foot + tall * 0.1)}H${r1(x - half * 0.45)}${left}z`;
    }
    return `<defs><linearGradient id="${a.id}" gradientUnits="userSpaceOnUse" x1="0" y1="${b.y + tall * 0.9}" x2="0" y2="${b.y + tall * 2.2}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a.c("haze", c)}"/></linearGradient></defs><path d="${d}" fill="${c}"/><path d="${lit}" fill="${hex(mix(rgb(c), rgb(a.c("rim", a.c("haze", "#8fa3b0"))), 0.3))}" opacity=".6"/>${melt(b, a.id, `<path d="M${b.x} ${b.y + b.h + tall}${Array.from({ length: 64 }, (_, i) => { const x = b.x + (i / 63) * b.w; return `L${r1(x)} ${r1(ground(x))}`; }).join("")}V${b.y + b.h + tall}z" fill="url(#${a.id})"/>`)}`;
  },
  /** A road winding from the bottom of the picture to x, y, narrowing as it goes, with the light trails of passing cars when it has a light. */
  road(a) {
    const rnd = dice(a.n("seed", 7, 0, 1e6)), x = a.n("x", 1250, -W, 2 * W), y = a.n("y", 600, -H, H - 20), wide = a.n("size", 420, 10, 2000), bends = a.n("amount", 45, 0, 100) / 16, from = a.n("from", 900, -W, 2 * W), c = a.c("color", "#14181d"), far = a.c("haze", c), light = a.c("light", ""), back = a.c("light2", "#ff4a33"), turn = rnd() < 0.5 ? -1 : 1;
    // t runs from the front (0) to the far end (1); things shrink with distance, so the far bends are flat and tight
    const near = (t: number) => (1 - t) ** 2.2, at = (t: number, side: number): [number, number] => { const k = near(t); return [x + (from - x) * k + turn * Math.sin(t * bends * Math.PI) * (40 + wide * 1.5 * (1 - t)) * Math.min(1, t * 3) * (1 - t) ** 0.7 + side * (wide * k + 2.5), y + (H + 40 - y) * k]; };
    const strip = (l: number, r: number) => { const p = Array.from({ length: 90 }, (_, i) => i / 89); return `${p.map((t, i) => `${i ? "L" : "M"}${at(t, l).map(r1).join(" ")}`).join("")}${p.reverse().map((t) => `L${at(t, r).map(r1).join(" ")}`).join("")}z`; };
    const trails = light && [[-0.36, -0.33, light], [-0.2, -0.17, light], [0.17, 0.2, back], [0.33, 0.36, back]].map(([l, r, k]) => `<path d="${strip(l as number, r as number)}" fill="${k}" stroke="${k}" stroke-width="5" stroke-opacity=".3"/>`).join("");
    return `<defs><linearGradient id="${a.id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y}" x2="0" y2="${H}"><stop offset="0" stop-color="${far}"/><stop offset=".6" stop-color="${c}"/></linearGradient></defs><path d="${strip(-0.5, 0.5)}" fill="url(#${a.id})"/><path d="${strip(-0.5, -0.485)}${strip(0.485, 0.5)}" fill="${a.c("rim", "#ffffff")}" opacity=".35"/>${trails}`;
  },
  /** A leafy tree standing on x, y: color is the shade in its crown, color2 the leaves in the light. */
  tree(a) {
    const rnd = dice(a.n("seed", 7, 0, 1e6)), x = a.n("x", 1500, -W, 2 * W), y = a.n("y", 900, -H, 2 * H), tall = a.n("size", 420, 20, 1600), c = a.c("color", "#1f3324"), c2 = a.c("color2", "#6f9a4a"), bark = a.c("bark", "#1b1714"), full = a.n("amount", 60, 5, 100) / 100;
    let wood = `M${r1(x - tall * 0.035)} ${r1(y)}Q${r1(x - tall * 0.012)} ${r1(y - tall * 0.2)} ${r1(x - tall * 0.014)} ${r1(y - tall * 0.5)}h${r1(tall * 0.028)}Q${r1(x + tall * 0.014)} ${r1(y - tall * 0.2)} ${r1(x + tall * 0.04)} ${r1(y)}z`;
    const tufts = Array.from({ length: 11 }, (_, i) => { const t = (i / 11) * Math.PI * 2 + rnd() * 0.5, far = i % 3 ? 0.22 + rnd() * 0.08 : 0.08; return [x + Math.cos(t) * tall * far * 1.25, y - tall * 0.68 + Math.sin(t) * tall * far * 0.85, tall * (0.11 + rnd() * 0.05)]; });
    for (const [tx, ty] of tufts) { const s = y - tall * (0.3 + rnd() * 0.15); wood += `M${r1(x - tall * 0.008)} ${r1(s)}Q${r1(x + (tx - x) * 0.3)} ${r1(s - tall * 0.12)} ${r1(tx)} ${r1(ty)}Q${r1(x + (tx - x) * 0.35)} ${r1(s - tall * 0.1)} ${r1(x + tall * 0.01)} ${r1(s + tall * 0.02)}z`; }
    const puffs = tufts.map(([tx, ty, r]) => ({ x: tx, y: ty, r: r * (0.75 + full * 0.55), leaf: Math.min(15, Math.max(1.6, tall * 0.016)), group: 0 })).sort((p, q) => q.y - p.y).map((p, i) => ({ ...p, group: i }));
    return `<path d="${wood}" fill="${bark}"/>${foliage(puffs, tones(rgb(c2), rgb(c), rgb(a.c("rim", hex(mix(rgb(c2), [255, 244, 205], 0.5))))), (a.n("angle", 235, 0, 360) * Math.PI) / 180, rnd, 4200 * Math.max(0.35, full))}`;
  },
  /** A branch reaching in from x, y towards angle, with blossoms (petals 5) or leaves (petals 0) on its twigs. */
  branch(a) {
    const rnd = dice(a.n("seed", 7, 0, 1e6)), size = a.n("size", 900, 40, 3000), c = a.c("color", "#f6b9cd"), c2 = a.c("color2", "#fff0f4"), bark = a.c("bark", "#3a2230"), petals = Math.round(a.n("petals", 5, 0, 8)), many = a.n("amount", 55, 1, 100) / 10, wood: string[] = [], d = ["", "", ""];
    const bloom = (x: number, y: number) => { const s = size * 0.017 * (0.6 + rnd() * 0.9), t = rnd() * 6.3, k = rnd() < 0.5 ? 0 : 1;
      if (!petals) { const u = (q: number, r: number) => `${r1(Math.cos(t + q) * s * r)} ${r1(Math.sin(t + q) * s * r)}`; d[k] += `M${r1(x)} ${r1(y)}q${u(-0.6, 1.4)} ${u(0, 2.6)}q${u(2.5, 1.4)} ${u(Math.PI, 2.6)}z`; return; }
      for (let i = 0; i < petals; i++) { const p = t + (i / petals) * Math.PI * 2; d[k] += dot(x + Math.cos(p) * s * 0.72, y + Math.sin(p) * s * 0.72, s * 0.56); }
      d[2] += dot(x, y, s * 0.16); };
    const grow = (x: number, y: number, way: number, long: number, thick: number, depth: number) => { // each limb bends as it goes and sends out thinner ones
      const steps = 9, bend = (rnd() - 0.5) * 0.16;
      for (let i = 0; i < steps; i++) {
        const w = thick * (1 - (i / steps) * 0.65); way += bend + (rnd() - 0.5) * 0.22;
        const nx = x + Math.cos(way) * (long / steps), ny = y + Math.sin(way) * (long / steps);
        wood.push(`<path d="M${r1(x)} ${r1(y)}L${r1(nx)} ${r1(ny)}" stroke-width="${r1(w)}"/>`); x = nx; y = ny;
        if (depth < 2 && i > 0) grow(x, y, way + (i % 2 ? 1 : -1) * (0.5 + rnd() * 0.5), long * (0.2 + rnd() * 0.22), w * 0.5, depth + 1);
        if (depth || i) for (let k = 0; k < many * (petals ? (depth === 1 ? 0.16 : 0.07) : depth === 2 ? 0.22 : 0.5) * rnd(); k++) bloom(x + (rnd() - 0.5) * size * 0.05, y + (rnd() - 0.5) * size * 0.05);
      }
    };
    grow(a.n("x", W, -W, 2 * W), a.n("y", 60, -H, 2 * H), (a.n("angle", 165, -360, 720) * Math.PI) / 180, size, Math.max(15, size * 0.026), 0);
    return `<g stroke="${bark}" stroke-linecap="round">${wood.join("")}</g><g stroke="${hex(mix(rgb(bark), rgb(c2), 0.42))}" stroke-linecap="round" transform="translate(0 ${r1(-size * 0.004)})">${wood.map((l) => l.replace(/width="([\d.]+)"/, (_, w) => `width="${r1(Number(w) * 0.36)}"`)).join("")}</g><path d="${d[0] || "M0 0"}" fill="${c}"/><path d="${d[1] || "M0 0"}" fill="${c2}" opacity=".92"/><path d="${d[2] || "M0 0"}" fill="${c}" opacity=".9"/><path d="${d[2] || "M0 0"}" fill="${bark}" opacity=".3"/>`;
  },
  /** A spider's web spun out from x, y: threads sag between the spokes. */
  web(a) {
    const rnd = dice(a.n("seed", 7, 0, 1e6)), x = a.n("x", 0, -W, 2 * W), y = a.n("y", 0, -H, 2 * H), size = a.n("size", 900, 40, 3000), spokes = Math.round(a.n("spokes", 18, 6, 40)), rings = Math.round(a.n("amount", 50, 5, 100) / 5) + 2, c = a.c("color", "#ffffff");
    const way = Array.from({ length: spokes }, (_, i) => ((i + (rnd() - 0.5) * 0.5) / spokes) * Math.PI * 2), at = (t: number, r: number) => `${r1(x + Math.cos(t) * r)} ${r1(y + Math.sin(t) * r)}`;
    const lines = way.map((t) => `M${r1(x)} ${r1(y)}L${at(t, size)}`).join("");
    let thread = "";
    for (let k = 1; k <= rings; k++) { const r = size * (k / rings) ** 1.35; way.forEach((t, i) => { const u = i + 1 < spokes ? way[i + 1] : way[0] + Math.PI * 2, ra = r * (0.96 + rnd() * 0.08); thread += `M${at(t, ra)}Q${at((t + u) / 2, ra * (1 - (u - t) * 0.42))} ${at(u, r)}`; }); }
    return `<defs><radialGradient id="${a.id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${size}"><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><g fill="none" stroke="url(#${a.id})" stroke-linecap="round"><path d="${thread}" stroke-width="${r1(Math.max(0.8, size / 700))}" opacity=".75"/><path d="${lines}" stroke-width="${r1(Math.max(1, size / 480))}"/></g>`;
  },
  /** Beams of light fanning out from x, y towards angle (90 is down). */
  rays(a) {
    const f = noise(a.n("seed", 7, 0, 1e6)), x0 = a.n("x", 1500, -W, 2 * W), y0 = a.n("y", -60, -H, 2 * H), size = a.n("size", 1700, 50, 4000), wide = (a.n("spread", 80, 5, 360) * Math.PI) / 360, mid = (a.n("angle", 115, -360, 720) * Math.PI) / 180, many = 4 + a.n("amount", 50, 1, 100) / 5, c = rgb(a.c("color", "#fff2d0")), all = { x: 0, y: 0, w: W, h: H };
    return picture(all, png(480, 270, (x, y) => {
      const dx = x * 4 - x0, dy = y * 4 - y0, off = Math.atan2(Math.sin(Math.atan2(dy, dx) - mid), Math.cos(Math.atan2(dy, dx) - mid)), beam = wide < 0.23 ? 0.8 : layers(f, (off / wide + 1) * many, 3, 3); // a narrow one is a single searchlight
      return [c[0], c[1], c[2], Math.round(150 * ease(0.3, 0.8, beam) * (wide > 3.1 ? 1 : ease(1, 0.55, Math.abs(off) / wide)) * ease(size, 0, Math.hypot(dx, dy)))];
    }));
  },
  /** Printed dots that shrink towards angle, as in a comic. */
  halftone(a) {
    const b = box(a), gap = a.n("size", 18, 7, 120), t = (a.n("angle", 90, -360, 720) * Math.PI) / 180, full = a.n("amount", 60, 5, 100) / 100;
    const nx = Math.cos(t), ny = Math.sin(t), far = Math.abs(nx) * b.w + Math.abs(ny) * b.h, step = Math.max(gap, Math.sqrt((b.w * b.h) / 9000));
    let d = "";
    for (let j = 0, y = b.y; y < b.y + b.h; y += step * 0.87, j++) for (let x = b.x + (j % 2) * step * 0.5; x < b.x + b.w; x += step) { const p = 0.5 + ((x - b.x - b.w / 2) * nx + (y - b.y - b.h / 2) * ny) / far, r = step * 0.62 * full * (1 - p); if (r > step * 0.05) d += dot(x, y, r); }
    return `<path d="${d || "M0 0"}" fill="${a.c("color", "#000000")}"/>`;
  },
  /** A floor of lines running to the horizon at y. */
  grid(a) {
    const b = box(a, 640), c = a.c("color", "#ffffff"), step = a.n("size", 120, 20, 600), mid = b.x + b.w / 2;
    let d = "";
    for (let i = -40; i <= 40; i++) d += `M${r1(mid + i * step * 0.12)} ${b.y}L${r1(mid + i * step * 2.6)} ${b.y + b.h}`;
    for (let k = 1; k <= 22; k++) { const y = b.y + b.h * (k / 22) ** 2.4; d += `M${b.x} ${r1(y)}h${b.w}`; }
    return `<defs>${fade(`${a.id}f`, [[0, "#fff", 0], [0.25, "#fff", 0.7], [1, "#fff", 1]])}<mask id="${a.id}m"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="url(#${a.id}f)"/></mask></defs><path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" mask="url(#${a.id}m)"/>`;
  },
  /** Nested wandering lines, like a map's heights or wood grain, round x, y. */
  contours(a) {
    const rnd = dice(a.n("seed", 7, 0, 1e6)), x = a.n("x", 1300, -W, 2 * W), y = a.n("y", 500, -H, 2 * H), size = a.n("size", 1100, 40, 3000), rings = Math.round(a.n("amount", 50, 5, 100) / 2), sway = [2, 3, 5].map((k) => [k, rnd() * 6.3, (0.22 * (0.5 + rnd())) / Math.sqrt(k)]);
    let d = "";
    for (let k = 1; k <= rings; k++) for (let i = 0; i <= 72; i++) { const t = (i / 72) * Math.PI * 2, r = size * (k / rings) * (1 + sway.reduce((s, [m, p, v]) => s + v * Math.sin(m * t + p + k * 0.05), 0)); d += `${i ? "L" : "M"}${r1(x + Math.cos(t) * r * 1.25)} ${r1(y + Math.sin(t) * r)}`; }
    return `<path d="${d}" fill="none" stroke="${a.c("color", "#ffffff")}" stroke-width="${r1(a.n("line", 1.5, 0.5, 12))}" stroke-linejoin="round"/>`;
  },
  /** Light lying on water or a wet street: broken flat strokes, denser and longer near the front. */
  water(a) {
    const b = box(a, 700), rnd = dice(a.n("seed", 7, 0, 1e6)), c = a.c("color", "#ffffff"), c2 = a.c("color2", c), long = a.n("size", 120, 5, 900), many = a.n("amount", 50, 1, 100) * 12, d = ["", ""];
    for (let i = 0; i < many; i++) { const p = rnd(), y = b.y + p ** 1.4 * b.h, w = long * (0.15 + p) * (0.3 + rnd()), x = b.x + rnd() * b.w - w / 2; d[i % 2] += `M${r1(x)} ${r1(y)}q${r1(w / 2)} ${r1(1 + p * 5)} ${r1(w)} 0q${r1(-w / 2)} ${r1(-1 - p * 3)} ${r1(-w)} 0`; }
    return `<path d="${d[0] || "M0 0"}" fill="${c}" opacity=".5"/><path d="${d[1] || "M0 0"}" fill="${c2}" opacity=".35"/>`;
  },
  stars: (a) => strewn(a, 700, 1.3, dot, { thin: 1.3 }),
  snow: (a) => strewn(a, 420, 3.2, dot),
  /** Lights out of focus: soft discs with a brighter rim. */
  bokeh(a) {
    const b = box(a), rnd = dice(a.n("seed", 7, 0, 1e6)), c = [a.c("color", "#ffd9a0"), a.c("color2", a.c("color", "#ffd9a0"))], size = a.n("size", 46, 4, 400), many = (a.n("amount", 50, 1, 100) * b.w * b.h) / (W * H);
    let out = "";
    for (let i = 0; i < many; i++) out += `<circle cx="${r1(b.x + rnd() * b.w)}" cy="${r1(b.y + rnd() * b.h)}" r="${r1(size * (0.35 + rnd() ** 2 * 1.5))}" fill="url(#${a.id}${rnd() < 0.65 ? "x" : "y"})" opacity="${r1(0.2 + rnd() * 0.6)}"/>`;
    return `<defs>${c.map((v, i) => `<radialGradient id="${a.id}${"xy"[i]}"><stop offset="0" stop-color="${v}" stop-opacity=".55"/><stop offset=".8" stop-color="${v}" stop-opacity=".6"/><stop offset=".9" stop-color="${v}" stop-opacity=".72"/><stop offset="1" stop-color="${v}" stop-opacity="0"/></radialGradient>`).join("")}</defs>${out}`;
  },
  sparks: (a) => strewn(a, 200, 4.5, (x, y, s, rnd) => { const t = rnd() * 6.3; return `M${r1(x)} ${r1(y)}l${r1(Math.cos(t) * s * 2.4)} ${r1(Math.sin(t) * s * 2.4)}l${r1(s * 0.7)} ${r1(s * 0.7)}z`; }),
  rain: (a) => { const t = (a.n("angle", 102, 0, 360) * Math.PI) / 180; return strewn(a, 620, 34, (x, y, s) => `M${r1(x)} ${r1(y)}l${r1(Math.cos(t) * s)} ${r1(Math.sin(t) * s)}`, { stroke: true }); },
  petals: (a) => strewn(a, 120, 13, (x, y, s, rnd) => { const t = rnd() * 6.3, u = (k: number, q: number) => `${r1(Math.cos(t + k) * s * q)} ${r1(Math.sin(t + k) * s * q)}`; return `M${r1(x)} ${r1(y)}q${u(-0.7, 0.75)} ${u(0, 1)}q${u(2.4, 0.75)} ${u(Math.PI, 1)}z`; }),
  clouds: (a) => drift(a, { size: 260, stretch: 1.9, cover: 50, soft: 0.22, detail: 5 }),
  fog: (a) => drift(a, { size: 190, stretch: 4.5, cover: 55, soft: 0.34, detail: 3 }),
  form: body,
  hair,
  hand,
  eye,
  /** Blades of grass along the ground, a dark row behind and lit ones in front. y is where they stand. */
  grass(a) {
    const b = box(a, H, 24), rnd = dice(a.n("seed", 7, 0, 1e6)), f = noise(a.n("seed", 7, 0, 1e6)), size = a.n("size", 90, 6, 500), lean = ((a.n("angle", 280, 200, 340) - 270) / 70) * 0.9, dark = rgb(a.c("color", "#1b4a48")), lit = rgb(a.c("color2", "#c9cf84")), bands = Math.max(5, Math.min(12, Math.round(b.h / size * 3))), far = Math.min(0.72, b.h / size / 6); // far: over a deep meadow the blades at the back are the small ones
    let defs = "", out = "";
    for (let k = 0; k < bands; k++) {
      const near = bands > 1 ? k / (bands - 1) : 1, t0 = size * (1 - far * (1 - near)), foot = b.y + near * b.h + (near === 1 && b.y + b.h > H - 6 ? t0 * 0.3 : 0), many = Math.min(420, (b.w / t0) * a.n("amount", 50, 1, 100) * 0.34 * (5 / bands + 0.4)), d = ["", "", "", ""];
      for (let i = 0; i < many; i++) { const x = b.x + rnd() * b.w, gust = f(x / size / 2.6, k * 0.7), t = t0 * (0.42 + rnd() * 0.42 + gust * 0.36), y = foot + (rnd() - 0.3) * (b.h / bands), l = t * (lean * (0.5 + gust * 0.9) + (rnd() - 0.5) * 0.5), w = Math.max(1.1, t * (0.028 + rnd() * 0.036)); d[Math.min(3, Math.floor((rnd() * 0.75 + gust * 0.55) * 3.4))] += `M${r1(x)} ${r1(y)}q${r1(l * 0.12)} ${r1(-t * 0.62)} ${r1(l)} ${r1(-t)}q${r1(-l * 0.5 + w * 0.6)} ${r1(t * 0.42)} ${r1(w - l)} ${r1(t)}z`; }
      d.forEach((v, i) => { if (!v) return; const id = `${a.id}g${k}_${i}`, top = mix(dark, lit, [0.12, 0.42, 0.72, 1][i] * (0.75 + 0.25 * near)); defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${r1(foot - t0)}" y2="${r1(foot + 2)}"><stop stop-color="${hex(top)}"/><stop offset="1" stop-color="${hex(mix(dark, top, 0.12))}"/></linearGradient>`; out += `<path d="${v}" fill="url(#${id})"/>`; });
    }
    return `<defs>${defs}</defs>${out || '<path d="M0 0"/>'}`;
  },
  /** Round bushes and far trees strewn over the ground, each with its shade, its leaves and the light on top. The lower, the nearer and bigger. */
  bushes(a) {
    const b = box(a, 700, 120, 60), rnd = dice(a.n("seed", 7, 0, 1e6)), size = a.n("size", 14, 2, 200), many = Math.min(160, a.n("amount", 40, 1, 100) * (b.w / W) * 1.6 + 2), at = Array.from({ length: Math.ceil(many) }, () => [rnd() * b.w + b.x, rnd() * b.h + b.y] as Point).sort((p, q) => p[1] - q[1]);
    const puffs = at.flatMap(([x, y], i) => { const r = size * (0.6 + ((y - b.y) / b.h) * 0.8) * (0.7 + rnd() * 0.6), n = Math.round(Math.min(9, Math.max(3, r / 7))), leaf = Math.min(15, Math.max(1.5, r * 0.085)), group = Math.floor((i * 14) / at.length); return [{ x, y: y - r * 0.3, r: r * 0.9, leaf, group }, ...Array.from({ length: n }, (_, k) => { const t = Math.PI * ((k + 0.5) / n), q = 0.55 + rnd() * 0.5; return { x: x + Math.cos(t) * r * 1.1 * q, y: y - Math.sin(t) * r * q, r: r * (0.34 + rnd() * 0.26), leaf, group }; })]; });
    return foliage(puffs, tones(rgb(a.c("color", "#7aa765")), rgb(a.c("color2", "#2c6a58")), rgb(a.c("rim", "#ecd68e"))), (a.n("angle", 235, 0, 360) * Math.PI) / 180, rnd, 9000, 5);
  },
  /** A small town: houses with a lit wall, a shaded wall, a roof in one of two colours and lit windows. */
  town(a) {
    const b = box(a, 700, 90, 60), rnd = dice(a.n("seed", 7, 0, 1e6)), size = a.n("size", 26, 4, 260), many = Math.ceil(a.n("amount", 40, 1, 100) * 0.6), wall = a.c("color", "#fbe3b6"), roofs = [a.c("color2", "#d9593f"), a.c("rim", a.c("color2", "#b8463a"))], light = a.c("light", "#ffd36b");
    const homes = Array.from({ length: many }, () => [b.x + rnd() * b.w, b.y + rnd() * b.h] as Point).sort((p, q) => p[1] - q[1]);
    const plain = { wall: rgb(wall), roofs: roofs.map(rgb) };
    return homes.map(([x, y]) => {
      const own = rnd() - 0.5, wall = hex(mix(plain.wall, own > 0 ? [255, 226, 190] : [60, 48, 92], Math.abs(own) * 0.5)), s = size * (0.6 + ((y - b.y) / b.h) * 0.7) * (0.8 + rnd() * 0.45), w = s * (0.75 + rnd() * 0.55), h = s * (rnd() < 0.2 ? 1.25 + rnd() * 0.35 : 0.6 + rnd() * 0.5), side = w * 0.55, top = s * 0.6;
      const roof = hex(mix(plain.roofs[rnd() < 0.4 ? 1 : 0], rnd() < 0.5 ? [255, 214, 160] : [40, 30, 78], rnd() * 0.26)), over = s * 0.09, tiles = Array.from({ length: 5 }, (_, k) => { const q = (k + 1) / 6; return `M${r1(x + w / 2 + (w / 2 + over) * q)} ${r1(y - h - top + top * q)}h${r1(side)}`; }).join(""), pane = (px: number, py: number, pw: number, ph: number) => ({ glass: rect(px, py, pw, ph), bars: `M${r1(px + pw / 2)} ${r1(py)}v${r1(ph)}M${r1(px)} ${r1(py + ph * 0.45)}h${r1(pw)}` }), panes = [pane(x + w * 0.16, y - h * 0.74, w * 0.22, h * 0.3), pane(x + w * 0.6, y - h * 0.74, w * 0.22, h * 0.3), ...(rnd() < 0.7 ? [pane(x + w + side * 0.34, y - h * 0.74, side * 0.32, h * 0.3)] : [])], cx = x + w * 0.92, cy = y - h - top * 0.95;
      return `<path d="${rect(x, y - h, w + side, h)}M${r1(x)} ${r1(y - h)}l${r1(w / 2)} ${r1(-top)}l${r1(w / 2)} ${r1(top)}z" fill="${wall}"/><path d="${rect(x + w, y - h, side, h)}" fill="#1c2a4a" opacity=".36"/><path d="${rect(x, y - h * 0.22, w + side, h * 0.22)}${rect(x + w, y - h, side, h * 0.1)}" fill="#1c2a3a" opacity=".16"/><path d="${rect(cx, cy, s * 0.12, top * 0.7)}" fill="${hex(mix(rgb(roof), [30, 26, 50], 0.3))}"/>`
        + `<path d="M${r1(x + w / 2)} ${r1(y - h - top - over * 0.6)}h${r1(side)}l${r1(w / 2 + over)} ${r1(top + over)}h${r1(-side)}z" fill="${roof}"/><path d="M${r1(x - over)} ${r1(y - h + over * 0.4)}L${r1(x + w / 2)} ${r1(y - h - top - over * 0.6)}L${r1(x + w + over)} ${r1(y - h + over * 0.4)}" fill="none" stroke="${hex(mix(rgb(roof), [255, 244, 214], 0.25))}" stroke-width="${r1(Math.max(1, s * 0.07))}"/><path d="${tiles}" fill="none" stroke="#1c1a3a" stroke-width="${r1(Math.max(0.5, s * 0.022))}" opacity=".28"/>`
        + `<path d="${panes.map((v) => v.glass).join("")}" fill="${light}"/><path d="${panes.map((v) => v.bars).join("")}" stroke="${hex(mix(rgb(wall), [40, 30, 50], 0.55))}" stroke-width="${r1(Math.max(0.5, s * 0.024))}"/><path d="${rect(x + w * 0.42, y - h * 0.36, w * 0.17, h * 0.36)}" fill="${hex(mix(rgb(roof), [40, 26, 40], 0.45))}"/>`;
    }).join("");
  },
  /** Film grain over the whole picture. */
  grain(a) {
    const rnd = dice(a.n("seed", 7, 0, 1e6)), side = 256, size = side * a.n("size", 1.5, 1, 8);
    return `<defs><pattern id="${a.id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><image width="${size}" height="${size}" href="${png(side, side, () => { const v = rnd() + rnd() - 1; return v < 0 ? [0, 0, 0, Math.round(-v * 150)] : [255, 255, 255, Math.round(v * 150)]; })}"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#${a.id})" opacity="${(a.n("amount", 25, 1, 100) / 130).toFixed(2)}"/>`;
  },
  /** A surface with light raking over it: paper, plaster, leather, stone. */
  texture(a) {
    const b = box(a), f = noise(a.n("seed", 7, 0, 1e6)), c = rgb(a.c("color", "#f3ead8")), size = a.n("size", 24, 4, 600) / 2.4, deep = a.n("amount", 30, 1, 100) / 110, long = a.n("stretch", 1, 1, 60), t = (a.n("angle", 225, 0, 360) * Math.PI) / 180, w = 800, h = Math.max(8, Math.min(800, Math.round((w * b.h) / b.w))), high = (x: number, y: number) => layers(f, x / size / long, y / size, 4);
    return picture(b, png(w, h, (x, y) => { const here = high(x, y), slope = (here - high(x + Math.cos(t), y + Math.sin(t))) * size * deep, k = Math.max(0, Math.min(1.25, 0.86 + slope + (here - 0.5) * 0.12)); return [Math.min(255, Math.round(c[0] * k)), Math.min(255, Math.round(c[1] * k)), Math.min(255, Math.round(c[2] * k)), 255]; }));
  },
  /** Darkens (or tints) the edges, so the middle glows. */
  vignette(a) { const c = a.c("color", "#000000"), o = a.n("amount", 45, 1, 100) / 100; return `<defs><radialGradient id="${a.id}" cx=".5" cy=".46" r=".78"><stop offset=".45" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${o}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${a.id})"/>`; },
};
export const PAINTS = Object.keys(KINDS);

/** Filters any shape in a drawing can use by name, added when it does. */
const region = `x="-30%" y="-30%" width="160%" height="160%"`;
export const FILTERS: Record<string, string> = {
  "q-soft": `<filter id="q-soft" ${region}><feGaussianBlur stdDeviation="3"/></filter>`,
  "q-softer": `<filter id="q-softer" ${region}><feGaussianBlur stdDeviation="14"/></filter>`,
  "q-glow": `<filter id="q-glow" ${region}><feGaussianBlur stdDeviation="22" result="b"/><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="s"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
  "q-ink": `<filter id="q-ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>`,
  "q-paint": `<filter id="q-paint" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".006 .03" numOctaves="4" seed="5"/><feDisplacementMap in="SourceGraphic" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>`,
};

/** Our shapes for one <paint> (its attributes by name), or "" for a kind there isn't. `id` is for its own gradients and filters. */
export function paintOf(at: (name: string) => string | null, id: string): string {
  const kind = KINDS[at("kind") ?? ""] && Object.prototype.hasOwnProperty.call(KINDS, at("kind")!) ? KINDS[at("kind")!] : null;
  const n: Args["n"] = (name, or, min, max) => { const raw = at(name), v = raw === null || !raw.trim() ? NaN : Number(raw.trim().replace(/(px|%|deg)$/, "")); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : or; };
  const c: Args["c"] = (name, or) => { const v = at(name)?.trim() ?? ""; return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : or; };
  const p: Args["p"] = (name, or) => { const v = (at(name) ?? "").match(/-?\d+(\.\d+)?/g)?.slice(0, 160).map((x) => Math.min(2 * W, Math.max(-W, Number(x)))) ?? [], pairs = Array.from({ length: Math.floor(v.length / 2) }, (_, i) => [v[2 * i], v[2 * i + 1]] as Point); return pairs.length > 2 ? pairs : or; };
  const t: Args["t"] = (name) => at(name)?.trim() ?? "";
  return kind ? `<g opacity="${n("opacity", 1, 0, 1)}">${kind({ n, c, t, p, id })}</g>` : "";
}
