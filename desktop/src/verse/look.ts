import { SIZE, tensorOf, unit } from "./eye";

/*
 * Searching Qloudy Verse with a picture (scripts/verse.mjs, the look page). A small model (TinyCLIP, MIT) turns a picture into 512 numbers,
 * here in the browser (eye-worker.ts), and the library's pictures were turned into theirs beforehand (scripts/verse-pictures.mjs). The nearest ones are the
 * ones that look alike. The picture you search with never leaves the page.
 */
type Part = { x: number; y: number; w: number; h: number }; // in parts of the picture, 0 to 1
const WHOLE: Part = { x: 0, y: 0, w: 1, h: 1 };

/** The library's numbers, each picture seen four ways: whole, middle, left and right. */
export const readEye = (kept: Record<string, string[]>) =>
  Object.fromEntries(Object.entries(kept).map(([id, views]) => [id, views.map((v) => unit(new Int8Array(Uint8Array.from(atob(v), (c) => c.charCodeAt(0)).buffer)))]));
/** Ids with the most alike first: each picture counts with the view of it that's nearest. */
export function nearest(views: Record<string, Float32Array[]>, to: Float32Array): string[] {
  const how = (v: Float32Array) => v.reduce((s, x, i) => s + x * to[i], 0);
  return Object.entries(views).map(([id, vs]) => [id, Math.max(...vs.map(how))] as const).sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

type Rgb = [number, number, number];
/** A colour in Oklab, where the distance between two is how different they look. */
const lab = (c: Rgb): Rgb => {
  const [r, g, b] = c.map((x) => (x / 255 <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4));
  const [l, m, s] = [0.4122 * r + 0.5363 * g + 0.0515 * b, 0.2119 * r + 0.6807 * g + 0.1074 * b, 0.0883 * r + 0.2817 * g + 0.63 * b].map(Math.cbrt);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
};
const apart = (a: Rgb, b: Rgb) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
/** Up to five colours that tell a picture apart, the biggest area first, as the library's own were picked (scripts/paint-library.mjs). */
export function paletteOf(px: ArrayLike<number>): Rgb[] {
  const seen = new Map<string, number[]>();
  for (let i = 0; i < px.length; i += 4) {
    const k = `${px[i] >> 5},${px[i + 1] >> 5},${px[i + 2] >> 5}`, s = seen.get(k) ?? [0, 0, 0, 0];
    seen.set(k, [s[0] + 1, s[1] + px[i], s[2] + px[i + 1], s[3] + px[i + 2]]);
  }
  const all = [...seen.values()].map(([n, ...c]) => ({ c: c.map((x) => Math.round(x / n)) as Rgb, n: n * (1 + (Math.max(...c) - Math.min(...c)) / n / 40) })).sort((a, b) => b.n - a.n), out: Rgb[] = [];
  for (const far of [70, 40]) for (const { c } of all) if (out.length < 5 && !out.some((o) => o === c || Math.hypot(o[0] - c[0], o[1] - c[1], o[2] - c[2]) < far)) out.push(c);
  return out;
}
/** Ids with the colours nearest to these first. The first colour fills most of the picture, so it counts most. */
export function sameColours(pictures: { id: string; colours: string[] }[], mine: Rgb[]): string[] {
  const say = (from: Rgb[], to: Rgb[]) => from.reduce((s, c, i) => s + Math.min(...to.map((x) => apart(c, x))) / (i + 1), 0);
  return pictures.map((p) => { const own = p.colours.map(rgb); return [p.id, say(mine, own) + say(own, mine)] as const; }).sort((a, b) => a[1] - b[1]).map(([id]) => id);
}

const SHOWN = 9;
export function start() {
  const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!, wall = $("#main .wall"), tiles = new Map([...wall.children].map((li) => [(li as HTMLElement).dataset.id!, li as HTMLElement]));
  const pictures = JSON.parse($("#pictures").textContent!) as { id: string; colours: string[] }[], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const drop = $(".drop"), input = $<HTMLInputElement>(".drop input"), stage = $(".stage"), img = $<HTMLImageElement>(".stage img"), box = $(".box"), tools = $(".tools"), hint = $(".hint"), found = $(".found"), title = $(".look-out h2"), whole = $<HTMLButtonElement>("[data-do=whole]");
  const tell = (s: string) => { hint.hidden = !s; hint.textContent = s; };
  let part = WHOLE, by = "look", from = "", url = "", turn = 0;

  let views: ReturnType<typeof readEye> | null = null, worker: Worker | null = null, queue: Promise<unknown> = Promise.resolve();
  const library = async () => (views ??= readEye(await (await fetch("/verse/eye.json")).json()));
  /** The picture's 512 numbers, one picture after the other. After a failure the next search starts afresh. */
  const look = (px: Float32Array) => {
    const one = queue.then(async () => {
      const w = (worker ??= new Worker(new URL("./eye-worker.ts", import.meta.url), { type: "module" }));
      return new Promise<Float32Array>((ok, no) => { w.onmessage = ({ data }) => (typeof data === "string" ? no(new Error(data)) : ok(data)); w.onerror = (e) => no(new Error(e.message)); w.postMessage(px); });
    }).catch((e) => { worker?.terminate(); worker = null; throw e; });
    queue = one.catch(() => {});
    return one;
  };

  const pixels = (wide: number, high: number) => {
    const c = document.createElement("canvas"), pen = c.getContext("2d", { willReadFrequently: true })!, { naturalWidth: W, naturalHeight: H } = img;
    c.width = wide; c.height = high; pen.imageSmoothingQuality = "high"; pen.fillStyle = "#fff"; pen.fillRect(0, 0, wide, high);
    pen.drawImage(img, part.x * W, part.y * H, Math.max(1, part.w * W), Math.max(1, part.h * H), 0, 0, wide, high);
    return pen.getImageData(0, 0, wide, high).data;
  };
  const search = async () => {
    const mine = ++turn, colours = paletteOf(pixels(64, 36));
    $(".tools .own").replaceChildren(...colours.map((c) => { const s = document.createElement("span"); s.style.background = `rgb(${c})`; return s; }));
    let order: string[];
    if (by === "colour") order = sameColours(pictures, colours);
    else {
      const known = from && part === WHOLE; // one of ours: its numbers are in the list
      if (!worker && !known) tell("Getting the picture search ready. That's about 13 MB, only the first time.");
      try {
        const seen = known ? (await library())[from][0] : await look(tensorOf(pixels(SIZE, SIZE)));
        if (mine !== turn) return;
        order = nearest(await library(), seen);
      } catch (e) { console.warn("picture search:", e); if (mine === turn) tell("The picture search couldn't start here. Check your connection, or match by its colours instead."); return; }
    }
    if (mine !== turn) return;
    tell(part === WHOLE ? "Draw a box around the part you mean." : "Only the part in the box counts. Draw another, or go back to the whole picture.");
    const best = order.filter((id) => id !== from && tiles.has(id)).slice(0, SHOWN).map((id) => tiles.get(id)!);
    const put = () => {
      title.textContent = by === "colour" ? "The closest in colour" : part === WHOLE ? "The most alike" : "The most like that part";
      for (const li of tiles.values()) li.hidden = true;
      for (const li of best) { li.hidden = false; wall.append(li); }
    };
    if (document.startViewTransition && !calm) document.startViewTransition(put).ready.catch(() => {}); else put();
    found.textContent = `${best.length} pictures, the closest first.`;
  };

  const draw = () => {
    box.classList.toggle("on", part !== WHOLE); whole.disabled = part === WHOLE;
    Object.assign(box.style, { left: `${part.x * 100}%`, top: `${part.y * 100}%`, width: `${part.w * 100}%`, height: `${part.h * 100}%` });
  };
  const open = async (src: string, id = "") => {
    const was = url;
    url = src.startsWith("blob:") ? src : ""; from = id; img.src = src;
    if (was) URL.revokeObjectURL(was);
    try { await img.decode(); } catch { drop.hidden = false; stage.hidden = tools.hidden = true; return tell("This browser can't open that picture. Try a JPEG, PNG or WebP."); }
    drop.hidden = true; stage.hidden = tools.hidden = false; part = WHOLE; draw(); void search();
  };
  const take = (files: FileList | undefined | null) => {
    const f = [...(files ?? [])].find((x) => x.type.startsWith("image/"));
    if (f) void open(URL.createObjectURL(f)); else if (files?.length) tell("That isn't a picture.");
  };
  input.onchange = () => { take(input.files); input.value = ""; };
  document.addEventListener("paste", (e) => take(e.clipboardData?.files));
  document.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  document.addEventListener("dragleave", (e) => { if (!e.relatedTarget) drop.classList.remove("over"); });
  document.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); take(e.dataTransfer?.files); });

  // a box drawn with a finger, a pen or the mouse
  const clamp = (n: number, hi = 1) => Math.min(hi, Math.max(0, n));
  stage.onpointerdown = (e) => {
    if (e.button) return;
    e.preventDefault(); stage.setPointerCapture(e.pointerId);
    const r = stage.getBoundingClientRect(), at = (p: PointerEvent) => [clamp((p.clientX - r.left) / r.width), clamp((p.clientY - r.top) / r.height)], [x0, y0] = at(e), was = part;
    stage.onpointermove = (m) => { const [x, y] = at(m); part = { x: Math.min(x0, x), y: Math.min(y0, y), w: Math.abs(x - x0), h: Math.abs(y - y0) }; draw(); };
    stage.onpointerup = stage.onpointercancel = (u) => {
      stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
      if (u.type === "pointercancel" || part.w * r.width < 16 || part.h * r.height < 16) part = was; // a tap, not a box
      draw(); if (part !== was) void search();
    };
  };
  let later = 0;
  box.onkeydown = (e) => {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? [0, 0];
    if (!dx && !dy) return;
    e.preventDefault();
    const p = part === WHOLE ? { x: 0.25, y: 0.25, w: 0.5, h: 0.5 } : part, size = (n: number, d: number, at: number) => Math.min(1 - at, Math.max(0.08, n + d * 0.04));
    part = e.shiftKey ? { ...p, w: size(p.w, dx, p.x), h: size(p.h, dy, p.y) } : { ...p, x: clamp(p.x + dx * 0.04, 1 - p.w), y: clamp(p.y + dy * 0.04, 1 - p.h) };
    draw(); clearTimeout(later); later = window.setTimeout(() => void search(), 350);
  };
  const ways = [...document.querySelectorAll<HTMLButtonElement>("[data-by]")];
  for (const b of ways) b.onclick = () => { by = b.dataset.by!; for (const o of ways) o.setAttribute("aria-pressed", String(o === b)); void search(); };
  whole.onclick = () => { part = WHOLE; draw(); void search(); };
  $("[data-do=other]").onclick = () => input.click();
  // one of ours to start from: until there's a picture, its tile searches here instead of opening its page
  const ours = (id: string) => { if (tiles.has(id)) void open(`/library/small/${id}.webp`, id); };
  wall.addEventListener("click", (e) => {
    const li = (e.target as HTMLElement).closest("li");
    if (!li || drop.hidden || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); ours(li.dataset.id!); scrollTo({ top: 0 });
  });
  ours(new URLSearchParams(location.search).get("picture") ?? "");
}
