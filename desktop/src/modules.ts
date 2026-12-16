import type { LucideIcon } from "lucide-react";
import type { Os } from "./computer";
import { isTauri } from "@tauri-apps/api/core";
/** How a page says something isn't possible yet: the website points at the app, the app can't point at itself. */
export const LATER = isTauri() ? "isn't in the app yet" : "comes with the desktop app";
import {
  PanelsTopLeft,
  AppWindow, Bell, BellRing, Brush, CircleHelp, CodeXml, Dock, FolderOpen, Image, LayoutDashboard, LayoutGrid,
  Link, MessageSquareText, MonitorCog, MousePointer2, Palette, PanelBottom, Pill, Puzzle, Search, Settings, SlidersHorizontal, Store, Type,
  UserRound, Volume2, Gauge, SunMoon, MonitorUp, History, Shuffle,
} from "lucide-react";

/** How a module reaches the real desktop. Shown next to every setting so nobody is told Windows changed when it didn't. */
export type Reach = "native" | "platform" | "preview" | "app";

export const REACH: Record<Reach, { label: string; hint: string; mac: string }> = {
  native: { label: "Native", hint: "Changes the Windows setting itself, the way Windows supports.", mac: "Changes the macOS setting itself, the way macOS supports." },
  platform: { label: "Drawn by the app", hint: "QloudUI makes this itself, on top of the desktop. Nothing inside Windows is restyled.", mac: "QloudUI makes this itself, on top of the desktop. Nothing inside macOS is restyled." },
  preview: { label: "Preview only", hint: "Shown in the Studio preview. It does not change Windows.", mac: "Shown in the Studio preview. It does not change macOS." },
  app: { label: "In the app", hint: "Works inside this app and touches nothing on the system.", mac: "Works inside this app and touches nothing on the system." },
};
/** The reach hint for the computer picked on the Dashboard. */
export const reachHint = (r: Reach, os: Os) => (os === "mac" ? REACH[r].mac : REACH[r].hint);

export type Section = "Home" | "Discover" | "Create" | "Customize" | "You";
// Home, then the store first (what people come for), then making, then the parts one by one, then their own things
export const SECTIONS: Section[] = ["Home", "Discover", "Create", "Customize", "You"];

/** The 17 parts (the Customize section) in three groups, so the list reads in three glances. MODULES lists them in this order too. */
export const GROUPS = ["Look", "Bars and panels", "On the desktop"] as const;

export interface Module {
  id: string;
  /** which group a part belongs to (only the Customize section has groups) */
  group?: (typeof GROUPS)[number];
  name: string;
  icon: LucideIcon;
  section: Section;
  reach: Reach;
  /** the milestone that brings the working feature (proposed plan, see docs/progress.md) */
  milestone: number;
  /** what the module will do, one or two plain sentences */
  about: string;
  /** what's different on a Mac, where the Windows wording would be wrong: its text, and its reach when that differs */
  mac?: { about: string; reach?: Reach; windowsOnly?: true; name?: string };
}
/** A module's text and reach for the computer picked on the Dashboard. */
// a Mac name is the website's: the app runs on Windows, so its Apply stays Apply to my PC
export const forOs = (m: Module, os: Os) => ({ name: (os === "mac" && !isTauri() && m.mac?.name) || m.name, about: (os === "mac" && m.mac?.about) || m.about, reach: (os === "mac" && m.mac?.reach) || m.reach, windowsOnly: os === "mac" && !!m.mac?.windowsOnly });

