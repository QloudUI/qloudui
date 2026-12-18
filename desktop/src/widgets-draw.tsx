import { useEffect, useState, type CSSProperties } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Hourglass, Moon, Music2, Pause, Play, SkipBack, SkipForward, StickyNote, Sun, Zap, type LucideIcon } from "lucide-react";
import { FONT, place, px } from "./frame";
import { resolve, type Theme, type UiFont } from "./schema/theme";
import type { WidgetProps } from "./schema/widgets";
import { sky, toF, useWeather, type Sky } from "./weather";
import { isLive, press, useNowPlaying, type MediaAction } from "./system-media";

/*
 * How each widget looks on the desktop, in its three looks. Drawn by the app; nothing here runs code from a theme.
 * What the app can't know yet says so (no media until the desktop app reads it, no battery where the browser hides it),
 * instead of showing made-up numbers.
 */
export type WidgetPart = { id: string; frame: Parameters<typeof place>[0]; style: { background: string; text: string; accent: string; radius: string | number; font: string }; props: WidgetProps };

const SKY: Record<Sky, typeof Sun> = { clear: Sun, partly: CloudSun, cloudy: Cloud, fog: CloudFog, drizzle: CloudDrizzle, rain: CloudRain, snow: CloudSnow, storm: CloudLightning };
const i = (n: number, color?: string): CSSProperties => ({ width: px(n), height: px(n), flex: "none", color });
/** The detailed looks' top line: an icon and a short label in the accent colour, and a quiet note at the other end. */
const Head = ({ icon: I, accent, label, end }: { icon: LucideIcon; accent: string; label: string; end?: string }) => (
  <span className="flex items-center justify-between" style={{ gap: px(8), fontSize: px(12), fontWeight: 600, flex: "none" }}>
    <span className="flex min-w-0 items-center" style={{ gap: px(6), color: accent }}><I aria-hidden style={i(14)} /><span className="truncate">{label}</span></span>
    {end && <span style={{ opacity: 0.6, fontWeight: 500, whiteSpace: "nowrap" }}>{end}</span>}
  </span>
);
const NUM: CSSProperties = { fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" };
const dayName = (iso: string, long = false) => new Date(`${iso}T12:00:00`).toLocaleDateString([], { weekday: long ? "long" : "short" });

export function useBattery(ask = true) { // the island reads it too; ask = false skips it (a taskbar with no battery readout)
  const [b, setB] = useState<{ level: number; charging: boolean } | null>(null);
  useEffect(() => {
    type Bat = EventTarget & { level: number; charging: boolean };
    const get = (navigator as { getBattery?: () => Promise<Bat> }).getBattery;
    if (!get || !ask) return; // Firefox and Safari don't say
    let bat: Bat | undefined, on = true;
    const read = () => bat && on && setB({ level: Math.round(bat.level * 100), charging: bat.charging });
    get.call(navigator).then((x) => { bat = x; read(); x.addEventListener("levelchange", read); x.addEventListener("chargingchange", read); }).catch(() => {});
    return () => { on = false; bat?.removeEventListener("levelchange", read); bat?.removeEventListener("chargingchange", read); };
  }, [ask]);
  return b;
}

/** Example weather for the look cards only, so the three looks differ before a city is chosen. Never drawn on the desktop. */
function sampleWeather() {
  const day = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("sv"); };
  return { place: { name: "Example city" }, weather: { now: { temp: 21, code: 1, day: true }, days: [1, 2, 61, 0].map((code, n) => ({ date: day(n), code, high: 22 - n, low: 13 - n })) } };
}

