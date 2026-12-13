import { create } from "zustand";
import { ArrowDownUp, BatteryMedium, CalendarDays, Cpu, MemoryStick } from "lucide-react";

/*
 * Taskbar extras: small readouts you can add to the taskbar, like network speed. They're yours, not the theme's: an app setting
 * kept on this computer (like other apps' tray icons, tray-apps.ts), so they stay on whichever theme you switch to and a theme
 * file never carries them. The date is real, and the battery is what the browser reports. Network, processor and memory are
 * example numbers (real: false) until the desktop app can read them from Windows: the taskbar marks them "e.g." and the Taskbar
 * page says so. A taskbar drawn on the real screen must read real values before it shows these.
 */
export const EXTRAS = [
  { id: "network", label: "Network speed", icon: ArrowDownUp, real: false },
  { id: "cpu", label: "Processor use", icon: Cpu, real: false },
  { id: "memory", label: "Memory use", icon: MemoryStick, real: false },
  { id: "battery", label: "Battery level", icon: BatteryMedium, real: true },
  { id: "date", label: "Date", icon: CalendarDays, real: true },
] as const;
export type Extra = (typeof EXTRAS)[number]["id"];
const IDS: readonly string[] = EXTRAS.map((e) => e.id);

const KEY = "taskbar-extras";
/** The extras that are on, in the order EXTRAS lists them. Anything unknown in storage is dropped. */
export const savedExtras = (): Extra[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? (IDS as Extra[]).filter((id) => v.includes(id)) : []; }
  catch { return []; }
};
export const useExtras = create<{ on: Extra[]; set: (id: Extra, on: boolean) => void }>((set, get) => ({
  on: savedExtras(),
  set: (id, on) => {
    if (!IDS.includes(id)) return;
    const next = (IDS as Extra[]).filter((x) => (x === id ? on : get().on.includes(x)));
    set({ on: next });
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* blocked storage: it still applies until the app closes */ }
  },
}));

/** What each extra shows. `battery` is the real reading or null where the browser can't tell. */
export function extraText(id: Extra, now: Date, battery: { level: number; charging: boolean } | null): string | null {
  switch (id) {
    case "network": return "↓ 2.4 MB/s  ↑ 310 KB/s";
    case "cpu": return "12%";
    case "memory": return "41%";
    case "battery": return battery ? `${battery.level}%${battery.charging ? " ⚡" : ""}` : null;
    case "date": return now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  }
}
