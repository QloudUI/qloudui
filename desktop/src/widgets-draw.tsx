import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Folder, Laptop, Moon, Music2, Pause, Play, SkipBack, SkipForward, Sun, Zap } from "lucide-react";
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
/*
 * Drawn the way Apple draws its own widgets (Human Interface Guidelines, Widgets): a flat card, one job, the type doing the work.
 * A small capitalised label in the widget's colour, one large number in a light weight, and a secondary line at 60 percent.
 * Small, Detailed and Bold are Apple's small, medium and large sizes.
 */
const SEC: CSSProperties = { opacity: 0.6 };
const NUM: CSSProperties = { fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" };
/** Apple's rounded figures (Batteries, timers): SF Pro Rounded on a Mac, the bundled Nunito elsewhere. */
const ROUNDED = '"SF Pro Rounded", ui-rounded, "Nunito Variable", system-ui, sans-serif';
const Caps = ({ color, children }: { color: string; children: ReactNode }) => <span style={{ fontSize: px(12), fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color, lineHeight: 1.25, whiteSpace: "nowrap" }}>{children}</span>;
// tracking by size, as SF does: big figures pull in, the rest stays near zero
const Big = ({ n, weight = 400, children, style }: { n: number; weight?: number; children: ReactNode; style?: CSSProperties }) => <span style={{ fontSize: px(n), fontWeight: weight, lineHeight: 1, ...NUM, letterSpacing: n >= 40 ? "-0.03em" : "-0.015em", ...style }}>{children}</span>;
const dayName = (iso: string, long = false) => new Date(`${iso}T12:00:00`).toLocaleDateString([], { weekday: long ? "long" : "short" });

/** A month as Calendar draws it: weekday letters, the days in rows that share the height, one day in a filled circle. */
function Month({ year, month, mark, today, accent, bg, weekStart, size }: { year: number; month: number; mark: number; today?: boolean; accent: string; bg: string; weekStart: "monday" | "sunday"; size: number }) {
  const days = new Date(year, month + 1, 0).getDate(), shift = (new Date(year, month, 1).getDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;
  const heads = Array.from({ length: 7 }, (_, k) => new Date(2024, 0, (weekStart === "monday" ? 1 : 7) + k).toLocaleDateString([], { weekday: "narrow" })); // 1 Jan 2024 was a Monday
  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ gap: px(size * 0.35) }}>
      <div className="grid grid-cols-7 text-center" style={{ fontSize: px(size * 0.85), fontWeight: 600, ...SEC }}>{heads.map((h, k) => <span key={k}>{h}</span>)}</div>
      <div className="grid flex-1 grid-cols-7 text-center" style={{ gridAutoRows: `minmax(${px(size * 1.45)}, 1fr)`, fontSize: px(size), fontWeight: 500, ...NUM }}>
        {Array.from({ length: shift }, (_, k) => <span key={`s${k}`} />)}
        {Array.from({ length: days }, (_, k) => k + 1 === mark
          ? <span key={k} data-today={today || undefined} data-mark={today ? undefined : true} className="grid place-items-center"><span className="grid place-items-center" style={{ width: px(size * 1.9), height: px(size * 1.9), borderRadius: 99, background: accent, color: bg, fontWeight: 700 }}>{k + 1}</span></span>
          : <span key={k} className="grid place-items-center">{k + 1}</span>)}
      </div>
    </div>
  );
}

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

