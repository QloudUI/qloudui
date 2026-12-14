import { useEffect, useMemo, useState } from "react";
import { usePlugins } from "./catalogue-store";
import type { Act, PluginItem, When } from "./schema/catalogue";

/*
 * Plugins are recipes: "when X, do Y", picked from the lists schema/catalogue.ts holds (docs/catalogue-plan.md, section 7). A recipe is
 * data; nothing in it runs. This file reads the recipes that are on and works out what they ask for right now (`effectsAt`), says each
 * in plain words before it is turned on (`plainWords`), and and runs them (plugin-runner.tsx applies the asks that need no native code: QloudUI's own light or dark, the wallpaper timetable switch;
 * hiding the widgets is read where they are drawn). Triggers and actions that need native work (scroll for volume, hide the bar when a
 * window is maximised, battery level, app events) are not in the lists, so no recipe can name them.
 */
export type Effects = { scheme?: "light" | "dark"; wallpaperTimetable?: boolean; hideWidgets?: boolean };

const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));
/** Is `now` inside the window? A window may run past midnight (22:00 to 07:00). */
export function inside(w: When, now: Date): boolean {
  if (w.type === "switch") return true;
  const m = now.getHours() * 60 + now.getMinutes(), a = minutes(w.from), b = minutes(w.to), day = now.getDay();
  if (a < b) return m >= a && m < b && (!w.days || w.days.includes(day));
  // past midnight: the evening part is on the day it starts, the morning part on the day after
  return (m >= a && (!w.days || w.days.includes(day))) || (m < b && (!w.days || w.days.includes((day + 6) % 7)));
}
const set = (e: Effects, a: Act, v: boolean | string | undefined) => {
  if (v === undefined) return;
  if (a.do === "scheme") e.scheme = v as "light" | "dark";
  else if (a.do === "wallpaper-timetable") e.wallpaperTimetable = v as boolean;
  else e.hideWidgets = v as boolean;
};
/** What the recipes that are on ask for at `now`. A later recipe wins where two ask for the same thing. */
export function effectsAt(plugins: readonly PluginItem[], now: Date): Effects {
  const e: Effects = {};
  for (const p of plugins) { const in_ = inside(p.when, now); for (const a of p.do) set(e, a, in_ ? a.then : a.otherwise); }
  return e;
}

/* ---------- plain words, shown before a recipe is turned on ---------- */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const onDays = (d: number[]) => { const k = [...d].sort().join(); return k === "1,2,3,4,5" ? " on weekdays" : k === "0,6" ? " at the weekend" : ` on ${d.map((x) => DAYS[x]).join(", ")}`; };
const WHEN = { time: (w: Extract<When, { type: "time" }>) => `From ${w.from} to ${w.to}${w.days ? onDays(w.days) : ""}`, switch: () => "While it is on" };
const DO: Record<Act["do"], (v: never) => string> = {
  scheme: ((v: "light" | "dark") => `QloudUI is ${v}`) as never,
  "wallpaper-timetable": ((v: boolean) => `the wallpaper timetable is ${v ? "on" : "off"}`) as never,
  "hide-widgets": ((v: boolean) => (v ? "your widgets are hidden" : "your widgets are shown")) as never,
};
const said = (a: Act, v: unknown) => DO[a.do](v as never);
/** One sentence a person can read before turning a recipe on. Built only from the recipe's own fields. */
export function plainWords(p: PluginItem): string {
  const w = p.when.type === "time" ? WHEN.time(p.when) : WHEN.switch();
  const first = p.do.map((a) => said(a, a.then)).join(" and "), out = p.do.filter((a) => a.otherwise !== undefined);
  const rest = out.length ? ` The rest of the time, ${out.map((a) => said(a, a.otherwise)).join(" and ")}.` : "";
  return `${w}, ${first}.${rest}${p.when.type === "switch" ? " Turning it off puts everything back." : " Turning it off puts back what you had."}`;
}

/* ---------- running them ---------- */
/** What the recipes that are on ask for now. A clock ticks only when a recipe has a time window, and only for the asks in `only`. */
export function usePluginEffects(only?: Act["do"]): Effects {
  const list = usePlugins(), timed = useMemo(() => list.some((p) => p.when.type === "time" && (!only || p.do.some((a) => a.do === only))), [list, only]);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!timed) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, [timed]);
  const key = JSON.stringify(effectsAt(list, now));
  return useMemo(() => JSON.parse(key) as Effects, [key]);
}
