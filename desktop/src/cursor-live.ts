import { drawCursor, hotOf, loopOf, moves, type CursorShape, type PackId } from "./cursor-packs";

/*
 * A cursor pack, live on a page: every <canvas data-shape> inside a box plays its shape, and a mouse over the box becomes the pack, so you
 * try it before you get it. Plain DOM, because the app's Marketplace and Qloudy Verse both use it (cursor-face.tsx, verse/cursors.ts).
 * A shape's frames are drawn once each, a few at a time, so a page full of packs never stutters, and nothing plays out of sight.
 */
const N = 24, AT_ONCE = 3, kept = new Map<string, (HTMLCanvasElement | undefined)[]>(), worn = new Map<string, string>();
let budget = AT_ONCE;
const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const frameAt = (pack: PackId, now: number) => Math.floor((((now / 1000) % loopOf(pack)) / loopOf(pack)) * N) % N;

/** One frame, from what's drawn already or drawn now. Undefined when this turn has drawn enough. */
function frame(pack: PackId, shape: CursorShape, px: number, i: number, must = false) {
  const key = `${pack} ${shape} ${px}`, all = kept.get(key) ?? []; kept.set(key, all);
  if (all[i] || (!must && budget <= 0)) return all[i];
  const c = document.createElement("canvas"), g = c.getContext("2d");
  if (!g) return undefined;
  budget--; c.width = c.height = px; drawCursor(g, pack, shape, px, i / N);
  return (all[i] = c);
}
/** The CSS that makes the real mouse pointer this frame. The frame before stays as the second choice, so a slow one never blinks. */
function pointer(pack: PackId, shape: CursorShape, i: number, before: string) {
  const dense = Math.min(3, Math.max(1, Math.ceil(devicePixelRatio || 1))), key = `${pack} ${shape} ${i} ${dense}`;
  let url = worn.get(key);
  if (!url) {
    const c = frame(pack, shape, 32 * dense, i, true);
    if (!c) return null;
    url = `url("${c.toDataURL()}")`; worn.set(key, url);
    new Image().src = url.slice(5, -2);
  }
  const [x, y] = hotOf(pack, shape), now = dense > 1 ? `image-set(${url} ${dense}x) ${x} ${y}` : `${url} ${x} ${y}`;
  return { now, css: `${now}, ${before && before !== now ? `${before}, ` : ""}default` };
}

/** Starts a box; what it returns stops it. */
export function liven(box: HTMLElement, pack: PackId): () => void {
  const pics = [...box.querySelectorAll<HTMLCanvasElement>("canvas[data-shape]")], seen = new Set<Element>(), shown = new Map<Element, HTMLCanvasElement>();
  let raf = 0, over: CursorShape | null = null, last = "", at = -1;
  const draw = (c: HTMLCanvasElement, i: number, must = false) => {
    const shape = c.dataset.shape as CursorShape, px = Math.min(256, Math.max(16, Math.round((c.clientWidth || 64) * Math.min(2, devicePixelRatio || 1)))), f = frame(pack, shape, px, i, must);
    if (!f || shown.get(c) === f) return;
    if (c.width !== px) c.width = c.height = px; else c.getContext("2d")?.clearRect(0, 0, px, px);
    c.getContext("2d")?.drawImage(f, 0, 0); shown.set(c, f);
  };
  const wear = (i: number) => {
    const p = over && pointer(pack, over, i, last);
    if (p) { box.style.cursor = p.css; last = p.now; }
  };
  const turn = (now: number) => {
    raf = 0; budget = AT_ONCE;
    const i = still() ? 7 : frameAt(pack, now);
    if (i !== at) {
      at = i;
      for (const c of pics) if (seen.has(c) && moves(c.dataset.shape as CursorShape)) draw(c, i);
      if (over && moves(over)) wear(i);
    }
    go();
  };
  const go = () => { if (!raf && !still() && (over || pics.some((c) => seen.has(c) && moves(c.dataset.shape as CursorShape)))) raf = requestAnimationFrame(turn); };
  const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((all) => {
    for (const e of all) if (e.isIntersecting) { seen.add(e.target); draw(e.target as HTMLCanvasElement, moves((e.target as HTMLCanvasElement).dataset.shape as CursorShape) ? 7 : 0, true); } else seen.delete(e.target);
    go();
  }, { rootMargin: "80px" });
  for (const c of pics) if (io) io.observe(c); else draw(c, 7, true);
  const enter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const s = ((e.target as Element).closest<HTMLElement>("[data-shape]")?.dataset.shape ?? "arrow") as CursorShape;
    if (s !== over) { over = s; last = ""; wear(Math.max(0, at)); go(); }
  };
  const leave = () => { over = null; box.style.cursor = ""; };
  box.addEventListener("pointerover", enter); box.addEventListener("pointerleave", leave);
  return () => { cancelAnimationFrame(raf); io?.disconnect(); box.removeEventListener("pointerover", enter); box.removeEventListener("pointerleave", leave); };
}
