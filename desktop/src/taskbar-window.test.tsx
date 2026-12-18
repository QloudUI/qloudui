import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

const calls = vi.hoisted(() => [] as [string, unknown][]);
const open = vi.hoisted(() => ({ apps: [] as unknown[], loud: { level: 40, muted: false }, pc: null as unknown }));
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => true, invoke: vi.fn(async (cmd: string, args?: unknown) => {
  if (cmd === "open_apps") return open.apps;
  if (cmd === "volume_now") return open.loud;
  if (cmd === "pc_stats") return open.pc;
  if (cmd === "volume_act") { calls.push([cmd, args]); return (open.loud = (args as { action: string }).action === "mute" ? { ...open.loud, muted: !open.loud.muted } : { level: open.loud.level + ((args as { action: string }).action === "up" ? 2 : -2), muted: false }); }
  if (cmd === "open_app_icon") throw new Error("no icon here");
  calls.push([cmd, args]); return null;
}) }));
const ev = vi.hoisted(() => ({ over: null as null | ((e: { payload: boolean }) => void) }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn(async (n: string, cb: (e: { payload: boolean }) => void) => { if (n === "preview-over") ev.over = cb; return () => {}; }) }));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

import { settleVersion } from "./schema/theme";
import { templateById } from "./theme-state";
import { showBar, TaskbarWindow } from "./taskbar-window";
import { useExtras } from "./taskbar-extras";

afterEach(() => { cleanup(); calls.length = 0; open.apps = []; open.loud = { level: 40, muted: false }; open.pc = null; useExtras.setState({ on: [] }); localStorage.clear(); });

