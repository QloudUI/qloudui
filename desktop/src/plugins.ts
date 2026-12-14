import { useEffect, useMemo, useState } from "react";
import { useBattery } from "./widgets-draw";
import { usePlugins } from "./catalogue-store";
import { useTools, type Toggles } from "./tools-state";
import { placeById } from "./places";
import { sunIsUp } from "./sun";
import { isEdge, type Act, type PluginItem, type When } from "./schema/catalogue";

/*
 * Plugins are recipes: "when X, do Y", picked from the lists schema/catalogue.ts holds (docs/catalogue-plan.md, section 7). A recipe is
 * data; nothing in it runs. This file reads the recipes that are on, works out what they ask for right now (`effectsAt`: things held for
 * as long as the trigger lasts), what they do once at a moment (`firesAt`, `pressed`: volume, mute, open an app), says each in plain words
 * before it is turned on (`plainWords`), and what it reads and changes (`changes`, in changes.ts). plugin-runner.tsx applies the asks to
 * the app's own settings and, on Windows, to the PC; hiding widgets, the bar's options and so on are read where they are drawn.
 */
export type Effects = {
  scheme?: "light" | "dark"; wallpaperTimetable?: boolean; hideWidgets?: boolean; quiet?: boolean; barSize?: "tiny" | "small" | "normal" | "large"; barLabels?: boolean;
  barClock?: Extract<Act, { do: "bar-clock" }>["then"]; barMaterial?: "clear" | "frosted" | "tinted" | "solid"; scrollVolume?: boolean; middleClose?: boolean;
  marks?: "dot" | "bar" | "underline" | "glow"; keepAwake?: boolean; rotate?: "5" | "15" | "60" | "shuffle";
};
/** What the triggers need to know about the PC and the person. */
export type Env = { battery: { level: number; charging: boolean } | null; fullscreen: boolean; place: { lat: number; lon: number } | null };
export const NO_ENV: Env = { battery: null, fullscreen: false, place: null };

const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));
/** 23:59 as an end means the end of the day: the last minute of it is inside, not left out. */
const endOf = (hhmm: string) => (hhmm === "23:59" ? 1440 : minutes(hhmm));
/** Is `now` inside the trigger? A time window may run past midnight (22:00 to 07:00). A hotkey has no inside: it fires. */
export function inside(w: When, now: Date, env: Env = NO_ENV): boolean {
  switch (w.type) {
    case "switch": return true;
    case "hotkey": return false;
    case "fullscreen": return env.fullscreen;
    case "battery": return !!env.battery && !env.battery.charging && env.battery.level <= w.below;
    case "sun": return sunIsUp(now, env.place) === (w.while === "up");
    case "time": {
      const m = now.getHours() * 60 + now.getMinutes(), a = minutes(w.from), b = endOf(w.to), day = now.getDay();
      if (a < b) return m >= a && m < b && (!w.days || w.days.includes(day));
      // past midnight: the evening part is on the day it starts, the morning part on the day after
      return (m >= a && (!w.days || w.days.includes(day))) || (m < b && (!w.days || w.days.includes((day + 6) % 7)));
    }
  }
}

type Value = Act extends infer A ? (A extends { then: infer T } ? T : never) : never;
const KEYS: Record<string, keyof Effects> = {
  scheme: "scheme", "wallpaper-timetable": "wallpaperTimetable", "hide-widgets": "hideWidgets", quiet: "quiet", "bar-size": "barSize", "bar-labels": "barLabels", "bar-clock": "barClock",
  "bar-material": "barMaterial", "scroll-volume": "scrollVolume", "middle-click-close": "middleClose", "running-marks": "marks", "keep-awake": "keepAwake", "wallpaper-rotate": "rotate",
};
/** What the recipes that are on ask for at `now`, held for as long as they last. A later recipe wins where two ask for the same thing.
 *  `by` is what was switched by hand (Quick toggles): it comes last, so the person always has the final say. */
export function effectsAt(plugins: readonly PluginItem[], now: Date, env: Env = NO_ENV, by: Toggles = {}): Effects {
  const e: Record<string, unknown> = {};
  for (const p of plugins) {
    const in_ = inside(p.when, now, env);
    for (const a of p.do) {
      const key = KEYS[a.do], v = in_ ? a.then : "otherwise" in a ? a.otherwise : undefined;
      if (key && v !== undefined && v !== "toggle") e[key] = v;
    }
  }
  if (by.hideWidgets || by.focus) e.hideWidgets = true;
  if (by.focus) e.quiet = true;
  if (by.keepAwake) e.keepAwake = true;
  return e as Effects;
}

/** What each recipe does once, because its trigger just turned on or off. `was` is whether it was inside a moment ago (undefined: not known yet, so nothing fires). */
export type Fire = { do: Extract<Act["do"], "volume" | "mute" | "open-app" | "scheme" | "hide-widgets" | "keep-awake">; value: Value };
export function firesAt(p: PluginItem, was: boolean | undefined, now: boolean): Fire[] {
  if (was === undefined || was === now || p.when.type === "hotkey") return [];
  return p.do.filter((a) => isEdge(a.do)).flatMap((a) => {
    const v = now ? a.then : "otherwise" in a ? a.otherwise : undefined;
    return v === undefined ? [] : [{ do: a.do as Fire["do"], value: v as Value }];
  });
}
/** What the recipes that wait for this key do. */
export const pressed = (plugins: readonly PluginItem[], keys: string): Fire[] =>
  plugins.filter((p) => p.when.type === "hotkey" && p.when.keys === keys).flatMap((p) => p.do.map((a) => ({ do: a.do as Fire["do"], value: a.then as Value })));

