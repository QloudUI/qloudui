import { create } from "zustand";
import { assetOf, setWallpaperTo, usePictures } from "./pictures";
import { useDraft } from "./theme-state";
import type { Scene, WallpaperItem } from "./schema/catalogue";

/*
 * Wallpaper packs (docs/catalogue-plan.md, section 9): scenes painted on this PC from the item's colours, so a pack is a few hundred
 * bytes of data and no picture is ever downloaded. Installing paints each scene into a PNG, keeps it with your own pictures (the same
 * library "Your own picture" uses) and makes the first one the wallpaper; Remove takes them out again. Wallpaper rotation changes the
 * theme's wallpaper through the pictures of the packs you have installed. It changes the theme in QloudUI; the desktop itself follows
 * when the theme is applied.
 */
export const W = 2560, H = 1440; // painted at 1440p: sharp on a laptop, a few MB as a PNG

/** A seeded random number generator (mulberry32), so a scene paints the same picture on every PC. */
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Smooth 1D value noise in 0..1 over x in 0..1, `cycles` bumps across. */
const noise = (r: () => number, cycles: number) => {
  const v = Array.from({ length: Math.ceil(cycles) + 2 }, r);
  return (x: number) => { const p = x * cycles, i = Math.floor(p), f = p - i, s = f * f * (3 - 2 * f); return v[i] * (1 - s) + v[i + 1] * s; };
};
type Layer = NonNullable<Scene["layers"]>[number];
/** The height of a ridge (0..1) at N+1 points across: sharp peaks, round hills, or dunes that rise slowly and drop at the crest. */
function ridge(l: Layer, N: number): number[] {
  const r = rng(l.seed + 1), out: number[] = [];
  if (l.kind === "dunes") {
    const f = 1.2 + l.detail * 0.35, p = r(), size = noise(r, 3), fine = noise(r, 9);
    for (let i = 0; i <= N; i++) {
      const x = i / N, t = (x * f + p) % 1, crest = t < 0.72 ? Math.sin(t / 0.72 * Math.PI / 2) : Math.cos((t - 0.72) / 0.28 * Math.PI / 2);
      out.push(crest * (0.55 + 0.45 * size(x)) * 0.92 + fine(x) * 0.08);
    }
    return out;
  }
  const oct = l.kind === "peaks" ? 2 + l.detail : 1 + Math.ceil(l.detail / 3), base = l.kind === "peaks" ? 2.2 : 1.1;
  const layers = Array.from({ length: oct }, (_, k) => noise(r, base * 2 ** k));
  for (let i = 0; i <= N; i++) {
    let sum = 0, amp = 1, norm = 0;
    layers.forEach((n, k) => { const v = n(i / N); sum += (l.kind === "peaks" && k < 2 ? 1 - Math.abs(2 * v - 1) : v) * amp; norm += amp; amp *= l.kind === "peaks" ? 0.48 : 0.35; });
    out.push(sum / norm);
  }
  // averaging squeezes the noise into a narrow band: stretch it to 0..1 so `amp` is the ridge's real height
  const lo = Math.min(...out), hi = Math.max(...out);
  return out.map((v) => hi > lo ? (v - lo) / (hi - lo) : 0.5);
}
const layerSvg = (l: Layer, i: number, id: string, w: number, h: number) => {
  const N = 320, base = l.y * h / 100, A = l.amp * h / 100, f = (n: number) => +n.toFixed(1);
  const ys = ridge(l, N).map((v) => base - A * v), top = Math.min(...ys);
  const d = `M0 ${h}` + ys.map((y, k) => `L${f(k * w / N)} ${f(y)}`).join("") + `L${w} ${h}Z`;
  const fill = l.to ? `url(#l${id}${i})` : l.color;
  return (l.to ? `<linearGradient id="l${id}${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top)}" x2="0" y2="${h}"><stop offset="0" stop-color="${l.color}"/><stop offset="1" stop-color="${l.to}"/></linearGradient>` : "")
    + `<path d="${d}" fill="${fill}" fill-opacity="${l.opacity / 100}"/>`;
};
const sunSvg = (s: NonNullable<Scene["sun"]>, id: string, w: number, h: number) => {
  const R = s.size * w / 200, x = s.x * w / 100, y = s.y * h / 100, f = (n: number) => +n.toFixed(1), halo = s.halo ?? 0;
  return (halo ? `<radialGradient id="h${id}"><stop offset="${f(R / (R * (1 + halo / 12)))}" stop-color="${s.color}" stop-opacity="${(s.opacity / 200).toFixed(2)}"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></radialGradient><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * (1 + halo / 12))}" fill="url(#h${id})"/>` : "")
    + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${s.color}" fill-opacity="${s.opacity / 100}"/>`;
};
const starsSvg = (s: NonNullable<Scene["stars"]>, w: number, h: number) => {
  const r = rng(s.seed + 7), k = w / 1280;
  return `<g fill="${s.color}">` + Array.from({ length: s.count }, () => {
    const x = r() * w, y = r() ** 1.4 * s.top * h / 100, rad = (0.4 + r() ** 3 * 1.4) * k, o = (0.25 + r() * 0.75) * s.opacity / 100;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" fill-opacity="${o.toFixed(2)}"/>`;
  }).join("") + `</g>`;
};

