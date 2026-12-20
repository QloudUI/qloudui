import { invoke, isTauri } from "@tauri-apps/api/core";
import { download } from "./bundle";
import { useCatalogue, rest, topId } from "./catalogue-store";
import { makePack, packOf, packZip, zipName, type PackId } from "./cursor-packs";
import { isMac } from "./keys";
import type { CursorItem } from "./schema/catalogue";

/*
 * Cursor packs on this computer (src-tauri/src/cursors.rs): the app makes the 17 files, Windows gets them as its own pointer, and the
 * pointer from before the first pack is kept, so Stop using brings it back. Anyone else downloads the files with Windows' own installer file.
 */
export const canWear = () => isTauri() && !isMac();
let last: Promise<unknown> = Promise.resolve();
/** One change of the pointer at a time, so two quick presses can't mix two packs. */
const inTurn = <T,>(go: () => Promise<T>): Promise<T> => { const now = last.then(go, go); last = now.catch(() => {}); return now; };
/** Puts a pack on. Empty when it's on, else why not. */
export const wear = (item: CursorItem) => inTurn(() => putOn(item));
async function putOn(item: CursorItem): Promise<string> {
  if (!canWear()) return isMac() ? "A Mac has no setting for a whole set of cursors, so this pack is for Windows. You can try it on its page." : "The QloudUI app for Windows puts it on. Without the app, open its page and download the files for Windows.";
  try {
    const files = await makePack(item.pack);
    if (!files) return "The cursors couldn't be drawn on this computer.";
    for (const f of files) await invoke("cursor_file", f.bytes, { headers: { "x-pack": item.pack, "x-shape": f.shape } });
    await invoke("apply_cursors", { pack: item.pack, name: packOf(item.pack).name });
    return "";
  } catch (e) { return `Your pointer is as it was: ${e instanceof Error ? e.message : String(e)}.`; }
}
const say = async (title: string, text = "") => (await import("./things")).note(title, text);
/** Makes Windows follow the Marketplace after Stop using, Remove, Undo or Redo. */
export async function follow() {
  if (!canWear()) return;
  const s = useCatalogue.getState(), id = topId(s, "cursor"), item = id ? s.items[id]?.item : undefined;
  if (item?.kind === "cursor") { const no = await wear(item); if (no) { rest(id!); await say(no); } return; }
  await inTurn(() => invoke("restore_cursors")).catch((e) => say("Your old pointer didn't come back", `${String(e)}. You can pick one in Windows Settings, Bluetooth & devices, Mouse, Additional mouse settings, Pointers.`));
}
/** Someone may pick another pointer in Windows itself: then no pack is in use here either. */
export async function check() {
  const s = useCatalogue.getState(), id = topId(s, "cursor"), item = id ? s.items[id]?.item : undefined;
  if (!canWear() || item?.kind !== "cursor") return;
  const on = await invoke<string | null>("cursors_on").catch(() => item.pack);
  if (on !== item.pack) rest(id!);
}

export const savePack = async (id: PackId, tell?: (part: number) => void) => download(await packZip(id, tell), zipName(id));
