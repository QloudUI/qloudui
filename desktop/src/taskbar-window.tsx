import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { LiveBarCtx, partOf, Taskbar, taskbarItems } from "./shell-draw";
import { stage } from "./part-windows";
import { useNow } from "./preview";
import { checkTheme, resolve, type TaskbarComponent, type TaskbarItem, type Theme } from "./schema/theme";

/*
 * The theme's taskbar on the real screen (docs/plans/native-apply.md): a bar the app draws itself along the top or bottom of the
 * main screen. The Rust side (src-tauri/src/taskbar.rs) registers its window as an app bar, so Windows keeps maximised windows
 * clear of it, the way it does for its own taskbar. Only true things show: the time and date, the battery, and Start and
 * Quick settings, which open Windows' own. The running apps, tray icons and example readouts stay in the previews.
 */
const KEY = "crackedui.taskbar";
const LIVE: ReadonlySet<TaskbarItem> = new Set(["start", "clock", "tray"]);

/** The bar as the real screen draws it: only the items that do something real, no tray icons, never faded out. */
export const liveBar = (b: TaskbarComponent): TaskbarComponent =>
  ({ ...b, props: { ...b.props, items: taskbarItems(b).filter((k) => LIVE.has(k)), trayIcons: [], autoHide: false } });

/** The window's height: the bar, plus the gap a floating bar or the pills keep from the screen's edge (shell-draw.tsx). */
export const barHeight = (t: Theme, b: TaskbarComponent) =>
  b.props.look === "pills" ? b.props.height + 12 : b.props.height + (Number(resolve(t, b.style.radius)) > 0 ? 16 : 0);

/** Puts the theme's taskbar on the screen, or takes it away when the theme has none. */
export async function showBar(t: Theme) {
  const b = partOf(t, "taskbar");
  if (!b || !liveBar(b).props.items!.length) return hideBar(); // a bar with nothing real on it would only take room
  await invoke("show_bar", { top: b.props.position === "top", height: barHeight(t, b) });
  localStorage.setItem(KEY, JSON.stringify(t)); // only once it's up, so a bar that can't show isn't retried at every start
}
export async function hideBar() {
  localStorage.removeItem(KEY);
  await invoke("hide_bar");
}
function savedBar(): Theme | null {
  try { const r = checkTheme(JSON.parse(localStorage.getItem(KEY) ?? "null")); return r.ok ? r.theme : null; } catch { return null; }
}
export const restoreBar = () => { const t = savedBar(); return t ? showBar(t) : Promise.resolve(); };

const press = (key: "start" | "tray") => { invoke("press_shell", { key }).catch(() => {}); };

/** The page inside the taskbar's window. */
export function TaskbarWindow() {
  const [t] = useState(savedBar), now = useNow(), b = t && partOf(t, "taskbar");
  if (!t || !b) return null;
  return (
    <LiveBarCtx.Provider value={{ press }}>
      <div data-stage style={stage(t)}><Taskbar t={t} b={liveBar(b)} now={now} /></div>
    </LiveBarCtx.Provider>
  );
}