function Weather({ p, accent, sample }: { p: Extract<WidgetProps, { kind: "weather" }>; accent: string; sample?: boolean }) {
  const real = useWeather();
  useEffect(() => {
    const go = () => void useWeather.getState().refresh();
    go();
    const id = setInterval(go, 10 * 60_000);
    return () => clearInterval(id);
  }, [real.place]);
  const { place: city, weather } = sample && !(real.place && real.weather) ? sampleWeather() : real;
  const t = (c: number) => `${Math.round(p.units === "f" ? toF(c) : c)}°`;
  if (!city || !weather) return (
    <div className="flex h-full flex-col justify-center" style={{ gap: px(6) }}>
      <CloudSun aria-hidden style={i(p.look === "small" ? 26 : 34, accent)} />
      <span style={{ fontSize: px(13), opacity: 0.8 }}>{city ? "Getting the weather…" : "Choose a city in the widget's settings"}</span>
    </div>
  );
  const now = sky(weather.now.code), Icon = now.sky === "clear" && !weather.now.day ? Moon : SKY[now.sky];
  if (p.look === "small") return (
    <div className="flex h-full items-center" style={{ gap: px(12) }}>
      <Icon aria-hidden style={i(34, accent)} />
      <span className="flex flex-col"><span style={{ fontSize: px(26), fontWeight: 600, lineHeight: 1 }}>{t(weather.now.temp)}</span><span style={{ fontSize: px(12), opacity: 0.75 }}>{city.name}</span></span>
    </div>
  );
  if (p.look === "bold") return (
    <div className="flex h-full flex-col justify-between">
      <span style={{ fontSize: px(13), opacity: 0.8 }}>{city.name}</span>
      <span className="flex items-end justify-between"><span style={{ fontSize: px(64), fontWeight: 300, lineHeight: 0.9 }}>{t(weather.now.temp)}</span><Icon aria-hidden style={i(44, accent)} /></span>
      <span style={{ fontSize: px(13) }}>{now.label}</span>
    </div>
  );
  return (
    <div className="flex h-full flex-col" style={{ gap: px(10) }}>
      <div className="flex items-center justify-between">
        <span className="flex flex-col"><span style={{ fontSize: px(13), opacity: 0.8 }}>{city.name}</span><span style={{ fontSize: px(34), fontWeight: 600, lineHeight: 1.1 }}>{t(weather.now.temp)}</span><span style={{ fontSize: px(12), opacity: 0.8 }}>{now.label}</span></span>
        <Icon aria-hidden style={i(46, accent)} />
      </div>
      <div className="mt-auto grid grid-cols-4" style={{ gap: px(6), paddingTop: px(8), borderTop: "1px solid currentColor", borderColor: "color-mix(in srgb, currentColor 15%, transparent)" }}>
        {weather.days.slice(0, 4).map((d) => { const D = SKY[sky(d.code).sky]; return (
          <span key={d.date} className="flex flex-col items-center" style={{ gap: px(3), fontSize: px(11) }}>
            <span style={{ opacity: 0.75 }}>{dayName(d.date)}</span><D aria-hidden style={i(16, accent)} /><span>{t(d.high)} <span style={{ opacity: 0.6 }}>{t(d.low)}</span></span>
          </span>
        ); })}
      </div>
    </div>
  );
}

export function Calendar({ p, accent, now, bg }: { p: Extract<WidgetProps, { kind: "calendar" }>; accent: string; now: Date; bg: string }) {
  const month = now.toLocaleDateString([], { month: "long" });
  if (p.look === "small") return (
    <div className="flex h-full flex-col justify-center">
      <span style={{ fontSize: px(12), color: accent, fontWeight: 600 }}>{now.toLocaleDateString([], { weekday: "long" })}</span>
      <span style={{ fontSize: px(40), fontWeight: 600, lineHeight: 1 }}>{now.getDate()}</span>
    </div>
  );
  if (p.look === "bold") return (
    <div className="flex h-full flex-col justify-between">
      <span style={{ fontSize: px(13), opacity: 0.8 }}>{now.getFullYear()}</span>
      <span style={{ fontSize: px(44), fontWeight: 700, lineHeight: 0.95 }}>{month}</span>
      <span style={{ fontSize: px(14) }}>{now.toLocaleDateString([], { weekday: "long", day: "numeric" })}</span>
    </div>
  );
  const first = new Date(now.getFullYear(), now.getMonth(), 1), days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const shift = (first.getDay() - (p.weekStart === "monday" ? 1 : 0) + 7) % 7;
  const heads = Array.from({ length: 7 }, (_, k) => new Date(2024, 0, (p.weekStart === "monday" ? 1 : 7) + k).toLocaleDateString([], { weekday: "narrow" })); // 1 Jan 2024 was a Monday
  // the month fills the widget: its rows share the height, days gone by are quieter, today is a filled dot (in a panel of natural height the rows keep their least height)
  return (
    <div className="flex h-full flex-col" style={{ gap: px(8) }}>
      <span className="flex items-baseline justify-between" style={{ fontSize: px(15), fontWeight: 600 }}><span style={{ color: accent }}>{month}</span><span style={{ fontSize: px(13), opacity: 0.55, ...NUM }}>{now.getFullYear()}</span></span>
      <div className="grid grid-cols-7 text-center" style={{ columnGap: px(2), fontSize: px(10), fontWeight: 600, opacity: 0.5 }}>{heads.map((h, k) => <span key={k}>{h}</span>)}</div>
      <div className="grid flex-1 grid-cols-7 text-center" style={{ gridAutoRows: `minmax(${px(18)}, 1fr)`, columnGap: px(2), fontSize: px(11), ...NUM }}>
        {Array.from({ length: shift }, (_, k) => <span key={`s${k}`} />)}
        {Array.from({ length: days }, (_, k) => k + 1 === now.getDate()
          ? <span key={k} data-today className="grid place-items-center"><span className="grid place-items-center" style={{ width: px(22), height: px(22), borderRadius: 99, background: accent, color: bg, fontWeight: 700 }}>{k + 1}</span></span>
          : <span key={k} className="grid place-items-center" style={{ opacity: k + 1 < now.getDate() ? 0.4 : 1 }}>{k + 1}</span>)}
      </div>
    </div>
  );
}

