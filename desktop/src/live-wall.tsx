import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { create } from "zustand";
import { AWAKE, isAway } from "./away";
import { PREMIUM_TEMPLATES, TEMPLATES, type Theme } from "./schema/theme";
import { lite } from "./prefs";
import { COMMON, SCENES, VERT, type SceneKind } from "./live-scenes";
import { fxScene, fxWords, isFx, liveOf, type Fx } from "./live-fx";
import { shippedWall } from "./pictures";

/*
 * Living wallpapers: a WebGL scene drawn over a template's own picture (rain on Midnight City, northern lights on Study OS...).
 * The scene is keyed to the picture itself, so the theme file carries nothing new: your own picture, or a template picture
 * set to anything but Fill, simply stays still. Only big previews move (the page preview and View full size); the small
 * template cards never open a WebGL context. No WebGL or a shader error: the canvas is hidden and the picture stays. A lost context
 * (sleep, a driver reset, a screen change) hides it too, and the scene starts again on a fresh canvas a second later.
 */
const SCENE_OF: Record<string, SceneKind> = { "midnight-city": "midnight", "cloud-nine": "cloud", "lofi-room": "lofi", "ink-paper": "ink", "study-os": "dawn", "arena": "arena", "catppuccin-mocha": "mocha", "cumulus": "cumulus", "attic-rain": "attic" };
const BY_PICTURE = new Map([...TEMPLATES, ...PREMIUM_TEMPLATES].flatMap((t) => {
  const a = t.assets.find((x) => x.id === t.displays[0].wallpaper.asset), k = SCENE_OF[t.metadata.id];
  return a && k ? [[a.sha256, k] as const] : [];
}));

/** A template's own scene, or what moves in a library picture (live-fx.ts). */
export type Scene = SceneKind | Fx;
/** The scene for this theme's wallpaper, if its picture is one of the templates' or a live one from the library, and it fills the screen. */
export function sceneOf(t: Theme): Scene | null {
  const w = t.displays[0].wallpaper, a = t.assets.find((x) => x.id === w.asset);
  return a && w.fit === "cover" ? BY_PICTURE.get(a.sha256) ?? liveOf(a.sha256) : null;
}

/** What each scene does, in a few words for the Motion switch. */
export const SCENE_WORDS: Record<SceneKind, string> = {
  midnight: "Rain falls and the neon signs flicker.",
  cloud: "Clouds drift, stars twinkle, and now and then a meteor.",
  lofi: "A breeze moves the plants and dust floats in the sunbeam.",
  ink: "Mist drifts through the valleys and birds cross the sky.",
  dawn: "Northern lights ripple over the lake.",
  arena: "A pulse runs across the arena floor in your accent colour.",
  mocha: "Stars twinkle, the lake ripples, and the cabin window flickers.",
  cumulus: "Clouds drift past, and the light turns golden in the evening.",
  attic: "Rain runs down the glass, the string lights glow, and the cat breathes in its sleep.",
};

export const sceneWords = (k: Scene) => (isFx(k) ? fxWords(k) : SCENE_WORDS[k]);

/* ---------- the Motion switch: an app setting, not part of the theme ---------- */
const KEY = "live-wallpaper";
const readOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const useLive = create<{ on: boolean; set: (on: boolean) => void }>((set) => ({
  on: readOn(),
  set: (on) => { set({ on }); try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* blocked storage: it still applies now */ } },
}));

/** The live wallpaper on the real desktop too (part-windows.tsx, DeskWindow). Off until you turn it on, and for this PC only. */
const DESK_KEY = "qloudui.desk.live";
export const readDeskLive = () => { try { return localStorage.getItem(DESK_KEY) === "on"; } catch { return false; } };
export const useDeskLive = create<{ on: boolean; set: (on: boolean) => void }>((set) => ({
  on: readDeskLive(),
  set: (on) => { set({ on }); try { localStorage.setItem(DESK_KEY, on ? "on" : "off"); } catch { /* blocked storage: the desk's window can't hear of it, so it stays off */ } },
}));
// the desk's own window hears the Motion switch from the main one
addEventListener("storage", (e) => { if (e.key === KEY) useLive.setState({ on: readOn() }); });

