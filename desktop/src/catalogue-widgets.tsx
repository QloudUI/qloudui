import type { CSSProperties } from "react";
import { memo, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { FONT, px } from "./frame";
import { RADII, tappable } from "./schema/catalogue";
import { MADE, useCatalogue } from "./catalogue-store";
import type { Theme, UiFont } from "./schema/theme";
import { useWidgets } from "./catalogue-store";
import { hour12Of, LookCtx, PartLook, plateStyle, useDockClock, useDockReadings, inks, type Colours } from "./dock-look";
import { usePluginEffects } from "./plugins";
import { useSlideshow, usePhotoCount } from "./photo-frame";
import { clearDone, clock, finishTimer, leftNow, lengthOf, pauseTimer, resetTimer, running, startTimer, tickTodo, useDeskApps } from "./desk-apps";

/*
 * Catalogue widgets on the desktop, and the plugin ask that hides widgets (docs/catalogue-plan.md, sections 3 and 7). Every widget that
 * is installed draws in a column at the right edge, in the preview and in the desk's own window, which both draw through WidgetsLayer.
 * Each one reads only what its blocks name, and a clock ticks only for a widget that shows the time or the date. Nothing is drawn, and
 * nothing ticks, when none is installed.
 */
const hex = (v: unknown, or: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : or);
/** Apple's widget cards: white with black type on a light theme, near-black (#1c1c1e) with white type on a dark one. The theme's accent stays. */
const coloursOf = (t: Theme): Colours => {
  const c = t.designTokens.color as Record<string, unknown>, text = hex(c.text, "#ffffff"), n = parseInt(text.slice(1), 16);
  const dark = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140;
  return { accent: hex(c.accent, "#5cd2ff"), text: dark ? "#ffffff" : "#000000", surface: dark ? "#1c1c1e" : "#ffffff" };
};
/** A widget Qloudy made belongs to its theme: the theme's own surface, text, accent and font. */
const wornBy = (t: Theme): { colours: Colours; font: string } => {
  const c = t.designTokens.color as Record<string, unknown>, apple = coloursOf(t), type = t.designTokens.typography as Record<string, UiFont>;
  return { colours: { accent: apple.accent, text: hex(c.text, apple.text), surface: hex(c.surface, apple.surface) }, font: FONT[type.ui ?? Object.values(type)[0]] ?? FONT.system };
};
/** The Clock timer's and Reminders' orange, as Apple uses it. */
const ORANGE = "#ff9500";

/** Hides what is inside while a recipe that is on asks for it (the focus recipe). A clock runs only for recipes with a time window. */
export function HideWidgets({ children }: { children: ReactNode }) {
  return usePluginEffects("hideWidgets").hideWidgets ? null : <>{children}</>;
}

/** A soft two-note chime when a timer ends. Quiet by design, and nothing if the page can't make sound. */
function chime() {
  try {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return;
    const ctx = new C();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.25;
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1);
    });
    setTimeout(() => void ctx.close(), 2500);
  } catch { /* no sound: the timer still ends */ }
}

