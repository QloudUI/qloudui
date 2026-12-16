import { createContext, memo, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { BLOCK_RADII, RADII, type Block, type PartItem as Item, type PartKind, type Reading } from "./schema/catalogue";
import { useBattery } from "./widgets-draw";
import { usePcStats } from "./desk-prefs";
import { useActiveLook } from "./catalogue-store";

/*
 * The one small drawing engine for a Catalogue dock's `look` (docs/catalogue-plan.md, section 3). It draws blocks in a layer behind the
 * dock's icons; the item is data and nothing in it runs. Every block sits where `at` says, in the look's own units scaled to the real
 * dock. Only transform and opacity move (the keyframes are in App.css and stop under reduced motion). A block that reads something the
 * computer doesn't report shows "not available", never a made-up number. The layer is memoized on plain values, so it redraws only when
 * the look, the colours or a reading it uses changes (the time, once a minute).
 */
export type Colours = { accent: string; text: string; surface: string };
export type Readings = Partial<Record<Reading, number | string | null>>;

const LABEL: Record<Reading, string> = { time: "Time", date: "Date", media: "Music", weather: "Weather", calendar: "Calendar", countdown: "Countdown", cpu: "CPU", memory: "Memory", network: "Network", battery: "Battery", volume: "Volume", disk: "Disk" };
const NA = "not available";
const fade = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;
const show = (v: number | string | null | undefined) => (v === null || v === undefined ? NA : typeof v === "number" ? `${v}%` : v);

/** The readings an item uses, so a dock that uses none subscribes to nothing. */
export const usedReadings = (item: Item | null): Set<Reading> => {
  const s = new Set<Reading>();
  for (const b of item?.look.blocks ?? []) {
    if ("reading" in b && b.reading) s.add(b.reading);
    if (b.block === "list") b.rows.forEach((r) => s.add(r));
  }
  return s;
};

/** A clock for the dock's own window, ticking only while the look shows the time or the date: a dock that shows neither does no work. */
export function useDockClock(item: Item | null) {
  const [now, setNow] = useState(() => new Date()), need = useMemo(() => { const u = usedReadings(item); return u.has("time") || u.has("date"); }, [item]);
  useEffect(() => { if (!need) return; const id = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(id); }, [need]);
  return now;
}

/** What the computer says now, for the readings the look uses. The clock, the battery and (in the app) the processor and memory are wired; the rest say not available. */
/** The theme's 12 or 24 hour setting (its desk clock's), or undefined: the PC's own. */
export const hour12Of = (t: { components: readonly { type: string; props?: unknown }[] }): boolean | undefined => {
  const c = t.components.find((x) => x.type === "clock")?.props as { hour12?: boolean } | undefined;
  return typeof c?.hour12 === "boolean" ? c.hour12 : undefined;
};
/** Numbers for a card's picture: the same on every PC, so cards look the same everywhere and read nothing from it. */
export const SAMPLE: Readings = { time: "10:24", date: "Mon 14 Dec", cpu: 34, memory: 58, battery: 72, disk: 61, network: 40, volume: 55, media: "Nothing playing", weather: "18°", calendar: "3 today", countdown: "12 days" };
export function useDockReadings(item: Item | null, now: Date, hour12?: boolean): Readings {
  const used = useMemo(() => usedReadings(item), [item]);
  const battery = useBattery(used.has("battery")), stats = usePcStats((used.has("cpu") || used.has("memory") || used.has("disk")) && isTauri(), used.has("disk")); // asked only while a look on screen uses them
  const time = used.has("time") ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", ...(hour12 !== undefined && { hour12 }) }) : undefined;
  const date = used.has("date") ? now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" }) : undefined;
  const level = battery?.level ?? null, cpu = stats?.cpu ?? null, memory = stats?.memory ?? null, disk = stats?.disk ?? null;
  return useMemo(() => Object.fromEntries([...used].map((r) => [r, r === "time" ? time : r === "date" ? date : r === "battery" ? level : r === "cpu" ? cpu : r === "memory" ? memory : r === "disk" ? disk : null])) as Readings, [used, time, date, level, cpu, memory, disk]);
}

/** An item that carries its own palette draws in it; otherwise it follows the theme's colours. */
export const inks = (item: Item, c: Colours): Colours => (item.palette ? { ...c, ...item.palette } : c);

/** What the look changes about the dock's own surface: its corners and plate. Left out, the theme's dock is as it was. */
export function plateStyle(item: Item | null, colours: Colours): CSSProperties | null {
  if (!item) return null;
  const { radius, plate } = item.look.box, c = inks(item, colours);
  const { shape, border, shadow } = item.look.box, r = RADII[radius], ink = (v: string) => (v === "accent" ? c.accent : v === "text" ? c.text : v === "surface" ? c.surface : v === "muted" ? fade(c.text, 60) : v);
  const corners = shape === "arch" ? `${r}px ${r}px 6px 6px` : shape === "drop" ? `${r}px ${r}px ${r}px 4px` : shape === "leaf" ? `${r}px 4px ${r}px 4px` : shape === "tab" ? `4px 4px ${r}px ${r}px` : r;
  return { isolation: "isolate", borderRadius: corners,
    ...(plate === "solid" ? { background: c.surface, backdropFilter: "none" } : plate === "none" ? { background: "transparent", border: "none", backdropFilter: "none" } : {}),
    ...(border && { border: `${border.w}px solid ${ink(border.color)}` }),
    ...(shadow && shadow !== "none" && { boxShadow: shadow === "soft" ? "0 6px 18px rgba(0,0,0,.28)" : shadow === "lift" ? "0 14px 30px rgba(0,0,0,.4)" : `4px 4px 0 ${fade(c.text, 35)}` }) };
}

const PATH: Record<(typeof import("./schema/catalogue").ICONS)[number], string> = {
  dot: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", bolt: "M13 2 4 14h7l-1 8 9-12h-7z", wave: "M2 12c3-6 5-6 8 0s5 6 8 0 3-3 4 0",
  star: "m12 2 3 7 7 .6-5.4 4.8 1.7 7.4L12 18l-6.3 3.8 1.7-7.4L2 9.6 9 9z", chevron: "m6 15 6-6 6 6",
};
const STROKE = new Set(["wave", "chevron"]);
const WAVE = [0.35, 0.7, 1, 0.55, 0.85, 0.4, 0.75, 0.5, 0.3];

/** A card's picture draws sample numbers (no readings, no timers): a graph then draws a fixed line. */
export const SampleCtx = createContext(false);
const SAMPLE_LINE = [30, 38, 34, 46, 40, 58, 50, 44, 52, 41, 36, 47];
function Graph({ value, color }: { value: number | null; color: string }) {
  const hist = useRef<number[]>([]), sample = useContext(SampleCtx);
  if (sample) return <svg viewBox="0 0 100 40" preserveAspectRatio="none" width="100%" height="100%"><polyline fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" points={SAMPLE_LINE.map((v, i) => `${(i / 11) * 100},${40 - (v / 100) * 38 - 1}`).join(" ")} /></svg>;
  const pts = useMemo(() => { if (value !== null) hist.current = [...hist.current, value].slice(-24); return hist.current; }, [value]);
  if (pts.length < 2) return null;
  return <svg viewBox="0 0 100 40" preserveAspectRatio="none" width="100%" height="100%"><polyline fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" points={pts.map((v, i) => `${(i / (pts.length - 1)) * 100},${40 - (Math.min(100, v) / 100) * 38 - 1}`).join(" ")} /></svg>;
}

function BlockView({ b, box, c, readings }: { b: Block; box: { w: number; h: number }; c: Colours; readings: Readings }) {
  const [x, y, w, h] = b.at, ink = !b.color || b.color === "accent" ? c.accent : b.color === "text" ? c.text : b.color === "surface" ? c.surface : b.color === "muted" ? fade(c.text, 60) : b.color;
  const style: CSSProperties = { position: "absolute", left: `${(x / box.w) * 100}%`, top: `${(y / box.h) * 100}%`, width: `${(w / box.w) * 100}%`, height: `${(h / box.h) * 100}%`, opacity: (b.opacity ?? 100) / 100, color: ink };
  const cls = b.motion ? `look-${b.motion}` : undefined, rad = b.radius ? BLOCK_RADII[b.radius] : undefined;
  const num = "reading" in b && b.reading ? readings[b.reading] ?? null : undefined; // undefined: no reading asked for
  const n = typeof num === "number" ? Math.max(0, Math.min(100, num)) : null;
  let inner: ReactNode = null;
  switch (b.block) {
    case "text": {
      const size = { sm: 0.55, md: 0.75, lg: 0.95 }[b.size ?? "md"], said = b.text ?? show(readings[b.reading!]);
      // fitted to its box both ways: the height sets the size, and the width caps it so "06:58 PM" is never cut off
      inner = <span style={{ display: "flex", alignItems: "center", height: "100%", fontSize: `min(${(h / box.h) * 100 * size}cqh, ${((w / box.w) * 100) / (Math.max(3, [...said].length) * 0.6)}cqw)`, lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", overflow: "hidden" }}>{said}</span>;
      break;
    }
    case "icon": inner = <svg viewBox="0 0 24 24" width="100%" height="100%" fill={STROKE.has(b.icon) ? "none" : "currentColor"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={PATH[b.icon]} /></svg>; break;
    case "ring": inner = <svg viewBox="0 0 36 36" width="100%" height="100%" fill="none" strokeWidth="3.5"><circle cx="18" cy="18" r="15" stroke={fade(ink, 25)} />{(num === undefined || n !== null) && <circle cx="18" cy="18" r="15" stroke="currentColor" strokeLinecap="round" strokeDasharray={`${((n ?? 100) / 100) * 94.2} 94.2`} transform="rotate(-90 18 18)" />}</svg>; break;
    case "bar": inner = <div style={{ width: "100%", height: "100%", borderRadius: rad ?? 999, background: fade(ink, 25), overflow: "hidden" }}>{(num === undefined || n !== null) && <div style={{ width: "100%", height: "100%", borderRadius: rad ?? 999, background: ink, transformOrigin: "left", transform: `scaleX(${(n ?? 100) / 100})` }} />}</div>; break;
    case "graph": inner = <Graph value={n} color={ink} />; break;
    case "waveform": inner = <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "100%" }}>{WAVE.map((v, i) => <span key={i} style={{ width: "7%", height: "100%", borderRadius: 999, background: ink, transform: `scaleY(${v * ((n ?? 100) / 100)})` }} />)}</div>; break;
    case "picture": inner = <div style={{ width: "100%", height: "100%", background: { grain: `repeating-radial-gradient(circle at 30% 40%, ${fade(ink, 22)} 0 1px, transparent 1px 3px)`, lines: `repeating-linear-gradient(90deg, ${fade(ink, 30)} 0 1px, transparent 1px 7px)`, dots: `radial-gradient(${fade(ink, 40)} 1.2px, transparent 1.4px) 0 0 / 8px 8px`, glow: `radial-gradient(ellipse at 50% 100%, ${fade(ink, 55)}, transparent 70%)`,
      stripes: `repeating-linear-gradient(135deg, ${fade(ink, 38)} 0 4px, transparent 4px 12px)`, grid: `linear-gradient(${fade(ink, 30)} 1px, transparent 1px) 0 0 / 14px 14px, linear-gradient(90deg, ${fade(ink, 30)} 1px, transparent 1px) 0 0 / 14px 14px`,
      rings: `repeating-radial-gradient(circle at 50% 120%, ${fade(ink, 34)} 0 2px, transparent 2px 14px)`, waves: `repeating-radial-gradient(ellipse at 50% 0%, ${fade(ink, 32)} 0 2px, transparent 2px 10px)`,
      checks: `conic-gradient(${fade(ink, 26)} 25%, transparent 0 50%, ${fade(ink, 26)} 0 75%, transparent 0) 0 0 / 16px 16px` }[b.art], borderRadius: rad }} />; break;
    case "shape": {
      const p = { circle: <circle cx="12" cy="12" r="10" />, square: <rect x="2" y="2" width="20" height="20" rx={rad === undefined ? 2 : Math.min(10, rad / 2)} />, diamond: <path d="M12 1 23 12 12 23 1 12z" />, triangle: <path d="M12 2 23 22H1z" />, cross: <path d="M9 1h6v8h8v6h-8v8H9v-8H1V9h8z" />, ring: <circle cx="12" cy="12" r="8.5" /> }[b.shape];
      inner = <svg viewBox="0 0 24 24" width="100%" height="100%" preserveAspectRatio="none" fill={b.outline || b.shape === "ring" ? "none" : "currentColor"} stroke="currentColor" strokeWidth={b.shape === "ring" ? 3 : 2} strokeLinejoin="round" vectorEffect="non-scaling-stroke">{p}</svg>;
      break;
    }
    case "gradient": inner = <div style={{ width: "100%", height: "100%", borderRadius: rad, background: `linear-gradient(${b.angle}deg, ${ink}, ${!b.to || b.to === "accent" ? c.accent : b.to === "text" ? c.text : b.to === "surface" ? c.surface : b.to === "muted" ? fade(c.text, 60) : b.to})` }} />; break;
    case "list": inner = <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", fontSize: `${(h / box.h) * 100 * (0.7 / b.rows.length)}cqh`, lineHeight: 1 }}>{b.rows.map((r, i) => <li key={i} style={{ display: "flex", justifyContent: "space-between", gap: 4, whiteSpace: "nowrap" }}><span>{LABEL[r]}</span><span>{show(readings[r] ?? null)}</span></li>)}</ul>; break;
    case "button": inner = <span style={{ display: "grid", placeItems: "center", height: "100%", border: `1px solid ${fade(ink, 60)}`, borderRadius: rad ?? 999, fontSize: `${(h / box.h) * 100 * 0.5}cqh`, lineHeight: 1, whiteSpace: "nowrap" }}>{b.label}</span>; break;
  }
  return <div style={style} className={cls}>{inner}</div>;
}

/** The layer: put it first inside the dock, which must be a stacking context of its own (plateStyle makes it one). */
export const DockLook = memo(function DockLook({ item, colours: theme, readings }: { item: Item; colours: Colours; readings: Readings }) {
  const { w, h } = item.look.box, colours = inks(item, theme);
  return (
    <div aria-hidden data-dock-look={item.name} style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none", overflow: "hidden", borderRadius: "inherit", containerType: "size" }}>
      {item.look.blocks.map((b, i) => <BlockView key={i} b={b} box={{ w, h }} c={colours} readings={readings} />)}
    </div>
  );
}, (a, b) => a.item === b.item && a.colours.accent === b.colours.accent && a.colours.text === b.colours.text && a.colours.surface === b.colours.surface
  && Object.keys(a.readings).length === Object.keys(b.readings).length && Object.entries(a.readings).every(([k, v]) => b.readings[k as Reading] === v));


export { DockLook as PartLook };

/* ---------- any part: which look it wears, and the layer + surface style to wear it ---------- */
export type Looks = Partial<Record<PartKind, Item | null>> & { /** The widgets to draw instead of the installed ones: a past build shows its own. */ widgets?: Item[] };
/** The looks a Preview is trying on: a part named here (null for the theme's own) overrides the installed one; left out, the installed one shows. */
/** A theme as it was made: every part its own, with none of the looks and widgets added on this computer. For lists of themes to pick from. */
export const AS_MADE: Looks = { dock: null, taskbar: null, island: null, start: null, launcher: null, widgets: [] };
export const LookCtx = createContext<Looks>({});
export function useLook(kind: PartKind): Item | null {
  const tried = useContext(LookCtx), installed = useActiveLook(kind);
  return tried[kind] !== undefined ? tried[kind]! : installed;
}

/** For a part's own drawing: `style` goes last on its surface (corners, plate, a stacking context), `layer` first inside it. Both are
 *  null when the theme's own part is on, so a part without a look draws exactly as it did. `now` is the page's clock; left out, the look keeps its own. */
export function useLookLayer(kind: PartKind, c: Colours, now?: Date, hour12?: boolean): { style: CSSProperties | undefined; layer: ReactNode; place?: "left" } {
  const look = useLook(kind), own = useDockClock(now ? null : look), readings = useDockReadings(look, now ?? own, hour12);
  return look ? { style: plateStyle(look, c) ?? undefined, layer: <DockLook item={look} colours={c} readings={readings} />, place: look.look.box.place } : { style: undefined, layer: null };
}
