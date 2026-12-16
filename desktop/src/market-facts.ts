import { SCHEMA_VERSION, type Theme } from "./schema/theme";
import { insideParts, PART_NAME } from "./inside";
import { byId, forOs, REACH } from "./modules";
import type { Os } from "./computer";

/*
 * What the Marketplace says about a community theme before anyone downloads it. The maker's app reads it from the theme when it's
 * published. It's a description only: installing still checks the file itself, whatever the listing says.
 */
export const CATEGORIES = { minimal: "Minimal", colourful: "Colourful", calm: "Calm", work: "Work and study", gaming: "Gaming", nature: "Nature", retro: "Retro", other: "Something else" } as const;
export type Category = keyof typeof CATEGORIES;
export const SORTS = { newest: "Newest", installs: "Most installed", saves: "Most saved", saved: "Saved by you" } as const;
export type Sort = keyof typeof SORTS;
export type Filter = { sort: Sort; category: Category | ""; os: "" | Os; part: string };
export const ALL: Filter = { sort: "newest", category: "", os: "", part: "" };
/** The parts people look for. The rest are named on a theme's page. */
export const FILTER_PARTS = ["taskbar", "dock", "widget", "start", "launcher", "island", "cursor", "sounds", "system"] as const;

/** What publishing sends about the theme, next to its file. */
export const factsOf = (t: Theme) => ({ parts: insideParts(t) as string[], platforms: t.compatibility.platforms, version: /^(\d{1,5}\.){2}\d{1,5}$/.test(t.metadata.version) ? t.metadata.version : null, format: t.schemaVersion });

// parts of a theme whose page has another name
const PAGE: Record<string, string> = { widget: "widgets", clock: "widgets", layout: "layouts" };
/** Each part, in the app's own order, with what it does on this computer, in the words the part's own page uses. A part this app doesn't know is left out. */
export function partsOn(parts: string[], os: Os) {
  return (Object.keys(PART_NAME) as (keyof typeof PART_NAME)[]).filter((p) => parts.includes(p)).map((p) => {
    const m = p === "dashboard" ? undefined : byId(PAGE[p] ?? p), on = m && forOs(m, os); // the Dashboard page is QloudUI's own, not the theme's panel
    return { name: PART_NAME[p], how: !on ? REACH.preview.label : on.windowsOnly ? "Windows only" : REACH[on.reach].label };
  });
}
export const tooNew = (format?: number | null) => !!format && format > SCHEMA_VERSION;
/** "4.5", or nothing while there are no reviews. */
export const average = (t: { stars?: number; reviews?: number }) => (t.reviews ? ((t.stars ?? 0) / t.reviews).toFixed(1).replace(/\.0$/, "") : "");
export const many = (n: number, one: string, more = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : more}`;
