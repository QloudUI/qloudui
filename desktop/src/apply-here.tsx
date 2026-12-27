import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LOOK_CHANGED } from "./look-guard";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { keepBundle, list, MAX_BUNDLE, packTheme, readBundle, zipOf, type Read } from "./bundle";
import { bringSetup, leaveWaiting, namesIn, setupNow, turnOnWaiting, untouched, useWaiting, wait } from "./setup";
import { read as readCatalogue, useCatalogue } from "./catalogue-store";
import { plainWords } from "./plugins";
import { assetFor } from "./wall-schedule-hook";
import { otherScreens, screenName, useScreenPicks } from "./wall-screens";
import { useSchedule } from "./wall-schedule";
import { useLibrary } from "./library";
import { macApp, offerApp } from "./get-app";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { clicks } from "./click-sounds";
import { ripple } from "./preview-motion";
import { Check, Clock, Dock, Eye, Grid3x3, Image, LayoutGrid, PanelBottom, PenLine, Pill, Search, LockKeyhole, MonitorUp, Palette, SunMoon } from "lucide-react";
import { useOs } from "./computer";
import { byId, forOs } from "./modules";
import { Card, Header } from "./pages";
import { useDraft } from "./theme-state";
import { pictureUrl, usePictures, useWallUrl } from "./pictures";
import { screenPixels } from "./dock-fit";
import { readable } from "./mix";
import { resolve, type TaskbarComponent, type Theme } from "./schema/theme";
import { toJpeg, windowsThemePack } from "./windows-theme";
import { hideDock, savedDock, showDock } from "./dock-window";
import { dockApps, readMyApps, useMyApps, usePinIcons, withApps } from "./my-apps";
import { appleHide, setAppleHide, hideParts, showParts, startOf } from "./part-windows";
import { isMac } from "./keys";
import { hotkeyLoses, hotkeyName } from "./launcher-keys";
import { coverNote, setTidy, tidied, tidyDesktop, tidyOn, untidyDesktop } from "./desk-tidy";
import { hideBar, liveBar, savedBar, showBar } from "./taskbar-window";
import { barHeight, LiveBarCtx, partOf, themeAccent, themeMode } from "./shell-draw";
import { usePast } from "./past";
import { ScreenCtx, type Screen } from "./frame";
import { Preview } from "./preview";
import { reach } from "./reach";
import { first } from "./moments";

/*
 * Apply to this PC (docs/plans/native-apply.md, "How the website hands a theme to the app").
 * The Apply to my PC page shows what changes, then applies the theme you're working on. On the website its button offers the app
 * (get-app-dialog.tsx), with Windows' own theme file as the way to get just the wallpaper and colours without it. In the app it applies directly: plain values go to the Rust side
 * (src-tauri/src/helper.rs). A .crackedui file opened with the app lands here too, checked with the website's own rules (readBundle).
 * What applies today: the wallpaper, light or dark, the accent and the lock screen, and in the app the dock (src/dock-window.tsx).
 * The island, clock and widgets too (src/part-windows.tsx).
 */

type Bytes = Uint8Array<ArrayBuffer>;
type Files = { asset: Theme["assets"][number]; bytes: Bytes }[];
/** What the Rust side gets with the picture's raw bytes: plain choices as headers, nothing else from the theme. */
export function lookHeaders(t: Theme): Record<"x-fit" | "x-windows" | "x-apps" | "x-accent", string> {
  const a = t.system?.appearance;
  return { "x-fit": t.displays[0].wallpaper.fit, "x-windows": a?.windows ?? "", "x-apps": a?.apps ?? "", "x-accent": accentOf(t) ?? "" };
}
/** The Windows accent a theme sets, as "#rrggbb" with a linked colour resolved, or null when it leaves the accent alone. */
export function accentOf(t: Theme) {
  const c = t.system?.accent === undefined ? "" : String(resolve(t, t.system.accent)).toLowerCase();
  return /^#[0-9a-f]{6}$/.test(c) ? c : null; // a link to a token that's gone sends nothing, so the accent is left alone
}

const wallOf = (t: Theme) => t.assets.find((a) => a.id === t.displays[0].wallpaper.asset)!;
const lockOf = (t: Theme) => (t.system?.lockScreen === undefined ? undefined : t.assets.find((a) => a.id === t.system!.lockScreen));

/** A picture's bytes, from the opened file or from this computer. WebP becomes JPEG, which every Windows reads. */
async function pictureBytes(wall: Theme["assets"][number], files: Files = []): Promise<Bytes | null> {
  const carried = files.find((f) => f.asset.sha256 === wall.sha256);
  let pic: Blob;
  if (carried) pic = new Blob([carried.bytes as BlobPart]);
  else {
    const url = pictureUrl(wall, usePictures.getState().urls);
    if (!url) return null;
    pic = await (await fetch(url)).blob();
  }
  if (wall.file.toLowerCase().endsWith(".webp")) pic = await toJpeg(pic);
  return new Uint8Array(await pic.arrayBuffer());
}

/** The pictures picked for the other screens (wall-screens.ts), once the theme's is on all of them. Says what didn't go on. */
async function applyScreens(): Promise<string> {
  const { picks } = useScreenPicks.getState(), said: string[] = [];
  if (!Object.keys(picks).length) return "";
  for (const [i, s] of (await otherScreens()).entries()) {
    if (!picks[s.id]) continue;
    const a = assetFor(picks[s.id]), pic = a && (await pictureBytes(a).catch(() => null));
    if (!pic) { said.push(` ${screenName(i)} shows the main picture: its own isn't on this computer.`); continue; }
    await invoke("apply_screen", pic, { headers: { "x-screen": s.id } }).catch((e) => { said.push(` ${screenName(i)} didn't get its own picture: ${String(e)}.`); });
  }
  return said.join("");
}