/* ---------- plain words, shown before a recipe is turned on ---------- */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const onDays = (d: number[]) => { const k = [...d].sort().join(); return k === "1,2,3,4,5" ? " on weekdays" : k === "0,6" ? " at the weekend" : ` on ${d.map((x) => DAYS[x]).join(", ")}`; };
export const keyName = (k: string) => k.replace("ctrl", "Ctrl").replace("alt", "Alt").replace(/\+/g, " + ");
export function whenWords(w: When): string {
  switch (w.type) {
    case "time": return `From ${w.from} to ${w.to}${w.days ? onDays(w.days) : ""}`;
    case "switch": return "While it is on";
    case "sun": return `While the sun is ${w.while === "up" ? "up" : "down"} where you are`;
    case "battery": return `While the battery is at ${w.below}% or lower and the PC is not plugged in`;
    case "fullscreen": return "While a full-screen app is running";
    case "hotkey": return `When you press ${keyName(w.keys)}`;
  }
}
const CLOCK: Record<string, string> = { "24h": "the bar clock shows 24 hours", seconds: "the bar clock shows seconds", week: "the bar clock shows the week number", short: "the bar clock shows the date and time", utc: "the bar clock adds UTC", "new-york": "the bar clock adds New York", tokyo: "the bar clock adds Tokyo", sydney: "the bar clock adds Sydney" };
const MATERIAL: Record<string, string> = { clear: "the bar is see-through", frosted: "the bar is frosted glass", tinted: "the bar is lightly tinted", solid: "the bar is solid" };
export function actWords(a: Act, v: unknown): string {
  const on = v === true, tog = v === "toggle";
  switch (a.do) {
    case "scheme": return tog ? "QloudUI switches between light and dark" : `QloudUI is ${v}`;
    case "wallpaper-timetable": return `the wallpaper timetable is ${on ? "on" : "off"}`;
    case "hide-widgets": return tog ? "your widgets are hidden or shown" : on ? "your widgets are hidden" : "your widgets are shown";
    case "quiet": return on ? "animations stop" : "animations run";
    case "bar-size": return `the bar is ${v}`;
    case "bar-labels": return on ? "app buttons on the bar show their names" : "app buttons on the bar show only their icons";
    case "bar-clock": return CLOCK[v as string];
    case "bar-material": return MATERIAL[v as string];
    case "scroll-volume": return on ? "scrolling over the bar changes the volume, and clicking the clock mutes" : "scrolling over the bar does nothing";
    case "middle-click-close": return on ? "a middle click on an app button closes that app" : "a middle click on an app button does nothing";
    case "running-marks": return `running apps are marked with a ${v}`;
    case "keep-awake": return tog ? "the PC stays awake, or goes back to sleeping as it wants" : on ? "the PC stays awake" : "the PC may sleep again";
    case "wallpaper-rotate": return v === "shuffle" ? "the wallpaper changes every 15 minutes, in a different order each time" : `the wallpaper changes every ${v === "60" ? "hour" : `${v} minutes`}`;
    case "volume": return `the volume is set to ${v}%`;
    case "mute": return tog ? "the sound is muted or unmuted" : on ? "the sound is muted" : "the sound is unmuted";
    case "open-app": return `the app in slot ${v} opens`;
  }
}
/** One sentence a person can read before turning a recipe on. Built only from the recipe's own fields. */
export function plainWords(p: PluginItem): string {
  const first = p.do.map((a) => actWords(a, a.then)).join(" and "), out = p.do.filter((a) => "otherwise" in a && a.otherwise !== undefined);
  const rest = out.length ? ` The rest of the time, ${out.map((a) => actWords(a, (a as { otherwise: unknown }).otherwise)).join(" and ")}.` : "";
  const tail = p.when.type === "hotkey" ? " Turning it off gives the key back." : p.when.type === "switch" ? " Turning it off puts everything back." : " Turning it off puts back what you had.";
  return `${whenWords(p.when)}, ${first}.${rest}${tail}`;
}

/* ---------- running them ---------- */
/** What the triggers of the recipes on need, so a trigger that is not in use costs nothing. */
export const needs = (list: readonly PluginItem[]) => ({
  clock: list.some((p) => p.when.type === "time" || p.when.type === "sun"),
  battery: list.some((p) => p.when.type === "battery"),
  fullscreen: list.some((p) => p.when.type === "fullscreen"),
});
/** What the recipes that are on ask for now. A clock ticks only when a recipe has a time or sun trigger, and only for the asks in `only`;
 *  the battery is asked only when a recipe watches it. */
/** The time, every 30 seconds while `on`; while it isn't, no timer exists. */
export function useClock(on: boolean): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!on) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, [on]);
  return now;
}
export function usePluginEnv(list: readonly PluginItem[]): Env {
  const full = useTools((s) => s.fullscreen), placeId = useTools((s) => s.place), n = needs(list), battery = useBattery(n.battery), place = placeById(placeId);
  return useMemo(() => ({ battery: battery ? { level: battery.level, charging: battery.charging } : null, fullscreen: full, place }), [battery?.level, battery?.charging, full, place]); // eslint-disable-line react-hooks/exhaustive-deps
}
export function usePluginEffects(only?: keyof Effects | readonly (keyof Effects)[]): Effects {
  const all = usePlugins(), by = useTools((s) => s.toggles), want = useMemo(() => (only === undefined ? null : new Set(typeof only === "string" ? [only] : only)), [only]);
  const list = useMemo(() => (want ? all.filter((p) => p.do.some((a) => want.has(KEYS[a.do]))) : all), [all, want]);
  const env = usePluginEnv(list), now = useClock(needs(list).clock);
  const got = effectsAt(list, now, env, by), key = JSON.stringify(want ? Object.fromEntries([...want].map((k) => [k, got[k]])) : got);
  return useMemo(() => JSON.parse(key) as Effects, [key]);
}
