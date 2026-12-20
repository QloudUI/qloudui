import "../zod-setup"; // first, so zod is set up before this file makes its schemas
import { z } from "zod";
import { shown } from "./text";

/*
 * Widgets, theme format 3: data only, like the rest of a theme. Each widget is one of the kinds the app draws itself, in
 * one of three looks, with its own colours, font and corners. Nothing here can hold code, a web address or a file path.
 * Personal things stay out of the file: the weather widget's city is kept on this computer (src/weather.ts), never here.
 * theme.ts builds the component from this with its own colour, corner and font rules, so the two can't disagree; this
 * file imports nothing from theme.ts, so there is no import loop.
 */
/** Each kind's name, as people see it ("media" is shown as Music). */
export const WIDGET_NAME = { clock: "Clock", weather: "Weather", calendar: "Calendar", countdown: "Countdown", note: "Note", battery: "Battery", media: "Music", worldclock: "World Clock", launch: "Quick Launch", picture: "Picture" } as const;
export const WidgetKind = z.enum(["weather", "calendar", "countdown", "note", "battery", "media", "worldclock", "launch"]);
export type WidgetKind = z.infer<typeof WidgetKind>;
/** The three templates every widget comes in. */
export const WidgetLook = z.enum(["small", "detailed", "bold"]);
export type WidgetLook = z.infer<typeof WidgetLook>;

const NO_HIDDEN = "no hidden or right-to-left control characters";
const words = (max: number) => z.string().max(max).regex(/^[^\u0000-\u001f]*$/, "no control characters").refine(shown, NO_HIDDEN);
/** A short name: shared widget files use it for their name and author too. */
export const title = z.string().min(1).max(40).regex(/^[^\u0000-\u001f ]([^\u0000-\u001f]*[^\u0000-\u001f ])?$/, "1 to 40 characters, no control characters, no space at either end").refine(shown, NO_HIDDEN);
/** A day that exists: 2027-02-31 fits the pattern but is on no calendar. */
const real = (s: string) => { const [y, m, d] = s.split("-").map(Number), t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
const day = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "a date like 2027-06-30").refine(real, "a date that exists on the calendar");

/** A time zone's name as browsers know it ("Asia/Tokyo", "UTC"): letters and a few signs, never a path or an address. */
const zone = z.string().max(40).regex(/^[A-Za-z][A-Za-z_]*(\/[A-Za-z0-9_+-]+){0,2}$/, "a time zone like Asia/Tokyo");
/** The World Clock's cities until someone picks their own: four, around the world. */
export const WORLD_ZONES = ["America/New_York", "Europe/London", "Asia/Tokyo", "Australia/Sydney"];

/** How a picture widget is cut (format 10). */
export const PictureShape = z.enum(["frame", "round", "sticker"]);
export type PictureShape = z.infer<typeof PictureShape>;

export const WidgetProps = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("weather"), look: WidgetLook, units: z.enum(["c", "f"]) }),
  z.strictObject({ kind: z.literal("calendar"), look: WidgetLook, weekStart: z.enum(["monday", "sunday"]) }),
  z.strictObject({ kind: z.literal("countdown"), look: WidgetLook, label: title, date: day }),
  z.strictObject({ kind: z.literal("note"), look: WidgetLook, text: words(200) }),
  z.strictObject({ kind: z.literal("battery"), look: WidgetLook }),
  z.strictObject({ kind: z.literal("media"), look: WidgetLook }),
  z.strictObject({ kind: z.literal("worldclock"), look: WidgetLook, zones: z.array(zone).min(1).max(4) }),
  // the apps it opens are kept on this computer (src/launch-pins.ts), never in the theme: a theme names no app on anyone's PC
  z.strictObject({ kind: z.literal("launch"), look: WidgetLook }),
  // a picture the theme brings (format 10): `asset` names one of the theme's own image files, never a path or an address.
  // frame: the picture fills a card with the theme's corners; round: a circle, for a portrait; sticker: a cut-out with no card, tilted up to 20 degrees
  z.strictObject({ kind: z.literal("picture"), look: WidgetLook, asset: z.string().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by dashes"), shape: PictureShape, tilt: z.number().int().min(-20).max(20).optional() }),
]);
export type WidgetProps = z.infer<typeof WidgetProps>;

/** Classic is drawn the way Apple draws its widgets; Pop like a collectible sticker: tiles, tags, an outlined card. */
export const WidgetFace = z.enum(["classic", "pop"]);
export type WidgetFace = z.infer<typeof WidgetFace>;

/** The widget component, built by theme.ts with the same value rules every other part uses. */
export function widgetComponent<B extends z.ZodRawShape, C extends z.ZodType, R extends z.ZodType, F extends z.ZodType>(base: B, colour: C, radius: R, font: F) {
  return z.strictObject({
    ...base,
    type: z.literal("widget"),
    // face (format 9): "pop" draws numbers as chunky tiles and labels on highlight strips; left out, it is the classic look
    style: z.strictObject({ background: colour, text: colour, accent: colour, radius, font, face: WidgetFace.optional() }),
    props: WidgetProps,
  });
}
/** Which token group each widget style field may link to. */
export const WIDGET_STYLE_GROUP = { background: "color", text: "color", accent: "color", radius: "radius", font: "typography" } as const;
export const MAX_WIDGETS = 8;
/** Pictures are counted on their own (format 10): a collage of frames and stickers leaves room for the widgets that do something. */
export const MAX_PICTURES = 12;
