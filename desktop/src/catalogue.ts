import { isTauri } from "@tauri-apps/api/core";
import { checkItemBytes, Entry, EntryList, MAX_FILE_BYTES, THEME_PARTS, type Item, type PartItem, type PartKind } from "./schema/catalogue";
import { APP_VERSION, newer } from "./schema/theme";
import { barPlaceNow, drop, keep, MADE, own, rest, swap, topId, useCatalogue, type Maker, type State } from "./catalogue-store";

/*
 * The Catalogue client (docs/catalogue-plan.md). It asks a Source for the list and the files, and checks every file the way a
 * stranger's file is checked: its size and SHA-256 against the entry first, then the same raw and shape checks (schema/catalogue.ts),
 * then that it is the kind the entry says. The Source is the only part that knows where things live.
 */
export type Source = {
  list(): Promise<Entry[]>;
  file(e: Entry): Promise<Uint8Array>;
  /** A picture to show before the item is fetched, or null: the shelf then draws the item itself once it is in view. */
  previewUrl(e: Entry): string | null;
};

/** The kinds this version of the app can draw for real. The rest of the table stays closed in the shelf (plan, section 5). */
export const INSTALLABLE: readonly string[] = ["dock", "taskbar", "widget", "island", "start", "launcher", "theme", "plugin", "wallpaper", "cursor"];

/* ---------- the items this app was built with ---------- */
const files = import.meta.glob<string>("../resources/catalogue/*/*/*/item.json", { query: "?raw", import: "default" });
export const fixtureSource: Source = {
  list: async () => EntryList.parse((await import("../resources/catalogue/index.json")).default),
  file: async (e) => {
    const load = files[`../resources/catalogue/${e.file}`];
    if (!load) throw new Error("no such file");
    return new TextEncoder().encode(await load());
  },
  previewUrl: () => null,
};

/* ---------- the same folder on our site (scripts/build.mjs), so a new item reaches installed apps with no update of the app ---------- */
const SITE = "https://qloudui.com/catalogue", KEEP = 10 * 60_000;
/** One answer from there and nowhere else, up to `most` bytes. */
const ask = async (path: string, ms: number, most: number) => {
  const r = await fetch(`${SITE}/${path}`, { cache: "no-cache", redirect: "error", signal: AbortSignal.timeout(ms) });
  if (!r.ok || !r.body) throw new Error(`${path} answered ${r.status}`);
  const reader = r.body.getReader(), parts: Uint8Array<ArrayBuffer>[] = [];
  for (let n = 0; ;) {
    const { done, value } = await reader.read();
    if (done) return new Uint8Array(await new Blob(parts).arrayBuffer());
    if ((n += value.length) > most) { void reader.cancel(); throw new Error(`${path} is too big`); }
    parts.push(value);
  }
};
/** What this version knows of a row. A column added later is dropped here, or an app nobody updates would lose the whole list for good. */
const known = (x: unknown) => Entry.safeParse(Object.fromEntries(Object.keys(Entry.shape).map((k) => [k, (x as Record<string, unknown> | null)?.[k]])));
let until = 0, latest: Promise<Entry[]>;
export const siteSource: Source = {
  // One bad row, or one made for a newer app, is left out. Without the site: what the app was built with, and the site is asked again a minute later
  list: () => {
    if (Date.now() < until) return latest;
    until = Date.now() + KEEP;
    return latest = ask("index.json", 6000, 4_000_000).then((b) => {
      const rows: unknown = JSON.parse(new TextDecoder().decode(b)), list = (Array.isArray(rows) ? rows : []).flatMap((x) => { const r = known(x); return r.success && !newer(r.data.min_app, APP_VERSION) ? [r.data] : []; });
      if (!list.length) throw new Error("not a list");
      return list;
    }).catch(async () => {
      until = Date.now() + 60_000;
      const own = useCatalogue.getState().items; // yours can be newer than the one the app was built with
      return (await fixtureSource.list()).map((e) => own[e.id]?.entry ?? e);
    });
  },
  file: async (e) => {
    const mine = await fixtureSource.file(e).catch(() => null);
    if (mine && await sha256(mine) === e.sha256) return mine;
    const got = await ask(e.file, 10_000, MAX_FILE_BYTES);
    if (await sha256(got) !== e.sha256) until = 0; // changed since the list was read: the next look reads the list again
    return got;
  },
  previewUrl: (e) => (e.preview ? `${SITE}/${e.preview}` : null),
};

/** The website is built again with every new item, so it has them already. */
export const source: Source = isTauri() ? siteSource : fixtureSource;

