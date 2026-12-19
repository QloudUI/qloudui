import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { effectsAt, inside, plainWords } from "./plugins";
import { applyEffects } from "./plugin-runner";
import { HideWidgets } from "./catalogue-widgets";
import { Catalogue } from "./shelf";
import { fetchItem, fixtureSource, installItem, removeItem } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { usePrefs } from "./prefs";
import { useSchedule } from "./wall-schedule";
import { ItemFile, PluginItem, type When } from "./schema/catalogue";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); usePrefs.setState({ mode: "light" }); useSchedule.setState({ on: false }); });
afterEach(() => { vi.useRealTimers(); cleanup(); });

const recipe = (extra: object) => ({ format: 1, kind: "plugin", name: "Test", when: { type: "switch" }, do: [{ do: "hide-widgets", then: true }], ...extra });
const at = (h: number, m = 0, day = 3) => new Date(2026, 11, 14 + ((day - 1 + 7) % 7), h, m); // 14 Dec 2026 is a Monday; day 3 is Wednesday
const plugin = async (name: string) => {
  const e = (await fixtureSource.list()).find((x) => x.kind === "plugin" && x.name === name)!, v = await fetchItem(fixtureSource, e);
  if (!v.ok || v.item.kind !== "plugin") throw new Error("not a plugin");
  return { e, p: v.item };
};

describe("plugin recipe validation", () => {
  it("accepts a recipe made only of the app's own triggers and actions", () => {
    expect(PluginItem.safeParse(recipe({})).success).toBe(true);
    expect(PluginItem.safeParse(recipe({ when: { type: "time", from: "22:00", to: "06:30", days: [1, 2] }, do: [{ do: "scheme", then: "dark", otherwise: "light" }] })).success).toBe(true);
  });
  it("refuses anything the app doesn't own: code, unknown triggers and actions, extra fields", () => {
    for (const bad of [
      { do: [{ do: "run", then: "calc.exe" }] }, { do: [{ do: "scheme", then: "pink" }] }, { when: { type: "scroll", over: "taskbar" } }, { when: { type: "maximised" } },
      { do: [{ do: "hide-widgets", then: true, script: "x" }] }, { do: [] }, { script: "alert(1)" }, { name: "http://x.y" },
    ]) expect(PluginItem.safeParse(recipe(bad)).success, JSON.stringify(bad)).toBe(false);
  });
  it("refuses a bad time, equal start and end, a repeated day or action, and an outside for a switch", () => {
    for (const bad of [
      { when: { type: "time", from: "25:00", to: "06:00" } }, { when: { type: "time", from: "7:00", to: "08:00" } }, { when: { type: "time", from: "07:00", to: "07:00" } },
      { when: { type: "time", from: "07:00", to: "08:00", days: [1, 1] } }, { when: { type: "time", from: "07:00", to: "08:00", days: [7] } },
      { do: [{ do: "hide-widgets", then: true }, { do: "hide-widgets", then: false }] }, { do: [{ do: "hide-widgets", then: true, otherwise: false }] },
    ]) expect(PluginItem.safeParse(recipe(bad)).success, JSON.stringify(bad)).toBe(false);
  });
  it("goes through the same item checks as every other file", () => {
    expect(ItemFile.safeParse(recipe({})).success).toBe(true);
    expect(ItemFile.safeParse({ ...recipe({}), kind: "dock" }).success).toBe(false);
  });
  it("every recipe in the fixture is valid, and says in plain words what it does", async () => {
    const list = (await fixtureSource.list()).filter((e) => e.kind === "plugin");
    expect(list.length).toBeGreaterThanOrEqual(10);
    for (const e of list) { const { p } = await plugin(e.name); const w = plainWords(p); expect(w, e.id).toMatch(/^[A-Z][^,]+, .+\.( |$)/); expect(w).toMatch(/(puts everything back|puts back what you had|gives the key back)\.$/); }
  });
});