/** Weather is the one Apple widget with a picture of the sky behind it: a blue that follows the weather, darker at night. */
const SKY_BG: Record<Sky | "night", [string, string]> = {
  clear: ["#0a4fb3", "#5b9fe8"], partly: ["#2461b0", "#78aae0"], cloudy: ["#51677a", "#8599ab"], fog: ["#5c6771", "#8e98a1"],
  drizzle: ["#41576a", "#71869a"], rain: ["#34495c", "#5f7488"], snow: ["#5f7b99", "#9db3cb"], storm: ["#2a3346", "#4d5a72"], night: ["#0b1631", "#2b3f6b"],
};
function Weather({ p, sample }: { p: Extract<WidgetProps, { kind: "weather" }>; sample?: boolean }) {
  const real = useWeather();
  useEffect(() => {
    const go = () => void useWeather.getState().refresh();
    go();
    const id = setInterval(go, 10 * 60_000);
    return () => clearInterval(id);
  }, [real.place]);
  const { place: city, weather } = sample && !(real.place && real.weather) ? sampleWeather() : real;
  const t = (c: number) => `${Math.round(p.units === "f" ? toF(c) : c)}°`;
  const now = weather ? sky(weather.now.code) : null, night = !!weather && !weather.now.day;
  const [a, b] = SKY_BG[now ? (night && (now.sky === "clear" || now.sky === "partly") ? "night" : now.sky) : "clear"];
  const icon = (code: number, n: number, isNight = false) => { const k = sky(code).sky, I = k === "clear" && isNight ? Moon : SKY[k]; return <I aria-hidden style={i(n, k === "clear" && !isNight ? "#ffd60a" : "#fff")} fill={k === "partly" ? "none" : "currentColor"} />; }; // filled, as Apple's weather symbols are
  const fill = <span aria-hidden style={{ position: "absolute", inset: 0, zIndex: -1, background: `linear-gradient(180deg, ${a}, ${b})` }} />;
  if (!city || !weather || !now) return (
    <div className="flex h-full flex-col justify-between" style={{ color: "#fff" }}>{fill}
      <CloudSun aria-hidden style={i(30, "#fff")} />
      <span style={{ fontSize: px(14), fontWeight: 600, lineHeight: 1.3 }}>{city ? "Getting the weather…" : "Choose a city in the widget's settings"}</span>
    </div>
  );
  // the medium one is only 170 tall, so its figure is smaller and the forecast row keeps its air
  const top = <span className="flex flex-col" style={{ minWidth: 0 }}><span className="truncate" style={{ fontSize: px(15), fontWeight: 600 }}>{city.name}</span><Big n={p.look === "detailed" ? 40 : 50} weight={300}>{t(weather.now.temp)}</Big></span>;
  const today = weather.days[0], hl = today ? `H:${t(today.high)} L:${t(today.low)}` : "";
  const cond = <span className="flex flex-col" style={{ gap: px(2), fontSize: px(14), fontWeight: 600, lineHeight: 1.2 }}>{icon(weather.now.code, 18, night)}<span>{now.label}</span><span>{hl}</span></span>;
  const body = p.look === "small" ? <>{top}{cond}</> : (() => {
    const head = <span className="flex items-start justify-between">{top}<span className="flex flex-col items-end" style={{ gap: px(3), fontSize: px(13), fontWeight: 600, textAlign: "right" }}>{icon(weather.now.code, 20, night)}<span>{now.label}</span><span>{hl}</span></span></span>;
    if (p.look === "detailed") return <>{head}
      <span className="grid grid-cols-4" style={{ gap: px(4) }}>{weather.days.slice(0, 4).map((d, n) => (
        <span key={d.date} className="flex flex-col items-center" style={{ gap: px(5), fontSize: px(13), fontWeight: 600 }}><span style={SEC}>{n ? dayName(d.date) : "Today"}</span>{icon(d.code, 20)}<span style={NUM}>{t(d.high)}</span></span>
      ))}</span></>;
    const lo = Math.min(...weather.days.map((d) => d.low)), span = Math.max(1, Math.max(...weather.days.map((d) => d.high)) - lo);
    return <>{head}
      <span className="flex flex-1 flex-col" style={{ marginTop: px(18) }}><span style={{ fontSize: px(12), fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.02em", ...SEC, paddingBottom: px(8), borderBottom: "1px solid rgba(255,255,255,.25)" }}>4-day forecast</span>{weather.days.slice(0, 4).map((d, n) => (
        <span key={d.date} className="grid items-center" style={{ gridTemplateColumns: `${px(64)} ${px(28)} ${px(40)} 1fr ${px(40)}`, gap: px(8), flex: 1, fontSize: px(15), fontWeight: 600, borderBottom: n < 3 ? "1px solid rgba(255,255,255,.18)" : 0 }}>
          <span>{n ? dayName(d.date) : "Today"}</span>{icon(d.code, 20)}<span style={{ ...SEC, textAlign: "right", ...NUM }}>{t(d.low)}</span>
          <span style={{ position: "relative", height: px(5), borderRadius: 99, background: "rgba(255,255,255,.22)" }}><span style={{ position: "absolute", top: 0, bottom: 0, borderRadius: 99, left: `${((d.low - lo) / span) * 100}%`, right: `${100 - ((d.high - lo) / span) * 100}%`, background: "linear-gradient(90deg, #9fd8ff, #ffd60a)" }} /></span>
          <span style={NUM}>{t(d.high)}</span>
        </span>
      ))}</span></>;
  })();
  return <div className="flex h-full flex-col justify-between" style={{ color: "#fff" }}>{fill}{body}</div>;
}

