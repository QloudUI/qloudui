import { useEffect, useState, type CSSProperties } from "react";
import { pluginsOn, useCatalogue } from "./catalogue-store";
import { effectsAt, NO_ENV, usePluginEffects, type Effects } from "./plugins";
import { useTools } from "./tools-state";
import { placeById } from "./places";
import type { TaskbarComponent } from "./schema/theme";

/*
 * What the bar's recipes change, read where the bar is drawn (shell-draw.tsx, Taskbar) so the preview and the real bar agree: its size,
 * whether app buttons show their names, how the clock reads, how see-through it is, the mark under running apps, and (on the real bar
 * only) scrolling for volume and middle click to close. The bar asks only for these, so a bar with none of them on subscribes to nothing.
 */
export const BAR_KEYS = ["barSize", "barLabels", "barClock", "barMaterial", "scrollVolume", "middleClose", "marks"] as const satisfies readonly (keyof Effects)[];
export type BarOpts = Pick<Effects, (typeof BAR_KEYS)[number]>;
export const useBarOptions = (): BarOpts => usePluginEffects(BAR_KEYS);
/** The same, read without a component, for the real bar's strip (taskbar-window.tsx asks Windows for its height). */
export const barOptionsNow = (): BarOpts => {
  const s = useCatalogue.getState(), t = useTools.getState(), e = effectsAt(pluginsOn(s), new Date(), { ...NO_ENV, fullscreen: t.fullscreen, place: placeById(t.place) }, t.toggles);
  return Object.fromEntries(BAR_KEYS.map((k) => [k, e[k]]).filter(([, v]) => v !== undefined)) as BarOpts;
};

const HEIGHT = { tiny: 32, small: 40, large: 56 } as const; // the theme's own height is "normal"; the schema allows 32 to 64
/** The bar with the recipes' size and labels put on. */
export const sized = (b: TaskbarComponent, o: BarOpts): TaskbarComponent =>
  !o.barSize && o.barLabels === undefined ? b : { ...b, props: { ...b.props, height: o.barSize && o.barSize !== "normal" ? HEIGHT[o.barSize] : b.props.height, labels: o.barLabels ?? b.props.labels } };

/** How see-through the bar is: its background's opacity (hex) and blur, or null to keep the theme's own. */
export const MATERIAL = { clear: { alpha: "14", blur: 0, rim: false }, frosted: { alpha: "73", blur: 24, rim: true }, tinted: { alpha: "b3", blur: 8, rim: true }, solid: { alpha: "ff", blur: 0, rim: true } } as const;
export const materialStyle = (o: BarOpts, bg: string, text: string): CSSProperties | undefined => {
  const m = o.barMaterial && MATERIAL[o.barMaterial];
  return m ? { background: `${bg}${m.alpha}`, backdropFilter: m.blur ? `blur(${m.blur}px)` : "none", boxShadow: m.rim ? `inset 0 0 0 1px ${text}1a` : "none" } : undefined;
};

/* ---------- the clock ---------- */
const hm = (d: Date, o: Intl.DateTimeFormatOptions = {}) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", ...o });
const ZONES = { utc: ["UTC", "UTC"], "new-york": ["America/New_York", "New York"], tokyo: ["Asia/Tokyo", "Tokyo"], sydney: ["Australia/Sydney", "Sydney"] } as const;
/** ISO week number: the week with the year's first Thursday is week 1. */
export function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
}
export function clockText(now: Date, fmt: BarOpts["barClock"]): string {
  switch (fmt) {
    case "24h": return hm(now, { hour12: false });
    case "seconds": return hm(now, { second: "2-digit" });
    case "week": return `W${isoWeek(now)} · ${hm(now)}`;
    case "short": return `${now.toLocaleDateString([], { day: "numeric", month: "short" })} ${hm(now)}`;
    case "utc": case "new-york": case "tokyo": case "sydney": { const [tz, label] = ZONES[fmt]; return `${hm(now)} · ${hm(now, { timeZone: tz })} ${label}`; }
    default: return hm(now);
  }
}
/** The bar's clock. Seconds tick once a second, and only while this clock is on screen with that format. */
export function BarClock({ now, fmt }: { now: Date; fmt: BarOpts["barClock"] }) {
  const [sec, setSec] = useState(() => new Date());
  useEffect(() => {
    if (fmt !== "seconds") return;
    setSec(new Date());
    const id = setInterval(() => setSec(new Date()), 1000);
    return () => clearInterval(id);
  }, [fmt]);
  return <>{clockText(fmt === "seconds" ? sec : now, fmt)}</>;
}

/** The clock of a bar that stands up on the left: the hours over the minutes ("21" over "40"), the date's day over its month. */
export function stackedClock(now: Date, fmt: BarOpts["barClock"]): { hours: string; minutes: string; day: string; month: string } {
  const at = new Intl.DateTimeFormat([], { hour: "2-digit", minute: "2-digit", hour12: fmt === "24h" ? false : undefined }).formatToParts(now), get = (type: string) => at.find((p) => p.type === type)?.value ?? "";
  return { hours: get("hour"), minutes: get("minute"), day: now.toLocaleDateString([], { day: "numeric" }), month: now.toLocaleDateString([], { month: "short" }) };
}

/** The mark beside a running app on a bar that stands up on the left: on the side of its button that faces the screen's edge. */
const sideMark = (kind: BarOpts["marks"], front: boolean, accent: string, text: string, u: (n: number) => string): CSSProperties => {
  const ink = front ? accent : `${text}80`;
  switch (kind) {
    case "dot": return { width: u(5), height: u(5), borderRadius: 99, background: ink, left: u(1) };
    case "underline": return { top: u(6), bottom: u(6), height: "auto", translate: "none", width: u(2), borderRadius: 1, background: front ? accent : `${text}40`, left: u(0) };
    case "glow": return { width: u(6), height: u(6), borderRadius: 99, background: ink, left: u(1), boxShadow: front ? `0 0 ${u(8)} ${accent}` : "none" };
    default: return { width: u(3), height: u(front ? 14 : 5), borderRadius: 99, background: ink, left: u(1) };
  }
};
/** The mark under a running app: its style, for one app, in the bar's colours. `side`: the bar stands up on the left, so the mark sits beside the icon. */
export function markStyle(kind: BarOpts["marks"], front: boolean, accent: string, text: string, u: (n: number) => string, side?: boolean): CSSProperties | null {
  if (side) return sideMark(kind, front, accent, text, u);
  const ink = front ? accent : `${text}80`;
  switch (kind) {
    case "dot": return { width: u(5), height: u(5), borderRadius: 99, background: ink, bottom: u(2) };
    case "underline": return { left: u(6), right: u(6), width: "auto", translate: "none", height: u(2), borderRadius: 1, background: front ? accent : `${text}40`, bottom: u(0) };
    case "glow": return { width: u(6), height: u(6), borderRadius: 99, background: ink, bottom: u(2), boxShadow: front ? `0 0 ${u(8)} ${accent}` : "none" };
    default: return null;
  }
}
