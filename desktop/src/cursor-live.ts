import { drawCursor, framesOf, hotOf, loopOf, moves, type CursorShape, type PackId } from "./cursor-packs";
import { MEMORY } from "./cursor-kit";

/*
 * A cursor pack, live on a page: every <canvas data-shape> inside a box plays its shape, and a mouse over the box becomes the pack, so you
 * try it before you get it. Plain DOM, because the app's Marketplace and Qloudy Verse both use it (cursor-face.tsx, verse/cursors.ts).
 * A shape shows one still picture first and plays once its whole loop is there. Loops are drawn one after the other, in a worker where the
 * page may have one and otherwise a few milliseconds at a time, so a page full of packs never stutters. Nothing plays out of sight.
 */
type Pic = HTMLCanvasElement | ImageBitmap;
/** One shape at one size. `pose` is the frame it shows when it can't move, `todo` the frames nobody has drawn yet, and `left` how many aren't here yet. */
type Loop = { key: string; pack: PackId; shape: CursorShape; px: number; pose: number; many: number; pics: Pic[]; todo: number[]; left: number; seen: number; then: Set<() => void> };
const SLICE = 6, ROOM = 120_000_000, loops = new Map<string, Loop>(), line = new Set<Loop>(), worn = new Map<string, string>();
let team: { w: Worker; on?: Loop; busy: [Loop, number][] }[] = [], mine: Loop | undefined, slice = 0, held = 0, scrolled = -1000;
if (typeof addEventListener !== "undefined") addEventListener("scroll", () => { scrolled = performance.now(); }, { capture: true, passive: true });
const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const frameAt = (pack: PackId, now: number) => Math.floor((((now / 1000) % loopOf(pack)) / loopOf(pack)) * framesOf(pack)) % framesOf(pack);
const poseOf = (pack: PackId) => Math.round(framesOf(pack) * 0.3);

/** Have the frames drawn by workers, for a page whose rules allow them. If one fails, the page draws by itself again. */
export function elsewhere(make: () => Worker) {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return;
  const made: Worker[] = [];
  try { for (let i = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) >> 1)); i > 0; i--) made.push(make()); } catch { for (const w of made) w.terminate(); return; }
  team = made.map((w) => {
    const one: (typeof team)[number] = { w, busy: [] };
    one.w.onmessage = ({ data }: MessageEvent<ImageBitmap>) => { const [l, i] = one.busy.shift()!; done(l, i, data); hand(); };
    one.w.onerror = () => { const back = team.flatMap((m) => { m.w.terminate(); return m.busy; }); team = []; for (const [l, i] of back.reverse()) { l.todo.unshift(i); if (l.seen) line.add(l); } hand(); };
    return one;
  });
}
function loopFor(pack: PackId, shape: CursorShape, px: number): Loop {
  const key = `${pack} ${shape} ${px}`, many = moves(shape) ? framesOf(pack) : 1, pose = many > 1 ? poseOf(pack) : 0;
  const l = loops.get(key) ?? { key, pack, shape, px, pose, many, pics: [], todo: [pose, ...Array.from({ length: many }, (_, i) => i).filter((i) => i !== pose)], left: many, seen: 0, then: new Set() };
  loops.delete(key); loops.set(key, l); // the one wanted last goes last, and is let go last
  return l;
}
const bytes = (l: Loop) => l.px * l.px * 4, letGo = (p: Pic) => { if ("close" in p) p.close(); };
function done(l: Loop, i: number, pic: Pic) {
  if (loops.get(l.key) !== l) return letGo(pic);
  l.pics[i] = pic; l.left--; held += bytes(l);
  if (i === l.pose) for (const f of l.then) f();
  for (const old of loops.values()) { if (held <= ROOM) break; if (!old.seen) { loops.delete(old.key); held -= bytes(old) * (old.many - old.left); old.pics.forEach(letGo); } }
}
/** Whose turn it is: whatever shows nothing yet, then loop by loop, as the frames of one share most of their work. */
function next(on: Loop | undefined, onlyFirst: boolean): Loop | undefined {
  for (const l of line) if (l.todo.length === l.many) return l;
  if (onlyFirst || (on && line.has(on))) return onlyFirst ? undefined : on;
  for (const l of line) if (!team.some((m) => m.on === l)) return l;
}
const take = (l: Loop) => { const i = l.todo.shift()!; if (!l.todo.length) line.delete(l); return i; };
/** Give out the next pictures: two to a worker, or as many as fit in this slice. While you scroll, only what shows nothing yet. */
function hand() {
  const calm = still();
  for (const m of team) for (let l; m.busy.length < 2 && (l = next(m.on, calm)); ) { const i = take(l); m.on = l; m.busy.push([l, i]); m.w.postMessage([l.pack, l.shape, l.px, i / framesOf(l.pack)]); }
  if (team.length || slice || !next(mine, calm)) return;
  slice = requestAnimationFrame(() => {
    slice = 0; const from = performance.now();
    try { for (let l; performance.now() - from < SLICE && (l = next(mine, calm || from - scrolled < 150)); ) { const i = take(l), c = drawNow(l.pack, l.shape, l.px, i); mine = l; if (c) done(l, i, c); } }
    finally { hand(); } // a pack this browser can't draw doesn't hold up the others
  });
}
function drawNow(pack: PackId, shape: CursorShape, px: number, i: number) {
  const c = document.createElement("canvas"), g = c.getContext("2d", MEMORY) as CanvasRenderingContext2D | null;
  if (!g) return null;
  c.width = c.height = px; drawCursor(g, pack, shape, px, i / framesOf(pack), Math.max(96, px));
  return c;
}
/** The CSS that makes the real mouse pointer this frame. The frame before stays as the second choice, so a slow one never blinks. */
function pointer(pack: PackId, shape: CursorShape, i: number, before: string) {
  const dense = Math.min(3, Math.max(1, Math.ceil(devicePixelRatio || 1))), key = `${pack} ${shape} ${i} ${dense}`;
  let url = worn.get(key);
  if (!url) {
    const c = drawNow(pack, shape, 32 * dense, i);
    if (!c) return null;
    url = `url("${c.toDataURL()}")`; worn.set(key, url);
    new Image().src = url.slice(5, -2);
  }
  const [x, y] = hotOf(pack, shape), now = dense > 1 ? `image-set(${url} ${dense}x) ${x} ${y}` : `${url} ${x} ${y}`;
  return { now, css: `${now}, ${before && before !== now ? `${before}, ` : ""}default` };
}

