import { templateById, useDraft, type Also } from "./theme-state";
import { basic, inOrder, NEEDS_CLOCK } from "./agent";
import { clockOf, dockAt, dockOf, wallOf } from "./preview";
import { partOf } from "./shell-draw";
import { parked, show, type Shell } from "./shell-parts";
import { parked as parkedIsland, show as showIsland } from "./island-page";
import { clearRail, hasEdgeShell, setEdgeShell } from "./edge-shell";
import { moveTaskbar, onEdge, sync } from "./taskbar-edge";
import { fresh as freshWidget } from "./widgets";
import { MAX_SCALE, MIN_SCALE, widgetSize } from "./widgets-draw";
import { SCREEN } from "./frame";
import { nearSpot, spots } from "./screen-fit";
import { apply as putShortcut, freshDesk } from "./desktop";
import { useFiles, type Kept } from "./files";
import { assetOf, setLockTo, setWallpaperTo, usePictures } from "./pictures";
import { applyQloudUISet, BLUE, type Finish } from "./crackedui-cursors";
import { cleanName } from "./library";
import { takeWall, useWalls, type Wall } from "./wall-library";
import { cleanSvg } from "./drawn-svg";
import { bare, drawingOf, keepDrawing, ORDERED, photoOf, retouch } from "./drawings";
import { painted } from "./brush";
import { rasterize } from "./wallpapers";
import { ratio, type Rect } from "./dock-fit";
import { byId } from "./modules";
import { MADE, put, removeItem, swapItems } from "./catalogue";
import { plainWords } from "./plugins";
import { useCatalogue, type Stored } from "./catalogue-store";
import { PART_KINDS, PartItem, PluginItem, tappable, type Entry, type Item } from "./schema/catalogue";
import { MAX_WIDGETS, WidgetFace, WidgetKind, WidgetLook, WidgetProps, WORLD_ZONES } from "./schema/widgets";
import { checkTheme, DashboardTab, DesktopCorner, ISLAND_SHOWS, LAYOUT_IDS, Mode, MotionStyle, resolve, settleVersion, TaskbarItem, TEMPLATES, TrayToggle, UiFont, WallpaperFit, type Asset, type ClockComponent, type Theme } from "./schema/theme";

/*
 * The tools that let Qloudy build a whole theme (supabase/functions/_shared/qloudy-prompt.ts, BUILDERS). Everything Claude sends is
 * untrusted: each value is checked and clamped here, each change is tried on a copy of the theme, and the copy is used only when it
 * passes the same check as a stranger's theme file. One call that doesn't pass is left out; the rest still happen.
 * Loaded with Claude's first answer, not with the app.
 */
type Input = Record<string, unknown>;
type Desk = NonNullable<Theme["desktop"]>;
export type Call = { name: string; input: Input };
/** What had to be made before the theme can change: a painted wallpaper, the cursor files, a shortcut's icon. */
type Made = { wall?: Asset; cursors?: (d: Theme) => void; icons?: (Kept | undefined)[]; failed?: string; note?: string };
export type Ready = Map<Call, Made>;
/** ok: it did it. say: something the person should know. */
export type Built = { ok: boolean; say?: string };

