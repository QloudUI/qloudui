import { useEffect, useState } from "react";
import { create } from "zustand";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { isMac } from "./keys";
import { LIBRARY, wallsIn, type Wall } from "../supabase/functions/_shared/library.ts";
import { download } from "./bundle";
import { keepDrawing, ORDERED } from "./drawings";
import { keepLive } from "./live-fx";
import { mayTake, useOwned, wallKey } from "./owned";
import { connected, wallFile } from "./community";
import { assetOf, MAX_PICTURES, usePictures } from "./pictures";

/* The wallpaper library (supabase/functions/_shared/library.ts): anyone can look, and downloading one takes a free account (owned.ts). A picture you use is kept with your own pictures, so it stays when you're offline. */
export type { Wall };
const at = () => (import.meta.env.VITE_LIBRARY_URL as string | undefined) || LIBRARY; // another address only to try it on this computer
export const smallOf = (w: Wall) => `${at()}/small/${w.id}.webp`;
/** The picture to show large: 1280 wide, for who is signed in. The small one where that can't be had. Null while it loads. */
export function useLarge(w: Wall) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let on = true, made = "";
    void (connected() ? wallFile(w.id, "mid") : Promise.resolve(null)).then((b) => { if (on) setUrl(b ? (made = URL.createObjectURL(b)) : smallOf(w)); });
    return () => { on = false; if (made) URL.revokeObjectURL(made); };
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
        const r = await fetch(`${at()}/index.json`, { signal: AbortSignal.timeout(15_000) });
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
    return mine() ?? lines[0];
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
const NOISE = /^(wallpapers?|backgrounds?|pictures?|windows|pc|mac|macos|macbook|desktop|for|and|the|themes?)$/;

/**
 * The pictures for a search. A word that names a shelf (anime, cars) keeps to that shelf; "live", "normal" and "4k" say which sort; every
 * other word has to be a word of the picture. Only whole words count, so cat never finds a cathedral, unless nothing fits: then you're still typing.
 */
export const findWalls = (walls: Wall[], q: string) => {
  let left = walls, named = false;
  const words = q.toLowerCase().replace(/\bsci fi\b/, "sci-fi").split(/[\s,]+/).filter((x) => x && !NOISE.test(x)).filter((x) => {
    if (/^(live|animated|moving|gif)$/.test(x)) left = left.filter((w) => w.live);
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
/** Which computer a search names, if it does. */
export const osIn = (q: string) => (/\b(mac|macos|macbook)\b/i.test(q) ? "mac" as const : /\bwindows\b/i.test(q) ? "windows" as const : null);

/**
 * Saves a picture as a file in your downloads, as a JPEG any computer can use: the whole of it, or for a Mac the middle in its screen's
 * shape (16:10). Returns what to say.
 */
export async function saveWall(w: Wall, mac: boolean): Promise<string> {
  const here = await usePictures.getState().blobOf(w.sha256), no = here ? "" : await mayTake(w.name, wallKey(w.id), w.paid); // on this computer already: it never asks again
  if (no) return no;
  if (isTauri() && isMac()) { // a Mac app's window can't save a file by itself: your browser can
    return invoke("open_link", { url: "https://qloudui.com/app/#/profile" }).then(() => `Your library is open in your browser. Sign in there, and download ${w.name} from it.`, () => "Your browser couldn't be opened. Download it on qloudui.com, from your library.");
  }
  try {
    const img = await createImageBitmap(here ?? await wholeOf(w)), wide = mac ? Math.round(img.height * 1.6) : img.width, c = document.createElement("canvas");
    c.width = wide; c.height = img.height;
    c.getContext("2d")!.drawImage(img, (img.width - wide) / 2, 0, wide, img.height, 0, 0, wide, img.height); img.close();
    const b = await new Promise<Blob>((ok, bad) => c.toBlob((x) => (x ? ok(x) : bad(new Error("no picture"))), "image/jpeg", .95));
    download(b, `${w.id}${mac ? "-mac" : ""}.jpg`);
    return `${w.name} is in your downloads${useOwned.getState().kept[wallKey(w.id)]?.got ? ", and in your library" : ""}.`;
  } catch { return connected() ? `${w.name} couldn't be downloaded. Check your connection and try again.` : notLoaded(w); }
}
