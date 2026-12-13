import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls = vi.hoisted(() => [] as [string, unknown][]);
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => true, invoke: vi.fn(async (cmd: string, args?: unknown) => { calls.push([cmd, args]); return null; }) }));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

import { templateById } from "./theme-state";
import { showBar, TaskbarWindow } from "./taskbar-window";

afterEach(() => { cleanup(); calls.length = 0; localStorage.clear(); });

describe("the taskbar on the real screen", () => {
  it("draws the applied theme's bar, and its two buttons open Windows' own Start and Quick settings", async () => {
    await showBar(templateById("catppuccin-mocha"));
    render(<TaskbarWindow />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("button", { name: "Quick settings" }));
    expect(calls).toEqual([["show_bar", { top: true, height: 48 }], ["press_shell", { key: "start" }], ["press_shell", { key: "tray" }]]);
  });

  it("a bar with nothing real on it isn't put up, and one that can't show isn't kept for next time", async () => {
    const t = templateById("catppuccin-mocha"), b = t.components.find((c) => c.type === "taskbar");
    if (b?.type === "taskbar") b.props.items = ["apps", "search"];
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
