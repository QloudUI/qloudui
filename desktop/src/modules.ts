import type { LucideIcon } from "lucide-react";
import type { Os } from "./computer";
import { isTauri } from "@tauri-apps/api/core";
import { isMac } from "./keys";
/** How a page says something isn't possible yet: the website points at the app, the app can't point at itself. */
export const LATER = isTauri() ? "isn't in the app yet" : "comes with the desktop app";
import {
  ChartColumn, PanelsTopLeft,
  AppWindow, Bell, BellRing, Brush, CircleHelp, CodeXml, Dock, FolderOpen, Image, LayoutDashboard, LayoutGrid,
  Link, MessageSquareText, MonitorCog, MousePointer2, Palette, PanelBottom, Pill, Puzzle, Search, Settings, Store, Type,
  UserRound, Volume2, Gauge, SunMoon, Monitor, MonitorUp, History,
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

export type Section = "Home" | "Customize" | "Every part" | "Discover" | "You";
// Home, then the one place to start changing your desktop (Studio, Qloudy), then every part on a page of its own, folded,
// then the store, then their own things
export const SECTIONS: Section[] = ["Home", "Customize", "Every part", "Discover", "You"];

/** The 17 parts (the Every part section) in three groups, so the list reads in three glances. MODULES lists them in this order too. */
export const GROUPS = ["Look", "Bars and panels", "On the desktop"] as const;

export interface Module {
  id: string;
  /** which group a part belongs to (only the Every part section has groups) */
  group?: (typeof GROUPS)[number];
  name: string;
  icon: LucideIcon;
  section: Section;
  reach: Reach;
  /** what the module will do, one or two plain sentences */
  about: string;
  /** what's different on a Mac, where the Windows wording would be wrong: its text, and its reach when that differs */
  mac?: { about: string; reach?: Reach; windowsOnly?: true; name?: string };
}
/** A module's text and reach for the computer picked on the Dashboard. */
// a page's Mac name is for the website and the Mac app: the Windows app's Apply stays Apply to my PC, whichever computer is picked
export const forOs = (m: Module, os: Os) => ({ name: (os === "mac" && (!isTauri() || isMac()) && m.mac?.name) || m.name, about: (os === "mac" && m.mac?.about) || m.about, reach: (os === "mac" && m.mac?.reach) || m.reach, windowsOnly: os === "mac" && !!m.mac?.windowsOnly });

// The one list the sidebar, the router and the pages all read.
export const MODULES: Module[] = [
  { id: "guide", name: "How to use", icon: CircleHelp, section: "Home", reach: "app", about: "What each page is for and how to use it, from your first theme to sharing it." },
  { id: "dashboard", name: "Dashboard", icon: LayoutDashboard, section: "Home", reach: "app", about: "The theme you are working on, the templates to start from, and a check of this computer." },
  { id: "apply", name: "Apply to my PC", icon: MonitorUp, section: "Home", reach: "native", about: "See what changes on your screen, then put your theme on Windows with one button.",
    mac: { name: "Apply to my Mac", about: "See what changes on your screen, then put your theme on your Mac with the QloudUI app.", reach: "preview" } },
  { id: "past", name: "Desktops you loved", icon: History, section: "Home", reach: "native", about: "The desktops you made yours before. Bring one back in a click, or return to the look you started with." },
  { id: "studio", name: "Studio", icon: Brush, section: "Customize", reach: "preview", about: "One canvas to edit a whole theme: pick a part of the desktop, change it in the inspector, see it live. Every change can be undone." },
  { id: "ai", name: "Qloudy Agent", icon: MessageSquareText, section: "Customize", reach: "app", about: "Chat with the cloud to change your theme or find any page. It runs on this computer and needs no account. Making new wallpapers, icons and themes with AI takes Qloudy Premium, and its side of the chat says whether that's open. A reply that changed your theme has its own Undo." },
  { id: "pc", name: "This PC", icon: Monitor, section: "Customize", reach: "native", about: "Windows' own switches in one place: light or dark, colour on title bars, the taskbar, and a lighter PC. One button puts the switches back.",
    mac: { about: "Switches for Windows itself. On a Mac, Apply to my Mac sets the wallpaper and light or dark.", windowsOnly: true } },
  { id: "wallpaper", name: "Wallpaper", icon: Image, section: "Every part", group: "Look", reach: "native", about: "Still wallpapers, set through Windows: the theme's picture on every monitor, or another one on each extra monitor. Live wallpapers play in the preview, and behind your apps if you turn that on in the QloudUI app.", mac: { about: "Still wallpapers, set through macOS: the same picture on every screen. Live wallpapers play in the preview. Putting one behind your apps isn't in the app yet." } },
  { id: "system", name: "Windows look", icon: SunMoon, section: "Every part", group: "Look", reach: "native", about: "Light or dark, the accent colour and the lock screen picture, which Windows draws itself. Apply to my PC puts them on Windows now. The lock screen needs the QloudUI app.", mac: { about: "Windows only. On a Mac, light or dark, the accent and the lock screen come from System Settings.", windowsOnly: true } },
  { id: "typography", name: "Typography", icon: Type, section: "Every part", group: "Look", reach: "platform", about: "Fonts and sizes for everything the app draws. Windows does not support changing the system font.", mac: { about: "Fonts and sizes for everything the app draws. macOS does not support changing the system font." } },
  { id: "cursor", name: "Cursor", icon: MousePointer2, section: "Every part", group: "Look", reach: "preview", about: "Cursor schemes from .cur and .ani files, shown in the preview. For a new pointer on Windows itself, pick a cursor pack in the Marketplace.", mac: { about: "Cursor schemes from .cur and .ani files. macOS has no supported way to change the system cursor, so on a Mac they show in the preview only.", reach: "preview" } },
  { id: "sounds", name: "Sounds", icon: Volume2, section: "Every part", group: "Look", reach: "platform", about: "Click, notify and launch sounds for the app's own dock, launcher and widgets." },
  { id: "windows", name: "Window style", icon: AppWindow, section: "Every part", group: "Look", reach: "preview", about: "Border colour and corner style. Windows lets an app set these only on its own windows, so other apps stay as they are.", mac: { about: "Border colour and corner style for the app's own windows. Other apps stay as they are." } },
  { id: "taskbar", name: "Taskbar", icon: PanelBottom, section: "Every part", group: "Bars and panels", reach: "platform", about: "A taskbar the app draws itself, with its position, size, glass and items. Windows offers only a few supported taskbar options, such as auto-hide and alignment. Changing the real taskbar would mean modifying Windows itself, which this app won't do.", mac: { about: "A bar the app draws itself under Apple's menu bar, with its size, glass and items. Apple's menu bar and Dock hide while it's up and come back after." } },
  { id: "dock", name: "Dock", icon: Dock, section: "Every part", group: "Bars and panels", reach: "platform", about: "A dock with pinned apps, icon size, magnification and auto-hide.", mac: { about: "QloudUI draws its own dock, with your pinned apps, icon size and auto-hide. It doesn't replace Apple's Dock: that one hides while yours is up and comes back after." } },
  { id: "start", name: "Start panel", icon: LayoutGrid, section: "Every part", group: "Bars and panels", reach: "platform", about: "A start panel of the app's own, with every app on your PC. The Start button on the theme's taskbar opens it. Windows doesn't let apps restyle its own Start menu, so the Windows key still opens that one.", mac: { about: "Windows only. A Mac has no Start menu: apps open from the Dock, Launchpad or Spotlight.", windowsOnly: true } },
  { id: "launcher", name: "Launcher", icon: Search, section: "Every part", group: "Bars and panels", reach: "platform", about: "A search box on a hotkey that opens apps, files and web searches.", mac: { about: "A search box on a hotkey that opens the apps on your Mac and web searches. Spotlight stays as it is." } },
  { id: "tray", name: "Quick settings", icon: BellRing, section: "Every part", group: "Bars and panels", reach: "preview", about: "Quick settings drawn by the app, next to the Windows tray. A preview for now: its buttons don't switch anything yet.", mac: { about: "Windows only. On a Mac, Control Center does this job and stays as it is.", windowsOnly: true } },
  { id: "notifications", name: "Notification panel", icon: Bell, section: "Every part", group: "Bars and panels", reach: "preview", about: "A notification panel of the app's own, opened from the taskbar clock, with a calendar. A preview for now: it shows sample notifications, since Windows has no public way to read the real ones.", mac: { about: "Windows only. On a Mac, Notification Centre does this job and stays as it is.", windowsOnly: true } },
  { id: "island", name: "Island", icon: Pill, section: "Every part", group: "Bars and panels", reach: "platform", about: "A small pill at the top of the screen that grows for a moment when the volume or battery changes, or when you point at it." },
  { id: "widgets", name: "Widgets", icon: Gauge, section: "Every part", group: "On the desktop", reach: "platform", about: "Clock, weather, calendar, countdown, note, battery, music, world clock and quick launch widgets, each in three looks, plus widgets people share by link. What the computer doesn't report says so instead of being made up." },
  { id: "desktop", name: "Desktop", icon: MonitorCog, section: "Every part", group: "On the desktop", reach: "platform", about: "Icon grid, spacing and overlays on top of the wallpaper." },
  { id: "shortcuts", name: "Desktop shortcuts", icon: Link, section: "Every part", group: "On the desktop", reach: "platform", about: "Desktop shortcuts to apps, folders, web pages and pages of QloudUI, with your own icons and hotkeys." },
  { id: "layouts", name: "Layouts", icon: PanelsTopLeft, section: "Every part", group: "On the desktop", reach: "preview", about: "Ways to arrange windows side by side when you keep several things open, drawn on your theme at your screen's shape. The page shows the Windows Snap keys that get real windows close to each one.", mac: { about: "Ways to arrange windows side by side when you keep several things open, drawn on your theme at your screen's shape. The page shows the macOS tiling keys that get real windows close to each one." } },
  { id: "assets", name: "Files", icon: FolderOpen, section: "You", reach: "app", about: "Pictures you add, and the ones that come with the app. Cursors and sounds have their own pages." },
  { id: "themes", name: "Themes", icon: Palette, section: "You", reach: "app", about: "Every theme you save, with its earlier versions. Share one as a file, or open a file someone sent you." },
  { id: "market", name: "Marketplace", icon: Store, section: "Discover", reach: "app", about: "Themes, docks, widgets, plugins and cursors by QloudUI and by people who use it. Anyone can look around. Downloading, trying on and seeing things large take a free account, and what you download is yours to keep. Nothing here can bring a program with it." },
  { id: "plugins", name: "Plugins", icon: Puzzle, section: "Discover", reach: "app", about: "Recipes that change how QloudUI behaves: light by sunset, a quiet look on battery, volume on a key, and more. Each one says what it does before you turn it on, and none of them can run code." },
  { id: "profile", name: "Profile", icon: UserRound, section: "You", reach: "app", about: "Your account: your name and username, who can see your profile, your badges, the themes you've published, your linked Discord, and whether you have premium. Optional; the rest of the app works without one." },
  { id: "settings", name: "Settings", icon: Settings, section: "You", reach: "app", about: "Appearance, keyboard shortcuts, what the app keeps on this computer, and what it's built with." },
  { id: "devtools", name: "Developer tools", icon: CodeXml, section: "You", reach: "app", about: "See the theme file, its files and what applying it needs, and edit the file as text with a check as you type. Also a place to test Qloudy Agent with your own Claude key." },
];

/** Only in an admin's sidebar (App.tsx). Not in MODULES, so search, the guide and Qloudy Agent never offer it to anyone else. */
export const ADMIN: Module = { id: "admin", name: "Admin", icon: ChartColumn, section: "Home", reach: "app", about: "Accounts, Premium, social accounts and the Marketplace in numbers." };

export const byId = (id: string | undefined) => MODULES.find((m) => m.id === id);
