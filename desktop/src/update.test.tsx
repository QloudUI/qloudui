import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

let app = true, found: string | null = "0.2.0", fails = "", on: { onmessage: (n: number) => void } | undefined;
const calls: string[] = [];
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => app,
  Channel: class { onmessage = (_: number) => {}; },
  invoke: async (cmd: string, a?: { on: typeof on }) => {
    calls.push(cmd);
    if (cmd === "find_update") return found;
    on = a!.on;
    if (fails) throw fails;
    return new Promise(() => {}); // a real update ends the app
  },
}));
const restored = vi.fn(async () => {});
vi.mock("./taskbar-window", () => ({ restoreBar: restored }));
const { UpdateCard } = await import("./update");
const settle = () => act(() => new Promise((r) => setTimeout(r, 0)));
afterEach(() => { cleanup(); calls.length = 0; app = true; found = "0.2.0"; fails = ""; restored.mockClear(); });
const card = () => screen.queryByRole("status");

it("shows nothing on the website, nor when this is the newest version", async () => {
  app = false; render(<UpdateCard />); await settle();
  expect(calls).toEqual([]); cleanup();
  app = true; found = null; render(<UpdateCard />); await settle();
  expect(calls).toEqual(["find_update"]); expect(card()).toBeNull();
});

it("installs only on a click, and says how far it is", async () => {
  render(<UpdateCard />); await settle();
  expect(card()!.textContent).toContain("QloudUI 0.2.0 is ready.");
  expect(calls).toEqual(["find_update"]);
  fireEvent.click(screen.getByRole("button", { name: "Restart to update" })); await settle();
  act(() => on!.onmessage(40));
  expect(card()!.textContent).toContain("Downloading QloudUI 0.2.0. 40%");
  expect(screen.getByRole("button", { name: "Restart to update" })).toHaveProperty("ariaDisabled", "true");
  fireEvent.click(screen.getByRole("button", { name: "Restart to update" }));
  expect(calls.filter((c) => c === "install_update")).toHaveLength(1);
  act(() => on!.onmessage(100));
  expect(card()!.textContent).toContain("Installing.");
});

it("can wait, and says so when it fails", async () => {
  fails = "no network"; render(<UpdateCard />); await settle();
  fireEvent.click(screen.getByRole("button", { name: "Restart to update" })); await settle();
  expect(card()!.textContent).toContain("The update didn't download.");
  expect(restored).not.toHaveBeenCalled();
  fails = "install: blocked"; fireEvent.click(screen.getByRole("button", { name: "Try again" })); await settle();
  expect(card()!.textContent).toContain("Windows didn't let the update install.");
  expect(restored).toHaveBeenCalledOnce(); // the theme's bar had already gone
  fireEvent.click(screen.getByRole("button", { name: "Later" })); await settle();
  expect(card()).toBeNull();
});
