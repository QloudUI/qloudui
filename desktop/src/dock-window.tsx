import { isMac } from "./keys";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { invoke } from "@tauri-apps/api/core";
import { dockIcons, dockRect, type Rect } from "./dock-fit";
import { REACH, useDockMagnify } from "./dock-magnify";
import { DOCK_KEY, dockApps, keepApps, readMyApps, savedDock, usePinIcons, withApps } from "./my-apps";
import { dockTile, iconSize, OWN_SHAPE } from "./preview";
import { DockLook, plateStyle, useDockClock, useDockReadings } from "./dock-look";
import { useDockAway } from "./dock-hide";
import { canAnimate, EASE_OUT, hop, partMotion, rise, sink } from "./motion";
import { useActiveDock } from "./catalogue-store";
import { usePluginEffects } from "./plugins";
import { resolve, type DockComponent, type Theme } from "./schema/theme";

/*
 * The dock on the real screen (docs/plans/native-apply.md, order of work, step 2). Apply in the app saves the theme here and asks
 * the Rust side (src-tauri/src/dock.rs) for a see-through window that stays on top; this page draws the dock inside it, the same
 * way the preview does (dockRect, dockTile, useDockMagnify), at real size. Clicking an app's tile opens it.
 */
/** The work area the window was sized for, so the page draws the dock from the same numbers (Windows gives fractions when scaled). */
const AREA_KEY = "crackedui.dock.area";
type Area = { w: number; h: number };
const dockOf = (t: Theme) => t.components.find((c): c is DockComponent => c.type === "dock")!;
// the Windows taskbar stays, and the work area already leaves it out, so the theme's own taskbar takes no room
const onWindows = (t: Theme): Theme => ({ ...t, components: t.components.filter((c) => c.type !== "taskbar") });

/** The dock window's box in the work area, in logical px: the dock, plus room for icons to grow into when magnification is on. */
export function dockWindow(t: Theme, area: Area): Rect {
  const w = onWindows(t), r = dockRect(w, area, 1), { icon, side } = dockIcons(w, area, 1), d = dockOf(t), grow = (d.props.magnify ?? 100) / 100 - 1;
  const out = grow > 0 ? Math.ceil(icon * grow + 8) : 0, along = grow > 0 ? Math.ceil(icon * grow * REACH) : 0, a = d.frame.anchor;
  const box = side
    ? { x: r.x - (a.endsWith("right") ? out : 0), y: r.y - along, w: r.w + out, h: r.h + 2 * along }
    : { x: r.x - along, y: r.y - (a.startsWith("top") ? 0 : out), w: r.w + 2 * along, h: r.h + out };
  return { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.w), h: Math.round(box.h) };
}

/** Where in its window the dock takes the pointer: the dock and the room its icons grow into, not the room at its ends. */
export function dockHot(t: Theme, area: Area): Rect {
  const win = dockWindow(t, area), r = dockRect(onWindows(t), area, 1), { side } = dockIcons(onWindows(t), area, 1);
  return side ? { x: 0, y: Math.round(r.y - win.y), w: win.w, h: Math.round(r.h) } : { x: Math.round(r.x - win.x), y: 0, w: Math.round(r.w), h: win.h };
}

const STRIP = 3, REACH_MIN = 240; // px: how thick the edge strip is that calls a dock back that has slid away, and the least it runs along the edge
type Edge = "top" | "bottom" | "left" | "right";
/** The screen edge the dock sits on, and the thin strip along it (in the same px as dockWindow) that takes the pointer while the dock is
 *  away. The strip runs along the dock's window (at least REACH_MIN, so a dock with one app is easy to hit), at the work area's edge. */
export function dockEdge(t: Theme, area: Area): { edge: Edge; strip: Rect } {
  const win = dockWindow(t, area), a = dockOf(t).frame.anchor;
  const edge: Edge = dockIcons(onWindows(t), area, 1).side ? (a.endsWith("left") ? "left" : "right") : a.startsWith("top") ? "top" : "bottom";
  const along = (from: number, len: number, max: number) => { const n = Math.min(Math.max(len, REACH_MIN), max), at = Math.round(from + len / 2 - n / 2); return [Math.min(Math.max(at, 0), max - n), n]; };
  const [x, w] = along(win.x, win.w, area.w), [y, h] = along(win.y, win.h, area.h);
  const strip = { left: { x: 0, y, w: STRIP, h }, right: { x: area.w - STRIP, y, w: STRIP, h }, top: { x, y: 0, w, h: STRIP }, bottom: { x, y: area.h - STRIP, w, h: STRIP } }[edge];
  return { edge, strip };
}
/** Where the dock goes when it slides away: out of its window, towards its edge. */
const OUT: Record<Edge, string> = { top: "translateY(-100%)", bottom: "translateY(100%)", left: "translateX(-100%)", right: "translateX(100%)" };

