import { APP_VERSION, newer, type Theme } from "./schema/theme";
import { insideParts, PART_NAME } from "./inside";
import type { Os } from "./computer";

/*
 * Before Apply: which parts of a theme reach this computer's screen, which only show in the preview, and what the theme's own
 * compatibility claims get wrong here. Worked out from the file, so the page can't disagree with it (apply-here.tsx ON_SCREEN is the same list).
 */
// the launcher waits for its key and Start for the bar's button, but both are put up; the Windows look is light or dark, accent and lock screen
const REACHES = new Set<string>(["wallpaper", "dock", "clock", "island", "widget", "taskbar", "launcher", "start", "system"]);
const WINDOWS_ONLY = new Set<string>(["start", "tray", "notifications", "system"]);
const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0]);

export function reach(t: Theme, os: Os, runtime = APP_VERSION) {
  const parts = insideParts(t), here = os === "mac" ? "Mac" : "PC";
  const out = (p: string) => !REACHES.has(p) || (os === "mac" && WINDOWS_ONLY.has(p));
  const previewOnly = parts.filter(out).map((p) => PART_NAME[p]), onScreen = parts.filter((p) => !out(p)).map((p) => PART_NAME[p]);
  const notes: string[] = [], c = t.compatibility, windowsParts = parts.filter((p) => WINDOWS_ONLY.has(p)).map((p) => PART_NAME[p]);
  if (!c.platforms.includes(os === "mac" ? "macos" : "windows")) notes.push(`Its maker made it for ${os === "mac" ? "Windows" : "Mac"}, so it may not look right on this ${here}.`);
  if (os === "mac" && c.platforms.includes("macos") && windowsParts.length) notes.push(`It says it works on a Mac, but its ${list(windowsParts)} only show on Windows.`);
  if (newer(c.minimumRuntimeVersion, runtime)) notes.push(`Its maker asks for QloudUI ${c.minimumRuntimeVersion} or newer. This is ${runtime}, so some parts may not work. Update QloudUI.`);
  return {
    previewOnly, onScreen, notes,
    say: [onScreen.length ? `Reaches your ${here}: ${list(onScreen)}.` : "", previewOnly.length ? `Preview only, not put on your ${here}: ${list(previewOnly)}.` : ""].filter(Boolean).join(" "),
  };
}
