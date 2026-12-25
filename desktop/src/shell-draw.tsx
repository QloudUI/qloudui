import { useBattery, WidgetView, type WidgetPart } from "./widgets-draw";
import { EXTRAS, extraText, useExtras } from "./taskbar-extras";
import { IslandView } from "./island-draw";
import { hour12Of, useLookLayer } from "./dock-look";
import { BarClock, markStyle, materialStyle, sized, stackedClock, useBarOptions } from "./bar-options";
import { closeApp } from "./native-actions";
import { HideWidgets, CatalogueWidgets } from "./catalogue-widgets";
import type { Loudness } from "./system-media";
import type { PcStats } from "./desk-prefs";
import { createContext, Fragment, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { EXAMPLES, SampleIcon, useSamples } from "./sample-apps";
import { AppWindow as AppsIcon, BatteryMedium, Bell, Bluetooth, ChevronDown, ChevronRight, ChevronUp, Clock3, Focus, Globe, Languages, LayoutGrid, Minus, Moon, Pause, Power, Search, SkipBack, SkipForward, SlidersHorizontal, Square, Sun, UserRound, Volume2, VolumeX, Wifi, X } from "lucide-react";
import { FONT, place, px } from "./frame";
import { barMotion, leaveMs, useArriving, usePanelMotion, useWindowMotion, windowLeaveMs } from "./motion";
import { MENU_H, TrafficLights } from "./mac-draw";
import { trayAppsAt, useTrayApps, type Shape } from "./tray-apps";
import { Notifications } from "./notifications-draw";
import { resolve, type Component, type LauncherComponent, type NotificationsComponent, type StartComponent, type TaskbarComponent, type TaskbarItem, type Theme, type TrayComponent, type UiFont } from "./schema/theme";

/*
 * How the format 2 parts look in a preview. All of them are drawn by the app itself; none of this touches the real
 * Windows taskbar or Start menu. Placeholder apps are plain shapes in the app and our own example apps
 * on the website (sample-apps.tsx), never a real app's name or icon.
 */
export type Popup = "launcher" | "start" | "tray" | "notifications" | "windows" | "overflow";
type Of<T extends Component["type"]> = Extract<Component, { type: T }>;
export const partOf = <T extends Component["type"]>(t: Theme, type: T) => t.components.find((c): c is Of<T> => c.type === type);
/** Whether the theme reads as dark or light, from its background colour's brightness; null when that isn't a plain colour. */
export const themeMode = (t: Theme): "dark" | "light" | null => {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(String(resolve(t, t.designTokens.color.background ?? "")));
  if (!m) return null;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128 ? "dark" : "light";
};
/** The theme's own accent, for the Windows accent: a link to the accent token when there is one, so later changes carry over. */
export const themeAccent = (t: Theme) => ("accent" in t.designTokens.color ? "{color.accent}" : String(resolve(t, partOf(t, "dock")?.style.accent ?? "#5cd2ff")));

/** How far a bottom dock is lifted to sit above a bottom taskbar, in screen pixels. A hidden taskbar takes no room. */
export function taskbarLift(t: Theme) {
  const b = partOf(t, "taskbar");
  return b && b.props.position === "bottom" && !b.props.autoHide ? b.props.height : 0;
}

/** The strip the taskbar takes on the real screen (taskbar-window.tsx): the bar, plus the gap a floating bar or the pills keep from the edge. */
export const barHeight = (t: Theme, b: TaskbarComponent) =>
  b.props.look === "pills" ? b.props.height + 12 : b.props.height + (Number(resolve(t, b.style.radius)) > 0 ? 16 : 0);

export const HOTKEY: Record<LauncherComponent["props"]["hotkey"], string> = {
  "alt+space": "Alt + Space", "ctrl+space": "Ctrl + Space", "ctrl+alt+space": "Ctrl + Alt + Space", "win+shift+space": "Win + Shift + Space",
};

export const TOGGLE: Record<TrayComponent["props"]["toggles"][number], { label: string; icon: typeof Wifi }> = {
  wifi: { label: "Wi-Fi", icon: Wifi }, bluetooth: { label: "Bluetooth", icon: Bluetooth }, volume: { label: "Volume", icon: Volume2 },
  brightness: { label: "Brightness", icon: Sun }, "night-light": { label: "Night light", icon: Moon }, focus: { label: "Focus", icon: Focus },
  battery: { label: "Battery", icon: BatteryMedium }, notifications: { label: "Notifications", icon: Bell }, language: { label: "Language", icon: Languages },
  power: { label: "Power", icon: Power },
};

export type Toggle = TrayComponent["props"]["toggles"][number];
/** Language and Power open menus on Windows, not switches: they're drawn, never turned on or off. */
export const isSwitch = (k: Toggle) => k !== "language" && k !== "power";
/** What's on when Quick settings first opens, as on a fresh Windows: connected, sound and notifications on, the rest off. */
export const TOGGLES_ON: ReadonlySet<Toggle> = new Set<Toggle>(["wifi", "bluetooth", "volume", "brightness", "notifications"]);
/** Which switches are on. The full-size view gives its own, so a press shows in the drawing; everywhere else it's TOGGLES_ON. */
export const TogglesCtx = createContext<ReadonlySet<Toggle>>(TOGGLES_ON);
/** The parts of Windows a button on the real bar can open (src-tauri/src/taskbar.rs, press_shell). */
export type ShellKey = "start" | "search" | "tray" | "stats" | Toggle;
export type VolumeStep = "up" | "down" | "mute";
/** An app that's open on this PC, for the real bar. `icon` is a picture once Windows hands it over. */
export type BarApp = { id: number; key: string; name: string; front: boolean; icon?: string };
/** Set for the taskbar as the real screen draws it (src/taskbar-window.tsx, and Apply's picture of it): only true things show.
 *  On the real screen, press opens a part of Windows, apps are the ones really open and focus brings one forward. The speaker knows
 *  how loud it is (`loud`) and turn changes it; `stats` are this PC's own readings, for the extras you switched on. */
export const LiveBarCtx = createContext<{ press?: (k: ShellKey) => void; apps?: BarApp[]; focus?: (id: number) => void; hover?: (id: number, at: DOMRect | null) => void; loud?: Loudness | null; turn?: (s: VolumeStep) => void; stats?: PcStats | null } | null>(null);
type LiveBar = { press?: (k: ShellKey) => void; loud?: Loudness | null; turn?: (s: VolumeStep) => void } | null;
const button = (label: string, act: () => void) => ({
  role: "button", tabIndex: 0, "aria-label": label, title: label, onClick: act,
  onKeyDown: (e: { key: string; preventDefault(): void }) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } },
});
/** Pointer over an open app's icon: the real bar shows a live preview of its window (src-tauri/src/preview.rs). */
const hovers = (live: { hover?: (id: number, at: DOMRect | null) => void } | null, id: number) => live?.hover
  ? { onPointerEnter: (e: { currentTarget: HTMLElement }) => live.hover!(id, e.currentTarget.getBoundingClientRect()), onPointerLeave: () => live.hover!(id, null) } : {};
