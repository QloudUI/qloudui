import "../zod-setup"; // first, so zod is set up before this file makes its schemas
import { z } from "zod";
import { parseThemeBytes } from "./raw";
import { shown } from "./text";

/*
 * The Catalogue's two shapes (docs/catalogue-plan.md, sections 1 and 3). Data only: nothing here can hold code, a web address or a path.
 *  - Entry: one row of the `catalogue` table, what the shelf lists. Its bytes and sha256 are checked before the file is used.
 *  - Item: the file itself, a `look` of blocks and readings that one small engine (dock-look.tsx) draws.
 * An item is not a theme, so the theme format (schema/theme.ts, crates/theme) is untouched. Carrying a look inside a shared theme
 * would be theme format 8: it needs its own proposal and the Rust mirror, so it is a later step.
 */
export const ITEM_FORMAT = 1;
/** An item's JSON, at most this big (plan, section 3). */
export const MAX_ITEM_BYTES = 20 * 1024;
/** A file in the bucket, at most this big (plan, section 2). */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_BLOCKS = 24;

const id = z.string().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes");
const semver = z.string().regex(/^\d+\.\d+\.\d+$/, "a version like 1.0.0");
const whole = (min: number, max: number) => z.int().min(min).max(max);
const NO_HIDDEN = "no hidden or right-to-left control characters";
const words = (max: number) => z.string().min(1).max(max).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(shown, NO_HIDDEN)
  .refine((s) => !/:\/\/|\\|\.\.\//.test(s), "no web addresses or paths");
const hash = z.string().regex(/^[0-9a-f]{64}$/, "64 lowercase hex characters");
const real = (s: string) => { const [y, m, d] = s.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };

/** What an item can be. Only the kinds the app draws for real are open in the shelf (INSTALLABLE in catalogue.ts). */
export const Kind = z.enum(["theme", "dock", "taskbar", "widget", "island", "start", "launcher", "plugin", "cursor", "icons", "sound", "motion", "wallpaper"]);
export type Kind = z.infer<typeof Kind>;
/** The numbers the app can read, and the words. The list is the app's; an item can only pick from it. */
export const NUMBER_READINGS = ["cpu", "memory", "network", "battery", "volume", "disk"] as const;
export const TEXT_READINGS = ["time", "date", "media", "weather", "calendar", "countdown"] as const;
export const Reading = z.enum([...TEXT_READINGS, ...NUMBER_READINGS]);
export type Reading = z.infer<typeof Reading>;
export const isNumber = (r: Reading) => (NUMBER_READINGS as readonly string[]).includes(r);
const NumberReading = z.enum(NUMBER_READINGS);

/** Colours link to the theme, so one item follows any theme; a plain colour is allowed too. */
export const COLOURS = ["accent", "text", "surface", "muted"] as const;
const colour = z.union([z.enum(COLOURS), z.string().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf")]);
export const ICONS = ["dot", "bolt", "wave", "star", "chevron"] as const;
export const ARTS = ["grain", "lines", "dots", "glow", "stripes", "grid", "rings", "waves", "checks"] as const;
export const SHAPES = ["circle", "square", "diamond", "triangle", "cross", "ring"] as const;
/** How rounded a block's own corners are: none, sm 3, md 8, pill. A bar is a pill unless it says otherwise. */
export const BLOCK_RADII = { none: 0, sm: 3, md: 8, pill: 999 } as const;
export const RADII = { sm: 8, md: 14, lg: 22, pill: 999 } as const;

const at = z.tuple([whole(0, 2000), whole(0, 2000), whole(1, 2000), whole(1, 2000)]); // x, y, width, height, in the box's own units
const common = { at, color: colour.optional(), opacity: whole(10, 100).optional(), motion: z.enum(["pulse", "drift", "sweep", "bob", "spin"]).optional(), radius: z.enum(["none", "sm", "md", "pill"]).optional() };
const Block = z.discriminatedUnion("block", [
  z.strictObject({ block: z.literal("text"), ...common, reading: Reading.optional(), text: words(24).optional(), size: z.enum(["sm", "md", "lg"]).optional() })
    .refine((b) => (b.reading === undefined) !== (b.text === undefined), "give either a reading or a text, not both"),
  z.strictObject({ block: z.literal("icon"), ...common, icon: z.enum(ICONS) }),
  z.strictObject({ block: z.literal("ring"), ...common, reading: NumberReading.optional() }),
  z.strictObject({ block: z.literal("bar"), ...common, reading: NumberReading.optional() }),
  z.strictObject({ block: z.literal("graph"), ...common, reading: NumberReading }),
  z.strictObject({ block: z.literal("waveform"), ...common, reading: z.enum(["volume", "media"]).optional() }),
  z.strictObject({ block: z.literal("picture"), ...common, art: z.enum(ARTS) }),
  z.strictObject({ block: z.literal("list"), ...common, rows: z.array(Reading).min(1).max(4) }),
  z.strictObject({ block: z.literal("button"), ...common, label: words(16) }),
  // a plain shape, filled or only its outline
  z.strictObject({ block: z.literal("shape"), ...common, shape: z.enum(SHAPES), outline: z.boolean().optional() }),
  // a smooth blend from this block's colour to `to`
  z.strictObject({ block: z.literal("gradient"), ...common, to: colour, angle: whole(0, 359) }),
]);
export type Block = z.infer<typeof Block>;

const Look = z.strictObject({
  // w and h are the units the blocks' `at` is measured in; the engine scales them to the real size, so one look fits any dock
  // shape: the surface's outline (round corners, an arch, a drop, a leaf, a tab). border and shadow make it stand off the desktop.
  box: z.strictObject({
    w: whole(40, 2000), h: whole(20, 2000), radius: z.enum(["sm", "md", "lg", "pill"]), plate: z.enum(["glass", "solid", "none"]).optional(),
    shape: z.enum(["round", "arch", "drop", "leaf", "tab"]).optional(), border: z.strictObject({ w: whole(1, 3), color: colour }).optional(), shadow: z.enum(["none", "soft", "lift", "hard"]).optional(),
    // a taskbar look only: "left" stands the bar up along the screen's left edge (its box is then drawn tall and slim); left out, the theme's own top or bottom
    place: z.enum(["left"]).optional(),
  }),
  blocks: z.array(Block).max(MAX_BLOCKS),
}).superRefine((l, ctx) => l.blocks.forEach((b, i) => {
  const [x, y, w, h] = b.at;
  if (x + w > l.box.w || y + h > l.box.h) ctx.addIssue({ code: "custom", path: ["blocks", i, "at"], message: "this block reaches outside the box" });
}));
export type Look = z.infer<typeof Look>;

/** The parts an item can give a `look` to. Widgets and plugins add to the desktop; the rest each have one look on at a time. */
export const PART_KINDS = ["dock", "taskbar", "widget", "island", "start", "launcher"] as const;
export type PartKind = (typeof PART_KINDS)[number];
/** The parts a theme item can carry a look for (widgets are added one by one, not swapped). */
export const THEME_PARTS = ["dock", "taskbar", "island", "start", "launcher"] as const;
const hex = z.string().regex(/^#[0-9a-f]{6}$/i, "a colour like #5fe3cf");
/** Colours an item's blocks use in place of the theme's, so a theme item looks as it was drawn on any theme. */
const Palette = z.strictObject({ accent: hex, text: hex, surface: hex });
export type Palette = z.infer<typeof Palette>;

const head = { format: z.literal(ITEM_FORMAT), name: words(40) };
/** A look for one part. */
/** A widget may behave: a timer, a to-do card, a photo frame (shows the pictures the person kept in Tools) or an analog clock, drawn and run by the app on top of its look (catalogue-widgets.tsx). `minutes` is a timer's focus and rest. */
export const APPS = ["timer", "todo", "photos", "clock"] as const; // clock: an analog dial, as Apple's Clock widget draws one
/** The widgets someone can tap: the desk takes the pointer over these (part-windows.tsx), so the column draws them first. */
export const tappable = (app: string | undefined) => app === "timer" || app === "todo" || app === "photos";
export const PartItem = z.strictObject({ ...head, kind: z.enum(PART_KINDS), look: Look, palette: Palette.optional(), app: z.enum(APPS).optional(), minutes: z.tuple([whole(1, 120), whole(1, 60)]).optional() })
  .refine((p) => p.look.box.place === undefined || p.kind === "taskbar", { path: ["look", "box", "place"], message: "only a taskbar can stand on the left" })
  .refine((p) => p.app === undefined || p.kind === "widget", { path: ["app"], message: "only a widget can be a timer or a to-do card" })
  .refine((p) => p.minutes === undefined || p.app === "timer", { path: ["minutes"], message: "minutes are for a timer" });
export type PartItem = z.infer<typeof PartItem>;
/* A wallpaper pack: scenes painted by the app from gradients, a soft glow and a little grain. Data only; the picture is made on this PC. */
const Scene = z.strictObject({
  angle: whole(0, 359), stops: z.array(z.strictObject({ at: whole(0, 100), color: hex })).min(2).max(4),
  glow: z.strictObject({ x: whole(0, 100), y: whole(0, 100), r: whole(10, 100), color: hex, opacity: whole(10, 100) }).optional(), grain: whole(0, 40).optional(),
  // ink-wash brush strokes (x, y, len, thick in % of the picture's width; angle in degrees) and one small seal, painted on this PC
  strokes: z.array(z.strictObject({ x: whole(0, 100), y: whole(0, 100), len: whole(5, 120), thick: whole(1, 40), angle: whole(0, 359), opacity: whole(5, 100), color: hex })).max(8).optional(),
  seal: z.strictObject({ x: whole(0, 100), y: whole(0, 100), size: whole(1, 12), color: hex, opacity: whole(10, 100) }).optional(),
  // a landscape, back to front: ridges of peaks, hills or dunes (y and amp in % of the height), each filled from `color` down to `to`
  layers: z.array(z.strictObject({ kind: z.enum(["peaks", "hills", "dunes"]), y: whole(0, 100), amp: whole(1, 60), detail: whole(1, 8), seed: whole(0, 9999), color: hex, to: hex.optional(), opacity: whole(10, 100) })).max(6).optional(),
  // a sun or moon (size in % of the width) with an optional halo, and a field of stars down to `top` % of the height
  sun: z.strictObject({ x: whole(0, 100), y: whole(0, 100), size: whole(1, 40), color: hex, opacity: whole(10, 100), halo: whole(0, 100).optional() }).optional(),
  stars: z.strictObject({ count: whole(10, 400), seed: whole(0, 9999), top: whole(5, 100), color: hex, opacity: whole(10, 100) }).optional(),
});
export type Scene = z.infer<typeof Scene>;
/** A theme: looks for several parts, put on together. With `scenes` it also brings a wallpaper pack, painted and removed with it. */
export const ThemeItem = z.strictObject({
  ...head, kind: z.literal("theme"), palette: Palette,
  parts: z.strictObject({ dock: Look.optional(), taskbar: Look.optional(), island: Look.optional(), start: Look.optional(), launcher: Look.optional() }),
  scenes: z.array(Scene).min(6).max(12).optional(),
}).refine((t) => Object.keys(t.parts).length >= 2, { path: ["parts"], message: "a theme gives looks to at least two parts" })
  .refine((t) => (Object.keys(t.parts) as (keyof typeof t.parts)[]).every((k) => k === "taskbar" || t.parts[k]?.box.place === undefined), { path: ["parts"], message: "only a taskbar can stand on the left" });
export type ThemeItem = z.infer<typeof ThemeItem>;

/* A plugin is a recipe: when X, do Y, each picked from a list this app owns. Nothing in it can run code. */
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "a time like 07:30");
/** Hotkeys a recipe may ask for: a fixed list, so no recipe can take a key someone relies on. */
export const HOTKEYS = ["ctrl+alt+1", "ctrl+alt+2", "ctrl+alt+3", "ctrl+alt+4", "ctrl+alt+5", "ctrl+alt+6", "ctrl+alt+7", "ctrl+alt+8", "ctrl+alt+9"] as const;
export const When = z.discriminatedUnion("type", [
  // inside from..to (it may run past midnight); `then` applies inside, `otherwise` outside
  // `days`: only on these days (0 is Sunday); left out, every day. A window that runs past midnight counts for the day it starts.
  z.strictObject({ type: z.literal("time"), from: hhmm, to: hhmm, days: z.array(z.int().min(0).max(6)).min(1).max(7).optional() })
    .refine((w) => w.from !== w.to, { message: "from and to are different times" })
    .refine((w) => !w.days || new Set(w.days).size === w.days.length, { message: "each day once" }),
  // inside for as long as the plugin is on
  z.strictObject({ type: z.literal("switch") }),
  // inside while the sun is up or down at the place the user picked (07:00 to 19:00 until they pick one)
  z.strictObject({ type: z.literal("sun"), while: z.enum(["up", "down"]) }),
  // inside while the battery is at this level or lower and the PC is not plugged in
  z.strictObject({ type: z.literal("battery"), below: whole(5, 100) }),
  // inside while a game, a film or a slide show fills the screen (needs the Windows app)
  z.strictObject({ type: z.literal("fullscreen") }),
  // fires each time the key combination is pressed; has no inside or outside (needs the Windows app)
  z.strictObject({ type: z.literal("hotkey"), keys: z.enum(HOTKEYS) }),
]);
export type When = z.infer<typeof When>;
export const CLOCKS = ["24h", "seconds", "week", "short", "utc", "new-york", "tokyo", "sydney"] as const;
const tog = z.union([z.boolean(), z.literal("toggle")]);
const light = z.enum(["light", "dark"]);
// `then` applies inside the trigger, `otherwise` outside. "toggle" is for a hotkey only.
export const Act = z.discriminatedUnion("do", [
  z.strictObject({ do: z.literal("scheme"), then: z.enum(["light", "dark", "toggle"]), otherwise: light.optional() }),
  z.strictObject({ do: z.literal("wallpaper-timetable"), then: z.boolean(), otherwise: z.boolean().optional() }),
  z.strictObject({ do: z.literal("hide-widgets"), then: tog, otherwise: z.boolean().optional() }),
  z.strictObject({ do: z.literal("quiet"), then: z.boolean(), otherwise: z.boolean().optional() }),
  z.strictObject({ do: z.literal("bar-size"), then: z.enum(["tiny", "small", "normal", "large"]), otherwise: z.enum(["tiny", "small", "normal", "large"]).optional() }),
  z.strictObject({ do: z.literal("bar-labels"), then: z.boolean(), otherwise: z.boolean().optional() }),
  z.strictObject({ do: z.literal("bar-clock"), then: z.enum(CLOCKS), otherwise: z.enum(CLOCKS).optional() }),
  z.strictObject({ do: z.literal("bar-material"), then: z.enum(["clear", "frosted", "tinted", "solid"]), otherwise: z.enum(["clear", "frosted", "tinted", "solid"]).optional() }),
  z.strictObject({ do: z.literal("scroll-volume"), then: z.boolean(), otherwise: z.boolean().optional() }),
  z.strictObject({ do: z.literal("middle-click-close"), then: z.boolean(), otherwise: z.boolean().optional() }),
  z.strictObject({ do: z.literal("running-marks"), then: z.enum(["dot", "bar", "underline", "glow"]), otherwise: z.enum(["dot", "bar", "underline", "glow"]).optional() }),
  z.strictObject({ do: z.literal("keep-awake"), then: tog, otherwise: z.boolean().optional() }),
  // changes the theme's wallpaper through the pictures of the wallpaper packs you installed, every 5, 15 or 60 minutes, in order or shuffled
  z.strictObject({ do: z.literal("wallpaper-rotate"), then: z.enum(["5", "15", "60", "shuffle"]), otherwise: z.enum(["5", "15", "60", "shuffle"]).optional() }),
  // done once, when the trigger turns on (and, with `otherwise`, when it turns off), or each time the key is pressed
  z.strictObject({ do: z.literal("volume"), then: whole(0, 100), otherwise: whole(0, 100).optional() }),
  z.strictObject({ do: z.literal("mute"), then: tog, otherwise: z.boolean().optional() }),
  // a slot the user fills with one of their own apps (Tools, App slots). A recipe never holds a name, a path or a command.
  z.strictObject({ do: z.literal("open-app"), then: whole(1, 3) }),
]);
export type Act = z.infer<typeof Act>;
/** What is done once at a moment, not held for as long as the trigger lasts. */
export const EDGE = ["volume", "mute", "open-app"] as const;
export const isEdge = (a: Act["do"]) => (EDGE as readonly string[]).includes(a);
/** What a hotkey may do: things that make sense as one press. */
export const KEYED = ["scheme", "hide-widgets", "keep-awake", "mute", "volume", "open-app"] as const;
export const PluginItem = z.strictObject({ ...head, kind: z.literal("plugin"), when: When, do: z.array(Act).min(1).max(4) })
  .refine((p) => new Set(p.do.map((a) => a.do)).size === p.do.length, { path: ["do"], message: "each thing is done once" })
  .refine((p) => (p.when.type === "time" || p.when.type === "sun" || p.when.type === "battery" || p.when.type === "fullscreen") || p.do.every((a) => !("otherwise" in a) || a.otherwise === undefined), { path: ["do"], message: "only a trigger with an outside has an otherwise" })
  .refine((p) => p.when.type === "hotkey" || p.do.every((a) => a.then !== "toggle"), { path: ["do"], message: "toggle is for a hotkey" })
  .refine((p) => p.when.type !== "hotkey" || p.do.every((a) => (KEYED as readonly string[]).includes(a.do)), { path: ["do"], message: "a hotkey can do one thing: switch the look, widgets, keep awake, mute, volume or open an app" })
  .refine((p) => p.when.type !== "switch" || p.do.every((a) => !isEdge(a.do)), { path: ["do"], message: "a switch holds things; volume, mute and open-app happen once" });
export type PluginItem = z.infer<typeof PluginItem>;

export const WallpaperItem = z.strictObject({ ...head, kind: z.literal("wallpaper"), scenes: z.array(Scene).min(6).max(12) });
export type WallpaperItem = z.infer<typeof WallpaperItem>;

/** A cursor pack says only which one it is: the app draws all 17 shapes itself (cursor-packs.ts), so the file can't bring a picture or a program. */
export const CURSOR_PACKS = ["modern-black", "soft-white", "studio-black", "rgb-flow", "neon-glow", "pixel-3d", "galaxy", "cat-paw", "liquid-chrome", "koi-pond", "sakura", "wildfire", "diamond", "sumi-ink",
  "liquid-glass", "northern-lights", "thunder", "glitch", "synthwave", "firefly-forest",
  "paint-splash", "stained-glass", "embroidery", "clockwork", "holo-sticker", "pop-art", "balloon", "disco",
  "jellyfish", "butterfly", "day-and-night", "boba", "snow-globe",
  "final-punch", "void-burst", "giant-hunter", "shadow-king", "power-up", "moon-blade", "shadow-ninja", "jade-dragon", "mecha",
  "magical-girl", "spirit-fox", "spell-circle", "great-wave", "sky-whale", "star-train", "midnight-witch", "lantern-night", "shimul"] as const;
/** The 20 that come with Qloudy Premium (picked by eye, 27 Dec 2026). The rest stay free: Cat Paw, Shimul Flower and every pack of a weekly set among them (verse/weekly.js).
 * The server has the same list (premium_cursor in supabase/migrations). A pack is drawn by code everyone can read, so this lock is a fair ask, not a safe. */
export const PREMIUM_CURSORS: readonly (typeof CURSOR_PACKS)[number][] = ["liquid-chrome", "koi-pond", "sakura", "wildfire", "diamond", "northern-lights", "stained-glass", "clockwork", "disco", "jellyfish",
  "shadow-king", "power-up", "jade-dragon", "mecha", "magical-girl", "spirit-fox", "spell-circle", "great-wave", "star-train", "lantern-night"];
/** By its id on the Marketplace: "cursor-koi-pond". */
export const isPremiumCursor = (id: string) => (PREMIUM_CURSORS as readonly string[]).includes(id.replace(/^cursor-/, "")) && id.startsWith("cursor-");
export const CursorItem = z.strictObject({ ...head, kind: z.literal("cursor"), pack: z.enum(CURSOR_PACKS) });
export type CursorItem = z.infer<typeof CursorItem>;

export const ItemFile = z.discriminatedUnion("kind", [PartItem, ThemeItem, PluginItem, WallpaperItem, CursorItem]);
export type Item = z.infer<typeof ItemFile>;

const path = z.string().max(120).regex(/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*\/\d+\.\d+\.\d+\/(item\.json|preview\.webp)$/, "a path like dock/dock-harbor/1.0.0/item.json");
/** One row of the `catalogue` table. */
export const Entry = z.strictObject({
  id, kind: Kind, name: words(40), line: words(120), tags: z.array(z.string().max(24).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words")).max(8),
  preview: path.nullable(), file: path, bytes: whole(1, MAX_FILE_BYTES), sha256: hash, version: semver, min_app: semver,
  systems: z.array(z.enum(["windows", "mac"])).min(1).max(2), popular: whole(0, 1_000_000_000), added: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(real, "a day on the calendar"),
  disabled: z.boolean(),
}).superRefine((e, ctx) => {
  if (e.file !== `${e.kind}/${e.id}/${e.version}/item.json`) ctx.addIssue({ code: "custom", path: ["file"], message: "the file must sit at <kind>/<id>/<version>/item.json" });
  if (e.preview !== null && e.preview !== `${e.kind}/${e.id}/${e.version}/preview.webp`) ctx.addIssue({ code: "custom", path: ["preview"], message: "the preview must sit at <kind>/<id>/<version>/preview.webp" });
});
export type Entry = z.infer<typeof Entry>;
export const EntryList = z.array(Entry).max(500);

export type CheckedItem = { ok: true; item: Item } | { ok: false; problems: string[] };
/** An item file's bytes, through the same raw checks a stranger's theme file gets (size, UTF-8, a key twice, broken Unicode, depth), then the shape. */
export function checkItemBytes(bytes: Uint8Array): CheckedItem {
  if (bytes.length > MAX_ITEM_BYTES) return { ok: false, problems: ["file: larger than 20 KB"] };
  const p = parseThemeBytes(bytes);
  if (!p.ok) return p;
  const r = ItemFile.safeParse(p.json);
  return r.success ? { ok: true, item: r.data } : { ok: false, problems: r.error.issues.map((i) => `${i.path.join(".") || "file"}: ${i.message}`) };
}