/** Items Qloudy made for you (agent-build.ts) carry this in their id. They exist only on this computer, so there is no file to fetch. */
export { MADE };
export const isMade = (e: Pick<Entry, "id">) => e.id.startsWith(MADE);

/* ---------- checking ---------- */
const sha256 = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as Uint8Array<ArrayBuffer>))].map((x) => x.toString(16).padStart(2, "0")).join("");
export type Verified = { ok: true; item: Item } | { ok: false; say: string };

/** Fetch an entry's file and check it. Never throws, never keeps anything: a failed check says why in one sentence. */
export async function fetchItem(src: Source, e: Entry): Promise<Verified> {
  const mine = useCatalogue.getState().items[e.id]; // what you downloaded works offline; a file that changed since is fetched
  if (mine && (isMade(e) || mine.entry.sha256 === e.sha256)) return { ok: true, item: mine.item };
  if (!INSTALLABLE.includes(e.kind)) return { ok: false, say: "This kind isn't open yet." };
  if (src !== fixtureSource && newer(e.min_app, APP_VERSION)) return { ok: false, say: `It needs QloudUI ${e.min_app} or newer. Update QloudUI to use it.` };
  let bytes: Uint8Array;
  try { bytes = await src.file(e); } catch { return { ok: false, say: "The file couldn't be loaded. Check your connection and try again." }; }
  if (bytes.length !== e.bytes) return { ok: false, say: "The file isn't the size the list says, so it wasn't used." };
  if (await sha256(bytes) !== e.sha256) return { ok: false, say: "The file doesn't match its fingerprint, so it wasn't used." };
  const c = checkItemBytes(bytes);
  if (!c.ok) return { ok: false, say: "The file has settings this app can't read, so it wasn't used. Nothing in it was run." };
  if (c.item.kind !== e.kind) return { ok: false, say: "The file isn't the kind the list says, so it wasn't used." };
  return { ok: true, item: c.item };
}

/** The list the shelf shows: what is switched on and made for this system. A string says why it couldn't be loaded. */
export async function listItems(src: Source = source, kind = "dock"): Promise<Entry[] | string> {
  try { return (await src.list()).filter((e) => e.kind === kind && !e.disabled && e.systems.includes("windows")); }
  catch { return "The Marketplace couldn't be loaded. Check your connection and try again."; }
}

/** What each kind is called in a sentence, and what Use and Stop using do to it. */
const NOUN: Record<string, string> = { dock: "dock", taskbar: "taskbar", island: "island", start: "Start panel", launcher: "launcher" };
const installed = (e: Entry) => e.kind === "wallpaper" ? `${e.name} is in your pictures.` : e.kind === "theme" ? `${e.name} is on. Its parts replace your dock, taskbar and the rest it covers, all at once, and your theme file is as it was.`
  : e.kind === "widget" ? `${e.name} is on your desktop.` : e.kind === "plugin" ? `${e.name} is on.` : `${e.name} is your ${NOUN[e.kind]} now. Your theme is as it was.`;
const removed = (e: Entry) => e.kind === "wallpaper" ? `${e.name} is removed from your pictures. The wallpaper your theme uses now stays until you change it (Undo does).` : e.kind === "theme" ? `${e.name} is removed. Every part it changed is as it was.`
  : e.kind === "widget" ? `${e.name} is removed.` : e.kind === "cursor" ? `${e.name} is removed. If it was your pointer, your old one is back.` : e.kind === "plugin" ? `${e.name} is off. What it changed is back as it was.` : `${e.name} is removed. Your previous ${NOUN[e.kind]} is back.`;

/** The looks a theme or part item puts on, by part: what Try on draws in the preview. */
export function looksOf(item: Item): Partial<Record<PartKind, PartItem>> {
  if (item.kind === "plugin" || item.kind === "wallpaper" || item.kind === "cursor") return {};
  if (item.kind !== "theme") return { [item.kind]: item };
  return Object.fromEntries(THEME_PARTS.filter((p) => item.parts[p]).map((p) => [p, { format: 1, kind: p, name: item.name, look: item.parts[p]!, palette: item.palette } satisfies PartItem]));
}

/** The desk window shows the widgets: after one is installed or removed it is shown or hidden again, if parts were applied to the screen. */
async function refreshDesk() {
  try { const m = await import("./part-windows"), t = m.savedParts(); if (t) await m.showParts(t); } catch { /* not in the app, or not applied: nothing is on the screen to change */ }
}