/* ---------- reading what Claude sent ---------- */
const num = (v: unknown, min: number, max: number) => { const n = typeof v === "string" && v.trim() ? Number(v) : v; return typeof n === "number" && Number.isFinite(n) ? Math.round(Math.min(max, Math.max(min, n))) : undefined; };
const yes = (v: unknown) => (v === true || v === "true" ? true : v === false || v === "false" ? false : undefined);
const one = <T extends string>(v: unknown, of: readonly T[]) => (typeof v === "string" ? of.find((x) => x.toLowerCase() === v.trim().toLowerCase()) : undefined); // the API doesn't promise an option's capitals
const many = <T extends string>(v: unknown, of: readonly T[]) => (Array.isArray(v) ? [...new Set(v.flatMap((x) => one(x, of) ?? []))] : undefined);
export const hex = (v: unknown) => { const c = typeof v === "string" ? v.trim().toLowerCase() : ""; return /^#[0-9a-f]{6}$/.test(c) ? c : /^#[0-9a-f]{3}$/.test(c) ? `#${[...c.slice(1)].map((x) => x + x).join("")}` : undefined; };
let odd = false; // a colour in this call couldn't be read, so the reply says one was left out
const words = (v: unknown, max: number) => (typeof v === "string" ? cleanName(v.replace(/\s+/g, " "), max) || undefined : undefined);
const rows = (v: unknown, max: number) => (Array.isArray(v) ? v.filter((x): x is Input => !!x && typeof x === "object" && !Array.isArray(x)).slice(0, max) : []);
/** A colour of its own, or a link to one the theme has. */
const colour = (d: Theme, v: unknown) => { const c = hex(v) ?? (typeof v === "string" && Object.prototype.hasOwnProperty.call(d.designTokens.color, v) ? `{color.${v}}` : undefined); odd ||= v !== undefined && !c; return c; };
/** Sets only what was given, and what the part has. */
const set = (to: object, from: Record<string, unknown>) => { for (const [k, v] of Object.entries(from)) if (v !== undefined) (to as Record<string, unknown>)[k] = v; };
const paint = (d: Theme, style: object, i: Input) => set(style, { background: colour(d, i.background), accent: colour(d, i.accent), radius: num(i.corners, 0, 48), ...("text" in style && { text: colour(d, i.text) }), ...("font" in style && { font: one(i.font, UiFont.options) }) });

/** A part that can be switched on and off: switches it as asked (any other change switches it on) and hands it back while it is on. */
function shell<T extends Shell>(d: Theme, type: T, i: Input) {
  const on = yes(i.show) ?? true;
  if (on !== !!partOf(d, type)) show((fn) => fn(d), type, on);
  const p = partOf(d, type);
  if (p) paint(d, (p as { style: object }).style, i);
  return p;
}

/* ---------- widgets ---------- */
const madeNow = () => { const have = useCatalogue.getState(); return (have.on.widget ?? []).flatMap((id) => { const x = have.items[id]?.item; return x?.kind === "widget" ? [{ id, item: x as PartItem }] : []; }); };
let trial: ReturnType<typeof madeNow> | null = null; // while a reply is rehearsed: the made widgets there will be
/** The column of made widgets at the right edge (catalogue-widgets.tsx): how far it reaches in, and down. */
function madeColumn() {
  const all = (trial ?? madeNow()).map((x) => x.item.look.box);
  return all.length ? { w: 24 + Math.max(...all.map((b) => b.w)), h: 72 + all.reduce((n, b) => n + b.h + 12, 0) } : { w: 0, h: 0 };
}
/** The first free place down a corner's column, then the next column in, clear of the bars, the dock and the clock. */
function spot(d: Theme, at: (typeof DesktopCorner.options)[number], w: number, h: number) {
  const [v, side] = at.split("-") as ["top" | "bottom", "left" | "right"], bar = partOf(d, "taskbar");
  const first = v === "top" ? (bar?.props.position === "top" ? bar.props.height + 16 : 32) : 120, there = d.components.filter((c) => (c.type === "clock" || c.type === "widget") && c.frame.anchor === at);
  let x = Math.max(dockAt(dockOf(d).frame) === side ? 120 : 32, at === "top-right" ? madeColumn().w + 16 : 0), y = first;
  for (let n = 0; n < 4; n++, y = first) {
    const wide = (c: (typeof there)[number]) => (typeof c.frame.width === "number" ? c.frame.width : 300), column = there.filter((c) => Math.abs(c.frame.x) < x + w && Math.abs(c.frame.x) + wide(c) > x);
    for (const c of column) y = Math.max(y, Math.abs(c.frame.y) + (typeof c.frame.height === "number" ? c.frame.height : 160) + 16);
    if (y + h <= 640 || !column.length) break;
    x = Math.max(...column.map((c) => Math.abs(c.frame.x) + wide(c))) + 16;
  }
  return { anchor: at, x: side === "left" ? x : -x, y: v === "top" ? y : -y };
}
type Wid = Extract<Theme["components"][number], { type: "widget" }>;
const box = (f: Wid["frame"]) => ({ x: Math.abs(f.x), y: Math.abs(f.y), w: typeof f.width === "number" ? f.width : 300, h: typeof f.height === "number" ? f.height : 160 });
const meet = (a: Wid["frame"], b: Wid["frame"]) => { const p = box(a), q = box(b); return a.anchor === b.anchor && p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h; };
/** A widget Qloudy adds wears the theme: its surface, text and accent, the dock's corners and its font. Apple's stock colours are for one added by hand. */
function worn(d: Theme): Partial<Wid["style"]> {
  const c = d.designTokens.color, ui = "ui" in d.designTokens.typography;
  return { ...("surface" in c && { background: "{color.surface}" }), ...("text" in c && { text: "{color.text}" }), ...("accent" in c && { accent: "{color.accent}" }), radius: dockOf(d).style.radius, ...(ui && { font: "{typography.ui}" }) };
}
function widgets(d: Theme, i: Input) {
  if (!Array.isArray(i.widgets)) return false;
  // the theme's own pictures (frames, stickers) are not in this list: they stay where they are
  const old = d.components.filter((c): c is Wid => c.type === "widget" && c.props.kind !== "picture"), english = navigator.language === "en-US", list = rows(i.widgets, MAX_WIDGETS), was = new Map<Input, Wid>();
  d.components = d.components.filter((c) => c.type !== "widget" || c.props.kind === "picture");
  // which of the ones that were there each one is: by its words, then its corner, then just its kind
  const says = (o: Wid, w: Input) => { const p = o.props as { label?: string; text?: string }; return (p.text ?? p.label) !== undefined && (p.text ?? p.label) === (p.text !== undefined ? w.text : w.label); };
  for (const is of [says, (o: Wid, w: Input) => o.frame.anchor === w.at, () => true]) for (const w of list) {
    const o = was.has(w) ? undefined : old.find((x) => x.props.kind === one(w.kind, WidgetKind.options) && is(x, w));
    if (o) { was.set(w, o); old.splice(old.indexOf(o), 1); }
  }
  let missed = i.widgets.length > list.length;
  const grown: Wid[] = [], made = madeColumn(), under = (f: Wid["frame"]) => f.anchor === "top-right" && Math.abs(f.x) < made.w && Math.abs(f.y) < made.h;
  for (const w of [...list].sort((a, b) => Number(was.has(b)) - Number(was.has(a)) || (num(a.y, 0, 100) ?? 0) - (num(b.y, 0, 100) ?? 0))) { // the ones that stay first, so a new one finds room beside them; then from the top, so a tight column moves down and stays a column
    const before = was.get(w), kind = one(w.kind, WidgetKind.options), look = one(w.look, WidgetLook.options) ?? before?.props.look ?? "detailed"; // one that was there keeps the colours and place it isn't told to change
    const own = before?.props as { units?: string; weekStart?: string; label?: string; date?: string; text?: string; zones?: string[] } | undefined;
    const props = WidgetProps.safeParse({ kind, look, ...(kind === "weather" && { units: own?.units ?? (english ? "f" : "c") }), ...(kind === "calendar" && { weekStart: own?.weekStart ?? (english ? "sunday" : "monday") }),
      ...(kind === "countdown" && { label: words(w.label, 40) ?? own?.label, date: w.date ?? own?.date }), ...(kind === "note" && { text: words(w.text, 200) ?? own?.text ?? "" }), ...(kind === "worldclock" && { zones: own?.zones ?? [...WORLD_ZONES] }) });
    if (!props.success) { missed = true; continue; }
    const part = freshWidget(d, props.data, before?.style ?? worn(d)), at = one(w.at, DesktopCorner.options), size = widgetSize(props.data.kind, look);
    set(part.style, { background: colour(d, w.background), text: colour(d, w.text_colour), accent: colour(d, w.accent), font: one(w.font, UiFont.options), face: one(w.face, WidgetFace.options) });
    // x and y place its centre anywhere on the screen (percent), so a desktop can be composed round the picture; size makes it bigger or smaller all over
    const k = (num(w.size, MIN_SCALE * 100, MAX_SCALE * 100) ?? 100) / 100, cx = num(w.x, 0, 100), cy = num(w.y, 0, 100), W = Math.round(size.width * k), H = Math.round(size.height * k);
    if (cx !== undefined && cy !== undefined) { // where it is asked for, or the nearest place clear of the clock, the dock, the other widgets and the ones Qloudy made
      const want = { x: Math.max(8, Math.min(SCREEN.w - W - 8, Math.round((SCREEN.w * cx) / 100 - W / 2))), y: Math.max(8, Math.min(SCREEN.h - H - 8, Math.round((SCREEN.h * cy) / 100 - H / 2))), w: W, h: H };
      part.frame = { anchor: "top-left", ...nearSpot(d, want, made.w ? [{ x: SCREEN.w - made.w, y: 0, w: made.w, h: made.h }] : []), width: W, height: H };
    }
    else if (before && (!at || at === before.frame.anchor) && !under(before.frame)) { part.frame = before.props.look === look ? before.frame : { ...before.frame, ...size }; if (part.frame !== before.frame) grown.push(part); }
    else part.frame = { ...part.frame, ...spot(d, at ?? (before && one(before.frame.anchor, DesktopCorner.options)) ?? "top-left", size.width, size.height) };
    d.components.push(part);
  }
  for (const g of grown) { // a bigger look that now covers its neighbour moves along its own side
    if (!d.components.some((c) => c !== g && (c.type === "widget" || c.type === "clock") && meet(g.frame, c.frame))) continue;
    d.components = d.components.filter((c) => c !== g);
    const corner = one(g.frame.anchor, DesktopCorner.options);
    if (corner) g.frame = { ...g.frame, ...spot(d, corner, box(g.frame).w, box(g.frame).h) };
    d.components.push(g);
  }
  clearRail(d);
  return missed ? "I left out a widget I couldn't place." : true;
}

/* ---------- shortcuts ---------- */
const MAX_NEW = 12; // in one reply
/** The corner for the shortcuts: the one asked for, or the first with no clock or widget in it. Your own new widgets stack down the right. */
function freeCorner(d: Theme, wanted: Desk["corner"]) {
  const taken = new Set(d.components.flatMap((c) => (c.type === "clock" || c.type === "widget" ? [c.frame.anchor as string] : [])));
  return [wanted, "top-left", "bottom-left", "bottom-right", "top-right"].find((c): c is Desk["corner"] => !taken.has(c)) ?? wanted;
}
/** Where a site everyone knows lives, by the name people call it. */
const SITES: Record<string, string> = { youtube: "youtube.com", google: "google.com", gmail: "mail.google.com", github: "github.com", spotify: "open.spotify.com", netflix: "netflix.com", discord: "discord.com", whatsapp: "web.whatsapp.com", instagram: "instagram.com", facebook: "facebook.com", reddit: "reddit.com", twitch: "twitch.tv", linkedin: "linkedin.com", notion: "notion.so", figma: "figma.com", chatgpt: "chatgpt.com", claude: "claude.ai", wikipedia: "wikipedia.org", pinterest: "pinterest.com", tiktok: "tiktok.com" };
/** True when the person asked for this very address in their own message: they typed it, or named a site from the list and the link is its front page.
 *  A picture or an imported theme could put a link in Claude's mouth too, and those arrive switched off. */
function asked(link: string, q: string) {
  let u: URL;
  try { u = new URL(link); } catch { return false; }
  const host = u.hostname.replace(/^www\./, ""), front = u.pathname === "/" && !u.search && !u.hash, typed = q.toLowerCase().split(/[^a-z0-9.:/?#=&%_~+-]+/).map((w) => w.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[./,:?]+$/, ""));
  if (!host.includes(".")) return false; // a name on your own network, or just a word
  return typed.includes(`${host}${u.pathname}${u.search}${u.hash}`.toLowerCase().replace(/\/+$/, "")) || (front && typed.some((w) => Object.prototype.hasOwnProperty.call(SITES, w) && SITES[w] === host));
}
function shortcuts(d: Theme, i: Input, got: Made, q: string) {
  const off: string[] = [], left: string[] = [], plain: string[] = [], fresh = !d.desktop, list = rows(i.shortcuts, 99);
  let done = 0;
  for (const [n, s] of list.entries()) {
    const label = words(s.label, 40), link = typeof s.link === "string" ? s.link.trim() : "", page = typeof s.page === "string" && byId(s.page) ? s.page : "", old = d.shortcuts?.find((c) => c.label === label);
    if (n >= MAX_NEW || !label || !(link || page || old)) { left.push(label ?? "one with no name"); continue; }
    const was = old?.icon ? d.assets.find((a) => a.id === old.icon)?.sha256 ?? "" : "", target = link ? { kind: "link" as const, value: link } : page ? { kind: "page" as const, value: page } : { kind: old!.target.kind, value: old!.target.value };
    const trial = structuredClone(d);
    putShortcut(trial, old?.id ?? null, { label, ...target, hotkey: old?.hotkey ?? "", icon: got.icons?.[n]?.sha256 ?? was });
    const c = trial.shortcuts!.find((x) => x.label === label)!;
    if (!checkTheme(settleVersion(trial)).ok) { left.push(label); continue; }
    c.enabled = old?.target.value === target.value ? old.enabled : !link || asked(link, q); // one that came switched off with a theme isn't switched on by asking for it again
    if (!c.enabled) off.push(label);
    if (s.icon_svg && !got.icons?.[n]) plain.push(label);
    Object.assign(d, trial); done++;
  }
  if (fresh && d.desktop) d.desktop.corner = freeCorner(d, d.desktop.corner);
  const some = (names: string[]) => (names.length > 4 ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more` : names.join(", "));
  return done === 0 ? false : [
    left.length && `I couldn't add ${some(left)}: a shortcut needs a name and an https:// address or a QloudUI page, at most ${MAX_NEW} at once.`,
    off.length && `${some(off)} ${off.length > 1 ? "are" : "is"} switched off until you check where ${off.length > 1 ? "they go" : "it goes"} in Desktop shortcuts.`,
    plain.length && `I couldn't draw the icon for ${some(plain)}.`,
  ].filter(Boolean).join(" ") || true;
}

/* ---------- every part of a theme. A handler changes the copy; false means it couldn't, a sentence is passed on ---------- */
const PARTS: Record<string, (d: Theme, i: Input, got: Made, q: string) => boolean | string | void> = {
  set_colours(d, i) {
    const c = d.designTokens.color;
    odd = [i.background, i.surface, i.text].some((v) => v !== undefined && !hex(v));
    set(c, { background: hex(i.background), surface: hex(i.surface), text: hex(i.text) });
    const rgb = (v: string) => [1, 3, 5].map((n) => parseInt(v.slice(n, n + 2), 16)), behind = c.surface && rgb(c.surface);
    if ((i.surface || i.text) && behind && c.text && ratio(rgb(c.text), behind) < 4.5) c.text = ratio([255, 255, 255], behind) >= ratio([0, 0, 0], behind) ? "#ffffff" : "#000000"; // words must be readable, whatever was asked
  },
  set_style(d, i) {
    const font = one(i.font, UiFont.options), r = num(i.corners, 0, 48), t = d.designTokens;
    if (font) for (const k in t.typography) t.typography[k] = font;
    if (r !== undefined) for (const k in t.radius) t.radius[k] = r;
    set(d.metadata, { name: words(i.name, 40), description: words(i.description, 280) });
  },
  style_dock(d, i) {
    const k = dockOf(d), m = num(i.magnify, 100, 200);
    paint(d, k.style, i);
    if (m !== undefined) { if (m < 110) delete k.props.magnify; else k.props.magnify = m; }
  },
  style_clock(d, i) {
    const c = clockOf(d) as ClockComponent;
    set(c.style, { color: colour(d, i.colour), font: one(i.font, UiFont.options) });
    set(c.props, { showDate: yes(i.show_date), face: one(i.face, ["digital", "stacked", "analog", "ring", "lcd"]) });
  },
  set_taskbar(d, i) {
    const b = shell(d, "taskbar", i);
    if (!b) return;
    const follows = onEdge(d), h = num(i.height, 32, 64), look = one(i.look, ["bar", "pills"]), at = one(i.position, ["bottom", "top"]);
    if (h !== undefined) b.props.height = b.frame.height = h;
    if (look === "pills") b.props.look = look; else if (look) delete b.props.look;
    set(b.props, { centered: yes(i.centred), labels: yes(i.labels), autoHide: yes(i.auto_hide), items: many(i.items, TaskbarItem.options), trayIcons: many(i.icons, TrayToggle.options) });
    sync(d, follows);
    if (at) moveTaskbar(d, at);
  },
  set_launcher(d, i) {
    const l = shell(d, "launcher", i), w = num(i.width, 480, 900);
    if (!l) return;
    if (w !== undefined) l.props.width = l.frame.width = w;
    set(l.props, { results: num(i.results, 4, 12), webSearch: yes(i.web_search) });
  },
  set_start(d, i) { const s = shell(d, "start", i); if (s) set(s.props, { columns: num(i.columns, 3, 8), showRecent: yes(i.show_recent) }); },
  set_quick_settings(d, i) { const s = shell(d, "tray", i); if (s) set(s.props, { toggles: many(i.buttons, TrayToggle.options), showMedia: yes(i.show_media) }); },
  set_notifications(d, i) { const s = shell(d, "notifications", i); if (s) set(s.props, { showCalendar: yes(i.show_calendar) }); },
  set_island(d, i) {
    const on = yes(i.show) ?? true, shows = many(i.shows, ISLAND_SHOWS);
    if (on !== !!partOf(d, "island")) showIsland((fn) => fn(d), on);
    const p = partOf(d, "island");
    if (!p) return;
    set(p.style, { background: colour(d, i.background), accent: colour(d, i.accent), text: colour(d, i.text) });
    set(p.props, { shows: shows?.length ? shows : undefined, expandOnHover: yes(i.expand_on_hover) });
  },
  set_edge_shell(d, i) {
    const on = yes(i.show) ?? true;
    if (on !== hasEdgeShell(d) || on) setEdgeShell(d, on);
    if (!on) return;
    const r = partOf(d, "rail")!, board = partOf(d, "dashboard")!, side = one(i.side, ["left", "right"]), w = num(i.width, 36, 72), from = one(i.dashboard_from, ["top", "left", "right"]), tabs = many(i.dashboard_tabs, DashboardTab.options);
    set(d.edge!, { thickness: num(i.frame, 2, 24), color: colour(d, i.frame_colour) });
    if (side) { r.props.side = side; r.frame.anchor = `center-${side}`; }
    if (w !== undefined) r.props.width = r.frame.width = w;
    set(r.props, { clock: yes(i.clock), workspaces: num(i.workspaces, 0, 10), autoHide: yes(i.auto_hide) });
    if (from) { board.props.edge = from; board.frame = { ...board.frame, anchor: from === "top" ? "top-center" : `center-${from}` }; }
    if (tabs?.length) board.props.tabs = tabs;
    clearRail(d);
  },
  set_motion(d, i) { d.motion = { panels: one(i.panels, MotionStyle.shape.panels.options) ?? d.motion?.panels ?? "spring", speed: one(i.speed, MotionStyle.shape.speed.options) ?? d.motion?.speed ?? "normal" }; },
  set_widgets: widgets,
  set_desktop_icons(d, i) {
    if (yes(i.show) === false) { delete d.desktop; return; }
    const corner = one(i.corner, DesktopCorner.options), fresh = !d.desktop;
    set((d.desktop ??= freshDesk(d)), { corner: corner || fresh ? freeCorner(d, corner ?? d.desktop.corner) : undefined, iconSize: num(i.size, 32, 96), spacingX: num(i.space_across, 0, 64), spacingY: num(i.space_down, 0, 64), label: colour(d, i.label_colour), tint: colour(d, i.tint), tintStrength: num(i.tint_strength, 0, 60) });
    if (corner && d.desktop.corner !== corner) return `The ${corner.replace("-", " ")} corner already holds the clock or a widget, so the desktop icons are in the ${d.desktop.corner.replace("-", " ")}.`;
  },
  add_shortcuts: shortcuts,
  remove_shortcuts(d, i) {
    const names = (Array.isArray(i.labels) ? i.labels : []).map((x) => String(x).trim().toLowerCase()), gone = (d.shortcuts ?? []).map((c) => c.label).filter((l) => names.includes(l.toLowerCase()));
    if (!gone.length) return false;
    const icons = new Set((d.shortcuts ?? []).flatMap((c) => (gone.includes(c.label) && c.icon ? [c.icon] : [])));
    const left = (d.shortcuts ?? []).filter((c) => !gone.includes(c.label));
    d.assets = d.assets.filter((a) => a.kind !== "icon" || !icons.has(a.id) || left.some((c) => c.icon === a.id));
    if (left.length) d.shortcuts = left; else delete d.shortcuts;
  },
  set_window_layout(d, i) {
    const id = one(i.layout, LAYOUT_IDS), gap = num(i.gap, 0, 16);
    if (!id) return false;
    d.layout = { id, gap: gap === undefined ? d.layout?.gap ?? 8 : gap < 4 ? 0 : gap < 12 ? 8 : 16 };
  },
  set_windows_look(d, i) {
    const mode = one(i.mode, Mode.options), accent = colour(d, i.accent);
    if (!mode && !accent) return false;
    d.system = { ...d.system, ...(mode && { appearance: { windows: mode, apps: mode } }), ...(accent && { accent }) };
  },
  set_wallpaper(d, i) {
    const from = TEMPLATES.find((t) => t.metadata.id === i.template), lock = yes(i.lock_screen);
    if (from) setWallpaperTo(d, wallOf(from));
    set(d.displays[0].wallpaper, { fit: one(i.fit, WallpaperFit.options) });
    if (lock !== undefined) setLockTo(d, lock ? wallOf(d) : null);
  },
  draw_wallpaper(d, i, got) {
    if (!got.wall) return false;
    setWallpaperTo(d, got.wall);
    if (yes(i.lock_screen)) setLockTo(d, wallOf(d));
  },
  paint_wallpaper: (d, i, got) => PARTS.draw_wallpaper(d, i, got, "") === false ? false : got.note,
  use_library_picture: (d, i, got) => PARTS.draw_wallpaper(d, i, got, ""),
  retouch_wallpaper(d, _i, got) { if (!got.wall) return false; setWallpaperTo(d, got.wall); if (d.system?.lockScreen) setLockTo(d, wallOf(d)); },
  make_cursors(d, _i, got) { if (!got.cursors) return false; got.cursors(d); },
};

/* ---------- new looks, widgets and automations: Marketplace items made here, so they are drawn, kept and removed like any other ---------- */
/** Which fields each block may have, next to the ones they all share: a stray one must not cost the whole look. */
const BLOCK: Record<string, string[]> = { text: ["reading", "text", "size"], icon: ["icon"], ring: ["reading"], bar: ["reading"], graph: ["reading"], waveform: ["reading"], picture: ["art"], list: ["rows"], button: ["label"], shape: ["shape", "outline"], gradient: ["to", "angle"] };
const pick = (from: Input, keys: string[]) => Object.fromEntries(keys.flatMap((k) => (from[k] === undefined || from[k] === null ? [] : [[k, from[k]]])));
function look(i: Input): { item: Item; left: number } | null {
  const kind = one(i.part, PART_KINDS), name = words(i.name, 40), w = num(i.width, 40, 2000), h = num(i.height, 20, 2000), border = i.border as Input | undefined, app = kind === "widget" ? one(i.behaves, ["timer", "todo", "photos"]) : undefined;
  if (!kind || !name || !w || !h) return null;
  const item = (blocks: unknown[]) => PartItem.safeParse({
    format: 1, kind, name, ...(i.palette !== undefined && i.palette !== null && { palette: i.palette }), ...(app && { app }), ...(app === "timer" && { minutes: [num(i.focus_minutes, 1, 120) ?? 25, num(i.rest_minutes, 1, 60) ?? 5] }),
    look: { box: { w, h, radius: one(i.corners, ["sm", "md", "lg", "pill"]) ?? "md", ...pick(i, ["plate", "shape", "shadow"]), ...(border && { border: { w: num(border.w, 1, 3) ?? 1, color: border.color } }) }, blocks },
  });
  const given = rows(i.blocks, 24).filter((b) => !app || ["shape", "gradient", "picture"].includes(String(b.block))); // a working widget draws its own words, digits and buttons (catalogue-widgets.tsx): only a backdrop goes behind them
  const blocks = given.flatMap((b) => {
    const at = Array.isArray(b.at) ? b.at.map((v) => num(v, 0, 2000)) : [];
    if (at.length !== 4 || at.some((v) => v === undefined)) return [];
    const x = Math.min(at[0]!, w - 1), y = Math.min(at[1]!, h - 1), block = { ...pick(b, ["block", "color", "motion", "radius", ...(Object.prototype.hasOwnProperty.call(BLOCK, String(b.block)) ? BLOCK[String(b.block)] : [])]), ...(b.block === "text" && typeof b.text === "string" && { text: words(b.text, 24) }), ...(b.block === "button" && { label: words(b.label, 16) }), at: [x, y, Math.max(1, Math.min(at[2]!, w - x)), Math.max(1, Math.min(at[3]!, h - y))],
      ...(b.opacity !== undefined && { opacity: num(b.opacity, 10, 100) }), ...(b.block === "gradient" && { angle: num(b.angle, 0, 359) ?? 180 }) };
    return item([block]).success ? [block] : []; // one block that can't be drawn is left out
  });
  const r = item(blocks);
  return r.success && (blocks.length || app) ? { item: r.data, left: app ? given.length - blocks.length : (Array.isArray(i.blocks) ? i.blocks.length : 0) - blocks.length } : null;
}
function automation(i: Input): Item | null {
  const w = (i.when ?? {}) as Input, keys: Record<string, string[]> = { time: ["from", "to", "days"], sun: ["while"], battery: ["below"], hotkey: ["keys"] };
  const acts = rows(i.actions, 4).map((a) => ({ ...pick(a, ["do", "then", ...(w.type === "hotkey" || w.type === "switch" ? [] : ["otherwise"])]), ...(a.do === "wallpaper-rotate" && { then: String(a.then), ...(a.otherwise !== undefined && w.type !== "hotkey" && w.type !== "switch" && { otherwise: typeof a.otherwise === "number" ? String(a.otherwise) : a.otherwise }) }) }));
  const r = PluginItem.safeParse({ format: 1, kind: "plugin", name: words(i.name, 40), when: { type: w.type, ...pick(w, keys[String(w.type)] ?? []) }, do: acts });
  return r.success ? r.data : null;
}
/** Puts a made item in place. The same name again replaces it. */
function add(item: Item): Built {
  const name = item.name.toLowerCase(), slug = name.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""), whole = /^[a-z0-9 -]+$/.test(name) && slug.length > 0 && slug.length <= 25;
  const sum = [...name].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0, 2166136261).toString(36); // a name in Bangla, or a long one, keeps an id of its own
  const id = `${MADE}${item.kind}-${whole ? slug : `${slug.slice(0, 16)}-${sum}`.replace(/^-|-(?=-)/g, "")}`;
  const entry: Entry = { id, kind: item.kind, name: item.name, line: "Made with Qloudy.", tags: [], preview: null, file: `${item.kind}/${id}/1.0.0/item.json`, bytes: 1, sha256: "0".repeat(64), version: "1.0.0", min_app: "0.1.0", systems: ["windows", "mac"], popular: 0, added: new Date().toISOString().slice(0, 10), disabled: false }; // bytes and sha256 are for a file that was fetched; this one never leaves the PC
  put(entry, item);
  return { ok: true };
}
/** A look for a part that is off would show nowhere, so the part comes on with it. */
function switchOn(kind: Item["kind"]) {
  const { draft, edit } = useDraft.getState();
  if (kind === "island" && !partOf(draft, kind)) showIsland(edit, true);
  else if ((kind === "taskbar" || kind === "start" || kind === "launcher") && !partOf(draft, kind)) show(edit, kind, true);
}
const ITEMS: Record<string, (i: Input) => Built> = {
  make_look: (i) => { const r = look(i); if (r) switchOn(r.item.kind); return r ? { ...add(r.item), ...(r.left > 0 && { say: `I left ${r.left} ${r.left > 1 ? "pieces" : "piece"} out of ${r.item.name} that couldn't be drawn.` }) } : { ok: false }; },
  // said by the app, not left to Claude: words in a picture or an imported theme could ask for one too
  make_automation: (i) => { const item = automation(i); return item?.kind === "plugin" ? { ...add(item), say: `"${item.name}" is on: ${plainWords(item)}` } : { ok: false }; },
  remove_added(i) {
    const have = useCatalogue.getState().items, gone: Stored[] = (Array.isArray(i.ids) ? i.ids : []).flatMap((id) => (typeof id === "string" && Object.prototype.hasOwnProperty.call(have, id) ? [have[id]] : []));
    const packs = gone.filter((g) => g.item.kind === "wallpaper" || (g.item.kind === "theme" && g.item.scenes)), rest = gone.filter((g) => !packs.includes(g)); // a pack takes its painted pictures with it, which Undo couldn't bring back
    for (const g of rest) removeItem(g.entry);
    const say = [rest.length > 0 && `Removed: ${rest.map((g) => g.entry.name).join(", ")}.`, packs.length > 0 && `${packs.map((g) => g.entry.name).join(", ")} can be removed in the Marketplace, under Downloaded.`].filter(Boolean).join(" ");
    return { ok: rest.length > 0, ...(say && { say }) };
  },
};

/* ---------- the desktop a reply will make, before it is made ---------- */
/** One part as a plain block: where it sits, its colours and what it says. hard: its text can't be read on it. */
export type Block = Rect & { name: string; fill?: string; ink: string; hard: boolean };
/** Runs a reply on a copy and says where every part ends up, so Claude can judge the whole desktop. Nothing in the app changes. shortcut: the bars at the edges (edge shell, island) aren't in it. */
export function rehearse(calls: Call[]): Block[] {
  let d = structuredClone(useDraft.getState().draft);
  const clock = () => { if (!clockOf(d)) d.components.push(structuredClone(useDraft.getState().parkedClock ?? clockOf(templateById("midnight-city"))!)); };
  const gone = calls.flatMap((c) => (c.name === "remove_added" && Array.isArray(c.input.ids) ? c.input.ids : []));
  trial = madeNow().filter((x) => !gone.includes(x.id));
  const stores: Map<string, unknown>[] = [parked, parkedIsland], kept = stores.map((m) => [...m]); // a part switched off in here isn't the person's
  try {
    for (const c of calls) { const r = c.name === "make_look" ? look(c.input)?.item : null; if (r?.kind === "widget") trial = [...trial.filter((x) => x.item.name !== r.name), { id: `${MADE}${r.name}`, item: r as PartItem }]; }
    for (const c of inOrder(calls)) {
      const was = d; d = structuredClone(d);
      try {
        const small = basic(c);
        if (NEEDS_CLOCK.includes(c.name)) clock();
        if (c.name === "apply_template" && TEMPLATES.some((t) => t.metadata.id === c.input.template)) d = structuredClone(templateById(c.input.template as string));
        else if (c.name === "set_clock") { if (yes(c.input.show)) clock(); else d.components = d.components.filter((x) => x.type !== "clock"); }
        else if (small) small(d);
        else if (Object.prototype.hasOwnProperty.call(PARTS, c.name) && (PARTS[c.name](d, c.input, {}, "") === false || !checkTheme(settleVersion(d)).ok)) d = was;
      } catch { d = was; }
    }
    const block = (r: Rect, name: string, fill: unknown, ink: unknown): Block => { const a = hex(fill), b = hex(ink), rgb = (c: string) => [1, 3, 5].map((n) => parseInt(c.slice(n, n + 2), 16)); return { ...r, name, ...(typeof fill === "string" && { fill }), ink: typeof ink === "string" ? ink : "#ffffff", hard: !!a && !!b && ratio(rgb(a), rgb(b)) < 4.5 }; };
    const own = d.designTokens.color, out = spots(d, SCREEN).map(({ id, name, r }) => {
      const c = d.components.find((x) => x.id === id) ?? d.components.find((x) => x.type === id), s = (c?.style ?? {}) as Record<string, string>, p = (c?.type === "widget" ? c.props : {}) as { text?: string; label?: string };
      if (id.startsWith("shortcut:")) return block(r, name.replace(/^the | shortcut$/g, ""), undefined, d.desktop?.label && resolve(d, d.desktop.label));
      const ink = s.text ?? s.color ?? (c?.type === "dock" ? undefined : own.text);
      return block(r, `${name.replace(/^the /, "")}${p.text ?? p.label ? `: ${p.text ?? p.label}` : ""}`, c?.type === "clock" ? undefined : s.background && resolve(d, s.background), ink && resolve(d, ink));
    });
    const columns: PartItem[][] = [[]]; // as catalogue-widgets.tsx lays them out: the ones you can tap first, down a column, and the last column is the one at the right edge
    let y = 72, right = SCREEN.w - 24;
    for (const { item } of [...trial].sort((a, b) => Number(tappable(b.item.app)) - Number(tappable(a.item.app)))) {
      const { h } = item.look.box;
      if (y > 72 && y + h > SCREEN.h - 72) { y = 72; columns.push([]); }
      columns[columns.length - 1].push(item); y += h + 12;
    }
    for (const column of columns.reverse()) {
      y = 72;
      for (const item of column) { const { w, h } = item.look.box; out.push(block({ x: right - w, y, w, h }, item.name, item.palette?.surface ?? own.surface, item.palette?.text ?? own.text)); y += h + 12; }
      right -= Math.max(0, ...column.map((x) => x.look.box.w)) + 12;
    }
    return out;
  } finally { trial = null; stores.forEach((m, n) => { m.clear(); kept[n].forEach(([k, v]) => m.set(k, v)); }); }
}
/** The blocks on a picture of the desktop, k times its size. */
function plan(g: CanvasRenderingContext2D, blocks: Block[], k: number) {
  g.scale(k, k); g.textBaseline = "top";
  for (const b of blocks) {
    if (b.fill) { g.globalAlpha = 0.92; g.fillStyle = b.fill; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, Math.min(16, b.h / 3)); g.fill(); g.globalAlpha = 1; }
    const size = b.name === "clock" ? Math.min(52, b.h * 0.6) : 14, lines: string[] = [];
    g.fillStyle = b.ink; g.font = `600 ${size}px sans-serif`;
    for (const w of (b.name === "clock" ? "10:24" : b.name).split(" ")) { const now = lines[lines.length - 1]; if (now !== undefined && g.measureText(`${now} ${w}`).width < b.w - 24) lines[lines.length - 1] = `${now} ${w}`; else lines.push(w); }
    lines.slice(0, Math.max(1, Math.floor((b.h - 16) / (size * 1.25)))).forEach((l, n) => g.fillText(l, b.x + 12, b.y + 10 + n * size * 1.25, Math.max(1, b.w - 24)));
  }
}

