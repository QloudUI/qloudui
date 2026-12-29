import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { nextOf, poolOf, rotateMs, rotateWallpaper, sceneCss, sceneSvg, setRasterizer, useWallPacks, W, H } from "./wallpapers";
import { effectsAt, NO_ENV, plainWords } from "./plugins";
import { fetchItem, fixtureSource, installItem, removeItem } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { templateById, useDraft } from "./theme-state";
import { usePictures } from "./pictures";
import { Catalogue } from "./shelf";
import { WallpaperItem, type Scene } from "./schema/catalogue";
import { applyEffects } from "./plugin-runner";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
URL.createObjectURL ||= (() => "blob:test") as never; URL.revokeObjectURL ||= (() => {}) as never;
// jsdom can't paint: a PNG header with a different size per scene stands in for the picture
let n = 0;
const fake = async () => { const b = new Uint8Array(33); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); new DataView(b.buffer).setUint32(16, 1280); new DataView(b.buffer).setUint32(20, 720); b[32] = ++n; return new Blob([b], { type: "image/png" }); };
beforeEach(async () => {
  for (const p of usePictures.getState().items) await usePictures.getState().remove(p.sha256);
  localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); useWallPacks.setState({ packs: {} }, true); setRasterizer(fake);
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
});
afterEach(() => { cleanup(); vi.useRealTimers(); }); // also after a failed test, or every later one waits on a clock that stands still
const entry = async (kind: string, name: string) => (await fixtureSource.list()).find((e) => e.kind === kind && e.name === name)!;

