import { looksOf } from "./catalogue";
import { isOff } from "./off-parts";
import { show } from "./shell-parts";
import { show as showIsland } from "./island-page";
import { settleVersion, type Theme } from "./schema/theme";
import type { Item } from "./schema/catalogue";

/*
 * Try on for a taskbar, island, Start panel or launcher: a look needs its part to draw on, and a theme can go without it. This is the
 * theme with those parts switched on, the way their own pages try a part on, for the preview only. Nothing is saved. Loaded when a
 * card is tried, so the Marketplace doesn't pull in the parts' pages.
 */
export function wornWith(t: Theme, item: Item): Theme {
  const d = structuredClone(t);
  switchOn((fn) => fn(d), d, item);
  settleVersion(d);
  return d;
}
/** Switch on the parts an item has looks for and the theme goes without, the way their own pages do. Says which it turned on. */
export function switchOn(edit: (fn: (x: Theme) => void) => void, t: Theme, item: Item): string[] {
  const on = missingParts(t, item);
  for (const k of on) if (k === "island") showIsland(edit, true); else show(edit, k, true);
  return on;
}
/** Parts this item is for that the theme goes without: Install still keeps the look, and it shows once the part is on. */
export const missingParts = (t: Theme, item: Item) => (["taskbar", "island", "start", "launcher"] as const).filter((k) => k in looksOf(item) && isOff(t, k));
