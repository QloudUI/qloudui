import { useEffect, useRef, useState, type MouseEvent } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { readIcon } from "./my-apps";
import { barHeight, LiveBarCtx, partOf, Taskbar, taskbarItems, trayIconsOf, type BarApp, type ShellKey, type VolumeStep } from "./shell-draw";
import { usePcStats } from "./desk-prefs";
import { EXTRAS, useExtras } from "./taskbar-extras";
import { barOptionsNow, sized } from "./bar-options";
import type { Loudness } from "./system-media";
import { stage } from "./part-windows";
import { barPlaceNow } from "./catalogue-store";
import { useNow } from "./preview";
import { checkTheme, type TaskbarComponent, type Theme } from "./schema/theme";
import { partAwake } from "./part-awake";

/*
 * The theme's taskbar on the real screen (docs/plans/native-apply.md): a bar the app draws itself along the top or bottom of the
 * main screen. The Rust side (src-tauri/src/taskbar.rs) registers its window as an app bar, so Windows keeps maximised windows
 * clear of it, the way it does for its own taskbar. It looks as the theme drew it, and only true things show: the time and date,
 * the apps that are really open (a click brings one forward), and icons that each open their own part of Windows. The icons are
 * buttons, not readouts: Wi-Fi doesn't say whether you're connected. Only the speaker knows more: it's crossed out when the sound is
 * off, and scrolling over it changes the volume. The extras you switch on (taskbar-extras.ts) show this PC's own readings. Other apps' tray icons are a right-click away: the bar's menu shows Windows' own tray for a moment.
 */
const KEY = "crackedui.taskbar";

/** The bar as the real screen draws it: the theme's own items and icons, never faded out. */
export const liveBar = (b: TaskbarComponent): TaskbarComponent => ({ ...b, props: { ...b.props, items: taskbarItems(b), autoHide: false } });

/** Puts the theme's taskbar on the screen, or takes it away when the theme has none. */
export async function showBar(t: Theme) {
  const b = partOf(t, "taskbar");
  if (!b || !liveBar(b).props.items!.length) return hideBar(); // an empty bar would only take room
  localStorage.setItem(KEY, JSON.stringify(t)); // first: the window's page reads it as soon as it opens
  const left = barPlaceNow() === "left"; // a taskbar look on the desktop stands the bar up on the left edge: the native side reserves that edge instead
  try { await invoke("show_bar", { top: b.props.position === "top" && !left, height: barHeight(t, sized(b, barOptionsNow())), ...(left && { left: true }) }); }
  catch (e) { localStorage.removeItem(KEY); throw e; } // a bar that can't show isn't tried again at every start
}
/** Where showBar puts the bar: its edge and how thick it is in px, or null when the theme has no bar to put up. */
export function barSpot(t: Theme): { side: "top" | "bottom" | "left"; height: number } | null {
  const b = partOf(t, "taskbar");
  if (!b || !liveBar(b).props.items!.length) return null;
  return { side: barPlaceNow() === "left" ? "left" : b.props.position === "top" ? "top" : "bottom", height: barHeight(t, sized(b, barOptionsNow())) };
}
export async function hideBar() {
  localStorage.removeItem(KEY);
  await invoke("hide_bar");
}
export function savedBar(): Theme | null {
  try { const r = checkTheme(JSON.parse(localStorage.getItem(KEY) ?? "null")); return r.ok ? r.theme : null; } catch { return null; }
}
export const restoreBar = () => { const t = savedBar(); return t ? showBar(t) : Promise.resolve(); };

const press = (key: ShellKey) => { invoke("press_shell", { key }).catch(() => {}); };
const focus = (id: number) => { invoke("focus_app", { id }).catch(() => {}); };
/** A right-click on the bar opens QloudUI's own menu (src-tauri/src/lib.rs, bar_menu): open the app, show Windows' tray icons, quit. Windows'
 *  own taskbar, and with it the tray, is put away while the bar is up. */
const menu = (e: MouseEvent) => { e.preventDefault(); invoke("bar_menu").catch(() => {}); };

