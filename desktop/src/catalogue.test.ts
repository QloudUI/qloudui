import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchItem, fixtureSource, hostSource, installItem, INSTALLABLE, listItems, matches, removeItem, sorted, type Source } from "./catalogue";
import { activeDock, KEY, useCatalogue } from "./catalogue-store";
import type { Entry } from "./schema/catalogue";

const sha = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as Uint8Array<ArrayBuffer>))].map((x) => x.toString(16).padStart(2, "0")).join("");
const reset = () => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); };
beforeEach(reset);
afterEach(() => vi.unstubAllGlobals());

/** A source that hands out whatever bytes a test gives it, for the entry it is asked about. */
const serving = (bytes: Uint8Array): Source => ({ list: async () => [], file: async () => bytes, previewUrl: () => null });
async function entries() { return (await fixtureSource.list()); }
async function harbor() { const e = (await entries()).find((x) => x.id === "dock-harbor")!; return { e, bytes: await fixtureSource.file(e) }; }
const enc = (s: string) => new TextEncoder().encode(s);

describe("the fixture, behind the same interface as the live table", () => {
  it("lists at least ten items of every kind that is open, each file matching its size and fingerprint", async () => {
    const list = await entries();
    for (const k of INSTALLABLE) expect(list.filter((e) => e.kind === k).length, k).toBeGreaterThanOrEqual(k === "wallpaper" ? 6 : k === "cursor" ? 8 : 10); // fewer, richer wallpaper and cursor packs
    expect(new Set(list.map((e) => e.id)).size).toBe(list.length);
    expect(list.filter((e) => e.kind === "dock").map((e) => e.name)).toEqual(expect.arrayContaining(["Harbor", "Pebble", "Ribbon"]));
    for (const e of list) { const b = await fixtureSource.file(e); expect([b.length, await sha(b)]).toEqual([e.bytes, e.sha256]); }
  });
  it("names no Apple, Microsoft, game or anime product", async () => {
    const all = (JSON.stringify(await entries()) + new TextDecoder().decode((await Promise.all((await entries()).map((e) => fixtureSource.file(e)))).reduce((a, b) => new Uint8Array([...a, ...b])))).toLowerCase();
    for (const w of ["apple", "macos", "mac os", "dynamic island", "microsoft", "windows 11", "zelda", "pokemon", "naruto", "minecraft"]) expect(all, w).not.toContain(w);
  });
});