/** A taskbar look that stands the bar on another edge moves the real bar (and where Start opens): the bar is laid again, and the parts. */
async function refreshBar() {
  try { const m = await import("./taskbar-window"), t = m.savedBar(); if (t) await m.showBar(t); } catch { /* not in the app, or no bar up: nothing on the screen to move */ }
  void refreshDesk();
}

/** Puts a checked item in place and redraws what it changes on the screen. */
export function put(e: Entry, item: Item) {
  const was = barPlaceNow();
  keep(e, item);
  if (e.kind === "widget") void refreshDesk();
  if (barPlaceNow() !== was) void refreshBar(); // this look, or the one it replaced, stood the bar on another edge
}
/** Get: check the file, then save it on this computer. Nothing on the desktop changes until it's used. */
export async function getItem(e: Entry, src: Source = source, by?: Maker): Promise<{ ok: boolean; say: string }> {
  const v = await fetchItem(src, e);
  if (!v.ok) return v;
  own(e, v.item, by);
  return { ok: true, say: "" };
}
/** Use: check the file (your own copy, once you have it), then put it in place. Only the parts it is for change; what it replaces is remembered for Remove. */
export async function installItem(e: Entry, src: Source = source): Promise<string> {
  const v = await fetchItem(src, e);
  if (!v.ok) return v.say;
  if (v.item.kind === "wallpaper") { // painted into pictures first; kept as installed only when that worked
    const { installWallpapers, useWallPacks } = await import("./wallpapers"), said = await installWallpapers(e.id, v.item);
    if (useWallPacks.getState().packs[e.id]) keep(e, v.item);
    return said;
  }
  if (v.item.kind === "cursor") { // in use only once Windows has it
    const { wear } = await import("./cursor-here"), no = await wear(v.item);
    if (no) { own(e, v.item); return no; }
    keep(e, v.item);
    return `${e.name} is your Windows pointer now. Stop using brings your old one back.`;
  }
  put(e, v.item);
  if (v.item.kind === "theme" && v.item.scenes) { // a theme with its own wallpapers: painted on this PC, the first becomes the wallpaper
    const { installWallpapers } = await import("./wallpapers");
    return `${installed(e)} ${await installWallpapers(e.id, { format: 1, kind: "wallpaper", name: v.item.name, scenes: v.item.scenes })}`;
  }
  return installed(e);
}
function takeOff(e: Entry, off: (id: string) => void) {
  const was = barPlaceNow(), worn = e.kind === "cursor" && topId(useCatalogue.getState(), "cursor") === e.id;
  off(e.id);
  if (worn) void import("./cursor-here").then((m) => m.follow());
  if (barPlaceNow() !== was) void refreshBar();
  if (e.kind === "widget") void refreshDesk();
  if (e.kind === "wallpaper" || e.kind === "theme") void import("./wallpapers").then((m) => m.removeWallpapers(e.id)); // a theme with no wallpapers has none to take out
}
/** Remove: off this computer, and whatever it replaced comes back. */
export function removeItem(e: Entry): string { takeOff(e, drop); return removed(e); }
/** Stop using: off the desktop, still yours. */
export function stopItem(e: Entry): string { takeOff(e, rest); return `${e.kind === "wallpaper" ? `${e.name}'s pictures are out of your pictures.` : e.kind === "widget" || e.kind === "plugin" ? `${e.name} is off.` : `${e.name} is off, and what it replaced is back.`} It's still in Downloaded.`; }
/** swap(), and what it changes on the screen. */
export function swapItems(from: State, to: State) {
  const was = barPlaceNow();
  swap(from, to);
  if (topId(from, "cursor") !== topId(to, "cursor")) void import("./cursor-here").then((m) => m.follow());
  if (barPlaceNow() !== was) void refreshBar(); else void refreshDesk();
}
export { installed as installedWords, removed as removedWords };

/** Search words: the name, the line and the tags, any order. */
export const matches = (e: Entry, q: string) => q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => `${e.name} ${e.line} ${e.tags.join(" ")}`.toLowerCase().includes(w));
export const sorted = (list: Entry[], by: "popular" | "new") => [...list].sort((a, b) => Number(isMade(b)) - Number(isMade(a)) || (by === "popular" ? b.popular - a.popular : b.added.localeCompare(a.added)) || a.name.localeCompare(b.name));

/** One shelf's entries for a search, in the order asked: Popular (most used first) or New (latest first). */
export const plainSort = (list: Entry[], kind: string, q: string, by: "popular" | "new") => sorted(list.filter((e) => e.kind === kind && matches(e, q)), by);
