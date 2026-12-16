import { invoke } from "@tauri-apps/api/core";
import type { Theme } from "./schema/theme";
import type { Rect } from "./dock-fit";
import { clockRect } from "./look-check";
import { widgetRect } from "./screen-fit";
import { deskHot, islandWindow } from "./part-windows";
import { dockWindow } from "./dock-window";
import { shortcutRects } from "./desktop-draw";
import { barSpot } from "./taskbar-window";
import { partOf } from "./shell-draw";
import type { WidgetComponent } from "./schema/theme";

/*
 * On a Mac, Apply lines the desktop's icons up in straight columns from the right edge, clear of the theme's own parts
 * (src-tauri/src/desk_tidy.rs does it, through Finder). The page works out what to keep clear, in points from the screen's top left.
 * The person can leave their icons where they are; that is kept on this computer.
 */
export const TIDY_KEY = "crackedui.desk.tidy";
export const tidyOn = () => localStorage.getItem(TIDY_KEY) !== "off";
export const setTidy = (on: boolean) => localStorage.setItem(TIDY_KEY, on ? "on" : "off");

/** x, y, w, h */
export type Box = [number, number, number, number];
/** The work area as `work_area` gives it: its size, the whole screen's, and how far down the work area starts (the menu bar). */
export type Room = { w: number; h: number; sw: number; sh: number; top: number };

const grow = (r: Rect, by: number, top = 0): Box => [r.x - by, r.y + top - by, r.w + 2 * by, r.h + 2 * by];

/** Everything icons must stay clear of: the menu bar, the clock (a clock of automatic size is only estimated, so it gets a wide margin),
 *  the widgets, the island, the dock as it stands (`dock`: the theme put up, with its apps), the bar and the theme's own shortcuts. */
export function avoidBoxes(t: Theme, dock: Theme | null, room: Room): Box[] {
  const area = { w: room.w, h: room.h }, top = room.top, out: Box[] = [[0, 0, room.sw, top]];
  const clock = t.components.find((c) => c.type === "clock"), cr = clockRect(t, area);
  // a clock's frame is taller than its text, which starts at the frame's top: without this a whole row of icons under it stays empty
  if (cr && clock && clock.frame.anchor.startsWith("top") && clock.frame.height !== "auto") cr.h = Math.min(cr.h, clock.frame.height * 0.46 * (clock.props.showDate ? 1.5 : 1));
  if (cr && clock) out.push(grow(cr, clock.frame.width === "auto" || clock.frame.height === "auto" ? 16 : 12, top));
  for (const w of t.components.filter((c): c is WidgetComponent => c.type === "widget")) out.push(grow(widgetRect(w, area), 12, top));
  const hot = deskHot(t, area).inside;
  if (hot) out.push(grow(hot, 12, top));
  const island = partOf(t, "island");
  if (island) out.push(grow(islandWindow(island, area).place, 0, top));
  if (dock && dock.components.some((c) => c.type === "dock")) out.push(grow(dockWindow(dock, area), 0, top));
  const bar = barSpot(t);
  if (bar) out.push(bar.side === "top" ? [0, 0, room.sw, bar.height] : bar.side === "bottom" ? [0, room.sh - bar.height, room.sw, bar.height] : [0, 0, bar.height, room.sh]);
  for (const s of shortcutRects(t, area)) out.push(grow(s.r, 8, top));
  return out.filter((b) => b.every(Number.isFinite) && b[2] > 0 && b[3] > 0);
}

const plain = (e: unknown) => String(e).replace(/\.+$/, "");

/** After Apply, on a Mac: lines the icons up and says what happened. Never throws: a failure is said, and Apply goes on. */
export async function tidyDesktop(t: Theme, dock: Theme | null): Promise<string> {
  if (!tidyOn()) return "";
  try {
    const room = await invoke<Room>("work_area");
    const r = await invoke<{ moved: number; left: number; skipped: string | null }>("tidy_desktop", { avoid: avoidBoxes(t, dock, room) });
    if (r.skipped) return ` Your desktop icons stayed where they were: ${r.skipped}.`;
    return r.left > 0 ? ` Your desktop icons are lined up on the right. ${r.left} didn't fit and stayed where they were.` : " Your desktop icons are lined up on the right.";
  } catch (e) { return ` Your desktop icons stayed where they were: ${plain(e)}.`; }
}

/** Puts the icons back where they stood before the first tidy (the ones still where it put them). */
export const untidyDesktop = () => invoke<void>("untidy_desktop");
/** Whether icons are still lined up, so there is something to put back. */
export const tidied = () => invoke<boolean>("desk_tidied").catch(() => false);

/** After Apply, on a Mac: names the app drawn over the wallpaper, if one is. */
export async function coverNote(): Promise<string> {
  const name = await invoke<string | null>("wallpaper_cover").catch(() => null);
  return name ? ` Your wallpaper is set, but ${name} is drawn over it. Quit it to see this theme's wallpaper.` : "";
}
