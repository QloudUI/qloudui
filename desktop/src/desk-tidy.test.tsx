import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { templateById, useDraft } from "./theme-state";

// the Rust side, faked: nothing here touches a Finder, a Dock or a real desktop
const tauri = vi.hoisted(() => ({ app: true, calls: [] as [string, unknown][], fail: {} as Record<string, string>, tidy: { moved: 12, left: 0, skipped: null } as unknown, cover: null as string | null, tidied: false, saved: false }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn(async () => () => {}) }));
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => tauri.app,
  invoke: vi.fn(async (cmd: string, args?: unknown) => {
    tauri.calls.push([cmd, args]);
    if (tauri.fail[cmd]) throw tauri.fail[cmd];
    if (cmd === "work_area") return { w: 1512, h: 944, sw: 1512, sh: 982, top: 38 };
    if (cmd === "tidy_desktop") return tauri.tidy;
    if (cmd === "wallpaper_cover") return tauri.cover;
    if (cmd === "desk_tidied") return tauri.tidied;
    if (cmd === "has_old_look") return tauri.saved;
    return null;
  }),
}));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
URL.createObjectURL ||= (() => "blob:test") as never;
const calls = (c: string) => tauri.calls.filter(([n]) => n === c);
let spies: { mockRestore: () => void }[] = [];
const asMac = () => { spies = [vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Macintosh"), vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel")]; };

beforeEach(() => {
  Object.assign(tauri, { app: true, calls: [], fail: {}, tidy: { moved: 12, left: 0, skipped: null }, cover: null, tidied: false, saved: false });
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  useDraft.setState({ baseId: "midnight-city", draft: structuredClone(templateById("midnight-city")), undo: null, parkedClock: null, past: [], future: [] });
  vi.stubGlobal("fetch", vi.fn(async () => new Response(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]))));
  vi.resetModules();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); spies.forEach((s) => s.mockRestore()); spies = []; });

describe("what icons keep clear of", () => {
  it("is the menu bar, the clock and widgets, the island, the dock and the bar, in points from the screen's top left", async () => {
    const { avoidBoxes } = await import("./desk-tidy");
    const t = templateById("midnight-city"), room = { w: 1512, h: 944, sw: 1512, sh: 982, top: 38 };
    const boxes = avoidBoxes(t, null, room);
    expect(boxes[0]).toEqual([0, 0, 1512, 38]); // the menu bar
    expect(boxes.every((b) => b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0)).toBe(true);
    expect(boxes.length).toBeGreaterThan(1); // and the theme's own parts
    // a theme with no clock, widgets, island or bar leaves only the menu bar
    const bare = structuredClone(t); bare.components = bare.components.filter((c) => c.type === "dock");
    expect(avoidBoxes(bare, null, room)).toEqual([[0, 0, 1512, 38]]);
    // the dock as it stands (with apps) adds its window, measured from the work area and moved down under the menu bar
    const withDock = avoidBoxes(bare, bare, room);
    expect(withDock).toHaveLength(2);
    expect(withDock[1][1]).toBeGreaterThanOrEqual(38);
  });

  it("keeps icons clear of a clock of automatic size without leaving a row empty under it", async () => {
    const { avoidBoxes } = await import("./desk-tidy");
    const room = { w: 1512, h: 944, sw: 1512, sh: 982, top: 38 };
    const t = structuredClone(templateById("midnight-city")), clock = t.components.find((c) => c.type === "clock")!;
    t.components = [clock];
    clock.frame = { ...clock.frame, width: "auto", height: "auto" };
    const auto = avoidBoxes(t, null, room)[1];
    clock.frame = { ...clock.frame, width: 200, height: 100 };
    const set = avoidBoxes(t, null, room)[1];
    expect(auto[2]).toBeGreaterThan(32);
    expect(auto[1] + auto[3]).toBeLessThan(38 + 8 + 115); // it ends inside the first row of icons
    expect(set[2]).toBe(200 + 24);
    clock.frame = { ...clock.frame, width: 240, height: 96 }; // as the template has it
    const shipped = avoidBoxes(t, null, room)[1];
    expect(shipped[1] + shipped[3]).toBeLessThan(38 + 8 + 115);
  });
});