/** Apply a theme to Windows from inside the app. Returns what to say. */
export async function applyHere(t: Theme, files?: Files): Promise<string> {
  try { return await applyNow(t, files); } finally { window.dispatchEvent(new Event(LOOK_CHANGED)); } // Look Guard compares with what's on screen now
}
async function applyNow(t: Theme, files?: Files): Promise<string> {
  // what Desktops you loved keeps: a file someone else made loses its apps here too, or switching back to it would bring them in
  const kept = files ? withApps(t, []) : t;
  try {
    const pic = await pictureBytes(wallOf(t), files), lock = macApp() ? undefined : lockOf(t), lockPic = lock ? await pictureBytes(lock, files) : null;
    if (!pic) return `This theme's wallpaper, ${wallOf(t).file}, isn't on this computer. Pick another on the Wallpaper page first.`;
    if (lock && !lockPic) return `This theme's lock screen picture, ${lock.file}, isn't on this computer. Pick another on the Windows look page first.`;
    await invoke("apply_look", pic, { headers: lookHeaders(t) });
    // Windows takes two seconds or more over a lock screen, so it starts now and is waited for at the end. A failure there leaves the rest alone
    const locking = lockPic && invoke<string | null>("apply_lock", lockPic).then((note) => ({ note, failed: "" }), (e) => ({ note: null, failed: String(e) || "no reason given" }));
    const screenSay = await applyScreens();
    // registry read-back is checked on GitHub's Windows machine; whether every window repaints at once isn't seen yet
    const accent = accentOf(t) && !macApp() ? " If the accent hasn't changed everywhere, sign out and back in." : "";
    // a theme file someone else made brings no pinned apps, the same rule as importing one
    // the taskbar first: it takes its strip of the screen, and the dock and the other parts measure the room left
    const barSay = await showBar(t).then(() => "", (e) => ` The taskbar didn't show: ${String(e)}.`);
    const dockSay = screenSay + barSay + await showDock(t, files === undefined).then(() => "", (e) => ` The dock didn't show: ${String(e)}.`)
      + await showParts(t).catch((e) => ` The island, clock and widgets didn't show: ${String(e)}.`);
    // on a Mac: the icons line up now that the parts stand where they stand, and an app drawn over the wallpaper is named
    const macSay = macApp() ? await tidyDesktop(t, savedDock()) + await coverNote() : "";
    const locked = await locking, lockSay = locked?.note ? ` ${locked.note}` : "";
    usePast.getState().applied(kept);
    // the rest is on screen by now, so a lock screen failure says what did change instead of calling the whole apply a failure
    if (locked?.failed) return `Applied ${t.metadata.name}. The lock screen didn't change: ${locked.failed}. Your old look is saved, so you can put it back.${dockSay}${accent}`;
    // on a Mac the app sets only the wallpaper and light or dark: the rest of the theme's look is said, not passed over
    const left = macApp() ? [accentOf(t) && "accent", lockOf(t) && "lock screen"].filter(Boolean).join(" and ") : "";
    return `Applied ${t.metadata.name} to ${macApp() ? "your Mac" : "Windows"}. Your old look is saved, so you can put it back.${left && ` Not changed on a Mac: the ${left}.`}${lockSay}${dockSay}${macSay}${accent}`;
  } catch (e) {
    // part of it may have changed before the error, and the old look is saved first, so undo covers it
    return `${macApp() ? "Your Mac" : "Windows"} didn't take the theme: ${String(e)}.${(await hasOldLook()) ? " Put my old look back undoes anything that changed." : ""}`;
  }
}

/** On the website: download the theme as Windows' own theme file, which Windows applies when it's opened. */
export async function handToWindows(t: Theme): Promise<{ ok: boolean; text: string }> {
  const pack = await windowsThemePack(t);
  if (!pack.ok) return { ok: false, text: pack.reason };
  const url = URL.createObjectURL(pack.blob), a = Object.assign(document.createElement("a"), { href: url, download: pack.name });
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  usePast.getState().applied(t); // shortcut: counts as applied once downloaded; the website can't see whether Windows opened it
  return { ok: true, text: `Downloading ${pack.name}. Open it from your downloads and Windows switches to this theme.` };
}

const savedLook = () => invoke<boolean>("has_old_look").catch(() => false);
/** Whether Put my old look back has anything left to do: the look Windows had, or desktop icons Apply hid. */
export const hasOldLook = async () => isTauri() && ((await savedLook()) || !!localStorage.getItem(ICONS_KEY) || (macApp() && (await tidied())));
export async function restoreHere(): Promise<string> {
  // these go first: they aren't part of what Windows had, so nothing of yours is lost if they fail. What stays is said at the end
  const stuck: string[] = [], gone = (p: Promise<unknown>, what: string) => p.catch(() => { stuck.push(what); });
  let icons = "";
  await Promise.all([gone(hideBar(), "the taskbar"), gone(hideDock(), "the dock"), gone(hideParts(), "the island, clock and widgets"),
    macApp() ? untidyDesktop().catch((e) => { icons += ` Your desktop icons are still lined up: ${String(e).replace(/\.+$/, "")}.`; }) : undefined,
    showIconsAgain().catch(() => { icons += " Your desktop icons are still hidden: press Put my old look back on the Apply to my PC page, or right-click the desktop and pick View, Show desktop icons."; })]);
  const left = (stuck.length ? ` Still on screen: ${stuck.join(", ")}. Closing QloudUI takes ${stuck.length > 1 ? "them" : "it"} away.` : "") + icons;
  try {
    const note = (await savedLook()) ? await invoke<string | null>("restore_look") : null;
    usePast.getState().ownBack(); return `Your old look is back.${note ? ` ${note}` : ""}${left}`;
  } catch (e) { return `Your old look couldn't be put back: ${String(e)}.${left}`; }
  finally { window.dispatchEvent(new Event(LOOK_CHANGED)); }
}

/** Desktop icons Apply hid ("Hide them" in KeepIcons): only the icons, the files stay put. Put my old look back shows them again. */
const ICONS_KEY = "crackedui.icons.hidden";
type Desk = { files: number; shown: boolean };
export const deskState = () => invoke<Desk | null>("desktop_state").catch(() => null);
export async function hideIcons(): Promise<string> {
  try { await invoke("show_desktop_icons", { show: false }); localStorage.setItem(ICONS_KEY, "1"); return " Your desktop icons are hidden. The files are still in your Desktop folder."; }
  catch (e) { return ` The desktop icons didn't hide: ${String(e)}.`; }
}
async function showIconsAgain() {
  if (!localStorage.getItem(ICONS_KEY)) return;
  await invoke("show_desktop_icons", { show: true }); // a failure keeps the note below, so the next undo tries again
  localStorage.removeItem(ICONS_KEY);
}

/** Asked before Apply when the desktop has files on it: keep their icons, or hide them for a clean screen. */
function KeepIcons({ n, pick }: { n: number; pick: (hide: boolean | null) => void }) {
  useEffect(() => {
    const page = document.getElementById("root"), key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); pick(null); } };
    page?.setAttribute("inert", ""); addEventListener("keydown", key, true);
    return () => { page?.removeAttribute("inert"); removeEventListener("keydown", key, true); };
  }, [pick]);
  return createPortal(
    <div className="palette scrim fixed inset-0 z-50 grid place-items-center p-4" onClick={(e) => { if (e.target === e.currentTarget) pick(null); }}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="keep-h" aria-describedby="keep-about"
        className="palette-panel w-full max-w-[440px] rounded-2xl border border-line bg-surface p-5 shadow-[var(--edge),0_40px_100px_-20px_rgba(0,0,0,.6)] backdrop-blur-2xl">
        <h2 id="keep-h" className="font-display text-[18px] font-semibold leading-tight text-ink">Keep your desktop icons?</h2>
        <p id="keep-about" className="mt-1.5 text-body text-ink-2">
          Your desktop has {n === 1 ? "1 file or shortcut" : `${n} files and shortcuts`} on it. Hide them for a clean screen, or keep them with the new theme.
          Hiding moves and deletes nothing, and Put my old look back shows them again.
        </p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => pick(null)}>Cancel</button>
          <button type="button" className="btn btn-secondary" onClick={() => pick(true)}>Hide them</button>
          <button type="button" autoFocus className="btn btn-primary" onClick={() => pick(false)}>Keep them</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** On the website: the design as a .crackedui file for the app to open, with its own files and what else you set up for it (setup.ts). */
