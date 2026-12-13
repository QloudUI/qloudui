import { useEffect, useRef, useState, type CSSProperties } from "react";
import { invoke } from "@tauri-apps/api/core";
import { dockIcons, dockRect, type Rect } from "./dock-fit";
import { REACH, useDockMagnify } from "./dock-magnify";
import { dockTile } from "./preview";
import { checkTheme, PinnedApp, resolve, type DockComponent, type Theme } from "./schema/theme";

/*
 * The dock on the real screen (docs/plans/native-apply.md, order of work, step 2). Apply in the app saves the theme here and asks
 * the Rust side (src-tauri/src/dock.rs) for a see-through window that stays on top; this page draws the dock inside it, the same
 * way the preview does (dockRect, dockTile, useDockMagnify), at real size. Clicking an app's tile opens it.
 */
export const DOCK_KEY = "crackedui.dock";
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

type Pin = { name: string; path: string };
/** The apps the dock brings along: the dock you had on screen until now, then the apps pinned to Windows' own taskbar
 *  (src-tauri/src/launcher.rs). Switching themes keeps your apps; none when neither can be read. */
export async function taskbarPins(): Promise<Pin[]> {
  const last = savedDock(), had = last ? dockOf(last).props.pinned : [];
  try { return [...had, ...((await invoke<Pin[] | null>("taskbar_pins")) ?? [])]; } catch { return had; }
}

