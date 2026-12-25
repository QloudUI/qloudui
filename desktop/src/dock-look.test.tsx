import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, renderHook } from "@testing-library/react";
// @ts-ignore no @types/node in this project; vitest runs in Node, so fs is there
import { readFileSync } from "node:fs";
import { DockLook, plateStyle, useDockClock, useDockReadings, usedReadings, type Readings } from "./dock-look";
import { Preview } from "./preview";
import { SampleApps } from "./sample-apps";
import { templateById } from "./theme-state";
import { useCatalogue } from "./catalogue-store";
import { installItem, fixtureSource } from "./catalogue";
import { ItemFile, type Block, type PartItem as Item } from "./schema/catalogue";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); cleanup(); });

const C = { accent: "#5cd2ff", text: "#ffffff", surface: "#1c2230" };
const item = (blocks: Block[], box: Partial<Item["look"]["box"]> = {}): Item => ItemFile.parse({ format: 1, kind: "dock", name: "Test", look: { box: { w: 400, h: 80, radius: "lg", ...box }, blocks } }) as Item;
const layer = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-dock-look]")!;

describe("the preview's dock", () => {
  it("draws empty spots in the theme's text colour, as the real dock does, whatever colour the clock has", () => {
    const t = structuredClone(templateById("cumulus"));
    t.components.find((c) => c.type === "clock")!.style.color = "#ffffff";
    const { container } = render(<SampleApps.Provider value={false}><Preview t={t} /></SampleApps.Provider>); // as in the installed app
    const spot = container.querySelector<HTMLElement>("[data-part='dock'] > span")!;
    expect(spot.getAttribute("style")).toMatch(/rgba\(19, 31, 51/); // #131f33
  });
});

describe("the drawing engine", () => {
  it("draws every block where `at` says, as a share of the box, behind the icons and out of the pointer's way", () => {
    const { container } = render(<DockLook item={item([{ block: "bar", at: [40, 8, 200, 4] }])} colours={C} readings={{}} />);
    const l = layer(container), b = l.firstElementChild as HTMLElement;
    expect([l.getAttribute("aria-hidden"), l.style.pointerEvents, l.style.zIndex]).toEqual(["true", "none", "-1"]);
    expect([b.style.left, b.style.top, b.style.width, b.style.height]).toEqual(["10%", "10%", "50%", "5%"]);
  });

  it("says 'not available' for a reading the computer doesn't report, and never invents a number", () => {
    const blocks: Block[] = [{ block: "text", reading: "cpu", at: [0, 0, 100, 20] }, { block: "list", rows: ["memory", "time"], at: [0, 20, 100, 40] }];
    const { container, rerender } = render(<DockLook item={item(blocks)} colours={C} readings={{ cpu: null, memory: null, time: "09:41" }} />);
    expect(layer(container).textContent).toBe("not availableMemorynot availableTime09:41");
    rerender(<DockLook item={item(blocks)} colours={C} readings={{ cpu: 37, memory: 80, time: "09:41" }} />);
    expect(layer(container).textContent).toContain("37%");
  });

  it("draws a bar and a ring from a number, and only the track when there is none", () => {
    const blocks: Block[] = [{ block: "bar", reading: "battery", at: [0, 0, 100, 4] }, { block: "ring", reading: "battery", at: [0, 10, 20, 20] }];
    const full = render(<DockLook item={item(blocks)} colours={C} readings={{ battery: 50 }} />).container;
    expect((layer(full).firstElementChild!.firstElementChild!.firstElementChild as HTMLElement).style.transform).toBe("scaleX(0.5)");
    expect(layer(full).querySelectorAll("circle")).toHaveLength(2);
    cleanup();
    const none = render(<DockLook item={item(blocks)} colours={C} readings={{ battery: null }} />).container;
    expect(layer(none).firstElementChild!.firstElementChild!.firstElementChild).toBeNull();
    expect(layer(none).querySelectorAll("circle")).toHaveLength(1);
  });

  it("draws a graph only once it has two readings", () => {
    const g = item([{ block: "graph", reading: "cpu", at: [0, 0, 100, 40] }]);
    const { container, rerender } = render(<DockLook item={g} colours={C} readings={{ cpu: 10 }} />);
    expect(layer(container).querySelector("polyline")).toBeNull();
    rerender(<DockLook item={g} colours={C} readings={{ cpu: 60 }} />);
    expect(layer(container).querySelector("polyline")!.getAttribute("points")!.split(" ")).toHaveLength(2);
  });

  it("redraws only when something it shows changes", () => {
    const i = item([{ block: "text", reading: "time", at: [0, 0, 100, 20] }]);
    let drawn = 0; // the layer maps over its blocks every time it draws, so count that
    i.look.blocks = new Proxy(i.look.blocks, { get: (t, k, r) => { if (k === "map") drawn++; return Reflect.get(t, k, r); } });
    const view = (colours: typeof C, readings: Readings) => <DockLook item={i} colours={colours} readings={readings} />;
    const { container, rerender } = render(view(C, { time: "09:41" }));
    expect(drawn).toBe(1);
    rerender(view({ ...C }, { time: "09:41" })); // new objects, same values
    expect(drawn).toBe(1); // nothing was drawn again
    rerender(view(C, { time: "09:42" }));
    expect(drawn).toBe(2);
    expect(layer(container).textContent).toBe("09:42");
  });

  it("moves only opacity and transform: no transition on layout, and the keyframes touch nothing else", () => {
    const blocks: Block[] = [{ block: "bar", at: [0, 0, 100, 4], motion: "drift" }, { block: "icon", icon: "bolt", at: [0, 10, 10, 10], motion: "pulse" }];
    const { container } = render(<DockLook item={item(blocks)} colours={C} readings={{}} />);
    expect([...layer(container).querySelectorAll<HTMLElement>("*")].every((e) => !e.style.transition && !e.style.animation)).toBe(true);
    expect([...layer(container).children].map((e) => e.className)).toEqual(["look-drift", "look-pulse"]);
    const css: string = readFileSync("src/App.css", "utf8");
    const frames = [...css.matchAll(/@keyframes (look-[a-z]+) \{([^]*?\})\s*\}/g)];
    expect(frames.map((m) => m[1]).sort()).toEqual(["look-bob", "look-drift", "look-pulse", "look-spin", "look-sweep"]);
    for (const m of frames) for (const prop of m[2].matchAll(/([a-z-]+)\s*:/g)) expect(["opacity", "transform"], `${m[1]} ${prop[1]}`).toContain(prop[1]);
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.look-pulse[^]*?\.look-drift/); // and none of it under reduced motion
  });
});