/** One brush stroke: a tapered shape with wet, uneven edges (a displaced, softly blurred outline). Lengths are % of the width. */
const stroke = (t: NonNullable<Scene["strokes"]>[number], w: number, h: number) => {
  const L = t.len * w / 100, T = t.thick * w / 100, f = (n: number) => +n.toFixed(1);
  const d = `M${f(-L / 2)} 0Q${f(-L * .3)} ${f(-T / 2)} 0 ${f(-T / 2)}Q${f(L * .35)} ${f(-T * .45)} ${f(L / 2)} 0Q${f(L * .2)} ${f(T * .5)} ${f(-L * .05)} ${f(T / 2)}Q${f(-L * .35)} ${f(T * .45)} ${f(-L / 2)} 0Z`;
  return `<path transform="translate(${f(t.x * w / 100)} ${f(t.y * h / 100)}) rotate(${t.angle})" d="${d}" fill="${t.color}" fill-opacity="${t.opacity / 100}" filter="url(#ink)"/>`;
};
/** One scene as an SVG: a gradient, an optional soft glow, an optional film of grain, brush strokes and a seal on top. */
export function sceneSvg(s: Scene, w = W, h = H): string {
  // filter detail was tuned at 1280 wide: scale it with the picture, so a scene looks the same at any size
  const k = 1280 / w, a = (s.angle - 90) * Math.PI / 180, x = Math.cos(a) / 2, y = Math.sin(a) / 2, id = Math.abs(s.angle * 7 + s.stops.length).toString(36);
  const stops = s.stops.map((t) => `<stop offset="${t.at}%" stop-color="${t.color}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>`
    + `<linearGradient id="g${id}" x1="${0.5 - x}" y1="${0.5 - y}" x2="${0.5 + x}" y2="${0.5 + y}">${stops}</linearGradient>`
    + (s.glow ? `<radialGradient id="r${id}" cx="${s.glow.x}%" cy="${s.glow.y}%" r="${s.glow.r}%"><stop offset="0" stop-color="${s.glow.color}" stop-opacity="${s.glow.opacity / 100}"/><stop offset="1" stop-color="${s.glow.color}" stop-opacity="0"/></radialGradient>` : "")
    + (s.grain ? `<filter id="n${id}"><feTurbulence type="fractalNoise" baseFrequency="${+(0.9 * k).toFixed(3)}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${s.grain / 100} 0"/></filter>` : "")
    + (s.seal ? `<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="${+(0.09 * k).toFixed(4)}" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${+(3 / k).toFixed(1)}"/></filter>` : "")
    + (s.strokes?.length ? `<filter id="ink" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="${+(0.012 * k).toFixed(4)} ${+(0.05 * k).toFixed(4)}" numOctaves="3" seed="${s.angle}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${Math.round(w / 64)}"/><feGaussianBlur stdDeviation="${(w / 640).toFixed(1)}"/></filter>` : "")
    + `</defs><rect width="100%" height="100%" fill="url(#g${id})"/>`
    + (s.glow ? `<rect width="100%" height="100%" fill="url(#r${id})"/>` : "")
    + (s.stars ? starsSvg(s.stars, w, h) : "")
    + (s.sun ? sunSvg(s.sun, id, w, h) : "")
    + (s.layers ?? []).map((l, i) => layerSvg(l, i, id, w, h)).join("")
    + (s.grain ? `<rect width="100%" height="100%" filter="url(#n${id})"/>` : "")
    + (s.strokes ?? []).map((t) => stroke(t, w, h)).join("")
    + (s.seal ? seal(s.seal, w, h) : "")
    + `</svg>`;
}
/** A small square seal with a rough edge and a bare ring cut into it (a mark, no letters). */
const seal = (k: NonNullable<Scene["seal"]>, w: number, h: number) => {
  const S = k.size * w / 100, x = k.x * w / 100 - S / 2, y = k.y * h / 100 - S / 2, c = (n: number) => +(n).toFixed(1);
  return `<g filter="url(#rough)" opacity="${k.opacity / 100}"><rect x="${c(x)}" y="${c(y)}" width="${c(S)}" height="${c(S)}" rx="${c(S * .08)}" fill="${k.color}"/>`
    + `<circle cx="${c(x + S / 2)}" cy="${c(y + S / 2)}" r="${c(S * .22)}" stroke="#efe9dc" stroke-width="${c(S * .09)}" fill="none"/></g>`;
};
/** The same scene as CSS, for the small pictures on a card: strokes as soft ink ovals (not turned), the seal as a dot. A landscape
 *  (ridges, a sun, stars) can't be drawn with gradients, so it goes in as the scene's own SVG, painted small. */
const small = new WeakMap<Scene, string>(); // a card re-renders often; paint each landscape thumbnail once
export const sceneCss = (s: Scene): string => s.layers?.length || s.sun || s.stars
  ? small.get(s) ?? (small.set(s, `url("data:image/svg+xml,${encodeURIComponent(sceneSvg(s, 480, 270))}") center / cover no-repeat`), small.get(s)!)
  : `${(s.strokes ?? []).slice(0, 3).map((t) => `radial-gradient(ellipse ${t.len / 2}% ${Math.max(t.thick * 1.2, 4)}% at ${t.x}% ${t.y}%, ${t.color}${Math.round(t.opacity * 2.55).toString(16).padStart(2, "0")}, transparent), `).join("")}${s.seal ? `radial-gradient(circle at ${s.seal.x}% ${s.seal.y}%, ${s.seal.color} ${s.seal.size / 2}%, transparent ${s.seal.size / 2 + 0.5}%), ` : ""}${s.glow ? `radial-gradient(circle at ${s.glow.x}% ${s.glow.y}%, ${s.glow.color}${Math.round(s.glow.opacity * 2.55).toString(16).padStart(2, "0")}, transparent ${s.glow.r}%), ` : ""}linear-gradient(${s.angle}deg, ${s.stops.map((t) => `${t.color} ${t.at}%`).join(", ")})`;

/** SVG to PNG, in a window that can draw. Replaceable so a test (which can't) can stand in. */
export let rasterize = async (svg: string, w = W, h = H): Promise<Blob | null> => {
  try {
    const img = new Image(w, h), url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error("the scene didn't draw")); img.src = url; });
    URL.revokeObjectURL(url);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d");
    if (!g) return null;
    g.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
  } catch { return null; }
};
export const setRasterizer = (f: typeof rasterize) => { rasterize = f; };

