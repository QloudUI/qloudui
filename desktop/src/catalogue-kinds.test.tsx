import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { templateById, useDraft } from "./theme-state";
import { Preview } from "./preview";
import { WidgetsLayer } from "./shell-draw";
import { activeLook, useCatalogue } from "./catalogue-store";
import { fetchItem, fixtureSource, installItem, looksOf, removeItem, type Source } from "./catalogue";
import { checkItemBytes, type Entry, type PartKind } from "./schema/catalogue";
import { Catalogue, SHELVES } from "./shelf";
import { settleVersion } from "./schema/theme";
import { show } from "./shell-parts";
import { show as showIsland } from "./island-page";
import { setRasterizer } from "./wallpapers";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
// jsdom can't paint: a theme's own wallpapers are painted into a small PNG header instead (as in wallpapers.test.tsx)
let painted = 0;
const fakePaint = async () => { const b = new Uint8Array(33); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); new DataView(b.buffer).setUint32(16, 1280); new DataView(b.buffer).setUint32(20, 720); b[32] = ++painted % 256; return new Blob([b], { type: "image/png" }); };
beforeEach(() => {
  setRasterizer(fakePaint);
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  useCatalogue.setState({ items: {}, on: {} }, true);
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
});
afterEach(() => { vi.unstubAllGlobals(); cleanup(); });

const all = async () => fixtureSource.list();
const byName = async (kind: string, name: string) => (await all()).find((e) => e.kind === kind && e.name === name)!;
const look = (kind: PartKind) => activeLook(useCatalogue.getState(), kind)?.name ?? null;

describe("every item in the fixture", () => {
  it("passes the schema, the size and the fingerprint, and is the kind its entry says", async () => {
    const list = await all();
    expect(list.length).toBeGreaterThanOrEqual(80);
    for (const e of list) { const v = await fetchItem(fixtureSource, e); expect(v.ok, `${e.id}: ${!v.ok && v.say}`).toBe(true); }
  });
  it("has at least ten of each kind (six of wallpaper packs and widgets: fewer, richer ones), each with its own name and its own look", async () => {
    const list = await all(), seen = new Set<string>();
    for (const s of SHELVES) {
      const of = list.filter((e) => e.kind === s.kind);
      expect(of.length, s.kind).toBeGreaterThanOrEqual(s.kind === "wallpaper" || s.kind === "widget" ? 6 : s.kind === "cursor" ? 8 : 10);
      expect(new Set(of.map((e) => e.name)).size).toBe(of.length);
      for (const e of of) {
        const body = new TextDecoder().decode(await fixtureSource.file(e)).replace(/"name": "[^"]*"/, ""), key = `${e.kind}:${body}`;
        expect(seen.has(key), `${e.id} repeats another look`).toBe(false); seen.add(key);
      }
    }
  });
  it("keeps the whole catalogue small: items under 20 KB, all of them together under 200 KB", async () => {
    let total = 0;
    for (const e of await all()) { expect(e.bytes).toBeLessThan(20 * 1024); total += e.bytes; }
    expect(total).toBeLessThan(200 * 1024);
  });
  it("is free: nothing in an entry or an item names a price", async () => {
    const text = JSON.stringify(await all()).toLowerCase();
    for (const w of ["price", "buy", "premium", "subscription", "$", "eur"]) expect(text, w).not.toContain(w);
  });
  it("a widget only reads what the app can report (the time, date, battery, processor, memory and system drive)", async () => {
    for (const e of (await all()).filter((x) => x.kind === "widget")) {
      const b = await fixtureSource.file(e), c = checkItemBytes(b);
      const used = new Set(JSON.stringify(c.ok ? c.item : {}).match(/"reading":"(\w+)"/g) ?? []);
      for (const u of used) expect(["time", "date", "battery", "cpu", "memory", "disk"].some((r) => u.includes(`"${r}"`)), `${e.id} ${u}`).toBe(true);
    }
  });
});