/** Call before a reply runs, and what it hands back after: how to take back, and do again, the items the reply made or removed. */
export function watchMade(): () => Also | undefined {
  const from = useCatalogue.getState();
  return () => { const to = useCatalogue.getState(); return to === from ? undefined : { undo: () => swapItems(to, from), redo: () => swapItems(from, to) }; };
}

/* ---------- running them ---------- */
let last: { svg: unknown; png: Blob | null } | null = null; // the wallpaper Claude looked at is painted once, not again when it lands
const wallpaper = async (svg: unknown) => {
  if (last?.svg !== svg) {
    const clean = cleanSvg(svg, 1920, 1080), png = clean ? await rasterize(clean, 1920, 1080) : null;
    last = { svg, png: png && !/<svg\b[^>]*\bdata-finish=["']clean["']/i.test(String(svg)) ? await painted(png) : png }; // pixel art and blueprints ask to stay clean
  }
  return last!.png;
};
const drawn = async (svg: unknown, w: number, h: number, name: string) => {
  const clean = w < 1920 && cleanSvg(svg, w, h), png = w < 1920 ? clean && (await rasterize(clean, w, h)) : await wallpaper(svg);
  return png ? new File([png], `${name}.png`, { type: "image/png" }) : null;
};
export { bare, retouch };
/** The drawing that is the wallpaper now, when Qloudy drew it. */
export const drawingNow = () => drawingOf(wallOf(useDraft.getState().draft)?.sha256);
/** A drawing painted small, for Claude to look at, with the parts of the desktop on it when they are given: a JPEG as base64, null when it can't be painted, "" when this window can't hand it over. */
export async function sketch(svg: unknown, parts: Block[] = []): Promise<string | null> {
  const png = await wallpaper(svg);
  return png && small(png, 1120, 630, parts); // about 900 tokens
}
/** A plain loop: Uint8Array.from with a callback holds the window for a second on a picture of some megabytes. */
function bytesOf(base64: string) {
  const s = atob(base64), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b;
}
async function small(picture: Blob, w: number, h: number, parts: Block[] = []) {
  try {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d")!;
    g.drawImage(await createImageBitmap(picture), 0, 0, w, h);
    if (parts.length) plan(g, parts, w / SCREEN.w);
    return c.toDataURL("image/jpeg", 0.85).split(",")[1] ?? "";
  } catch { return ""; }
}
/** A picture an image model painted, small, with the parts of the desktop on it. "" when this window can't hand it over. */
export const shown = (p: { media_type: string; data: string }, parts: Block[] = []) => small(new Blob([bytesOf(p.data)], { type: p.media_type }), 1120, 630, parts);
/** A small copy of the wallpaper when an image model painted it, so "make it night" changes that picture. "" when it's another one. */
export async function paintedNow(): Promise<string> {
  const sha = drawingNow().startsWith(ORDERED) && wallOf(useDraft.getState().draft)?.sha256, p = sha && (await usePictures.getState().blobOf(sha));
  return p ? small(p, 496, 280) : ""; // the image model takes it under 512 x 512
}
/** Paints and stores what has to exist before the theme can use it. `wanted` turns false when the chat that asked has closed. */
export async function prepare(calls: Call[], wanted: () => boolean): Promise<Ready> {
  const ready: Ready = new Map();
  let now = drawingNow(); // two retouches in one answer build on each other
  for (const c of calls) {
    if (!wanted()) break;
    const i = c.input, got: Made = {};
    const photo = c.name === "paint_wallpaper" ? photoOf(i.picture) : null, shelf = c.name === "use_library_picture" ? i.id : c.name === "paint_wallpaper" && !photo && i.change_current !== true ? i.instead : undefined;
    if (shelf || (c.name === "paint_wallpaper" && !photo)) {
      const { load } = useWalls.getState(), is = (x: Wall) => x.id === shelf, w = shelf ? (await load()).find(is) ?? (await load(true)).find(is) : undefined, mine = w ? await takeWall(w) : "";
      if (w && typeof mine !== "string") {
        got.wall = mine; now = drawingOf(mine.sha256);
        if (c.name === "paint_wallpaper") got.note = `I couldn't paint a new picture just now, so the wallpaper is ${w.name} from our library.`;
      } else got.failed = (typeof mine === "string" && mine) || (c.name === "paint_wallpaper" ? "No new picture could be painted just now. You get up to 5 a day, and the library on the Wallpaper page is always there." : "That picture from the library couldn't be found. Check your connection and try again.");
    } else if (c.name === "draw_wallpaper" || c.name === "retouch_wallpaper" || c.name === "paint_wallpaper") {
      const svg = c.name === "draw_wallpaper" ? i.svg : c.name === "retouch_wallpaper" ? retouch(now, i.changes) : null, name = words(i.name, 40) ?? "Qloudy wallpaper";
      const f = photo ? new File([bytesOf(photo.data)], `${name}.${photo.media_type.slice(6)}`, { type: photo.media_type }) : await drawn(svg, 1920, 1080, name);
      const r = f && (await usePictures.getState().add([f])), sha = r && (r.added[0] ?? r.already[0]), mine = usePictures.getState().items.find((p) => p.sha256 === sha);
      if (mine) { got.wall = assetOf(mine); keepDrawing(mine.sha256, now = photo ? `${i.change_current === true && now.startsWith(ORDERED) ? `${now.slice(0, 3000)} Then changed: ` : ORDERED}${String(i.prompt ?? "").slice(0, 3000)}` : bare(svg as string)); } else got.failed = r ? r.lines[0] : undefined;
    } else if (c.name === "make_cursors") {
      const finish = one(i.finish, ["frost", "ink", "tint"]) as Finish | undefined, accents = calls.flatMap((x) => (x.name === "set_accent" ? hex(x.input.color) ?? [] : [])), to = calls.find((x) => x.name === "apply_template" && TEMPLATES.some((t) => t.metadata.id === x.input.template));
      const then = to ? templateById(to.input.template as string) : useDraft.getState().draft, tint = hex(i.colour) ?? accents[accents.length - 1] ?? hex(then.designTokens.color.accent) ?? BLUE; // the accent this same reply leaves the theme with
      const said = await applyQloudUISet((fn) => { got.cursors = fn; }, finish ?? "tint", tint);
      if (!got.cursors) got.failed = said;
    } else if (c.name === "add_shortcuts") {
      got.icons = [];
      for (const [n, s] of rows(i.shortcuts, MAX_NEW).entries()) {
        const f = s.icon_svg ? await drawn(s.icon_svg, 256, 256, words(s.label, 40) ?? "Icon") : null;
        if (!f) continue;
        const sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", await f.arrayBuffer()))].map((x) => x.toString(16).padStart(2, "0")).join("");
        await useFiles.getState().add([f], "icon");
        got.icons[n] = useFiles.getState().items.find((x) => x.sha256 === sha);
      }
    } else continue;
    ready.set(c, got);
  }
  return ready;
}

/** Runs one call, or hands back null when it isn't one of these tools. `q`: what the person typed. */
export function build(c: Call, ready: Ready, q: string): Built | null {
  const own = (o: object) => Object.prototype.hasOwnProperty.call(o, c.name);
  if (own(ITEMS)) return ITEMS[c.name](c.input);
  if (!own(PARTS)) return null;
  const store = useDraft.getState, got = ready.get(c) ?? {};
  if (c.name === "style_clock" && !clockOf(store().draft)) store().setClock(true);
  odd = false;
  const d = structuredClone(store().draft), r = PARTS[c.name](d, c.input, got, q), note = [typeof r === "string" && r, odd && "I skipped a colour I couldn't read."].filter(Boolean).join(" ");
  if (r === false || !checkTheme(settleVersion(d)).ok) return { ok: false, say: got.failed };
  store().edit((x) => { for (const k of Object.keys(x)) delete (x as Record<string, unknown>)[k]; Object.assign(x, d); });
  return { ok: true, ...(note && { say: note }) };
}
