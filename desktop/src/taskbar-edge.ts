import { partOf } from "./shell-draw";
import type { Theme } from "./schema/theme";

/*
 * Where the taskbar sits, and the parts that follow it: Start always opens from its edge, Quick settings while it sits there,
 * and a top clock moves just below a top taskbar. The Taskbar page, the preview's drag and the Studio all move it through here.
 */
/** Start and Tray open from the taskbar's edge, just clear of it; without a taskbar, from the bottom. */
export function edge(t: Theme) {
  const b = partOf(t, "taskbar"), top = b?.props.position === "top", gap = (b ? b.props.height : 0) + 12;
  return { v: top ? "top" : "bottom", y: top ? gap : -gap } as const;
}
/** Quick settings is "next to the taskbar" while it opens from the taskbar's edge, just clear of it. Anywhere else, you put it there. */
export function onEdge(t: Theme) {
  const r = partOf(t, "tray"), { v, y } = edge(t);
  return !!r && r.frame.anchor.startsWith(`${v}-`) && r.frame.y === y;
}
/** How far down something at the top has to start to clear a top taskbar; 0 without one. Pills float 6 px down, plus a gap. */
export function underBar(t: Theme) {
  const b = partOf(t, "taskbar");
  return b && b.props.position === "top" && !b.props.autoHide ? b.props.height + 16 : 0;
}
export const SIDE_X = { left: 12, center: 0, right: -12 } as const;
/** Start always follows the taskbar; Quick settings only if it was on the taskbar's edge before the change, keeping its side. */
export function sync(t: Theme, trayFollows = true) {
  const { v, y } = edge(t);
  const below = underBar(t);
  for (const p of t.components) {
    // a top taskbar would cover a clock in the top corners: the clock moves just below it, in the file itself, so the file,
    // the picture and dragging in the Studio all agree
    if (p.type === "clock" && p.frame.anchor.startsWith("top") && p.frame.y < below) p.frame = { ...p.frame, y: below };
    if (p.type === "island" && p.frame.anchor.startsWith("top") && p.frame.y < below) p.frame = { ...p.frame, y: below }; // the island too, so it never covers the bar
    if (p.type === "start") p.frame = { ...p.frame, anchor: `${v}-center`, y };
    if (p.type === "notifications") p.frame = { ...p.frame, anchor: `${v}-right`, y }; // opens from the clock's end of the taskbar
    if (p.type === "tray" && trayFollows) {
      const side = p.frame.anchor === "center" ? "right" : (p.frame.anchor.split("-")[1] as keyof typeof SIDE_X);
      p.frame = { ...p.frame, anchor: `${v}-${side}`, y };
    }
  }
}

/** Puts the taskbar on the top or bottom edge, and brings along what follows it. */
export function moveTaskbar(t: Theme, to: "top" | "bottom") {
  const b = partOf(t, "taskbar");
  if (!b) return;
  const keep = onEdge(t);
  b.props.position = to;
  b.frame.anchor = `${to}-center`;
  sync(t, keep);
}

/**
 * The theme as it is drawn and laid out while a taskbar look stands the bar on the left (schema/catalogue.ts, box.place). The look is
 * not in the theme file, so the file keeps its own top or bottom; this copy, never saved, says "left" and moves what opens from the
 * bar to its right side: Start from the top of the bar, Quick settings (while it was on the bar's edge) and notifications from its
 * bottom. Without such a look it hands back the very same theme.
 */
export function beside(t: Theme, place: "left" | undefined): Theme {
  const b = partOf(t, "taskbar");
  if (!place || !b || (b.props.position as string) === place) return t;
  const gap = b.props.height + 12, follows = onEdge(t);
  const to = (c: Theme["components"][number]): Theme["components"][number] =>
    c === b ? { ...b, frame: { ...b.frame, anchor: "center-left" }, props: { ...b.props, position: place as never } }
    : c.type === "start" ? { ...c, frame: { ...c.frame, anchor: "top-left", x: gap, y: 12 } }
    : c.type === "notifications" || (c.type === "tray" && follows) ? { ...c, frame: { ...c.frame, anchor: "bottom-left", x: gap, y: -12 } }
    : c;
  return { ...t, components: t.components.map(to) };
}