/** Whole days from today to the date, counting today as 0. */
export const daysTo = (date: string, now: Date) => Math.round((new Date(`${date}T00:00:00`).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000);

function Countdown({ p, accent, now }: { p: Extract<WidgetProps, { kind: "countdown" }>; accent: string; now: Date }) {
  const n = daysTo(p.date, now), what = n > 1 ? `${n} days` : n === 1 ? "1 day" : n === 0 ? "Today" : `${-n} day${n === -1 ? "" : "s"} ago`;
  const when = new Date(`${p.date}T12:00:00`).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" });
  if (p.look === "small") return (
    <div className="flex h-full flex-col justify-center"><span style={{ fontSize: px(24), fontWeight: 600, color: accent, lineHeight: 1.1 }}>{what}</span><span style={{ fontSize: px(12), opacity: 0.8 }}>{p.label}</span></div>
  );
  if (p.look === "bold") return (
    <div className="flex h-full flex-col justify-center" style={{ gap: px(4) }}>
      <span style={{ fontSize: px(60), fontWeight: 700, lineHeight: 0.9, color: accent }}>{n > 0 ? n : what}</span>
      <span style={{ fontSize: px(14) }}>{n > 0 ? `${n === 1 ? "day" : "days"} until ${p.label}` : p.label}</span>
    </div>
  );
  const weekday = new Date(`${p.date}T12:00:00`).toLocaleDateString([], { weekday: "long" });
  return (
    <div className="flex h-full flex-col justify-between">
      <Head icon={Hourglass} accent={accent} label={p.label} />
      {n > 0
        ? <span className="flex items-baseline" style={{ gap: px(8) }}><span style={{ fontSize: px(60), fontWeight: 700, lineHeight: 0.9, ...NUM }}>{n}</span><span style={{ fontSize: px(15), opacity: 0.7 }}>{n === 1 ? "day to go" : "days to go"}</span></span>
        : <span style={{ fontSize: px(36), fontWeight: 700, lineHeight: 1, color: accent }}>{what}</span>}
      <span style={{ fontSize: px(12), opacity: 0.65, paddingTop: px(8), borderTop: "1px solid color-mix(in srgb, currentColor 15%, transparent)" }}>{weekday}, {when}</span>
    </div>
  );
}

function Note({ p, accent }: { p: Extract<WidgetProps, { kind: "note" }>; accent: string }) {
  const text = p.text || "Write your note in the widget's settings";
  if (p.look === "bold") return <p className="flex h-full items-center" style={{ fontSize: px(22), fontWeight: 600, lineHeight: 1.25, margin: 0, overflow: "hidden" }}>{text}</p>;
  if (p.look === "small") return <p style={{ fontSize: px(13), lineHeight: 1.4, margin: 0, height: "100%", overflow: "hidden", whiteSpace: "pre-wrap", opacity: p.text ? 1 : 0.7 }}>{text}</p>;
  // detailed: the words at reading size under a label, fading out at the foot if they run long instead of being cut mid-line
  return (
    <div className="flex h-full flex-col" style={{ gap: px(10) }}>
      <Head icon={StickyNote} accent={accent} label="Note" />
      <p className="flex-1" style={{ fontSize: px(17), fontWeight: 500, lineHeight: 1.35, margin: 0, overflow: "hidden", whiteSpace: "pre-wrap", opacity: p.text ? 1 : 0.7, maskImage: "linear-gradient(to bottom, #000 75%, transparent)" }}>{text}</p>
    </div>
  );
}

function Battery({ p, accent }: { p: Extract<WidgetProps, { kind: "battery" }>; accent: string }) {
  const b = useBattery();
  if (!b) return <div className="flex h-full items-center" style={{ gap: px(10), fontSize: px(13), opacity: 0.8 }}><BatteryMedium aria-hidden style={i(26)} />This computer doesn't share its battery level here</div>;
  const Icon = b.charging ? BatteryCharging : b.level > 70 ? BatteryFull : b.level > 25 ? BatteryMedium : BatteryLow;
  if (p.look === "small") return <div className="flex h-full items-center" style={{ gap: px(10) }}><Icon aria-hidden style={i(30, accent)} /><span style={{ fontSize: px(24), fontWeight: 600 }}>{b.level}%</span></div>;
  if (p.look === "bold") return <div className="flex h-full flex-col justify-center" style={{ gap: px(6) }}><span style={{ fontSize: px(60), fontWeight: 700, lineHeight: 0.9, ...NUM }}>{b.level}%</span><span style={{ fontSize: px(13), opacity: 0.8 }}>{b.charging ? "Charging" : "On battery"}</span></div>;
  // detailed: the level big, then ten cells that fill from the left, one for every tenth of charge
  return (
    <div className="flex h-full flex-col justify-between">
      <Head icon={Icon} accent={accent} label="Battery" end={b.charging ? "Charging" : "On battery"} />
      <span className="flex items-center" style={{ gap: px(8) }}><span style={{ fontSize: px(52), fontWeight: 700, lineHeight: 0.9, ...NUM }}>{b.level}<span style={{ fontSize: px(24), fontWeight: 500, opacity: 0.6 }}>%</span></span>{b.charging && <Zap aria-hidden style={i(22, accent)} fill="currentColor" />}</span>
      <span role="meter" aria-label="Battery level" aria-valuenow={b.level} aria-valuemin={0} aria-valuemax={100} className="grid grid-cols-10" style={{ gap: px(4), height: px(24) }}>
        {Array.from({ length: 10 }, (_, k) => <span key={k} style={{ borderRadius: px(5), background: k < Math.max(b.level > 0 ? 1 : 0, Math.round(b.level / 10)) ? accent : "color-mix(in srgb, currentColor 12%, transparent)" }} />)}
      </span>
    </div>
  );
}

function Media({ p, accent, bg }: { p: Extract<WidgetProps, { kind: "media" }>; accent: string; bg: string }) {
  // on the desktop: what Windows says is playing, and buttons that work (the desk takes the pointer over this widget only);
  // in the preview: "Nothing playing" and buttons drawn faint, as nothing can be pressed there
  const song = useNowPlaying(), live = isLive();
  // round: the play button of the bigger looks, a filled disc in the accent colour, the way music widgets mark the one button that matters
  const btn = (a: MediaAction, I: typeof Pause, size: number, label: string, round?: number) => {
    const look: CSSProperties = round ? { width: px(round), height: px(round), borderRadius: 99, background: accent, color: bg } : {};
    const icon = <I aria-hidden style={i(size)} fill={round ? "currentColor" : "none"} />;
    return live
      ? <button type="button" aria-label={label} onClick={() => press(a)} className="grid place-items-center" style={{ background: "none", border: 0, padding: round ? 0 : px(4), color: "inherit", cursor: "pointer", flex: "none", ...look }}>{icon}</button>
      : <span className="grid place-items-center" style={{ flex: "none", ...look }}>{icon}</span>;
  };
  const controls = <span className="flex items-center" style={{ gap: px(live ? 4 : 12), opacity: live ? 0.9 : 0.55 }}>
    {btn("previous", SkipBack, 14, "Previous")}{btn("toggle", song?.playing ? Pause : Play, 18, song?.playing ? "Pause" : "Play")}{btn("next", SkipForward, 14, "Next")}</span>;
  const title = song?.title ?? "Nothing playing";
  const sub = song ? (song.artist || (song.playing ? "Playing" : "Paused")) : live || isTauri() ? "Play music in any app and it shows here" : "Music shows here once the desktop app can read it";
  if (p.look === "small") return <div className="flex h-full items-center justify-between" style={{ gap: px(10) }}><span className="flex min-w-0 items-center" style={{ gap: px(8), fontSize: px(13) }}><Music2 aria-hidden style={i(18, accent)} /><span className="truncate">{title}</span></span>{controls}</div>;
  const art = (n: number) => <span className="grid place-items-center" style={{ width: px(n), height: px(n), borderRadius: px(12), background: `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 25%, ${bg}))`, color: bg, flex: "none" }}><Music2 aria-hidden style={i(n * 0.4)} /></span>;
  const bigControls = <span className="flex items-center" style={{ gap: px(10), opacity: live || song ? 1 : 0.55 }}>
    {btn("previous", SkipBack, 16, "Previous")}{btn("toggle", song?.playing ? Pause : Play, 18, song?.playing ? "Pause" : "Play", 40)}{btn("next", SkipForward, 16, "Next")}</span>;
  const state = song ? (song.playing ? "Now playing" : "Paused") : "Music";
  if (p.look === "bold") return (
    <div className="flex h-full flex-col justify-between">
      <span className="flex items-start justify-between">{art(60)}{bigControls}</span>
      <span className="flex min-w-0 flex-col" style={{ gap: px(2) }}><span className="truncate" style={{ fontSize: px(22), fontWeight: 700, lineHeight: 1.15 }}>{title}</span><span className="truncate" style={{ fontSize: px(13), opacity: 0.7 }}>{sub}</span></span>
    </div>
  );
  return (
    <div className="flex h-full flex-col justify-between">
      <Head icon={Music2} accent={accent} label={state} />
      <span className="flex min-w-0 items-center" style={{ gap: px(12) }}>{art(56)}<span className="flex min-w-0 flex-col" style={{ gap: px(3) }}><span className="truncate" style={{ fontSize: px(16), fontWeight: 600 }}>{title}</span><span className="truncate" style={{ fontSize: px(12), opacity: 0.7 }}>{sub}</span></span></span>
      <span className="flex justify-center">{bigControls}</span>
    </div>
  );
}

/** Size of each look on a 1280 px wide screen; the calendar's month needs a little more height. */
export const widgetSize = (kind: WidgetProps["kind"], look: WidgetProps["look"]) => look === "small" ? { width: 230, height: 86 } : look === "bold" ? { width: 260, height: 170 } : kind === "calendar" ? { width: 280, height: 250 } : { width: 300, height: 200 };
/** How much bigger than its look's own size a widget is drawn: a widget is resized by its frame, so a theme needs no new field. */
export const widgetScale = (w: Pick<WidgetPart, "frame" | "props">) => typeof w.frame.width === "number" ? w.frame.width / widgetSize(w.props.kind, w.props.look).width : 1;
export const MIN_SCALE = 0.6, MAX_SCALE = 2;
/** The frame size for a look at a scale, rounded to whole px. */
export const scaled = (kind: WidgetProps["kind"], look: WidgetProps["look"], k: number) => { const b = widgetSize(kind, look); return { width: Math.round(b.width * k), height: Math.round(b.height * k) }; };

/** One widget, where its frame puts it, in its theme colours. */
/** sample: the look cards on the Widgets page, which show example weather until a city is chosen. */
export function WidgetView({ t, w, now, selected, sample }: { t: Theme; w: WidgetPart; now: Date; selected?: boolean; sample?: boolean }) {
  const bg = resolve(t, w.style.background), text = resolve(t, w.style.text), accent = resolve(t, w.style.accent), r = Number(resolve(t, w.style.radius));
  const p = w.props, k = widgetScale(w), f = w.frame;
  const inner = { width: px((typeof f.width === "number" ? f.width : 0) / k), height: px((typeof f.height === "number" ? f.height : widgetSize(p.kind, p.look).height * k) / k) };
  return (
    <div data-part="widget" data-widget={p.kind} data-id={w.id} style={place(w.frame)}>
    {/* drawn at its look's own size and scaled to the frame, so a bigger widget is bigger all over, type included */}
    <div className="overflow-hidden" style={{
      ...(k !== 1 && { position: "absolute", left: 0, top: 0, width: inner.width, height: inner.height, transform: `scale(${k})`, transformOrigin: "0 0" }), ...(k === 1 && { width: "100%", height: "100%" }),
      textAlign: "left", boxSizing: "border-box", color: text, fontFamily: FONT[resolve(t, w.style.font) as UiFont] ?? FONT.system,
      padding: px(16), background: `${bg}d9`, borderRadius: px(r + 4), boxShadow: `inset 0 0 0 1px ${text}1f, 0 ${px(12)} ${px(32)} rgba(0,0,0,.28)`, backdropFilter: "blur(16px)",
      ...(selected && { outline: `${px(2)} solid ${accent}`, outlineOffset: px(3) }),
    }}>
      {p.kind === "weather" ? <Weather p={p} accent={accent} sample={sample} />
        : p.kind === "calendar" ? <Calendar p={p} accent={accent} now={now} bg={bg} />
        : p.kind === "countdown" ? <Countdown p={p} accent={accent} now={now} />
        : p.kind === "note" ? <Note p={p} accent={accent} />
        : p.kind === "battery" ? <Battery p={p} accent={accent} />
        : <Media p={p} accent={accent} bg={bg} />}
    </div>
    </div>
  );
}