/** Starts a box; what it returns stops it. */
export function liven(box: HTMLElement, pack: PackId): () => void {
  const pics = [...box.querySelectorAll<HTMLCanvasElement>("canvas[data-shape]")], seen = new Map<HTMLCanvasElement, { l: Loop; hear: () => void }>(), shown = new Map<Element, Pic>();
  let raf = 0, over: CursorShape | null = null, last = "", at = -1, sized = 0;
  const wide = (c: HTMLCanvasElement) => Math.min(256, Math.max(16, Math.round((c.clientWidth || 64) * Math.min(2, devicePixelRatio || 1))));
  const paint = (c: HTMLCanvasElement, l: Loop) => {
    const f = l.pics[l.left || l.many === 1 ? l.pose : Math.max(0, at)];
    if (!f || shown.get(c) === f) return;
    if (c.width !== l.px) c.width = c.height = l.px; else c.getContext("2d")?.clearRect(0, 0, l.px, l.px);
    c.getContext("2d")?.drawImage(f, 0, 0); shown.set(c, f);
  };
  const on = (c: HTMLCanvasElement) => {
    if (seen.has(c)) return;
    const l = loopFor(pack, c.dataset.shape as CursorShape, wide(c)), hear = () => paint(c, l);
    seen.set(c, { l, hear }); l.seen++; l.then.add(hear); if (l.todo.length) line.add(l);
    hear();
  };
  const off = (c: HTMLCanvasElement) => {
    const s = seen.get(c);
    if (s) { seen.delete(c); s.l.then.delete(s.hear); if (!--s.l.seen) line.delete(s.l); }
  };
  const wear = (i: number) => {
    const p = over && pointer(pack, over, i, last);
    if (p) { box.style.cursor = p.css; last = p.now; }
  };
  const turn = (now: number) => {
    raf = 0;
    const i = still() ? poseOf(pack) : frameAt(pack, now);
    if (i !== at) {
      at = i;
      for (const [c, { l }] of seen) if (l.many > 1) paint(c, l);
      if (over && moves(over)) wear(i);
    }
    go();
  };
  const go = () => { if (!raf && !still() && (over || [...seen.values()].some((s) => s.l.many > 1))) raf = requestAnimationFrame(turn); };
  const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((all) => { for (const e of all) (e.isIntersecting ? on : off)(e.target as HTMLCanvasElement); hand(); go(); }, { rootMargin: "80px" });
  for (const c of pics) if (io) io.observe(c); else on(c);
  hand(); // once they're all in line, so each shows something before any plays
  const resize = () => { clearTimeout(sized); sized = window.setTimeout(() => { for (const [c, { l }] of [...seen]) if (wide(c) !== l.px) { off(c); on(c); } hand(); }, 200); };
  const enter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const s = ((e.target as Element).closest<HTMLElement>("[data-shape]")?.dataset.shape ?? "arrow") as CursorShape;
    if (s !== over) { over = s; last = ""; wear(Math.max(0, at)); go(); }
  };
  const leave = () => { over = null; box.style.cursor = ""; };
  box.addEventListener("pointerover", enter); box.addEventListener("pointerleave", leave); addEventListener("resize", resize);
  return () => { cancelAnimationFrame(raf); clearTimeout(sized); io?.disconnect(); pics.forEach(off); removeEventListener("resize", resize); box.removeEventListener("pointerover", enter); box.removeEventListener("pointerleave", leave); };
}