/* ---------- which pictures belong to which pack ---------- */
const KEY = "qloudui.wallpacks";
type State = { packs: Record<string, string[]> };
function read(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as { packs?: Record<string, unknown> } | null, packs: Record<string, string[]> = {};
    for (const [id, v] of Object.entries(raw?.packs ?? {})) if (Array.isArray(v)) packs[id] = v.filter((x): x is string => typeof x === "string" && /^[0-9a-f]{64}$/.test(x)).slice(0, 12);
    return { packs };
  } catch { return { packs: {} }; }
}
export const useWallPacks = create<State>(() => read());
useWallPacks.subscribe((s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full: it lasts until the app closes */ } });

const name = (pack: string, i: number) => `${pack} ${i + 1}.png`;
/** Paint a pack, keep its pictures, and make the first one the wallpaper. Says what happened. */
export async function installWallpapers(id: string, item: WallpaperItem): Promise<string> {
  const files: File[] = [];
  for (const [i, s] of item.scenes.entries()) {
    const blob = await rasterize(sceneSvg(s));
    if (!blob) return "This window can't paint the pictures, so nothing was added.";
    files.push(new File([blob], name(item.name, i), { type: "image/png" }));
  }
  const r = await usePictures.getState().add(files), shas = [...r.added, ...r.already];
  if (!shas.length) return r.lines[0] ?? "No picture could be added.";
  useWallPacks.setState((s) => ({ packs: { ...s.packs, [id]: shas } }));
  const first = usePictures.getState().items.find((p) => p.sha256 === shas[0]);
  if (first) useDraft.getState().edit((d) => setWallpaperTo(d, assetOf(first)));
  return `${item.name} is in your pictures: ${shas.length} wallpapers, and the first is your wallpaper now.`;
}
/** Take a pack's pictures out again. The wallpaper the theme uses is left to Undo. */
export async function removeWallpapers(id: string) {
  const shas = useWallPacks.getState().packs[id] ?? [];
  useWallPacks.setState((s) => { const packs = { ...s.packs }; delete packs[id]; return { packs }; });
  for (const sha of shas) if (!Object.entries(useWallPacks.getState().packs).some(([, v]) => v.includes(sha))) await usePictures.getState().remove(sha);
}

/* ---------- rotation ---------- */
export const poolOf = (packs: Record<string, string[]>) => [...new Set(Object.values(packs).flat())];
/** The next wallpaper: the one after the current, or at random (never the same one twice) when shuffling. */
export function nextOf(pool: readonly string[], current: string | undefined, shuffle: boolean, rnd = Math.random): string | null {
  if (!pool.length) return null;
  if (!shuffle) return pool[(pool.indexOf(current ?? "") + 1) % pool.length];
  const others = pool.filter((s) => s !== current);
  return others.length ? others[Math.floor(rnd() * others.length)] : pool[0];
}
export const rotateMs = (v: "5" | "15" | "60" | "shuffle") => (v === "shuffle" ? 15 : Number(v)) * 60_000;
/** Put the next picture of the installed packs on the theme. */
export function rotateWallpaper(shuffle: boolean) {
  const d = useDraft.getState().draft, cur = d.assets.find((a) => a.id === d.displays[0].wallpaper.asset)?.sha256;
  const sha = nextOf(poolOf(useWallPacks.getState().packs), cur, shuffle), p = sha && usePictures.getState().items.find((x) => x.sha256 === sha);
  if (p) useDraft.getState().edit((x) => setWallpaperTo(x, assetOf(p)));
}
