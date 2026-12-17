import { create } from "zustand";
import { LIBRARY, wallsIn, type Wall } from "../supabase/functions/_shared/library.ts";
import { keepDrawing, ORDERED } from "./drawings";
import { keepLive } from "./live-fx";
import { assetOf, MAX_PICTURES, usePictures } from "./pictures";

/* The wallpaper library (supabase/functions/_shared/library.ts): free, no account. A picture you use is kept with your own pictures, so it stays when you're offline. */
export type { Wall };
const at = () => (import.meta.env.VITE_LIBRARY_URL as string | undefined) || LIBRARY; // another address only to try it on this computer
export const fullOf = (w: Wall) => `${at()}/${w.id}.webp`;
export const smallOf = (w: Wall) => `${at()}/small/${w.id}.webp`;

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
  try {
    const r = await fetch(`${at()}/${w.id}.webp`, { signal: AbortSignal.timeout(60_000) });
    if (!r.ok) throw new Error(String(r.status));
    const bytes = await r.arrayBuffer(), sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((x) => x.toString(16).padStart(2, "0")).join("");
    if (sha !== w.sha256) throw new Error("not the picture in the list");
    const { lines } = await usePictures.getState().add([new File([bytes], `${w.name}.webp`, { type: "image/webp" })]);
    return mine() ?? lines[0];
  } catch { return `${w.name} couldn't be loaded. Check your connection and try again.`; }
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

/** A picture in the shape of a Mac's screen (16:10), as a JPEG any Mac can use: the middle of the wide one. */
export async function forMac(w: Wall): Promise<Blob> {
  const r = await fetch(fullOf(w), { signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(String(r.status));
  const img = await createImageBitmap(await r.blob()), wide = Math.round(img.height * 1.6), c = document.createElement("canvas");
  c.width = wide; c.height = img.height;
  c.getContext("2d")!.drawImage(img, (img.width - wide) / 2, 0, wide, img.height, 0, 0, wide, img.height); img.close();
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", .93));
}
