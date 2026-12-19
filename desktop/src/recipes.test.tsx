import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { effectsAt, firesAt, inside, plainWords, pressed, NO_ENV, type Env } from "./plugins";
import { sunIsUp, sunTimes } from "./sun";
import { PLACES } from "./places";
import { applyEffects, runFire } from "./plugin-runner";
import { barOptionsNow, BarClock, clockText, isoWeek, materialStyle, sized } from "./bar-options";
import { changesOf } from "./changes";
import { ToolsPanel, resetEverything } from "./tools-panel";
import { fetchItem, fixtureSource, installItem } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { resetTools, setToggle, useTools } from "./tools-state";
import { useEffects, usePrefs } from "./prefs";
import { useSchedule } from "./wall-schedule";
import { PluginItem } from "./schema/catalogue";
import { templateById } from "./theme-state";
import type { TaskbarComponent } from "./schema/theme";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); resetTools(); usePrefs.setState({ mode: "light" }); useSchedule.setState({ on: false }); });
afterEach(() => { vi.useRealTimers(); cleanup(); });

const plugin = async (name: string) => {
  const e = (await fixtureSource.list()).find((x) => x.kind === "plugin" && x.name === name)!, v = await fetchItem(fixtureSource, e);
  if (!v.ok || v.item.kind !== "plugin") throw new Error(`no plugin ${name}`);
  return { e, p: v.item };
};
/** The page of one thing on the Marketplace. */
const page = async (id: string) => {
  const [{ createMemoryRouter, RouterProvider }, { routes }] = await Promise.all([import("react-router"), import("./App")]);
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [`/market/theme/${id}`] })} />);
};
const at = (h: number, m = 0, day = 3) => new Date(2026, 11, 14 + ((day - 1 + 7) % 7), h, m);
const env = (x: Partial<Env>): Env => ({ ...NO_ENV, ...x });

describe("sunrise and sunset", () => {
  it("lands within a few minutes of the real times in Rome and Sydney", () => {
    const rome = PLACES.find((p) => p.id === "rome")!, sun = sunTimes(new Date(2026, 11, 14, 12), rome.lat, rome.lon)!;
    // 14 December in Rome: about 06:21 and 15:44 UTC
    const min = (d: Date) => d.getUTCHours() * 60 + d.getUTCMinutes();
    expect(Math.abs(min(sun.rise) - (6 * 60 + 21))).toBeLessThanOrEqual(8);
    expect(Math.abs(min(sun.set) - (15 * 60 + 44))).toBeLessThanOrEqual(8);
    expect(sun.set.getTime() - sun.rise.getTime()).toBeGreaterThan(8 * 3600e3); // a short winter day, but not shorter than 8 hours
    expect(sun.set.getTime() - sun.rise.getTime()).toBeLessThan(10 * 3600e3);
    const syd = PLACES.find((p) => p.id === "sydney")!, s2 = sunTimes(new Date(2026, 11, 14, 12), syd.lat, syd.lon)!;
    expect((s2.set.getTime() - s2.rise.getTime()) / 3600e3).toBeGreaterThan(14); // long summer day in the south
  });
  it("says there is no sunrise in a polar night, and falls back to 7 to 7 with no place", () => {
    expect(sunTimes(new Date(2026, 11, 21, 12), 80, 15)).toBeNull();
    expect(sunIsUp(at(12), null)).toBe(true); expect(sunIsUp(at(20), null)).toBe(false); expect(sunIsUp(at(6, 59), null)).toBe(false);
  });
  it("Sunset Switch follows the sun at the place picked", async () => {
    const { p } = await plugin("Sunset Switch"), rome = PLACES.find((x) => x.id === "rome")!;
    // 14 Dec: the sun is up at 12:00 and down at 18:00 in Rome (local time of the test machine is what at() uses, so compare at the sun's own moments)
    const t = sunTimes(at(12), rome.lat, rome.lon)!, mid = new Date((t.rise.getTime() + t.set.getTime()) / 2), late = new Date(t.set.getTime() + 3600e3);
    expect(effectsAt([p], mid, env({ place: rome }))).toEqual({ scheme: "light" });
    expect(effectsAt([p], late, env({ place: rome }))).toEqual({ scheme: "dark" });
  });
});

