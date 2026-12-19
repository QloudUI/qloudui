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
import { clearDone, clock, finishTimer, leftNow, pauseTimer, resetTimer, running, startTimer, tickTodo, useDeskApps } from "./desk-apps";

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

const btn = (c: Colours): CSSProperties => ({ pointerEvents: "auto", cursor: "pointer", border: `1px solid ${c.text}55`, background: "transparent", color: c.text, borderRadius: 99, padding: "0 10px", height: "100%", font: "inherit", fontSize: "inherit" });
/** The Focus Timer: the time left, and Start, Pause and Reset. It counts once a second only while it is running on screen. */
function TimerCard({ minutes, c }: { minutes: readonly [number, number]; c: Colours }) {
  const t = useDeskApps((s) => s.timer), [now, setNow] = useState(() => Date.now()), on = running(t);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => { const n = Date.now(); setNow(n); if (leftNow(useDeskApps.getState().timer, minutes, n) <= 0 && finishTimer()) chime(); }, 1000);
    return () => clearInterval(id);
  }, [on, minutes]);
  const left = leftNow(t, minutes, on ? now : Date.now());
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4%", containerType: "size", color: c.text }}>
      <span style={{ fontSize: "9cqh", opacity: 0.7, letterSpacing: "0.08em" }}>{t.phase === "focus" ? "FOCUS" : "REST"}</span>
      <span role="timer" aria-label={`${t.phase === "focus" ? "Focus" : "Rest"}, ${clock(left)} left`} style={{ fontSize: "34cqh", fontWeight: 600, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{clock(left)}</span>
      <span style={{ display: "flex", gap: "4%", height: "16cqh", fontSize: "9cqh" }}>
        <button type="button" style={{ ...btn(c), background: c.accent, color: c.surface, borderColor: c.accent }} onClick={() => (on ? pauseTimer(minutes) : startTimer(minutes))}>{on ? "Pause" : "Start"}</button>
        <button type="button" style={btn(c)} onClick={resetTimer}>Reset</button>
      </span>
    </div>
  );
}
/** The To-Do Card: up to five of the tasks from Tools. A tap ticks one. */
function TodoCard({ c }: { c: Colours }) {
  const todos = useDeskApps((s) => s.todos);
  return (
    <div style={{ position: "absolute", inset: 0, padding: "6%", display: "flex", flexDirection: "column", gap: "3%", containerType: "size", color: c.text }}>
      <span style={{ fontSize: "8cqh", opacity: 0.7, letterSpacing: "0.08em", display: "flex", justifyContent: "space-between" }}>TO DO{todos.some((x) => x.done) && <button type="button" onClick={clearDone} style={{ ...btn(c), height: "auto", padding: "0 8px", fontSize: "8cqh" }}>Clear ticked</button>}</span>
      {!todos.length && <span style={{ fontSize: "9cqh", opacity: 0.6 }}>Add tasks in the Marketplace, under Downloaded, Tools.</span>}
      {todos.slice(0, 5).map((x) => (
        <button key={x.id} type="button" role="checkbox" aria-checked={x.done} onClick={() => tickTodo(x.id)} style={{ pointerEvents: "auto", cursor: "pointer", display: "flex", alignItems: "center", gap: "4%", background: "none", border: 0, color: "inherit", font: "inherit", fontSize: "10cqh", textAlign: "left", padding: 0, opacity: x.done ? 0.5 : 1 }}>
          <span aria-hidden style={{ flex: "none", width: "10cqh", height: "10cqh", borderRadius: 4, border: `2px solid ${c.accent}`, background: x.done ? c.accent : "transparent" }} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textDecoration: x.done ? "line-through" : "none" }}>{x.text}</span>
        </button>
      ))}
    </div>
  );
}

/** The Photo Frame: the pictures a person kept in Tools, one at a time. Empty, it says how to fill it. */
function PhotoCard({ c }: { c: Colours }) {
  const url = useSlideshow(true), count = usePhotoCount((s) => s.count);
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", overflow: "hidden", color: c.text, display: "grid", placeItems: "center" }}>
      {url ? <img src={url} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "8cqh", opacity: 0.7, padding: "0 8%", textAlign: "center", containerType: "size" }}>{count ? "Loading…" : "Pick a folder of pictures in the Marketplace, under Downloaded, Tools."}</span>}
    </div>
  );
}

const One = memo(function One({ item, colours, hour12, font }: { item: ReturnType<typeof useWidgets>[number]; colours: Colours; hour12?: boolean; font: string }) {
  const readings = useDockReadings(item, useDockClock(item), hour12), c = inks(item, colours), { w, h } = item.look.box;
  return (
    <div data-part="widget" data-widget-look={item.name} role="group" aria-label={item.name}
      style={{ position: "relative", flex: "none", width: px(w), height: px(h), boxSizing: "border-box", borderRadius: px(RADII[item.look.box.radius]), background: `${c.surface}d9`, boxShadow: `inset 0 0 0 1px ${c.text}1f, 0 ${px(12)} ${px(32)} rgba(0,0,0,.28)`, backdropFilter: "blur(16px)", color: c.text, fontFamily: font, ...plateStyle(item, colours) }}>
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