export async function helperFile(theme: Theme): Promise<{ name: string; blob: Blob; left: string } | { say: string }> {
  const p = await packTheme(theme), zip = zipOf(p, setupNow());
  if (zip.length > MAX_BUNDLE) return { say: "This design is too big for one file. Use a smaller wallpaper." };
  // pictures of yours outside the theme stay here: only the theme's own go in the file
  const plan = useSchedule.getState(), own = [
    plan.on && plan.slots.some((s) => !assetFor(s.sha, [])) && "the wallpaper timetable's own pictures",
    Object.values(readCatalogue().items).some((x) => x.item.kind === "wallpaper") && "wallpaper packs",
  ].filter((x) => typeof x === "string");
  const left = (own.length ? ` Not in it: ${list(own)}. Add those again in the app.` : "") + (p.lost.length ? ` ${list(p.lost)} ${p.lost.length === 1 ? "isn't" : "aren't"} on this computer, so the app opens it without ${p.lost.length === 1 ? "it" : "them"}.` : "");
  return { name: `${p.t.metadata.id}.crackedui`, blob: new Blob([zip], { type: "application/octet-stream" }), left };
}

/* ---------- the file Windows opened the app with ---------- */

type Opened = { name: string; read: Read; bytes?: Bytes } | null;
let opened: Promise<Opened> | null = null;
/** Back to the theme you're editing: the opened file stays put until another one is opened, so the page offers this. */
const forgetOpened = () => { opened = Promise.resolve(null); };
/** The theme file Windows opened the app with, read and checked once. A file the app refuses says why. */
export function openedTheme(): Promise<Opened> {
  opened ??= !isTauri() ? Promise.resolve(null) : invoke<string | null>("opened_theme").then(
    async (name) => { if (!name) return null; const bytes = new Uint8Array(await invoke<ArrayBuffer>("opened_theme_bytes")); return { name, bytes, read: await readBundle(bytes) }; },
  ).catch((e) => ({ name: "The theme file", read: { ok: false as const, say: `couldn't be opened: ${String(e)}` } }),
  );
  return opened;
}
const OPENED = "crackedui-theme-opened";
const ARRIVED = "qloudui.arrived"; // what the Apply page says once the app has restarted with a design from the website

/** Make an opened design the one you're editing: kept in your themes, its files and what was made with it too. Says what happened. */
async function editOpened(o: NonNullable<Opened>, fresh: boolean): Promise<{ ok: boolean; say: string }> {
  const k = await keepBundle(o.bytes!, o.name), s = k.ok && useLibrary.getState().items.find((x) => x.id === k.id);
  if (!k.ok || !s || !o.read.ok) return { ok: false, say: k.say };
  useDraft.getState().open(s.baseId, s.theme);
  if (o.read.setup) bringSetup(o.read.setup, fresh);
  await invoke("forget_theme").catch(() => {}); forgetOpened();
  const name = s.theme.metadata.name, note = k.say.match(/ Note: .*/)?.[0] ?? "";
  return { ok: true, say: `${o.read.setup && fresh ? `This is ${name}, as you made it on the website.` : `${name} is open for editing, and kept in Themes.${o.read.setup ? " What you added to it on the website came too. Your own layout and switches stay as they are." : ""}`} Change anything you like, or press ${macApp() ? "Apply to my Mac" : "Apply to my PC"}.${note}` };
}

/**
 * Called once at start: a theme file opened with the app goes to this page, now and whenever another one is opened.
 * The first time the app is ever opened, a design from the website becomes the one you're editing straight away: the file the app was
 * opened with, or the one Apply to my PC left in Downloads. Only a file with a setup in it counts, and only in an app nothing was done
 * in yet. It opens for editing: nothing reaches the desktop, and no automation runs, until you say so on the page.
 */
export async function goIfOpened() {
  const show = () => { location.hash = "#/apply"; window.dispatchEvent(new Event(OPENED)); }, fresh = untouched();
  let o = await openedTheme(), found = false;
  if (!o && fresh && (await invoke<boolean>("find_design").catch(() => false))) { opened = null; o = await openedTheme(); found = true; }
  if (o?.read.ok && o.read.setup && fresh && untouched()) { // still: nothing was picked while the file was read
    const done = await editOpened(o, true).catch(() => ({ ok: false, say: "" }));
    if (done.ok) { try { sessionStorage.setItem(ARRIVED, done.say); } catch { /* it opens without the sentence */ } location.hash = "#/apply"; location.reload(); return; } // every store reads what came with it
  }
  if (found) { forgetOpened(); await invoke("forget_theme").catch(() => {}); } else if (o) show();
  const { listen } = await import("@tauri-apps/api/event");
  await listen("theme-opened", () => { opened = null; show(); });
}

const MODE = (t: Theme) => {
  const a = t.system?.appearance;
  if (!a) return "Left as it is";
  return a.windows === a.apps ? (a.windows === "dark" ? "Dark" : "Light") : `${a.windows === "dark" ? "Dark" : "Light"} Windows, ${a.apps} apps`;
};
const FIT = { cover: "fills the screen", contain: "fits inside the screen", center: "centred", tile: "tiled" } as const;
const BG = { cover: "center/cover no-repeat", contain: "center/contain no-repeat", center: "center/auto no-repeat", tile: "0 0/auto repeat" } as const;

/** What the app keeps on the real screen (src/dock-window.tsx, src/part-windows.tsx, src/taskbar-window.tsx). The theme's quick
 *  settings and desktop icons stay in the previews, the launcher waits for its key, and Start for the bar's Start button. */
const ON_SCREEN = new Set(["dock", "clock", "island", "widget", "taskbar"]);
const onScreen = (t: Theme): Theme => ({ ...t, desktop: undefined, shortcuts: undefined, edge: undefined, components: t.components.filter((c) => ON_SCREEN.has(c.type)).map((c) => (c.type === "taskbar" ? liveBar(c) : c)).filter((c) => c.type !== "taskbar" || c.props.items!.length > 0) });
/** This PC's main screen, where everything goes up, and the strip Windows' own taskbar keeps at the bottom of it (0 while it hides
 *  itself), in the px Windows lays windows out in. The theme's bar takes a strip too while it's up, so that one is left out here. */
type Pc = Screen & { below: number };
const USUAL: Pc = { w: 1280, h: 720, below: 48 };
async function readPc(): Promise<Pc> {
  const a = await invoke<{ h: number; sw?: number; sh: number; top: number } | null>("work_area").catch(() => null), up = savedBar(), b = up && partOf(up, "taskbar");
  if (!a?.sw) return USUAL;
  return { w: a.sw, h: a.sh, below: Math.min(Math.max(0, Math.round(a.sh - a.top - a.h - (b?.props.position === "bottom" ? barHeight(up!, b) : 0))), 96) };
}
/** The room the theme's parts get on it, as offsets from the screen's edges. */
function roomOn(t: Theme, s: Pc) {
  const b = partOf(t, "taskbar"), strip = ownBar(t) ? barHeight(t, b!) : 0, top = b?.props.position === "top" ? strip : 0;
  return { w: s.w, h: s.h, top, bottom: (strip ? 0 : s.below) + strip - top }; // with the theme's bar up, Windows' own one hides
}
/** The theme brings a bar of its own that goes up: Windows' taskbar then hides itself, so the screen after Apply has no room kept for it. */
const ownBar = (t: Theme) => { const b = partOf(t, "taskbar"); return !!b && !!liveBar(b).props.items!.length; };

