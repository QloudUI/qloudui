import { useEffect, useMemo, useRef } from "react";
import { usePrefs } from "./prefs";
import { useEffects } from "./prefs";
import { useSchedule } from "./wall-schedule";
import { useCatalogue, pluginsOn, usePlugins } from "./catalogue-store";
import { effectsAt, firesAt, inside, pressed, needs, useClock, usePluginEnv, usePluginEffects, type Effects, type Fire } from "./plugins";
import { setFullscreen, setToggle, useTools } from "./tools-state";
import { rotateMs } from "./wallpapers";
import { keepAwake, listenNative, muteNow, openSlot, setRecipeKeys, setVolume, watchFullscreen } from "./native-actions";

const BEFORE = "qloudui.plugins.before";
type Before = { scheme?: "system" | "light" | "dark"; timetable?: boolean; effects?: "auto" | "full" | "light" };
const readBefore = (): Before => { try { return JSON.parse(localStorage.getItem(BEFORE) ?? "null") ?? {}; } catch { return {}; } };
const writeBefore = (b: Before) => { try { if (Object.keys(b).length) localStorage.setItem(BEFORE, JSON.stringify(b)); else localStorage.removeItem(BEFORE); } catch { /* blocked storage: nothing is remembered */ } };

let awake = false, barSize: string | undefined;
/** The bar's strip is Windows' to reserve, so a new size asks the bar window to open again at that height. */
const refreshBar = () => { void import("./taskbar-window").then((m) => m.restoreBar()).catch(() => {}); };
/** Applies what the recipes ask for to this app's own settings, and puts back what was there when they stop asking. Main window only. */
export function applyEffects(e: Effects) {
  const before = readBefore(), prefs = usePrefs.getState(), sched = useSchedule.getState(), fx = useEffects.getState();
  if (e.scheme) { if (before.scheme === undefined) before.scheme = prefs.mode; if (prefs.mode !== e.scheme) prefs.setMode(e.scheme); }
  else if (before.scheme !== undefined) { if (prefs.mode !== before.scheme) prefs.setMode(before.scheme); delete before.scheme; }
  if (e.wallpaperTimetable !== undefined) { if (before.timetable === undefined) before.timetable = sched.on; if (sched.on !== e.wallpaperTimetable) sched.setOn(e.wallpaperTimetable); }
  else if (before.timetable !== undefined) { if (sched.on !== before.timetable) sched.setOn(before.timetable); delete before.timetable; }
  // quiet: the same light mode Settings has, no blur and no endless animation
  if (e.quiet) { if (before.effects === undefined) before.effects = fx.effects; if (fx.effects !== "light") fx.setEffects("light"); }
  else if (before.effects !== undefined) { if (fx.effects !== before.effects) fx.setEffects(before.effects); delete before.effects; }
  writeBefore(before);
  if (e.barSize !== barSize) { const first = barSize === undefined && e.barSize === undefined; barSize = e.barSize; if (!first) refreshBar(); }
  if ((e.keepAwake ?? false) !== awake) { awake = e.keepAwake ?? false; void keepAwake(awake); }
}

/** One thing done once: a key was pressed, or a trigger just turned on or off. */
export function runFire(f: Fire) {
  const tools = useTools.getState();
  switch (f.do) {
    case "scheme": { const m = usePrefs.getState().mode, next = f.value === "toggle" ? (m === "dark" ? "light" : "dark") : (f.value as "light" | "dark"); if (m !== next) usePrefs.getState().setMode(next); return; }
    case "hide-widgets": setToggle("hideWidgets", f.value === "toggle" ? !tools.toggles.hideWidgets : f.value === true); return;
    case "keep-awake": setToggle("keepAwake", f.value === "toggle" ? !tools.toggles.keepAwake : f.value === true); return;
    case "mute": { const next = f.value === "toggle" ? !tools.toggles.mute : f.value === true; setToggle("mute", next); void muteNow(next); return; }
    case "volume": void setVolume({ level: Number(f.value), muted: false }); return;
    case "open-app": void openSlot(tools.slots[String(f.value) as "1" | "2" | "3"]); return;
  }
}

/** Mounted once, in the main window. Does nothing, and keeps no timer, while no recipe is on. */
export function PluginRunner() {
  const e = usePluginEffects(), list = usePlugins(), env = usePluginEnv(list), clock = useClock(needs(list).clock), was = useRef(new Map<string, boolean>());
  useEffect(() => { applyEffects(e); }, [e]);
  // wallpaper rotation: one timer, only while a recipe asks for it
  useEffect(() => {
    if (!e.rotate) return;
    const id = setInterval(() => { void import("./wallpapers").then((m) => m.rotateWallpaper(e.rotate === "shuffle")); }, rotateMs(e.rotate));
    return () => clearInterval(id);
  }, [e.rotate]);
  // edges: a trigger turned on or off since last look
  useEffect(() => {
    const now = clock, seen = new Map<string, boolean>();
    for (const p of list) {
      const id = JSON.stringify(p), in_ = inside(p.when, now, env);
      seen.set(id, in_);
      for (const f of firesAt(p, was.current.get(id), in_)) runFire(f);
    }
    was.current = seen;
  }, [list, env, clock]);
  // Windows' events: a full-screen app, and the recipe keys
  const keys = useMemo(() => [...new Set(list.flatMap((p) => (p.when.type === "hotkey" ? [p.when.keys] : [])))], [list]);
  useEffect(() => { void setRecipeKeys(keys); }, [keys]);
  useEffect(() => {
    let off = () => {}, gone = false;
    const full = list.some((p) => p.when.type === "fullscreen"), needs = full || list.some((p) => p.when.type === "hotkey");
    void watchFullscreen(full);
    if (!full) setFullscreen(false);
    if (needs) void listenNative({ fullscreen: setFullscreen, hotkey: (k) => pressed(pluginsOn(useCatalogue.getState()), k).forEach(runFire) }).then((f) => { if (gone) f(); else off = f; });
    return () => { gone = true; off(); };
  }, [list]);
  return null;
}
export { effectsAt };
