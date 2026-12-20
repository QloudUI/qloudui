import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { templateById } from "./theme-state";
import { dockRect } from "./dock-fit";
import type { DockComponent, Theme } from "./schema/theme";

const tauri = vi.hoisted(() => ({ calls: [] as [string, unknown][], fail: "" }));
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => true,
  invoke: vi.fn(async (cmd: string, args?: unknown) => { tauri.calls.push([cmd, args]); if (tauri.fail) throw tauri.fail; return cmd === "work_area" ? { w: 1280, h: 672 } : null; }),
}));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

const AREA = { w: 1280, h: 672 };
const pin = { name: "Notes", path: "C:\\Windows\\notepad.exe" };
const withDock = (change: (d: DockComponent) => void, t: Theme = structuredClone(templateById("midnight-city"))) => {
  change(t.components.find((c): c is DockComponent => c.type === "dock")!); return t;
};
beforeEach(() => { tauri.calls = []; tauri.fail = ""; localStorage.clear(); });
afterEach(cleanup);

describe("where the dock window goes", () => {
  it("is the dock's own box when nothing grows, ignoring the theme's taskbar: Windows keeps its own", async () => {
    const { dockWindow } = await import("./dock-window");
    const t = withDock((d) => { delete d.props.magnify; d.frame.anchor = "bottom-center"; });
    const bare = { ...t, components: t.components.filter((c) => c.type !== "taskbar") };
    expect(dockWindow(t, AREA)).toEqual(dockRect(bare, AREA, 1));
  });

  it("leaves room above a bottom dock and at both ends for icons that grow", async () => {
    const { dockWindow } = await import("./dock-window");
    const t = withDock((d) => { d.props.magnify = 200; d.frame.anchor = "bottom-center"; });
    const r = dockRect({ ...t, components: t.components.filter((c) => c.type !== "taskbar") }, AREA, 1), w = dockWindow(t, AREA), icon = t.components.find((c): c is DockComponent => c.type === "dock")!.props.iconSize;
    expect(w.y + w.h).toBe(Math.round(r.y + r.h)); // its bottom stays where the dock's is
    expect(w.h - r.h).toBeGreaterThanOrEqual(icon); // a 200% icon grows by one icon
    expect(w.w).toBeGreaterThan(r.w);
  });

  it("leaves the room beside a side dock, on the side away from the screen edge", async () => {
    const { dockWindow } = await import("./dock-window");
    const t = withDock((d) => { d.props.magnify = 150; d.frame = { ...d.frame, anchor: "center-right", x: -12, y: 0 }; });
    const r = dockRect({ ...t, components: t.components.filter((c) => c.type !== "taskbar") }, AREA, 1), w = dockWindow(t, AREA);
    expect(w.x + w.w).toBe(Math.round(r.x + r.w));
    expect(w.x).toBeLessThan(r.x);
  });
});

describe("where the dock takes the pointer", () => {
  it("is the dock and the room above it, never the room at its ends: clicks there reach the window underneath", async () => {
    const { dockHot, dockWindow } = await import("./dock-window");
    const t = withDock((d) => { d.props.magnify = 200; d.frame.anchor = "bottom-center"; });
    const r = dockRect({ ...t, components: t.components.filter((c) => c.type !== "taskbar") }, AREA, 1), win = dockWindow(t, AREA), hot = dockHot(t, AREA);
    expect(hot).toEqual({ x: Math.round(r.x - win.x), y: 0, w: Math.round(r.w), h: win.h });
    expect(hot.w).toBeLessThan(win.w);
  });

  it("a dock at the top of the screen stays at the top, as the preview draws it", async () => {
    const { dockWindow } = await import("./dock-window");
    const w = dockWindow(withDock((d) => { d.props.magnify = 150; d.frame = { ...d.frame, anchor: "top-center", y: 12 }; }), AREA);
    expect(w.y).toBe(12); // its room to grow is below it
  });
});