/** The screen after Apply: the theme's own wallpaper, a sketch of the taskbar in light or dark with the accent, and the lock screen beside it.
 *  drawn: in the app, the parts QloudUI puts on screen too, drawn by the Dashboard's own preview, so the two never disagree. */
function AfterApply({ t, urls, lockToo, mac, drawn, screen = USUAL }: { screen?: Pc; t: Theme; urls: Record<string, string>; lockToo: boolean; mac?: boolean; drawn?: boolean }) {
  if (drawn && (ownBar(t) || isMac())) screen = { ...screen, below: 0 }; // Windows' taskbar hides while the theme's bar is up, and a Mac has none: no taskbar drawn under it
  const onBar = useMyApps((s) => s.bar).slice(0, 12), pics = usePinIcons(drawn ? onBar.map((p) => p.path) : []);
  const wall = pictureUrl(wallOf(t), urls), lock = lockToo ? lockOf(t) : undefined, lockUrl = lock ? pictureUrl(lock, urls, true) : null;
  // left as it is: a grey taskbar and an empty tile, so the sketch never shows a change that won't happen
  const mode = t.system?.appearance?.windows, accent = accentOf(t);
  const bar = mode === "light" ? "bg-[#f3f3f3]/85" : mode === "dark" ? "bg-[#202020]/85" : "bg-[#6b7280]/60", dim = mode === "light" ? "bg-black/20" : "bg-white/25";
  const tiles = (
    <>
      <span className={`aspect-square h-[48%] rounded-[24%] ${accent ? "" : `border border-dashed border-white/50`}`} style={accent ? { background: mac ? MAC_ACCENT[macAccent(accent)] : accent } : undefined} />
      {drawn && onBar.length ? onBar.map((p) => (pics[p.path] ? <img key={p.path} src={pics[p.path]} alt="" className="aspect-square h-[52%] object-contain" /> : <span key={p.path} className={`aspect-square h-[42%] rounded-[24%] ${dim}`} />))
        : [0, 1, 2, 3].map((i) => <span key={i} className={`aspect-square h-[42%] rounded-[24%] ${dim}`} />)}
    </>
  );
  const missing = !wall && <p className="absolute inset-0 grid place-items-center px-6 text-center text-body text-white/70">This theme's wallpaper isn't on this computer.</p>;
  return (
    <figure data-after className="m-0">
      <div className={`relative ${lockUrl ? "pb-6 pr-6" : ""}`}>
        {drawn || !mac ? (
          <div className="relative overflow-hidden rounded-[10px] shadow-[var(--edge),0_30px_60px_-30px_rgba(0,0,0,.6)]">
            {drawn ? <ScreenCtx.Provider value={screen}><LiveBarCtx.Provider value={{}}><Preview t={onScreen(t)} os="windows" below={screen.below} /></LiveBarCtx.Provider></ScreenCtx.Provider>
              : <Preview t={t} os="windows" /> /* the website: the whole theme, as the Studio draws it */}
            {missing}
            {screen.below > 0 && <div aria-hidden data-windows-taskbar="" className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-[0.7%] backdrop-blur-md ${bar}`} style={{ height: `${(screen.below / screen.h) * 100}%` }}>{tiles}</div>}
          </div>
        ) : (
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-black shadow-[var(--edge),0_30px_60px_-30px_rgba(0,0,0,.6)]"
            style={wall ? { background: `#000 url(${JSON.stringify(wall)}) ${BG[t.displays[0].wallpaper.fit]}` } : undefined}>
            {missing}
            {mac && <div aria-hidden className={`absolute inset-x-0 top-0 h-[4%] backdrop-blur-md ${bar}`} />}
            <div aria-hidden className={`absolute bottom-0 flex h-[9%] items-center justify-center gap-[1.4%] backdrop-blur-md ${bar} ${mac ? "inset-x-[30%] bottom-[2%] rounded-[1.2vw] px-[1%]" : "inset-x-0"}`}>{tiles}</div>
          </div>
        )}
        {lockUrl && (
          <div className="absolute bottom-0 right-0 aspect-[16/10] w-[36%] overflow-hidden rounded-lg border-2 border-bg shadow-[0_16px_40px_-12px_rgba(0,0,0,.7)]" style={{ background: `#000 url(${JSON.stringify(lockUrl)}) center/cover no-repeat` }}>
            <span aria-hidden className="absolute inset-x-0 top-[18%] text-center font-display text-[clamp(14px,2.4vw,26px)] font-semibold text-white [text-shadow:0_1px_8px_rgba(0,0,0,.5)]">14:45</span>
          </div>
        )}
      </div>
      <figcaption className="mt-2 text-caption text-ink-3">{mac ? "Your Mac after the steps. The menu bar and Dock are a sketch; your Mac draws its own." : `Your screen after Apply${lockUrl ? ", with the lock screen beside it" : ""}.${drawn && partOf(t, "clock") ? " The clock shows the time now." : ""}${!drawn ? " The whole theme, as in the Studio. The QloudUI app puts the parts in the list on your desktop." : screen.below > 0 ? " The bar at the very bottom is Windows' own taskbar, drawn as a sketch." : ""}`}</figcaption>
    </figure>
  );
}

/** The accent colours a Mac offers in System Settings, Appearance, as Apple draws them in light mode. */
export const MAC_ACCENT = { Blue: "#007aff", Purple: "#a550a7", Pink: "#f74f9e", Red: "#ff5257", Orange: "#f7821b", Yellow: "#ffc600", Green: "#62ba46", Graphite: "#8c8c8c" } as const;
type MacAccent = keyof typeof MAC_ACCENT;
const hsl = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const hue = d === 0 ? 0 : max === r ? 60 * (((g - b) / d + 6) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return { hue, sat, l };
};
/** The Mac accent nearest a colour: the closest hue, or Graphite for a grey. A Mac can't take any other colour. */
export function macAccent(hex: string): MacAccent {
  const { hue, sat, l } = hsl(hex);
  if (sat < 0.15 || l > 0.93 || l < 0.07) return "Graphite"; // near white or black reads as grey, however saturated its tint
  const away = (a: number) => Math.min(Math.abs(a - hue), 360 - Math.abs(a - hue));
  return (Object.keys(MAC_ACCENT) as MacAccent[]).filter((k) => k !== "Graphite").sort((a, b) => away(hsl(MAC_ACCENT[a]).hue) - away(hsl(MAC_ACCENT[b]).hue))[0];
}
/** A Mac has one light or dark setting for everything: the theme's Windows one, which the taskbar and Start follow. */
const macMode = (t: Theme) => { const m = t.system?.appearance?.windows; return m === "dark" ? "Dark" : m === "light" ? "Light" : null; };

const STEPS = ["Download the theme file", "Open it from your downloads", "Windows switches to your theme"];

/** What the dock row says, from the dock as Apply puts it up (withPins), so your taskbar's apps count too. */
function dockWords(t: Theme, shown: Theme, opened: boolean) {
  const d = t.components.find((c) => c.type === "dock"), s = shown.components.find((c) => c.type === "dock");
  if (d?.type !== "dock" || s?.type !== "dock") return "This theme has none";
  const n = s.props.pinned.length, apps = n === 1 ? "opens 1 app" : `opens ${n} apps`;
  if (!n) return isMac() ? "Stays away until an app is in your Dock, or you add one in Studio" : "Stays away until an app is pinned to your taskbar"; // an empty dock is never put up (showDock)
  return `On top of your windows, ${apps}${opened && d.props.pinned.length ? ", not the file's own" : ""}${d.props.magnify ? ", grows under the pointer" : ""}`;
}

/** What the island row says. On your PC it shows the battery, what's playing and the volume as Windows reports them. */
function islandWords(t: Theme) {
  const i = t.components.find((c) => c.type === "island");
  if (i?.type !== "island") return "This theme has none";
  return "On top of your windows";
}

/** What the launcher row says: its hotkey, and where its web search goes. */
/** What the taskbar row says: where the bar goes, and that its apps are real (taskbar-window.tsx). */
function barWords(b: TaskbarComponent) {
  const has = liveBar(b).props.items!;
  return has.length ? `Along the ${b.props.position}${has.includes("apps") ? ", with the apps you have open" : ""}. ${isMac() ? "Apple's menu bar and Dock hide" : "Windows' own taskbar hides itself"} while it's up` : "It's empty, so it isn't put up";
}
function launcherWords(t: Theme) {
  const l = t.components.find((c) => c.type === "launcher");
  if (l?.type !== "launcher") return "This theme has none";
  // the key is taken from every app while QloudUI is open: say what that costs
  const loses = hotkeyLoses(l.props.hotkey);
  return `${hotkeyName(l.props.hotkey)} finds the apps ${isMac() ? "on your Mac" : "in your Start menu"}${l.props.webSearch ? " and searches the web with Bing" : ""}${loses ? `. While QloudUI is open, it stops ${loses}` : ""}`;
}

/** What the clock and widgets row says. */
function deskWords(t: Theme) {
  const clock = t.components.some((c) => c.type === "clock"), n = t.components.filter((c) => c.type === "widget" && c.props.kind !== "picture").length;
  if (!clock && !n) return "This theme has none";
  const what = [clock && "the clock", n && (n === 1 ? "1 widget" : `${n} widgets`)].filter(Boolean).join(" and ");
  return `${what[0].toUpperCase()}${what.slice(1)}, on the desktop under your windows`;
}

/** On a Mac: a browser can't change the Mac's settings, so it hands over the wallpaper and says the two places to set the rest. */
function MacApply({ t, urls }: { t: Theme; urls: Record<string, string> }) {
  const [said, setSaid] = useState({ text: "", n: 0 }), [got, setGot] = useState(false), accent = accentOf(t), mode = macMode(t), wall = wallOf(t);
  useEffect(() => { setGot(false); setSaid({ text: "", n: 0 }); }, [t]);
  const say = (text: string) => setSaid((x) => ({ text, n: x.n + 1 }));
  const download = async () => {
    if (!usePictures.getState().ready) return say("Your pictures are still loading. Try again in a moment.");
    const url = pictureUrl(wall, urls);
    if (!url) return say(`This theme's wallpaper, ${wall.file}, isn't on this computer. Pick another on the Wallpaper page first.`);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const name = `${SAFE_NAME.test(t.metadata.id) ? t.metadata.id : "crackedui"}-wallpaper.${wall.file.split(".").pop()!.toLowerCase()}`;
      const href = URL.createObjectURL(await res.blob()), a = Object.assign(document.createElement("a"), { href, download: name });
      a.click(); setTimeout(() => URL.revokeObjectURL(href), 1000);
      setGot(true); say(`Downloading ${name}. Now follow the steps below.`);
    } catch { say("The wallpaper couldn't be read. Try again, or pick it again on the Wallpaper page."); }
  };
  const look = [mode && `choose ${mode}`, accent && `pick the ${macAccent(accent)} accent`].filter(Boolean).join(" and ");
  const steps = ["Download the wallpaper", `In System Settings, open Wallpaper, choose Add Photo, pick it from your Downloads and set it to ${MAC_FIT[t.displays[0].wallpaper.fit]}`, ...(look ? [`Open Appearance and ${look}`] : [])];
  const row = (icon: ReactNode, label: string, value: ReactNode, offer?: ReactNode) => (
    <li className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface-2">{icon}</span>
      <span className="min-w-0"><span className="block text-caption text-ink-3">{label}</span><span aria-live={offer === undefined ? undefined : "polite"} className="block text-body text-ink [overflow-wrap:anywhere]">{value}</span>{offer}</span>
    </li>
  );
  const pic = pictureUrl(wall, urls, true);
  return (
    <div className="grid items-start gap-8 min-[900px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <AfterApply t={t} urls={urls} lockToo={false} mac />
      <section aria-labelledby="apply-name">
        <h2 id="apply-name" className="font-display text-heading font-semibold leading-tight tracking-[-0.01em] text-ink [overflow-wrap:anywhere]">{t.metadata.name}</h2>
        <p className="mt-1 text-body text-ink-2">What changes on your Mac:</p>
        <ul className="mt-3 rounded-xl border border-line bg-surface px-3 shadow-[var(--edge)]">
          {row(pic ? <img src={pic} alt="" className="size-full object-cover" /> : <Image size={16} aria-hidden className="text-ink-3" />, "Wallpaper", `${wall.file}, also on the lock screen`)}
          {row(<SunMoon size={16} aria-hidden className="text-ink-2" />, "Light or dark", mode ?? "Left as it is", modeOffer(t))}
          {row(accent ? <span aria-hidden className="size-4 rounded-full" style={{ background: MAC_ACCENT[macAccent(accent)] }} /> : <Palette size={16} aria-hidden className="text-ink-3" />, "Accent",
            accent ? `${macAccent(accent)}, the nearest of the Mac's eight` : "Left as it is", accentOffer(t))}
          {row(<Dock size={16} aria-hidden className="text-ink-2" />, "Widgets and the rest", "Need the QloudUI app")}
        </ul>
        <button type="button" data-apply-main aria-haspopup="dialog" className="btn btn-primary mt-5 w-full justify-center" onClick={offerApp}>
          <MonitorUp size={16} aria-hidden /> Apply to my Mac
        </button>
        <h3 className="mt-6 text-body font-semibold text-ink-2">Without the app</h3>
        <p className="mt-1 text-body text-ink-2">Set the wallpaper, light or dark and the accent yourself, in a few short steps.</p>
        <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={download}>Download the wallpaper</button>
        <p role="status" className={`text-body text-ink [overflow-wrap:anywhere] ${said.text ? "mt-3" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
        <ol className="mt-5 space-y-2" aria-label="How it reaches your Mac">
          {steps.map((step, i) => {
            const done = got && i === 0;
            return (
              <li key={step} className={`flex items-start gap-2.5 text-body ${done ? "text-ink" : "text-ink-2"}`}>
                <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full border text-caption font-semibold ${done ? "border-accent bg-accent text-bg" : "border-line text-ink-3"}`}>{done ? <Check size={13} /> : i + 1}</span>
                <span className="pt-0.5">{step}{done && <span className="sr-only"> (done)</span>}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-caption text-ink-3">A Mac doesn't let a web page change its settings, so these last steps are yours. Your old wallpaper stays under Wallpaper in System Settings if you want it back.</p>
      </section>
    </div>
  );
}
const SAFE_NAME = /^[a-z0-9-]{1,64}$/;
/** The theme's fit as macOS names it under Wallpaper. */
const MAC_FIT = { cover: "Fill Screen", contain: "Fit to Screen", center: "Centre", tile: "Tile" } as const;