// The one list the sidebar, the router and the pages all read.
export const MODULES: Module[] = [
  { id: "guide", name: "How to use", icon: CircleHelp, section: "Home", reach: "app", milestone: 1, about: "What each page is for and how to use it, from your first theme to sharing it." },
  { id: "dashboard", name: "Dashboard", icon: LayoutDashboard, section: "Home", reach: "app", milestone: 1, about: "The theme you are working on, the templates to start from, and a check of this computer." },
  { id: "apply", name: "Apply to my PC", icon: MonitorUp, section: "Home", reach: "native", milestone: 4, about: "See what changes on your screen, then put your theme on Windows with one button.",
    mac: { name: "Apply to my Mac", about: "See what changes, then put your theme's wallpaper, light or dark and accent on your Mac in a few short steps.", reach: "preview" } },
  { id: "past", name: "Desktops you loved", icon: History, section: "Home", reach: "native", milestone: 4, about: "The desktops you made yours before. Bring one back in a click, or return to the look you started with." },
  { id: "studio", name: "Studio", icon: Brush, section: "Create", reach: "preview", milestone: 3, about: "One canvas to edit a whole theme: pick a part of the desktop, change it in the inspector, see it live. Every change can be undone." },
  { id: "customize", name: "Quick edit", icon: SlidersHorizontal, section: "Create", reach: "preview", milestone: 2, about: "Start from a template, then change the accent, wallpaper, dock and clock and watch the preview." },
  { id: "mix", name: "Mix and match", icon: Shuffle, section: "Create", reach: "preview", milestone: 4, about: "Take the wallpaper from one template, the colours from another and the dock from a third. Colours can follow the wallpaper, so the mix still fits together." },
  { id: "ai", name: "Qloudy Agent", icon: MessageSquareText, section: "Create", reach: "app", milestone: 6, about: "Chat with the cloud to change your theme or find any page. It runs on this computer and needs no account. Making new wallpapers, icons and themes with AI will come with Qloudy Premium, which isn't open yet. A reply that changed your theme has its own Undo." },
  { id: "wallpaper", name: "Wallpaper", icon: Image, section: "Customize", group: "Look", reach: "native", milestone: 4, about: "Still wallpapers per monitor, set through Windows. Live wallpapers are drawn by the app in its own window behind your apps.", mac: { about: "Still wallpapers per monitor, set through macOS. Live wallpapers are drawn by the app in its own window behind your apps." } },
  { id: "system", name: "Windows look", icon: SunMoon, section: "Customize", group: "Look", reach: "native", milestone: 4, about: "Light or dark, the accent colour and the lock screen picture, which Windows draws itself. Apply to my PC puts them on Windows now. The lock screen needs the QloudUI app.", mac: { about: "Windows only. On a Mac, light or dark, the accent and the lock screen come from System Settings.", windowsOnly: true } },
  { id: "typography", name: "Typography", icon: Type, section: "Customize", group: "Look", reach: "platform", milestone: 3, about: "Fonts and sizes for everything the app draws. Windows does not support changing the system font.", mac: { about: "Fonts and sizes for everything the app draws. macOS does not support changing the system font." } },
  { id: "cursor", name: "Cursor", icon: MousePointer2, section: "Customize", group: "Look", reach: "preview", milestone: 4, about: "Cursor schemes from .cur and .ani files, shown in the preview. Putting one on as your Windows cursor isn't in the app yet.", mac: { about: "Cursor schemes from .cur and .ani files. macOS has no supported way to change the system cursor, so on a Mac they show in the preview only.", reach: "preview" } },
  { id: "sounds", name: "Sounds", icon: Volume2, section: "Customize", group: "Look", reach: "platform", milestone: 4, about: "Click, notify and launch sounds for the app's own dock, launcher and widgets." },
  { id: "windows", name: "Window style", icon: AppWindow, section: "Customize", group: "Look", reach: "preview", milestone: 5, about: "Border colour and corner style. Windows lets an app set these only on its own windows, so other apps stay as they are.", mac: { about: "Border colour and corner style for the app's own windows. Other apps stay as they are." } },
  { id: "taskbar", name: "Taskbar", icon: PanelBottom, section: "Customize", group: "Bars and panels", reach: "platform", milestone: 5, about: "A taskbar the app draws itself, with its position, size, glass and items. Windows offers only a few supported taskbar options, such as auto-hide and alignment. Changing the real taskbar would mean modifying Windows itself, which this app won't do.", mac: { about: "A bar the app draws itself under Apple's menu bar, with its size, glass and items. Apple's menu bar and Dock hide while it's up and come back after." } },
  { id: "dock", name: "Dock", icon: Dock, section: "Customize", group: "Bars and panels", reach: "platform", milestone: 5, about: "A dock with pinned apps, icon size, magnification and auto-hide.", mac: { about: "Where the Dock sits, how big its icons are and whether it hides, shown in the preview. Apple's Dock stays on a Mac with its own glass and icons.", reach: "preview" } },
  { id: "start", name: "Start panel", icon: LayoutGrid, section: "Customize", group: "Bars and panels", reach: "platform", milestone: 7, about: "A start panel of the app's own, with every app on your PC. The Start button on the theme's taskbar opens it. Windows doesn't let apps restyle its own Start menu, so the Windows key still opens that one.", mac: { about: "Windows only. A Mac has no Start menu: apps open from the Dock, Launchpad or Spotlight.", windowsOnly: true } },
  { id: "launcher", name: "Launcher", icon: Search, section: "Customize", group: "Bars and panels", reach: "platform", milestone: 5, about: "A search box on a hotkey that opens apps, files and web searches.", mac: { about: "Windows only. On a Mac, Spotlight does this job and stays as it is.", windowsOnly: true } },
  { id: "tray", name: "Quick settings", icon: BellRing, section: "Customize", group: "Bars and panels", reach: "preview", milestone: 7, about: "Quick settings drawn by the app, next to the Windows tray. A preview for now: its buttons don't switch anything yet.", mac: { about: "Windows only. On a Mac, Control Center does this job and stays as it is.", windowsOnly: true } },
  { id: "notifications", name: "Notification panel", icon: Bell, section: "Customize", group: "Bars and panels", reach: "preview", milestone: 7, about: "A notification panel of the app's own, opened from the taskbar clock, with a calendar. A preview for now: it shows sample notifications, since Windows has no public way to read the real ones.", mac: { about: "Windows only. On a Mac, Notification Centre does this job and stays as it is.", windowsOnly: true } },
  { id: "island", name: "Island", icon: Pill, section: "Customize", group: "Bars and panels", reach: "platform", milestone: 7, about: "A small pill at the top of the screen that grows for a moment when the volume or battery changes, or when you point at it." },
  { id: "widgets", name: "Widgets", icon: Gauge, section: "Customize", group: "On the desktop", reach: "platform", milestone: 4, about: "Clock, weather, calendar, countdown, note, battery and music widgets, each in three looks, plus widgets people share by link. What the computer doesn't report says so instead of being made up." },
  { id: "desktop", name: "Desktop", icon: MonitorCog, section: "Customize", group: "On the desktop", reach: "platform", milestone: 3, about: "Icon grid, spacing and overlays on top of the wallpaper." },
  { id: "shortcuts", name: "Desktop shortcuts", icon: Link, section: "Customize", group: "On the desktop", reach: "platform", milestone: 3, about: "Desktop shortcuts to apps, folders, web pages and pages of QloudUI, with your own icons and hotkeys." },
  { id: "layouts", name: "Layouts", icon: PanelsTopLeft, section: "Customize", group: "On the desktop", reach: "preview", milestone: 5, about: "Ways to arrange windows side by side when you keep several things open, drawn on your theme at your screen's shape. The page shows the Windows Snap keys that get real windows close to each one.", mac: { about: "Ways to arrange windows side by side when you keep several things open, drawn on your theme at your screen's shape. The page shows the macOS tiling keys that get real windows close to each one." } },
  { id: "assets", name: "Files", icon: FolderOpen, section: "You", reach: "app", milestone: 2, about: "Pictures you add, and the ones that come with the app. Cursors and sounds have their own pages." },
  { id: "themes", name: "Themes", icon: Palette, section: "You", reach: "app", milestone: 5, about: "Every theme you save, with its earlier versions. Share one as a file, or open a file someone sent you." },
  { id: "market", name: "Marketplace", icon: Store, section: "Discover", reach: "app", milestone: 7, about: "Browse and install themes other people made, and the Catalogue's docks. Anyone can look; publishing needs a free account." },
  { id: "plugins", name: "Plugins", icon: Puzzle, section: "Discover", reach: "app", milestone: 7, about: "Recipes that change how QloudUI behaves: light by sunset, a quiet look on battery, volume on a key, and more. Each one says what it does before you turn it on, and none of them can run code." },
  { id: "profile", name: "Profile", icon: UserRound, section: "You", reach: "app", milestone: 7, about: "Your account: your name and username, who can see your profile, your badges, the themes you've published, your linked Discord, and whether you have premium. Optional; the rest of the app works without one." },
  { id: "settings", name: "Settings", icon: Settings, section: "You", reach: "app", milestone: 1, about: "Appearance, keyboard shortcuts, what the app keeps on this computer, and what it's built with." },
  { id: "devtools", name: "Developer tools", icon: CodeXml, section: "You", reach: "app", milestone: 8, about: "Read-only views of the theme file, the asset index and the apply log, for debugging themes and plugins. Also a place to test Qloudy Agent with your own Claude key." },
];

export const byId = (id: string | undefined) => MODULES.find((m) => m.id === id);
