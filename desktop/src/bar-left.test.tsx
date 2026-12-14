import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls = vi.hoisted(() => [] as [string, unknown][]);
const open = vi.hoisted(() => ({ apps: [] as unknown[] }));
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => true, invoke: vi.fn(async (cmd: string, args?: unknown) => { if (cmd === "open_apps") return open.apps; if (cmd === "open_app_icon") throw new Error("no icon"); if (cmd === "volume_now") return { level: 40, muted: false }; calls.push([cmd, args]); return null; }) }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn(async () => () => {}) }));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

import { ItemFile, ThemeItem, type PartItem } from "./schema/catalogue";
import { checkTheme, type TaskbarComponent, type Theme } from "./schema/theme";
import { fetchItem, fixtureSource, installItem, looksOf, removeItem } from "./catalogue";
import { barPlaceNow, placeOf, useCatalogue } from "./catalogue-store";
import { templateById } from "./theme-state";
import { beside } from "./taskbar-edge";
import { Preview } from "./preview";
import { LookCtx } from "./dock-look";
import { stackedClock, markStyle } from "./bar-options";
import { startFrame } from "./part-windows";
import { workArea } from "./layouts";
import { partOf, Taskbar } from "./shell-draw";
import { showBar, TaskbarWindow } from "./taskbar-window";
import { Thumb, useSeenItem } from "./shelf-thumb";
import { setRasterizer, useWallPacks } from "./wallpapers";
import { usePictures } from "./pictures";

URL.createObjectURL ||= (() => "blob:test") as never; URL.revokeObjectURL ||= (() => {}) as never;
// jsdom can't paint: a PNG header stands in for each wallpaper Sumi brings
let n = 0;
const fake = async () => { const b = new Uint8Array(33); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); new DataView(b.buffer).setUint32(16, 1280); new DataView(b.buffer).setUint32(20, 720); b[32] = ++n; return new Blob([b], { type: "image/png" }); };
beforeEach(async () => {
  for (const p of usePictures.getState().items) await usePictures.getState().remove(p.sha256);
  localStorage.clear(); calls.length = 0; open.apps = []; useCatalogue.setState({ items: {}, on: {} }, true); useWallPacks.setState({ packs: {} }, true); setRasterizer(fake);
});
afterEach(cleanup);

const entry = async (kind: string, name: string) => (await fixtureSource.list()).find((e) => e.kind === kind && e.name === name)!;
const sumi = async () => { const v = await fetchItem(fixtureSource, await entry("theme", "Sumi")); if (!v.ok || v.item.kind !== "theme") throw new Error("no Sumi"); return v.item; };
const sumiBar = async (): Promise<PartItem> => looksOf(await sumi()).taskbar!;
const plain = (name = "Plain"): PartItem => ItemFile.parse({ format: 1, kind: "taskbar", name, look: { box: { w: 400, h: 80, radius: "lg" }, blocks: [] } }) as PartItem;
const barOf = (t: Theme) => partOf(t, "taskbar") as TaskbarComponent;
const at = new Date(2026, 11, 14, 21, 40);

describe("a taskbar can stand on the left: the placement in the Catalogue look", () => {
  it("is optional, and a look without it is the very same look as before", () => {
    const p = plain();
    expect(p.look.box).toEqual({ w: 400, h: 80, radius: "lg" }); // no key added: an old item reads back unchanged
    expect(ItemFile.safeParse({ ...p, look: { ...p.look, box: { ...p.look.box, place: "left" } } }).success).toBe(true);
    expect(placeOf(p)).toBeUndefined();
  });
  it("round-trips through JSON, and only 'left' is a place", () => {
    const left = ItemFile.parse({ format: 1, kind: "taskbar", name: "L", look: { box: { w: 56, h: 720, radius: "pill", place: "left" }, blocks: [] } });
    expect(ItemFile.parse(JSON.parse(JSON.stringify(left)))).toEqual(left);
    expect(placeOf(left as PartItem)).toBe("left");
    for (const place of ["right", "top", "bottom", "Left", true, ""]) {
      expect(ItemFile.safeParse({ format: 1, kind: "taskbar", name: "L", look: { box: { w: 56, h: 720, radius: "pill", place }, blocks: [] } }).success, String(place)).toBe(false);
    }
  });
  it("is for a taskbar only: a dock, or any other part of a theme, can't carry it", () => {
    const box = { w: 56, h: 720, radius: "pill", place: "left" };
    expect(ItemFile.safeParse({ format: 1, kind: "dock", name: "D", look: { box, blocks: [] } }).success).toBe(false);
    const look = { box: { w: 56, h: 720, radius: "pill" }, blocks: [] };
    const theme = (parts: object) => ({ format: 1, kind: "theme", name: "T", palette: { accent: "#c8402f", text: "#1f1d1a", surface: "#efe9dc" }, parts });
    expect(ThemeItem.safeParse(theme({ dock: look, taskbar: { ...look, box } })).success).toBe(true);
    expect(ThemeItem.safeParse(theme({ dock: { ...look, box }, taskbar: look })).success).toBe(false);
  });
  it("Sumi's taskbar stands on the left, slim, with rounded ends", async () => {
    const t = (await sumi()).parts.taskbar!;
    expect(t.box).toMatchObject({ place: "left", radius: "pill", plate: "solid" });
    expect(t.box.h).toBeGreaterThan(t.box.w * 6); // drawn tall and slim
  });
});

