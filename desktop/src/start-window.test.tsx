import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ThemeSchema, type Theme } from "./schema/theme";
import mocha from "../resources/default-themes/catppuccin-mocha.json";

const APPS = ["Calculator", "Chrome", "Discord", "Notepad", "Paint", "Settings", "Spotify"];
const tauri = vi.hoisted(() => ({ calls: [] as [string, Record<string, unknown>][], fail: {} as Record<string, string> }));
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => true,
  invoke: vi.fn(async (cmd: string, args: Record<string, unknown> = {}) => {
    tauri.calls.push([cmd, args]);
    if (tauri.fail[cmd]) throw tauri.fail[cmd];
    return cmd === "find_apps" ? APPS : cmd === "work_area" ? { w: 1280, h: 660 } : null;
  }),
}));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

const theme = (change?: (t: Theme) => void) => { const t = ThemeSchema.parse(structuredClone(mocha)); change?.(t); return t; };
const sent = (cmd: string) => tauri.calls.filter(([c]) => c === cmd).map(([, a]) => a);
const open = async () => {
  localStorage.setItem("crackedui.parts", JSON.stringify(theme()));
  const docked = theme((t) => { for (const c of t.components) if (c.type === "dock") c.props.pinned = [{ name: "Chrome", path: "C:\\x\\Chrome.lnk" }]; });
  localStorage.setItem("crackedui.dock", JSON.stringify(docked));
  const { StartWindow } = await import("./start-window");
  render(<StartWindow />);
  await screen.findByRole("group", { name: "All apps" });
  return screen.getByRole("combobox", { name: "Search apps" });
};
beforeEach(() => { tauri.calls = []; tauri.fail = {}; localStorage.clear(); });
afterEach(cleanup);

describe("the theme's Start panel", () => {
  it("shows the dock's apps first, then every app, and opens one by its place, never a path", async () => {
    await open();
    expect(within(screen.getByRole("group", { name: "On your dock" })).getAllByRole("option").map((o) => o.title)).toEqual(["Chrome"]);
    expect(within(screen.getByRole("group", { name: "All apps" })).getAllByRole("option").map((o) => o.title)).toEqual(APPS);
    fireEvent.click(within(screen.getByRole("group", { name: "All apps" })).getByTitle("Settings"));
    await waitFor(() => expect(sent("open_app")).toEqual([{ i: APPS.indexOf("Settings") }]));
    await waitFor(() => expect(sent("found_icon").length).toBe(APPS.length)); // one icon per app, though Chrome is shown twice
  });

  it("finds as you type, opens the first with Enter, and starts fresh the next time", async () => {
    const box = await open();
    fireEvent.change(box, { target: { value: "s" } });
    expect(screen.getAllByRole("option").map((o) => o.title)).toEqual(["Settings", "Spotify", "Discord"]);
    fireEvent.keyDown(box, { key: "Enter" });
    await waitFor(() => expect(sent("open_app")).toEqual([{ i: APPS.indexOf("Settings") }]));
    fireEvent.change(box, { target: { value: "zzz" } });
    expect(screen.getByRole("status").textContent).toBe('No app called "zzz"');
    act(() => (window as unknown as { startReset: () => void }).startReset());
    expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("");
  });

  it("puts itself away with Escape, and says when an app won't open", async () => {
    tauri.fail = { open_app: "Windows couldn't open it" };
    const box = await open();
    fireEvent.change(box, { target: { value: "paint" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(await screen.findByText("Windows couldn't open it")).toBeTruthy();
    fireEvent.keyDown(box, { key: "Escape" });
    expect(sent("hide_launcher")).toHaveLength(1);
  });

  it("keeps the first match picked while the pointer rests on the panel, until the pointer really moves", async () => {
    const box = await open(), over = (o: HTMLElement, x: number) => fireEvent.pointerMove(o, { screenX: x, screenY: 5 });
    over(screen.getByRole("listbox").querySelector('[title="Paint"]')!, 100);
    fireEvent.change(box, { target: { value: "s" } });
    over(screen.getByTitle("Discord"), 100); // the list changed under a still pointer
    expect(screen.getByRole("option", { selected: true }).title).toBe("Settings");
    over(screen.getByTitle("Discord"), 103);
    expect(screen.getByRole("option", { selected: true }).title).toBe("Discord");
  });

  it("answers the keys after a click took the focus off the search, and leaves the arrows to the words while you type", async () => {
    const box = await open();
    fireEvent.change(box, { target: { value: "s" } });
    expect(fireEvent.keyDown(box, { key: "ArrowLeft" })).toBe(true); // not taken: it moves the cursor in the word
    fireEvent.keyDown(box, { key: "ArrowDown" }); // from the first match; its row is the only one, so it stays
    fireEvent.keyDown(box, { key: "ArrowRight" });
    expect(screen.getByRole("option", { selected: true }).title).toBe("Spotify");
    box.blur();
    const heading = screen.getByRole("group", { name: "Found" });
    fireEvent.keyDown(heading, { key: "p" });
    expect(document.activeElement).toBe(box);
    fireEvent.keyDown(heading, { key: "Escape" });
    expect(sent("hide_launcher")).toHaveLength(1);
  });

  it("moves through rows of tiles with the arrow keys, also where a row is short", async () => {
    const { step } = await import("./start-window"), rows = [[10], [0, 1, 2], [3, 4]]; // flat places: 0 | 1 2 3 | 4 5
    expect(step(rows, -1, "ArrowDown")).toBe(0);
    expect(step(rows, 0, "ArrowDown")).toBe(1);
    expect(step(rows, 3, "ArrowDown")).toBe(5); // the last of a shorter row
    expect(step(rows, 5, "ArrowDown")).toBe(5);
    expect(step(rows, 5, "ArrowUp")).toBe(2);
    expect(step(rows, 2, "ArrowUp")).toBe(0);
    expect(step(rows, 5, "ArrowRight")).toBe(5);
    expect(step([], -1, "ArrowDown")).toBe(-1);
  });
});

describe("Apply", () => {
  it("hands over the Start panel only when the theme has one and a bar to open it from", async () => {
    const { showParts, hideParts } = await import("./part-windows"), without = (type: string) => theme((t) => { t.components = t.components.filter((c) => c.type !== type); });
    await showParts(theme());
    // 600 x 520, centred 12 px under the bar, plus 24 px around it for its shadow
    expect(sent("set_start")).toEqual([{ place: { x: 316, y: -12, w: 648, h: 568 } }]);
    await showParts(without("start")); await showParts(without("taskbar")); await hideParts();
    await showParts(theme((t) => { for (const c of t.components) if (c.type === "taskbar") c.props.items = ["apps", "clock"]; })); // no Start button
    expect(sent("set_start").slice(1)).toEqual([{}, {}, {}, {}]);
  });

  it("keeps the panel inside a small screen", async () => {
    const { startFrame } = await import("./part-windows"), t = theme(), s = t.components.find((c) => c.type === "start")!;
    expect(startFrame(t, s as never, { w: 500, h: 400 })).toMatchObject({ width: 476, height: 376, y: 12 });
  });
});
