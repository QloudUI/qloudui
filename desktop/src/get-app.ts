import { create } from "zustand";
import { isTauri } from "@tauri-apps/api/core";
import { isMac } from "./keys";

/*
 * A web page can't change a desktop, so on the website Apply to my PC offers the app (get-app-dialog.tsx).
 * The installers are the files of the newest release on GitHub, under names that never change (.github/workflows/desktop-release.yml).
 */
export const APPS = {
  windows: { name: "Windows", file: "QloudUI-Windows.exe" },
  mac: { name: "Mac", file: "QloudUI-Mac.dmg" },
} as const;
export const appUrl = (os: keyof typeof APPS) => `https://github.com/QloudUI/qloudui/releases/latest/download/${APPS[os].file}`;

export const useGetApp = create<{ open: boolean }>(() => ({ open: false }));
/** For the Apply buttons: on the website a plain click offers the app; in the app, or to open the page in a new tab, the link works as usual. */
export const offerApp = (e: { preventDefault: () => void; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }) => {
  if (isTauri() || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  // loaded on the click, so a first visit stays light; when it can't load, the link goes where it always went
  void import("./get-app-dialog").then(() => useGetApp.setState({ open: true }), () => { location.hash = "/apply"; });
};
/** The app itself, running on a Mac: there it sets the wallpaper and light or dark, and the rest of the words change with it. */
export const macApp = () => isTauri() && isMac();