describe("the taskbar on the real screen", () => {
  it("draws the applied theme's bar, and its two buttons open Windows' own Start and Quick settings", async () => {
    await showBar(templateById("catppuccin-mocha"));
    render(<TaskbarWindow />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("button", { name: "Quick settings" }));
    expect(calls).toEqual([["show_bar", { top: true, height: 48 }], ["press_shell", { key: "start" }], ["press_shell", { key: "tray" }]]);
  });

  it("shows the apps that are really open, marks the one in front, and a click brings one forward", async () => {
    open.apps = [{ id: 11, key: "C:\\A\\notes.exe", name: "Notes", front: false }, { id: 22, key: "C:\\B\\music.exe", name: "Music", front: true }];
    await showBar(templateById("catppuccin-mocha"));
    render(<TaskbarWindow />);
    const music = await screen.findByRole("button", { name: "Music" }), pill = document.querySelector<HTMLElement>('[data-item="apps"]')!;
    expect(within(pill).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Start", "Notes", "Music"]); // no made-up squares
    expect(music.getAttribute("aria-current")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Notes" }));
    expect(calls[calls.length - 1]).toEqual(["focus_app", { id: 11 }]);
  });

  it("resting on an open app's icon shows its live preview after a moment, and leaving takes it away unless the pointer went into the preview", async () => {
    open.apps = [{ id: 11, key: "C:\\A\\notes.exe", name: "Notes", front: false }];
    await showBar(templateById("catppuccin-mocha"));
    render(<TaskbarWindow />);
    const notes = await screen.findByRole("button", { name: "Notes" });
    vi.useFakeTimers();
    try {
      calls.length = 0;
      fireEvent.pointerEnter(notes);
      act(() => { vi.advanceTimersByTime(300); });
      expect(calls).toEqual([]); // not yet
      act(() => { vi.advanceTimersByTime(150); });
      expect(calls.map(([c, a]) => [c, (a as { id: number }).id])).toEqual([["show_preview", 11]]);
      fireEvent.pointerLeave(notes);
      act(() => { ev.over?.({ payload: true }); vi.advanceTimersByTime(300); }); // it went into the preview
      expect(calls.map(([c]) => c)).toEqual(["show_preview"]);
      act(() => { ev.over?.({ payload: false }); vi.advanceTimersByTime(200); });
      expect(calls.map(([c]) => c)).toEqual(["show_preview", "hide_preview"]);
      calls.length = 0;
      fireEvent.pointerEnter(notes); // passing over an icon without resting on it shows nothing
      fireEvent.pointerLeave(notes);
      act(() => { vi.advanceTimersByTime(1000); });
      expect(calls.map(([c]) => c)).toEqual(["hide_preview"]);
    } finally { vi.useRealTimers(); }
  });

  it("keeps the theme's icons, and each opens the part of Windows it stands for", async () => {
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props = { ...b.props, items: ["search", "apps", "tray"], trayIcons: ["wifi", "bluetooth", "volume", "brightness", "night-light", "focus", "battery", "notifications", "language", "power"] };
    await showBar(settleVersion(t));
    render(<TaskbarWindow />);
    calls.length = 0;
    for (const name of ["Search", "Wi-Fi", "Bluetooth", "Volume", "Brightness", "Night light", "Focus", "Battery", "Notifications", "Language", "Power", "Quick settings"]) fireEvent.click(screen.getByRole("button", { name }));
    expect(calls.map(([, a]) => (a as { key: string }).key)).toEqual(["search", "wifi", "bluetooth", "volume", "brightness", "night-light", "focus", "battery", "notifications", "language", "power", "tray"]);
  });

  it("pills with app names on say which app is in front, as the theme's drawing does", async () => {
    open.apps = [{ id: 11, key: "C:\\A\\notes.exe", name: "Notes", front: false }, { id: 22, key: "C:\\B\\music.exe", name: "Music", front: true }];
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props.labels = true;
    await showBar(t);
    render(<TaskbarWindow />);
    expect((await screen.findByRole("button", { name: "Music" })).textContent).toBe("Music");
    expect(screen.getByRole("button", { name: "Notes" }).textContent).toBe("");
  });

  it("scrolling over the speaker changes the volume and says how loud it is, and a middle click turns the sound off", async () => {
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props.trayIcons = ["volume"];
    await showBar(t);
    render(<TaskbarWindow />);
    const speaker = screen.getByRole("button", { name: "Volume" });
    await waitFor(() => expect(speaker.title).toMatch(/^Volume 40%/));
    calls.length = 0;
    fireEvent.wheel(speaker, { deltaY: -100 });
    await waitFor(() => expect(speaker.textContent).toBe("42%"));
    fireEvent.mouseDown(speaker, { button: 1 });
    await waitFor(() => expect(speaker.textContent).toBe("Off"));
    expect(calls).toEqual([["volume_act", { action: "up" }], ["volume_act", { action: "mute" }]]);
  });

  it("the extras show this PC's own readings, never the example numbers, and one opens Task Manager", async () => {
    useExtras.setState({ on: ["network", "cpu", "memory"] });
    await showBar(templateById("catppuccin-mocha"));
    const { unmount } = render(<TaskbarWindow />);
    await act(async () => {});
    expect(document.querySelector("[data-extras]")).toBeNull(); // no reading yet: nothing, not "e.g. 12%"
    unmount();
    open.pc = { cpu: 7, memory: 63, down: 1_500_000, up: 20_000 };
    render(<TaskbarWindow />);
    await waitFor(() => expect(document.querySelector('[data-extra="cpu"]')?.textContent).toBe("7%"));
    expect(document.querySelector('[data-extra="memory"]')?.textContent).toBe("63%");
    expect(document.querySelector('[data-extra="network"]')?.textContent).toBe("↓ 1.5 MB/s");
    expect(screen.getByRole("button", { name: /^Network speed/ }).title).toContain("↑ 20 KB/s"); // the upload is in the tooltip
    calls.length = 0;
    fireEvent.click(screen.getByRole("button", { name: "Processor use: 7%. Open Task Manager" }));
    expect(calls).toEqual([["press_shell", { key: "stats" }]]);
  });

  it("the plain bar's icons work too, one button each", async () => {
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props = { ...b.props, look: undefined, trayIcons: ["wifi", "notifications"] };
    await showBar(settleVersion(t));
    render(<TaskbarWindow />);
    calls.length = 0;
    fireEvent.click(screen.getByRole("button", { name: "Wi-Fi" }));
    fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(calls).toEqual([["press_shell", { key: "wifi" }], ["press_shell", { key: "notifications" }]]);
    expect(document.querySelector("[role=button] [role=button]")).toBeNull();
  });

  it("an empty bar isn't put up, and one that can't show isn't kept for next time", async () => {
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props.items = [];
    await showBar(t);
    expect(calls).toEqual([["hide_bar", undefined]]);
    expect(localStorage.getItem("crackedui.taskbar")).toBeNull();
  });

  it("a theme without a taskbar takes the bar away", async () => {
    await showBar(templateById("midnight-city"));
    expect(calls).toEqual([["hide_bar", undefined]]);
    render(<TaskbarWindow />);
    expect(document.querySelector('[data-part="taskbar"]')).toBeNull();
  });
});