describe("a window that ends at 23:59", () => {
  it("includes the last minute of the day, for Weekend Light and any recipe like it", async () => {
    const { p } = await plugin("Weekend Light"); // Saturday and Sunday, 00:00 to 23:59, dark on weekdays
    for (const [h, m] of [[0, 0], [12, 0], [23, 58], [23, 59]]) expect(effectsAt([p], at(h, m, 6)), `${h}:${m}`).toEqual({ scheme: "light" });
    expect(effectsAt([p], at(23, 59, 3))).toEqual({ scheme: "dark" }); // a weekday stays dark
    const w = { type: "time", from: "20:00", to: "23:59" } as const;
    expect(inside(w, at(23, 59))).toBe(true); expect(inside(w, at(19, 59))).toBe(false);
    expect(inside({ type: "time", from: "20:00", to: "23:58" }, at(23, 58))).toBe(false); // any other end time stays exclusive
  });
});

describe("the other triggers", () => {
  it("Battery Calm: on battery under 30, never while charging or with no battery", async () => {
    const { p } = await plugin("Battery Calm");
    expect(effectsAt([p], at(12), env({ battery: { level: 25, charging: false } }))).toEqual({ quiet: true, scheme: "dark" });
    expect(effectsAt([p], at(12), env({ battery: { level: 25, charging: true } }))).toEqual({ quiet: false });
    expect(effectsAt([p], at(12), env({ battery: { level: 80, charging: false } }))).toEqual({ quiet: false });
    expect(effectsAt([p], at(12), NO_ENV)).toEqual({ quiet: false });
  });
  it("Full-Screen Hush: widgets hide and animations stop while a full-screen app runs, and come back", async () => {
    const { p } = await plugin("Full-Screen Hush");
    expect(effectsAt([p], at(12), env({ fullscreen: true }))).toEqual({ hideWidgets: true, quiet: true });
    expect(effectsAt([p], at(12), env({ fullscreen: false }))).toEqual({ hideWidgets: false, quiet: false });
  });
  it("a hotkey has no inside; it fires its things when the key is pressed", async () => {
    const dark = (await plugin("Dark Key")).p, vol = (await plugin("Quiet Volume Key")).p;
    expect(inside(dark.when, at(12))).toBe(false);
    expect(effectsAt([dark], at(12))).toEqual({});
    expect(pressed([dark, vol], "ctrl+alt+1")).toEqual([{ do: "scheme", value: "toggle" }]);
    expect(pressed([dark, vol], "ctrl+alt+4")).toEqual([{ do: "volume", value: 20 }]);
    expect(pressed([dark, vol], "ctrl+alt+8")).toEqual([]);
  });
  it("volume, mute and open-app happen once as the trigger turns on or off, never while it just stays on", async () => {
    const { p } = await plugin("Night Volume");
    expect(firesAt(p, undefined, true)).toEqual([]);            // the first look only remembers
    expect(firesAt(p, false, true)).toEqual([{ do: "volume", value: 20 }]);
    expect(firesAt(p, true, true)).toEqual([]);
    expect(firesAt(p, true, false)).toEqual([{ do: "volume", value: 50 }]);
    const mute = (await plugin("Quiet Hours Mute")).p;
    expect(firesAt(mute, false, true)).toEqual([{ do: "mute", value: true }]);
    const app = (await plugin("Morning App")).p;
    expect(firesAt(app, false, true)).toEqual([{ do: "open-app", value: 1 }]);
    expect(firesAt(app, true, false)).toEqual([]);              // no otherwise: nothing opens on the way out
  });
  it("what is switched by hand has the last word", async () => {
    const { p } = await plugin("Work Hours Focus");
    expect(effectsAt([p], at(20, 0, 3), NO_ENV, {}).hideWidgets).toBe(false);
    expect(effectsAt([p], at(20, 0, 3), NO_ENV, { hideWidgets: true }).hideWidgets).toBe(true);
    expect(effectsAt([], at(12), NO_ENV, { focus: true })).toEqual({ hideWidgets: true, quiet: true });
    expect(effectsAt([], at(12), NO_ENV, { keepAwake: true })).toEqual({ keepAwake: true });
  });
});

