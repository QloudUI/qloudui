import { invoke, isTauri } from "@tauri-apps/api/core";

/*
 * The few things recipes can ask of the computer, each one a fixed command on the Rust side (src-tauri/src/events.rs and media.rs). Each
 * does nothing on the website, only the keys and opening an app work on a Mac, and none throws: a failure is said once and the rest of the app carries on. Nothing here takes a path
 * or a command from a recipe.
 */
const quietly = (what: string, p: Promise<unknown>) => p.catch((e) => { console.warn(`${what}: ${String(e)}`); });
export const keepAwake = (on: boolean) => isTauri() ? quietly("keep awake", invoke("keep_awake", { on })) : Promise.resolve();
export const setVolume = (v: { level?: number; muted?: boolean }) => isTauri() ? quietly("volume", invoke("volume_set", { level: v.level ?? null, muted: v.muted ?? null })) : Promise.resolve();
export const muteNow = (muted: boolean) => setVolume({ muted });
/** The keys the recipes that are on wait for (a fixed list); the Rust side keeps the launcher's own key apart. */
export const setRecipeKeys = (keys: string[]) => isTauri() ? invoke<void>("set_recipe_keys", { keys }).catch((e) => { console.warn(`hotkeys: ${String(e)}`); }) : Promise.resolve();
export const watchFullscreen = (on: boolean) => isTauri() ? quietly("full screen", invoke("watch_fullscreen", { on })) : Promise.resolve();
export const closeApp = (id: number) => isTauri() ? quietly("close app", invoke("close_app", { id })) : Promise.resolve();
/** Opens the app a person put in a slot: found by name in the list of apps on their own PC, never by anything a recipe says. */
export async function openSlot(name: string | undefined) {
  if (!name || !isTauri()) return;
  try {
    const names = await invoke<string[]>("find_apps"), i = names.findIndex((n) => n === name);
    if (i >= 0) await invoke("open_slot", { i });
  } catch (e) { console.warn(`open app: ${String(e)}`); }
}
/** Events from the Rust side, each for one fixed thing. Returns the way to stop listening. */
export async function listenNative(on: { fullscreen: (b: boolean) => void; hotkey: (keys: string) => void }): Promise<() => void> {
  if (!isTauri()) return () => {};
  const { listen } = await import("@tauri-apps/api/event");
  const off = await Promise.all([listen<boolean>("qloud-fullscreen", (e) => on.fullscreen(e.payload === true)), listen<string>("qloud-hotkey", (e) => on.hotkey(String(e.payload)))]);
  return () => off.forEach((f) => f());
}
/** The names of the apps on this PC, for the three app slots. Empty on the website. */
export async function listApps(): Promise<string[]> {
  if (!isTauri()) return [];
  try { return await invoke<string[]>("find_apps"); } catch { return []; }
}