const pressable = (live: LiveBar, k: ShellKey, label: string) => (live?.press ? button(label, () => live.press!(k)) : {});
/** What an icon on the real bar opens: its own part of Windows, never all of Quick settings (that has its own button). */
const opens = (live: LiveBar, k: Toggle) => {
  const at = pressable(live, k, TOGGLE[k].label);
  if (k !== "volume" || !live?.turn) return at;
  const turn = live.turn, loud = live.loud;
  return {
    ...at, title: `Volume${loud ? (loud.muted ? ": off" : ` ${loud.level}%`) : ""}. Scroll to change it, middle-click to turn the sound off or on.`,
    onWheel: (e: { deltaY: number }) => { if (e.deltaY) turn(e.deltaY < 0 ? "up" : "down"); },
    onMouseDown: (e: { button: number; preventDefault(): void }) => { if (e.button === 1) { e.preventDefault(); turn("mute"); } }, // not onAuxClick: a middle press starts scrolling first
  };
};
/** A switch's icon, the speaker crossed out when the sound is off. On the real screen that's the PC's own sound. */
const iconOf = (k: Toggle, on: ReadonlySet<Toggle>, live?: LiveBar) => (k === "volume" && (live?.loud ? live.loud.muted || live.loud.level === 0 : !on.has("volume")) ? VolumeX : TOGGLE[k].icon);
/** How loud it is, beside the speaker for a moment after you turn it. */
function Level({ k }: { k: Toggle }) {
  const loud = useContext(LiveBarCtx)?.loud, now = loud ? (loud.muted ? "Off" : `${loud.level}%`) : "", was = useRef(now), [shown, setShown] = useState(false);
  useEffect(() => {
    if (was.current === now) return;
    const first = !was.current; // the first reading isn't a change
    was.current = now;
    if (first) return;
    setShown(true);
    const id = setTimeout(() => setShown(false), 1400);
    return () => clearTimeout(id);
  }, [now]);
  return k === "volume" && shown ? <span data-volume-level style={{ fontVariantNumeric: "tabular-nums" }}>{now}</span> : null;
}

/** What a taskbar can hold, as the Taskbar page lists them. */
export const TASKBAR_ITEM: Record<TaskbarItem, { label: string; icon: typeof Wifi }> = {
  start: { label: "Start button", icon: LayoutGrid }, search: { label: "Search", icon: Search }, apps: { label: "Apps", icon: AppsIcon },
  tray: { label: "Quick settings", icon: SlidersHorizontal }, clock: { label: "Clock", icon: Clock3 },
};
/** The taskbar's items, left to right. A theme that doesn't list them gets what each look always drew. */
export const taskbarItems = (b: TaskbarComponent): TaskbarItem[] => b.props.items ?? (b.props.look === "pills" ? ["clock", "start", "apps", "tray"] : ["start", "apps", "tray", "clock"]);
/** Items before the apps sit on the left, items after them on the right. Without apps, the last of two or more sits on the right. */
function sides(items: TaskbarItem[]) {
  const i = items.indexOf("apps"), n = i >= 0 ? i : Math.max(1, items.length - 1);
  return { left: items.slice(0, n), apps: i >= 0, right: items.slice(i >= 0 ? i + 1 : n) };
}

/** Buttons per row in quick settings, from its width: two when narrow, four when wide. */
export const columns = (width: number) => (width < 330 ? 2 : width < 430 ? 3 : 4);
const trayColumns = (r: TrayComponent) => columns(r.frame.width === "auto" ? 360 : r.frame.width);
/**
 * The quick settings icons on the taskbar: the ones picked for it, or else the Quick settings buttons (the first four on a bar,
 * all of them as pills), or Wi-Fi, volume and battery when there is no Quick settings.
 */
export function trayIconsOf(t: Theme, b: TaskbarComponent): TrayComponent["props"]["toggles"] {
  if (b.props.trayIcons) return b.props.trayIcons;
  const r = partOf(t, "tray"), keys = r?.props.toggles.length ? r.props.toggles : (["wifi", "volume", "battery"] as const);
  return b.props.look === "pills" ? [...keys] : keys.slice(0, 4);
}

/** Corner radius in pixels for each window corner style, as Windows 11 draws them. */
export const CORNER: Record<NonNullable<Theme["windows"]>["corners"], { px: number; label: string }> = {
  default: { px: 8, label: "Windows decides" }, round: { px: 8, label: "Round" }, small: { px: 4, label: "Slightly round" }, square: { px: 0, label: "Square" },
};

export const icon = (n: number, color?: string): CSSProperties => ({ width: px(n), height: px(n), flex: "none", color });
export const bar = (w: string, n: number, color: string): CSSProperties => ({ width: w, height: px(n), borderRadius: 99, background: color, flex: "none" });

/** Your language as a short tag, as a custom top bar shows it: "EN", "IT". */
const lang = () => (typeof navigator === "object" && navigator.language ? navigator.language.slice(0, 2).toUpperCase() : "EN");