describe("what a recipe may be", () => {
  const base = { format: 1, kind: "plugin", name: "T", when: { type: "switch" }, do: [{ do: "hide-widgets", then: true }] };
  const ok = (x: object) => PluginItem.safeParse({ ...base, ...x }).success;
  it("keeps open-app to a slot number, never a name, path or command", () => {
    expect(ok({ when: { type: "hotkey", keys: "ctrl+alt+5" }, do: [{ do: "open-app", then: 1 }] })).toBe(true);
    for (const then of ["notepad.exe", "C:\\Windows\\notepad.exe", 4, 0, "../x", true]) expect(ok({ when: { type: "hotkey", keys: "ctrl+alt+5" }, do: [{ do: "open-app", then }] }), String(then)).toBe(false);
    expect(ok({ when: { type: "hotkey", keys: "ctrl+alt+5" }, do: [{ do: "open-app", then: 1, path: "x" }] })).toBe(false);
  });
  it("takes only the nine keys on the list, and only simple things on a key", () => {
    for (const keys of ["ctrl+alt+0", "alt+space", "ctrl+shift+1", "win+1"]) expect(ok({ when: { type: "hotkey", keys }, do: [{ do: "scheme", then: "dark" }] }), keys).toBe(false);
    expect(ok({ when: { type: "hotkey", keys: "ctrl+alt+2" }, do: [{ do: "bar-size", then: "tiny" }] })).toBe(false);
    expect(ok({ when: { type: "hotkey", keys: "ctrl+alt+2" }, do: [{ do: "scheme", then: "dark", otherwise: "light" }] })).toBe(false);
  });
  it("lets toggle be used on a key only, and keeps a switch from holding a one-time action", () => {
    expect(ok({ do: [{ do: "scheme", then: "toggle" }] })).toBe(false);
    expect(ok({ do: [{ do: "volume", then: 20 }] })).toBe(false);
    expect(ok({ when: { type: "battery", below: 4 } })).toBe(false);
    expect(ok({ when: { type: "battery", below: 20 }, do: [{ do: "quiet", then: true, otherwise: false }] })).toBe(true);
    expect(ok({ when: { type: "time", from: "07:00", to: "08:00" }, do: [{ do: "volume", then: 101 }] })).toBe(false);
  });
  it("says each new trigger and action in plain words", async () => {
    expect(plainWords((await plugin("Sunset Switch")).p)).toBe("While the sun is up where you are, QloudUI is light. The rest of the time, QloudUI is dark. Turning it off puts back what you had.");
    expect(plainWords((await plugin("Dark Key")).p)).toBe("When you press Ctrl + Alt + 1, QloudUI switches between light and dark. Turning it off gives the key back.");
    expect(plainWords((await plugin("App One Key")).p)).toContain("the app in slot 1 opens");
    expect(plainWords((await plugin("Battery Calm")).p)).toContain("While the battery is at 30% or lower and the PC is not plugged in");
  });
});