// battery saver isn't exposed to web pages; a laptop on battery under 20% is the closest sign there is
type Battery = { charging: boolean; level: number; addEventListener: (k: string, f: () => void) => void };
let low = false;
const lowListeners = new Set<() => void>();
const nav = typeof navigator === "object" ? (navigator as { getBattery?: () => Promise<Battery> }) : {};
nav.getBattery?.().then((b) => {
  const read = () => { low = !b.charging && b.level <= 0.2; lowListeners.forEach((f) => f()); };
  read();
  b.addEventListener("chargingchange", read);
  b.addEventListener("levelchange", read);
}).catch(() => {});

/** Why the scene is held still, in words, or "" when it may move. The order is the order a person would look for the cause. */
export function stillReason(s: { on: boolean; reduced: boolean; lite: boolean; low: boolean }) {
  if (!s.on) return "Motion is off.";
  if (s.reduced) return "Held still because your system is set to reduce motion.";
  if (s.lite) return "Held still because Light effects is on in Settings.";
  if (s.low) return "Held still while the battery is low.";
  return "";
}

// reduced motion and Light effects can change while the app runs: both are watched, not read once
function watch(f: () => void) {
  const mq = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (mq?.addEventListener) mq.addEventListener("change", f); else mq?.addListener?.(f); // older WebViews only have addListener
  const mo = new MutationObserver(f);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lite"] });
  lowListeners.add(f);
  return () => { if (mq?.removeEventListener) mq.removeEventListener("change", f); else mq?.removeListener?.(f); mo.disconnect(); lowListeners.delete(f); };
}
const snap = () => `${typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0}${lite() ? 1 : 0}${low ? 1 : 0}`;
/** "" when the scene may move, or why it is held still. */
export function useStillReason() {
  const on = useLive((s) => s.on), env = useSyncExternalStore(watch, snap, snap);
  return stillReason({ on, reduced: env[0] === "1", lite: env[1] === "1", low: env[2] === "1" });
}

/** How golden the light is, 0 (day) to 1: it comes in over the hour and a half before sunset, and goes over the one after sunrise.
 *  shortcut: the sun's times come from the date alone, set for southern Europe (June 5:24 to 20:42, December 7:30 to 16:42); ask for
 *  a place if people far north or near the equator want it exact. */
export function eveningAt(d: Date) {
  const y = d.getFullYear(), off = (m: number) => new Date(y, m, 1).getTimezoneOffset();
  const day = (d.getTime() - new Date(y, 0, 1).getTime()) / 864e5, south = off(0) < off(6); // summer time in January: the seasons are swapped
  const summer = Math.cos((2 * Math.PI * (day - 172)) / 365) * (south ? -1 : 1), h = d.getHours() + d.getMinutes() / 60;
  const gold = h >= 12 ? (h - (18.7 + 2 * summer)) / 1.5 + 1 : 1 - (h - (6.45 - 1.05 * summer)) / 1.5;
  return Math.min(1, Math.max(0, gold));
}

/** Previews narrower than this are thumbnails: they stay still and never open a WebGL context (browsers allow about 16). */
export const MIN_WIDTH = 360;

const hueOf = (hex: string) => {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
  if (!m) return 0.25;
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  if (!d) return 0.25;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return ((h / 6) + 1) % 1;
};