/** Other apps' tray icons, as plain shapes (never real apps' icons): the pinned ones sit beside Quick settings, the rest wait in a flyout
 *  behind the chevron. Hidden ones aren't drawn. The flyout hangs off the chevron so it opens where the chevron is, in the bar's colours. */
const SHAPE: Record<Shape, CSSProperties> = {
  circle: { borderRadius: "50%" }, square: { borderRadius: "22%" },
  triangle: { clipPath: "polygon(50% 8%, 96% 92%, 4% 92%)" }, diamond: { clipPath: "polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)" },
};
function TrayApps({ b, bg, accent, text, size, open, style, className, col }: { b: TaskbarComponent; bg: string; accent: string; text: string; size: number; open?: Popup; style?: CSSProperties; className?: string; col?: boolean }) {
  const live = useContext(LiveBarCtx);
  const place = useTrayApps((s) => s.place), pinned = trayAppsAt(place, "taskbar"), rest = trayAppsAt(place, "overflow"), top = b.props.position === "top";
  if (live || (!pinned.length && !rest.length)) return null; // shapes, not other apps' real icons: the real screen leaves them out
  const shape = (a: { id: string; shape: Shape }, i: number) => <span key={a.id} data-tray-app={a.id} style={{ ...icon(size), ...SHAPE[a.shape], background: i % 2 ? `${text}b0` : accent }} />;
  const Chevron = col ? ChevronRight : top ? ChevronDown : ChevronUp; // on a bar standing up on the left, the flyout opens to its right
  return (
    <span data-tray-apps className={`flex items-center ${className ?? ""}`} style={{ gap: px(8), flexDirection: col ? "column" : undefined, ...style }}>
      {pinned.map(shape)}
      {rest.length > 0 && (
        <span data-tray-chevron className="relative flex">
          <Chevron aria-hidden style={icon(size)} />
          {open === "overflow" && (
            <span data-part="overflow" className="absolute flex items-center" style={{
              ...(col ? { left: `calc(100% + ${px((b.props.height - size) / 2 + 10)})`, top: "50%", transform: "translateY(-50%)" } : { [top ? "top" : "bottom"]: `calc(100% + ${px((b.props.height - size) / 2 + 10)})`, left: "50%", transform: "translateX(-50%)" }), gap: px(10), padding: px(10), borderRadius: px(10),
              background: `${bg}f2`, color: text, boxShadow: `inset 0 0 0 1px ${text}24, 0 ${px(12)} ${px(32)} rgba(0,0,0,.4)`, backdropFilter: "blur(18px)",
            }}>{rest.map(shape)}</span>
          )}
        </span>
      )}
    </span>
  );
}

/** The real bar's row of apps: with more open than fit, it scrolls inside its own room instead of covering the other items. */
const FULL: CSSProperties = { minWidth: 0, overflowX: "auto", overflowY: "hidden", scrollbarWidth: "none" };
/** An open app's own icon, or a plain square until Windows hands it over. */
const AppPic = ({ a, size, blank }: { a: BarApp; size: number; blank: string }) =>
  a.icon ? <img src={a.icon} alt="" draggable={false} style={icon(size)} /> : <span style={{ ...icon(size), borderRadius: px(size / 4), background: blank }} />;

/*
 * The pills look (format 3): no bar, just floating capsules, the way many custom top bars look. The date and time sit on the
 * left, the apps in the middle, and each quick settings button in its own pill on the right, ending with the pill that opens
 * Quick settings. Shapes only: the battery shows its icon, not a made-up charge. Taskbar extras you switch on (Extras below) mark their example numbers.
 */