describe("running them", () => {
  it("quiet is Settings' light mode and goes back to what it was", () => {
    useEffects.getState().setEffects("full");
    applyEffects({ quiet: true }); expect(useEffects.getState().effects).toBe("light");
    applyEffects({}); expect(useEffects.getState().effects).toBe("full");
  });
  it("runs a key's things: toggle the look, toggle widgets by hand, and fill nothing from a recipe", () => {
    runFire({ do: "scheme", value: "toggle" }); expect(usePrefs.getState().mode).toBe("dark");
    runFire({ do: "scheme", value: "toggle" }); expect(usePrefs.getState().mode).toBe("light");
    runFire({ do: "hide-widgets", value: "toggle" }); expect(useTools.getState().toggles.hideWidgets).toBe(true);
    runFire({ do: "hide-widgets", value: "toggle" }); expect(useTools.getState().toggles.hideWidgets).toBe(false);
    runFire({ do: "open-app", value: 2 }); // an empty slot opens nothing, and nothing throws
  });
  it("keeps the person's settings clean: bad stored places, slots and toggles are dropped", () => {
    localStorage.setItem("qloudui.tools", JSON.stringify({ place: "x".repeat(99), slots: { "1": 5, "2": "Notes", "9": "evil" }, toggles: { hideWidgets: "yes", keepAwake: true }, fullscreen: "no" }));
    window.dispatchEvent(new StorageEvent("storage", { key: "qloudui.tools" }));
    const s = useTools.getState();
    expect(s.slots).toEqual({ "2": "Notes" }); expect(s.toggles).toEqual({ keepAwake: true }); expect(s.fullscreen).toBe(false); expect(s.place?.length).toBe(30);
  });
});