/** Drawn as the preview's first layer, under the clock, the dock and the shell. */
/** scene and min: to show a picture that isn't the theme's yet, also smaller. paused: hidden and still, for now. */
export function LiveWall({ t, url, scene, min = MIN_WIDTH, paused = false }: { t: Theme; url: string | null; scene?: Scene | null; min?: number; paused?: boolean }) {
  const kind = scene === undefined ? sceneOf(t) : scene, box = useRef<HTMLDivElement>(null), [big, setBig] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(([e]) => setBig(e.contentRect.width >= min));
    ro.observe(el);
    return () => ro.disconnect();
  }, [min]);
  const why = useStillReason(), base = `${kind} ${url}`;
  // the graphics chip resets after sleep, a driver update or a screen change, and takes the scene's context with it: start it
  // again on a fresh canvas once the chip is back. A few losses in a row means a driver that keeps failing: then it stays still
  // rather than loop. Only recent losses count, so an app left open for weeks still comes back after every sleep.
  const [lost, setLost] = useState({ of: "", n: 0, at: [] as number[] }), tries = lost.of === base ? lost.n : 0;
  const recent = lost.of === base ? lost.at : [];
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const again = () => {
    const at = [...recent.filter((x) => Date.now() - x < RESTART_WINDOW_MS), Date.now()];
    if (at.length > RESTARTS) return;
    // after sleep the window is often still hidden: wait until it shows, as a hidden scene would only build and sit there
    const start = () => (document.hidden ? document.addEventListener("visibilitychange", start, { once: true }) : setLost({ of: base, n: tries + 1, at }));
    clearTimeout(timer.current); timer.current = window.setTimeout(start, RESTART_MS);
  };
  return (
    <div ref={box} aria-hidden data-live={kind ?? undefined} className="pointer-events-none absolute inset-0" style={{ contain: "strict" }}>
      {kind && big && url && <SceneCanvas key={`${base} ${tries}`} kind={kind} url={url} hue={hueOf(t.designTokens.color.accent ?? "")} moving={!why && !paused} onLost={again} retry={tries > 0} />}
    </div>
  );
}

/*
 * A scene starts once the switch that brought it has painted and the new wallpaper has spread out (560 ms, preview-motion.ts).
 * A WebGL context and its shaders take 50 to 150 ms to make, and React runs effects before a click's first frame, so starting
 * at once held up every template switch and the first screen. The still picture shows meanwhile; the scene fades in over it.
 */
export const SCENE_START_MS = 600;
/** After a lost context: wait this long for the graphics chip to come back, then start again, at most this many times per wallpaper. */
export const RESTART_MS = 1000, RESTARTS = 3, RESTART_WINDOW_MS = 60_000;

function SceneCanvas({ kind, url, hue, moving, onLost, retry }: { kind: Scene; url: string; hue: number; moving: boolean; onLost: () => void; retry: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), api = useRef<{ setMoving: (m: boolean) => void; setHue: (h: number) => void } | null>(null);
  const now = useRef({ hue, moving });
  now.current = { hue, moving }; // read when the scene starts, as either may change while it waits
  const lostRef = useRef(onLost); lostRef.current = onLost;
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    let ctl: ReturnType<typeof mount> | undefined;
    const wait = setTimeout(() => {
      ctl = mount(c, kind, url, now.current.hue, now.current.moving, () => lostRef.current());
      api.current = ctl;
      if (!ctl && retry) lostRef.current(); // a restart that found the chip not back yet tries again, within the same limit
    }, SCENE_START_MS);
    return () => {
      clearTimeout(wait);
      api.current = null;
      if (ctl) ctl.stop();
      // give the context back once the canvas is gone, also one that was lost (getContext hands back the one it made)
      if (ctl !== undefined) setTimeout(() => { if (!c.isConnected) c.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext(); });
    };
  }, [kind, url, retry]);
  useEffect(() => { api.current?.setMoving(moving); }, [moving]);
  useEffect(() => { api.current?.setHue(hue); }, [hue]);
  return <canvas ref={cv} className="absolute inset-0 size-full" style={{ opacity: 0, transition: "opacity 400ms ease-out" }} />;
}

/*
 * Shaders are built without waiting on them. Asking a driver whether a program linked blocks until it has, which froze the
 * page for up to 6 s on a first switch (docs/research/performance-audit.md in the crackedui repo). So the program is
 * started here, and mount() checks once a frame, through KHR_parallel_shader_compile, whether the driver has finished,
 * showing the still picture meanwhile. Without that extension it asks on the next frame, after the switch has painted.
 */
function startBuild(gl: WebGLRenderingContext, frag: string) {
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, COMMON + frag), p = gl.createProgram()!;
  gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
  return { p, v, f };
}