function Pills({ t, b, now, open, L, col }: { t: Theme; b: TaskbarComponent; now: Date; open?: Popup; L: { style: CSSProperties | undefined; layer: ReactNode }; col?: boolean }) {
  const ons = useContext(TogglesCtx), live = useContext(LiveBarCtx), o = useBarOptions();
  const sample = useSamples(), arriving = useArriving();
  const bg = resolve(t, b.style.background), accent = resolve(t, b.style.accent), text = resolve(t, b.style.text);
  const h = b.props.height, top = b.props.position === "top", tall = h - 8, size = Math.round(h * 0.36), moves = barMotion(t, col ? "left" : top ? "top" : "bottom", arriving);
  const pill = (pad = tall * 0.42): CSSProperties => ({
    display: "flex", alignItems: "center", ...(col ? { flexDirection: "column", justifyContent: "center", width: px(tall), padding: `${px(pad)} 0` } : { height: px(tall), padding: `0 ${px(pad)}` }), gap: px(8), borderRadius: px(tall / 2), color: text,
    background: `${bg}d9`, backdropFilter: "blur(14px)", boxShadow: `inset 0 0 0 1px ${text}1f, 0 ${px(4)} ${px(14)} rgba(0,0,0,.22)`, whiteSpace: "nowrap",
  });
  const keys = trayIconsOf(t, b);
  const items = taskbarItems(b), { left, apps, right } = sides(items);
  const joined = apps && items[items.indexOf("apps") - 1] === "start"; // a start button just before the apps rides in their pill
  const one = (k: TaskbarItem) =>
    k === "clock" ? (col ? <StackedClock key={k} now={now} fmt={o.barClock} size={h * 0.3} style={pill()} />
      : <span key={k} data-item={k} style={pill()}>{now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}, <BarClock now={now} fmt={o.barClock} /></span>)
    : k === "start" ? <span key={k} data-item={k} {...pressable(live, "start", "Start")} style={pill(tall * 0.32)}><LayoutGrid aria-hidden style={icon(size, accent)} /></span>
    : k === "search" ? <span key={k} data-item={k} {...pressable(live, "search", "Search")} style={pill()}><Search aria-hidden style={icon(size)} />{!col && <span style={bar(px(40), 5, `${text}55`)} />}</span>
    : k === "tray" ? <Fragment key={k}>{/* each button is its own pill in the group */}
        <TrayApps b={b} bg={bg} accent={accent} text={text} size={size} open={open} style={pill(tall * 0.32)} col={col} />
        {keys.map((x) => { const I = iconOf(x, ons, live); return <span key={x} data-toggle={x} {...opens(live, x)} style={pill(tall * 0.32)}><I aria-hidden style={icon(size)} />{x === "language" && <span>{lang()}</span>}<Level k={x} /></span>; })}
        <span data-item="tray" {...pressable(live, "tray", "Quick settings")} style={{ ...pill(tall * 0.32), background: `${accent}e6`, color: bg }}><SlidersHorizontal aria-hidden style={icon(size)} /></span>
      </Fragment>
    : null;
  const group = (ks: TaskbarItem[], end: boolean) => <span className={col ? "flex flex-col items-center" : "flex items-center"} style={col ? { alignSelf: end ? "end" : "start", gap: px(6) } : { justifySelf: end ? "end" : "start", gap: px(6) }}>{ks.map(one)}</span>;
  return (
    <div data-part="taskbar" data-look="pills" data-side={col ? "left" : undefined} {...moves.attrs} aria-hidden={!live?.press} className={`absolute grid items-center transition-opacity ${b.props.autoHide ? "opacity-40" : ""}`}
      style={{ ...(col ? { left: px(6), top: px(8), bottom: px(8), width: px(h), gridTemplateRows: "1fr minmax(0,auto) 1fr", justifyItems: "center" } : { left: px(8), right: px(8), [top ? "top" : "bottom"]: px(6), height: px(h), gridTemplateColumns: "1fr minmax(0,auto) 1fr" }), gap: px(8), fontSize: px(h * 0.3), fontWeight: 600, ...L.style, ...moves.vars }}>
      {L.layer}
      {group(joined ? left.slice(0, -1) : left, false)}
      {apps ? (
        <span data-item="apps" style={{ ...pill(tall * 0.3), gap: px(6), ...(live?.press ? (col ? FULL_COL : FULL) : {}) }}>
          {joined && <span data-item="start" className="flex" {...pressable(live, "start", "Start")}><LayoutGrid aria-hidden style={icon(size, accent)} /></span>}
          {live?.press ? (live.apps ?? []).map((a) => (
            <span key={a.key} className="relative flex shrink-0 items-center" style={{ gap: px(5) }} aria-current={a.front || undefined} {...button(a.name, () => live.focus?.(a.id))} {...hovers(live, a.id)}>
              <AppPic a={a} size={size * 1.3} blank={`${text}38`} />
              {b.props.labels && a.front && !col && <span className="truncate" style={{ maxWidth: px(120) }}>{a.name}</span>}
              {a.front && (col ? <span className="absolute top-1/2 -translate-y-1/2" style={{ left: px(-5), width: px(3), height: px(size * 0.7), borderRadius: 99, background: accent }} />
                : <span className="absolute left-1/2 -translate-x-1/2" style={{ bottom: px(-5), ...bar(px(size * 0.7), 3, accent) }} />)}
            </span>
          )) : Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="flex items-center" style={{ gap: px(5) }}>
              {sample ? <SampleIcon i={i} style={icon(size * 1.3)} /> : <span style={{ ...icon(size), borderRadius: px(size / 3), background: i === 0 ? accent : `${text}38` }} />}
              {b.props.labels && i === 0 && <span style={bar(px(30), 5, `${text}66`)} />}
            </span>
          ))}
        </span>
      ) : <span />}
      <span className={col ? "flex flex-col items-center" : "flex items-center"} style={col ? { alignSelf: "end", gap: px(6) } : { justifySelf: "end", gap: px(6) }}>{!col && <Extras color={text} size={size * 0.85} now={now} style={pill(tall * 0.36)} pills />}{right.map(one)}</span>
    </div>
  );
}

/** Your taskbar extras (taskbar-extras.ts), drawn just before the right-hand items: in one pill of their own, or plain on a bar. */
function Extras({ color, size, now, style, pills }: { color: string; size: number; now: Date; style: CSSProperties; pills?: boolean }) {
  const live = useContext(LiveBarCtx);
  // the pills clock already shows the date; the real screen shows only real readouts, so nothing until the PC's readings are in
  const on = useExtras((s) => s.on).filter((id) => !(pills && id === "date"));
  const battery = useBattery(on.includes("battery"));
  const shown = on.flatMap((id) => { const e = EXTRAS.find((x) => x.id === id)!, say = extraText(id, now, battery, live ? live.stats ?? null : undefined); return say ? [{ id, label: e.label, I: e.icon, say: e.real || live ? say : `e.g. ${say}` }] : []; });
  // a meter beside the processor and memory on the real screen: how full it is shows at a glance, without reading the number
  const full = (id: string) => (live?.stats ? (id === "cpu" ? live.stats.cpu : id === "memory" ? live.stats.memory : null) : null);
  if (!shown.length) return null;
  return (
    <span data-extras className="flex min-w-0 items-center overflow-hidden" style={{ gap: px(10), color, fontVariantNumeric: "tabular-nums", whiteSpace: "pre", maxWidth: live ? undefined : "45%", ...style }}>
      {shown.map(({ id, label, I, say }) => { const n = full(id); return (
        <span key={id} data-extra={id} className="flex shrink-0 items-center" style={{ gap: px(4) }}
          {...(id === "date" ? {} : pressable(live, id === "battery" ? "battery" : "stats", id === "battery" ? `${label}: ${say}` : `${label}: ${say}. Open Task Manager`))}>
          <I aria-hidden style={icon(size)} />
          {n !== null && <span aria-hidden style={{ ...bar(px(24), 4, `${color}33`), overflow: "hidden" }}><span style={{ display: "block", width: `${n}%`, height: "100%", borderRadius: 99, background: color }} /></span>}
          {/* the real bar has less room than a preview: it shows the download, and the upload is in the tooltip */}
          <span style={live && id !== "battery" && id !== "date" ? { minWidth: id === "network" ? "5.2em" : "2.4em" } : undefined}>{live && id === "network" ? say.split("  ")[0] : say}</span>
        </span>
      ); })}
    </span>
  );
}

