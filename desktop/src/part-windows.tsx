import { useEffect, useState, type CSSProperties } from "react";
import { invoke } from "@tauri-apps/api/core";
import { FONT, place } from "./frame";
import { ISLAND_MAX, IslandView } from "./island-draw";
import { ClockFace } from "./clock-faces";
import { clockOf, useNow } from "./preview";
import { partOf, taskbarItems, WidgetsLayer } from "./shell-draw";
import { readSaved } from "./unopened";
import { resolve, type Anchor, type IslandComponent, type LauncherComponent, type StartComponent, type Theme, type UiFont, type WidgetComponent } from "./schema/theme";
import { goLive } from "./system-media";
import type { Rect } from "./dock-fit";
import { isMac } from "./keys";
import { edge } from "./taskbar-edge";
import { barPlaceNow, useCatalogue } from "./catalogue-store";
import { tappable } from "./schema/catalogue";
import { widgetScale, widgetSize } from "./widgets-draw";
import { LiveWall, readDeskLive, sceneOf } from "./live-wall";
import { useWallUrl } from "./pictures";

/*
 * The island, the desktop clock and the widgets on the real screen (docs/plans/native-apply.md, order of work, step 3), drawn the
 * same way as the dock (src/dock-window.tsx): Apply saves the theme, the Rust side (src-tauri/src/dock.rs, show_part) opens a
 * see-through window, and the page in it draws with the preview's own code at real size (--u: 1px makes the preview's units pixels).
 * The island stays on top and takes the pointer only over its resting pill. The desk (clock and widgets) sits under every window
 * and takes the pointer only over a music widget, so the desktop's own icons still work. Both may read what's playing and the
 * volume from Windows and press the music buttons (capabilities/parts.json, system-media.ts), and nothing else.
 * The desk draws the live wallpaper too, if you turned that on: under the clock, and only while the desktop's icons are hidden.
 */
export const PARTS_KEY = "crackedui.parts";
const AREA_KEY = "crackedui.parts.area";
type Area = { w: number; h: number };
const MARGIN = 24; // room for the island's shadow
const REST_H = 28, GLYPH_W = 22;

const axes = (a: Anchor) => (a === "center" ? ["center", "center"] : a.split("-")) as [string, string];

/** A w × h box at a frame's anchor on the work area, plus room for a shadow, as the window that holds a part. */
export function anchored(f: { anchor: Anchor; x: number; y: number }, w: number, hh: number, area: Area): Rect {
  const [v, h] = axes(f.anchor);
  const x = h === "left" ? f.x : h === "right" ? area.w + f.x - w : area.w / 2 + f.x - w / 2;
  const y = v === "top" ? f.y : v === "bottom" ? area.h + f.y - hh : area.h / 2 + f.y - hh / 2;
  return { x: Math.round(x - MARGIN), y: Math.round(y - MARGIN), w: w + 2 * MARGIN, h: hh + 2 * MARGIN };
}
/** The same anchor inside such a window, so the part sits in it as it does on the screen. */
export const inWindow = <F extends { anchor: Anchor; x: number; y: number }>(f: F): F => {
  const [v, h] = axes(f.anchor);
  return { ...f, x: h === "left" ? MARGIN : h === "right" ? -MARGIN : 0, y: v === "top" ? MARGIN : v === "bottom" ? -MARGIN : 0 };
};

/** The island's window: the biggest it grows, at its anchor, plus room for its shadow; and its resting pill inside that window. */
export function islandWindow(p: IslandComponent, area: Area): { place: Rect; inside: Rect; frame: IslandComponent["frame"] } {
  const [v, h] = axes(p.frame.anchor), { w, h: hh } = ISLAND_MAX, f = p.frame, box = anchored(f, w, hh, area);
  // the pill at rest: one glyph for each thing it watches (island-draw.tsx draws it 22 px plus 22 a glyph wide, 28 tall)
  const rw = 22 + Math.max(1, p.props.shows.length) * GLYPH_W;
  const rx = h === "left" ? MARGIN : h === "right" ? MARGIN + w - rw : MARGIN + (w - rw) / 2;
  const ry = v === "top" ? MARGIN : v === "bottom" ? MARGIN + hh - REST_H : MARGIN + (hh - REST_H) / 2;
  const inside = { x: Math.round(rx), y: Math.round(ry), w: rw, h: REST_H };
  return { place: box, inside, frame: inWindow(f) }; // the same anchor inside the window, so it grows the way it does on the preview
}

/** Where the desk takes the pointer: over the first music widget, so its buttons can be pressed, and over the Catalogue widgets you can
 *  tap (the Focus Timer, the To-Do Card), which sit first in their column at the right edge (catalogue-widgets.tsx). One area, so when
 *  both exist it is the box around them. The desk window covers the work area. */
