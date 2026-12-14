import { create } from "zustand";
import type { PcStats } from "./desk-prefs";
import { ArrowDownUp, BatteryMedium, CalendarDays, Cpu, MemoryStick } from "lucide-react";

/*
 * Taskbar extras: small readouts you can add to the taskbar, like network speed. They're yours, not the theme's: an app setting
 * kept on this computer (like other apps' tray icons, tray-apps.ts), so they stay on whichever theme you switch to and a theme
 * file never carries them. The date is real, and the battery is what the browser reports. Network, processor and memory are
 * example numbers in the previews (real: false): the taskbar marks them "e.g." and the Taskbar page says so. The taskbar on the
 * real screen reads them from Windows (desk-prefs.ts, usePcStats) and shows nothing until it has them.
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

// another window of the app changed them: the bar on the real screen hears about the Taskbar page's switches this way
addEventListener("storage", (e) => { if (e.key === KEY) useExtras.setState({ on: savedExtras() }); });

/** Bytes a second as a person reads them: "0 KB/s", "340 KB/s", "2.4 MB/s". */
export const speed = (n: number) => (n < 999_500 ? `${Math.round(n / 1000)} KB/s` : `${(n / 1e6).toFixed(n < 9_950_000 ? 1 : 0)} MB/s`);

const EXAMPLE: PcStats = { cpu: 12, memory: 41, disk: 58, down: 2_400_000, up: 310_000 };
/** What each extra shows. `battery` is the real reading or null where the browser can't tell; `pc` the PC's own readings, null
 *  while they aren't in yet. Left out, as in the previews, network, processor and memory are example numbers. */
export function extraText(id: Extra, now: Date, battery: { level: number; charging: boolean } | null, pc: PcStats | null = EXAMPLE): string | null {
  switch (id) {
    case "network": return pc && `↓ ${speed(pc.down)}  ↑ ${speed(pc.up)}`;
    case "cpu": return pc && `${pc.cpu}%`;
    case "memory": return pc && `${pc.memory}%`;
    case "battery": return battery ? `${battery.level}%${battery.charging ? " ⚡" : ""}` : null;
    case "date": return now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
  }
}