/** The apps open on this PC, asked for every second while the bar shows them (not while it's put away), with their icons as Windows hands them over. */
function useOpenApps(on: boolean): BarApp[] {
  const [apps, setApps] = useState<BarApp[]>([]), [pics, setPics] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!on) return;
    let live = true, last = "";
    const ask = () => partAwake() && invoke<BarApp[] | null>("open_apps").then((got) => {
      const now = JSON.stringify(got ?? []);
      if (!live || now === last) return; // nothing changed: nothing to draw again
      last = now;
      setApps(got ?? []);
      for (const a of got ?? []) readIcon(a.key, () => invoke<ArrayBuffer>("open_app_icon", { id: a.id, size: 48 })).then((u) => { if (u && live) setPics((p) => (p[a.key] ? p : { ...p, [a.key]: u })); });
    }).catch(() => {});
    ask();
    const timer = setInterval(ask, 1000);
    return () => { live = false; clearInterval(timer); };
  }, [on]);
  return apps.map((a) => ({ ...a, icon: pics[a.key] }));
}

/** The live preview over an open app's icon (src-tauri/src/preview.rs): shown after a short rest on the icon, and taken away shortly
 *  after the pointer leaves it, unless it went into the preview itself, which says so with an event. Off Windows, or when the
 *  preview can't show, the calls fail and nothing happens. */
function usePreview(up: boolean) {
  const [t] = useState(() => ({ show: 0, hide: 0, over: false }));
  const away = () => { clearTimeout(t.hide); t.hide = window.setTimeout(() => { if (!t.over) invoke("hide_preview").catch(() => {}); }, 150); };
  useEffect(() => {
    let off: (() => void) | undefined, live = true;
    try { listen<boolean>("preview-over", (e) => { t.over = e.payload; if (e.payload) clearTimeout(t.hide); else away(); }).then((f) => { if (live) off = f; else f(); }).catch(() => {}); } catch { /* no events here */ }
    return () => { live = false; off?.(); clearTimeout(t.show); clearTimeout(t.hide); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (id: number, at: DOMRect | null) => {
    clearTimeout(t.show);
    if (!at) return away();
    clearTimeout(t.hide);
    // x is the icon's centre along the bar: from its left edge, or from its top when the bar stands up
    t.show = window.setTimeout(() => { invoke("show_preview", { id, x: up ? at.top + at.height / 2 : at.left + at.width / 2 }).catch(() => {}); }, 400);
  };
}

/** How loud the PC is while the bar has a speaker, and the way to change it. Windows says when the volume changes (src-tauri/src/media.rs,
 *  watch); the slow ask also catches a switch to other speakers, which that doesn't. One change at a time: a fast scroll would queue up
 *  and go on after you stop. */
function useVolume(on: boolean) {
  const [loud, setLoud] = useState<Loudness | null>(null), busy = useRef(false);
  const take = (l: Loudness | null) => { if (l) setLoud((p) => (p && p.level === l.level && p.muted === l.muted ? p : l)); };
  useEffect(() => {
    if (!on) return;
    let off: (() => void) | undefined, live = true;
    const ask = () => { if (!busy.current && partAwake()) invoke<Loudness>("volume_now").then(take).catch(() => {}); };
    try { listen<Loudness>("volume-changed", (e) => take(e.payload)).then((f) => { if (live) off = f; else f(); }).catch(() => {}); } catch { /* no events here */ }
    ask();
    const timer = setInterval(ask, 10_000);
    return () => { live = false; off?.(); clearInterval(timer); };
  }, [on]);
  const turn = (action: VolumeStep) => {
    if (busy.current) return;
    busy.current = true;
    invoke<Loudness>("volume_act", { action }).then(take).catch(() => {}).finally(() => { busy.current = false; });
  };
  return { loud, turn };
}

/** The page inside the taskbar's window. */
export function TaskbarWindow() {
  const [t] = useState(savedBar), now = useNow(), b = t && partOf(t, "taskbar");
  const apps = useOpenApps(!!b && taskbarItems(b).includes("apps"));
  const hover = usePreview(barPlaceNow() === "left"), { loud, turn } = useVolume(!!t && !!b && trayIconsOf(t, b).includes("volume")), stats = usePcStats(useExtras((s) => s.on.some((id) => !EXTRAS.find((e) => e.id === id)!.real)));
  if (!t || !b) return null;
  return (
    <LiveBarCtx.Provider value={{ press, apps, focus, hover, loud, turn, stats }}>
      <div data-stage style={stage(t)} onContextMenu={menu}><Taskbar t={t} b={liveBar(b)} now={now} /></div>
    </LiveBarCtx.Provider>
  );
}
