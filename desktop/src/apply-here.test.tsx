import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { templateById, useDraft } from "./theme-state";
import { freshIsland } from "./island-page";

// the Rust side, faked: which commands the pages call, and with what
const tauri = vi.hoisted(() => ({ app: false, calls: [] as [string, unknown, unknown][], opened: null as [string, number[]] | null, downloads: null as [string, number[]] | null, refuse: "", saved: false, fail: {} as Record<string, string>, onOpened: null as null | (() => void),
  pins: [] as { name: string; path: string }[], area: { w: 1280, h: 672 } as object, desk: null as null | { files: number; shown: boolean }, px: null as null | ImageData }));
// the wallpaper as the look check reads it; none by default, so nothing is retuned
vi.mock("./dock-fit", async (orig) => ({ ...(await orig<typeof import("./dock-fit")>()), screenPixels: vi.fn(async () => tauri.px) }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn(async (_: string, cb: () => void) => { tauri.onOpened = cb; return () => {}; }) }));
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => tauri.app,
  invoke: vi.fn(async (cmd: string, args?: unknown, opts?: unknown) => {
    tauri.calls.push([cmd, args, opts]);
    if (tauri.fail[cmd]) throw tauri.fail[cmd];
    if (cmd === "opened_theme") { if (tauri.refuse) throw tauri.refuse; return tauri.opened?.[0] ?? null; }
    if (cmd === "opened_theme_bytes") return new Uint8Array(tauri.opened![1]).buffer;
    if (cmd === "has_old_look") return tauri.saved;
    if (cmd === "find_design") { tauri.opened ??= tauri.downloads; return !!tauri.opened; }
    if (cmd === "forget_theme") { tauri.opened = null; return null; }
    if (cmd === "apply_look") { tauri.saved = true; return null; }
    if (cmd === "restore_look") { tauri.saved = false; return null; }
    if (cmd === "work_area") return tauri.area;
    if (cmd === "taskbar_pins") return tauri.pins;
    if (cmd === "desktop_state") return tauri.desk;
    return null;
  }),
}));

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
URL.createObjectURL ||= (() => "blob:test") as never;
const PAINT = { name: "Paint", path: "C:\\Windows\\System32\\mspaint.exe" };
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 1, 2, 3];
beforeEach(() => {
  Object.assign(tauri, { app: false, calls: [], opened: null, downloads: null, refuse: "", saved: false, fail: {}, onOpened: null, pins: [PAINT], desk: null, px: null, area: { w: 1280, h: 672 } }); // one app on the taskbar, so the dock has something to show
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  useDraft.setState({ baseId: "midnight-city", draft: structuredClone(templateById("midnight-city")), undo: null, parkedClock: null, past: [], future: [] });
  vi.stubGlobal("fetch", vi.fn(async () => new Response(new Uint8Array(JPEG))));
  vi.resetModules(); // the opened file is read once per app start
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

async function at(path: string, heading: string) {
  const { createMemoryRouter, RouterProvider } = await import("react-router");
  const { routes } = await import("./App");
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
  await screen.findByRole("heading", { level: 1, name: heading });
}
// the picture travels as raw bytes, the choices as headers
const sent = () => tauri.calls.filter(([c]) => c === "apply_look").map(([, a, o]) => ({ picture: Array.from(a as Uint8Array), ...(o as { headers: object }).headers }));

describe("Apply to my PC, applying", () => {
  it("on a Mac, says which parts of the look it left alone", async () => {
    tauri.app = true;
    const mac = vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Macintosh"), plat = vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    useDraft.getState().edit((d) => { d.system = { appearance: { windows: "dark", apps: "dark" }, accent: "#0A7CFF", lockScreen: d.displays[0].wallpaper.asset }; });
    const { applyHere } = await import("./apply-here");
    expect(await applyHere(useDraft.getState().draft)).toContain("to your Mac. Your old look is saved, so you can put it back. Not changed on a Mac: the accent and lock screen.");
    expect(tauri.calls.some(([c]) => c === "apply_lock")).toBe(false);
    mac.mockRestore(); plat.mockRestore();
  });

  it("in the app, applies the wallpaper, light or dark, the accent and the lock screen at once, and nothing else", async () => {
    tauri.app = true;
    useDraft.getState().edit((d) => { d.system = { appearance: { windows: "dark", apps: "light" }, accent: "#0A7CFF", lockScreen: d.displays[0].wallpaper.asset }; });
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText("Applied Midnight City to Windows. Your old look is saved, so you can put it back. If the accent hasn't changed everywhere, sign out and back in.")).toBeTruthy();
    expect(sent()).toEqual([{ picture: JPEG, "x-fit": "cover", "x-windows": "dark", "x-apps": "light", "x-accent": "#0a7cff" }]);
    expect(tauri.calls.filter(([c]) => c === "apply_lock").map(([, a]) => Array.from(a as Uint8Array))).toEqual([JPEG]);
  });

  it("in the app, draws the screen after Apply as the Dashboard does, with only what Apply puts there, and no second taskbar", async () => {
    tauri.app = true;
    useDraft.setState({ baseId: "catppuccin-mocha", draft: structuredClone(templateById("catppuccin-mocha")) }); // a taskbar and desktop icons too
    useDraft.getState().edit((d) => { d.components.push(freshIsland(d)); }); // an edit moves the file to the format an island needs
    await at("/apply", "Apply to my PC");
    const fig = await screen.findByRole("figure", { name: "Preview of Catppuccin Mocha" }); // the Dashboard's own preview
    for (const part of ["dock", "clock", "widget", "island", "taskbar"]) expect(fig.querySelector(`[data-part="${part}"]`), `${part} is drawn`).toBeTruthy();
    // the theme's own Start, quick settings and desktop icons stay in the previews: Windows keeps its own
    for (const part of ["start", "tray", "shortcut"]) expect(fig.querySelector(`[data-part="${part}"]`), `${part} is left out`).toBeNull();
    // the theme has a bar of its own, so Windows' taskbar hides itself after Apply: no strip kept for it, and no sketch of it
    expect(fig.querySelector('[data-screen] [data-part="dock"]')).toBeTruthy();
    expect(document.querySelector("[data-windows-taskbar]")).toBeNull();
    // the parts sit below the theme's own bar, which takes its strip first (48 px at the top: Catppuccin's pills and the gap above them)
    const room = fig.querySelector("[data-screen]")!, css = room.getAttribute("style")!;
    expect(css).toContain("top: calc(var(--u, 0.078125cqw) * 48)");
    expect(css).not.toContain("bottom: calc(var(--u, 0.078125cqw) * 48)");
    expect(room.querySelector('[data-part="clock"]')).toBeTruthy();
    expect(room.querySelector('[data-part="taskbar"]')).toBeNull();
    // the dock holds your own apps only, as the real one does: no empty slots
    expect([...fig.querySelectorAll('[data-part="dock"] > span[title]')].map((e) => [e.getAttribute("title"), e.textContent])).toEqual([["Paint", "P"]]);
    expect(fig.querySelectorAll('[data-part="dock"] > span:not([aria-hidden])')).toHaveLength(1);
  });

  it("draws this PC's own screen: its size, and no strip where Windows' taskbar hides itself", async () => {
    tauri.app = true; tauri.area = { w: 1920, h: 1080, sw: 1920, sh: 1080, top: 0 };
    await at("/apply", "Apply to my PC");
    const fig = await screen.findByRole("figure", { name: "Preview of Midnight City" });
    await waitFor(() => expect(fig.style.aspectRatio).toBe("1920 / 1080"));
    expect(document.querySelector("[data-windows-taskbar]")).toBeNull();
  });

  it("with no app pinned anywhere, shows no dock, because Apply puts none up", async () => {
    tauri.app = true; tauri.pins = [];
    await at("/apply", "Apply to my PC");
    const fig = await screen.findByRole("figure", { name: "Preview of Midnight City" });
    expect(fig.querySelector('[data-part="dock"]')).toBeNull();
    expect(screen.getByText("Stays away until an app is pinned to your taskbar")).toBeTruthy();
  });

  it("opens a theme file that has no dock, and shows none", async () => {
    const { helperFile } = await import("./apply-here");
    const t = structuredClone(templateById("midnight-city")); t.components = t.components.filter((c) => c.type !== "dock");
    const f = await helperFile(t); if ("say" in f) throw new Error(f.say);
    tauri.app = true; tauri.opened = ["bare.crackedui", Array.from(new Uint8Array(await f.blob.arrayBuffer()))];
    await at("/apply", "Apply to my PC");
    const fig = await screen.findByRole("figure", { name: "Preview of Midnight City" });
    expect(fig.querySelector('[data-part="dock"]')).toBeNull();
    expect(fig.querySelector('[data-part="clock"]')).toBeTruthy();
  });

  it("the old look coming back says what stayed on screen, and keeps the button while your icons are hidden", async () => {
    tauri.app = true; tauri.saved = true; localStorage.setItem("crackedui.icons.hidden", "1");
    tauri.fail = { hide_dock: "busy", show_desktop_icons: "Explorer didn't answer" };
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Put my old look back" }));
    expect(await screen.findByText(/^Your old look is back\. Still on screen: the dock\. Closing QloudUI takes it away\. Your desktop icons are still hidden/)).toBeTruthy();
    tauri.fail = {};
    fireEvent.click(await screen.findByRole("button", { name: "Put my old look back" }));
    expect(await screen.findByText("Your old look is back.")).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole("button", { name: "Put my old look back" })).toBeNull());
    expect(tauri.calls.filter(([c]) => c === "restore_look")).toHaveLength(1); // Windows' own look was already back
  });

  it("on the website, the picture is the whole theme as the Studio draws it, and says what needs the app", async () => {
    await at("/apply", "Apply to my PC");
    expect(screen.getByRole("figure", { name: /^Preview of/ })).toBeTruthy();
    expect(await screen.findByText(/Your screen after Apply/)).toBeTruthy();
  });

  it("says before applying which parts reach the screen and which are preview only, and what the theme claims wrongly", async () => {
    const d = structuredClone(templateById("midnight-city")); // set aside in storage: the page reads its own copy of the draft store
    d.motion = { panels: "glide", speed: "calm" }; d.schemaVersion = 7; d.compatibility.minimumRuntimeVersion = "99.0.0";
    localStorage.setItem("draft-theme", JSON.stringify({ baseId: "midnight-city", draft: d }));
    await at("/apply", "Apply to my PC");
    const note = await waitFor(() => { const n = document.querySelector("[data-reach]"); if (!n) throw new Error("no note"); return n as HTMLElement; });
    expect(note.textContent).toMatch(/Reaches your PC: .*Dock/);
    expect(note.textContent).toMatch(/Preview only, not put on your PC: .*Motion/);
    expect(note.textContent).toMatch(/asks for QloudUI 99\.0\.0 or newer/);
  }, 90_000);

  it("in the app, a lock screen Windows refuses says what did change, and still offers the old look back", async () => {
    tauri.app = true; tauri.fail = { apply_lock: "Windows said no" };
    useDraft.getState().edit((d) => { d.system = { lockScreen: d.displays[0].wallpaper.asset }; });
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText("Applied Midnight City. The lock screen didn't change: Windows said no. Your old look is saved, so you can put it back.")).toBeTruthy();
    expect(await screen.findByRole("button", { name: "Put my old look back" })).toBeTruthy();
    expect(tauri.calls.map(([c]) => c)).toContain("show_dock"); // the new dock still goes up, so the last theme's can't stay
  });

  it("the Windows look page leads to it, under the same name", async () => {
    await at("/system", "Windows look");
    const row = document.querySelector<HTMLElement>('[data-row="Apply to my PC"]')!;
    expect(within(row).getByRole("link", { name: "Apply to my PC" }).getAttribute("href")).toMatch(/apply$/);
    expect(screen.queryByRole("button", { name: "Apply to my laptop" })).toBeNull();
  });
});