export function Calendar({ p, accent, now, bg }: { p: Extract<WidgetProps, { kind: "calendar" }>; accent: string; now: Date; bg: string }) {
  const weekday = now.toLocaleDateString([], { weekday: "long" }), month = now.toLocaleDateString([], { month: "long" });
  const head = (n: number) => <span className="flex flex-col" style={{ flex: "none" }}><Caps color={accent}>{weekday}</Caps><Big n={n}>{now.getDate()}</Big></span>;
  const grid = (size: number) => <Month year={now.getFullYear()} month={now.getMonth()} mark={now.getDate()} today accent={accent} bg={bg} weekStart={p.weekStart} size={size} />;
  // the small look is Apple's small Month widget: no events to list, so the month fills it
  if (p.look === "small") return <div className="flex h-full flex-col" style={{ gap: px(6) }}><Caps color={accent}>{month}</Caps>{grid(9)}</div>;
  if (p.look === "detailed") return (
    <div className="flex h-full" style={{ gap: px(18) }}>
      <span className="flex flex-col justify-between" style={{ width: px(112), flex: "none" }}>{head(48)}<span style={{ fontSize: px(13), fontWeight: 500, ...SEC }}>{month}</span></span>
      {grid(10)}
    </div>
  );
  // the large look: the day on top, the whole month under it (the notifications panel shows this one too)
  return (
    <div className="flex h-full flex-col" style={{ gap: px(14) }}>
      <span className="flex items-end justify-between">{head(56)}<span style={{ fontSize: px(15), fontWeight: 600, ...SEC }}>{month} {now.getFullYear()}</span></span>
      {grid(14)}
    </div>
  );
}