/** The bar's row of apps when it stands up: the same room-saving scroll, down the bar. */
const FULL_COL: CSSProperties = { minHeight: 0, overflowY: "auto", overflowX: "hidden", scrollbarWidth: "none" };
/** The time of a bar that stands up: hours over minutes, with the date's day over its month under it. */
function StackedClock({ now, fmt, size, style }: { now: Date; fmt: Parameters<typeof stackedClock>[1]; size: number; style?: CSSProperties }) {
  const c = stackedClock(now, fmt);
  return (
    <span data-item="clock" data-stacked className="flex flex-col items-center" title={now.toLocaleString()} style={{ gap: px(1), lineHeight: 1.1, fontSize: px(size), fontWeight: 600, fontVariantNumeric: "tabular-nums", ...style }}>
      <span>{c.hours}</span><span>{c.minutes}</span>
      <span data-date className="flex flex-col items-center" style={{ marginTop: px(size * 0.4), fontSize: px(size * 0.7), fontWeight: 500, opacity: 0.7 }}><span>{c.day}</span><span>{c.month}</span></span>
    </span>
  );
}

export function Taskbar({ t, b: b0, now, open, flat }: { t: Theme; b: TaskbarComponent; now: Date; open?: Popup; flat?: boolean }) {
  const ons = useContext(TogglesCtx), live = useContext(LiveBarCtx), o = useBarOptions(), b = sized(b0, o);
  const sample = useSamples(), arriving = useArriving();
  const bg = resolve(t, b.style.background), accent = resolve(t, b.style.accent), text = resolve(t, b.style.text), r = Number(resolve(t, b.style.radius));
  const L = useLookLayer("taskbar", { accent, text, surface: bg }, now, hour12Of(t)); // a Catalogue taskbar, if one is on: it replaces the pills too
  const col = !flat && (L.place ?? (b.props.position as string)) === "left"; // the bar stands up along the screen's left edge (a look asks for it; not on a Mac)
  if (b.props.look === "pills") return <Pills t={t} b={b} now={now} open={open} L={L} col={col} />; // a look restyles the pills bar; the date, quick settings and the rest stay
  const h = b.props.height, top = b.props.position === "top", float = r > 0, size = Math.round(h * 0.5), edge = float ? 8 : 0, moves = barMotion(t, col ? "left" : top ? "top" : "bottom", arriving);
  const items = taskbarItems(b), { left, apps, right } = sides(items), group: CSSProperties = { gap: px(8), fontSize: px(h * 0.26), whiteSpace: "nowrap", flexDirection: col ? "column" : undefined };
  const one = (k: TaskbarItem, i: number, ks: TaskbarItem[]) =>
    k === "start" ? <span key={k} data-item={k} {...pressable(live, "start", "Start")} className="flex"><LayoutGrid aria-hidden style={icon(size * 0.8, accent)} /></span>
    : k === "search" ? <span key={k} data-item={k} {...pressable(live, "search", "Search")} className={col ? "flex items-center justify-center" : "flex items-center"} style={col ? { width: px(h - 16), height: px(h - 16), borderRadius: 99, background: `${text}14` } : { height: px(h - 16), gap: px(6), padding: `0 ${px(10)}`, borderRadius: 99, background: `${text}14` }}><Search aria-hidden style={icon(h * 0.3)} />{!col && <span style={bar(px(48), 5, `${text}55`)} />}</span>
    : k === "tray" ? <Fragment key={k}><TrayApps b={b} bg={bg} accent={accent} text={text} size={h * 0.3} open={open} col={col} />{/* beside Quick settings, not inside it, so its button doesn't cover them */}
        <span data-item={k} className="flex items-center" style={{ gap: px(8), flexDirection: col ? "column" : undefined }}>{trayIconsOf(t, b).length ? trayIconsOf(t, b).map((x) => { const I = iconOf(x, ons, live); return <span key={x} data-toggle={x} className="flex items-center" style={{ gap: px(5), flexDirection: col ? "column" : undefined }} {...opens(live, x)}><I aria-hidden style={icon(h * 0.3)} /><Level k={x} /></span>; }) : <span className="flex" {...pressable(live, "tray", "Quick settings")}><SlidersHorizontal aria-hidden style={icon(h * 0.3)} /></span>/* none picked: still something that opens Quick settings */}</span></Fragment>
    : k === "clock" ? (col ? <StackedClock key={k} now={now} fmt={o.barClock} size={h * 0.3} />
      : <span key={k} data-item={k} style={{ marginLeft: ks[i - 1] === "tray" ? px(4) : undefined }}><BarClock now={now} fmt={o.barClock} /></span>)
    : null;
  // an app's button, and the mark beside or under it: on a bar standing up the button is square, with no name (its tooltip says it) and the mark on the edge side
  const cell = (front: boolean): CSSProperties => ({ ...(col ? { width: px(h - 10), height: px(h - 10), justifyContent: "center" } : { height: px(h - 10), gap: px(6), padding: `0 ${px(6)}` }), borderRadius: px(Math.min(r, 8) + 4), background: front ? `${text}14` : undefined });
  const mark = (front: boolean, long: number): { className: string; style: CSSProperties } => col
    ? { className: "absolute top-1/2 -translate-y-1/2", style: markStyle(o.marks, front, accent, text, px, true)! }
    : { className: "absolute left-1/2 -translate-x-1/2", style: { bottom: px(2), ...bar(px(long), 3, front ? accent : `${text}80`), ...markStyle(o.marks, front, accent, text, px) } };
  return (
    <div data-part="taskbar" data-side={col ? "left" : undefined} {...moves.attrs} className={`absolute flex items-center transition-opacity ${b.props.autoHide ? "opacity-40" : ""}`}
      style={{
        ...(col ? { left: px(edge), top: px(edge), bottom: px(edge), width: px(h), flexDirection: "column", padding: `${px(10)} 0` } : { left: px(edge), right: px(edge), [top ? "top" : "bottom"]: px(edge), height: px(h), padding: `0 ${px(10)}` }),
        gap: px(8), color: text,
        background: `${bg}d9`, borderRadius: px(r), backdropFilter: "blur(14px)", boxShadow: `inset 0 0 0 1px ${text}1a`, ...L.style, ...materialStyle(o, bg, text), ...moves.vars,
      }}
      // scrolling over the real bar changes the volume (and clicking the clock mutes), when a recipe turns it on
      {...(live?.turn && o.scrollVolume ? { onWheel: (e: { deltaY: number }) => live.turn!(e.deltaY < 0 ? "up" : "down"), onClickCapture: (e: { target: EventTarget }) => { if ((e.target as Element).closest?.('[data-item="clock"]')) live.turn!("mute"); } } : {})}>
      {L.layer}
      {left.length > 0 && <div className={`flex items-center ${col ? "flex-col" : ""}`} style={group}>{left.map(one)}</div>}
      {apps ? <div data-item="apps" className={`flex min-w-0 flex-1 ${col ? "min-h-0 flex-col items-center" : ""}`} style={{ justifyContent: b.props.centered ? "center" : "flex-start", gap: px(4), ...(live?.press ? { ...(col ? FULL_COL : FULL), justifyContent: b.props.centered ? "safe center" : "flex-start" } : {}) }}>
        {live?.press ? (live.apps ?? []).map((a) => { const m = mark(a.front, a.front ? 14 : 5); return (
          <span key={a.key} className="relative flex shrink-0 items-center" aria-current={a.front || undefined} {...button(a.name, () => live.focus?.(a.id))} {...hovers(live, a.id)}
            {...(o.middleClose ? { onMouseDown: (e: { button: number; preventDefault(): void }) => { if (e.button === 1) e.preventDefault(); }, onAuxClick: (e: { button: number }) => { if (e.button === 1) void closeApp(a.id); } } : {})}
            style={cell(a.front)}>
            <AppPic a={a} size={size} blank={`${text}38`} />
            {b.props.labels && !col && <span className="truncate" style={{ maxWidth: px(120), fontSize: px(h * 0.26) }}>{a.name}</span>}
            <span className={m.className} data-mark={o.marks ?? "bar"} style={m.style} />
          </span>); }
        ) : Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="relative flex items-center" style={cell(i === 0)}>
            {sample ? <SampleIcon i={i} style={icon(size)} /> : <span style={{ ...icon(size), borderRadius: px(Math.max(4, Math.min(r, size / 2))), background: i === 0 ? accent : `${text}38` }} />}
            {b.props.labels && !col && <span style={bar(px(30 + ((i * 13) % 24)), 5, `${text}66`)} />}
            {i < 3 && (() => { const m = mark(i === 0, i === 0 ? 14 : 5); return <span className={m.className} data-mark={o.marks ?? "bar"} style={m.style} />; })()}
          </span>
        ))}
      </div> : <div className="flex-1" />}
      {!col && <Extras color={text} size={h * 0.28} now={now} style={{ fontSize: px(h * 0.24) }} />}
      {right.length > 0 && <div className={`flex items-center ${col ? "flex-col" : ""}`} style={group}>{right.map(one)}</div>}
    </div>
  );
}