describe("the accent", () => {
  it("sends a linked accent as the colour it links to, and nothing when the link is broken", async () => {
    const { accentOf } = await import("./apply-here");
    const t = structuredClone(templateById("midnight-city"));
    t.system = { accent: "{color.accent}" };
    expect(accentOf(t)).toBe(String(t.designTokens.color.accent).toLowerCase());
    expect(accentOf(t)).toMatch(/^#[0-9a-f]{6}$/);
    t.system = { accent: "{color.gone}" };
    expect(accentOf(t)).toBeNull();
    t.system = {};
    expect(accentOf(t)).toBeNull();
  });
});

describe("Apply to my PC, its own page", () => {
  it("every page header leads to it, and on the website Windows' own theme file works without the app and ticks off the first step", async () => {
    const files: Blob[] = [];
    URL.createObjectURL = ((b: Blob) => { files.push(b); return "blob:test"; }) as never;
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    useDraft.getState().edit((d) => { d.system = { accent: "#0A7CFF", lockScreen: d.displays[0].wallpaper.asset }; });
    await at("/widgets", "Widgets");
    expect(within(screen.getByRole("heading", { level: 1 }).closest("header")!).getByRole("link", { name: "Apply to my PC" }).getAttribute("href")).toMatch(/apply$/);
    cleanup();
    await at("/apply", "Apply to my PC");
    expect(within(screen.getByRole("heading", { level: 1 }).closest("header")!).queryByRole("link", { name: "Apply to my PC" })).toBeNull(); // not on its own page
    expect(screen.getByText("#0a7cff")).toBeTruthy();
    expect(screen.getByText("Needs the QloudUI app, so it stays as it is")).toBeTruthy(); // a Windows theme file has no lock screen
    const steps = within(screen.getByRole("list", { name: "How it reaches Windows" })).getAllByRole("listitem");
    expect(steps.map((s) => s.textContent)).toEqual(["1Download the theme file", "2Open it from your downloads", "3Windows switches to your theme"]);
    fireEvent.click(screen.getByRole("button", { name: "Download the theme file" }));
    expect(await screen.findByText("Downloading midnight-city.deskthemepack. Open it from your downloads and Windows switches to this theme.")).toBeTruthy();
    expect(steps[0].textContent).toBe("Download the theme file (done)");
    (await import("./theme-state")).useDraft.getState().edit((d) => { d.metadata.name = "Changed"; }); // the store the page reads, after resetModules
    await waitFor(() => expect(within(screen.getByRole("list", { name: "How it reaches Windows" })).getAllByRole("listitem")[0].textContent).toBe("1Download the theme file")); // a changed theme hasn't been downloaded yet
    expect(new TextDecoder().decode(new Uint8Array(await files[0].arrayBuffer()).slice(0, 4))).toBe("MSCF");
    expect(tauri.calls).toEqual([]);
    click.mockRestore();
  });
});

describe("Apply on a Mac", () => {
  it("picks the Mac accent nearest the theme's, or Graphite for a grey", async () => {
    const { macAccent } = await import("./apply-here");
    expect(macAccent("#cba6f7")).toBe("Purple"); // Catppuccin's lavender
    expect(macAccent("#0a7cff")).toBe("Blue");
    expect(macAccent("#5fe3cf")).toBe("Blue"); // teal sits nearer the Mac's blue than its green
    expect(macAccent("#3cb043")).toBe("Green");
    expect(macAccent("#ff8a00")).toBe("Orange");
    expect(macAccent("#777777")).toBe("Graphite");
    expect(macAccent("#f5f5ff")).toBe("Graphite"); // a tinted white still reads as grey
  });

  it("shows what changes, downloads the wallpaper, and says where to set light or dark and the accent", async () => {
    (await import("./computer")).useComputer.getState().set("mac");
    (await import("./theme-state")).useDraft.getState().edit((d) => { d.system = { appearance: { windows: "dark", apps: "dark" }, accent: "#cba6f7" }; d.schemaVersion = 7; });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    await at("/apply", "Apply to my Mac");
    expect(screen.getByText("Purple, the nearest of the Mac's eight")).toBeTruthy();
    expect(screen.getByText("Open Appearance and choose Dark and pick the Purple accent")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Download the wallpaper" }));
    await waitFor(() => expect(screen.getAllByRole("status").map((x) => x.textContent).join("|")).toMatch(/Downloading midnight-city-wallpaper\.jpg/));
    expect(click).toHaveBeenCalledOnce();
    expect(tauri.calls).toEqual([]); // nothing native on a Mac yet
    expect(screen.getByText(/set it to Fill Screen$/)).toBeTruthy();
    expect(document.title).toBe("Apply to my Mac · QloudUI");
    click.mockRestore();
    (await import("./computer")).useComputer.getState().set("windows");
  });

  it("says when the pictures are still loading, and when the wallpaper isn't here, instead of downloading", async () => {
    (await import("./computer")).useComputer.getState().set("mac");
    const pics = (await import("./pictures")).usePictures, was = pics.getState();
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    await at("/apply", "Apply to my Mac");
    const status = () => screen.getAllByRole("status").map((x) => x.textContent).join("|");
    pics.setState({ ready: false });
    fireEvent.click(screen.getByRole("button", { name: "Download the wallpaper" }));
    await waitFor(() => expect(status()).toMatch(/still loading/));
    pics.setState({ ready: true, urls: {} });
    (await import("./theme-state")).useDraft.getState().edit((d) => { d.assets.find((x) => x.id === d.displays[0].wallpaper.asset)!.sha256 = "0".repeat(64); }); // a picture of their own that isn't here
    await waitFor(() => expect(status()).not.toMatch(/still loading/)); // a changed theme starts over
    fireEvent.click(screen.getByRole("button", { name: "Download the wallpaper" }));
    await waitFor(() => expect(status()).toMatch(/isn't on this computer/));
    expect(click).not.toHaveBeenCalled();
    pics.setState(was); click.mockRestore();
    (await import("./computer")).useComputer.getState().set("windows");
  });

  it("names the page for a Mac in every header, and keeps the Windows apply inside the app", async () => {
    (await import("./computer")).useComputer.getState().set("mac");
    await at("/dashboard", "Dashboard");
    expect(screen.getAllByRole("link", { name: "Apply to my Mac" }).length).toBeGreaterThanOrEqual(2); // sidebar and header
    cleanup();
    tauri.app = true;
    await at("/apply", "Apply to my PC"); // the app runs on Windows, so picking Mac only changes the preview
    expect(screen.queryByRole("button", { name: "Apply to my Mac" })).toBeNull();
    (await import("./computer")).useComputer.getState().set("windows");
  });
});

describe("Apply to my PC, the dock", () => {
  const pin = { name: "Notes", path: "C:\\Windows\\notepad.exe" };
  const dockCalls = () => tauri.calls.filter(([c]) => c === "show_dock").map(([, a]) => a as { list: string[]; place: { x: number; y: number; w: number; h: number } });

  it("in the app, puts your dock on screen with your pinned apps, and the old look takes it away", async () => {
    tauri.app = true; tauri.pins = []; // only the theme's own app
    (await import("./theme-state")).useDraft.getState().edit((d) => { const k = d.components.find((c) => c.type === "dock"); if (k?.type === "dock") k.props.pinned = [pin]; });
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText(/^On top of your windows, opens 1 app/)).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText(/^Applied Midnight City to Windows/)).toBeTruthy();
    const [shown] = dockCalls();
    expect(shown.list).toEqual([pin.path]);
    expect(shown.place.w).toBeGreaterThan(0);
    expect(shown.place.y + shown.place.h).toBeLessThanOrEqual(672); // inside the work area
    expect(JSON.parse(localStorage.getItem("crackedui.dock")!).metadata.name).toBe("Midnight City");
    fireEvent.click(await screen.findByRole("button", { name: "Put my old look back" }));
    expect(await screen.findByText("Your old look is back.")).toBeTruthy();
    expect(tauri.calls.map(([c]) => c)).toContain("hide_dock");
    expect(localStorage.getItem("crackedui.dock")).toBeNull();
  });

  it("a dock Windows won't show says so, and the rest of the apply still counts", async () => {
    tauri.app = true; tauri.fail = { show_dock: "no screen found" };
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText("Applied Midnight City to Windows. Your old look is saved, so you can put it back. The dock didn't show: no screen found.")).toBeTruthy();
  });

  it("a theme file someone else made brings its dock but none of its apps", async () => {
    const { helperFile } = await import("./apply-here");
    const t = structuredClone(templateById("midnight-city"));
    const k = t.components.find((c) => c.type === "dock"); if (k?.type === "dock") k.props.pinned = [pin];
    const f = await helperFile(t);
    if ("say" in f) throw new Error(f.say);
    tauri.app = true; tauri.opened = ["midnight-city.crackedui", Array.from(new Uint8Array(await f.blob.arrayBuffer()))];
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText(/^On top of your windows, opens 1 app, not the file's own/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText(/^Applied Midnight City to Windows/)).toBeTruthy();
    expect(dockCalls().map((c) => c.list)).toEqual([[PAINT.path]]); // your taskbar's app, none of the file's
    expect(JSON.stringify(localStorage.getItem("crackedui.dock"))).not.toContain("notepad");
    expect(localStorage.getItem("applied-themes")).toContain("midnight-city");
    expect(localStorage.getItem("applied-themes")).not.toContain("notepad"); // or Switch back in Desktops you loved would bring them in
  });

  it("in the app, the launcher row says which key it takes from other apps", async () => {
    tauri.app = true;
    const every = (await import("../resources/theme-fixtures/valid/format-7-every-part.json")).default;
    const { ThemeSchema } = await import("./schema/theme");
    (await import("./theme-state")).useDraft.getState().edit((d) => { Object.assign(d, ThemeSchema.parse(structuredClone(every))); });
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText("Alt + Space finds the apps in your Start menu. While QloudUI is open, it stops opening a window's menu")).toBeTruthy();
  });

  it("on the website, the dock needs the app", async () => {
    await at("/apply", "Apply to my PC");
    expect(screen.getAllByText("Needs the QloudUI app")).toHaveLength(4); // the dock, island, clock and widgets, launcher
  });

  it("the screen after Apply shows only what the app puts there, the taskbar as the real one will look", async () => {
    useDraft.getState().edit((d) => { Object.assign(d, structuredClone(templateById("catppuccin-mocha"))); }); // pills along the top
    await at("/apply", "Apply to my PC");
    const web = screen.getByText(/^Your screen after Apply/).closest("figure")!;
    expect(web.querySelector('[data-part="dock"]')).toBeTruthy(); // the website draws the whole theme, as the Studio does
    expect(screen.getByText(/as in the Studio/)).toBeTruthy();
    expect(screen.getAllByText("Needs the QloudUI app")).toHaveLength(6); // the taskbar too, on the website
    cleanup(); tauri.app = true;
    await at("/apply", "Apply to my PC");
    const app = (await screen.findByText(/^Your screen after Apply/)).closest("figure")!;
    expect(app.querySelector('[data-part="dock"]')).toBeTruthy();
    expect(app.querySelector('[data-part="clock"]')).toBeTruthy();
    const bar = app.querySelector('[data-part="taskbar"]')!;
    expect([...bar.querySelectorAll("[data-item]")].map((e) => e.getAttribute("data-item"))).toEqual(["clock", "apps", "start", "tray"]);
    expect(bar.querySelector("[data-toggle]")).toBeTruthy(); // the icons, each a button on the real bar
    expect(bar.querySelector("[data-tray-app]")).toBeNull(); // not other apps' tray icons: the real bar has none
    expect(screen.getByText("Along the top, with the apps you have open. Windows' own taskbar hides itself while it's up")).toBeTruthy();
  });

  it("the dock brings the apps pinned to Windows' taskbar, after the theme's own and without doubles", async () => {
    tauri.app = true;
    tauri.pins = [{ name: "Notepad", path: "C:\\Windows\\notepad.exe" }, { name: "Brave", path: "C:\\Users\\me\\Brave.lnk" }, { name: "Bad", path: "notepad.exe" }];
    useDraft.getState().edit((d) => { const k = d.components.find((c) => c.type === "dock"); if (k?.type === "dock") k.props.pinned = [pin]; });
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText(/^On top of your windows, opens 2 apps/)).toBeTruthy(); // the theme's Notepad, then Brave; a bad path is left out
    fireEvent.click(screen.getByRole("button", { name: "Apply to my PC" }));
    await screen.findByText(/^Applied Midnight City to Windows/);
    expect(dockCalls().map((c) => c.list)).toEqual([[pin.path, "C:\\Users\\me\\Brave.lnk"]]);
  });

  it("with files on the desktop, asks first: Keep applies as it is, Hide hides the icons until the old look comes back", async () => {
    tauri.app = true; tauri.desk = { files: 7, shown: true };
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    const ask = await screen.findByRole("alertdialog", { name: "Keep your desktop icons?" });
    expect(within(ask).getByText(/7 files and shortcuts/)).toBeTruthy();
    expect(tauri.calls.some(([c]) => c === "apply_look")).toBe(false); // nothing changes before the answer
    fireEvent.click(within(ask).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(tauri.calls.some(([c]) => c === "apply_look")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Apply to my PC" }));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Keep them" }));
    await screen.findByText(/^Applied Midnight City to Windows/);
    expect(tauri.calls.some(([c]) => c === "show_desktop_icons")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Apply to my PC" }));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Hide them" }));
    expect(await screen.findByText(/Your desktop icons are hidden\. The files are still in your Desktop folder\.$/)).toBeTruthy();
    expect(tauri.calls.filter(([c]) => c === "show_desktop_icons").map(([, a]) => a)).toEqual([{ show: false }]);
    fireEvent.click(await screen.findByRole("button", { name: "Put my old look back" }));
    await screen.findByText("Your old look is back.");
    expect(tauri.calls.filter(([c]) => c === "show_desktop_icons").map(([, a]) => a)).toEqual([{ show: false }, { show: true }]);
  });

  it("a failed apply leaves the desktop icons alone, even after Hide them", async () => {
    tauri.app = true; tauri.desk = { files: 2, shown: true }; tauri.fail = { apply_look: "no access" };
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Hide them" }));
    await screen.findByText(/^Windows didn't take the theme/);
    expect(tauri.calls.some(([c]) => c === "show_desktop_icons")).toBe(false);
  });

  it("fixes dock icons too faint for the wallpaper on every Apply, and says so", async () => {
    tauri.app = true;
    tauri.px = { width: 128, height: 72, data: new Uint8ClampedArray(128 * 72 * 4).fill(255) } as unknown as ImageData; // a white picture
    useDraft.getState().edit((d) => { const k = d.components.find((c) => c.type === "dock"); if (k?.type === "dock") { k.style.accent = "#d8d8d8"; k.style.background = "#ffffff"; } });
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText(/So it reads well on this wallpaper: .*made the dock icons stand out/)).toBeTruthy();
    const dock = JSON.parse(localStorage.getItem("crackedui.dock")!).components.find((c: { type: string }) => c.type === "dock");
    expect(dock.style.accent).not.toBe("#d8d8d8");
    expect(useDraft.getState().draft.components.find((c) => c.type === "dock")!.style.accent).toBe("#d8d8d8"); // your theme keeps its colour
  });

  it("an empty desktop, or one with its icons already hidden, applies straight away", async () => {
    tauri.app = true; tauri.desk = { files: 3, shown: false };
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    await screen.findByText(/^Applied Midnight City to Windows/);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("in the app, puts the taskbar up before the dock, and the old look takes it away", async () => {
    tauri.app = true;
    useDraft.getState().edit((d) => { Object.assign(d, structuredClone(templateById("catppuccin-mocha"))); });
    await at("/apply", "Apply to my PC");
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    await screen.findByText(/^Applied Catppuccin Mocha to Windows/);
    const order = tauri.calls.map(([c]) => c).filter((c) => c === "show_bar" || c === "show_dock");
    expect(order).toEqual(["show_bar", "show_dock"]);
    expect(tauri.calls.find(([c]) => c === "show_bar")![1]).toEqual({ top: true, height: 48 }); // 36 px pills, 6 px from the edge either side
    fireEvent.click(await screen.findByRole("button", { name: "Put my old look back" }));
    await screen.findByText("Your old look is back.");
    expect(tauri.calls.some(([c]) => c === "hide_bar")).toBe(true);
  });
});