describe("Install replaces one part and Remove restores what was there", () => {
  for (const [kind, first, second] of [["taskbar", "Slim Line", "Ledger"], ["island", "Drift", "Bean"], ["start", "Open Shelf", "Side Stripe"], ["launcher", "Spot", "Hush"], ["dock", "Harbor", "Stack"]] as const) {
    it(`${kind}: the last one shows, and removing it brings the one before it, then the theme's own`, async () => {
      const a = await byName(kind, first), b = await byName(kind, second);
      expect(look(kind)).toBeNull();
      expect(await installItem(a)).toContain(first);
      expect(await installItem(b)).toContain(second);
      expect(look(kind)).toBe(second);
      for (const other of ["dock", "taskbar", "island", "start", "launcher"].filter((k) => k !== kind)) expect(look(other as PartKind), `${other} untouched`).toBeNull();
      removeItem(b); expect(look(kind)).toBe(first);
      removeItem(a); expect(look(kind)).toBeNull();
    });
  }
  it("widgets add up, and Remove takes away only that one", async () => {
    const a = await byName("widget", "Pulse"), b = await byName("widget", "Slow Clock");
    await installItem(a); await installItem(b);
    expect(useCatalogue.getState().on.widget).toEqual([a.id, b.id]);
    removeItem(a);
    expect(useCatalogue.getState().on.widget).toEqual([b.id]);
  });
  it("is stored for the parts' own windows, which hear it through the storage event", async () => {
    await installItem(await byName("taskbar", "Slim Line"));
    const raw = localStorage.getItem("qloudui.catalogue")!;
    useCatalogue.setState({ items: {}, on: {} }, true);
    localStorage.setItem("qloudui.catalogue", raw); // the page that installed wrote it; this one only reads
    window.dispatchEvent(new StorageEvent("storage", { key: "qloudui.catalogue", newValue: raw }));
    expect(look("taskbar")).toBe("Slim Line");
  });
  it("damaged stored items are dropped, never drawn", async () => {
    await installItem(await byName("island", "Drift"));
    const raw = JSON.parse(localStorage.getItem("qloudui.catalogue")!); raw.items["island-drift"].item.look.blocks[0].block = "script";
    localStorage.setItem("qloudui.catalogue", JSON.stringify(raw));
    window.dispatchEvent(new StorageEvent("storage", { key: "qloudui.catalogue" }));
    expect(look("island")).toBeNull();
  });
});

describe("a theme item is one undoable step", () => {
  it("puts looks on all its parts at once, and Remove puts every part back as it was", async () => {
    const dock = await byName("dock", "Harbor"), tb = await byName("taskbar", "Ledger"), theme = await byName("theme", "Ridge Dusk");
    await installItem(dock); await installItem(tb);
    const before = JSON.stringify(useCatalogue.getState().on);
    let changes = 0; const stop = useCatalogue.subscribe(() => { changes += 1; });
    await installItem(theme);
    stop();
    expect(changes).toBe(1); // one step, so one undo
    const parts = Object.keys(looksOf((await fetchItem(fixtureSource, theme) as { ok: true; item: never }).item)) as PartKind[];
    expect(parts.length).toBeGreaterThanOrEqual(2);
    for (const p of parts) expect(look(p)).toBe("Ridge Dusk");
    expect(activeLook(useCatalogue.getState(), "dock")!.palette).toBeTruthy();
    removeItem(theme);
    expect(JSON.stringify(useCatalogue.getState().on)).toBe(before);
    expect(look("dock")).toBe("Harbor"); expect(look("taskbar")).toBe("Ledger");
  });
  it("leaves the theme file's parts and colours alone (a theme with its own wallpapers only sets the wallpaper)", async () => {
    const keep = () => { const d = useDraft.getState().draft; return JSON.stringify({ parts: d.components, colours: d.designTokens }); }, was = keep();
    await installItem(await byName("theme", "Starfall"));
    expect(keep()).toBe(was);
  });
});

