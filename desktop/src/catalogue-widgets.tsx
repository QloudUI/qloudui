import type { CSSProperties } from "react";
import { memo, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { FONT, px } from "./frame";
import { resolve } from "./schema/theme";
import { RADII } from "./schema/catalogue";
import type { Theme } from "./schema/theme";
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
/** The theme's own font for its clock, so a widget reads in the same type as the rest of the desktop. */
const fontOf = (t: Theme) => { const c = t.components.find((x) => x.type === "clock") as { style?: { font?: unknown } } | undefined; return FONT[(c?.style?.font ? resolve(t, c.style.font as never) : "system") as keyof typeof FONT] ?? FONT.system; };
const hex = (v: unknown, or: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : or);
const coloursOf = (t: Theme): Colours => {
  const c = t.designTokens.color as Record<string, unknown>;
  return { accent: hex(c.accent, "#5cd2ff"), text: hex(c.text, "#ffffff"), surface: hex(c.surface ?? c.background, "#1c2230") };
};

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

const btn = (c: Colours): CSSProperties => ({ pointerEvents: "auto", cursor: "pointer", border: `1px solid ${c.text}40`, background: "transparent", color: c.text, borderRadius: 99, padding: "0 0.9em", height: "100%", font: "inherit", fontSize: "inherit", fontWeight: 600 });
/** A small round label: a dot in the accent colour and a word, the line every card starts with. */
const Label = ({ c, on = true, children }: { c: Colours; on?: boolean; children: ReactNode }) => (
  <span style={{ display: "flex", alignItems: "center", gap: "0.5em", color: c.accent, fontWeight: 600 }}><span aria-hidden style={{ width: "0.55em", height: "0.55em", borderRadius: 99, background: c.accent, opacity: on ? 1 : 0.45 }} />{children}</span>
);
/** The Focus Timer: the time left, large, a line that fills as the phase runs, and Start, Pause and Reset. It counts once a second only while it is running on screen. */
function TimerCard({ minutes, c }: { minutes: readonly [number, number]; c: Colours }) {
  const t = useDeskApps((s) => s.timer), [now, setNow] = useState(() => Date.now()), on = running(t);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => { const n = Date.now(); setNow(n); if (leftNow(useDeskApps.getState().timer, minutes, n) <= 0 && finishTimer()) chime(); }, 1000);
    return () => clearInterval(id);
  }, [on, minutes]);
  const left = leftNow(t, minutes, on ? now : Date.now()), len = lengthOf(t.phase, minutes), gone = Math.min(1, Math.max(0, 1 - left / (len * 60_000)));
  return (
    <div style={{ position: "absolute", inset: 0, padding: "9% 9% 8%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", containerType: "size", color: c.text }}>
      <span style={{ display: "flex", justifyContent: "space-between", fontSize: "9cqh" }}><Label c={c} on={on}>{t.phase === "focus" ? "Focus" : "Rest"}</Label><span style={{ opacity: 0.55 }}>{len} min</span></span>
      <span role="timer" aria-label={`${t.phase === "focus" ? "Focus" : "Rest"}, ${clock(left)} left`} style={{ fontSize: "38cqh", fontWeight: 600, fontVariantNumeric: "tabular-nums", lineHeight: 0.9, letterSpacing: "-0.03em" }}>{clock(left)}</span>
      <span style={{ display: "flex", alignItems: "center", gap: "4%", height: "17cqh", fontSize: "8.5cqh" }}>
        <span aria-hidden style={{ flex: 1, height: "3.5cqh", borderRadius: 99, background: `${c.text}24`, overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${gone * 100}%`, background: c.accent, borderRadius: 99 }} /></span>
        <button type="button" style={{ ...btn(c), background: c.accent, color: c.surface, borderColor: c.accent }} onClick={() => (on ? pauseTimer(minutes) : startTimer(minutes))}>{on ? "Pause" : "Start"}</button>
        <button type="button" style={btn(c)} onClick={resetTimer}>Reset</button>
      </span>
    </div>
  );
}
/** The To-Do Card: up to five of the tasks from Tools, as round ticks with a line between. A tap ticks one. */
function TodoCard({ c }: { c: Colours }) {
  const todos = useDeskApps((s) => s.todos), open = todos.filter((x) => !x.done).length;
  return (
    <div style={{ position: "absolute", inset: 0, padding: "7% 8%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "3%", containerType: "size", color: c.text }}>
      <span style={{ fontSize: "8.5cqh", display: "flex", justifyContent: "space-between", alignItems: "center", flex: "none" }}>
        <Label c={c}>To do</Label>
        {todos.some((x) => x.done) ? <button type="button" onClick={clearDone} style={{ ...btn(c), height: "auto", padding: "0.2em 0.8em", fontSize: "7.5cqh" }}>Clear ticked</button> : todos.length > 0 && <span style={{ opacity: 0.55 }}>{open} left</span>}
      </span>
      {!todos.length && <span style={{ fontSize: "9cqh", opacity: 0.6, lineHeight: 1.3 }}>Add tasks in the Marketplace, under Downloaded, Tools.</span>}
      {todos.slice(0, 5).map((x, i) => (
        <button key={x.id} type="button" role="checkbox" aria-checked={x.done} onClick={() => tickTodo(x.id)} style={{ pointerEvents: "auto", cursor: "pointer", display: "flex", alignItems: "center", gap: "5%", background: "none", border: 0, borderTop: i ? `1px solid ${c.text}1a` : 0, color: "inherit", font: "inherit", fontSize: "9.5cqh", textAlign: "left", padding: "3% 0 0", opacity: x.done ? 0.5 : 1 }}>
          <span aria-hidden style={{ flex: "none", display: "grid", placeItems: "center", width: "11cqh", height: "11cqh", borderRadius: 99, boxSizing: "border-box", border: x.done ? 0 : `1.5px solid ${c.text}80`, background: x.done ? c.accent : "transparent", color: c.surface }}>
            {x.done && <svg viewBox="0 0 24 24" width="70%" height="70%" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>}
          </span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textDecoration: x.done ? "line-through" : "none" }}>{x.text}</span>
        </button>
      ))}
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

const One = memo(function One({ item, colours, hour12, font }: { item: ReturnType<typeof useWidgets>[number]; colours: Colours; hour12?: boolean; font: string }) {
  const readings = useDockReadings(item, useDockClock(item), hour12), c = inks(item, colours), { w, h } = item.look.box;
  return (
    <div data-part="widget" data-widget-look={item.name} role="group" aria-label={item.name}
      style={{ position: "relative", flex: "none", width: px(w), height: px(h), boxSizing: "border-box", borderRadius: px(RADII[item.look.box.radius]), background: `linear-gradient(180deg, ${c.text}10, transparent 45%), ${c.surface}d9`, boxShadow: `inset 0 0 0 1px ${c.text}1a, inset 0 1px 0 ${c.text}2e, 0 ${px(14)} ${px(36)} rgba(0,0,0,.32)`, backdropFilter: "blur(16px)", color: c.text, fontFamily: font, ...plateStyle(item, colours) }}>
      <PartLook item={item} colours={colours} readings={readings} />
      {item.app === "timer" && <TimerCard minutes={item.minutes ?? [25, 5]} c={c} />}
      {item.app === "todo" && <TodoCard c={c} />}
      {item.app === "photos" && <PhotoCard c={c} />}
    </div>
  );
});

export function CatalogueWidgets({ t }: { t: Theme }) {
  const mine = useWidgets(), { widget: tried, widgets } = useContext(LookCtx), on = (widgets as typeof mine | undefined) ?? mine; // Try on shows one more, without installing it
  const list = useMemo(() => [...(tried ? [...on.filter((x) => x.name !== tried.name), tried] : on)].sort((a, b) => Number(!!b.app) - Number(!!a.app)), [on, tried]); // the ones you can tap come first (part-windows.tsx puts the desk's pointer area over them)
  if (!list.length) return null;
  const colours = coloursOf(t);
  return (
    <div data-catalogue-widgets aria-label="Widgets" role="group" className="pointer-events-none absolute flex flex-col items-end"
      style={{ right: px(24), top: px(72), bottom: px(72), gap: px(12), flexWrap: "wrap", alignContent: "flex-end", overflow: "hidden" }}>
      {list.map((it) => <One key={it.name} item={it} colours={colours} hour12={hour12Of(t)} font={fontOf(t)} />)}
    </div>
  );
}