describe("the bar's options", () => {
  const bar = (templateById("midnight-city").components.find((c) => c.type === "taskbar") ?? { type: "taskbar", props: { height: 48, labels: false, position: "bottom", centered: false, autoHide: false } }) as unknown as TaskbarComponent;
  it("sizes and labels, leaving the theme's own height for Normal", () => {
    const h = (o: object) => sized({ ...bar, props: { ...bar.props, height: 48 } }, o).props.height;
    expect([h({ barSize: "tiny" }), h({ barSize: "small" }), h({ barSize: "large" }), h({ barSize: "normal" }), h({})]).toEqual([32, 40, 56, 48, 48]);
    expect(sized(bar, { barLabels: true }).props.labels).toBe(true);
    expect(sized(bar, {})).toBe(bar); // nothing on: the same object, so nothing redraws
  });
  it("sets how see-through it is: clear lets the wallpaper through, solid does not", () => {
    expect(materialStyle({}, "#111111", "#ffffff")).toBeUndefined();
    expect(materialStyle({ barMaterial: "clear" }, "#111111", "#ffffff")).toMatchObject({ background: "#11111114", backdropFilter: "none", boxShadow: "none" });
    expect(materialStyle({ barMaterial: "frosted" }, "#111111", "#ffffff")).toMatchObject({ background: "#11111173", backdropFilter: "blur(24px)" });
    expect(materialStyle({ barMaterial: "solid" }, "#111111", "#ffffff")?.background).toBe("#111111ff");
  });
  it("reads the clock in each format", () => {
    const d = new Date(2026, 11, 14, 15, 7, 9);
    expect(clockText(d, "24h")).toMatch(/15.07/); expect(clockText(d, "seconds")).toMatch(/07.09/);
    expect(clockText(d, "week")).toMatch(/^W51 · /); expect(clockText(d, "short")).toMatch(/14/);
    expect(clockText(d, "tokyo")).toMatch(/ · .* Tokyo$/); expect(clockText(d, "utc")).toMatch(/ UTC$/);
    expect(isoWeek(new Date(2026, 0, 1))).toBe(1); expect(isoWeek(new Date(2026, 11, 31))).toBe(53); expect(isoWeek(new Date(2027, 0, 3))).toBe(53); expect(isoWeek(new Date(2027, 0, 4))).toBe(1);
  });
  it("ticks each second only while a seconds clock is on screen", () => {
    vi.useFakeTimers();
    const { unmount, rerender } = render(<BarClock now={new Date()} fmt="24h" />);
    expect(vi.getTimerCount()).toBe(0);
    rerender(<BarClock now={new Date()} fmt="seconds" />);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it("reads what the installed recipes ask for, without a component", async () => {
    expect(barOptionsNow()).toEqual({});
    await installItem((await plugin("Tiny Bar")).e); await installItem((await plugin("Clear Bar")).e); await installItem((await plugin("Clock With Seconds")).e);
    expect(barOptionsNow()).toEqual({ barSize: "tiny", barMaterial: "clear", barClock: "seconds" });
  });
});

describe("What it changes", () => {
  it("says what each kind of item changes, reads and can do, from the item's own data", async () => {
    const list = await fixtureSource.list(), get = async (kind: string, name: string) => { const v = await fetchItem(fixtureSource, list.find((e) => e.kind === kind && e.name === name)!); return v.ok ? v.item : (() => { throw new Error(name); })(); };
    const dock = changesOf(await get("dock", "Pebble")); expect(dock.changes[0]).toBe("The look of your dock"); expect(dock.reads).toEqual(["your battery level"]); expect(dock.can[0]).toContain("cannot run code");
    const theme = changesOf(await get("theme", "Ridge Dusk")); expect(theme.changes[0]).toContain("dock, taskbar, island"); expect(theme.can.join(" ")).toContain("Your theme file is not changed");
    const key = changesOf(await get("plugin", "Awake Key")); expect(key.reads[0]).toContain("Ctrl + Alt + 9"); expect(key.can.join(" ")).toContain("Needs the Windows app");
    const app = changesOf(await get("plugin", "App One Key")); expect(app.can.join(" ")).toContain("only opens an app you put in a slot yourself"); expect(app.can).toContain("Needs the QloudUI app, on Windows or a Mac.");
    expect(changesOf(await get("widget", "Pulse")).reads).toEqual(expect.arrayContaining(["how busy the processor is", "the time"]));
  });
  it("is on every item's own page, before anything is downloaded", async () => {
    await page("plugin-day-and-night");
    const said = (await screen.findByRole("heading", { name: "What it changes" })).closest("section")!;
    await waitFor(() => expect(said.textContent).toMatch(/Changes.*Reads.*Can do/));
    expect(useCatalogue.getState().items).toEqual({});
  });
});

describe("Tools: quick toggles, place, slots and Reset everything", () => {
  it("flips the toggles in one place", () => {
    render(<ToolsPanel />);
    fireEvent.click(screen.getByRole("switch", { name: "Dark mode" })); expect(usePrefs.getState().mode).toBe("dark");
    fireEvent.click(screen.getByRole("switch", { name: "Hide widgets" })); expect(useTools.getState().toggles.hideWidgets).toBe(true);
    fireEvent.click(screen.getByRole("switch", { name: "Keep awake" })); expect(useTools.getState().toggles.keepAwake).toBe(true);
    fireEvent.click(screen.getByRole("switch", { name: /^Focus/ })); expect(useTools.getState().toggles.focus).toBe(true);
    fireEvent.click(screen.getByRole("switch", { name: "Wallpaper timetable" })); expect(useSchedule.getState().on).toBe(true);
    fireEvent.click(screen.getByRole("switch", { name: "Hide widgets" })); expect(useTools.getState().toggles.hideWidgets).toBeUndefined();
  });
  it("keeps the place the person picked, from our own list", () => {
    render(<ToolsPanel />);
    fireEvent.change(screen.getByLabelText("Place"), { target: { value: "tokyo" } });
    expect(useTools.getState().place).toBe("tokyo");
  });
  it("Reset everything asks twice, then turns everything off and puts back what plugins changed", async () => {
    await installItem((await plugin("Dark Key")).e); await installItem((await plugin("Tiny Bar")).e);
    setToggle("keepAwake", true); useEffects.getState().setEffects("full"); applyEffects({ quiet: true, scheme: "dark" });
    expect(usePrefs.getState().mode).toBe("dark");
    render(<ToolsPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Reset everything" }));
    expect(useCatalogue.getState().on.plugin).toHaveLength(2); // the first press only asks
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Press again to reset everything" })); });
    await screen.findByText(/Windows' own taskbar is back/);
    expect(useCatalogue.getState()).toMatchObject({ items: {}, on: {} });
    expect(useTools.getState().toggles).toEqual({});
    expect(usePrefs.getState().mode).toBe("light"); expect(useEffects.getState().effects).toBe("full");
    await resetEverything(); // and twice is harmless
  });
});

describe("no lag: idle costs nothing", () => {
  it("recipes that don't watch the clock, the battery or Windows start no timer and no listener", async () => {
    vi.useFakeTimers();
    const { PluginRunner } = await import("./plugin-runner");
    const getBattery = vi.fn(() => Promise.resolve({ level: 0.5, charging: false, addEventListener() {}, removeEventListener() {} }));
    Object.defineProperty(navigator, "getBattery", { value: getBattery, configurable: true });
    render(<PluginRunner />);
    const base = vi.getTimerCount(), asked = getBattery.mock.calls.length;
    for (const name of ["Tiny Bar", "Clear Bar", "Dot Marks", "Scroll for Volume", "Taskbar Labels", "Focus Mode", "Clock 24 Hour"]) await act(async () => { await installItem((await plugin(name)).e); });
    expect(vi.getTimerCount()).toBe(base);          // nothing new is ticking
    expect(getBattery.mock.calls.length).toBe(asked); // and no recipe asked the battery
    await act(async () => { await installItem((await plugin("Battery Calm")).e); });
    expect(getBattery.mock.calls.length).toBeGreaterThan(asked); // a recipe that watches it does
    await act(async () => { await installItem((await plugin("Sunset Switch")).e); });
    expect(vi.getTimerCount()).toBeGreaterThan(base); // a sun trigger needs the clock
    await act(async () => { await resetEverything(); });
    act(() => { vi.advanceTimersByTime(5000); });
    expect(vi.getTimerCount()).toBe(base);          // Reset everything stops them all
    vi.useRealTimers();
  });
  it("removing one recipe of two leaves the other running", async () => {
    const a = (await plugin("Tiny Bar")).e, b = (await plugin("Clear Bar")).e;
    await installItem(a); await installItem(b);
    const { removeItem } = await import("./catalogue");
    removeItem(a);
    expect(barOptionsNow()).toEqual({ barMaterial: "clear" });
    removeItem(b);
    expect(barOptionsNow()).toEqual({});
  });
});

describe("Does it suit this computer?", () => {
  it("an item's own page says so, and on a slower computer it says the glass and motion are left out", async () => {
    const { useEffects } = await import("./prefs");
    const was = useEffects.getState();
    act(() => useEffects.setState({ effects: "auto", slow: false, slowWhy: "" }));
    await page("theme-cocoa");
    await waitFor(() => expect(document.querySelector("[data-fit]")).toBeTruthy());
    expect(document.querySelector('[data-fit="ok"]')!.textContent).toMatch(/^Uses (glass|motion).*This computer handles it\.$/);
    act(() => useEffects.setState({ slow: true, slowWhy: "this computer has 2 processor threads" }));
    const lighter = document.querySelector('[data-fit="lighter"]')!.textContent!;
    expect(lighter).toContain("(this computer has 2 processor threads)"); expect(lighter).toMatch(/without (glass|motion)/);
    act(() => useEffects.setState(was));
  });
  it("a wallpaper pack asks for neither", async () => {
    const { weightOf } = await import("./things");
    const v = await fetchItem(fixtureSource, (await fixtureSource.list()).find((e) => e.kind === "wallpaper")!);
    if (!v.ok) throw new Error("no pack");
    expect(weightOf(v.item)).toEqual({ glass: false, moving: false });
  });
});