/** Puts the theme's dock on the screen, with your apps added (dockApps). */
export async function showDock(t: Theme, ownPins: boolean) {
  const { apps, kept } = dockApps(t, ownPins, await readMyApps());
  keepApps(kept); // also under a theme without a dock: your apps come back with the next one
  if (!dockOf(t) || !apps.length) return hideDock(); // an empty dock on the screen only looks broken
  await put(withApps(t, apps));
}
async function put(kept: Theme) {
  await invoke("dock_room"); // a Mac's own Dock goes first, or its room would be left out of the area
  try { await show(kept); }
  catch (e) { await invoke("hide_dock").catch(() => {}); throw e; } // no dock of ours: a Mac's own comes back
}
async function show(kept: Theme) {
  const area = await invoke<Area>("work_area");
  localStorage.setItem(DOCK_KEY, JSON.stringify(kept));
  localStorage.setItem(AREA_KEY, JSON.stringify(area));
  await invoke("show_dock", { list: dockOf(kept).props.pinned.map((p) => p.path), place: dockWindow(kept, area), inside: dockHot(kept, area), edge: dockEdge(kept, area).strip });
}
export async function hideDock() {
  localStorage.removeItem(DOCK_KEY);
  localStorage.removeItem(AREA_KEY);
  await invoke("hide_dock");
}
function savedArea(): Area {
  try { const a = JSON.parse(localStorage.getItem(AREA_KEY) ?? "null"); if (a && a.w > 0 && a.h > 0) return { w: a.w, h: a.h }; } catch { /* the screen's own size below */ }
  return { w: window.screen.availWidth, h: window.screen.availHeight };
}
/** The last dock comes back as it was when the app starts again. */
export const restoreDock = () => { const t = savedDock(); return t ? put(t) : Promise.resolve(); };

export { savedDock } from "./my-apps";

