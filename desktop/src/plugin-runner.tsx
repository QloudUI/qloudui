import { useEffect } from "react";
import { usePrefs } from "./prefs";
import { useSchedule } from "./wall-schedule";
import { usePluginEffects, type Effects } from "./plugins";

const BEFORE = "qloudui.plugins.before";
type Before = { scheme?: "system" | "light" | "dark"; timetable?: boolean };
const readBefore = (): Before => { try { return JSON.parse(localStorage.getItem(BEFORE) ?? "null") ?? {}; } catch { return {}; } };
const writeBefore = (b: Before) => { try { if (Object.keys(b).length) localStorage.setItem(BEFORE, JSON.stringify(b)); else localStorage.removeItem(BEFORE); } catch { /* blocked storage: nothing is remembered */ } };

/** Applies what the recipes ask for to this app's own settings, and puts back what was there when they stop asking. Main window only. */
export function applyEffects(e: Effects) {
  const before = readBefore(), prefs = usePrefs.getState(), sched = useSchedule.getState();
  if (e.scheme) { if (before.scheme === undefined) before.scheme = prefs.mode; if (prefs.mode !== e.scheme) prefs.setMode(e.scheme); }
  else if (before.scheme !== undefined) { if (prefs.mode !== before.scheme) prefs.setMode(before.scheme); delete before.scheme; }
  if (e.wallpaperTimetable !== undefined) { if (before.timetable === undefined) before.timetable = sched.on; if (sched.on !== e.wallpaperTimetable) sched.setOn(e.wallpaperTimetable); }
  else if (before.timetable !== undefined) { if (sched.on !== before.timetable) sched.setOn(before.timetable); delete before.timetable; }
  writeBefore(before);
}
/** Mounted once, in the main window. Does nothing, and keeps no timer, while no recipe is on. */
export function PluginRunner() {
  const e = usePluginEffects();
  useEffect(() => { applyEffects(e); }, [e]);
  return null;
}