const btn = (c: Colours): CSSProperties => ({ pointerEvents: "auto", cursor: "pointer", border: 0, background: `${c.text}1f`, color: c.text, borderRadius: 99, padding: "0 0.8em", height: "100%", font: "inherit", fontSize: "inherit", fontWeight: 600 });
const glyph = (d: string, filled = true) => <svg aria-hidden viewBox="0 0 24 24" width="46%" height="46%" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 0 : 3} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
/** The Focus Timer, drawn as the Clock app's timer: a ring that empties, the time left in light figures, and two round buttons (grey to cancel, orange to start or pause). It counts once a second only while it is running on screen. */
function TimerCard({ minutes, c, hot, font }: { minutes: readonly [number, number]; c: Colours; hot: string; font?: string }) {
  const t = useDeskApps((s) => s.timer), [now, setNow] = useState(() => Date.now()), on = running(t);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => { const n = Date.now(); setNow(n); if (leftNow(useDeskApps.getState().timer, minutes, n) <= 0 && finishTimer()) chime(); }, 1000);
    return () => clearInterval(id);
  }, [on, minutes]);
  const left = leftNow(t, minutes, on ? now : Date.now()), len = lengthOf(t.phase, minutes), rest = Math.min(1, Math.max(0, left / (len * 60_000)));
  const round = (bg: string, fg: string): CSSProperties => ({ pointerEvents: "auto", cursor: "pointer", border: 0, padding: 0, width: "24cqh", height: "24cqh", borderRadius: 99, background: bg, color: fg, display: "grid", placeItems: "center" });
  return (
    <div style={{ position: "absolute", inset: 0, padding: "9.5%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", containerType: "size", color: c.text }}>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "8.5cqh", fontWeight: 600 }}>
        <svg aria-hidden viewBox="0 0 36 36" style={{ width: "17cqh", height: "17cqh", transform: "rotate(-90deg)" }}><circle cx="18" cy="18" r="15" fill="none" stroke={c.text} strokeOpacity={0.16} strokeWidth="4.5" /><circle cx="18" cy="18" r="15" fill="none" stroke={hot} strokeWidth="4.5" strokeLinecap="round" strokeDasharray={`${rest * 94.2} 94.2`} /></svg>
        <span style={{ color: hot }}>{t.phase === "focus" ? "Focus" : "Rest"}</span>
      </span>
      <span role="timer" aria-label={`${t.phase === "focus" ? "Focus" : "Rest"}, ${clock(left)} left`} style={{ fontSize: "30cqh", fontWeight: 400, fontFamily: font ?? '"SF Pro Rounded", ui-rounded, "Nunito Variable", system-ui, sans-serif', fontVariantNumeric: "tabular-nums", lineHeight: 0.9, letterSpacing: "-0.02em" }}>{clock(left)}</span>
      <span style={{ display: "flex", justifyContent: "space-between" }}>
        <button type="button" aria-label="Reset" className="w-press" style={round(`${c.text}26`, c.text)} onClick={resetTimer}>{glyph("M7 7l10 10M17 7 7 17", false)}</button>
        <button type="button" aria-label={on ? "Pause" : "Start"} className="w-press" style={round(`${hot}4d`, hot)} onClick={() => (on ? pauseTimer(minutes) : startTimer(minutes))}>{on ? glyph("M7 5h3v14H7zM14 5h3v14h-3z") : glyph("M8 5v14l11-7z")}</button>
      </span>
    </div>
  );
}
/** The To-Do Card, drawn as Reminders: the list's name in orange with the count of open tasks, then round ticks. A tap ticks one. */
function TodoCard({ c, hot }: { c: Colours; hot: string }) {
  const todos = useDeskApps((s) => s.todos), open = todos.filter((x) => !x.done).length;
  return (
    <div style={{ position: "absolute", inset: 0, padding: "9.5%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "5%", containerType: "size", color: c.text }}>
      <span style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flex: "none" }}>
        <span style={{ fontSize: "10cqh", fontWeight: 600, color: hot }}>To do</span>
        {todos.some((x) => x.done) ? <button type="button" onClick={clearDone} className="w-press" style={{ ...btn(c), height: "auto", padding: "0.25em 0.7em", fontSize: "7cqh" }}>Clear ticked</button> : <span style={{ fontSize: "13cqh", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{open}</span>}
      </span>
      {!todos.length && <span style={{ fontSize: "8.5cqh", opacity: 0.6, lineHeight: 1.3 }}>Add tasks in the Marketplace, under Downloaded, Tools.</span>}
      {todos.slice(0, 3).map((x) => (
        <button key={x.id} type="button" role="checkbox" aria-checked={x.done} onClick={() => tickTodo(x.id)} className="w-press" style={{ pointerEvents: "auto", cursor: "pointer", display: "flex", alignItems: "center", gap: "6%", background: "none", border: 0, color: "inherit", font: "inherit", fontSize: "10cqh", textAlign: "left", padding: 0 }}>
          <span aria-hidden style={{ flex: "none", display: "grid", placeItems: "center", width: "12cqh", height: "12cqh", borderRadius: 99, boxSizing: "border-box", border: `1.5px solid ${x.done ? hot : `${c.text}59`}`, color: hot }}>
            {x.done && <span style={{ width: "62%", height: "62%", borderRadius: 99, background: hot }} />}
          </span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: x.done ? 0.5 : 1 }}>{x.text}</span>
        </button>
      ))}
    </div>
  );
}

/** The Orbit Clock, drawn as Apple's Clock widget: an analog dial, white by day and dark at night, with an orange second hand that sweeps
 *  on the compositor (stopped under reduced motion, on a slow computer and while away). The hands move once every 30 seconds. */
function ClockCard() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(id); }, []);
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds(), day = h >= 6 && h < 18, face = day ? "#ffffff" : "#2c2c2e", ink = day ? "#000000" : "#ffffff";
  const hand = (deg: number, len: number, w: number) => <line x1="50" y1="50" x2="50" y2={50 - len} stroke={ink} strokeWidth={w} strokeLinecap="round" transform={`rotate(${deg} 50 50)`} />;
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
      <svg role="img" aria-label={`Clock, ${now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`} viewBox="0 0 100 100" style={{ width: "86%", height: "86%" }}>
        <circle cx="50" cy="50" r="50" fill={face} />
        {Array.from({ length: 60 }, (_, k) => k % 5 ? <line key={k} x1="50" y1="3.5" x2="50" y2="6" stroke={ink} strokeOpacity={0.35} strokeWidth="0.6" transform={`rotate(${k * 6} 50 50)`} /> : null)}
        {Array.from({ length: 12 }, (_, k) => { const a = ((k + 1) * 30 * Math.PI) / 180; return <text key={k} x={50 + 37 * Math.sin(a)} y={50 - 37 * Math.cos(a)} fill={ink} fontSize="9.5" fontWeight="400" textAnchor="middle" dominantBaseline="central" fontFamily="system-ui, sans-serif">{k + 1}</text>; })}
        {hand(((h % 12) + m / 60) * 30, 22, 3.6)}{hand(m * 6, 34, 2.4)}
        <g className="clock-sec" style={{ transformOrigin: "50px 50px", transform: `rotate(${s * 6}deg)`, animationDelay: `-${s}s` }}><line x1="50" y1="58" x2="50" y2="9" stroke={ORANGE} strokeWidth="1.1" strokeLinecap="round" /></g>
        <circle cx="50" cy="50" r="2.4" fill={ink} /><circle cx="50" cy="50" r="1.1" fill={ORANGE} />
      </svg>
    </div>
  );
}