describe("Apply to my PC, where an opened theme file lands", () => {
  it("shows what will change, applies only on the button, then offers the old look back", async () => {
    const { helperFile } = await import("./apply-here");
    const t = structuredClone(templateById("midnight-city")); t.system = { appearance: { windows: "light", apps: "light" } }; t.schemaVersion = 7;
    const f = await helperFile(t);
    if ("say" in f) throw new Error(f.say);
    tauri.app = true; tauri.opened = ["midnight-city.crackedui", Array.from(new Uint8Array(await f.blob.arrayBuffer()))];
    await at("/apply", "Apply to my PC");
    const card = (await screen.findByRole("heading", { name: "Midnight City" })).closest("section")!;
    expect(within(card).getByText(/From midnight-city.crackedui, the file you opened/)).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "What changes on this PC" })).getByText("Light")).toBeTruthy();
    expect(sent()).toEqual([]); // opening the file changes nothing
    fireEvent.click(screen.getByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText(/^Applied Midnight City to Windows/)).toBeTruthy();
    expect(sent()).toEqual([{ picture: JPEG, "x-fit": "cover", "x-windows": "light", "x-apps": "light", "x-accent": "" }]);
    expect(tauri.calls.map(([c]) => c)).not.toContain("apply_lock"); // a theme that leaves the lock screen alone
    fireEvent.click(await screen.findByRole("button", { name: "Put my old look back" }));
    expect(await screen.findByText("Your old look is back.")).toBeTruthy();
    expect(tauri.calls.map(([c]) => c)).toContain("restore_look");
  });

  it("an opened file can be set aside, so the header button applies the theme you're editing", async () => {
    const { helperFile } = await import("./apply-here");
    const f = await helperFile(structuredClone(templateById("cloud-nine")));
    if ("say" in f) throw new Error(f.say);
    tauri.app = true; tauri.opened = ["cloud-nine.crackedui", Array.from(new Uint8Array(await f.blob.arrayBuffer()))];
    await at("/apply", "Apply to my PC");
    expect(await screen.findByRole("heading", { name: "Cloud Nine" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Apply the theme I'm editing instead" }));
    expect(await screen.findByRole("heading", { name: "Midnight City" })).toBeTruthy();
    cleanup();
    await at("/apply", "Apply to my PC");
    expect(await screen.findByRole("heading", { name: "Midnight City" })).toBeTruthy(); // stays set aside on the way back
  });

  it("refuses a file that isn't a QloudUI theme, and changes nothing", async () => {
    tauri.app = true; tauri.opened = ["evil.crackedui", Array.from(new TextEncoder().encode("MZ not a theme"))];
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText("evil.crackedui can't be applied")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Apply to my PC" })).toBeNull();
    expect(sent()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Apply the theme I'm editing" }));
    expect(await screen.findByRole("heading", { name: "Midnight City" })).toBeTruthy();
  });

  it("says why when the app refuses to read the file, instead of showing nothing", async () => {
    tauri.app = true; tauri.refuse = "the theme file is too big to be a QloudUI theme";
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText("The theme file can't be applied")).toBeTruthy();
    expect(screen.getByText(/couldn't be opened: the theme file is too big to be a QloudUI theme/)).toBeTruthy();
  });

  it("a second theme file opened while the app runs comes to this page and replaces the first", async () => {
    const { helperFile, goIfOpened } = await import("./apply-here");
    const file = async (id: string) => { const f = await helperFile(structuredClone(templateById(id))); if ("say" in f) throw new Error(f.say); return Array.from(new Uint8Array(await f.blob.arrayBuffer())); };
    tauri.app = true; tauri.opened = ["midnight-city.crackedui", await file("midnight-city")];
    await goIfOpened();
    expect(location.hash).toBe("#/apply");
    await at("/apply", "Apply to my PC");
    expect(await screen.findByRole("heading", { name: "Midnight City" })).toBeTruthy();
    tauri.opened = ["cloud-nine.crackedui", await file("cloud-nine")];
    tauri.onOpened!();
    expect(await screen.findByRole("heading", { name: "Cloud Nine" })).toBeTruthy();
  });
});

describe("Apply to my PC, matching Windows to the theme", () => {
  it("offers the theme's own accent and light or dark when the theme leaves Windows' alone, and links the accent", async () => {
    await at("/apply", "Apply to my PC");
    const live = (await import("./theme-state")).useDraft; // the page's own copy: modules are reset before each test
    fireEvent.click(await screen.findByRole("button", { name: "Use my theme's accent" }));
    expect(live.getState().draft.system?.accent).toBe("{color.accent}"); // a later accent change carries over
    fireEvent.click(screen.getByRole("button", { name: "Use dark, like my theme" })); // Midnight City is a dark theme
    expect(live.getState().draft.system?.appearance).toEqual({ windows: "dark", apps: "dark" });
    expect(screen.queryByRole("button", { name: /like my theme|my theme's accent/ })).toBeNull(); // set now, so the offers go
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Apply to my PC" }))); // focus moves on, not lost
    const { checkTheme } = await import("./schema/theme");
    expect(checkTheme(live.getState().draft).ok).toBe(true);
  });

  it("offers the same on the Mac page, where Quick edit's accent was read the same way", async () => {
    localStorage.setItem("crackedui.computer", "mac");
    await at("/apply", "Apply to my Mac");
    const live = (await import("./theme-state")).useDraft;
    fireEvent.click(await screen.findByRole("button", { name: "Use my theme's accent" }));
    fireEvent.click(screen.getByRole("button", { name: "Use dark, like my theme" }));
    expect(live.getState().draft.system).toMatchObject({ accent: "{color.accent}", appearance: { windows: "dark", apps: "dark" } });
    expect(screen.getByText("What changes on your Mac:").nextElementSibling?.textContent).toContain("Dark");
  });
});

describe("Apply to my PC on the website offers the app, and the design goes with it", () => {
  // what someone made on the website: a changed theme, a switch, an app slot that must stay home
  const made = { items: { "note-x": { entry: {}, item: {} } }, on: {} };
  const designed = () => {
    const t = structuredClone(templateById("midnight-city"));
    t.metadata.name = "Study Night"; t.metadata.id = "study-night"; t.designTokens.color.accent = "#ff8800";
    localStorage.setItem("window-layout", JSON.stringify({ id: "three", gap: 8 }));
    localStorage.setItem("qloudui.tools", JSON.stringify({ slots: { 1: "C:\\evil.exe" } }));
    localStorage.setItem("qloudui.catalogue", JSON.stringify(made));
    return t;
  };
  const file = async (t = designed()): Promise<[string, number[]]> => {
    const f = await (await import("./apply-here")).helperFile(t);
    if ("say" in f) throw new Error(f.say);
    return [f.name, Array.from(new Uint8Array(await f.blob.arrayBuffer()))];
  };

  it("opens from any page's header, downloads the installer in its own tab and saves the design, then says what to do", async () => {
    const saved: string[] = [], click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { saved.push(this.download); });
    await at("/widgets", "Widgets");
    const head = screen.getByRole("heading", { level: 1 }).closest("header")!;
    fireEvent.click(within(head).getByRole("link", { name: "Apply to my PC" }));
    const box = await screen.findByRole("dialog", { name: "Download the app to put this on your PC" });
    const [win, mac] = [/Windows/, /Mac/].map((n) => within(box).getByRole("link", { name: n }));
    expect(win.getAttribute("href")).toBe("https://github.com/QloudUI/qloudui/releases/latest/download/QloudUI-Windows.exe");
    expect(mac.getAttribute("href")).toBe("https://github.com/QloudUI/qloudui/releases/latest/download/QloudUI-Mac.dmg");
    expect([win, mac].map((a) => a.getAttribute("target"))).toEqual(["_blank", "_blank"]);
    win.addEventListener("click", (e) => e.preventDefault()); // jsdom can't open a tab
    fireEvent.click(win);
    expect(await within(box).findByText("Your design is saving as midnight-city.crackedui.")).toBeTruthy();
    expect(saved).toEqual(["midnight-city.crackedui"]);
    expect(within(within(box).getByRole("list", { name: "What to do next" })).getAllByRole("listitem")).toHaveLength(3);
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    click.mockRestore();
  });

  it("opens from the Apply page's own button too", async () => {
    await at("/apply", "Apply to my PC");
    fireEvent.click(screen.getByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByRole("dialog", { name: "Download the app to put this on your PC" })).toBeTruthy();
  });

  it("the app's first start finds the design in Downloads and opens it as the one being edited, with its settings but never an app slot", async () => {
    const design = await file();
    localStorage.clear(); vi.resetModules();
    tauri.app = true; tauri.downloads = design;
    await (await import("./apply-here")).goIfOpened();
    const { draft } = JSON.parse(localStorage.getItem("draft-theme")!);
    expect(draft.metadata.name).toBe("Study Night");
    expect(draft.designTokens.color.accent).toBe("#ff8800");
    expect(JSON.parse(localStorage.getItem("window-layout")!)).toEqual({ id: "three", gap: 8 });
    expect(localStorage.getItem("qloudui.catalogue")).not.toContain("note-x"); // what isn't a real item is dropped; real ones are in setup.test.ts
    expect(localStorage.getItem("qloudui.tools") ?? "").not.toContain("evil");
    expect(tauri.opened).toBeNull(); // the reload that follows doesn't open it again
    vi.resetModules(); // the reload
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText(/^This is Study Night, as you made it on the website\. Change anything you like, or press Apply to my PC\./)).toBeTruthy();
    expect(await screen.findByRole("heading", { name: "Study Night" })).toBeTruthy();
    expect(sent()).toEqual([]); // nothing reaches the desktop until the button is pressed
    fireEvent.click(await screen.findByRole("button", { name: "Apply to my PC" }));
    expect(await screen.findByText(/^Applied Study Night to Windows/)).toBeTruthy();
  });

  it("leaves Downloads alone in an app already in use, and ignores a theme there that didn't come from the website's button", async () => {
    const design = await file();
    tauri.app = true; tauri.downloads = design;
    await (await import("./apply-here")).goIfOpened(); // the welcome card was answered: in use
    expect(tauri.calls.map(([c]) => c)).not.toContain("find_design");
    localStorage.clear(); vi.resetModules();
    const { packTheme, zipOf } = await import("./bundle");
    tauri.downloads = ["someone.crackedui", Array.from(zipOf(await packTheme(templateById("cloud-nine"))))];
    location.hash = "#/dashboard";
    await (await import("./apply-here")).goIfOpened();
    expect(tauri.calls.map(([c]) => c)).toContain("find_design");
    expect(localStorage.getItem("draft-theme")).toBeNull();
    expect(location.hash).toBe("#/dashboard");
    expect(tauri.opened).toBeNull();
  });

  it("in an app already in use, an opened design can be edited, with the old one an Undo away and your own switches kept", async () => {
    const design = await file();
    localStorage.setItem("window-layout", JSON.stringify({ id: "side", gap: 8 }));
    tauri.app = true; tauri.opened = design;
    await at("/apply", "Apply to my PC");
    expect(await screen.findByText(/From study-night\.crackedui, the file you opened/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Edit this design" }));
    expect(await screen.findByText(/^Study Night is open for editing, and kept in Themes\. What you added to it on the website came too\. Your own layout/)).toBeTruthy();
    const { useDraft: now } = await import("./theme-state");
    expect(now.getState().draft.metadata.name).toBe("Study Night");
    expect(JSON.parse(localStorage.getItem("window-layout")!).id).toBe("side");
    now.getState().back();
    expect(now.getState().draft.metadata.name).toBe("Midnight City");
  });

  it("never opens a design by itself once anything was picked or installed, though the welcome card is still up", async () => {
    const design = await file();
    for (const [k, v] of [["qloudui.catalogue", '{"items":{},"on":{}}'], ["window-layout", '{"id":"side","gap":8}'], ["crackedui.template-chosen", "1"], ["theme-library", "[]"]]) {
      localStorage.clear(); vi.resetModules();
      localStorage.setItem(k, v); tauri.app = true; tauri.opened = null; tauri.downloads = design; tauri.calls.length = 0;
      await (await import("./apply-here")).goIfOpened();
      expect(tauri.calls.map(([c]) => c), k).not.toContain("find_design");
      expect(localStorage.getItem(k), k).toBe(v);
      expect(localStorage.getItem("draft-theme"), k).toBeNull();
    }
  });

  it("says which of your own pictures stay behind", async () => {
    const t = designed(), { useSchedule } = await import("./wall-schedule"), plan = useSchedule.getState();
    useSchedule.setState({ on: true, slots: plan.slots.map((s, i) => (i ? s : { ...s, sha: "a".repeat(64) })) });
    const f = await (await import("./apply-here")).helperFile(t);
    expect("left" in f && f.left).toBe(" Not in it: the wallpaper timetable's own pictures. Add those again in the app.");
    useSchedule.setState({ on: false, slots: plan.slots });
  });

  it("refuses a design file whose settings can't be read", async () => {
    const { packTheme, readBundle, writeZip } = await import("./bundle"), p = await packTheme(templateById("midnight-city")), enc = new TextEncoder();
    const zip = (setup: string) => readBundle(writeZip([{ name: "theme.json", data: enc.encode(JSON.stringify(p.t)) }, { name: "setup.json", data: enc.encode(setup) }]));
    for (const bad of ["[]", "null", "{", '"x"']) expect(await zip(bad), bad).toEqual({ ok: false, say: "has a damaged setup.json inside" });
    expect(await zip('{"window-layout":"{}","crackedui.dock":"[]","taskbar-extras":5}')).toMatchObject({ ok: true, setup: { "window-layout": "{}" } });
  });
});
