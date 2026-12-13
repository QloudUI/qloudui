import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { extraText, savedExtras, useExtras } from "./taskbar-extras";
import { Preview } from "./preview";
import { templateById } from "./theme-state";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

describe("taskbar extras", () => {
  beforeEach(() => { localStorage.clear(); useExtras.setState({ on: [] }); });

  it("are kept on this computer in a fixed order, and anything unknown in storage is dropped", () => {
    useExtras.getState().set("date", true); useExtras.getState().set("network", true);
    expect(useExtras.getState().on).toEqual(["network", "date"]);
    expect(savedExtras()).toEqual(["network", "date"]);
    localStorage.setItem("taskbar-extras", JSON.stringify(["cpu", "<script>", 5]));
    expect(savedExtras()).toEqual(["cpu"]);
    localStorage.setItem("taskbar-extras", "{not json");
    expect(savedExtras()).toEqual([]);
  });

  it("say only what's known: the battery is left out where the browser can't read it", () => {
    const now = new Date(2026, 11, 12, 9, 5);
    expect(extraText("battery", now, null)).toBeNull();
    expect(extraText("battery", now, { level: 64, charging: true })).toBe("64% ⚡");
    expect(extraText("date", now, null)).toBe(now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" }));
  });

  it("show on any theme's taskbar, bar or pills, and go away when switched off", () => {
    const bar = templateById("catppuccin-mocha"); // the template with a taskbar
    const pills = structuredClone(bar); pills.components.find((c) => c.type === "taskbar")!.props = { ...(pills.components.find((c) => c.type === "taskbar")!.props as object), look: "pills" } as never;
    for (const t of [bar, pills]) {
      const { container, unmount } = render(<Preview t={t} />);
      expect(container.querySelector("[data-extras]")).toBeNull();
      act(() => useExtras.getState().set("network", true));
      expect(container.querySelector('[data-extra="network"]')?.textContent).toMatch(/^e\.g\. .*MB\/s/); // example numbers say so on the taskbar itself
      act(() => useExtras.getState().set("network", false));
      expect(container.querySelector("[data-extras]")).toBeNull();
      unmount();
    }
  });
});

describe("the Taskbar page's extras", async () => {
  const { MemoryRouter } = await import("react-router");
  const { TaskbarPage } = await import("./shell-parts");
  it("each extra has its own switch, and the ones with example numbers say so", () => {
    render(<MemoryRouter><TaskbarPage /></MemoryRouter>);
    fireEvent.click(screen.getByRole("switch", { name: "Processor use (example numbers)" }));
    expect(useExtras.getState().on).toEqual(["cpu"]);
    expect(screen.getByText("Processor use (example numbers)")).toBeTruthy();
    expect(screen.getByText("Battery level")).toBeTruthy();
  });
});
