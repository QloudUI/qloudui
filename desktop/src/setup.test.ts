import { beforeEach, expect, it } from "vitest";
import { fixtureSource } from "./catalogue";
import { useCatalogue, type Stored } from "./catalogue-store";
import { ItemFile } from "./schema/catalogue";
import { bringSetup, leaveWaiting, namesIn, setupNow, turnOnWaiting, useWaiting } from "./setup";

const some = async (kind: string, n: number): Promise<Stored[]> => Promise.all((await fixtureSource.list()).filter((e) => e.kind === kind).slice(0, n)
  .map(async (entry) => ({ entry, item: ItemFile.parse(JSON.parse(new TextDecoder().decode(await fixtureSource.file(entry)))) })));
const state = (...xs: Stored[]) => ({ items: Object.fromEntries(xs.map((x) => [x.entry.id, x])), on: xs.reduce<Record<string, string[]>>((on, x) => ({ ...on, [x.entry.kind]: [...(on[x.entry.kind] ?? []), x.entry.id] }), {}) });
/** The setup of a website where these are on. */
const website = (...xs: Stored[]) => { useCatalogue.setState(state(...xs), true); return setupNow(); };
const now = () => useCatalogue.getState();

beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); leaveWaiting(); });

it("adds a design's widgets and looks to an app in use: yours stay, the design's go on top, and what isn't one is dropped", async () => {
  const [a, b] = await some("dock", 2), theirs = website(b);
  expect(namesIn(theirs)).toEqual([b.item.name]);
  useCatalogue.setState(state(a), true);
  bringSetup(theirs, false);
  expect(now().on.dock).toEqual([a.entry.id, b.entry.id]); // the last one shows
  bringSetup({ "qloudui.catalogue": JSON.stringify({ items: { evil: { entry: { id: "evil" }, item: { kind: "dock", run: "x" } } }, on: { dock: ["evil"] } }) }, false);
  expect(now().on.dock).toEqual([a.entry.id, b.entry.id]);
});

it("keeps both when you and the design have another item under one id, once however often the file is opened, and after a restart", async () => {
  const [mine, other] = await some("widget", 2), theirs = website({ entry: mine.entry, item: other.item });
  useCatalogue.setState(state(mine), true);
  bringSetup(theirs, false); bringSetup(theirs, false);
  expect(now().on.widget).toEqual([mine.entry.id, `made-${mine.entry.id}-2`]);
  expect(now().items[mine.entry.id].item).toEqual(mine.item);
  expect(now().items[`made-${mine.entry.id}-2`].item).toEqual(other.item);
  const { read } = await import("./catalogue-store");
  expect(read()).toEqual(now()); // what storage gives back is whole: the new id passes the same checks
});

it("never turns on a design's automations by itself, on a first start either", async () => {
  const [p, q] = await some("plugin", 2), theirs = website(p, q);
  for (const fresh of [true, false]) {
    useCatalogue.setState(state(p), true);
    bringSetup(theirs, fresh);
    expect(now().on.plugin).toEqual([p.entry.id]);
    expect(useWaiting.getState().list.map((x) => x.entry.id)).toEqual([q.entry.id]); // one you already have isn't asked about
  }
  bringSetup({}, false); // another design, with none: the undecided one still waits
  expect(useWaiting.getState().list).toHaveLength(1);
  turnOnWaiting();
  expect(now().on.plugin).toEqual([p.entry.id, q.entry.id]);
  expect(useWaiting.getState().list).toEqual([]);
  expect(localStorage.getItem("qloudui.waiting")).toBeNull();
});

it("turning on a design's automation never replaces something of yours under the same id", async () => {
  const [p, q] = await some("plugin", 2), theirs = website({ entry: p.entry, item: q.item });
  useCatalogue.setState(state(p), true);
  bringSetup(theirs, false); turnOnWaiting();
  expect(now().on.plugin).toEqual([p.entry.id, `made-${p.entry.id}-2`]);
  expect(now().items[p.entry.id].item).toEqual(p.item);
});
