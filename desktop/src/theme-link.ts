import { checkImported } from "./import-words";
import { BUILT_IN, setWallpaperTo } from "./pictures";
import { byId } from "./modules";
import { templateById } from "./theme-state";
import { MAX_THEME_BYTES } from "./schema/raw";
import { PREMIUM_TEMPLATES, settleVersion, type Asset, type Theme } from "./schema/theme";
import type { Wall } from "./wall-library";

/*
 * A whole desktop in a link: the theme itself, packed small, after the #, which browsers never send to a server. So sharing one needs
 * no account and stores nothing anywhere. A link carries settings only. What's left out when it's made is left out again when it's
 * opened, because anyone can write a link: pinned apps, shortcuts out of the app, files of your own, and words someone typed.
 */
const SITE = "https://qloudui.com/app/#/look?d=", MAX_LINK = 24_000;
/** The template whose wallpaper stands in where a link's own can't be had. */
export const STAND_IN = "midnight-city";
const PREMIUM = new Set(PREMIUM_TEMPLATES.flatMap((t) => t.assets.map((a) => a.sha256))), premium = new Set(PREMIUM_TEMPLATES.map((t) => t.metadata.id));
export const isPremium = (t: Theme) => premium.has(t.metadata.id) || t.assets.some((a) => PREMIUM.has(a.sha256));
const wallAsset = (t: Theme) => t.assets.find((a) => a.id === t.displays[0].wallpaper.asset);
/** The library pictures a theme uses, its wallpaper and lock screen among them. */
export const wallsIn = (t: Theme, walls: Wall[]) => walls.filter((w) => t.assets.some((a) => a.sha256 === w.sha256));

/** The theme as a link may carry it. `swapped`: its wallpaper can't travel, so the template's stands in. `left`: what else stays behind, in words. */
export function forLink(theme: Theme, walls: Wall[], base: string): { t: Theme; swapped: boolean; left: string[] } {
  const t = structuredClone(theme), may = (a?: Asset) => !!a && a.kind === "image" && (BUILT_IN.some((b) => b.asset.sha256 === a.sha256) || walls.some((w) => w.sha256 === a.sha256));
  const swapped = !may(wallAsset(t));
  if (swapped) setWallpaperTo(t, structuredClone(wallAsset(templateById(base))!));
  const pins = t.components.some((c) => (c.type === "dock" || c.type === "start") && c.props.pinned.length > 0), short = t.shortcuts?.length ?? 0;
  const kept = t.assets.filter(may), has = (id?: string) => kept.some((a) => a.id === id);
  if (t.system?.lockScreen && !has(t.system.lockScreen)) { const { lockScreen: _, ...rest } = t.system; if (Object.values(rest).some((v) => v !== undefined)) t.system = rest; else delete t.system; }
  t.components = t.components.filter((c) => !(c.type === "widget" && c.props.kind === "picture" && !has(c.props.asset)));
  for (const c of t.components) if (c.type === "dock" || c.type === "start") c.props.pinned = [];
  // typed words may be private, and on opening they are a stranger's
  const wrote = t.components.some((c) => c.type === "widget" && ((c.props.kind === "note" && !!c.props.text) || c.props.kind === "countdown"));
  t.shortcuts = t.shortcuts?.flatMap((s) => { const page = s.target.kind === "page" && !s.icon && byId(s.target.value); return page ? [{ ...s, label: page.name }] : []; });
  for (const c of t.components) if (c.type === "widget") {
    if (c.props.kind === "note") c.props.text = "";
    if (c.props.kind === "countdown") Object.assign(c.props, { label: "New Year", date: `${new Date().getFullYear() + 1}-01-01` });
  }
  delete t.metadata.description; delete t.metadata.author;
  for (const a of kept) delete a.credit;
  if (!t.shortcuts?.length) delete t.shortcuts;
  const left = [pins && "pinned apps", short > (t.shortcuts?.length ?? 0) && "shortcuts", t.cursor && "the cursor", t.sounds && "sounds", wrote && "what you wrote in notes and countdowns", t.assets.some((a) => a.kind === "image" && !may(a)) && "your other pictures"].filter((x) => typeof x === "string");
  delete t.cursor; delete t.sounds;
  t.assets = kept;
  return { t: settleVersion(t), swapped, left };
}

const through = async (bytes: Uint8Array<ArrayBuffer>, by: CompressionStream | DecompressionStream, most: number): Promise<Uint8Array<ArrayBuffer> | null> => {
  let at = 0, n = 0; // handed over a little at a time, so a link that would unpack to far too much is stopped early
  const out: Uint8Array[] = [], reader = new ReadableStream<BufferSource>({ pull(c) { if (at >= bytes.length) c.close(); else c.enqueue(bytes.subarray(at, (at += 4096))); } }).pipeThrough(by).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((n += value.length) > most) { await reader.cancel().catch(() => {}); return null; }
    out.push(value);
  }
  const all = new Uint8Array(n);
  out.reduce((i, p) => (all.set(p, i), i + p.length), 0);
  return all;
};

/** The link for a theme that forLink made. */
export async function linkTo(t: Theme): Promise<string> {
  const packed = (await through(new TextEncoder().encode(JSON.stringify(t)), new CompressionStream("deflate-raw"), MAX_THEME_BYTES))!;
  return SITE + btoa(String.fromCharCode(...packed)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** The theme in a link, checked as an opened file is; null when it isn't one. `swapped`: its wallpaper isn't among `walls`. */
export async function readLink(d: string, walls: Wall[]): Promise<{ t: Theme; swapped: boolean } | null> {
  if (d.length > MAX_LINK || !/^[\w-]+$/.test(d)) return null;
  try {
    const bytes = await through(Uint8Array.from(atob(d.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), new DecompressionStream("deflate-raw"), MAX_THEME_BYTES);
    const r = bytes && checkImported(bytes);
    if (!r || !r.ok || isPremium(r.theme)) return null;
    const { t, swapped } = forLink(r.theme, walls, STAND_IN);
    return checkImported(new TextEncoder().encode(JSON.stringify(t))).ok ? { t, swapped } : null;
  } catch { return null; } // cut off, or not packed by us
}
