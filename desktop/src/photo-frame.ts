import { useEffect, useState } from "react";
import { create } from "zustand";

/*
 * The Photo Frame's pictures (docs/catalogue-plan.md, section 9). A person picks a folder themselves in Tools (the browser's own folder
 * dialog); up to 24 pictures from it are shrunk to 1280 px and kept on this PC, in this app's own storage. A widget or a recipe never
 * holds a path or a folder name: the Photo Frame widget just shows whatever is kept. Nothing is uploaded. The slideshow changes a picture
 * every 12 seconds, and only while a frame is on screen and the page is visible.
 */
export const MAX_PHOTOS = 24, MAX_SIDE = 1280, MAX_FILE = 12_000_000, EVERY_MS = 12_000;
const KEY = "qloudui.photos";
const memory = new Map<number, Blob>(); // where they live when this computer won't let the app keep files

type Count = { count: number; v: number };
const read = (): Count => { try { const r = JSON.parse(localStorage.getItem(KEY) ?? "null"); return { count: Math.max(0, Math.min(MAX_PHOTOS, Math.floor(Number(r?.count) || 0))), v: Math.floor(Number(r?.v) || 0) }; } catch { return { count: 0, v: 0 }; } };
export const usePhotoCount = create<Count>(() => read());
usePhotoCount.subscribe((s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full: it lasts until the app closes */ } });
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) usePhotoCount.setState(read(), true); });

/* ---------- storage: IndexedDB, with the memory above when there is none ---------- */
const open = (): Promise<IDBDatabase | null> => new Promise((ok) => {
  if (typeof indexedDB === "undefined") return ok(null);
  const r = indexedDB.open("qloudui-frame", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("photos");
  r.onsuccess = () => ok(r.result); r.onerror = () => ok(null);
});
const run = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> => {
  const db = await open();
  if (!db) return undefined;
  return new Promise((ok) => { const tx = db.transaction("photos", mode), req = f(tx.objectStore("photos")); tx.oncomplete = () => { db.close(); ok(req ? (req as IDBRequest<T>).result : undefined); }; tx.onerror = tx.onabort = () => { db.close(); ok(undefined); }; });
};
const put = async (i: number, b: Blob) => { memory.set(i, b); await run("readwrite", (s) => { s.put(b, i); }); };
export const getPhoto = async (i: number): Promise<Blob | null> => (await run<Blob>("readonly", (s) => s.get(i))) ?? memory.get(i) ?? null;

const IMAGE = /^image\/(jpeg|png|webp)$/;
/** Shrink a picture to at most 1280 px on its long side, as JPEG. A window that can't draw keeps the file as it is. */
async function shrink(f: File): Promise<Blob> {
  try {
    if (typeof createImageBitmap !== "function") return f;
    const bmp = await createImageBitmap(f), k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext("2d");
    if (!g) return f;
    g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
    return (await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.82))) ?? f;
  } catch { return f; }
}
/** Keep up to 24 pictures from the files the person picked, in the order they come. Says how many and why some were left. */
export async function keepPhotos(files: File[]): Promise<string> {
  const ok = files.filter((f) => IMAGE.test(f.type) && f.size <= MAX_FILE).sort((a, b) => a.name.localeCompare(b.name)).slice(0, MAX_PHOTOS);
  if (!ok.length) return "No pictures there. A frame shows JPEG, PNG or WebP files up to 12 MB.";
  memory.clear();
  for (const [i, f] of ok.entries()) await put(i, await shrink(f));
  for (let i = ok.length; i < MAX_PHOTOS; i++) await run("readwrite", (s) => { s.delete(i); });
  usePhotoCount.setState((s) => ({ count: ok.length, v: s.v + 1 }));
  return `${ok.length} ${ok.length === 1 ? "picture is" : "pictures are"} in your frame${files.length > ok.length ? `, out of ${files.length} files (the rest weren't pictures, were over 12 MB, or didn't fit)` : ""}.`;
}
export async function clearPhotos() {
  memory.clear();
  for (let i = 0; i < MAX_PHOTOS; i++) await run("readwrite", (s) => { s.delete(i); });
  usePhotoCount.setState((s) => ({ count: 0, v: s.v + 1 }));
}

/** The picture to show now (an object URL), moving to the next every 12 seconds while `on` and the page is visible. null: none kept. */
export function useSlideshow(on: boolean): string | null {
  const { count, v } = usePhotoCount(), [at, setAt] = useState(0), [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!on || count < 2) return;
    const id = setInterval(() => { if (!document.hidden) setAt((n) => n + 1); }, EVERY_MS);
    return () => clearInterval(id);
  }, [on, count]);
  useEffect(() => {
    if (!on || !count) { setUrl(null); return; }
    let here = true, made = "";
    void getPhoto(at % count).then((b) => { if (!here) return; if (b && typeof URL.createObjectURL === "function") { made = URL.createObjectURL(b); setUrl(made); } else setUrl(null); });
    return () => { here = false; if (made) URL.revokeObjectURL(made); };
  }, [on, count, v, at]);
  return url;
}