describe("what a recipe asks for", () => {
  it("windows run past midnight, and a day counts for the day it starts", () => {
    const w: When = { type: "time", from: "22:00", to: "06:00", days: [5] }; // Friday night
    expect(inside(w, at(23, 0, 5))).toBe(true);  // Friday 23:00
    expect(inside(w, at(3, 0, 6))).toBe(true);   // Saturday 03:00, the same night
    expect(inside(w, at(3, 0, 5))).toBe(false);  // Friday 03:00 belongs to Thursday night
    expect(inside(w, at(23, 0, 4))).toBe(false);
  });
  it("Day and Night: light by day, dark by night", async () => {
    const { p } = await plugin("Day and Night");
    expect(effectsAt([p], at(12))).toEqual({ scheme: "light" });
    expect(effectsAt([p], at(21))).toEqual({ scheme: "dark" });
    expect(effectsAt([p], at(6, 59))).toEqual({ scheme: "dark" });
    expect(effectsAt([p], at(7, 0))).toEqual({ scheme: "light" });
  });
  it("Work Hours Focus hides widgets on weekdays 9 to 5 only", async () => {
    const { p } = await plugin("Work Hours Focus");
    expect(effectsAt([p], at(10, 0, 3)).hideWidgets).toBe(true);
    expect(effectsAt([p], at(10, 0, 6)).hideWidgets).toBe(false); // Saturday
    expect(effectsAt([p], at(18, 0, 3)).hideWidgets).toBe(false);
  });
  it("Dusk Shift asks for three things at once; a switch recipe is always inside", async () => {
    expect(effectsAt([(await plugin("Dusk Shift")).p], at(22))).toEqual({ scheme: "dark", wallpaperTimetable: true, hideWidgets: true });
    expect(effectsAt([(await plugin("Focus Mode")).p], at(12))).toEqual({ hideWidgets: true });
    expect(effectsAt([], at(12))).toEqual({});
  });
  it("says it in plain words before it is turned on", async () => {
    expect(plainWords((await plugin("Day and Night")).p)).toBe("From 07:00 to 19:00, QloudUI is light. The rest of the time, QloudUI is dark. Turning it off puts back what you had.");
    expect(plainWords((await plugin("Focus Mode")).p)).toBe("While it is on, your widgets are hidden. Turning it off puts everything back.");
    expect(plainWords((await plugin("Work Hours Focus")).p)).toContain("on weekdays");
  });
});

describe("running them", () => {
  it("switches light or dark, and puts the choice back when the recipe stops asking", () => {
    usePrefs.setState({ mode: "system" });
    applyEffects({ scheme: "dark" }); expect(usePrefs.getState().mode).toBe("dark");
    applyEffects({ scheme: "light" }); expect(usePrefs.getState().mode).toBe("light");
    applyEffects({}); expect(usePrefs.getState().mode).toBe("system"); // as it was before the first
    applyEffects({}); expect(usePrefs.getState().mode).toBe("system");
  });
  it("turns the wallpaper timetable on, and back to what it was", () => {
    applyEffects({ wallpaperTimetable: true }); expect(useSchedule.getState().on).toBe(true);
    applyEffects({}); expect(useSchedule.getState().on).toBe(false);
  });
  it("hides the widgets while Focus Mode is on, and shows them again when it is off", async () => {
    const { e } = await plugin("Focus Mode");
    render(<HideWidgets><p>widgets</p></HideWidgets>);
    expect(screen.getByText("widgets")).toBeTruthy();
    await act(async () => { await installItem(e); });
    expect(screen.queryByText("widgets")).toBeNull();
    act(() => { removeItem(e); });
    expect(screen.getByText("widgets")).toBeTruthy();
  });
  it("a timed recipe follows the clock, with a timer only while one is on", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] }); vi.setSystemTime(at(10, 0, 3));
    const { e } = await plugin("Quiet Evenings");
    render(<HideWidgets><p>widgets</p></HideWidgets>);
    expect(vi.getTimerCount()).toBe(0); // nothing is on: no timer
    await act(async () => { await installItem(e); });
    expect(screen.getByText("widgets")).toBeTruthy(); // 10:00 is outside 21:00 to 07:00
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    act(() => { vi.setSystemTime(at(22, 0, 3)); vi.advanceTimersByTime(31_000); });
    expect(screen.queryByText("widgets")).toBeNull();
    act(() => { removeItem(e); });
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("the Plugins shelf", () => {
  it("shows what each does in plain words first, then Turn on and Turn off", async () => {
    render(<Catalogue />);
    fireEvent.click(await screen.findByRole("tab", { name: /^Plugins/ }));
    fireEvent.change(screen.getByLabelText("Search the Marketplace"), { target: { value: "Day and Night" } });
    expect(await screen.findByText(/^From 07:00 to 19:00, QloudUI is light/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Try on/ })).toBeNull();
    fireEvent.change(screen.getByLabelText("Search the Marketplace"), { target: { value: "Focus Mode" } });
    fireEvent.click(await screen.findByRole("button", { name: "Get Focus Mode" }));
    fireEvent.click(await screen.findByRole("button", { name: "Turn on Focus Mode" }));
    await screen.findByRole("button", { name: "Turn off Focus Mode" });
    expect(useCatalogue.getState().on.plugin).toEqual(["plugin-focus-mode"]);
    fireEvent.click(screen.getByRole("button", { name: "Turn off Focus Mode" }));
    expect(screen.getByRole("status").textContent).toContain("is off");
  });
});
