import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchItem, fixtureSource, installItem, INSTALLABLE, listItems, matches, removeItem, siteSource, sorted, type Source } from "./catalogue";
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
    expect(await fetchItem(fixtureSource, { ...e, min_app: "99.0.0" })).toMatchObject({ ok: true }); // built in, so this build has what it needs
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

describe("the list on our site: new items reach an installed app without an update", () => {
  const SITE = "https://qloudui.com/catalogue";
  /** Our site, answering with these rows and files. */
  const site = (rows: unknown, held: Record<string, Uint8Array> = {}) => {
    const asked = vi.fn(async (url: string) => (url === `${SITE}/index.json` ? new Response(JSON.stringify(rows)) : held[url] ? new Response(held[url] as Uint8Array<ArrayBuffer>) : new Response("nope", { status: 404 })));
    vi.stubGlobal("fetch", asked);
    return asked;
  };
  const sha = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as Uint8Array<ArrayBuffer>))].map((x) => x.toString(16).padStart(2, "0")).join("");
  /** Harbor under a new id, as an item this build of the app has never seen. */
  const fresh = async () => {
    const { e, bytes } = await harbor(), mine = new TextEncoder().encode(new TextDecoder().decode(bytes).replace(e.name, "Brand New"));
    return { row: { ...e, id: "dock-brand-new", name: "Brand New", file: "dock/dock-brand-new/1.0.0/item.json", bytes: mine.length, sha256: await sha(mine) }, bytes: mine };
  };
  let day = 0;
  beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 864e5 * ++day })); // the list is kept ten minutes: every test starts a day after the last
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("shows an item the app wasn't built with, checks its file and puts it on", async () => {
    const { row, bytes } = await fresh();
    site([row, ...await entries()], { [`${SITE}/${row.file}`]: bytes });
    expect((await listItems(siteSource) as Entry[]).map((e) => e.name)).toContain("Brand New");
    expect(await installItem(row, siteSource)).toContain("Brand New is your dock now");
  });

  it("asks once for all the shelves, and again after ten minutes", async () => {
    const asked = site(await entries());
    await Promise.all([listItems(siteSource), listItems(siteSource, "widget"), listItems(siteSource, "theme")]);
    expect(asked).toHaveBeenCalledTimes(1);
    vi.setSystemTime(Date.now() + 11 * 60_000);
    await listItems(siteSource);
    expect(asked).toHaveBeenCalledTimes(2);
  });

  it("shows what the app was built with when the site can't be reached or answers nonsense, and asks again a minute later", async () => {
    const built = await entries();
    for (const bad of [() => Promise.reject(new Error("offline")), async () => new Response("nope", { status: 500 }), async () => new Response("<html>"), async () => new Response("[]"), async () => new Response('{"id":"x"}')]) {
      vi.stubGlobal("fetch", vi.fn(bad));
      expect(await siteSource.list()).toEqual(built);
      vi.setSystemTime(Date.now() + 61_000);
    }
    site([built[0]]);
    expect(await siteSource.list()).toEqual([built[0]]);
  });

  it("leaves out a row this version can't read or open, and keeps the rest", async () => {
    const [row] = await entries();
    site([{ ...row, kind: "hologram" }, { ...row, min_app: "99.0.0" }, { ...row, file: "../../secret.json" }, null, row]);
    expect(await siteSource.list()).toEqual([row]);
  });

  it("keeps the whole list when every row has a column this version doesn't know, and when there are more than 500", async () => {
    const rows = await entries(), many = [...rows, ...rows, ...rows].map((e, i) => ({ ...e, id: `${e.kind}-n${i}`, file: `${e.kind}/${e.kind}-n${i}/1.0.0/item.json`, season: "spring" }));
    site(many);
    const got = await siteSource.list();
    expect(got).toHaveLength(many.length);
    expect(got[0]).not.toHaveProperty("season");
  });

  it("follows no redirect and stops reading an answer that never ends", async () => {
    let sent = 0;
    const asked = vi.fn(async (_: string, init?: RequestInit) => { expect(init?.redirect).toBe("error"); return new Response(new ReadableStream({ pull(c) { sent += 65_536; c.enqueue(new Uint8Array(65_536)); } })); });
    vi.stubGlobal("fetch", asked);
    expect(await siteSource.list()).toEqual(await entries());
    expect(sent).toBeLessThan(5_000_000);
  });

  it("offline, shows your own newer copy of an item, not the older one in the app", async () => {
    const { row, bytes } = await fresh(), { e } = await harbor(), newer = { ...e, name: "Harbor Two", bytes: row.bytes, sha256: row.sha256 };
    site([newer], { [`${SITE}/${e.file}`]: bytes });
    await installItem(newer, siteSource);
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
    vi.setSystemTime(Date.now() + 11 * 60_000);
    expect((await siteSource.list()).find((x) => x.id === e.id)).toEqual(newer);
  });

  it("reads the list again when a file has changed since", async () => {
    const { row, bytes } = await fresh(), changed = new TextEncoder().encode(new TextDecoder().decode(bytes).replace("Brand New", "Brand Now")), after = { ...row, bytes: changed.length, sha256: await sha(changed) };
    site([row], { [`${SITE}/${row.file}`]: changed });
    await siteSource.list();
    site([after], { [`${SITE}/${row.file}`]: changed });
    expect(await fetchItem(siteSource, row)).toMatchObject({ ok: false });
    expect(await fetchItem(siteSource, (await siteSource.list())[0])).toMatchObject({ ok: true });
  });

  it("takes a file it was built with from itself, and one that changed since from the site", async () => {
    const { e, bytes } = await harbor(), asked = site([], {});
    expect([...await siteSource.file(e)]).toEqual([...bytes]);
    expect(asked).not.toHaveBeenCalled();
    const { row, bytes: changed } = await fresh(), now = { ...e, bytes: row.bytes, sha256: row.sha256 };
    site([], { [`${SITE}/${e.file}`]: changed });
    expect([...await siteSource.file(now)]).toEqual([...changed]);
  });

  it("never uses a file that isn't the one in the list", async () => {
    const { row, bytes } = await fresh(), other = bytes.slice(); other[other.length - 3] ^= 1;
    site([row], { [`${SITE}/${row.file}`]: other });
    expect(await fetchItem(siteSource, row)).toMatchObject({ ok: false, say: expect.stringContaining("fingerprint") });
    site([row]);
    expect(await fetchItem(siteSource, row)).toMatchObject({ ok: false, say: expect.stringContaining("Check your connection") });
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