/** The icon of the app in place `i` of the dock, as a picture the page can show (src-tauri/src/dock.rs, pin_icon), or null where Windows has none. */
const icons = new Map<string, Promise<string | null>>();
export function pinIcon(i: number, path: string, size = 64): Promise<string | null> {
  const key = `${size}:${path.toLowerCase()}`;
  if (!icons.has(key)) icons.set(key, invoke<ArrayBuffer>("pin_icon", { i, size }).then((buf) => {
    const v = new DataView(buf), w = v.getUint32(0, true), h = v.getUint32(4, true), c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d");
    if (!g || buf.byteLength !== 8 + w * h * 4) return null;
    g.putImageData(new ImageData(new Uint8ClampedArray(buf, 8), w, h), 0, 0);
    return c.toDataURL();
  }).catch(() => { icons.delete(key); return null; })); // a failed read is tried again next time
  return icons.get(key)!;
}
/** The icons for a list of apps, by path, filled in as Windows hands them over. */
export function usePinIcons(paths: string[]): Record<string, string> {
  const [got, setGot] = useState<Record<string, string>>({}), key = paths.join("|");
  useEffect(() => {
    let live = true;
    paths.forEach((p, i) => pinIcon(i, p).then((u) => { if (u && live) setGot((g) => ({ ...g, [p]: u })); }));
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- key is the list
  return got;
}
/** The dock as Apply puts it up: the theme's own apps (left out for a theme file someone else made), then your taskbar's apps it doesn't have yet. */
export function withPins(t: Theme, ownPins: boolean, more: Pin[]): Theme {
  const kept: Theme = structuredClone(t), d = dockOf(kept);
  if (!d) return kept;
  if (!ownPins) d.props.pinned = [];
  const has = (p: Pin) => d.props.pinned.some((x) => x.path.toLowerCase() === p.path.toLowerCase() || x.name.toLowerCase() === p.name.toLowerCase());
  for (const p of more) if (d.props.pinned.length < 24 && PinnedApp.safeParse(p).success && !has(p)) d.props.pinned.push({ name: p.name, path: p.path });
  return kept;
}

/** Puts the theme's dock on the screen, with your taskbar's apps added (withPins). */
export async function showDock(t: Theme, ownPins: boolean) {
  if (!dockOf(t)) return hideDock(); // a theme without a dock takes the last one away
  const kept = withPins(t, ownPins, await taskbarPins());
  if (!dockOf(kept).props.pinned.length) return hideDock(); // no apps, nothing to click: an empty dock on the screen only looks broken
  const area = await invoke<Area>("work_area");
  localStorage.setItem(DOCK_KEY, JSON.stringify(kept));
  localStorage.setItem(AREA_KEY, JSON.stringify(area));
  await invoke("show_dock", { list: dockOf(kept).props.pinned.map((p) => p.path), place: dockWindow(kept, area), inside: dockHot(kept, area) });
}
export async function hideDock() {
  localStorage.removeItem(DOCK_KEY);
  localStorage.removeItem(AREA_KEY);
  await invoke("hide_dock");
}
/** The last dock comes back when the app starts again; a saved theme that no longer passes the rules is dropped. */
export function savedDock(): Theme | null {
  try { const r = checkTheme(JSON.parse(localStorage.getItem(DOCK_KEY) ?? "null")); return r.ok && r.theme.components.some((c) => c.type === "dock") ? r.theme : null; }
  catch { return null; }
}
function savedArea(): Area {
  try { const a = JSON.parse(localStorage.getItem(AREA_KEY) ?? "null"); if (a && a.w > 0 && a.h > 0) return { w: a.w, h: a.h }; } catch { /* the screen's own size below */ }
  return { w: window.screen.availWidth, h: window.screen.availHeight };
}
export const restoreDock = () => { const t = savedDock(); return t ? showDock(t, true) : Promise.resolve(); };

/** The page inside the dock window. */
export function DockWindow() {
  const [t] = useState(savedDock), stage = useRef<HTMLDivElement>(null), [failed, setFailed] = useState<{ i: number; why: string } | null>(null), timer = useRef(0);
  const pics = usePinIcons(t ? dockOf(t).props.pinned.map((p) => p.path) : []);
  useDockMagnify(stage, t ?? ({ components: [] } as unknown as Theme), !!t);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!t) return null;
  const area = savedArea(), w = onWindows(t);
  const d = dockOf(t), r = dockRect(w, area, 1), { icon, slots, side } = dockIcons(w, area, 1), a = d.frame.anchor;
  const accent = resolve(t, d.style.accent), surface = resolve(t, d.style.background), radius = Number(resolve(t, d.style.radius));
  const text = t.designTokens.color.text ?? "#ffffff";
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
      <nav data-part="dock" aria-label="Dock" style={{
        position: "absolute", ...at, width: r.w, height: r.h, boxSizing: "border-box", display: "flex", flexDirection: side ? "column" : "row",
        alignItems: "center", justifyContent: "center", gap: 10, padding: 10, borderRadius: radius + 8, background: `${surface}ee`, border: `1px solid ${text}22`,
        fontFamily: '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif',
      }}>
        {Array.from({ length: slots }, (_, i) => {
          const app = d.props.pinned[i];
          const tile: CSSProperties = { flex: "none", width: icon, height: icon, borderRadius: Math.min(radius, icon / 2), ...dockTile(!!app, { accent, text }) };
          return app ? (
            <span key={i} role="button" tabIndex={0} aria-label={`Open ${app.name}`} title={failed?.i === i ? `${app.name} couldn't be opened: ${failed.why}` : app.name}
              onClick={() => open(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } }}
              style={{ ...tile, position: "relative", display: "grid", placeItems: "center", cursor: "pointer", color: surface, fontWeight: 600, fontSize: Math.round(icon * 0.42),
                outline: failed?.i === i ? "2px solid #ff6b6b" : undefined, outlineOffset: 2 }}>
              {/* the window is only as big as the dock, so a click that opened nothing is marked on the app itself; the reason is in its tooltip */}
              {failed?.i === i && <span aria-hidden style={{ position: "absolute", top: -4, right: -4, width: 16, height: 16, borderRadius: 8, background: "#e5484d", color: "#fff", font: "700 11px/16px system-ui", textAlign: "center" }}>!</span>}
              {pics[app.path] ? <img src={pics[app.path]} alt="" draggable={false} style={{ width: "70%", height: "70%", objectFit: "contain", pointerEvents: "none" }} /> : [...app.name][0].toUpperCase()}
            </span>
          ) : <span key={i} style={tile} />;
        })}
      </nav>
    </div>
  );
}
