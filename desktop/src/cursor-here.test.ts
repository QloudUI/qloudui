import { beforeEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ list: [] as string[], fail: "", on: null as string | null, tauri: true }));
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => calls.tauri, invoke: async (cmd: string, args?: { pack?: string }) => { calls.list.push(cmd); if (calls.fail === cmd) throw "it said no"; if (cmd === "apply_cursors") calls.on = args!.pack!; if (cmd === "restore_cursors") calls.on = null; return cmd === "cursors_on" ? calls.on : null; } }));
vi.mock("./keys", async (real) => ({ ...(await real<typeof import("./keys")>()), isMac: () => false }));
vi.mock("./cursor-packs", async (real) => ({ ...(await real<typeof import("./cursor-packs")>()), makePack: async () => [{ shape: "arrow", name: "arrow.cur", bytes: new Uint8Array(3) }] })); // jsdom can't draw
import { fixtureSource, installItem, removeItem, stopItem } from "./catalogue";
import { addCatalogue, topId, useCatalogue } from "./catalogue-store";
import { check } from "./cursor-here";

const entry = async (id: string) => (await fixtureSource.list()).find((e) => e.id === id)!, worn = () => topId(useCatalogue.getState(), "cursor");
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); Object.assign(calls, { list: [], fail: "", on: null, tauri: true }); });

describe("a cursor pack on Windows", () => {
  it("is in use once Windows has it, and Stop using brings the old pointer back", async () => {
    const e = await entry("cursor-galaxy");
    expect(await installItem(e)).toContain("is your Windows pointer now");
    expect([calls.on, worn()]).toEqual(["galaxy", "cursor-galaxy"]);
    stopItem(e);
    await vi.waitFor(() => expect(calls.list).toContain("restore_cursors"));
    expect([calls.on, worn()]).toEqual([null, undefined]);
  });
  it("gives its place to the next one: stopping that goes back to the old pointer, not to the pack before", async () => {
    await installItem(await entry("cursor-galaxy")); await installItem(await entry("cursor-cat-paw"));
    expect(useCatalogue.getState().on.cursor).toEqual(["cursor-cat-paw"]);
    stopItem(await entry("cursor-cat-paw"));
    await vi.waitFor(() => expect(calls.on).toBe(null));
  });
  it("removing a pack that isn't in use leaves the pointer alone", async () => {
    await installItem(await entry("cursor-galaxy")); await installItem(await entry("cursor-cat-paw"));
    removeItem(await entry("cursor-galaxy")); await new Promise((r) => setTimeout(r, 20));
    expect(calls.on).toBe("cat-paw");
  });
  it("isn't called in use when Windows says no, and says why", async () => {
    calls.fail = "apply_cursors";
    expect(await installItem(await entry("cursor-galaxy"))).toBe("Your pointer is as it was: it said no.");
    expect(worn()).toBeUndefined();
  });
  it("isn't called in use outside the app", async () => {
    calls.tauri = false;
    expect(await installItem(await entry("cursor-galaxy"))).toContain("download the files for Windows");
    expect([worn(), calls.list]).toEqual([undefined, []]);
  });
  it("notices when another pointer was picked in Windows itself", async () => {
    await installItem(await entry("cursor-galaxy")); calls.on = null;
    await check();
    expect(worn()).toBeUndefined();
  });
  it("never comes in with someone's design file", async () => {
    await installItem(await entry("cursor-galaxy")); const theirs = structuredClone(useCatalogue.getState());
    useCatalogue.setState({ items: {}, on: {} }, true); addCatalogue(theirs);
    expect(useCatalogue.getState()).toMatchObject({ items: {}, on: {} });
  });
});
