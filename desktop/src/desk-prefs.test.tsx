import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";

const pc = vi.hoisted(() => ({ starts: false, refuses: false, calls: [] as [string, unknown][] }));
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => true, invoke: vi.fn(async (cmd: string, args?: { on: boolean }) => {
  pc.calls.push([cmd, args]);
  if (cmd === "starts_with_windows") return pc.starts;
  if (cmd === "start_with_windows") { if (pc.refuses) throw new Error("no"); pc.starts = args!.on; }
  return null;
}) }));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
import { SettingsPage } from "./settings";
import { useAside } from "./desk-prefs";

afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); useAside.setState({ on: true }); Object.assign(pc, { starts: false, refuses: false, calls: [] }); });
const page = () => render(<MemoryRouter><SettingsPage /></MemoryRouter>);
const sw = (name: string) => screen.getByRole("switch", { name }) as HTMLInputElement;

describe("On your desktop, in Settings", () => {
  it("starting with Windows shows what Windows has, and moves only once Windows took it", async () => {
    pc.starts = true;
    page();
    await waitFor(() => expect(sw("Start with Windows").checked).toBe(true));
    pc.refuses = true;
    fireEvent.click(sw("Start with Windows"));
    expect((await screen.findByRole("alert")).textContent).toContain("Windows didn't save that");
    expect(sw("Start with Windows").checked).toBe(true);
    pc.refuses = false;
    fireEvent.click(sw("Start with Windows"));
    await waitFor(() => expect(sw("Start with Windows").checked).toBe(false));
    expect(pc.starts).toBe(false);
  });

  it("on a Mac, offers opening at login and leaves out what works on Windows only", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    page();
    expect(screen.queryByRole("switch", { name: /Start with Windows|full screen|overlaps/ })).toBeNull();
    pc.refuses = true;
    fireEvent.click(sw("Open at login"));
    expect((await screen.findByRole("alert")).textContent).toContain("Your Mac didn't save that");
    expect(sw("Open at login").checked).toBe(false);
    pc.refuses = false;
    fireEvent.click(sw("Open at login"));
    await waitFor(() => expect(sw("Open at login").checked).toBe(true));
    expect(pc.starts).toBe(true);
  });

  it("stepping aside is on until you turn it off, is kept, and the app hears it at once", () => {
    page();
    expect(sw("Step aside for full screen").checked).toBe(true);
    fireEvent.click(sw("Step aside for full screen"));
    expect(pc.calls).toContainEqual(["set_aside", { on: false }]);
    expect(localStorage.getItem("crackedui.desk.aside")).toBe("off");
  });
});
