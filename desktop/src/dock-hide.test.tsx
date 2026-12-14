import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { templateById } from "./theme-state";
import type { DockComponent, Theme } from "./schema/theme";

const tauri = vi.hoisted(() => ({ calls: [] as [string, unknown][], covered: false }));
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => true,
  invoke: vi.fn(async (cmd: string, args?: unknown) => { tauri.calls.push([cmd, args]); return cmd === "dock_front" ? tauri.covered : cmd === "work_area" ? { w: 1280, h: 672 } : null; }),
}));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

import { awayState, hideMode, isAway, LEAVE_MS } from "./dock-hide";
import { dockEdge } from "./dock-window";
import { SettingsPage } from "./settings";
import { useDockHide } from "./desk-prefs";

const AREA = { w: 1280, h: 672 };
const withDock = (change: (d: DockComponent) => void) => {
  const t: Theme = structuredClone(templateById("midnight-city"));
  change(t.components.find((c): c is DockComponent => c.type === "dock")!); return t;
};
const away = (nav: HTMLElement) => nav.getAttribute("inert") !== null;
const calls = (cmd: string) => tauri.calls.filter(([c]) => c === cmd).map(([, a]) => a);
const last = (cmd: string) => { const c = calls(cmd); return c[c.length - 1]; };
beforeEach(() => { tauri.calls = []; tauri.covered = false; localStorage.clear(); useDockHide.setState({ on: true }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("when the dock is away", () => {
  it("the theme's own hide always hides; Settings decides whether a window over the dock does", () => {
    expect(hideMode(true, false)).toBe("always");
    expect(hideMode(false, true)).toBe("overlap");
    expect(hideMode(false, false)).toBe("never");
    expect(isAway("overlap", false, false)).toBe(false); // a clear desktop: in view
    expect(isAway("overlap", true, false)).toBe(true); // an app over it: away
    expect(isAway("overlap", true, true)).toBe(false); // the edge touched: back
    expect(isAway("always", false, false)).toBe(true);
    expect(isAway("always", false, true)).toBe(false);
    expect(isAway("never", true, false)).toBe(false); // the old always-visible dock
  });

  it("tells the Rust side when only the edge strip may take the pointer", () => {
    expect([awayState("never", false), awayState("overlap", false), awayState("overlap", true), awayState("always", true)]).toEqual([0, 1, 2, 2]);
  });
});

describe("the edge that calls the dock back", () => {
  it("is a thin strip at the screen edge the dock sits on, along its window", () => {
    const bottom = withDock((d) => { d.frame.anchor = "bottom-center"; });
    const b = dockEdge(bottom, AREA);
    expect(b.edge).toBe("bottom");
    expect(b.strip.y + b.strip.h).toBe(AREA.h);
    expect(b.strip.h).toBeLessThanOrEqual(4);
    expect(b.strip.w).toBeGreaterThanOrEqual(240); // even a dock with one app has an edge you can hit
    expect(b.strip.x).toBeGreaterThanOrEqual(0);
    const top = dockEdge(withDock((d) => { d.frame.anchor = "top-center"; }), AREA);
    expect([top.edge, top.strip.y]).toEqual(["top", 0]);
    const l = dockEdge(withDock((d) => { d.frame.anchor = "center-left"; }), AREA), r = dockEdge(withDock((d) => { d.frame.anchor = "center-right"; }), AREA);
    expect([l.edge, l.strip.x, r.edge, r.strip.x + r.strip.w]).toEqual(["left", 0, "right", AREA.w]);
    expect(l.strip.w).toBeLessThanOrEqual(4);
  });
});

describe("the dock window slides away and comes back", () => {
  const dock = () => document.querySelector<HTMLElement>('[data-part="dock"]')!;
  const up = async (change: (d: DockComponent) => void) => {
    localStorage.setItem("crackedui.dock", JSON.stringify(withDock((d) => { d.props.pinned = [{ name: "Notes", path: "C:\\Windows\\notepad.exe" }]; change(d); })));
    const { DockWindow } = await import("./dock-window");
    const view = render(<DockWindow />);
    await act(async () => {});
    return view;
  };
  const front = (covered: boolean) => act(() => { window.dispatchEvent(new CustomEvent("dock-front", { detail: covered })); });

  it("stays in view on a clear desktop, goes when a window reaches it, and tells Rust", async () => {
    await up((d) => { d.props.autoHide = false; });
    expect(away(dock())).toBe(false);
    front(true);
    expect(away(dock())).toBe(true);
    expect(dock().style.opacity).toBe("0");
    expect(dock().style.transform).not.toBe("");
    expect(last("dock_away")).toEqual({ state: 2 });
    front(false);
    expect(away(dock())).toBe(false);
    expect(last("dock_away")).toEqual({ state: 1 });
  });

  it("a page loaded while a window already reaches the dock asks once, and starts away", async () => {
    tauri.covered = true;
    await up((d) => { d.props.autoHide = false; });
    expect(away(dock())).toBe(true);
  });

  it("touching the edge brings it back, and it goes again a moment after the pointer leaves", async () => {
    await up((d) => { d.props.autoHide = false; });
    front(true);
    vi.useFakeTimers();
    act(() => { window.dispatchEvent(new CustomEvent("dock-edge")); });
    expect(away(dock())).toBe(false);
    act(() => { document.querySelector("[data-stage]")!.dispatchEvent(new PointerEvent("pointerleave")); }); // what dock.rs sends
    act(() => { vi.advanceTimersByTime(LEAVE_MS - 50); });
    expect(away(dock())).toBe(false);
    act(() => { vi.advanceTimersByTime(100); });
    expect(away(dock())).toBe(true);
  });

  it("a theme that hides the dock always starts away, whatever Settings says", async () => {
    localStorage.setItem("crackedui.dock.hide", "off");
    await up((d) => { d.props.autoHide = true; });
    expect(away(dock())).toBe(true);
  });

  it("with the Settings switch off a window over the dock changes nothing, and Rust is told it never hides", async () => {
    localStorage.setItem("crackedui.dock.hide", "off");
    await up((d) => { d.props.autoHide = false; });
    front(true);
    expect(away(dock())).toBe(false);
    expect(last("dock_away")).toEqual({ state: 0 });
  });

  it("hears the Settings switch from the main window while it is up", async () => {
    await up((d) => { d.props.autoHide = false; });
    front(true);
    expect(away(dock())).toBe(true);
    localStorage.setItem("crackedui.dock.hide", "off");
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: "crackedui.dock.hide" })); });
    expect(away(dock())).toBe(false);
  });
});

describe("the Settings switch", () => {
  it("is on until turned off, and is kept", () => {
    render(<MemoryRouter><SettingsPage /></MemoryRouter>);
    const sw = screen.getByRole("switch", { name: "Dock: hide when an app overlaps it" }) as HTMLInputElement;
    expect(sw.checked).toBe(true);
    fireEvent.click(sw);
    expect(sw.checked).toBe(false);
    expect(localStorage.getItem("crackedui.dock.hide")).toBe("off");
  });
});