/*
 * Quick edit's accent colours the dock, and Windows' (or the Mac's) accent and light or dark are their own settings, so
 * "Left as it is" read as a change being lost. When the theme leaves them alone, the row offers the theme's own.
 */
const setThemeAccent = () => useDraft.getState().edit((d) => { d.system = { ...d.system, accent: themeAccent(d) }; });
const setThemeMode = () => useDraft.getState().edit((d) => { const m = themeMode(d); if (m) d.system = { ...d.system, appearance: { windows: m, apps: m } }; });
/** Used, the offer goes; the row's value says the change (it's a live region) and focus moves on to the page's main button. */
function Offer({ run, children }: { run: () => void; children: ReactNode }) {
  return <button type="button" className="mt-0.5 block text-left text-body text-accent underline" onClick={() => { run(); requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-apply-main]")?.focus()); }}>{children}</button>;
}
const modeOffer = (t: Theme) => (!t.system?.appearance && themeMode(t) ? <Offer run={setThemeMode}>Use {themeMode(t)}, like my theme</Offer> : undefined);
const accentOffer = (t: Theme) => (t.system?.accent === undefined ? <Offer run={setThemeAccent}>Use my theme's accent</Offer> : undefined);

/** An opened design's own pictures show in the preview while its page is open, before anything is kept: without this the preview says
 *  its wallpaper isn't on this computer, though Apply takes it straight from the file. */
export function usePicturesOf(files: { asset: Theme["assets"][number]; bytes: Uint8Array<ArrayBuffer> }[] | undefined) {
  useEffect(() => {
    const here = usePictures.getState().urls, mine = (files ?? []).filter((f) => f.asset.kind === "image" && !here[f.asset.sha256]).map((f) => [f.asset.sha256, URL.createObjectURL(new Blob([f.bytes]))] as const);
    if (!mine.length) return;
    usePictures.setState((s) => ({ urls: { ...s.urls, ...Object.fromEntries(mine) } }));
    return () => {
      // one kept since (Edit this design) has an address of its own by now, which stays
      usePictures.setState((s) => { const urls = { ...s.urls }; for (const [sha, u] of mine) if (urls[sha] === u) delete urls[sha]; return { urls }; });
      for (const [, u] of mine) URL.revokeObjectURL(u);
    };
  }, [files]);
}

/** The first Apply on a Mac stands still until the person answers macOS' question, which may sit behind another window; unanswered, it
 *  counts as a no after two minutes. Shown only when Apply takes longer than it does without the question. */
export function AllowHint() {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSlow(true), 3000); return () => clearTimeout(t); }, []);
  return <p role="status" className={slow ? "mt-3 text-body text-ink" : "sr-only"}>{slow && "Your Mac may be asking if QloudUI can control System Events or Finder. Choose Allow, and your theme goes up. The question can be behind another window."}</p>;
}
/** Automations that came with a design: what each one does, and nothing runs until you turn them on. */
function Waiting({ busy }: { busy: boolean }) {
  const items = useWaiting((s) => s.list), [said, setSaid] = useState(""), n = items.length;
  const done = (text: string, fn: () => void) => { fn(); setSaid(text); document.querySelector<HTMLElement>("[data-apply-main]")?.focus(); };
  return (
    <>
      {n > 0 && (
        <section aria-labelledby="waiting-h" className="my-3 rounded-xl border border-line bg-surface p-3 shadow-[var(--edge)]">
          <h3 id="waiting-h" className="text-body font-semibold text-ink">{n === 1 ? "1 automation came with it, still off" : `${n} automations came with it, still off`}</h3>
          <ul className="mt-1.5 max-h-56 space-y-1.5 overflow-y-auto">{items.map((x) => <li key={x.entry.id} className="text-body text-ink-2 [overflow-wrap:anywhere]"><b className="font-medium text-ink">{x.item.name}.</b> {x.item.kind === "plugin" && plainWords(x.item)}</li>)}</ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => done(n === 1 ? "The automation is on. You can remove it under Plugins." : "The automations are on. You can remove them under Plugins.", turnOnWaiting)}>Turn {n === 1 ? "it" : "them"} on</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => done("Left out.", leaveWaiting)}>Leave {n === 1 ? "it" : "them"} out</button>
          </div>
        </section>
      )}
      <p role="status" className={said ? "my-2 text-body text-ink" : "sr-only"}>{said}</p>
    </>
  );
}