describe("the dock's own surface", () => {
  it("is left alone with no look, and takes the look's corners and plate with one", () => {
    expect(plateStyle(null, C)).toBeNull();
    expect(plateStyle(item([]), C)).toEqual({ isolation: "isolate", borderRadius: 22 });
    expect(plateStyle(item([], { radius: "pill", plate: "none" }), C)).toMatchObject({ borderRadius: 999, background: "transparent", border: "none" });
    expect(plateStyle(item([], { plate: "solid" }), C)).toMatchObject({ background: C.surface });
  });
});

describe("readings", () => {
  it("lists only what the look uses", () => {
    expect([...usedReadings(item([{ block: "text", reading: "time", at: [0, 0, 9, 9] }, { block: "list", rows: ["cpu", "time"], at: [0, 0, 9, 9] }, { block: "picture", art: "dots", at: [0, 0, 9, 9] }]))].sort()).toEqual(["cpu", "time"]);
    expect(usedReadings(null).size).toBe(0);
  });

  it("asks the computer for nothing a look doesn't use: no battery request, no timer", () => {
    const getBattery = vi.fn(() => Promise.resolve({ level: 0.5, charging: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { getBattery }));
    vi.useFakeTimers();
    const none = item([{ block: "bar", at: [0, 0, 9, 4] }]);
    const r = renderHook(() => { const now = useDockClock(none); return useDockReadings(none, now); });
    expect(r.result.current).toEqual({});
    expect(getBattery).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("gives the time as text and the battery as a number, and stops its timer with the dock", async () => {
    const getBattery = vi.fn(() => Promise.resolve({ level: 0.42, charging: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { getBattery }));
    const i = item([{ block: "text", reading: "time", at: [0, 0, 50, 10] }, { block: "bar", reading: "battery", at: [0, 20, 50, 4] }, { block: "text", reading: "cpu", at: [0, 30, 50, 10] }]);
    const r = renderHook(() => useDockReadings(i, new Date(2026, 11, 14, 9, 41)));
    await act(async () => {});
    const got = r.result.current as Readings;
    expect(typeof got.time).toBe("string");
    expect(got.battery).toBe(42);
    expect(got.cpu).toBeNull(); // the app doesn't read the processor yet: it says so
    vi.useFakeTimers();
    const clock = renderHook(() => useDockClock(i));
    expect(vi.getTimerCount()).toBe(1);
    clock.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("the preview", () => {
  const dockOf = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-part="dock"]')!;
  it("draws a theme exactly as before when no dock is installed", () => {
    const { container } = render(<Preview t={templateById("midnight-city")} os="windows" />);
    expect(dockOf(container)).toBeTruthy();
    expect(container.querySelector("[data-dock-look]")).toBeNull();
    expect(dockOf(container).style.isolation).toBe("");
  });

  it("draws the installed dock, an explicit one in its place, and the theme's own for null", async () => {
    const e = (await fixtureSource.list()).find((x) => x.id === "dock-ribbon")!;
    await installItem(e);
    const t = templateById("midnight-city");
    const { container, rerender } = render(<Preview t={t} os="windows" />);
    expect(dockOf(container).querySelector("[data-dock-look='Ribbon']")).toBeTruthy();
    rerender(<Preview t={t} os="windows" dockLook={item([])} />);
    expect(dockOf(container).querySelector("[data-dock-look='Test']")).toBeTruthy();
    rerender(<Preview t={t} os="windows" dockLook={null} />);
    expect(container.querySelector("[data-dock-look]")).toBeNull();
  });

  it("keeps a Mac's own dock: a catalogue dock is a Windows look", async () => {
    await installItem((await fixtureSource.list())[0]);
    const { container } = render(<Preview t={templateById("midnight-city")} os="mac" />);
    expect(container.querySelector("[data-dock-look]")).toBeNull();
  });
});