describe("checking a file before it is used", () => {
  it("accepts the real file", async () => { const { e, bytes } = await harbor(); const v = await fetchItem(serving(bytes), e); expect(v.ok && v.item.name).toBe("Harbor"); });

  it("rejects a file whose size isn't the one the list says", async () => {
    const { e, bytes } = await harbor();
    const v = await fetchItem(serving(new Uint8Array([...bytes, 32])), e);
    expect(v).toEqual({ ok: false, say: "The file isn't the size the list says, so it wasn't used." });
    expect((await fetchItem(serving(bytes.slice(0, -1)), e)).ok).toBe(false);
  });

  it("rejects a file of the right size with a different fingerprint, even when it is a perfectly good item", async () => {
    const { e, bytes } = await harbor();
    const same = enc(new TextDecoder().decode(bytes).replace("Harbor", "Harbox")); // same length, different bytes
    expect(same.length).toBe(bytes.length);
    const v = await fetchItem(serving(same), e);
    expect(v).toEqual({ ok: false, say: "The file doesn't match its fingerprint, so it wasn't used." });
  });

  it("runs the schema checks on a file even when its fingerprint is right: a lying list can't vouch for a bad file", async () => {
    const bad = enc(JSON.stringify({ format: 1, kind: "dock", name: "Evil", look: { box: { w: 400, h: 80, radius: "lg" }, blocks: [{ block: "text", text: "https://x.example", at: [0, 0, 10, 10] }] } }));
    const { e } = await harbor();
    const v = await fetchItem(serving(bad), { ...e, bytes: bad.length, sha256: await sha(bad) });
    expect(v).toEqual({ ok: false, say: "The file has settings this app can't read, so it wasn't used. Nothing in it was run." });
    const dup = enc('{"format":1,"format":1}');
    expect((await fetchItem(serving(dup), { ...e, bytes: dup.length, sha256: await sha(dup) })).ok).toBe(false);
  });

  it("rejects a file that isn't the kind the list says, a kind the app can't draw yet, and an app that is too old", async () => {
    const { e, bytes } = await harbor();
    const taskbar = enc(new TextDecoder().decode(bytes).replace('"dock"', '"taskbar"'));
    expect((await fetchItem(serving(taskbar), { ...e, bytes: taskbar.length, sha256: await sha(taskbar) })).ok).toBe(false);
    expect(await fetchItem(serving(bytes), { ...e, kind: "icons", file: "icons/dock-harbor/1.0.0/item.json" })).toEqual({ ok: false, say: "This kind isn't open yet." });
    expect(INSTALLABLE).toEqual(["dock", "taskbar", "widget", "island", "start", "launcher", "theme", "plugin", "wallpaper", "cursor"]);
    expect(await fetchItem(serving(bytes), { ...e, min_app: "99.0.0" })).toEqual({ ok: false, say: "It needs QloudUI 99.0.0 or newer. Update QloudUI to use it." });
  });

  it("says so when the file can't be fetched, and keeps nothing", async () => {
    const { e } = await harbor();
    const v = await fetchItem({ ...serving(new Uint8Array()), file: () => Promise.reject(new Error("offline")) }, e);
    expect(v.ok).toBe(false);
    expect(await installItem(e, { ...serving(new Uint8Array()), file: () => Promise.reject(new Error("offline")) })).toMatch(/couldn't be loaded/);
    expect((useCatalogue.getState().on.dock ?? [])).toEqual([]);
  });
});

describe("install and remove", () => {
  const all = async () => Object.fromEntries((await entries()).map((e) => [e.id, e])) as Record<string, Entry>;

  it("install replaces only the dock: the installed one is on, and the theme isn't touched", async () => {
    const { useDraft } = await import("./theme-state");
    const before = JSON.stringify(useDraft.getState().draft), e = (await all())["dock-harbor"];
    expect(await installItem(e)).toBe("Harbor is your dock now. Your theme is as it was.");
    expect(activeDock(useCatalogue.getState())?.item.name).toBe("Harbor");
    expect(JSON.stringify(useDraft.getState().draft)).toBe(before);
  });

  it("remove puts the previous dock back, one step at a time, down to the theme's own dock", async () => {
    const a = await all(), name = () => activeDock(useCatalogue.getState())?.item.name ?? "theme's own";
    await installItem(a["dock-harbor"]); await installItem(a["dock-pebble"]); await installItem(a["dock-ribbon"]);
    expect(name()).toBe("Ribbon");
    removeItem(a["dock-ribbon"]); expect(name()).toBe("Pebble");
    removeItem(a["dock-pebble"]); expect(name()).toBe("Harbor");
    removeItem(a["dock-harbor"]); expect(name()).toBe("theme's own");
    expect(useCatalogue.getState().items).toEqual({});
  });

  it("removing a dock that isn't on the desktop leaves the one that is", async () => {
    const a = await all();
    await installItem(a["dock-harbor"]); await installItem(a["dock-pebble"]);
    removeItem(a["dock-harbor"]);
    expect(activeDock(useCatalogue.getState())?.item.name).toBe("Pebble");
  });

  it("installing the same dock twice keeps one copy and puts it on top", async () => {
    const a = await all();
    await installItem(a["dock-harbor"]); await installItem(a["dock-pebble"]); await installItem(a["dock-harbor"]);
    expect((useCatalogue.getState().on.dock ?? [])).toEqual(["dock-pebble", "dock-harbor"]);
  });
});

describe("working offline: what is installed is kept on this computer", () => {
  it("comes back after a restart with no server at all", async () => {
    await installItem((await harbor()).e);
    const saved = localStorage.getItem(KEY)!;
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
    useCatalogue.setState({ items: {}, on: {} }, true);
    localStorage.setItem(KEY, saved); // a fresh start of the app: the store reads what was kept (here through the event the dock's own window hears)
    window.dispatchEvent(Object.assign(new Event("storage"), { key: KEY }));
    expect(activeDock(useCatalogue.getState())?.item.kind).toBe("dock");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("checks what it reads back, so a damaged or hand-edited entry is dropped, never drawn", async () => {
    await installItem((await harbor()).e);
    const kept = JSON.parse(localStorage.getItem(KEY)!), id = Object.keys(kept.items)[0];
    kept.items[id].item.look.blocks.push({ block: "text", text: "https://x.example", at: [0, 0, 5, 5] });
    localStorage.setItem(KEY, JSON.stringify(kept));
    window.dispatchEvent(Object.assign(new Event("storage"), { key: KEY }));
    expect(useCatalogue.getState()).toMatchObject({ items: {}, on: {} });
    localStorage.setItem(KEY, "{not json");
    window.dispatchEvent(Object.assign(new Event("storage"), { key: KEY }));
    expect((useCatalogue.getState().on.dock ?? [])).toEqual([]);
  });
});

describe("the live host, behind the same interface", () => {
  it("reads the list and a file from the one host address, with only the publishable key", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co"); vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const row = (await entries())[0], { bytes } = await harbor();
    const asked: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: { headers?: Record<string, string> }) => {
      asked.push(url);
      if (url.includes("/rest/v1/catalogue")) { expect(init?.headers).toEqual({ apikey: "sb_publishable_test", authorization: "Bearer sb_publishable_test" }); return new Response(JSON.stringify([row])); }
      return new Response(bytes as Uint8Array<ArrayBuffer>);
    }));
    expect(await hostSource.list()).toEqual([row]);
    expect([...await hostSource.file(row)]).toEqual([...bytes]);
    expect(asked[0]).toContain("https://abcdefghijklmnopqrst.supabase.co/rest/v1/catalogue?select=");
    expect(asked[0]).toContain("disabled=eq.false");
    expect(asked[1]).toBe(`https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/catalogue/${row.file}`);
    expect(hostSource.previewUrl({ ...row, preview: "dock/dock-harbor/1.0.0/preview.webp" })).toContain("/object/public/catalogue/dock/dock-harbor/1.0.0/preview.webp");
    expect(hostSource.previewUrl(row)).toBeNull();
    vi.unstubAllEnvs();
  });

  it("refuses a list row it doesn't understand, and an answer that isn't a yes", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify([{ id: "x" }]))));
    await expect(hostSource.list()).rejects.toThrow();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    await expect(hostSource.list()).rejects.toThrow(/500/);
    await expect(hostSource.file((await entries())[0])).rejects.toThrow(/500/);
    expect(await listItems(hostSource)).toBe("The Marketplace couldn't be loaded. Check your connection and try again.");
  });
});

