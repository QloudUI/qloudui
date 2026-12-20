import { create } from "zustand";
import { BUILT_IN, MAX_BYTES } from "./open-bundle";
import { PREMIUM_TEMPLATES, type Theme } from "./schema/theme";

/*
 * Your own pictures. Each one is stored once on this computer, keyed by its sha256, the same hash a theme file uses
 * to name its pictures, so a theme points at a picture without carrying it.
 * Stored in IndexedDB (a Map when there is none, as in tests); this file is the only place that knows, so the desktop
 * runtime can swap in a folder later. Files are checked by their first bytes, not their names, and decoded once
 * before they are kept.
 */
export type Picture = { sha256: string; file: string; name: string; bytes: number; type: string; width: number; height: number; addedAt: number };
type Stored = Picture & { blob: Blob };
type Asset = Theme["assets"][number];

export const MAX_PICTURES = 100;
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
import { headerSize, sniff, MAX_PIXELS, MAX_SIDE } from "./picture-size";
export { headerSize, sniff, MAX_PIXELS, MAX_SIDE };

export { BUILT_IN, MAX_BYTES };
const builtIn = new Map(BUILT_IN.map((p) => [p.asset.sha256, p]));
// Qloudy Premium's 1280 px previews: drawn on their tiles, but never offered as a picture of yours.
// ponytail: a hand-made theme file naming one still draws the preview (with the lost-picture warning); move them to the paid bucket if that matters.
const premiumWalls = new Map(PREMIUM_TEMPLATES.map((t) => { const a = t.assets.find((x) => x.id === t.displays[0].wallpaper.asset)!; return [a.sha256, a.file]; }));
// the pictures a premium theme's picture widgets show (frames, portraits, stickers): shipped beside the wallpapers, at one size
const premiumArt = new Map(PREMIUM_TEMPLATES.flatMap((t) => t.assets.filter((a) => a.kind === "image" && a.id !== t.displays[0].wallpaper.asset).map((a) => [a.sha256, a.file] as const)));

/* ---------- storage ---------- */
const mem = new Map<string, Stored>();
let opened: Promise<IDBDatabase | null> | null = null;
function db() {
  opened ??= new Promise((ok) => {
    try {
      if (typeof indexedDB === "undefined") return ok(null);
      const r = indexedDB.open("crackedui", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("pictures", { keyPath: "sha256" });
      r.onsuccess = () => ok(r.result);
      r.onerror = r.onblocked = () => ok(null); // blocked or broken: pictures last until the app closes, and the page says so
    } catch { ok(null); }
  });
  return opened;
}
// done only when the transaction commits: a full disk fails at commit, after the request itself succeeded
async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  if (!d) throw new Error("no IndexedDB");
  return new Promise((ok, no) => {
    const tx = d.transaction("pictures", mode), r = fn(tx.objectStore("pictures"));
    tx.oncomplete = () => ok(r.result);
    tx.onabort = tx.onerror = () => no(tx.error ?? r.error);
  });
}
const store = {
  all: async (): Promise<Stored[]> => ((await db()) ? run("readonly", (s) => s.getAll() as IDBRequest<Stored[]>) : [...mem.values()]),
  put: async (p: Stored) => { if (await db()) await run("readwrite", (s) => s.put(p)); else mem.set(p.sha256, p); },
  del: async (sha: string) => { if (await db()) await run("readwrite", (s) => s.delete(sha)); else mem.delete(sha); },
};

/* ---------- checking a file ---------- */
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
const mb = (n: number) => `${(n / 1_000_000).toFixed(1)} MB`;
const showName = (f: string) => [...f.replace(/\.[^.]*$/, "").replace(/[\u0000-\u001f]/g, "").trim()].slice(0, 40).join("") || "Picture";

