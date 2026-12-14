import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { nextOf, poolOf, rotateMs, rotateWallpaper, sceneCss, sceneSvg, setRasterizer, useWallPacks, W, H } from "./wallpapers";
import { effectsAt, NO_ENV, plainWords } from "./plugins";
import { fetchItem, fixtureSource, installItem, removeItem } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { templateById, useDraft } from "./theme-state";
import { usePictures } from "./pictures";
import { Catalogue } from "./shelf";
import { WallpaperItem } from "./schema/catalogue";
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
afterEach(cleanup);
const entry = async (kind: string, name: string) => (await fixtureSource.list()).find((e) => e.kind === kind && e.name === name)!;

describe("painting a scene", () => {
  it("makes an SVG of the right size with the gradient, the glow and the grain, from the item's own numbers", async () => {
    const v = await fetchItem(fixtureSource, await entry("wallpaper", "Lantern Dusk"));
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
    const e = await entry("wallpaper", "Tide Pool");
    const said = await installItem(e);
    expect(said).toContain("8 wallpapers");
    expect(useWallPacks.getState().packs[e.id]).toHaveLength(8);
    expect(usePictures.getState().items).toHaveLength(8);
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
    const e = await entry("wallpaper", "Tide Pool");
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
    fireEvent.click(await screen.findByRole("button", { name: "Add Tide Pool" }));
    await screen.findByRole("button", { name: "Remove Tide Pool" });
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
    await installItem(await entry("wallpaper", "Tide Pool"));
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
    vi.useFakeTimers();
    const { PluginRunner } = await import("./plugin-runner");
    const v = await fetchItem(fixtureSource, await entry("plugin", "Rotate Every 5 Minutes")); void v;
    const { unmount } = render(<PluginRunner />);
    expect(vi.getTimerCount()).toBe(0);
    await installItem(await entry("plugin", "Rotate Every 5 Minutes"));
    await vi.waitFor(() => expect(vi.getTimerCount()).toBeGreaterThan(0));
    unmount(); applyEffects({});
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });
});