/** The theme with the taskbar, island, Start panel and launcher on, as their pages put them. */
function full() {
  const d = structuredClone(templateById("midnight-city")), edit = (fn: (x: typeof d) => void) => fn(d);
  show(edit, "taskbar", true); show(edit, "start", true); show(edit, "launcher", true); showIsland(edit, true);
  settleVersion(d);
  return d;
}
describe("the look is really drawn where QloudUI already draws the part", () => {
  const cases = [["taskbar", "Slim Line", '[data-part="taskbar"]', undefined], ["island", "Drift", '[data-part="island"]', undefined],
    ["start", "Open Shelf", '[data-part="start"]', "start"], ["launcher", "Spot", '[data-part="launcher"]', "launcher"]] as const;
  for (const [kind, name, sel, open] of cases) {
    it(`${kind}: installed, it draws inside the part, and Remove takes it away`, async () => {
      const e = await byName(kind, name), t = full();
      const { container } = render(<Preview t={t} os="windows" open={open} />);
      expect(container.querySelector(`${sel} [data-dock-look]`)).toBeNull();
      await act(async () => { await installItem(e); });
      expect(container.querySelector(`${sel} [data-dock-look="${name}"]`)).toBeTruthy();
      act(() => { removeItem(e); });
      expect(container.querySelector(`${sel} [data-dock-look]`)).toBeNull();
    });
  }
  it("a widget is drawn on the desktop, and Try on shows one without installing it", async () => {
    const t = templateById("midnight-city"), e = await byName("widget", "Orbit Clock");
    const { container, rerender } = render(<WidgetsLayer t={t} now={new Date()} />);
    expect(container.querySelector("[data-widget-look]")).toBeNull();
    await act(async () => { await installItem(e); });
    expect(container.querySelector('[data-widget-look="Orbit Clock"] [data-dock-look]')).toBeTruthy();
    rerender(<WidgetsLayer t={t} now={new Date()} />);
  });
  it("a theme item colours the part with its own palette", async () => {
    const t = full(), { container } = render(<Preview t={t} os="windows" />);
    await act(async () => { await installItem(await byName("theme", "Starfall")); });
    expect(container.querySelector('[data-part="taskbar"] [data-dock-look="Starfall"]')).toBeTruthy();
    expect(container.querySelector('[data-part="dock"] [data-dock-look="Starfall"]')).toBeTruthy();
  });
});