type Checked = { ok: true; pic: Stored } | { ok: false; say: string; sha?: string };
async function check(f: File, taken: Set<string>): Promise<Checked> {
  if (f.size > MAX_BYTES) return { ok: false, say: `${f.name} is ${mb(f.size)}. Pictures can be up to ${mb(MAX_BYTES)}.` };
  if (!f.size) return { ok: false, say: `${f.name} is empty.` };
  const bytes = new Uint8Array(await f.arrayBuffer()), type = sniff(bytes);
  if (!type) return { ok: false, say: `${f.name} isn't a JPEG, PNG or WebP picture.` };
  const sha256 = hex(await crypto.subtle.digest("SHA-256", bytes));
  if (taken.has(sha256) || builtIn.has(sha256)) return { ok: false, say: `${f.name} is already in your pictures.`, sha: sha256 };
  const dims = headerSize(bytes, type);
  if (!dims || !dims.width || !dims.height) return { ok: false, say: `${f.name} looks like a picture but its size can't be read. It may be damaged.` };
  if (dims.width > MAX_SIDE || dims.height > MAX_SIDE || dims.width * dims.height > MAX_PIXELS) return { ok: false, say: `${f.name} is ${dims.width} × ${dims.height} pixels. Pictures can be up to ${MAX_SIDE} pixels on a side.` };
  const blob = new Blob([bytes], { type });
  if (typeof createImageBitmap === "function") { // the app's window always has it; tests don't
    try { (await createImageBitmap(blob)).close(); }
    catch { return { ok: false, say: `${f.name} looks like a picture but couldn't be opened. It may be damaged.` }; }
  }
  // the file name goes into theme files people share, so it's made from the hash, never from what you called the file
  return { ok: true, pic: { sha256, file: `pic-${sha256.slice(0, 12)}.${EXT[type]}`, name: showName(f.name), bytes: bytes.length, type, ...dims, addedAt: Date.now(), blob } };
}

/* ---------- the store the pages read ---------- */
export const usePictures = create<{
  items: Picture[]; // newest first
  urls: Record<string, string>;
  ready: boolean;
  /** False when this computer won't let the app store pictures: they last until the app closes. */
  persistent: boolean;
  /** Check and keep each file. One line per file for the page to show; the shas added, and the ones already here. */
  add: (files: File[]) => Promise<{ lines: string[]; added: string[]; already: string[] }>;
  remove: (sha: string) => Promise<Stored | null>;
  putBack: (p: Stored) => Promise<boolean>;
  blobOf: (sha: string) => Promise<Blob | undefined>;
}>((set, get) => {
  const show = (all: Stored[]) => {
    const urls = { ...get().urls };
    for (const p of all) urls[p.sha256] ??= URL.createObjectURL(p.blob);
    const items = [...get().items.filter((x) => !all.some((p) => p.sha256 === x.sha256)), ...all.map(({ blob: _, ...p }) => p)].sort((a, b) => b.addedAt - a.addedAt);
    set({ items, urls });
  };
  const blobs = new Map<string, Blob>(); // the stored files, so a delete can hand Undo everything it needs
  // everything waits for the first load, so an early drop can't add a duplicate or a delete be undone by it
  const loaded = Promise.all([db(), store.all().catch(() => [] as Stored[])]).then(([d, all]) => {
    for (const p of all) blobs.set(p.sha256, p.blob);
    show(all); set({ ready: true, persistent: !!d });
  });

  return {
    items: [], urls: {}, ready: false, persistent: true,
    add: async (files) => {
      await loaded;
      const lines: string[] = [], added: string[] = [], already: string[] = [];
      for (const f of files) {
        const taken = new Set(get().items.map((p) => p.sha256)); // pictures added a moment ago are already in items
        if (get().items.length >= MAX_PICTURES) { lines.push(`${f.name} wasn't added: the library holds ${MAX_PICTURES} pictures.`); continue; }
        const r = await check(f, taken);
        if (!r.ok) { lines.push(r.say); if (r.sha) already.push(r.sha); continue; }
        try { await store.put(r.pic); } catch { lines.push(`${f.name} couldn't be stored. This computer's storage for the app may be full.`); continue; }
        blobs.set(r.pic.sha256, r.pic.blob); show([r.pic]); added.push(r.pic.sha256);
        lines.push(`Added ${r.pic.name}.`);
      }
      return { lines, added, already };
    },
    remove: async (sha) => {
      await loaded;
      const p = get().items.find((x) => x.sha256 === sha), blob = blobs.get(sha);
      if (!p || !blob) return null;
      try { await store.del(sha); } catch { return null; }
      blobs.delete(sha); // Undo gets the file in what this returns; nothing else keeps it
      const url = get().urls[sha], { [sha]: _, ...urls } = get().urls;
      set({ items: get().items.filter((x) => x.sha256 !== sha), urls });
      if (url) URL.revokeObjectURL(url);
      return { ...p, blob };
    },
    putBack: async (p) => {
      await loaded;
      try { await store.put(p); } catch { return false; }
      blobs.set(p.sha256, p.blob); show([p]);
      return true;
    },
    blobOf: async (sha) => { await loaded; return blobs.get(sha); },
  };
});

