import type { Theme } from "./schema/theme";

const DRAWN = ["taskbar", "launcher", "start", "tray", "notifications", "island"];
/** Whether the theme goes without this part, by page id. The sidebar, the Studio's part list and the part's own page all ask here. */
export const isOff = (t: Theme, id: string) =>
  id === "desktop" || id === "shortcuts" ? !t.desktop : id === "windows" ? !t.windows : DRAWN.includes(id) && !t.components.some((c) => c.type === id);