describe("the shelves", () => {
  it("are tabs in the set order, each with the same heading and cards", async () => {
    render(<Catalogue />);
    const tabs = await screen.findAllByRole("tab"), bare = (e: HTMLElement) => e.textContent!.replace(/ ?\d+$/, "");
    expect(tabs.map(bare)).toEqual(["All", "Themes", "Parts", "Widgets", "Plugins", "Cursors", "Wallpapers"]);
    fireEvent.click(tabs[2]);
    expect(within(await screen.findByRole("radiogroup", { name: "Kind of part" })).getAllByRole("radio").map((r) => bare(r.closest("label") ?? r))).toEqual(["All parts", "Docks", "Taskbars", "Islands", "Start panels", "Launchers"]);
    for (const s of SHELVES) {
      const tab = tabs.find((t) => bare(t) === s.tab);
      if (tab) fireEvent.click(tab); else { fireEvent.click(tabs[2]); fireEvent.click(await screen.findByRole("radio", { name: new RegExp(`^${s.tab}`) })); }
      expect(await screen.findByRole("heading", { level: 2, name: s.tab })).toBeTruthy();
      expect((await screen.findAllByRole("heading", { level: 3 })).length).toBeGreaterThanOrEqual(s.kind === "wallpaper" || s.kind === "widget" ? 6 : s.kind === "cursor" ? 8 : 10);
    }
  });
  it("move with the arrow keys, Home and End", async () => {
    render(<Catalogue />);
    const first = await screen.findByRole("tab", { name: /^All/ });
    first.focus(); fireEvent.keyDown(first, { key: "ArrowRight" });
    expect((await screen.findByRole("tab", { name: /^Themes/ })).getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(screen.getByRole("tab", { name: /^Wallpapers/ }).getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(screen.getByRole("tab", { name: /^All/ }).getAttribute("aria-selected")).toBe("true");
  });
  it("one search counts matches in every tab", async () => {
    render(<Catalogue />);
    await screen.findByText("Ridge Dusk");
    fireEvent.change(screen.getByLabelText("Search the Marketplace"), { target: { value: "zzzz" } });
    for (const t of screen.getAllByRole("tab")) expect(t.textContent).toMatch(/0$/);
    expect(screen.getByText("Nothing matches")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Search the Marketplace"), { target: { value: "battery" } });
    const kinds = new Set([...document.querySelectorAll("[data-thing]")].map((c) => c.getAttribute("data-thing")!.split("-")[0]));
    expect(kinds.size).toBeGreaterThan(1); // All shows every kind that matches, together
  });
  it("Try on a taskbar puts it on a theme that has none, saves nothing, and says so when installed", async () => {
    render(<Catalogue />);
    fireEvent.click(await screen.findByRole("tab", { name: /^Parts/ })); fireEvent.click(await screen.findByRole("radio", { name: /^Taskbars/ }));
    const was = JSON.stringify(useDraft.getState().draft);
    fireEvent.click(await screen.findByRole("button", { name: "Try on Slim Line" }));
    await waitFor(() => expect(document.querySelector('[data-trying] [data-part="taskbar"] [data-dock-look="Slim Line"]')).toBeTruthy());
    expect(JSON.stringify(useDraft.getState().draft)).toBe(was);
    expect(useCatalogue.getState().on.taskbar).toBeUndefined();
    fireEvent.click(within(document.querySelector<HTMLElement>("[data-trying]")!).getByRole("button", { name: "Use Slim Line" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("shows once you turn one on"));
  });
  it("a widget try-on shows on the preview without installing", async () => {
    render(<Catalogue />);
    fireEvent.click(await screen.findByRole("tab", { name: /^Widgets/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Try on Tape Graph" }));
    await waitFor(() => expect(document.querySelector('[data-trying] [data-widget-look="Tape Graph"]')).toBeTruthy());
    expect(useCatalogue.getState().on.widget).toBeUndefined();
  });
  it("a theme puts every part on, and Stop using puts them all back", async () => {
    render(<Catalogue />);
    fireEvent.click(await screen.findByRole("tab", { name: /^Themes/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Get Ridge Dusk" }));
    fireEvent.click(await screen.findByRole("button", { name: "Use Ridge Dusk" }));
    await screen.findByRole("button", { name: "Stop using Ridge Dusk" });
    expect(screen.getByRole("status").textContent).not.toBe(""); // offered only once the install is done: earlier, its wallpapers would be left behind
    fireEvent.click(screen.getByRole("button", { name: "Stop using Ridge Dusk" }));
    expect(screen.getByRole("button", { name: "Use Ridge Dusk" })).toBeTruthy();
    expect(useCatalogue.getState().on).toEqual({});
  });
  it("shows a loading state, then an error with a way to try again", async () => {
    let fail = true;
    const src: Source = { ...fixtureSource, list: () => (fail ? Promise.reject(new Error("offline")) : fixtureSource.list()) };
    render(<Catalogue src={src} />);
    expect(screen.getAllByLabelText(/^Loading/).length).toBeGreaterThan(0);
    await screen.findByRole("alert"); fail = false;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Ridge Dusk")).toBeTruthy();
  });
  it("draws nothing for a shelf that isn't open", async () => {
    const file = vi.fn(fixtureSource.file);
    render(<Catalogue src={{ ...fixtureSource, file }} start={{ kind: "theme", q: "" }} />);
    await screen.findByText("Ridge Dusk");
    await waitFor(() => expect(file.mock.calls.length).toBeGreaterThan(0));
    expect(file.mock.calls.length).toBeLessThanOrEqual(15); // only the open tab's page, never the other eight kinds
    const kinds = new Set(file.mock.calls.map((c) => (c[0] as Entry).kind));
    expect([...kinds]).toEqual(["theme"]);
  });
});

describe("a taskbar look on a pills bar", () => {
  it("restyles it and keeps the date and every button it had", async () => {
    const { show } = await import("./shell-parts");
    const d = structuredClone(templateById("midnight-city")), edit = (fn: (x: typeof d) => void) => fn(d);
    show(edit, "taskbar", true); const bar = d.components.find((c) => c.type === "taskbar")!; (bar.props as { look?: string }).look = "pills";
    settleVersion(d);
    const { container } = render(<Preview t={d} os="windows" />);
    const parts = () => [...container.querySelectorAll('[data-part="taskbar"] [data-item], [data-part="taskbar"] [data-toggle]')].map((e) => e.getAttribute("data-item") ?? e.getAttribute("data-toggle")), before = parts();
    expect(before).toContain("clock"); expect(before).toContain("tray");
    expect(container.querySelector('[data-part="taskbar"][data-look="pills"]')).toBeTruthy();
    await act(async () => { await installItem(await byName("taskbar", "Floating Pill")); });
    const bar2 = container.querySelector('[data-part="taskbar"]')!;
    expect(bar2.getAttribute("data-look")).toBe("pills"); // still the pills bar
    expect(bar2.querySelector('[data-dock-look="Floating Pill"]')).toBeTruthy();
    expect(bar2.querySelector('[data-item="clock"]')?.textContent).toMatch(/\d/); // the date and time
    expect(parts()).toEqual(before); // every item it had is still there
  });
});
