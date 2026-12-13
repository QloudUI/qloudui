import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

const calls = vi.hoisted(() => [] as [string, unknown][]);
const open = vi.hoisted(() => ({ apps: [] as unknown[] }));
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => true, invoke: vi.fn(async (cmd: string, args?: unknown) => {
  if (cmd === "open_apps") return open.apps;
  if (cmd === "open_app_icon") throw new Error("no icon here");
  calls.push([cmd, args]); return null;
}) }));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

import { settleVersion } from "./schema/theme";
import { templateById } from "./theme-state";
import { showBar, TaskbarWindow } from "./taskbar-window";

afterEach(() => { cleanup(); calls.length = 0; open.apps = []; localStorage.clear(); });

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

  it("keeps the theme's icons, and each opens the part of Windows it stands for", async () => {
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props = { ...b.props, items: ["search", "apps", "tray"], trayIcons: ["wifi", "notifications", "language", "power"] };
    await showBar(settleVersion(t));
    render(<TaskbarWindow />);
    calls.length = 0;
    for (const name of ["Search", "Wi-Fi", "Notifications", "Language", "Power, in Start"]) fireEvent.click(screen.getByRole("button", { name }));
    expect(calls.map(([, a]) => (a as { key: string }).key)).toEqual(["search", "tray", "notifications", "language", "start"]);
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

  it("the plain bar's icons work too, one button each", async () => {
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props = { ...b.props, look: undefined, trayIcons: ["wifi", "notifications"] };
    await showBar(settleVersion(t));
    render(<TaskbarWindow />);
    calls.length = 0;
    fireEvent.click(screen.getByRole("button", { name: "Wi-Fi" }));
    fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(calls).toEqual([["press_shell", { key: "tray" }], ["press_shell", { key: "notifications" }]]);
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