export function deskHot(t: Theme, area: Area): { inside?: Rect } {
  const m = t.components.find((c): c is WidgetComponent => c.type === "widget" && c.props.kind === "media");
  const f = m?.frame, rects: Rect[] = [];
  if (f && f.width !== "auto" && m) { const h = Math.round(widgetSize(m.props.kind, m.props.look).height * widgetScale(m)), r = anchored(f, f.width, h, area); rects.push({ x: r.x + MARGIN, y: r.y + MARGIN, w: f.width, h }); } // the height it is drawn at (widgets-draw.tsx), not a saved older one
  const have = useCatalogue.getState(), taps = (have.on.widget ?? []).map((id) => have.items[id]).filter((x) => x?.item.kind === "widget" && tappable(x.item.app)); // in the order the column draws them
  if (taps.length) {
    const sizes = taps.map((x) => (x.item as { look: { box: { w: number; h: number } } }).look.box), w = Math.max(...sizes.map((b) => b.w)), gap = 12;
    rects.push({ x: Math.round(area.w - 24 - w), y: 72, w, h: Math.min(sizes.reduce((n, b) => n + b.h + gap, -gap), Math.max(0, area.h - 144)) });
  }
  if (!rects.length) return {};
  const x0 = Math.min(...rects.map((r) => r.x)), y0 = Math.min(...rects.map((r) => r.y)), x1 = Math.max(...rects.map((r) => r.x + r.w)), y1 = Math.max(...rects.map((r) => r.y + r.h));
  return { inside: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
}

/** On a Mac: whether Apple's desktop widgets hide while the theme's own are up. On unless the person says to keep them. */
const APPLE_KEY = "crackedui.apple.widgets";
export const appleHide = () => localStorage.getItem(APPLE_KEY) !== "keep";
export const setAppleHide = (on: boolean) => localStorage.setItem(APPLE_KEY, on ? "hide" : "keep");
/** The theme's live wallpaper goes on the real desktop: you turned it on, and its picture is one that moves. */
const goesLive = (t: Theme) => readDeskLive() && !!sceneOf(t);

/** Puts the theme's island, clock and widgets on the screen, or takes away the ones it has none of. A part's failure is said, not thrown. */
export async function showParts(t: Theme): Promise<string> {
  const area = await invoke<Area>("work_area");
  const kept: Theme = structuredClone(t);
  const dock = kept.components.find((c) => c.type === "dock");
  if (dock?.type === "dock") dock.props.pinned = []; // these windows never open apps
  localStorage.setItem(PARTS_KEY, JSON.stringify(kept));
  localStorage.setItem(AREA_KEY, JSON.stringify(area));
  const isle = partOf(kept, "island"), desk = !!clockOf(kept) || kept.components.some((c) => c.type === "widget") || !!useCatalogue.getState().on.widget?.length || goesLive(kept);
  const said: string[] = [];
  const run = (name: string, p: Promise<unknown>) => p.catch((e) => { said.push(`The ${name} didn't show: ${String(e)}.`); });
  const iw = isle && islandWindow(isle, area);
  // an island takes the pointer over its pill when it grows on hover, or when a click there plays or pauses the music
  await run("island", iw ? invoke("show_part", { part: "island", place: iw.place, ...((isle.props.expandOnHover || isle.props.shows.includes("media")) && { inside: iw.inside }) }) : invoke("hide_part", { part: "island" }));
  await run("clock and widgets", desk ? invoke("show_part", { part: "desk", place: { x: 0, y: 0, w: area.w, h: area.h }, ...deskHot(kept, area) }) : invoke("hide_part", { part: "desk" }));
  // Apple's own widgets can't take the theme's style, so they hide while the theme's are up; a theme with none leaves them alone
  if (isMac()) await invoke("apple_widgets", { hide: appleHide() && kept.components.some((c) => c.type === "widget") }).catch(() => said.push("Apple's widgets stayed as they were."));
  const l = partOf(kept, "launcher");
  await run("launcher", invoke("set_launcher", l ? { hotkey: l.props.hotkey, place: launcherWindow(l, area) } : {}));
  // opened by the Start button on the theme's bar, so only with one; a theme without a panel leaves that button to Windows' own Start
  const s = !isMac() && startOf(kept);
  await run("Start panel", invoke("set_start", s ? { place: startWindow(kept, s, area) } : {}));
  return said.map((s) => ` ${s}`).join("");
}

/** The launcher's window: the panel at its full height, at its anchor. Its look is the preview's (shell-draw.tsx, Launcher). */
export function launcherWindow(l: LauncherComponent, area: Area): Rect {
  return anchored(l.frame, l.props.width, launcherHeight(l), area);
}
// padding, the search box, the gap, the rows, the web row (40 + 4 margin + 1 line), one status line, padding
export const launcherHeight = (l: LauncherComponent) => 10 + 48 + 8 + l.props.results * 40 + (l.props.webSearch ? 45 : 0) + 28 + 10;
/** The theme's Start panel, when its bar has the button that opens it. */
export const startOf = (t: Theme) => { const b = partOf(t, "taskbar"); return b && taskbarItems(b).includes("start") ? partOf(t, "start") : undefined; };
/** The Start panel on the work area: just clear of the bar's edge, and never bigger than the screen. */
export function startFrame(t: Theme, s: StartComponent, area: Area) {
  const { v } = edge(t), f = s.frame, w = Math.min(f.width === "auto" ? 620 : f.width, area.w - 2 * GAP), h = Math.min(f.height === "auto" ? 540 : f.height, area.h - 2 * GAP);
  // a bar standing on the left has its edge reserved, so the work area starts at its right side: Start opens from the top, just clear of it
  if (barPlaceNow() === "left") return { ...f, anchor: "top-left" as Anchor, x: GAP, y: GAP, width: w, height: h };
  return { ...f, anchor: (f.anchor.startsWith(v) ? f.anchor : `${v}-center`) as Anchor, y: v === "top" ? GAP : -GAP, width: w, height: h };
}
const GAP = 12;
export function startWindow(t: Theme, s: StartComponent, area: Area): Rect { const f = startFrame(t, s, area); return anchored(f, f.width, f.height, area); }
export async function hideParts() {
  localStorage.removeItem(PARTS_KEY);
  localStorage.removeItem(AREA_KEY);
  await Promise.all([...(isMac() ? [invoke("apple_widgets", { hide: false })] : []), invoke("hide_part", { part: "island" }), invoke("hide_part", { part: "desk" }), invoke("set_launcher", {}), invoke("set_start", {})]);
}
/** The theme the part windows draw; one that no longer passes the rules draws nothing. */
export function savedParts(): Theme | null {
  return readSaved(PARTS_KEY, "the parts on your screen");
}
export function savedArea(): Area {
  try { const a = JSON.parse(localStorage.getItem(AREA_KEY) ?? "null"); if (a && a.w > 0 && a.h > 0) return { w: a.w, h: a.h }; } catch { /* the screen's own size below */ }
  return { w: window.screen.availWidth, h: window.screen.availHeight };
}
export const restoreParts = () => { const t = savedParts(); return t ? showParts(t) : Promise.resolve(""); };

// the preview sets one font for the whole screen, the clock's, and the island and widgets measure their words in it
export const stage = (t: Theme): CSSProperties => {
  const clock = clockOf(t);
  return { position: "fixed", inset: 0, overflow: "hidden", ["--u" as string]: "1px", fontFamily: FONT[clock ? (resolve(t, clock.style.font) as UiFont) : "system"] };
};

/** The page inside the island's window. */
export function IslandWindow() {
  goLive();
  const [t] = useState(savedParts), p = t && partOf(t, "island");
  if (!t || !p) return null;
  const { frame } = islandWindow(p, savedArea());
  return <div data-stage style={stage(t)}><IslandView t={t} p={{ ...p, frame }} /></div>;
}

/** Whether the live wallpaper may move now, as the Rust side says (src-tauri/src/live.rs): the icons are hidden, some of the desktop
 *  shows and the PC is plugged in. Until it answers, no. A page without a scene says so, and then nothing is watched. */
function useMayMove(live: boolean) {
  const [may, setMay] = useState(false);
  useEffect(() => {
    const hear = (e: Event) => setMay((e as CustomEvent).detail === true);
    addEventListener("desk-live", hear);
    invoke<boolean>("desk_live", { on: live }).then((m) => setMay(m === true), () => {});
    return () => removeEventListener("desk-live", hear);
  }, [live]);
  return may;
}
/** The scene over the picture Windows shows. That one fills the whole screen and this window only the work area, so the scene is laid
 *  out on the screen, or it would jump as it fades in. */
function DeskLive({ t, may }: { t: Theme; may: boolean }) {
  const s = window.screen as Screen & { availLeft?: number; availTop?: number }, url = useWallUrl(t); // also a picture of your own, once this window has read it
  return (
    <div style={{ position: "absolute", left: -(s.availLeft ?? 0), top: -(s.availTop ?? 0), width: s.width, height: s.height }}>
      <LiveWall t={t} url={url} paused={!may} />
    </div>
  );
}

/** The page inside the desk's window: the live wallpaper, the clock and the widgets, under every window. */
export function DeskWindow() {
  goLive();
  const [t] = useState(savedParts), now = useNow(), [live] = useState(() => !!t && goesLive(t)), may = useMayMove(live);
  if (!t) return null;
  const clock = clockOf(t), size = clock ? Math.max(1, clock.frame.height === "auto" ? 44 : clock.frame.height * 0.46) : 1;
  return (
    <div data-stage style={stage(t)}>
      {live && <DeskLive t={t} may={may} />}
      {clock && (
        <div data-part="clock" aria-hidden style={{ ...place(clock.frame), color: resolve(t, clock.style.color), textShadow: "0 1px 6px rgba(0,0,0,.35)" }}>
          <ClockFace face={clock.props.face} now={now} hour12={clock.props.hour12} size={size} />
          {clock.props.showDate && <div style={{ fontSize: Math.max(9, size * 0.34), marginTop: size * 0.14, opacity: 0.85, whiteSpace: "nowrap" }}>{now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}</div>}
        </div>
      )}
      <WidgetsLayer t={t} now={now} />
    </div>
  );
}