/** The full-size view gives the launcher a working search to draw inside its frame; everywhere else it's null and the launcher is a drawing. */
export const LauncherPlayCtx = createContext<((t: Theme, l: LauncherComponent) => ReactNode) | null>(null);

function Launcher({ t, l, leaving }: { t: Theme; l: LauncherComponent; leaving?: boolean }) {
  const play = useContext(LauncherPlayCtx);
  const bg = resolve(t, l.style.background), accent = resolve(t, l.style.accent), r = Number(resolve(t, l.style.radius));
  const text = t.designTokens.color.text ?? "#ffffff", sample = useSamples(), L = useLookLayer("launcher", { accent, text, surface: bg }, undefined, hour12Of(t));
  return (
    <div ref={usePanelMotion(t, leaving)} data-part="launcher" style={{
      ...place({ ...l.frame, width: l.props.width }), textAlign: "left", fontFamily: FONT[resolve(t, l.style.font) as UiFont], color: text,
      background: `${bg}f2`, borderRadius: px(r + 6), padding: px(10), boxShadow: `inset 0 0 0 1px ${text}24, 0 ${px(24)} ${px(64)} rgba(0,0,0,.45)`, backdropFilter: "blur(18px)", ...L.style,
    }}>
      {L.layer}
      {play ? play(t, l) : <>
      <div className="flex items-center" style={{ gap: px(10), height: px(48), padding: `0 ${px(12)}`, borderRadius: px(r), background: `${text}0f` }}>
        <Search aria-hidden style={icon(18, accent)} />
        <span className="flex-1 truncate" style={{ fontSize: px(17), opacity: 0.55 }}>Search apps and files</span>
        <span style={{ fontSize: px(11), opacity: 0.6, padding: `${px(2)} ${px(6)}`, borderRadius: px(5), boxShadow: `inset 0 0 0 1px ${text}33`, whiteSpace: "nowrap" }}>{HOTKEY[l.props.hotkey]}</span>
      </div>
      <div style={{ marginTop: px(8) }}>
        {Array.from({ length: l.props.results }, (_, i) => (
          <div key={i} className="flex items-center" style={{ gap: px(12), height: px(40), padding: `0 ${px(10)}`, borderRadius: px(Math.max(4, r - 4)), background: i === 0 ? `${accent}2e` : undefined }}>
            {sample ? <><SampleIcon i={i} style={icon(24)} /><span style={{ fontSize: px(14) }}>{EXAMPLES[i % EXAMPLES.length][0]}</span></>
              : <><span style={{ ...icon(24), borderRadius: px(6), background: i === 0 ? accent : `${text}2e` }} /><span style={bar(`${38 + ((i * 23) % 40)}%`, 7, `${text}${i === 0 ? "99" : "4d"}`)} /></>}
          </div>
        ))}
        {l.props.webSearch && (
          <div className="flex items-center" style={{ gap: px(12), height: px(40), padding: `0 ${px(10)}`, marginTop: px(4), borderTop: `1px solid ${text}1a` }}>
            <Globe aria-hidden style={icon(20, accent)} />
            <span style={{ fontSize: px(14), opacity: 0.75 }}>Search the web</span>
          </div>
        )}
      </div>
      </>}
    </div>
  );
}

