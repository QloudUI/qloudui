import { getCurrentWindow } from "@tauri-apps/api/window";

/*
 * Whether this part's window is on the screen. The native side tells a part's page when it puts the window away without a reload
 * (stepping aside for a full-screen app, or Put my old look back) and when it brings it back (src-tauri/src/desk.rs, dock.rs). The
 * parts' timed questions to Windows (open apps, volume, what's playing, how busy the PC is) skip their turn while it's away.
 */
let awake = true, started = false;

export function partAwake(): boolean {
  if (!started) {
    started = true;
    try { getCurrentWindow().listen<boolean>("part-awake", (e) => { awake = e.payload; }).catch(() => {}); } catch { /* not in the app */ }
  }
  return awake && !document.hidden;
}