/** The Photo Frame: the pictures a person kept in Tools, one at a time, edge to edge. Empty, it says how to fill it. */
function PhotoCard({ c }: { c: Colours }) {
  const url = useSlideshow(true), count = usePhotoCount((s) => s.count);
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", overflow: "hidden", color: c.text, display: "grid", placeItems: "center", containerType: "size" }}>
      {url ? <img src={url} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6cqh", fontSize: "8cqh", opacity: 0.7, padding: "0 10%", textAlign: "center", lineHeight: 1.3 }}>
          <svg aria-hidden viewBox="0 0 24 24" width="18cqh" height="18cqh" style={{ width: "18cqh", height: "18cqh", color: c.accent }} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></svg>
          {count ? "Loading…" : "Pick a folder of pictures in the Marketplace, under Downloaded, Tools."}</span>}
    </div>
  );
}

const One = memo(function One({ item, colours, hour12, font }: { item: ReturnType<typeof useWidgets>[number]; colours: Colours; hour12?: boolean; /** Set for one Qloudy made. */ font?: string }) {
  const readings = useDockReadings(item, useDockClock(item), hour12), c = inks(item, colours), { w, h } = item.look.box;
  return (
    // flat, as Apple's widgets are: an opaque card and a soft shadow, no border, no sheen; the system font, whatever the theme's, except on one Qloudy made
    <div data-part="widget" data-widget-look={item.name} role="group" aria-label={item.name} className={item.look.box.shape && item.look.box.shape !== "round" ? "w-card" : "w-card w-round"}
      style={{ position: "relative", flex: "none", width: px(w), height: px(h), boxSizing: "border-box", ["--wr" as string]: `${RADII[item.look.box.radius]}px`, // the same radius plateStyle draws, so both engines agree
       borderRadius: px(RADII[item.look.box.radius]), background: c.surface, boxShadow: `0 ${px(6)} ${px(20)} rgba(0,0,0,.22)`, color: c.text, fontFamily: font ?? FONT.system, fontWeight: 500, ...plateStyle(item, colours) }}>
      <PartLook item={item} colours={colours} readings={readings} />
      {item.app === "timer" && <TimerCard minutes={item.minutes ?? [25, 5]} c={c} hot={font ? c.accent : ORANGE} font={font} />}
      {item.app === "todo" && <TodoCard c={c} hot={font ? c.accent : ORANGE} />}
      {item.app === "photos" && <PhotoCard c={c} />}
      {item.app === "clock" && <ClockCard />}
    </div>
  );
});

export function CatalogueWidgets({ t }: { t: Theme }) {
  const mine = useWidgets(), { widget: tried, widgets } = useContext(LookCtx), on = (widgets as typeof mine | undefined) ?? mine; // Try on shows one more, without installing it
  const list = useMemo(() => [...(tried ? [...on.filter((x) => x.name !== tried.name), tried] : on)].sort((a, b) => Number(tappable(b.app)) - Number(tappable(a.app))), [on, tried]); // the ones you can tap come first (part-windows.tsx puts the desk's pointer area over them)
  const items = useCatalogue((s) => s.items), made = useMemo(() => new Set(Object.values(items).flatMap((x) => (x.entry.id.startsWith(MADE) && x.item.kind === "widget" ? [x.item] : []))), [items]);
  const colours = useMemo(() => coloursOf(t), [t]), worn = useMemo(() => wornBy(t), [t]);
  if (!list.length) return null;
  return (
    <div data-catalogue-widgets aria-label="Widgets" role="group" className="pointer-events-none absolute flex flex-col items-end"
      style={{ right: px(24), top: px(72), bottom: px(72), gap: px(12), flexWrap: "wrap", alignContent: "flex-end", overflow: "hidden" }}>
      {list.map((it) => <One key={it.name} item={it} colours={made.has(it as never) ? worn.colours : colours} font={made.has(it as never) ? worn.font : undefined} hour12={hour12Of(t)} />)}
    </div>
  );
}
