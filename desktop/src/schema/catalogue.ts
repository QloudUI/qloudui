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
export const Kind = z.enum(["theme", "dock", "taskbar", "widget", "island", "start", "launcher", "cursor", "icons", "sound", "motion", "wallpaper"]);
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
export const ARTS = ["grain", "lines", "dots", "glow"] as const;
export const RADII = { sm: 8, md: 14, lg: 22, pill: 999 } as const;

const at = z.tuple([whole(0, 2000), whole(0, 2000), whole(1, 2000), whole(1, 2000)]); // x, y, width, height, in the box's own units
const common = { at, color: colour.optional(), opacity: whole(10, 100).optional(), motion: z.enum(["pulse", "drift"]).optional() };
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
]);
export type Block = z.infer<typeof Block>;

const Look = z.strictObject({
  // w and h are the units the blocks' `at` is measured in; the engine scales them to the real size, so one look fits any dock
  box: z.strictObject({ w: whole(40, 2000), h: whole(20, 2000), radius: z.enum(["sm", "md", "lg", "pill"]), plate: z.enum(["glass", "solid", "none"]).optional() }),
  blocks: z.array(Block).max(MAX_BLOCKS),
}).superRefine((l, ctx) => l.blocks.forEach((b, i) => {
  const [x, y, w, h] = b.at;
  if (x + w > l.box.w || y + h > l.box.h) ctx.addIssue({ code: "custom", path: ["blocks", i, "at"], message: "this block reaches outside the box" });
}));
export type Look = z.infer<typeof Look>;

export const ItemFile = z.strictObject({ format: z.literal(ITEM_FORMAT), kind: Kind, name: words(40), look: Look });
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