/** A 4K picture takes 33 MB on the graphics chip, and the scene is drawn at 1920 at most: it gets a smaller copy. */
type Pic = HTMLImageElement | ImageBitmap;
const sizeOf = (img: Pic) => ("naturalWidth" in img ? [img.naturalWidth, img.naturalHeight] : [img.width, img.height]);
function small(img: Pic) {
  const [w, h] = sizeOf(img);
  if (w <= 2048) return img;
  const c = document.createElement("canvas");
  c.width = 1920; c.height = Math.round((1920 * h) / w);
  c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** Nobody is looking: the window is hidden, or the app rests (away.ts). */
const unseen = () => document.hidden || isAway();

/** Starts the scene on this canvas. Held still, the canvas fades out and the picture under it shows. While you use another app it
 *  stops on its last frame: drawing it all day behind other windows made the whole PC slower. */
export function mount(cv: HTMLCanvasElement, kind: Scene, url: string, hue: number, moving: boolean, lost: () => void) {
  const def: { tex?: boolean; evening?: string; res?: number; over?: true; frag: string } = isFx(kind) ? fxScene(kind) : SCENES[kind];
  const gl = cv.getContext("webgl", { antialias: false, alpha: !!def.over, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const par = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null;
  const b = startBuild(gl, def.frag);
  let loc: Record<string, WebGLUniformLocation | null> = {}, buf: WebGLBuffer | null = null, pending = 0;
  const texs: WebGLTexture[] = [];
  let built = false, pictured = !def.tex, dusk: boolean | null = def.evening ? null : false, ready = false, imgW = 16, imgH = 9, raf = 0, nap = 0, dead = false, out = false, u1 = 0, scrolled = 0;
  const t0 = performance.now();
  // the Study OS lake stays at night, under the northern lights; the arena follows the theme's accent
  const target = () => (kind === "dawn" ? 0.08 : kind === "arena" ? hue : 0);
  const draw = (t: number) => {
    if (!ready || dead) return;
    gl.uniform2f(loc.R, cv.width, cv.height); gl.uniform1f(loc.T, t);
    gl.uniform2f(loc.M, 0, 0); gl.uniform2f(loc.IR, imgW, imgH);
    gl.uniform1i(loc.I, 0); gl.uniform1f(loc.U1, u1); gl.uniform1i(loc.J, 1); gl.uniform1f(loc.U2, dusk ? eveningAt(new Date()) : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const show = () => { cv.style.opacity = moving && ready ? "1" : "0"; };
  const frame = (now: number) => {
    raf = 0;
    if (dead || !moving || out || unseen() || scrolled) return;
    u1 += (target() - u1) * (kind === "arena" ? 1 : 0.2);
    draw((now - t0) / 1000 + 40);
    // 30 frames a second: it waits before it asks for the next one, as every frame asked for redraws the glass over the wallpaper too
    nap = window.setTimeout(() => { nap = 0; raf = requestAnimationFrame(frame); }, 25);
  };
  const go = () => { if (!raf && !nap && ready && moving && !dead && !out && !unseen() && !scrolled) raf = requestAnimationFrame(frame); };
  // while the page moves it holds its last frame: the scroll gets the whole computer, and nobody misses the rain for that moment
  const onScroll = () => { clearTimeout(scrolled); scrolled = window.setTimeout(() => { scrolled = 0; go(); }, 140); };
  const size = () => {
    const W = cv.clientWidth, H = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 1, (def.res ?? 1920) / Math.max(1, W));
    cv.width = Math.max(2, Math.round(W * k)); cv.height = Math.max(2, Math.round(H * k));
    gl.viewport(0, 0, cv.width, cv.height);
    draw((performance.now() - t0) / 1000 + 40);
  };
  const ro = new ResizeObserver(size);
  const io = typeof IntersectionObserver === "function" ? new IntersectionObserver((es) => { out = !es[es.length - 1].isIntersecting; go(); }) : null; // scrolled away, it rests
  // anything going wrong hides the canvas (React owns it, so it is never removed by hand) and the still picture shows;
  // a lost context is reported, and LiveWall starts the scene again on a fresh canvas
  const fail = () => { stop(); cv.style.display = "none"; };
  const onLost = () => { fail(); lost(); }; // no preventDefault: this context is never restored, a fresh canvas takes over
  function stop() {
    if (dead) return;
    dead = true; cancelAnimationFrame(raf); clearTimeout(nap); clearTimeout(scrolled); raf = nap = scrolled = 0;
    ro.disconnect(); io?.disconnect();
    document.removeEventListener("visibilitychange", go); removeEventListener(AWAKE, go); removeEventListener("scroll", onScroll, true);
    cv.removeEventListener("webglcontextlost", onLost);
    cancelAnimationFrame(pending);
    gl!.deleteProgram(b.p); gl!.deleteShader(b.v); gl!.deleteShader(b.f); if (buf) gl!.deleteBuffer(buf); texs.forEach((t) => gl!.deleteTexture(t));
    // give the context back once the canvas is really gone (browsers cap how many stay alive); a remount of the same canvas reuses it
    setTimeout(() => { if (!cv.isConnected) gl!.getExtension("WEBGL_lose_context")?.loseContext(); });
  }
  // loads a picture into one of the shader's texture slots; `bad` runs when it can't be loaded or the GPU won't take it
  const picture = (src: string, slot: 0 | 1, done: (img: Pic) => void, bad: () => void) => {
    const take = (img: Pic) => {
      if (dead) return;
      const tex = gl.createTexture()!;
      texs.push(tex);
      gl.activeTexture(slot ? gl.TEXTURE1 : gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, small(img)); } catch { return bad(); }
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      done(img);
    };
    const element = () => {
      if (dead) return;
      const img = new Image();
      img.onload = () => take(img);
      img.onerror = () => { if (!dead) bad(); };
      if (/^https?:/.test(src)) img.crossOrigin = "anonymous"; // a library picture shown before you take it; a WebGL scene may only read it with the library's leave
      img.src = src;
    };
    if (typeof createImageBitmap !== "function") return element();
    // unpacked beside the page: handed over as an element, the picture is unpacked while the whole page waits
    fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => createImageBitmap(b)).then((b) => { try { take(b); } finally { b.close(); } }, element);
  };
  if (def.tex) picture(url, 0, (img) => { [imgW, imgH] = sizeOf(img); pictured = true; settle(); }, fail);
  // the evening picture is extra: without it, the scene stays in daylight. The scene waits to know which, so it never jumps from day to gold
  if (def.evening) picture(shippedWall(def.evening), 1, () => { dusk = true; settle(); }, () => { dusk = false; settle(); });
  // the program is in, and (for the painted scenes) so is the picture: draw, fade in, run
  function settle() { ready = built && pictured && dusk !== null; if (ready) { size(); show(); go(); } }
  // once the driver is done: a refused shader leaves the still picture, a good one gets its buffer and uniforms
  const begin = () => {
    if (dead) return;
    if (!gl.getProgramParameter(b.p, gl.LINK_STATUS)) { console.warn("live wallpaper:", gl.getShaderInfoLog(b.f) || gl.getProgramInfoLog(b.p)); return fail(); }
    loc = Object.fromEntries(["R", "T", "M", "I", "J", "IR", "U1", "U2"].map((n) => [n, gl.getUniformLocation(b.p, n)]));
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(b.p, "p");
    gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(b.p);
    built = true;
    settle();
  };
  const wait = () => {
    pending = 0;
    if (dead) return;
    if (!par || gl.getProgramParameter(b.p, par.COMPLETION_STATUS_KHR)) begin(); else pending = requestAnimationFrame(wait);
  };
  u1 = target();
  ro.observe(cv); io?.observe(cv);
  document.addEventListener("visibilitychange", go); addEventListener(AWAKE, go); addEventListener("scroll", onScroll, { capture: true, passive: true });
  cv.addEventListener("webglcontextlost", onLost);
  pending = requestAnimationFrame(wait);
  return {
    stop,
    setMoving: (m: boolean) => { moving = m; show(); go(); },
    setHue: (h: number) => { hue = h; if (!moving) u1 = target(); }, // a moving scene picks it up on its next frame
  };
}