/** A floating panel's look, shared by Start, Tray and the notification panel. */
export function panel(t: Theme, p: StartComponent | TrayComponent | NotificationsComponent): CSSProperties {
  const text = t.designTokens.color.text ?? "#ffffff";
  return {
    ...place(p.frame), textAlign: "left", color: text, padding: px(18), background: `${resolve(t, p.style.background)}f2`, borderRadius: px(Number(resolve(t, p.style.radius)) + 4),
    boxShadow: `inset 0 0 0 1px ${text}24, 0 ${px(24)} ${px(64)} rgba(0,0,0,.45)`, backdropFilter: "blur(18px)",
  };
}

function Start({ t, s, leaving }: { t: Theme; s: StartComponent; leaving?: boolean }) {
  const text = t.designTokens.color.text ?? "#ffffff", accent = resolve(t, s.style.accent), n = s.props.columns, sample = useSamples(), L = useLookLayer("start", { accent, text, surface: resolve(t, s.style.background) }, undefined, hour12Of(t));
  const tile = Math.min(44, Math.floor((Number(s.frame.width === "auto" ? 620 : s.frame.width) - 36) / n) - 22);
  return (
    <div ref={usePanelMotion(t, leaving)} data-part="start" className="flex flex-col" style={{ ...panel(t, s), gap: px(16), ...L.style }}>
      {L.layer}
      <div className="flex items-center" style={{ gap: px(10), height: px(36), padding: `0 ${px(12)}`, borderRadius: 99, background: `${text}0f` }}>
        <Search aria-hidden style={icon(15, accent)} /><span style={{ fontSize: px(13), opacity: 0.55 }}>Search apps and files</span>
      </div>
      <div style={{ fontSize: px(13), fontWeight: 600, opacity: 0.8 }}>Pinned</div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, rowGap: px(16) }}>
        {Array.from({ length: sample ? Math.min(n * 3, EXAMPLES.length - (EXAMPLES.length % n)) : n * 3 }, (_, i) => (
          <div key={i} className="flex flex-col items-center" style={{ gap: px(8) }}>
            {sample ? <><SampleIcon i={i} style={icon(tile)} /><span style={{ fontSize: px(11), opacity: 0.85 }}>{EXAMPLES[i][0]}</span></>
              : <><span style={{ ...icon(tile), borderRadius: px(Math.min(12, tile / 3)), background: i === 0 ? accent : `${text}${i % 3 ? "2e" : "40"}` }} /><span style={bar(px(tile * 0.9), 4, `${text}4d`)} /></>}
          </div>
        ))}
      </div>
      {s.props.showRecent && (
        <>
          <div style={{ fontSize: px(13), fontWeight: 600, opacity: 0.8 }}>Recent</div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center" style={{ gap: px(12) }}>
              <span style={{ ...icon(28), borderRadius: px(6), background: `${text}26` }} />
              <span className="flex flex-col" style={{ gap: px(6) }}><span style={bar(px(160 - i * 30), 5, `${text}66`)} /><span style={bar(px(90), 4, `${text}33`)} /></span>
            </div>
          ))}
        </>
      )}
      <div className="mt-auto flex items-center justify-between" style={{ paddingTop: px(12), borderTop: `1px solid ${text}1a` }}>
        <UserRound aria-hidden style={icon(22)} /><Power aria-hidden style={icon(18)} />
      </div>
    </div>
  );
}

function Tray({ t, r, leaving }: { t: Theme; r: TrayComponent; leaving?: boolean }) {
  const text = t.designTokens.color.text ?? "#ffffff", accent = resolve(t, r.style.accent), rad = Number(resolve(t, r.style.radius)), ons = useContext(TogglesCtx);
  return (
    <div ref={usePanelMotion(t, leaving)} data-part="tray" className="flex flex-col" style={{ ...panel(t, r), gap: px(14) }}>
      {r.props.toggles.length > 0 && (
        <div className="grid" style={{ gap: px(10), gridTemplateColumns: `repeat(${trayColumns(r)}, 1fr)` }}>
          {r.props.toggles.map((k) => {
            const { label } = TOGGLE[k], Icon = iconOf(k, ons), on = isSwitch(k) && ons.has(k);
            return (
              <div key={k} className="flex flex-col items-center" style={{ gap: px(6), fontSize: px(11) }}>
                <span data-switch={isSwitch(k) ? k : undefined} data-on={on || undefined} className="flex w-full items-center justify-center" style={{ height: px(44), borderRadius: px(Math.max(4, rad - 6)), background: on ? accent : `${text}14`, color: on ? resolve(t, r.style.background) : text }}>
                  <Icon aria-hidden style={icon(18)} />
                </span>
                <span className="whitespace-nowrap" style={{ opacity: 0.8 }}>{label}</span>
              </div>
            );
          })}
        </div>
      )}
      {r.props.showMedia && (
        <div className="flex items-center" style={{ gap: px(12), padding: px(12), borderRadius: px(Math.max(4, rad - 6)), background: `${text}0f` }}>
          <span style={{ ...icon(48), borderRadius: px(8), background: `linear-gradient(135deg, ${accent}, ${text}33)` }} />
          <span className="flex flex-1 flex-col" style={{ gap: px(7) }}><span style={bar(px(120), 6, `${text}80`)} /><span style={bar(px(70), 4, `${text}40`)} /></span>
          <SkipBack aria-hidden style={icon(14)} /><Pause aria-hidden style={icon(18, accent)} /><SkipForward aria-hidden style={icon(14)} />
        </div>
      )}
    </div>
  );
}

