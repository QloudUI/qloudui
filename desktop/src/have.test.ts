import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchItem, fixtureSource, getItem, installItem, removeItem, stopItem } from "./catalogue";
import { activeLook, isOn, read, useCatalogue } from "./catalogue-store";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); });
const entry = async (name: string) => (await fixtureSource.list()).find((e) => e.name === name)!;
const now = () => useCatalogue.getState();

describe("downloading and using are two steps", () => {
  it("Get keeps a thing on this computer and changes nothing on the desktop", async () => {
    const e = await entry("Harbor");
    expect(await getItem(e)).toEqual({ ok: true, say: "" });
    expect(now().items[e.id].entry).toEqual(e);
    expect(now().on).toEqual({}); expect(activeLook(now(), "dock")).toBeNull();
    expect(read().items[e.id]).toBeTruthy(); // still there after a restart
  });

  it("you can have many docks and go back and forth between them", async () => {
    const a = await entry("Harbor"), b = await entry("Ribbon");
    await getItem(a); await getItem(b);
    await installItem(a); expect(isOn(now(), a)).toBe(true); expect(isOn(now(), b)).toBe(false);
    await installItem(b); expect(isOn(now(), a)).toBe(false); expect(isOn(now(), b)).toBe(true);
    await installItem(a); expect(activeLook(now(), "dock")!.name).toBe("Harbor");
    expect(Object.keys(now().items)).toHaveLength(2);
  });

  it("Stop using takes it off and keeps it; Remove takes it off this computer", async () => {
    const e = await entry("Harbor");
    await installItem(e);
    expect(stopItem(e)).toContain("still in Downloaded");
    expect(now().on).toEqual({}); expect(now().items[e.id]).toBeTruthy();
    removeItem(e);
    expect(now().items).toEqual({});
  });

  it("a plugin or widget that's only downloaded isn't on", async () => {
    const e = await entry("Pulse");
    await getItem(e); expect(isOn(now(), e)).toBe(false);
    await installItem(e); expect(isOn(now(), e)).toBe(true);
  });

  it("uses the copy on this computer when there's no connection", async () => {
    const e = await entry("Harbor"), offline = { ...fixtureSource, file: async () => { throw new Error("offline"); } };
    await getItem(e);
    expect((await fetchItem(offline, e)).ok).toBe(true);
    expect((await fetchItem(offline, { ...e, sha256: "0".repeat(64) })).ok).toBe(false); // a newer file is fetched, not guessed
  });

  it("remembers who made it, also after using it and after a restart", async () => {
    const e = await entry("Harbor"), by = { id: "22222222-2222-4222-8222-222222222222", name: "@mara" };
    await getItem(e, fixtureSource, by); await installItem(e);
    expect(now().items[e.id].by).toEqual(by); expect(read().items[e.id].by).toEqual(by);
  });
});