describe("the dock window's page", () => {
  it("draws a tile per pinned app that opens it, and no empty slots on the real screen", async () => {
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.props.pinned = [pin]; })));
    const { DockWindow } = await import("./dock-window");
    render(<DockWindow />);
    const tile = screen.getByRole("button", { name: "Open Notes" });
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(document.querySelector('[data-part="dock"]')!.children).toHaveLength(1); // previews keep 5 slots for the shape; the screen shows only real apps
    const launches = () => tauri.calls.filter(([c]) => c === "launch_pin");
    fireEvent.click(tile);
    await waitFor(() => expect(launches()).toEqual([["launch_pin", { i: 0 }]]));
    fireEvent.keyDown(tile, { key: "Enter" });
    await waitFor(() => expect(launches()).toHaveLength(2));
    expect(tauri.calls).toContainEqual(["pin_icon", { i: 0, size: 64 }]); // its own icon, asked for once
  });

  it("stays out of sight until its icons are in, or a moment has passed, so it never shows as a row of first letters turning into icons", async () => {
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.props.pinned = [pin]; })));
    const { DockWindow } = await import("./dock-window");
    render(<DockWindow />);
    const dock = document.querySelector<HTMLElement>('[data-part="dock"]')!;
    expect(dock.style.opacity).toBe("0"); expect(dock.style.pointerEvents).toBe("none"); // this app has no icon here: only the wait brings it up
    await waitFor(() => expect(dock.style.opacity).toBe("1"));
    expect(dock.style.pointerEvents).toBe("");
  });

  it("draws an installed Catalogue dock behind the tiles, and hears when the main window installs or removes one", async () => {
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.props.pinned = [pin]; })));
    const { DockWindow } = await import("./dock-window"), { useCatalogue, KEY } = await import("./catalogue-store"), { installItem, fixtureSource } = await import("./catalogue");
    useCatalogue.setState({ items: {}, on: {} }, true);
    render(<DockWindow />);
    const nav = () => document.querySelector<HTMLElement>('[data-part="dock"]')!;
    expect(nav().querySelector("[data-dock-look]")).toBeNull();
    await installItem((await fixtureSource.list()).find((e) => e.id === "dock-pebble")!); // what the main window does
    await waitFor(() => expect(nav().querySelector("[data-dock-look='Pebble']")).toBeTruthy());
    expect(nav().firstElementChild!.hasAttribute("data-dock-look")).toBe(true); // first, so it sits behind the tiles
    expect(screen.getAllByRole("button")).toHaveLength(1); // the tiles still work
    act(() => useCatalogue.setState({ items: {}, on: {} }, true)); // removed in the main window
    expect(nav().querySelector("[data-dock-look]")).toBeNull();
    expect(KEY).toBe("qloudui.catalogue");
  });

  it("says when an app couldn't be opened", async () => {
    tauri.fail = "C:\\Windows\\notepad.exe isn't on this computer";
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.props.pinned = [pin]; })));
    const { DockWindow } = await import("./dock-window");
    render(<DockWindow />);
    fireEvent.click(screen.getByRole("button", { name: "Open Notes" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Open Notes" }).getAttribute("title")).toBe(`Notes couldn't be opened: ${tauri.fail}`));
    expect(screen.getByRole("button", { name: "Open Notes" }).textContent).toContain("!"); // marked where it can be seen
    expect(screen.getByRole("status").textContent).toBe(`Notes couldn't be opened: ${tauri.fail}`); // said out loud too
  });

  it("draws the dock from the work area Apply measured, not the screen's own rounded size", async () => {
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.frame = { ...d.frame, anchor: "center-left", x: 12, y: 0 }; d.props.pinned = Array(24).fill(pin); })));
    localStorage.setItem("crackedui.dock.area", JSON.stringify({ w: 1536, h: 400.8 }));
    const { DockWindow } = await import("./dock-window");
    render(<DockWindow />);
    const t = JSON.parse(localStorage.getItem("crackedui.dock")!) as Theme;
    expect(parseFloat((document.querySelector('[data-part="dock"]') as HTMLElement).style.height)).toBe(dockRect(t, { w: 1536, h: 400.8 }).h);
  });

  it("draws nothing from a saved theme that no longer passes the rules", async () => {
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.props.iconSize = 999; })));
    const { DockWindow, savedDock } = await import("./dock-window");
    expect(savedDock()).toBeNull();
    const { container } = render(<DockWindow />);
    expect(container.innerHTML).toBe("");
  });

  it("a new theme's dock keeps the apps of the dock you had, then adds the taskbar's, without doubles", async () => {
    const { showDock } = await import("./dock-window");
    await showDock(withDock((d) => { d.props.pinned = [pin]; }), true);
    await showDock(withDock((d) => { d.props.pinned = []; }, structuredClone(templateById("arena"))), true); // the next theme has no apps of its own
    expect(tauri.calls.filter(([c]) => c === "show_dock").map(([, a]) => (a as { list: string[] }).list)).toEqual([[pin.path], [pin.path]]);
  });

  it("an app you added follows you to the next theme until you take it off; a taskbar one leaves when you unpin it", async () => {
    const { dockApps } = await import("./my-apps");
    const a = withDock((d) => { d.props.pinned = [pin]; }), arena = structuredClone(templateById("arena"));
    const brave = { name: "Brave", path: "C:\\a\\Brave.lnk" }, names = (x: { apps: { name: string }[] }) => x.apps.map((p) => p.name);
    const first = dockApps(a, true, { bar: [brave], kept: [], off: [] });
    expect(names(first)).toEqual(["Notes", "Brave"]);
    expect(first.kept).toEqual([pin]); // the taskbar's are never kept
    expect(names(dockApps(arena, true, { bar: [], kept: first.kept, off: [] }))).toEqual(["Notes"]); // another theme, Brave unpinned from the taskbar
    const friends = dockApps(a, false, { bar: [brave], kept: [], off: [] }); // a file someone else made brings none of its own, now or later
    expect([names(friends), friends.kept]).toEqual([["Brave"], []]);
  });

  it("an app taken off doesn't come back with the theme you go back to, and one kept outlives a theme without a dock", async () => {
    const { showDock } = await import("./dock-window"), { dropApps, useMyApps, wantApps } = await import("./my-apps");
    const arena = withDock((d) => { d.props.pinned = []; }, structuredClone(templateById("arena"))), none = structuredClone(arena);
    none.components = none.components.filter((c) => c.type !== "dock");
    const paint = { name: "Paint", path: "C:\\a\\Paint.lnk" }, lists = () => tauri.calls.filter(([c]) => c === "show_dock").map(([, a]) => (a as { list: string[] }).list);
    await showDock(withDock((d) => { d.props.pinned = [pin, paint]; }), true);
    await showDock(none, true);
    await showDock(arena, true);
    dropApps([paint]); // unticked in Studio
    expect(useMyApps.getState().kept).toEqual([pin]); // the previews know at once
    const first = withDock((d) => { d.props.pinned = [pin, paint]; }); // as it was saved, with Paint still on it
    await showDock(first, true);
    expect(lists()).toEqual([[pin.path, paint.path], [pin.path, paint.path], [pin.path]]);
    wantApps([paint]); // added again
    await showDock(first, true);
    expect(lists()[3]).toEqual([pin.path, paint.path]);
  });

  it("keeps the apps of a dock put up before the list was kept", async () => {
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.props.pinned = [pin]; })));
    const { keptApps } = await import("./my-apps");
    expect(keptApps()).toEqual([pin]);
  });

  it("comes back at the next start exactly as it was, adding nothing", async () => {
    const { restoreDock, showDock } = await import("./dock-window");
    await showDock(withDock((d) => { d.props.pinned = [pin]; }), true);
    await restoreDock();
    const lists = tauri.calls.filter(([c]) => c === "show_dock").map(([, a]) => a);
    expect(lists).toHaveLength(2); expect(lists[1]).toEqual(lists[0]);
  });

  it("a theme without a dock takes the last one away", async () => {
    localStorage.setItem("crackedui.dock", "{}");
    const { showDock } = await import("./dock-window");
    const t = structuredClone(templateById("midnight-city")); t.components = t.components.filter((c) => c.type !== "dock");
    await showDock(t, true);
    expect(tauri.calls.map(([c]) => c)).toEqual(["taskbar_pins", "hide_dock"]);
    expect(localStorage.getItem("crackedui.dock")).toBeNull();
  });
});