/** The theme asset for a picture, ready to put in a theme. */
export const assetOf = (p: Picture): Asset => ({ id: `pic-${p.sha256.slice(0, 12)}`, kind: "image", file: p.file, sha256: p.sha256, bytes: p.bytes });
const lockOf = (d: Theme) => d.assets.find((x) => x.kind === "image" && x.id === d.system?.lockScreen);
/** The same picture keeps the credit it has in the theme, under whichever job it had. */
const credited = (d: Theme, a: Asset): Asset => { const credit = a.credit ?? d.assets.find((x) => x.sha256 === a.sha256 && x.credit)?.credit; return credit ? { ...a, credit } : a; };
/** The files the theme's picture widgets show (format 10): they stay when the wallpaper or the lock screen changes. */
const framed = (d: Theme) => new Set(d.components.flatMap((c) => (c.type === "widget" && c.props.kind === "picture" ? [c.props.asset] : [])));
/** Make a picture the wallpaper. The theme keeps only the pictures it uses (this one, the lock screen's and the ones in its frames and stickers), and its cursor and sound files. */
export function setWallpaperTo(d: Theme, a: Asset) {
  const keep = framed(d), taken = (id: string) => lock?.id === id || keep.has(id);
  const lock = lockOf(d), w = lock?.sha256 === a.sha256 ? lock : { ...credited(d, a), id: taken(a.id) ? `pic-${a.sha256.slice(0, 12)}` : a.id }; // every shipped picture is called "wall"
  d.assets = [...d.assets.filter((x) => x.kind !== "image" || x === lock || keep.has(x.id)), ...(w === lock ? [] : [w])];
  d.displays[0].wallpaper.asset = w.id;
}
/** Make a picture the lock screen (format 7), or take the lock screen out with null. The same picture as the wallpaper is listed once. */
export function setLockTo(d: Theme, a: Asset | null) {
  const wall = d.assets.find((x) => x.id === d.displays[0].wallpaper.asset), lock = lockOf(d), pic = a && credited(d, a); // before the old lock picture goes
  if (lock && lock !== wall && !framed(d).has(lock.id)) d.assets = d.assets.filter((x) => x !== lock);
  const sys = { ...d.system };
  if (!a) delete sys.lockScreen;
  else if (wall?.sha256 === a.sha256) sys.lockScreen = wall.id;
  else { const id = `lock-${a.sha256.slice(0, 12)}`; d.assets.push({ ...pic!, id }); sys.lockScreen = id; }
  if (Object.values(sys).some((v) => v !== undefined)) d.system = sys; else delete d.system;
}

/** A wallpaper that ships with the app, at full size (1280 px) or as its 480 px copy for anything drawn small.
 *  The copies are made from the originals with: ffmpeg -i x.jpg -vf scale=480:-2:flags=lanczos -c:v libwebp -quality 78 small/x.webp */
export const shippedWall = (file: string, small = false) => small ? `${import.meta.env.BASE_URL}wallpapers/small/${file.replace(/\.jpe?g$/i, ".webp")}` : `${import.meta.env.BASE_URL}wallpapers/${file}`; // BASE_URL: "/" in the app, "/app/" on the website
/** For an <img> whose width changes with the window: the browser picks the copy that's big enough. */
export const shippedSrcSet = (file: string) => `${shippedWall(file, true)} 480w, ${shippedWall(file)} 1280w`;

/** Where to draw a theme picture from: the app's own folder, your pictures, or nowhere (the background colour shows).
 *  `small` takes a shipped wallpaper's 480 px copy. Your own pictures have no copy, so they come at full size. */
export function pictureUrl(a: Asset | undefined, urls = usePictures.getState().urls, small = false): string | null {
  if (!a) return null;
  if (builtIn.has(a.sha256)) return shippedWall(builtIn.get(a.sha256)!.asset.file, small);
  return urls[a.sha256] ?? (premiumWalls.has(a.sha256) ? shippedWall(premiumWalls.get(a.sha256)!, small) : premiumArt.has(a.sha256) ? shippedWall(premiumArt.get(a.sha256)!) : null);
}
/** The current wallpaper's address for a theme, kept up to date as pictures load. */
export const useWallUrl = (t: Theme, small = false) => {
  const a = t.assets.find((x) => x.id === t.displays[0].wallpaper.asset);
  return usePictures((s) => pictureUrl(a, s.urls, small));
};
/** Where a theme picture comes from, in words. */
export function pictureSource(sha: string): { here: boolean; label: string } {
  const b = builtIn.get(sha);
  if (b) return { here: true, label: `Ships with the app (${b.name})` };
  const p = usePictures.getState().items.find((x) => x.sha256 === sha);
  return p ? { here: true, label: `Your picture (${p.name})` } : { here: false, label: "Not on this computer; the background colour shows instead" };
}
export const knownPicture = (sha: string) => builtIn.has(sha) || usePictures.getState().items.some((p) => p.sha256 === sha);
