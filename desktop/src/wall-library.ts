import { useEffect, useState } from "react";
import { create } from "zustand";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { isMac } from "./keys";
import { LIBRARY, wallsIn, type Wall } from "../supabase/functions/_shared/library.ts";
import { download } from "./bundle";
import { keepDrawing, ORDERED } from "./drawings";
import { keepLive } from "./live-fx";
import { first } from "./moments";
import { mayTake, useOwned, wallKey } from "./owned";
import { connected, useCommunity, wallFile } from "./community";
import { assetOf, MAX_PICTURES, usePictures } from "./pictures";

/* The wallpaper library (supabase/functions/_shared/library.ts): anyone can look, and downloading one takes a free account (owned.ts). A picture you use is kept with your own pictures, so it stays when you're offline. */
export type { Wall };
const at = () => (import.meta.env.VITE_LIBRARY_URL as string | undefined) || LIBRARY; // another address only to try it on this computer
export const smallOf = (w: Wall) => `${at()}/small/${w.id}.webp`;
const clean = new Map<string, Promise<string | null>>(); // shortcut: kept while the app runs, about 70 KB each; let old ones go if people start browsing hundreds
/** The clean picture if it's already here, for what draws over a tile (a moving one). */
export const cleanNow = (w: Wall) => { const u = useCommunity.getState().me ? ready.get(w.id) : null; return u ?? smallOf(w); };
const ready = new Map<string, string>();
/** The 1280-wide copy without our name, fetched once a run for the tiles and the large view alike. One try: null stays null until the app starts again. */
const cleanOf = (id: string) => {
  let p = clean.get(id);
  if (!p) { p = wallFile(id, "mid").then((b) => (b ? URL.createObjectURL(b) : null), () => null); clean.set(id, p); void p.then((u) => { if (u) ready.set(id, u); }); }
  return p;
};
/** A tile's picture: signed in, without our name on it (the 1280-wide copy), once the tile is near the screen (`near`); otherwise the small one with it. One try a run. */
export function useSmall(w: Wall, near: boolean) {
  const me = useCommunity((s) => !!s.me), [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!me || !connected() || !near) return setUrl(null);
    let on = true;
    void cleanOf(w.id).then((u) => { if (on) setUrl(u); });
    return () => { on = false; };
  }, [w.id, me, near]);
  return url ?? smallOf(w);
}
/** The picture to show large: 1280 wide, for who is signed in. The small one where that can't be had. Null while it loads. */
export function useLarge(w: Wall) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let on = true;
    void (connected() ? cleanOf(w.id) : Promise.resolve(null)).then((u) => { if (on) setUrl(u ?? smallOf(w)); });
    return () => { on = false; };
  }, [w.id]);
  return url;
}
/** The whole picture, from the server's closed bucket, which opens it only for an account that downloaded it. */
async function wholeOf(w: Wall): Promise<Blob> {
  const b = connected() ? await wallFile(w.id, w.paid ? "paid" : "free") : null;
  if (b) return b;
  if (w.paid) throw new Error("not yours, or not there");
  const r = await fetch(`${at()}/${w.id}.webp`, { signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.blob();
}

const notLoaded = (w: Wall) => (connected() ? `${w.name} couldn't be loaded. Check your connection and try again.` : `The full picture of ${w.name} comes from QloudUI's server, and this copy isn't set up with it.`);

export const useWalls = create<{ walls: Wall[] | null; failed: boolean; /** again: also when there is a list already, for a picture that came later. */ load: (again?: boolean) => Promise<Wall[]> }>((set, get) => {
  let going: Promise<Wall[]> | null = null;
  return {
    walls: null, failed: false,
    load: (again) => (get().walls && !again ? Promise.resolve(get().walls!) : (going ??= (async () => {
      set({ failed: false });
      try {
        const r = await fetch(`${at()}/index.json`, { cache: "no-cache", signal: AbortSignal.timeout(15_000) }); // asks the server each time (a 304 when nothing changed), so a new wallpaper shows the same day, not a day later
        if (!r.ok) throw new Error(String(r.status));
        const walls = wallsIn(await r.json()).reverse(); // the newest first
        set({ walls });
        return walls;
      } catch { set({ failed: !get().walls }); return get().walls ?? []; } finally { going = null; }
    })())),
  };
});

/** Fetches one picture and keeps it with your own. A string says why it didn't work. */
export async function takeWall(w: Wall): Promise<ReturnType<typeof assetOf> | string> {
  await usePictures.getState().blobOf(w.sha256); // waits until your pictures are read
  const mine = () => {
    const p = usePictures.getState().items.find((x) => x.sha256 === w.sha256);
    if (p) { keepDrawing(p.sha256, `${ORDERED}${w.about}`); keepLive(p.sha256, w.live); } // so Qloudy can make this one night, not another one; and so it moves
    return p && assetOf(p);
  }, had = mine();
  if (had) return had;
  if (usePictures.getState().items.length >= MAX_PICTURES) return `You have ${MAX_PICTURES} pictures, the most the app keeps. Remove some under Your pictures on Files, then try again.`;
  const no = await mayTake(w.name, wallKey(w.id), w.paid, "use");
  if (no) return no;
  try {
    const bytes = await (await wholeOf(w)).arrayBuffer(), sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((x) => x.toString(16).padStart(2, "0")).join("");
    if (sha !== w.sha256) throw new Error("not the picture in the list");
    const { lines } = await usePictures.getState().add([new File([bytes], `${w.name}.webp`, { type: "image/webp" })]);
    const got = mine();
    if (got) first("wallpaper");
    return got ?? lines[0];
  } catch { return notLoaded(w); }
}

/** The library's shelves, in the order people look for them (research/wallpapers.md), each with the words that mean all of it. */
const SHELVES: Record<string, string[]> = {
  Anime: ["anime", "manga"], Nature: ["nature", "landscape"], Cozy: ["cozy", "cosy"], Space: ["space"], Fantasy: ["fantasy"], Dark: ["dark"], City: ["city", "citie"], Minimal: ["minimal", "minimalist"],
  "Games and retro": ["game", "gaming"], Cars: ["car"], Animals: ["animal"], "Sci-fi": ["sci-fi", "scifi"], Abstract: ["abstract"], "Neon and synthwave": ["neon", "synthwave"], Flowers: ["flower"],
  "Seasons and holidays": ["season", "holiday"], Architecture: ["architecture"], "Art styles": ["art"], "Planes, trains and boats": ["travel"], "Food and drinks": ["food"], "Places and sport": ["sport"],
};
const ORDER = Object.keys(SHELVES), one = (x: string) => (x.length > 3 ? x.replace(/s$/, "") : x); // cars and car are the same word
/** Words about the list, not the picture. "window" stays a word of the picture: rain on a window. */
const NOISE = /^(wallpapers?|backgrounds?|pictures?|images?|photos?|windows|pc|mac|macos|macbook|desktop|phones?|iphone|android|mobile|profile|avatars?|pfps?|for|my|and|the|themes?)$/;

/**
 * The pictures for a search. A word that names a shelf (anime, cars) keeps to that shelf; "live", "normal" and "4k" say which sort; every
 * other word has to be a word of the picture. Only whole words count, so cat never finds a cathedral, unless nothing fits: then you're still typing.
 */
export const findWalls = (walls: Wall[], q: string) => {
  let left = walls, named = false;
  const words = q.toLowerCase().replace(/\bsci fi\b/, "sci-fi").split(/[\s,]+/).filter((x) => x && !NOISE.test(x)).filter((x) => {
    if (/^(live|animated|moving|gifs?)$/.test(x)) left = left.filter((w) => w.live);
    else if (/^(normal|still|static)$/.test(x)) left = left.filter((w) => !w.live);
    else if (x === "4k") left = left.filter((w) => w.wide >= 3840);
    else {
      const shelf = named ? undefined : ORDER.find((s) => SHELVES[s].includes(one(x)) && walls.some((w) => w.group === s)); // the first one only: "dark forest city" is a dark picture
      if (!shelf) return true;
      named = true; left = left.filter((w) => w.group === shelf);
    }
    return false;
  });
  const said = left.map((w) => ({ w, has: `${w.name} ${w.group} ${w.words}`.toLowerCase().split(/[^\p{L}\p{N}-]+/u).map(one) }));
  const whole = said.filter(({ has }) => words.every((x) => has.includes(one(x))));
  const hits = (whole.length ? whole : said.filter(({ has }) => words.every((x) => has.some((h) => h.startsWith(one(x)))))).map(({ w }) => w);
  return hits.length ? hits : walls.filter((w) => w.name.toLowerCase().includes(q.trim().toLowerCase())); // its own title, when a word in it also names a shelf
};
/** The shelves with pictures in them, in order. */
export const groupsOf = (walls: Wall[]) => {
  const rank = (g: string) => (ORDER.includes(g) ? ORDER.indexOf(g) : ORDER.length);
  return [...new Set(walls.map((w) => w.group))].sort((a, b) => rank(a) - rank(b));
};
/** The sorts of wallpaper, each with its own section. Videos later: one more line here, and how to save one (saveWall). */
export const SORTS = [
  { v: "image", label: "Images", is: (w: Wall) => !w.live },
  { v: "gif", label: "GIFs", is: (w: Wall) => !!w.live },
] as const;
export type Sort = (typeof SORTS)[number]["v"];

/** What a picture is for. ratio: wide by high. gif: how high its GIF is, in pixels. */
export const SHAPES = [
  { v: "windows", label: "Windows", ratio: 16 / 9, gif: 720 },
  { v: "mac", label: "Mac", ratio: 16 / 10, gif: 720 },
  { v: "phone", label: "Phone", ratio: 9 / 19.5, gif: 960 },
  { v: "profile", label: "Profile", ratio: 1, gif: 480 },
] as const;
export type Shape = (typeof SHAPES)[number]["v"];
export const shapeOf = (v: Shape) => SHAPES.find((s) => s.v === v)!;
/** How large a GIF is in this shape, in pixels. */
export const gifSize = (v: Shape): [number, number] => { const { ratio, gif } = shapeOf(v); return [Math.round(gif * ratio), gif]; };
/** The shape a search names, if it does. */
export const shapeIn = (q: string): Shape | null => (/\b(phones?|iphone|android|mobile)\b/i.test(q) ? "phone" : /\b(profile|avatars?|pfps?)\b/i.test(q) ? "profile" : /\b(mac|macos|macbook)\b/i.test(q) ? "mac" : /\bwindows\b/i.test(q) ? "windows" : null);
/** The shape to start with: what you're on now. */
export const shapeHere = (): Shape => (/iphone|android.*mobile/i.test(navigator.userAgent) ? "phone" : isMac() ? "mac" : "windows");

/** Where a crop of this shape sits so the subject is in the middle of it, as far as the picture's edges allow: 0 at the left, 1 at the right. */
export function acrossFor(w: Wall, shape: Shape) {
  const part = shapeOf(shape).ratio / (16 / 9);
  return part >= 1 ? .5 : Math.min(1, Math.max(0, (w.focus - part / 2) / (1 - part)));
}

/** A picture in that shape as a JPEG, which every computer, phone and app can open. */
async function jpegFor(whole: Blob, shape: Shape, across: number): Promise<Blob> {
  const img = await createImageBitmap(whole), wide = Math.min(img.width, Math.round(img.height * shapeOf(shape).ratio)), c = document.createElement("canvas");
  c.width = wide; c.height = img.height;
  c.getContext("2d")!.drawImage(img, -Math.round((img.width - wide) * across), 0); img.close();
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", .95));
}

let making: Promise<unknown> = Promise.resolve();
/** Saves one on the device you're on, and says where it went. A live one is saved as a GIF, with `video` as a 4K video; `still` saves its full-size picture instead. */
export async function saveWall(w: Wall, shape: Shape, across = acrossFor(w, shape), still = false, /** a 4K video instead of a GIF, and how far it is while it's made, 0 to 1 */ video?: (part: number) => void): Promise<string> {
  const here = await usePictures.getState().blobOf(w.sha256), no = here ? "" : await mayTake(w.name, wallKey(w.id), w.paid); // on this computer already: it never asks again
  if (no) return no;
  if (isTauri() && isMac()) { // a Mac app's window can't save a file by itself: your browser can
    return invoke("open_link", { url: "https://qloudui.com/app/#/profile" }).then(() => `Your library is open in your browser. Sign in there, and download ${w.name} from it.`, () => "Your browser couldn't be opened. Download it on qloudui.com, from your library.");
  }
  const gif = !!w.live && !still;
  let whole: Blob;
  try { whole = here ?? await wholeOf(w); } catch { return connected() ? `${w.name} couldn't be downloaded. Check your connection and try again.` : notLoaded(w); }
  const made = making.then(async () => (gif && video ? (await import("./wall-video")).videoFor(whole, w.live, shape, across, video) : gif ? (await import("./wall-gif")).gifFor(whole, w.live, shape, across) : jpegFor(whole, shape, across))); // one after the other: a GIF takes a lot of memory while it's made
  making = made.catch(() => {});
  try {
    download(await made, `${w.id}${shape === "windows" ? "" : `-${shape}`}.${gif ? (video ? "mp4" : "gif") : "jpg"}`);
  } catch { return gif && video ? `This browser can't make a 4K video. Get the GIF, or try the newest Chrome or Edge on a computer.` : gif ? `This browser couldn't make the GIF of ${w.name}. Open it to download the still picture.` : `This browser couldn't prepare ${w.name}. Try again, or use another browser.`; }
  first("download");
  const apple = /iphone|ipad/i.test(navigator.userAgent) || (isMac() && navigator.maxTouchPoints > 1); // an iPad says it's a Mac
  return `${w.name} is in your downloads${useOwned.getState().kept[wallKey(w.id)]?.got ? ", and in your library" : ""}.${apple ? " To put it in Photos, open it in the Files app, tap Share, then Save Image." : ""}`;
}
