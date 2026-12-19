/*
 * The wallpaper library: pictures painted ahead of time (scripts/paint-library.mjs), free for everyone. They are plain files on
 * Cloudflare Pages, which charges nothing for files however many people open them. The app shows them, and Qloudy picks from them.
 */
export const LIBRARY = "https://qloudui.com/library"; // scripts/build.mjs puts it on the site; src-tauri/tauri.conf.json names the site in img-src. shortcut: the site's hosting has a monthly traffic limit, move to Cloudflare Pages when many people use it
/** What can move in a picture (src/live-fx.ts draws it), up to four, each with up to two numbers from 0 to 1. */
export const LIVE = /^(?! )(?:(?:^| )(?:rain|snow|petals|fireflies|embers|dust|stars|mist|aurora|water|spin|flow|glow)(?::(?:0|1|0?\.\d{1,3})){0,2}){1,4}$/;
/** group: its shelf. live: what moves in it, or "". wide: its width in pixels. focus: where its subject is, 0 at the left edge to 1 at the right, so a narrow crop keeps it. paid: it has a price, and its 4K file isn't on the website (supabase/README.md, Library). */
export type Wall = { id: string; name: string; words: string; about: string; colours: string[]; sha256: string; group: string; live: string; wide: number; focus: number; paid?: boolean; /** the day it went up, YYYY-MM-DD */ added?: string };
const said = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;
/** The pictures in a library's index.json. Anything that isn't exactly a picture is left out. */
export const wallsIn = (x: unknown): Wall[] => (Array.isArray(x) ? x : []).map((w) => ({ ...w, group: said(w?.group, 30) ? w.group : "More", live: typeof w?.live === "string" && LIVE.test(w.live) ? w.live : "", wide: Number.isInteger(w?.wide) ? w.wide : 1920, focus: typeof w?.focus === "number" && w.focus >= 0 && w.focus <= 1 ? w.focus : .5, paid: w?.paid === true, added: typeof w?.added === "string" && /^\d{4}-\d{2}-\d{2}$/.test(w.added) ? w.added : undefined })).filter((w): w is Wall =>
  said(w?.id, 40) && /^[a-z0-9-]+$/.test(w.id) && said(w.name, 60) && said(w.words, 200) && said(w.about, 300) && /^[0-9a-f]{64}$/.test(w.sha256) && Array.isArray(w.colours) && w.colours.every((c: unknown) => typeof c === "string" && /^#[0-9a-f]{6}$/.test(c)));