describe("painting a scene", () => {
  it("makes an SVG of the right size with the gradient, the glow and the grain, from the item's own numbers", async () => {
    const v = await fetchItem(fixtureSource, await entry("wallpaper", "Sumi Ink"));
    if (!v.ok || v.item.kind !== "wallpaper") throw new Error("no pack");
    const svg = sceneSvg(v.item.scenes[0]);
    expect(svg).toContain(`width="${W}" height="${H}"`); expect(svg).toContain("<linearGradient"); expect(svg).toContain("<radialGradient"); expect(svg).toContain("feTurbulence");
    expect(svg).not.toMatch(/<script|href|http:\/\/(?!www\.w3\.org)/); // nothing in it can run or fetch
    expect(sceneCss(v.item.scenes[1])).toMatch(/^radial-gradient\(.*\), linear-gradient\(\d+deg, #/);
    expect(new Set(v.item.scenes.map((s) => JSON.stringify(s))).size).toBe(v.item.scenes.length); // every scene differs
  });
  it("a pack has 6 to 12 scenes, hex colours, and nothing else", () => {
    const scene = { angle: 10, stops: [{ at: 0, color: "#000000" }, { at: 100, color: "#ffffff" }] };
    const ok = (x: object) => WallpaperItem.safeParse({ format: 1, kind: "wallpaper", name: "P", scenes: Array(6).fill(scene), ...x }).success;
    expect(ok({})).toBe(true); expect(ok({ scenes: Array(5).fill(scene) })).toBe(false); expect(ok({ scenes: Array(13).fill(scene) })).toBe(false);
    expect(ok({ scenes: Array(6).fill({ ...scene, stops: [{ at: 0, color: "red" }, { at: 1, color: "#fff" }] }) })).toBe(false);
    expect(ok({ scenes: Array(6).fill({ ...scene, url: "x" }) })).toBe(false);
  });
});

describe("installing and removing a pack", () => {
  it("keeps its pictures, makes the first the wallpaper, and Remove takes them out", async () => {
    const e = await entry("wallpaper", "Dune Hour");
    const said = await installItem(e);
    expect(said).toContain("6 wallpapers");
    expect(useWallPacks.getState().packs[e.id]).toHaveLength(6);
    expect(usePictures.getState().items).toHaveLength(6);
    const d = useDraft.getState().draft;
    expect(d.assets.find((a) => a.id === d.displays[0].wallpaper.asset)?.sha256).toBe(useWallPacks.getState().packs[e.id][0]);
    expect(useCatalogue.getState().items[e.id]).toBeTruthy();
    expect(useCatalogue.getState().on).toEqual({}); // a pack is no part's look
    removeItem(e);
    await waitFor(() => expect(usePictures.getState().items).toHaveLength(0));
    expect(useWallPacks.getState().packs).toEqual({});
  });
  it("says so and keeps nothing when the window can't paint", async () => {
    setRasterizer(async () => null);
    const e = await entry("wallpaper", "Dune Hour");
    expect(await installItem(e)).toContain("can't paint");
    expect(useCatalogue.getState().items).toEqual({}); expect(usePictures.getState().items).toHaveLength(0);
  });
  it("a picture two packs share stays until both are gone", async () => {
    useWallPacks.setState({ packs: { a: ["a".repeat(64), "b".repeat(64)], b: ["b".repeat(64)] } });
    const { removeWallpapers } = await import("./wallpapers");
    await removeWallpapers("a");
    expect(poolOf(useWallPacks.getState().packs)).toEqual(["b".repeat(64)]);
  });
  it("has its own shelf with its own button", async () => {
    render(<Catalogue />);
    fireEvent.click(await screen.findByRole("tab", { name: /^Wallpapers/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Get Dune Hour" }));
    fireEvent.click(await screen.findByRole("button", { name: "Use Dune Hour" }));
    await screen.findByRole("button", { name: "Stop using Dune Hour" });
    expect(screen.queryByRole("button", { name: /^Try on/ })).toBeNull(); // a picture is not tried on a part
  });
});

describe("wallpaper rotation", () => {
  it("goes round the pictures of the installed packs, in order, or at random but never the same one twice", () => {
    const pool = ["a", "b", "c"];
    expect([nextOf(pool, "a", false), nextOf(pool, "c", false), nextOf(pool, undefined, false), nextOf([], "a", false)]).toEqual(["b", "a", "a", null]);
    for (let i = 0; i < 20; i++) expect(nextOf(pool, "b", true, () => i / 20)).not.toBe("b");
    expect(nextOf(["x"], "x", true)).toBe("x");
  });
  it("changes the theme's wallpaper to the next picture", async () => {
    await installItem(await entry("wallpaper", "Dune Hour"));
    const wall = () => { const d = useDraft.getState().draft; return d.assets.find((a) => a.id === d.displays[0].wallpaper.asset)?.sha256; };
    const first = wall(), packs = useWallPacks.getState().packs;
    rotateWallpaper(false);
    expect(wall()).toBe(Object.values(packs)[0][1]); expect(wall()).not.toBe(first);
  });
  it("the recipes ask for 5, 15 or 60 minutes, or a shuffle, and say so", async () => {
    const get = async (name: string) => { const v = await fetchItem(fixtureSource, await entry("plugin", name)); if (!v.ok || v.item.kind !== "plugin") throw new Error(name); return v.item; };
    expect(effectsAt([await get("Rotate Every 5 Minutes")], new Date(), NO_ENV)).toEqual({ rotate: "5" });
    expect(rotateMs("5")).toBe(300_000); expect(rotateMs("60")).toBe(3_600_000); expect(rotateMs("shuffle")).toBe(900_000);
    expect(plainWords(await get("Rotate Every Hour"))).toContain("the wallpaper changes every hour");
    expect(plainWords(await get("Shuffle Wallpapers"))).toContain("in a different order each time");
  });
  it("runs one timer while a recipe asks, and none after", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] }); // the rotation is an interval; a slow computer still has other timers of its own running
    const { PluginRunner } = await import("./plugin-runner");
    const v = await fetchItem(fixtureSource, await entry("plugin", "Rotate Every 5 Minutes")); void v;
    const { unmount } = render(<PluginRunner />);
    expect(vi.getTimerCount()).toBe(0);
    await installItem(await entry("plugin", "Rotate Every 5 Minutes"));
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
    unmount(); applyEffects({});
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("Sumi: ink strokes, a seal, and a theme that brings its wallpapers", () => {
  it("paints strokes and a seal as plain shapes, nothing that runs or fetches, and the schema holds them in bounds", async () => {
    const v = await fetchItem(fixtureSource, await entry("wallpaper", "Sumi Ink"));
    if (!v.ok || v.item.kind !== "wallpaper") throw new Error("no pack");
    expect(v.item.scenes.length).toBeGreaterThanOrEqual(6);
    expect(new Set(v.item.scenes.map((s) => JSON.stringify(s))).size).toBe(v.item.scenes.length);
    const svg = sceneSvg(v.item.scenes[0]);
    expect(svg).toContain("<path"); expect(svg).toContain("feDisplacementMap"); expect(svg).toContain("#c8402f");
    expect(svg).not.toMatch(/<script|href|http:\/\/(?!www\.w3\.org)/);
    expect(sceneCss(v.item.scenes[0])).toContain("radial-gradient");
    const scene = { angle: 10, stops: [{ at: 0, color: "#000000" }, { at: 100, color: "#ffffff" }] };
    const ok = (x: object) => WallpaperItem.safeParse({ format: 1, kind: "wallpaper", name: "P", scenes: Array(6).fill({ ...scene, ...x }) }).success;
    expect(ok({ strokes: [{ x: 1, y: 1, len: 50, thick: 3, angle: 10, opacity: 50, color: "#111111" }] })).toBe(true);
    expect(ok({ strokes: Array(9).fill({ x: 1, y: 1, len: 50, thick: 3, angle: 10, opacity: 50, color: "#111111" }) })).toBe(false);
    expect(ok({ strokes: [{ x: 1, y: 1, len: 50, thick: 3, angle: 10, opacity: 50, color: "red" }] })).toBe(false);
    expect(ok({ seal: { x: 5, y: 5, size: 40, color: "#c8402f", opacity: 80 } })).toBe(false);
  });
  it("the Sumi theme puts its looks and its wallpapers on, and Remove takes both away again", async () => {
    const theme = await entry("theme", "Sumi"), was = JSON.stringify(useDraft.getState().draft.displays[0].wallpaper);
    const said = await installItem(theme);
    expect(said).toContain("Sumi is on"); expect(said).toContain("6 wallpapers");
    expect(useWallPacks.getState().packs[theme.id]).toHaveLength(6);
    expect(usePictures.getState().items).toHaveLength(6);
    expect(Object.keys(useCatalogue.getState().on).sort()).toEqual(["dock", "island", "launcher", "start", "taskbar"]);
    removeItem(theme);
    await waitFor(() => expect(usePictures.getState().items).toHaveLength(0));
    expect(useWallPacks.getState().packs).toEqual({}); expect(useCatalogue.getState()).toMatchObject({ items: {}, on: {} });
    void was; // the wallpaper the theme used stays until Undo, as with any pack
  });
  it("installing the theme and the Sumi Ink pack together keeps one copy of each picture, and removing one leaves the other's", async () => {
    setRasterizer(async (svg) => { const b = new Uint8Array(33); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); new DataView(b.buffer).setUint32(16, 1280); new DataView(b.buffer).setUint32(20, 720); b[32] = svg.length % 251; b[31] = svg.length % 13; return new Blob([b], { type: "image/png" }); });
    const theme = await entry("theme", "Sumi"), pack = await entry("wallpaper", "Sumi Ink");
    await installItem(theme); await installItem(pack);
    expect(usePictures.getState().items.length).toBeLessThanOrEqual(6);
    removeItem(theme);
    await waitFor(() => expect(useWallPacks.getState().packs[theme.id]).toBeUndefined());
    expect(usePictures.getState().items.length).toBeGreaterThan(0);
    removeItem(pack);
    await waitFor(() => expect(usePictures.getState().items).toHaveLength(0));
  });
});

describe("Sumi's card", () => {
  it("draws the theme's small desktop on its own paper picture, not the dark stand-in", async () => {
    const { Thumb, useSeenItem } = await import("./shelf-thumb");
    const e = await entry("theme", "Sumi");
    const Card = () => <Thumb entry={e} state={useSeenItem(e, fixtureSource)} />;
    const { container } = render(<Card />);
    await waitFor(() => expect(container.querySelector("[data-part], [style*='radial-gradient']")).toBeTruthy());
    const bg = (container.querySelector("[aria-hidden]") as HTMLElement).style.background;
    expect(bg).toContain("rgb(240, 234, 221)"); // the paper scene's cream, with its strokes and seal
    expect(bg).toContain("rgb(200, 64, 47)");
    expect(bg).not.toMatch(/13, 16, 24/); // not the dark stand-in
  });
});

describe("landscapes: ridges, a sun and stars", () => {
  const scene = { angle: 180, stops: [{ at: 0, color: "#000000" }, { at: 100, color: "#ffffff" }] };
  const ridge: NonNullable<Scene["layers"]>[number] = { kind: "peaks", y: 60, amp: 20, detail: 4, seed: 3, color: "#333333", to: "#111111", opacity: 100 };
  it("paints the same picture every time, ridges inside their band, the sun and stars as plain shapes", () => {
    const s = { ...scene, layers: [ridge, { ...ridge, kind: "dunes", seed: 9 }, { ...ridge, kind: "hills", to: undefined }], sun: { x: 50, y: 30, size: 8, color: "#ffeeaa", opacity: 90, halo: 50 }, stars: { count: 50, seed: 1, top: 50, color: "#ffffff", opacity: 80 } } satisfies Scene;
    const svg = sceneSvg(s);
    expect(svg).toBe(sceneSvg(s)); // seeded: every PC paints the same
    expect(svg.match(/<path d="M0 /g)).toHaveLength(3); expect(svg.match(/<circle/g)!.length).toBe(50 + 2);
    for (const d of svg.match(/<path d="M0 [^"]+/g)!) { // each ridge stays between y - amp and the bottom edge
      const ys = [...d.matchAll(/L[\d.]+ ([\d.]+)/g)].map((m) => +m[1]).filter((y) => y < H);
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(H * (60 - 20) / 100 - 0.1); expect(Math.max(...ys)).toBeLessThanOrEqual(H * 60 / 100 + 0.1);
    }
    expect(svg).not.toMatch(/<script|href|http:\/\/(?!www\.w3\.org)/);
    expect(sceneCss(s)).toMatch(/^url\("data:image\/svg\+xml,/); // a card shows the real landscape, painted small
    expect(sceneSvg({ ...s, layers: [{ ...ridge, seed: 4 }] })).not.toBe(sceneSvg({ ...s, layers: [ridge] }));
  });
  it("keeps ridges, sun and stars in bounds", () => {
    const ok = (x: object) => WallpaperItem.safeParse({ format: 1, kind: "wallpaper", name: "P", scenes: Array(6).fill({ ...scene, ...x }) }).success;
    expect(ok({ layers: Array(6).fill(ridge) })).toBe(true); expect(ok({ layers: Array(7).fill(ridge) })).toBe(false);
    expect(ok({ layers: [{ ...ridge, kind: "waves" }] })).toBe(false); expect(ok({ layers: [{ ...ridge, amp: 61 }] })).toBe(false);
    expect(ok({ sun: { x: 1, y: 1, size: 41, color: "#ffffff", opacity: 50 } })).toBe(false);
    expect(ok({ stars: { count: 401, seed: 1, top: 50, color: "#ffffff", opacity: 50 } })).toBe(false);
  });
  it("the six landscape packs are in the Marketplace and all parse", async () => {
    for (const name of ["Dune Hour", "Ridge Dusk", "Green Roll", "Mono Range", "Starfall", "Sand and Sage"]) {
      const v = await fetchItem(fixtureSource, await entry("wallpaper", name));
      if (!v.ok || v.item.kind !== "wallpaper") throw new Error(`${name} didn't load`);
      expect(v.item.scenes.length).toBe(6); expect(v.item.scenes.every((s) => s.layers?.length)).toBe(true);
      expect(new Set(v.item.scenes.map((s) => JSON.stringify(s))).size).toBe(6);
    }
  });
});

describe("themes that bring the landscape packs", () => {
  it("Ridge Dusk, Starfall and Sand and Sage are themes with their pack's scenes", async () => {
    for (const name of ["Ridge Dusk", "Starfall", "Sand and Sage"]) {
      const v = await fetchItem(fixtureSource, await entry("theme", name));
      if (!v.ok || v.item.kind !== "theme") throw new Error(`${name} didn't load`);
      expect(v.item.scenes?.every((s) => s.layers?.length)).toBe(true);
      expect(Object.keys(v.item.parts).sort()).toEqual(["dock", "island", "launcher", "start", "taskbar"]);
    }
  });
});

describe("rice themes: a whole setup in one install", () => {
  it("the six rice themes parse, bring six scenes each, and dress the bar on the left, the island, dock, Start and launcher", async () => {
    for (const name of ["Washi", "Fjord", "Cocoa", "Neon Tide", "Ember Moss", "Rose Dawn"]) {
      const v = await fetchItem(fixtureSource, await entry("theme", name));
      if (!v.ok || v.item.kind !== "theme") throw new Error(`${name} didn't load: ${v.ok ? "" : v.say}`);
      expect(v.item.scenes).toHaveLength(6); expect(v.item.parts.taskbar?.box.place).toBe("left");
      expect(Object.keys(v.item.parts).sort()).toEqual(["dock", "island", "launcher", "start", "taskbar"]);
    }
  });
  it("installing a theme switches on the parts it dresses that the theme went without", async () => {
    const { switchOn, missingParts } = await import("./catalogue-try");
    const v = await fetchItem(fixtureSource, await entry("theme", "Washi"));
    if (!v.ok || v.item.kind !== "theme") throw new Error("no Washi");
    const before = missingParts(useDraft.getState().draft, v.item);
    expect(before.length).toBeGreaterThan(0);
    expect(switchOn(useDraft.getState().edit, useDraft.getState().draft, v.item)).toEqual(before);
    expect(missingParts(useDraft.getState().draft, v.item)).toEqual([]);
  });
});

describe("the Marketplace opens like a store", () => {
  it("shows three picks and a row of each main kind, and See all opens that kind", async () => {
    render(<Catalogue src={fixtureSource} />);
    const picks = (await screen.findByRole("heading", { name: "Picked by QloudUI" })).closest("section")!;
    expect(picks.querySelectorAll("li")).toHaveLength(3);
    for (const name of ["Themes", "Parts", "Widgets", "Plugins", "Wallpapers"]) expect(screen.getByRole("heading", { level: 2, name }).closest("section")!.querySelectorAll("li").length).toBe(4);
    fireEvent.click(screen.getByRole("button", { name: "See all widgets" }));
    expect(screen.getByRole("tab", { name: /^Widgets/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByRole("heading", { name: "Picked by QloudUI" })).toBeNull();
  });
  it("Parts has a row of each part, and opens one of them without leaving Parts", async () => {
    render(<Catalogue src={fixtureSource} start={{ kind: "part", q: null }} />);
    for (const name of ["Docks", "Taskbars", "Islands", "Start panels", "Launchers"]) expect((await screen.findByRole("heading", { level: 2, name })).closest("section")!.querySelectorAll("li").length).toBe(4);
    fireEvent.click(screen.getByRole("button", { name: "See all islands" }));
    expect(screen.getByRole("tab", { name: /^Parts/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: /^Islands/ }).checked).toBe(true);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(10);
    fireEvent.click(screen.getByRole("radio", { name: "All parts" }));
    fireEvent.change(screen.getByLabelText("Search the Marketplace"), { target: { value: "glass" } });
    const kinds = new Set([...document.querySelectorAll("[data-thing]")].map((c) => c.getAttribute("data-thing")!.split("-")[0]));
    expect(kinds.size).toBeGreaterThan(1); for (const k of ["theme", "widget", "plugin"]) expect(kinds.has(k)).toBe(false);
  });
});