/** Whole days from today to the date, counting today as 0. */
export const daysTo = (date: string, now: Date) => Math.round((new Date(`${date}T00:00:00`).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000);

/** Apple has no countdown widget: this one follows Calendar's layout and the Clock timer's orange. */
function Countdown({ p, accent, now, bg }: { p: Extract<WidgetProps, { kind: "countdown" }>; accent: string; now: Date; bg: string }) {
  const n = daysTo(p.date, now), when = new Date(`${p.date}T12:00:00`);
  const unit = n === 1 ? "day" : "days", past = n < 0 ? `${-n} day${n === -1 ? "" : "s"} ago` : "Today";
  const date = when.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  const count = (size: number) => n > 0
    ? <span className="flex items-baseline" style={{ gap: px(size * 0.12) }}><Big n={size} weight={400} style={{ fontFamily: ROUNDED }}>{n}</Big><span style={{ fontSize: px(Math.max(14, size * 0.28)), fontWeight: 500, ...SEC }}>{unit}</span></span>
    : <Big n={size * 0.6} weight={500} style={{ color: accent }}>{past}</Big>;
  const label = <span className="truncate" style={{ fontSize: px(12), fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: accent }}>{p.label}</span>;
  const grid = (size: number) => <Month year={when.getFullYear()} month={when.getMonth()} mark={when.getDate()} accent={accent} bg={bg} weekStart="monday" size={size} />;
  if (p.look === "small") return <div className="flex h-full flex-col justify-between">{label}{count(56)}<span style={{ fontSize: px(13), fontWeight: 500, ...SEC }}>{date}</span></div>;
  if (p.look === "detailed") return (
    <div className="flex h-full" style={{ gap: px(18) }}>
      <span className="flex min-w-0 flex-col justify-between" style={{ width: px(130), flex: "none" }}>{label}{count(56)}<span style={{ fontSize: px(13), fontWeight: 500, ...SEC }}>{date}</span></span>
      {grid(10)}
    </div>
  );
  return (
    <div className="flex h-full flex-col" style={{ gap: px(12) }}>
      {label}{count(96)}
      <span style={{ fontSize: px(15), fontWeight: 500, ...SEC }}>{when.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
      {grid(13)}
    </div>
  );
}

/** Notes: a yellow band with the app's name, a dotted rule, then the words. */
function Note({ p, accent }: { p: Extract<WidgetProps, { kind: "note" }>; accent: string }) {
  const text = p.text || "Write your note in the widget's settings";
  const size = p.look === "small" ? 17 : p.look === "detailed" ? 19 : 26;
  return (
    <div className="flex h-full flex-col">
      <span className="flex items-center" style={{ flex: "none", gap: px(8), margin: `${px(-16)} ${px(-16)} 0`, padding: `0 ${px(16)}`, height: px(p.look === "bold" ? 60 : 46), background: `linear-gradient(180deg, ${accent}, color-mix(in srgb, ${accent} 80%, #ff9500))`, color: "#fff", fontSize: px(p.look === "bold" ? 20 : 17), fontWeight: 700, borderBottom: "2px dotted color-mix(in srgb, currentColor 30%, transparent)" }}>
        <Folder aria-hidden style={i(p.look === "bold" ? 24 : 20)} fill="currentColor" />Notes
      </span>
      <p className="flex-1" style={{ margin: 0, paddingTop: px(12), fontSize: px(size), fontWeight: 400, lineHeight: 1.3, overflow: "hidden", whiteSpace: "pre-wrap", opacity: p.text ? 1 : 0.6, maskImage: "linear-gradient(to bottom, #000 80%, transparent)" }}>{text}</p>
    </div>
  );
}

/** Batteries: a ring that empties with the charge, the device inside it, the percentage large and rounded. Red when low, as Apple does. */
function Ring({ level, color, d, charging }: { level: number | null; color: string; d: number; charging?: boolean }) {
  const w = d * 0.12, r = (d - w) / 2, c = 2 * Math.PI * r, b = d * 0.26, cut = "ring" + useId().replace(/\W/g, "");
  // charging, as Apple draws it: the bolt sits at twelve o'clock in a gap cut out of the ring (the svg is turned -90deg, so twelve o'clock is its right edge)
  return (
    <span className="grid place-items-center" style={{ position: "relative", width: px(d), height: px(d), flex: "none" }}>
      <svg aria-hidden viewBox={`0 0 ${d} ${d}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
        {charging && <mask id={cut}><rect width={d} height={d} fill="#fff" /><circle cx={d - w / 2} cy={d / 2} r={b * 0.62} fill="#000" /></mask>}
        <g mask={charging ? `url(#${cut})` : undefined}>
          <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.16} strokeWidth={w} />
          {level !== null && <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${(Math.max(level, 1) / 100) * c} ${c}`} />}
        </g>
      </svg>
      <Laptop aria-hidden style={i(d * 0.42)} />
      {charging && <Zap aria-hidden data-bolt style={{ ...i(b), position: "absolute", left: "50%", top: px(w / 2 - b / 2), marginLeft: px(-b / 2) }} fill="currentColor" strokeWidth={0} />}
    </span>
  );
}
function Battery({ p, accent }: { p: Extract<WidgetProps, { kind: "battery" }>; accent: string }) {
  const b = useBattery();
  if (!b) return <div className="flex h-full flex-col justify-between"><Ring level={null} color={accent} d={58} /><span style={{ fontSize: px(13), fontWeight: 500, lineHeight: 1.3, ...SEC }}>This computer doesn't share its battery level here</span></div>;
  const color = b.level <= 20 && !b.charging ? "#ff3b30" : accent, status = b.charging ? "Charging" : "On battery";
  const pct = (n: number) => <span role="meter" aria-label="Battery level" aria-valuenow={b.level} aria-valuemin={0} aria-valuemax={100}><Big n={n} weight={400} style={{ fontFamily: ROUNDED }}>{b.level}%</Big></span>;
  if (p.look === "small") return <div className="flex h-full flex-col justify-between"><Ring level={b.level} color={color} d={58} charging={b.charging} />{pct(44)}</div>;
  if (p.look === "detailed") return (
    <div className="flex h-full items-center" style={{ gap: px(24) }}>
      <Ring level={b.level} color={color} d={124} charging={b.charging} />
      <span className="flex flex-col" style={{ gap: px(6) }}>{pct(56)}<span style={{ fontSize: px(15), fontWeight: 500, ...SEC }}>{status}</span></span>
    </div>
  );
  return (
    <div className="flex h-full flex-col items-center justify-center" style={{ gap: px(20) }}>
      <Ring level={b.level} color={color} d={190} charging={b.charging} />
      <span className="flex flex-col items-center" style={{ gap: px(6) }}>{pct(64)}<span style={{ fontSize: px(15), fontWeight: 500, ...SEC }}>{status}</span></span>
    </div>
  );
}

/** Music: the artwork large, the song and the artist under or beside it, and the three buttons as filled glyphs. */
function Media({ p, accent }: { p: Extract<WidgetProps, { kind: "media" }>; accent: string }) {
  // on the desktop: what Windows says is playing, and buttons that work (the desk takes the pointer over this widget only);
  // in the preview: "Nothing playing" and buttons drawn faint, as nothing can be pressed there
  const song = useNowPlaying(), live = isLive();
  const btn = (a: MediaAction, I: typeof Pause, size: number, label: string) => {
    const icon = <I aria-hidden style={i(size)} fill="currentColor" />;
    return live
      ? <button type="button" aria-label={label} onClick={() => press(a)} className="w-press grid place-items-center" style={{ background: "none", border: 0, padding: px(4), color: "inherit", cursor: "pointer", flex: "none" }}>{icon}</button>
      : <span className="grid place-items-center" style={{ padding: px(4), flex: "none" }}>{icon}</span>;
  };
  const controls = (n: number) => <span className="flex items-center justify-between" style={{ gap: px(n * 0.6), opacity: live ? 1 : 0.5 }}>
    {btn("previous", SkipBack, n * 0.8, "Previous")}{btn("toggle", song?.playing ? Pause : Play, n, song?.playing ? "Pause" : "Play")}{btn("next", SkipForward, n * 0.8, "Next")}</span>;
  const title = song?.title ?? "Nothing playing";
  const sub = song ? (song.artist || (song.playing ? "Playing" : "Paused")) : live || isTauri() ? "Play in any app" : "In the desktop app";
  const art = (w: number | string, h: number | string = w) => <span className="grid place-items-center" style={{ width: typeof w === "number" ? px(w) : w, height: typeof h === "number" ? px(h) : h, borderRadius: px(10), background: `linear-gradient(160deg, ${accent}, color-mix(in srgb, ${accent} 55%, #000))`, color: "#fff", flex: "none" }}><Music2 aria-hidden style={i(typeof w === "number" ? w * 0.36 : 56)} /></span>;
  const words = (n: number) => <span className="flex min-w-0 flex-col" style={{ gap: px(2) }}><span className="truncate" style={{ fontSize: px(n), fontWeight: 600 }}>{title}</span><span className="truncate" style={{ fontSize: px(n - 2), ...SEC }}>{sub}</span></span>;
  if (p.look === "small") return (
    <div className="flex h-full flex-col justify-between">
      <span className="flex items-start justify-between">{art(64)}{live ? btn("toggle", song?.playing ? Pause : Play, 22, song?.playing ? "Pause" : "Play") : <Music2 aria-hidden style={i(18, accent)} />}</span>
      {words(14)}
    </div>
  );
  if (p.look === "detailed") return (
    <div className="flex h-full" style={{ gap: px(16) }}>
      {art(138)}
      <span className="flex min-w-0 flex-1 flex-col justify-between">{words(16)}{controls(26)}</span>
    </div>
  );
  return (
    <div className="flex h-full flex-col" style={{ gap: px(14) }}>
      <span className="flex min-h-0 flex-1">{art("100%", "100%")}</span>
      {words(18)}
      <span className="flex justify-center">{controls(32)}</span>
    </div>
  );
}

/** Size of each look on a 1280 px wide screen: Apple's small, medium and large widgets (macOS, in points), so the three keep Apple's proportions. */
export const widgetSize = (_kind: WidgetProps["kind"], look: WidgetProps["look"]) => look === "small" ? { width: 170, height: 170 } : look === "detailed" ? { width: 364, height: 170 } : { width: 364, height: 382 };
/** How much bigger than its look's own size a widget is drawn: a widget is resized by its frame, so a theme needs no new field. */
export const widgetScale = (w: Pick<WidgetPart, "frame" | "props">) => typeof w.frame.width === "number" ? w.frame.width / widgetSize(w.props.kind, w.props.look).width : 1;
export const MIN_SCALE = 0.6, MAX_SCALE = 2;
/** The frame size for a look at a scale, rounded to whole px. */
export const scaled = (kind: WidgetProps["kind"], look: WidgetProps["look"], k: number) => { const b = widgetSize(kind, look); return { width: Math.round(b.width * k), height: Math.round(b.height * k) }; };

/** One widget, where its frame puts it, in its theme colours. */
/** sample: the look cards on the Widgets page, which show example weather until a city is chosen. */
export function WidgetView({ t, w, now, selected, sample }: { t: Theme; w: WidgetPart; now: Date; selected?: boolean; sample?: boolean }) {
  const bg = resolve(t, w.style.background), text = resolve(t, w.style.text), accent = resolve(t, w.style.accent), r = Number(resolve(t, w.style.radius));
  const p = w.props, k = widgetScale(w), base = widgetSize(p.kind, p.look);
  // ponytail: the height always follows the look's own shape, so a widget saved at an older size still draws in Apple's proportions; its saved height is ignored until it's resized
  return (
    <div data-part="widget" data-widget={p.kind} data-id={w.id} className="w-in" style={{ ...place(w.frame), height: px(base.height * k) }}>
    {/* drawn at its look's own size and scaled to the frame, so a bigger widget is bigger all over, type included */}
    <div className="w-card w-round overflow-hidden" style={{
      position: k !== 1 ? "absolute" : "relative", left: 0, top: 0, width: px(base.width), height: px(base.height), ...(k !== 1 && { transform: `scale(${k})`, transformOrigin: "0 0" }),
      isolation: "isolate", textAlign: "left", boxSizing: "border-box", color: text, fontFamily: FONT[resolve(t, w.style.font) as UiFont] ?? FONT.system,
      // flat, as Apple's widgets are: an opaque card, no border, no glow; a soft shadow lifts it off the wallpaper
      padding: px(16), background: bg, ["--wr" as string]: px(r + 4), borderRadius: "var(--wr)", letterSpacing: "0.005em", fontOpticalSizing: "auto", boxShadow: `0 ${px(6)} ${px(20)} rgba(0,0,0,.22)`,
      ...(selected && { outline: `${px(2)} solid ${accent}`, outlineOffset: px(3) }),
    }}>
      {p.kind === "weather" ? <Weather p={p} sample={sample} />
        : p.kind === "calendar" ? <Calendar p={p} accent={accent} now={now} bg={bg} />
        : p.kind === "countdown" ? <Countdown p={p} accent={accent} now={now} bg={bg} />
        : p.kind === "note" ? <Note p={p} accent={accent} />
        : p.kind === "battery" ? <Battery p={p} accent={accent} />
        : <Media p={p} accent={accent} />}
    </div>
    </div>
  );
}
