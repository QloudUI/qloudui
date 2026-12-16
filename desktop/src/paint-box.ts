/*
 * The detail in a wallpaper Qloudy draws. Claude places a <paint kind="skyline" .../> and the app draws its thousand windows, so a rich
 * picture costs a few words of Claude's answer. Every value is read as a number or a colour and nothing is passed through as text: what
 * comes out is our own shapes (drawn-svg.ts puts them in the drawing). Claude reads about it in "The paint box" in qloudy-prompt.ts.
 */
const W = 1920, H = 1080;
type Args = { n: (name: string, or: number, min: number, max: number) => number; c: (name: string, or: string) => string; id: string };
type Random = () => number;
const dice = (seed: number): Random => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const r1 = (v: number) => Math.round(v * 10) / 10;
const dot = (x: number, y: number, r: number) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`;
const rect = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}z`;
/** The box a thing is drawn in. */
const box = ({ n }: Args, y = 0, h = H - y) => { const x = n("x", 0, -W, 2 * W), w = n("w", W, 1, 3 * W), top = n("y", y, -H, 2 * H); return { x, w, y: top, h: n("h", Math.max(1, h + y - top), 1, 3 * H) }; };
const fade = (id: string, stops: [at: number, color: string, opacity?: number][], down = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${down ? 0 : 1}" y2="${down ? 1 : 0}">${stops.map(([at, c, o]) => `<stop offset="${at}" stop-color="${c}"${o === undefined ? "" : ` stop-opacity="${o}"`}/>`).join("")}</linearGradient>`;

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
/** Clouds or fog: color where the light falls, color2 in the shade, fading out at the top and bottom of the box. */
function drift(a: Args, o: { size: number; stretch: number; cover: number; soft: number; detail: number }) {
  const b = box(a), f = noise(a.n("seed", 7, 0, 1e6)), size = a.n("size", o.size, 20, 2000), cover = a.n("amount", o.cover, 1, 100) / 100, lit = rgb(a.c("color", "#ffffff")), shade = rgb(a.c("color2", a.c("color", "#ffffff"))), w = 400, h = Math.max(24, Math.min(400, Math.round((w * b.h) / b.w)));
  const thick = (x: number, y: number) => { const u = ((x / w) * b.w) / (size * o.stretch), v = ((y / h) * b.h) / size, bend = f(u * 0.7 + 40, v * 0.7 + 8) * 1.4; return layers(f, u + bend, v + bend * 0.6, o.detail); }, from = 0.57 - cover * 0.36;
  return picture(b, png(w, h, (x, y) => {
    const d = thick(x, y), light = ease(-0.07, 0.09, d - thick(x - 2, y - 4)), edge = ease(0, 0.3, y / h) * ease(0, 0.3, 1 - y / h);
    return [0, 1, 2].map((i) => Math.round(shade[i] + (lit[i] - shade[i]) * light)).concat(Math.round(255 * edge * ease(from, from + o.soft, d))) as [number, number, number, number];
  }));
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
    return `<defs><linearGradient id="${a.id}" gradientUnits="userSpaceOnUse" x1="0" y1="${b.y}" x2="0" y2="${b.y + Math.max(tall * 1.5, 200)}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a.c("haze", c)}"/></linearGradient></defs><path d="${line}V${b.y + b.h + tall}H${b.x}z" fill="url(#${a.id})"/><path d="${line}" fill="none" stroke="${a.c("rim", c)}" stroke-width="2.5" stroke-linejoin="round" opacity=".7"/>`;
  },
  /** A line of pine trees, taller and shorter, standing on y + size. */
  pines(a) {
    const b = box(a, 760), rnd = dice(a.n("seed", 7, 0, 1e6)), tall = a.n("size", 190, 10, 900), c = a.c("color", "#101a1c"), hills = ridge(rnd, 0.4, 64);
    let d = "";
    const ground = (x: number) => { const p = Math.max(0, Math.min(62.99, ((x - b.x) / b.w) * 63)), i = Math.floor(p); return b.y + tall * (1.15 - 0.3 * (hills[i] + (hills[i + 1] - hills[i]) * (p - i))); };
    const step = Math.max(tall * 0.14, (tall * 0.2 * 50) / a.n("amount", 50, 5, 100));
    for (let x = b.x - tall * 0.2; x < b.x + b.w + tall * 0.2; x += step * (0.6 + rnd() * 0.9)) {
      const h = tall * (0.45 + rnd() * 0.6), foot = ground(x), half = h * (0.15 + rnd() * 0.05), tiers = 9;
      let left = "", right = "";
      for (let i = 1; i <= tiers; i++) { const y = foot - h + (h * i) / tiers, out = half * (i / tiers) * (0.8 + rnd() * 0.4); right += `L${r1(x + out)} ${r1(y)}L${r1(x + out * 0.45)} ${r1(y - h * 0.025)}`; left = `L${r1(x - out * 0.45)} ${r1(y - h * 0.025)}L${r1(x - out)} ${r1(y)}${left}`; }
      d += `M${r1(x)} ${r1(foot - h)}${right}V${r1(foot + tall * 0.1)}H${r1(x - half * 0.45)}${left}z`;
    }
    return `<defs><linearGradient id="${a.id}" gradientUnits="userSpaceOnUse" x1="0" y1="${b.y + tall * 0.9}" x2="0" y2="${b.y + tall * 2.2}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a.c("haze", c)}"/></linearGradient></defs><path d="${d}" fill="${c}"/><path d="M${b.x} ${b.y + b.h + tall}${Array.from({ length: 64 }, (_, i) => { const x = b.x + (i / 63) * b.w; return `L${r1(x)} ${r1(ground(x))}`; }).join("")}V${b.y + b.h + tall}z" fill="url(#${a.id})"/>`;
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
    const tufts = Array.from({ length: 11 }, (_, i) => { const t = (i / 11) * Math.PI * 2 + rnd() * 0.5, far = i % 3 ? 0.22 + rnd() * 0.08 : 0.08; return [x + Math.cos(t) * tall * far * 1.25, y - tall * 0.68 + Math.sin(t) * tall * far * 0.85, tall * (0.11 + rnd() * 0.05)]; }), leaf = Math.min(4.2, Math.max(0.8, tall * 0.012)), dense = Math.min(6, Math.max(1, (tall * 0.012 / leaf) ** 2));
    for (const [tx, ty] of tufts) { const s = y - tall * (0.3 + rnd() * 0.15); wood += `M${r1(x - tall * 0.008)} ${r1(s)}Q${r1(x + (tx - x) * 0.3)} ${r1(s - tall * 0.12)} ${r1(tx)} ${r1(ty)}Q${r1(x + (tx - x) * 0.35)} ${r1(s - tall * 0.1)} ${r1(x + tall * 0.01)} ${r1(s + tall * 0.02)}z`; }
    const leaves = (many: number, spread: number, up: number, s: number) => { let d = ""; for (const [tx, ty, r] of tufts) for (let i = 0; i < many * full * dense; i++) { const t = rnd() * 6.3, q = Math.sqrt(rnd()) * r * spread; d += dot(tx + Math.cos(t) * q * 1.2 - up * r * 0.35, ty + Math.sin(t) * q - up * r * 0.5, s * leaf * (0.6 + rnd() * 0.8)); } return d; }, mass = full > 0.4 ? tufts.map(([tx, ty, r]) => dot(tx, ty, r * 0.75)).join("") : "M0 0";
    return `<path d="${wood}" fill="${bark}"/><path d="${mass}" fill="${c}"/><path d="${leaves(100, 1.3, 0, 1.15)}" fill="${c}"/><path d="${leaves(80, 1.1, 0.5, 0.95)}" fill="${c2}" opacity=".5"/><path d="${leaves(45, 0.8, 1, 0.8)}" fill="${c2}"/>`;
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
        if (depth) for (let k = 0; k < many * (petals ? (depth === 2 ? 0.07 : 0.16) : depth === 2 ? 0.22 : 0.5) * rnd(); k++) bloom(x + (rnd() - 0.5) * size * 0.05, y + (rnd() - 0.5) * size * 0.05);
      }
    };
    grow(a.n("x", W, -W, 2 * W), a.n("y", 60, -H, 2 * H), (a.n("angle", 165, -360, 720) * Math.PI) / 180, size, size * 0.026, 0);
    return `<g stroke="${bark}" stroke-linecap="round">${wood.join("")}</g><path d="${d[0] || "M0 0"}" fill="${c}"/><path d="${d[1] || "M0 0"}" fill="${c2}" opacity=".92"/><path d="${d[2] || "M0 0"}" fill="${c}" opacity=".9"/><path d="${d[2] || "M0 0"}" fill="${bark}" opacity=".3"/>`;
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
    for (let i = 0; i < many; i++) out += `<circle cx="${r1(b.x + rnd() * b.w)}" cy="${r1(b.y + rnd() * b.h)}" r="${r1(size * (0.35 + rnd() ** 2 * 1.5))}" fill="url(#${a.id}${rnd() < 0.65 ? 0 : 1})" opacity="${r1(0.2 + rnd() * 0.6)}"/>`;
    return `<defs>${c.map((v, i) => `<radialGradient id="${a.id}${i}"><stop offset="0" stop-color="${v}" stop-opacity=".55"/><stop offset=".8" stop-color="${v}" stop-opacity=".6"/><stop offset=".9" stop-color="${v}" stop-opacity=".72"/><stop offset="1" stop-color="${v}" stop-opacity="0"/></radialGradient>`).join("")}</defs>${out}`;
  },
  sparks: (a) => strewn(a, 200, 4.5, (x, y, s, rnd) => { const t = rnd() * 6.3; return `M${r1(x)} ${r1(y)}l${r1(Math.cos(t) * s * 2.4)} ${r1(Math.sin(t) * s * 2.4)}l${r1(s * 0.7)} ${r1(s * 0.7)}z`; }),
  rain: (a) => { const t = (a.n("angle", 102, 0, 360) * Math.PI) / 180; return strewn(a, 620, 34, (x, y, s) => `M${r1(x)} ${r1(y)}l${r1(Math.cos(t) * s)} ${r1(Math.sin(t) * s)}`, { stroke: true }); },
  petals: (a) => strewn(a, 120, 13, (x, y, s, rnd) => { const t = rnd() * 6.3, u = (k: number, q: number) => `${r1(Math.cos(t + k) * s * q)} ${r1(Math.sin(t + k) * s * q)}`; return `M${r1(x)} ${r1(y)}q${u(-0.7, 0.75)} ${u(0, 1)}q${u(2.4, 0.75)} ${u(Math.PI, 1)}z`; }),
  clouds: (a) => drift(a, { size: 260, stretch: 1.9, cover: 50, soft: 0.22, detail: 5 }),
  fog: (a) => drift(a, { size: 190, stretch: 4.5, cover: 55, soft: 0.34, detail: 3 }),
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
  return kind ? `<g opacity="${n("opacity", 1, 0, 1)}">${kind({ n, c, id })}</g>` : "";
}