/** The page inside the dock window. */
export function DockWindow() {
  const [t] = useState(savedDock), stage = useRef<HTMLDivElement>(null), [failed, setFailed] = useState<{ i: number; why: string } | null>(null), timer = useRef(0);
  const pics = usePinIcons(t ? dockOf(t).props.pinned.map((p) => p.path) : [], true);
  useDockMagnify(stage, t ?? ({ components: [] } as unknown as Theme), !!t);
  const wheel = usePluginEffects("scrollVolume").scrollVolume, busy = useRef(false);
  const look = useActiveDock(), readings = useDockReadings(look, useDockClock(look)); // a Catalogue dock, if one is installed: it draws behind the icons
  useEffect(() => () => clearTimeout(timer.current), []);
  const away = useDockAway(stage, !!t && dockOf(t).props.autoHide);
  // The dock waits for its apps' icons (a moment at most) and then comes up from its edge in the theme's motion style. Shown at once it
  // popped in as a row of first letters that turned into icons a frame later.
  const nav = useRef<HTMLElement>(null), [waited, setWaited] = useState(false);
  const ready = waited || !t || dockOf(t).props.pinned.every((p) => pics[p.path]);
  useEffect(() => { const id = setTimeout(() => setWaited(true), 400); return () => clearTimeout(id); }, []);
  useEffect(() => {
    const el = nav.current;
    if (!ready || !t || !canAnimate(el)) return;
    const m = partMotion(t, { ms: 200, ease: EASE_OUT });
    if (m.ms) el.animate(m.move ? [{ transform: OUT[dockEdge(t, savedArea()).edge], opacity: 0 }, { transform: "none", opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: m.ms, easing: m.ease });
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps -- once, when it first shows
  if (!t) return null;
  const area = savedArea(), w = onWindows(t);
  const d = dockOf(t), r = dockRect(w, area, 1), { icon, slots, side } = dockIcons(w, area, 1), a = d.frame.anchor;
  const accent = resolve(t, d.style.accent), surface = resolve(t, d.style.background), radius = Number(resolve(t, d.style.radius));
  const m = partMotion(t, { ms: 200, ease: EASE_OUT }), { edge } = dockEdge(t, area); // reduced motion: a short fade, no slide
  const text = t.designTokens.color.text ?? "#ffffff", colours = { accent, text, surface };
  // pinned to the window's edge the dock grows away from: the window was sized around it with room on that side (dockWindow)
  const at: CSSProperties = side
    ? { top: "50%", translate: "0 -50%", [a.endsWith("left") ? "left" : "right"]: 0 }
    : { left: "50%", translate: "-50% 0", [a.startsWith("top") ? "top" : "bottom"]: 0 };
  const open = (i: number) => invoke("launch_pin", { i }).then(() => setFailed(null), (e) => {
    setFailed({ i, why: String(e) }); clearTimeout(timer.current); timer.current = window.setTimeout(() => setFailed(null), 4000);
  });
  return (
    <div ref={stage} data-stage style={{ position: "fixed", inset: 0, overflow: "hidden" }}>
      <p role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{failed ? `${d.props.pinned[failed.i]?.name} couldn't be opened: ${failed.why}` : ""}</p>
      <nav ref={nav} data-part="dock" aria-label="Dock" inert={away}
        // scrolling over the dock changes the volume, one step at a time, when a recipe turns it on
        onWheel={wheel ? (e) => { if (busy.current) return; busy.current = true; invoke("volume_act", { action: e.deltaY < 0 ? "up" : "down" }).catch(() => {}).finally(() => { busy.current = false; }); } : undefined}
        style={{
        position: "absolute", ...at, width: r.w, height: r.h, boxSizing: "border-box", display: "flex", flexDirection: side ? "column" : "row",
        alignItems: "center", justifyContent: "center", gap: 10, padding: 10, borderRadius: radius + 8, background: `${surface}ee`, border: `1px solid ${text}22`,
        fontFamily: '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif', ...plateStyle(look, colours),
        // sliding away: transform and opacity only, towards the edge the dock sits on (the stage clips it)
        transform: away && m.move ? OUT[edge] : undefined, opacity: away || !ready ? 0 : 1, pointerEvents: ready ? undefined : "none", transition: m.ms ? `transform ${m.ms}ms ${m.ease}, opacity ${m.ms}ms ${m.ease}` : "none",
      }}>
        {look && <DockLook item={look} colours={colours} readings={readings} />}
        {Array.from({ length: slots }, (_, i) => {
          const app = d.props.pinned[i];
          const tile: CSSProperties = { flex: "none", width: icon, height: icon, borderRadius: Math.min(radius, icon / 2), ...dockTile(!!app, { accent, text }), ...(app && isMac() && pics[app.path] && OWN_SHAPE) };
          return app ? (
            <span key={i} role="button" tabIndex={0} aria-label={`Open ${app.name}`} title={failed?.i === i ? `${app.name} couldn't be opened: ${failed.why}` : app.name}
              onPointerDown={(e) => sink(e.currentTarget, t)} onPointerUp={(e) => rise(e.currentTarget)} onPointerLeave={(e) => rise(e.currentTarget)} onPointerCancel={(e) => rise(e.currentTarget)}
              onClick={(e) => { hop(e.currentTarget, t, edge); open(i); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } }}
              style={{ ...tile, position: "relative", display: "grid", placeItems: "center", cursor: "pointer", color: surface, fontWeight: 600, fontSize: Math.round(icon * 0.42),
                outline: failed?.i === i ? "2px solid #ff6b6b" : undefined, outlineOffset: 2 }}>
              {/* the window is only as big as the dock, so a click that opened nothing is marked on the app itself; the reason is in its tooltip */}
              {failed?.i === i && <span aria-hidden style={{ position: "absolute", top: -4, right: -4, width: 16, height: 16, borderRadius: 8, background: "#e5484d", color: "#fff", font: "700 11px/16px system-ui", textAlign: "center" }}>!</span>}
              {pics[app.path] ? <img src={pics[app.path]} alt="" draggable={false} style={{ ...iconSize(isMac()), objectFit: "contain", pointerEvents: "none" }} /> : [...app.name][0].toUpperCase()}
            </span>
          ) : <span key={i} style={tile} />;
        })}
      </nav>
    </div>
  );
}