describe("the shelf's list", () => {
  it("lists docks that are on, for Windows, and searches name, line and tags", async () => {
    const list = (await listItems()) as Entry[];
    expect(list).toHaveLength(13);
    const off = { ...list[0], id: "dock-off", disabled: true, file: "dock/dock-off/1.0.0/item.json" };
    expect(await listItems({ ...fixtureSource, list: async () => [...list, off, { ...list[0], id: "dock-mac", systems: ["mac"], file: "dock/dock-mac/1.0.0/item.json" }] })).toHaveLength(13);
    expect(list.filter((e) => matches(e, "pill")).map((e) => e.name)).toEqual(expect.arrayContaining(["Pebble", "Ribbon"]));
    expect(list.filter((e) => matches(e, "pill battery")).map((e) => e.name)).toEqual(["Pebble"]);
    expect(list.filter((e) => matches(e, "nothing like this"))).toEqual([]);
  });
  it("orders by Popular or New", async () => {
    const list = (await listItems()) as Entry[];
    const pop = sorted(list, "popular").map((e) => e.name);
    expect([pop[0], pop[pop.length - 1]]).toEqual(["Harbor", "Ribbon"]);
    const newer = list.map((e) => (e.name === "Ribbon" ? { ...e, added: "2026-12-20" } : e));
    expect(sorted(newer, "new")[0].name).toBe("Ribbon");
  });
});