/** One of the app's own windows, with the theme's border colour and corners. Other apps' windows stay as Windows draws them. */
function AppWindow({ t, w, mac, leaving }: { t: Theme; w: NonNullable<Theme["windows"]>; mac?: boolean; leaving?: boolean }) {
  const ref = useWindowMotion(t, leaving);
  const c = t.designTokens.color, text = c.text ?? "#ffffff", r = mac && w.corners === "default" ? 10 : CORNER[w.corners].px; // macOS rounds its windows a little more
  return (
    <div ref={ref} data-part="window" data-leaving={leaving || undefined} className="absolute left-1/2 top-[44%] flex -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden"
      style={{ width: px(600), height: px(360), color: text, background: c.surface ?? "#1b1b1b", borderRadius: px(r), boxShadow: `0 0 0 1px ${resolve(t, w.border)}, 0 ${px(20)} ${px(60)} rgba(0,0,0,.5)` }}>
      <div className="flex items-center" style={{ height: px(34), padding: `0 0 0 ${px(14)}`, fontSize: px(12), background: `${text}0a` }}>
        {mac ? <><TrafficLights /><span className="flex-1 text-center" style={{ opacity: 0.8, paddingRight: px(66) }}>QloudUI</span></> : <>
        <span className="flex-1" style={{ opacity: 0.8 }}>QloudUI</span>
        {[Minus, Square, X].map((I, i) => <span key={i} data-item={i === 2 ? "close" : undefined} className="flex h-full items-center justify-center" style={{ width: px(44) }}><I aria-hidden style={icon(i === 1 ? 10 : 13)} /></span>)}</>}
      </div>
      <div className="flex flex-1" style={{ gap: px(16), padding: px(16) }}>
        <div className="flex flex-col" style={{ width: px(130), gap: px(10) }}>{[70, 90, 60, 80].map((n, i) => <span key={i} style={bar(`${n}%`, 6, i === 0 ? resolve(t, w.border) : `${text}33`)} />)}</div>
        <div className="grid flex-1 grid-cols-2" style={{ gap: px(12) }}>{[0, 1, 2, 3].map((i) => <span key={i} style={{ borderRadius: px(Math.max(0, r - 2)), background: `${text}0f` }} />)}</div>
      </div>
    </div>
  );
}

/** The theme's widgets, on the wallpaper. */
export const WidgetsLayer = ({ t, now }: { t: Theme; now: Date }) => (
  <HideWidgets>
    {(t.components as unknown as WidgetPart[]).filter((c) => (c as { type?: string }).type === "widget").map((w) => <WidgetView key={w.id} t={t} w={w} now={now} />)}
    <CatalogueWidgets t={t} />
  </HideWidgets>
);

/** Every format 2 part in the theme, plus the pop-up the page asked to show open. Drawn as on a Mac, the preview draws the widgets
 *  itself, in the area under the menu bar, and the bar sits under the menu bar where it can't be dragged to another edge. */
export function ShellLayer({ t, open, now, mac }: { t: Theme; open?: Popup; now: Date; mac?: boolean }) {
  const b = partOf(t, "taskbar"), l = partOf(t, "launcher"), s = partOf(t, "start"), r = partOf(t, "tray"), isle = partOf(t, "island"), n = partOf(t, "notifications");
  // the full-size view lends a theme without a window style a plain one only while its window is open (withWindow): the closing one keeps it
  const lastWin = useRef(t.windows);
  if (t.windows) lastWin.current = t.windows;
  const stay = (p?: Popup) => (p === "windows" ? windowLeaveMs(t) : leaveMs(t));
  const panel = (which: Popup | undefined, leaving?: boolean) => which === "launcher" && l ? <Launcher t={t} l={l} leaving={leaving} />
    : which === "start" && s ? <Start t={t} s={s} leaving={leaving} />
    : which === "tray" && r ? <Tray t={t} r={r} leaving={leaving} />
    : which === "notifications" && n ? <Notifications t={t} n={n} now={now} leaving={leaving} />
    : which === "windows" && (t.windows ?? (leaving ? lastWin.current : undefined)) ? <AppWindow t={t} w={(t.windows ?? lastWin.current)!} mac={mac} leaving={leaving} /> : null;
  // a panel that was just closed stays for a moment to play its way back behind its edge (a theme with motion only; otherwise it just goes)
  const [was, setWas] = useState(open), [gone, setGone] = useState<Popup>();
  if (was !== open) { setWas(open); setGone(was && stay(was) ? was : undefined); }
  useEffect(() => { if (!gone) return; const id = setTimeout(() => setGone(undefined), stay(gone)); return () => clearTimeout(id); }, [gone]); // eslint-disable-line react-hooks/exhaustive-deps -- the theme can't change while a panel closes
  const pop = panel(open);
  // on a Mac, QloudUI's bar sits under Apple's menu bar, and there's no Start button: the Start panel is Windows only
  const bar = b && mac ? { ...b, props: { ...b.props, position: "top" as const, items: taskbarItems(b).filter((k) => k !== "start") } } : b;
  return (
    <>
      {/* widgets sit on the wallpaper, under the taskbar and any pop-up */}
      {!mac && <WidgetsLayer t={t} now={now} />}
      {bar && (mac ? <div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ top: px(MENU_H) }}><Taskbar t={t} b={bar} now={now} open={open} flat /></div> : <Taskbar t={t} b={bar} now={now} open={open} />)}
      {/* on a Mac it sits under the menu bar, like the taskbar; the strip lets the pointer through to everything but the pill */}
      {isle && (mac ? <div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ top: px(MENU_H) }}><IslandView t={t} p={isle} /></div> : <IslandView t={t} p={isle} />)}
      {pop && open !== "windows" && <div aria-hidden className="absolute inset-0 bg-black/25" />}
      {gone && gone !== open && <Fragment key={`gone-${gone}`}>{panel(gone, true)}</Fragment>}
      {pop}
    </>
  );
}
