import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addTodo, clock, finishTimer, leftNow, pauseTimer, resetTimer, running, startTimer, tickTodo, useDeskApps, MAX_TODOS } from "./desk-apps";
import { CatalogueWidgets } from "./catalogue-widgets";
import { ToolsPanel } from "./tools-panel";
import { deskHot } from "./part-windows";
import { installItem, fixtureSource } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { templateById } from "./theme-state";
import { PartItem } from "./schema/catalogue";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); useDeskApps.setState({ timer: { phase: "focus", endsAt: null, left: null, chimed: true }, todos: [] }, true); });
afterEach(() => { vi.useRealTimers(); cleanup(); });
const widget = async (name: string) => (await fixtureSource.list()).find((e) => e.kind === "widget" && e.name === name)!;
const M = [25, 5] as const;

describe("the timer's logic", () => {
  it("counts down from its length, pauses with the time left, and carries on from there", () => {
    expect(leftNow(useDeskApps.getState().timer, M, 0)).toBe(25 * 60_000);
    startTimer(M, 1_000);
    expect(running(useDeskApps.getState().timer)).toBe(true);
    expect(leftNow(useDeskApps.getState().timer, M, 61_000)).toBe(25 * 60_000 - 60_000);
    pauseTimer(M, 61_000);
    expect(running(useDeskApps.getState().timer)).toBe(false);
    expect(leftNow(useDeskApps.getState().timer, M, 999_999)).toBe(24 * 60_000); // paused: it doesn't move
    startTimer(M, 100_000);
    expect(useDeskApps.getState().timer.endsAt).toBe(100_000 + 24 * 60_000);
  });
  it("ends once: one chime, then the rest phase waits to be started", () => {
    startTimer(M, 0);
    expect(finishTimer()).toBe(true);
    expect(useDeskApps.getState().timer).toMatchObject({ phase: "rest", endsAt: null, chimed: true });
    expect(finishTimer()).toBe(false); // the other window finds it already ended: no second chime
    startTimer(M, 0); expect(leftNow(useDeskApps.getState().timer, M, 0)).toBe(5 * 60_000);
    resetTimer(); expect(useDeskApps.getState().timer.phase).toBe("focus");
    expect(clock(61_500)).toBe("01:02"); expect(clock(0)).toBe("00:00"); expect(clock(25 * 60_000)).toBe("25:00");
  });
  it("keeps up to eight tasks of forty letters, and ticks them", () => {
    expect(addTodo("   ")).toBe(false);
    for (let i = 0; i < MAX_TODOS; i++) expect(addTodo(`task ${i}`)).toBe(true);
    expect(addTodo("one too many")).toBe(false);
    expect(addTodo.length).toBeGreaterThanOrEqual(0);
    tickTodo(useDeskApps.getState().todos[0].id); expect(useDeskApps.getState().todos[0].done).toBe(true);
    useDeskApps.setState({ todos: [] }); addTodo("x".repeat(80)); expect(useDeskApps.getState().todos[0].text).toHaveLength(40);
  });
  it("drops anything damaged when read back", () => {
    localStorage.setItem("qloudui.deskapps", JSON.stringify({ timer: { phase: "bogus" }, todos: [{ id: 1, text: "x", done: false }, { id: "a", text: "ok", done: false }, { id: "b", text: 5, done: true }] }));
    window.dispatchEvent(new StorageEvent("storage", { key: "qloudui.deskapps" }));
    expect(useDeskApps.getState().todos.map((t) => t.text)).toEqual(["ok"]);
    expect(useDeskApps.getState().timer.phase).toBe("focus");
  });
});

describe("the items", () => {
  it("only a widget may be a timer or a to-do card, and minutes belong to a timer", () => {
    const look = { box: { w: 200, h: 100, radius: "lg" }, blocks: [] }, base = { format: 1, name: "T", look };
    expect(PartItem.safeParse({ ...base, kind: "widget", app: "timer", minutes: [25, 5] }).success).toBe(true);
    expect(PartItem.safeParse({ ...base, kind: "dock", app: "timer" }).success).toBe(false);
    expect(PartItem.safeParse({ ...base, kind: "widget", app: "todo", minutes: [25, 5] }).success).toBe(false);
    expect(PartItem.safeParse({ ...base, kind: "widget", app: "shell" }).success).toBe(false);
    expect(PartItem.safeParse({ ...base, kind: "widget", app: "timer", minutes: [0, 5] }).success).toBe(false);
  });
});

describe("on the desk", () => {
  it("the Focus Timer starts, counts once a second only while running, and chimes once at the end", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval", "setTimeout", "clearTimeout"] }); vi.setSystemTime(0);
    const { container } = render(<CatalogueWidgets t={templateById("midnight-city")} />);
    await act(async () => { await installItem(await widget("Focus Timer")); });
    expect(screen.getByRole("timer").textContent).toBe("25:00");
    expect(vi.getTimerCount()).toBe(0); // not running: no timer
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    act(() => { vi.advanceTimersByTime(61_000); });
    expect(screen.getByRole("timer").textContent).toBe("23:59");
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(vi.getTimerCount()).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => { vi.advanceTimersByTime(25 * 60_000); });
    expect(useDeskApps.getState().timer.phase).toBe("rest");
    expect(screen.getByRole("timer").textContent).toBe("05:00");
    expect(container.querySelector("[data-widget-look='Focus Timer']")).toBeTruthy();
  });
  it("the To-Do Card shows the tasks from Tools, a tap ticks one, and Clear ticked removes them", async () => {
    render(<><ToolsPanel /><CatalogueWidgets t={templateById("midnight-city")} /></>);
    await act(async () => { await installItem(await widget("To-Do Card")); });
    fireEvent.change(screen.getByLabelText("New task"), { target: { value: "Write the report" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    const box = await screen.findByRole("checkbox", { name: "Write the report" });
    expect(box.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(box);
    expect(box.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Clear ticked" }));
    expect(useDeskApps.getState().todos).toEqual([]);
  });
  it("the desk takes the pointer over the widgets you can tap, and over nothing else", async () => {
    const t = templateById("midnight-city"), area = { w: 1920, h: 1080 };
    expect(deskHot(t, area).inside).toBeUndefined();
    await installItem(await widget("Pulse"));
    expect(deskHot(t, area).inside).toBeUndefined(); // a look you can't tap leaves the desktop's icons alone
    await installItem(await widget("Orbit Clock"));
    expect(deskHot(t, area).inside).toBeUndefined(); // nor does the analog clock: it is only looked at
    await installItem(await widget("Focus Timer")); await installItem(await widget("To-Do Card"));
    expect(deskHot(t, area).inside).toEqual({ x: 1920 - 24 - 170, y: 72, w: 170, h: 170 + 12 + 170 });
  });
});
