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

/** The pictures with every word of a search in them. */
export const findWalls = (walls: Wall[], q: string) => {
  const want = q.toLowerCase().split(/\s+/).filter(Boolean);
  return walls.filter((w) => { const all = `${w.name} ${w.group} ${w.words} ${w.about} ${w.live ? "live animated moving gif" : ""} ${w.wide >= 3840 ? "4k" : ""}`.toLowerCase(); return want.every((x) => all.includes(x)); });
};
/** The library's shelves, in the order people look for them (research/wallpapers.md), and only the ones with pictures in them. */
const ORDER = ["Anime", "Nature", "Cozy", "Space", "Fantasy", "Dark", "City", "Minimal", "Games and retro", "Cars", "Animals", "Places and sport"];
export const inGroup = (w: Wall, group: string) => group === "All" || (group === "Live" ? !!w.live : w.group === group);
export const groupsOf = (walls: Wall[]) => {
  const rank = (g: string) => (ORDER.includes(g) ? ORDER.indexOf(g) : ORDER.length), own = [...new Set(walls.map((w) => w.group))].sort((a, b) => rank(a) - rank(b));
  return ["All", ...(walls.some((w) => w.live) ? ["Live"] : []), ...own];
};