describe("what opens from a bar on the left opens to its right", () => {
  it("hands back the same theme without a placement, and never touches the theme file", () => {
    const t = templateById("catppuccin-mocha");
    expect(beside(t, undefined)).toBe(t);
    const was = JSON.stringify(t), b = beside(t, "left");
    expect(JSON.stringify(t)).toBe(was); // the file keeps its own top or bottom
    expect(b).not.toBe(t);
    expect(beside(b, "left")).toBe(b); // twice is the same as once
    expect(checkTheme(t)).toMatchObject({ ok: true });
  });
  it("moves the bar, Start, Quick settings and notifications: Start from the top, the others from the foot", () => {
    const t = templateById("catppuccin-mocha"), gap = barOf(t).props.height + 12, b = beside(t, "left");
    expect(barOf(b).frame.anchor).toBe("center-left");
    expect(b.components.find((c) => c.type === "start")?.frame).toMatchObject({ anchor: "top-left", x: gap, y: 12 });
    for (const type of ["tray", "notifications"] as const) {
      const f = b.components.find((c) => c.type === type)?.frame;
      if (f) expect(f).toMatchObject({ anchor: "bottom-left", x: gap, y: -12 });
    }
  });
  it("leaves a Quick settings you put somewhere else where you put it", () => {
    const t = structuredClone(templateById("catppuccin-mocha")), tray = t.components.find((c) => c.type === "tray");
    if (!tray) return;
    tray.frame = { ...tray.frame, anchor: "center", x: 5, y: 5 };
    expect(beside(t, "left").components.find((c) => c.type === "tray")?.frame).toMatchObject({ anchor: "center", x: 5, y: 5 });
  });
  it("shows in the preview: Start's panel hangs off the left, not the bottom or the right", async () => {
    const t = templateById("catppuccin-mocha");
    const { container } = render(<Preview t={t} open="start" looks={{ taskbar: await sumiBar() }} />);
    const start = container.querySelector<HTMLElement>('[data-part="start"]')!, bar = container.querySelector<HTMLElement>('[data-part="taskbar"]')!;
    expect(bar.getAttribute("data-side")).toBe("left");
    expect(start.style.left).not.toBe(""); expect(start.style.right).toBe(""); expect(start.style.bottom).toBe("");
    // as it was: a bottom bar's Start opens from the bottom
    const old = render(<Preview t={t} open="start" />).container;
    expect(old.querySelector<HTMLElement>('[data-part="start"]')!.style.left).toContain("50%"); // centred, as it was
    expect(start.style.left).not.toContain("50%");
    expect(old.querySelector('[data-part="taskbar"]')!.getAttribute("data-side")).toBeNull();
  });
  it("the real Start window opens just clear of the bar, from the top of the work area", async () => {
    const t = templateById("catppuccin-mocha"), s = partOf(t, "start")!, area = { w: 1800, h: 1000 };
    const before = startFrame(t, s, area);
    useCatalogue.setState({ items: {}, on: {} }, true);
    const v = await fetchItem(fixtureSource, await entry("theme", "Sumi"));
    if (!v.ok) throw new Error("no Sumi");
    await installItem(await entry("theme", "Sumi"));
    expect(startFrame(t, s, area)).toMatchObject({ anchor: "top-left", x: 12, y: 12 });
    removeItem(await entry("theme", "Sumi"));
    expect(startFrame(t, s, area)).toEqual(before);
  });
});