describe("Apply on a Mac lines the desktop icons up", () => {
  it("after the parts are up, with the areas to keep clear, and says so", async () => {
    asMac();
    const { applyHere } = await import("./apply-here");
    const said = await applyHere(useDraft.getState().draft);
    const names = tauri.calls.map(([c]) => c);
    expect(names.indexOf("tidy_desktop")).toBeGreaterThan(names.indexOf("show_dock") < 0 ? 0 : names.indexOf("show_dock"));
    expect(names.indexOf("tidy_desktop")).toBeGreaterThan(names.indexOf("apply_look"));
    expect((calls("tidy_desktop")[0][1] as { avoid: number[][] }).avoid[0]).toEqual([0, 0, 1512, 38]);
    expect(said).toContain("Your desktop icons are lined up on the right.");
  });

  it("says how many didn't fit, and when Finder arranges them itself", async () => {
    asMac();
    const { applyHere } = await import("./apply-here");
    tauri.tidy = { moved: 20, left: 3, skipped: null };
    expect(await applyHere(useDraft.getState().draft)).toContain("lined up on the right. 3 didn't fit and stayed where they were.");
    tauri.tidy = { moved: 0, left: 0, skipped: "Finder arranges them itself" };
    expect(await applyHere(useDraft.getState().draft)).toContain("Your desktop icons stayed where they were: Finder arranges them itself.");
  });

  it("never fails the Apply when Finder refuses: the icons stay and the line says why", async () => {
    asMac();
    const { applyHere } = await import("./apply-here");
    tauri.fail.tidy_desktop = "macOS didn't let QloudUI control Finder.";
    const said = await applyHere(useDraft.getState().draft);
    expect(said).toMatch(/^Applied Midnight City to your Mac\./);
    expect(said).toContain("Your desktop icons stayed where they were: macOS didn't let QloudUI control Finder.");
    expect(said).not.toContain("..");
  });

  it("is left alone when the person said to leave them, and on Windows", async () => {
    asMac();
    localStorage.setItem("crackedui.desk.tidy", "off");
    const { applyHere } = await import("./apply-here");
    expect(await applyHere(useDraft.getState().draft)).not.toContain("desktop icons");
    expect(calls("tidy_desktop")).toHaveLength(0);
    spies.forEach((s) => s.mockRestore()); spies = [];
    localStorage.removeItem("crackedui.desk.tidy"); vi.resetModules(); tauri.calls = [];
    const win = await import("./apply-here");
    await win.applyHere(useDraft.getState().draft);
    expect(calls("tidy_desktop")).toHaveLength(0);
    expect(calls("wallpaper_cover")).toHaveLength(0);
  });

  it("names an app drawn over the wallpaper", async () => {
    asMac();
    tauri.cover = "Wallpaper Player";
    const { applyHere } = await import("./apply-here");
    expect(await applyHere(useDraft.getState().draft)).toContain("Your wallpaper is set, but Wallpaper Player is drawn over it. Quit it to see this theme's wallpaper.");
    tauri.cover = null;
    expect(await applyHere(useDraft.getState().draft)).not.toContain("drawn over it");
  });
});

describe("Put my old look back, with icons lined up", () => {
  it("counts the lined-up icons as something to put back, even when nothing else is", async () => {
    asMac();
    const { hasOldLook } = await import("./apply-here");
    expect(await hasOldLook()).toBe(false);
    tauri.tidied = true;
    expect(await hasOldLook()).toBe(true);
  });

  it("puts them back, and says so if it can't", async () => {
    asMac();
    const { restoreHere } = await import("./apply-here");
    expect(await restoreHere()).toBe("Your old look is back.");
    expect(calls("untidy_desktop")).toHaveLength(1);
    tauri.fail.untidy_desktop = "macOS didn't let QloudUI control Finder.";
    expect(await restoreHere()).toContain("Your desktop icons are still lined up: macOS didn't let QloudUI control Finder.");
  });

  it("doesn't touch the icons on Windows", async () => {
    const { restoreHere } = await import("./apply-here");
    await restoreHere();
    expect(calls("untidy_desktop")).toHaveLength(0);
  });
});

describe("the Desktop icons row on the Apply page", () => {
  async function page(heading: string) {
    const { createMemoryRouter, RouterProvider } = await import("react-router");
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/apply"] })} />);
    await screen.findByRole("heading", { level: 1, name: heading });
  }

  it("says they're lined up, and the link leaves them where they are, remembered", async () => {
    asMac();
    await page("Apply to my Mac");
    expect(await screen.findByText("Lined up on the right, clear of the clock and the dock")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Leave them where they are" }));
    expect(screen.getByText("Left where they are")).toBeTruthy();
    expect(localStorage.getItem("crackedui.desk.tidy")).toBe("off");
    fireEvent.click(screen.getByRole("button", { name: "Line them up" }));
    expect(screen.getByText("Lined up on the right, clear of the clock and the dock")).toBeTruthy();
    expect(localStorage.getItem("crackedui.desk.tidy")).toBe("on");
  });

  it("starts as the person left it", async () => {
    asMac();
    localStorage.setItem("crackedui.desk.tidy", "off");
    await page("Apply to my Mac");
    expect(await screen.findByText("Left where they are")).toBeTruthy();
  });

  it("isn't there on Windows, or on the website", async () => {
    await page("Apply to my PC");
    expect(screen.queryByText("Desktop icons")).toBeNull();
    cleanup(); tauri.app = false; vi.resetModules();
    await page("Apply to my PC");
    expect(screen.queryByText("Desktop icons")).toBeNull();
  });
});

describe("Apple's own desktop widgets", () => {
  const up = async (widget: boolean) => {
    const { showParts } = await import("./part-windows"), { fresh } = await import("./widgets"), t = structuredClone(templateById("midnight-city"));
    if (widget) t.components.push(fresh(t, { kind: "weather", look: "detailed", units: "c" }));
    await showParts(t);
    return calls("apple_widgets").map(([, a]) => a);
  };
  it("hide only while the theme brings its own, and show again when the parts go", async () => {
    asMac();
    expect(await up(false)).toEqual([{ hide: false }]);
    tauri.calls = [];
    expect(await up(true)).toEqual([{ hide: true }]);
    await (await import("./part-windows")).hideParts();
    expect(calls("apple_widgets").slice(-1)[0][1]).toEqual({ hide: false });
  });
  it("stay when the person keeps them, and are never touched on Windows", async () => {
    asMac();
    (await import("./part-windows")).setAppleHide(false);
    expect(await up(true)).toEqual([{ hide: false }]);
    spies.forEach((s) => s.mockRestore()); spies = []; tauri.calls = []; vi.resetModules();
    expect(await up(true)).toEqual([]);
  });
});