export function ApplyHerePage() {
  const [apple, setApple] = useState(appleHide); // a Mac's own widgets: hidden while the theme's are up, or kept
  const [tidy, setTidyOn] = useState(tidyOn); // a Mac's desktop icons: lined up by Apply, or left where they are
  const app = isTauri(), mac = !app && useOs() === "mac", onMac = macApp(), draft = useDraft((s) => s.draft), urls = usePictures((s) => s.urls);
  const [file, setFile] = useState<Opened | undefined>(app ? undefined : null);
  const [said, setSaid] = useState({ text: "", n: 0 }), [saved, setSaved] = useState(false), [busy, setBusy] = useState(false), [canUndo, setCanUndo] = useState(false);
  const mine = useMyApps(), [ask, setAsk] = useState(0), [pc, setPc] = useState(USUAL);
  const [arrived, setArrived] = useState(() => { try { return (app && sessionStorage.getItem(ARRIVED)) || ""; } catch { return ""; } });
  useEffect(() => { try { sessionStorage.removeItem(ARRIVED); } catch { /* blocked storage */ } }, []); // said once
  const readAgain = () => Promise.all([readMyApps(), readPc().then(setPc)]);
  useEffect(() => { if (app) readAgain(); }, [app]);
  // the wallpaper at a tenth of the size, so anything hard to read on it is fixed before it reaches the screen (readable, the Mix page's fix)
  usePicturesOf(file?.read?.ok ? file.read.files : undefined);
  const raw = file ? (file.read?.ok ? file.read.theme : null) : draft, wallUrl = useWallUrl(raw ?? draft), [seen, setSeen] = useState<{ key: string; px: ImageData | null } | null>(null);
  const pxKey = raw && JSON.stringify([app && roomOn(raw, pc), wallUrl, raw.displays[0].wallpaper.fit, raw.designTokens.color.background]);
  useEffect(() => {
    if (!app || !raw) return;
    let live = true;
    // the picture itself or nothing: measured against a stand-in colour, a fix would be a guess
    screenPixels(raw, wallUrl, true, roomOn(raw, pc)).then((p) => live && setSeen({ key: pxKey!, px: p }), () => {});
    return () => { live = false; };
  }, [app, pxKey]); // eslint-disable-line react-hooks/exhaustive-deps -- pxKey holds everything the pixels depend on
  useEffect(() => {
    if (!app) return;
    const load = (e?: Event) => { setSaid({ text: "", n: 0 }); if (e) setArrived(""); openedTheme().then(setFile, () => setFile(null)); hasOldLook().then(setCanUndo); };
    load();
    window.addEventListener(OPENED, load);
    return () => window.removeEventListener(OPENED, load);
  }, [app]);
  useEffect(() => setSaved(false), [draft]); // a changed theme hasn't been saved yet
  const [up, setUp] = useState(false); // the look just went onto the real desktop, which this window covers
  const act = async (fn: () => Promise<string>) => { setBusy(true); setUp(false); const text = await fn(); setSaid((x) => ({ text, n: x.n + 1 })); if (app) { setCanUndo(await hasOldLook()); await readAgain(); } setBusy(false); };
  const r = file?.read, t = file ? (r?.ok ? r.theme : null) : draft;
  const px = seen?.key === pxKey ? seen.px : null; // never an older wallpaper's pixels for this theme
  const fixedT = useMemo(() => (t && px ? readable(t, px, roomOn(t, pc)) : null), [t, px, pc]); // in the app only: nothing is read on the website
  const go = (hide: boolean) => act(async () => {
    if (app) {
      // a design from the website goes up with the looks and widgets made for it; if it doesn't go up, they go again
      const before = useCatalogue.getState(), waited = useWaiting.getState().list;
      if (file && r?.ok && r.setup) bringSetup(r.setup, false);
      // every Apply fixes what would be hard to read on this wallpaper, so nobody has to fix it by hand: only those parts' own colours change
      const now = fixedT ? null : await screenPixels(t!, wallUrl, true, roomOn(t!, pc)).catch(() => null);
      const fix = fixedT ?? (now ? readable(t!, now, roomOn(t!, pc)) : { t: t!, fixed: [] as string[] });
      const say = await applyHere(fix.t, r?.ok ? r.files : undefined), ok = say.startsWith("Applied");
      if (!ok) { useCatalogue.setState(before, true); if (file) wait(waited); }
      if (ok) { // it lands: two rings on the picture of your screen, and the way to the real one
        setUp(true); clicks.play("drop"); first("apply");
        const shot = document.querySelector<HTMLElement>("[data-after] > div > div");
        if (shot) { ripple(shot, 50, 50); ripple(shot, 50, 50, 140); }
      }
      const tuned = ok && fix.fixed.length ? ` So it reads well on this wallpaper: ${fix.fixed.map((d) => d[0].toLowerCase() + d.slice(1)).join(", ")}.` : "";
      return say + tuned + (hide && ok ? await hideIcons() : ""); // a failed apply leaves the icons alone
    }
    const say = await handToWindows(t!);
    setSaved(say.ok); return say.text;
  });
  const edit = async () => {
    setBusy(true);
    const done = await editOpened(file!, false).catch(() => ({ ok: false, say: "That design couldn't be opened for editing. Nothing was changed." }));
    if (done.ok) { setFile(null); setSaid({ text: "", n: 0 }); setArrived(done.say); } else setSaid((x) => ({ text: done.say, n: x.n + 1 }));
    setBusy(false);
  };
  // in the app, a desktop with files on it asks first: keep their icons, or hide them for a clean screen
  const apply = async () => {
    const d = app ? await deskState() : null;
    if (d?.shown && d.files > 0) setAsk(d.files); else go(false);
  };
  const picked = (hide: boolean | null) => {
    setAsk(0); requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-apply-main]")?.focus()); // back where the question came from
    if (hide !== null) go(hide);
  };
  const ownWidgets = !!t?.components.some((c) => c.type === "widget" && c.props.kind !== "picture");
  const lock = t && lockOf(t), accent = t && accentOf(t), shown = t && app ? withApps(fixedT?.t ?? t, dockApps(t, !file, mine).apps) : t; // the dock as Apply puts it up, colours fixed
  const row = (icon: ReactNode, label: string, value: ReactNode, offer?: ReactNode) => (
    <li className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface-2">{icon}</span>
      <span className="min-w-0"><span className="block text-caption text-ink-3">{label}</span><span aria-live={offer === undefined ? undefined : "polite"} className="block text-body text-ink [overflow-wrap:anywhere]">{value}</span>{offer}</span>
    </li>
  );
  const thumb = (a: Theme["assets"][number]) => { const u = pictureUrl(a, urls, true); return u ? <img src={u} alt="" className="size-full object-cover" /> : <Image size={16} aria-hidden className="text-ink-3" />; };
  return (
    <>
      <Header m={byId("apply")!}><p className="mt-0.5 text-ink-2">{forOs(byId("apply")!, mac || onMac ? "mac" : "windows").about}</p></Header>
      <div className="max-w-5xl px-8 py-6">
        {mac && t ? (
          <MacApply t={t} urls={urls} />
        ) : file === undefined ? (
          <p className="text-body text-ink-2">Opening the theme…</p>
        ) : !t ? (
          <Card title={`${file!.name} can't be applied`}>
            <p className="text-body text-ink-2">It {r?.ok === false ? r.say : "couldn't be read"}. Nothing was changed.</p>
            <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => { forgetOpened(); setFile(null); }}>Apply the theme I'm editing</button>
          </Card>
        ) : (
          <div className="grid items-start gap-8 min-[900px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            {/* what it will look like and the button for it, in view the whole time the list beside them scrolls */}
            <div className="min-[900px]:sticky min-[900px]:top-5">
            <AfterApply t={shown!} urls={urls} lockToo={app} drawn={app} screen={pc} />
            <section aria-labelledby="apply-name" className="mt-5">
              <h2 id="apply-name" className="font-display text-heading font-semibold leading-tight tracking-[-0.01em] text-ink [overflow-wrap:anywhere]">{t.metadata.name}</h2>
              {file && (
                <p className="mt-1 text-body text-ink-2 [overflow-wrap:anywhere]">
                  From {file.name}, the file you opened. <button type="button" className="text-accent underline" onClick={() => { forgetOpened(); setFile(null); setSaid({ text: "", n: 0 }); }}>Apply the theme I'm editing instead</button>
                </p>
              )}
              {file && r?.ok && <button type="button" className="btn btn-secondary btn-sm mt-2" disabled={busy} onClick={edit}><PenLine size={14} aria-hidden /> Edit this design</button>}
              {file && r?.ok && r.setup && namesIn(r.setup).length > 0 && <p className="mt-2 text-body text-ink-2 [overflow-wrap:anywhere]">It also adds {list(namesIn(r.setup))}. You can remove {namesIn(r.setup).length === 1 ? "it" : "them"} in the Marketplace, under Downloaded.</p>}
              <p role="status" className={arrived ? "mt-1 text-body text-ink [overflow-wrap:anywhere]" : "sr-only"}>{arrived}</p>
              {app && <Waiting busy={busy} />}
              <button type="button" data-apply-main aria-haspopup={app ? undefined : "dialog"} className="btn btn-primary mt-4 w-full justify-center" disabled={busy} onClick={app ? apply : offerApp}>
                <MonitorUp size={16} aria-hidden /> {busy && app ? "Applying…" : onMac ? "Apply to my Mac" : "Apply to my PC"}
              </button>
              {onMac && busy && <AllowHint />}
              {!app && <>
                <h3 className="mt-6 text-body font-semibold text-ink-2">Without the app</h3>
                <p className="mt-1 text-body text-ink-2">Windows' own theme file sets just the wallpaper, light or dark and the accent.</p>
                <button type="button" className="btn btn-secondary btn-sm mt-3" disabled={busy} onClick={() => go(false)}>Download the theme file</button>
              </>}
              {ask > 0 && <KeepIcons n={ask} pick={picked} />}
              <p role="status" className={`text-body text-ink [overflow-wrap:anywhere] ${said.text ? "mt-3" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
              {up && !busy && <button type="button" data-see className="btn btn-secondary swap-in mt-3" onClick={() => void getCurrentWindow().minimize().catch(() => {})}><Eye size={16} aria-hidden /> Hide this window to see it</button>}
              {!app && (
                <ol className="mt-5 space-y-2" aria-label="How it reaches Windows">
                  {STEPS.map((step, i) => {
                    const done = saved && i === 0;
                    return (
                      <li key={step} className={`flex items-center gap-2.5 text-body ${done ? "text-ink" : "text-ink-2"}`}>
                        <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full border text-caption font-semibold ${done ? "border-accent bg-accent text-bg" : "border-line text-ink-3"}`}>{done ? <Check size={13} /> : i + 1}</span>
                        {step}{done && <span className="sr-only"> (done)</span>}
                      </li>
                    );
                  })}
                </ol>
              )}
              {!app && <p className="mt-4 text-caption text-ink-3">Want to keep your current look? Before you open the file, save it in Windows Settings, then Personalisation, then Themes. You can switch back to it there.</p>}
              {app && canUndo && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => act(restoreHere)}>Put my old look back</button>
                  <span className="text-caption text-ink-3">Returns the wallpaper{onMac ? " and light or dark" : ", light or dark, accent and lock screen picture"} you had before the first apply, and takes away what QloudUI drew on your screen.</span>
                </div>
              )}
            </section>
            </div>
            <section aria-labelledby="apply-what">
              <h3 id="apply-what" className="text-body font-semibold text-ink-2">What changes on this {onMac ? "Mac" : "PC"}</h3>
              <ul className="mt-3 rounded-xl border border-line bg-surface px-3 shadow-[var(--edge)]">
                {row(thumb(wallOf(t)), "Wallpaper", onMac ? wallOf(t).file : `${wallOf(t).file}, ${FIT[t.displays[0].wallpaper.fit]}`)}
                {row(<SunMoon size={16} aria-hidden className="text-ink-2" />, "Light or dark", onMac ? macMode(t) ?? "Left as it is" : MODE(t), file ? undefined : modeOffer(t))}
                {row(accent ? <span aria-hidden className="size-4 rounded-full" style={{ background: accent }} /> : <Palette size={16} aria-hidden className="text-ink-3" />, "Accent", accent && onMac ? `Pick ${macAccent(accent)} in System Settings, Appearance. Your Mac keeps that one to itself` : accent ?? "Left as it is", file ? undefined : accentOffer(t))}
                {row(lock ? thumb(lock) : <LockKeyhole size={16} aria-hidden className="text-ink-3" />, "Lock screen", onMac ? "Shows the wallpaper" : !lock ? "Left as it is" : app ? lock.file : "Needs the QloudUI app, so it stays as it is")}
                {row(<Dock size={16} aria-hidden className="text-ink-2" />, "Dock", !app ? "Needs the QloudUI app" : dockWords(t, shown!, !!file))}
                {row(<Pill size={16} aria-hidden className="text-ink-2" />, "Island", !app ? "Needs the QloudUI app" : islandWords(t))}
                {row(<Clock size={16} aria-hidden className="text-ink-2" />, "Clock and widgets", !app ? "Needs the QloudUI app" : `${deskWords(t)}${onMac && ownWidgets ? `. Apple's own widgets ${apple ? "hide while these are up, and come back after" : "stay too"}` : ""}`,
                  onMac && ownWidgets && <button type="button" className="mt-0.5 block text-left text-body text-accent underline" onClick={() => { setAppleHide(!apple); setApple(!apple); }}>{apple ? "Keep Apple's widgets too" : "Hide Apple's widgets"}</button>)}
                {row(<Search size={16} aria-hidden className="text-ink-2" />, "Launcher", !app ? "Needs the QloudUI app" : launcherWords(t))}
                {onMac && row(<Grid3x3 size={16} aria-hidden className="text-ink-2" />, "Desktop icons", tidy ? "Lined up on the right, clear of the clock and the dock" : "Left where they are",
                  <button type="button" className="mt-0.5 block text-left text-body text-accent underline" onClick={() => { setTidy(!tidy); setTidyOn(!tidy); }}>{tidy ? "Leave them where they are" : "Line them up"}</button>)}
                {partOf(t, "taskbar") && row(<PanelBottom size={16} aria-hidden className="text-ink-2" />, "Taskbar", !app ? "Needs the QloudUI app" : barWords(partOf(t, "taskbar")!))}
                {partOf(t, "start") && !isMac() && row(<LayoutGrid size={16} aria-hidden className="text-ink-2" />, "Start panel", !app ? "Needs the QloudUI app" : startOf(t) ? "Opens from the taskbar's Start button, with your apps. The Windows key still opens Windows' own" : "Stays away: the theme has no taskbar with a Start button to open it")}
              </ul>
              {(() => { const r = reach(t, onMac || mac ? "mac" : "windows"); return (r.say || r.notes.length > 0) && <div data-reach className="mt-3 text-body text-ink-2 [overflow-wrap:anywhere]">{r.say && <p>{r.say}</p>}{r.notes.map((n) => <p key={n} className="mt-1 text-ink">{n}</p>)}</div>; })()}
              <p className="mt-2 text-caption text-ink-3">{app ? `These stay on screen when you close this window. QloudUI keeps running ${onMac ? "in the menu bar" : "next to the clock, or behind the ^ arrow there"}. To take them away, right-click its icon and choose Quit.${onMac ? "" : " While your theme's taskbar is up, right-click that taskbar instead."}` : "Apply to my PC gives you the QloudUI app for Windows or Mac, with this design in it."}</p>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