describe("the bar drawn standing up", () => {
  const draw = async (extra: Partial<TaskbarComponent["props"]> = {}, where?: PartItem) => {
    const t = structuredClone(templateById("catppuccin-mocha")), b = barOf(t);
    b.props = { ...b.props, look: "bar", ...extra };
    return render(<LookCtx.Provider value={{ taskbar: where ?? (await sumiBar()) }}><Taskbar t={t} b={b} now={at} /></LookCtx.Provider>).container;
  };
  it("stacks the time: the hours over the minutes, then the day over the month", async () => {
    expect(stackedClock(at, "24h")).toMatchObject({ hours: "21", minutes: "40", day: "14" });
    expect(stackedClock(new Date(2026, 0, 5, 9, 7), "24h")).toMatchObject({ hours: "09", minutes: "07" });
    const c = await draw();
    const clock = c.querySelector('[data-item="clock"]')!;
    expect(clock.getAttribute("data-stacked")).not.toBeNull();
    const [h, m] = [...clock.children];
    expect(h.textContent).toMatch(/^\d\d$/); expect(m.textContent).toBe("40");
    expect(clock.textContent).not.toContain(":");
  });
  it("puts the icons in a column down the left edge, in the bar's own width", async () => {
    const c = await draw(), bar = c.querySelector<HTMLElement>('[data-part="taskbar"]')!;
    expect(bar.getAttribute("data-side")).toBe("left");
    expect(bar.style.flexDirection).toBe("column");
    expect(bar.style.height).toBe(""); expect(bar.style.right).toBe("");
    expect(bar.style.width).not.toBe(""); expect(bar.style.top).not.toBe(""); expect(bar.style.bottom).not.toBe("");
    const kids = [...bar.children].map((k) => k.getAttribute("data-item") ?? k.getAttribute("class")?.trim());
    expect(kids.indexOf("apps")).toBeGreaterThan(-1);
    // the bottom group (Quick settings, the clock) comes after the apps, so it sits at the foot
    expect(bar.querySelector('[data-item="clock"]')!.compareDocumentPosition(bar.querySelector('[data-item="apps"]')!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy(); // the apps come before the clock
  });
  it("keeps the look engine's surface: pill corners, the plate and the layer", async () => {
    const c = await draw(), bar = c.querySelector<HTMLElement>('[data-part="taskbar"]')!;
    expect(bar.style.borderRadius).toBe("999px");
    expect(c.querySelector("[data-dock-look]")).toBeTruthy();
  });
  it("the pills look stands up too: a column of capsules with the stacked clock", async () => {
    const c = await draw({ look: "pills" }), bar = c.querySelector<HTMLElement>('[data-part="taskbar"]')!;
    expect(bar.getAttribute("data-look")).toBe("pills"); expect(bar.getAttribute("data-side")).toBe("left");
    expect(bar.style.gridTemplateRows).not.toBe("");
    expect(bar.querySelector("[data-stacked]")).toBeTruthy();
  });
  it("marks a running app on the edge side, in each style, and the flat bar's marks are as they were", () => {
    const u = (n: number) => `${n}px`;
    for (const kind of [undefined, "dot", "underline", "glow"] as const) {
      const side = markStyle(kind, true, "#f00", "#fff", u, true)!, flat = markStyle(kind, true, "#f00", "#fff", u);
      expect(side.left, String(kind)).toBeDefined();
      if (kind !== "underline") expect(side.bottom).toBeUndefined(); // an underline runs the icon's whole height instead
      if (kind) expect(flat!.bottom).toBeDefined(); else expect(flat).toBeNull();
    }
    expect(markStyle(undefined, true, "#f00", "#fff", u, true)).toMatchObject({ width: "3px", height: "14px" }); // the long mark of the app in front
  });
  it("a bar that doesn't stand up draws exactly as before", async () => {
    const t = templateById("catppuccin-mocha"), b = barOf(t);
    const c = render(<Taskbar t={t} b={b} now={at} />).container, bar = c.querySelector<HTMLElement>('[data-part="taskbar"]')!;
    expect(bar.getAttribute("data-side")).toBeNull(); expect(bar.style.flexDirection).toBe("");
    expect(c.querySelector("[data-stacked]")).toBeNull();
    expect(bar.style.height).not.toBe(""); expect(bar.style.width).toBe("");
  });
  it("a Mac keeps its bar along the top", async () => {
    const t = templateById("catppuccin-mocha"), b = barOf(t);
    const c = render(<LookCtx.Provider value={{ taskbar: await sumiBar() }}><Taskbar t={t} b={b} now={at} flat /></LookCtx.Provider>).container;
    expect(c.querySelector('[data-part="taskbar"]')!.getAttribute("data-side")).toBeNull();
  });
});

describe("the card's picture", () => {
  it("Sumi's small desktop shows the rail down the left edge with its stacked time", async () => {
    const e = await entry("theme", "Sumi");
    const Card = () => <Thumb entry={e} state={useSeenItem(e, fixtureSource)} />;
    const { container } = render(<Card />);
    await vi.waitFor(() => expect(container.querySelector("[data-rail-clock]")).toBeTruthy());
    const rail = container.querySelector("[data-rail-clock]")!.parentElement as HTMLElement;
    expect(rail.style.left).toBe("2.5%"); expect(rail.style.flexDirection).toBe("column");
  });
});

describe("a bar on the left in the work area", () => {
  it("windows start to its right, and a bar that isn't there changes nothing", () => {
    const t = templateById("catppuccin-mocha"), s = { w: 1280, h: 720 }, was = workArea(t, s);
    expect(workArea(beside(t, undefined), s)).toEqual(was);
    const h = barOf(t).props.height, left = workArea(beside(t, "left"), s);
    expect(left).toMatchObject({ x: Math.max(was.x, h), w: s.w - Math.max(was.x, h) - (s.w - (was.x + was.w)) });
    expect(left.h).toBeGreaterThanOrEqual(was.h); // the bottom or top strip is no longer taken
  });
});

describe("installing and removing Sumi", () => {
  it("installs with the bar on the left, and Remove puts the previous placement back", async () => {
    expect(barPlaceNow()).toBeUndefined();
    const e = await entry("theme", "Sumi");
    await installItem(e);
    expect(barPlaceNow()).toBe("left");
    removeItem(e);
    expect(barPlaceNow()).toBeUndefined();
  });
  it("on top of another taskbar look, Remove brings that one back, and a later look without a placement stands the bar up again", async () => {
    const e = await entry("theme", "Sumi"), other = await entry("taskbar", (await fixtureSource.list()).find((x) => x.kind === "taskbar")!.name);
    await installItem(other); expect(barPlaceNow()).toBeUndefined();
    await installItem(e); expect(barPlaceNow()).toBe("left");
    await installItem(other); expect(barPlaceNow()).toBeUndefined(); // the last one on shows
    removeItem(other); expect(barPlaceNow()).toBe("left"); // Sumi's was under it
    removeItem(e); expect(barPlaceNow()).toBeUndefined();
  });
  it("asks the real bar to stand on the left edge, and to go back", async () => {
    const t = templateById("catppuccin-mocha");
    await showBar(t);
    expect(calls.filter(([c]) => c === "show_bar")).toEqual([["show_bar", { top: true, height: 48 }]]); // as always
    calls.length = 0;
    await installItem(await entry("theme", "Sumi"));
    await vi.waitFor(() => expect(calls.some(([c]) => c === "show_bar")).toBe(true)); // laid again at once
    const left = calls.find(([c]) => c === "show_bar")![1] as { top: boolean; height: number; left?: boolean };
    expect(left).toMatchObject({ top: false, left: true }); expect(left.height).toBeGreaterThanOrEqual(48);
    calls.length = 0;
    removeItem(await entry("theme", "Sumi"));
    await vi.waitFor(() => expect(calls.some(([c]) => c === "show_bar")).toBe(true));
    expect(calls.find(([c]) => c === "show_bar")![1]).toEqual({ top: true, height: 48 });
  });
  it("a preview over an icon on the left bar is placed by the icon's height on the bar, and on a flat bar by its width position", async () => {
    open.apps = [{ id: 11, key: "C:\\A\\notes.exe", name: "Notes", front: false }];
    const rect = { left: 10, top: 100, width: 20, height: 40, x: 10, y: 100, right: 30, bottom: 140, toJSON() {} } as DOMRect;
    const hover = async (name: string) => {
      cleanup(); calls.length = 0;
      await showBar(templateById("catppuccin-mocha"));
      render(<TaskbarWindow />);
      const notes = await screen.findByRole("button", { name: "Notes" });
      notes.getBoundingClientRect = () => rect;
      vi.useFakeTimers();
      try { calls.length = 0; fireEvent.pointerEnter(notes); act(() => { vi.advanceTimersByTime(500); }); } finally { vi.useRealTimers(); }
      return calls.find(([c]) => c === "show_preview")?.[1] as { id: number; x: number } | undefined || (() => { throw new Error(name); })();
    };
    expect((await hover("flat")).x).toBe(20); // the icon's middle from the bar's left edge
    await installItem(await entry("theme", "Sumi"));
    expect((await hover("left")).x).toBe(120); // from the bar's top edge
  });
});
