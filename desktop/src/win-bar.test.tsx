// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import grants from "../src-tauri/capabilities/default.json";

const win = vi.hoisted(() => ({ minimize: vi.fn(() => Promise.resolve()), toggleMaximize: vi.fn(() => Promise.resolve()), close: vi.fn(() => Promise.resolve()), isMaximized: vi.fn(() => Promise.resolve(false)) }));
vi.mock("@tauri-apps/api/window", () => ({ getCurrentWindow: () => win }));
const ask = vi.hoisted(() => vi.fn((_: string) => Promise.resolve()));
vi.mock("@tauri-apps/api/core", () => ({ invoke: ask, isTauri: () => true }));
import { WinBar } from "./win-bar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let box: HTMLElement, root: ReturnType<typeof createRoot>;
beforeEach(async () => { box = document.body.appendChild(document.createElement("div")); root = createRoot(box); await act(async () => root.render(<WinBar />)); });
afterEach(() => { act(() => root.unmount()); box.remove(); vi.clearAllMocks(); });
const bar = () => document.querySelector(".win-bar")!;
const button = (name: string) => bar().querySelector<HTMLButtonElement>(`[aria-label="${name}"]`)!;

it("minimizes, fills the screen and closes", async () => {
  await act(async () => { button("Minimize").click(); button("Maximize").click(); button("Close").click(); });
  for (const f of [win.minimize, win.toggleMaximize, win.close]) expect(f).toHaveBeenCalledOnce();
});

it("offers Restore once the window fills the screen", async () => {
  win.isMaximized.mockResolvedValue(true);
  await act(async () => { dispatchEvent(new Event("resize")); });
  expect(button("Restore")).toBeTruthy();
});

it("still closes and moves the window while a modal dialog has switched the page off", () => {
  const rect = (el: Element, left: number, top: number, w: number, h: number) => { el.getBoundingClientRect = () => new DOMRect(left, top, w, h); };
  const dialog = box.appendChild(document.createElement("dialog")), shut = vi.fn();
  dialog.addEventListener("click", shut);
  rect(dialog, 100, 200, 300, 300);
  Object.defineProperty(bar(), "offsetHeight", { value: 36 });
  bar().querySelectorAll("button").forEach((b, i) => rect(b, 900 + i * 44, 0, 44, 36));
  const press = (type: string, clientX: number, clientY: number) => dialog.dispatchEvent(new MouseEvent(type, { clientX, clientY, bubbles: true }));
  press("mousedown", 1000, 10); press("click", 1000, 10);
  expect(win.close).toHaveBeenCalledOnce();
  press("mousedown", 400, 10);
  expect(ask.mock.calls).toEqual([["main_drag"]]);
  expect(shut).not.toHaveBeenCalled();
  press("click", 400, 120); // beside the dialog, below the bar: the dialog's own business
  expect(shut).toHaveBeenCalledOnce();
});

it("stays outside the page, which the app's own dialogs switch off", () => { expect(box.contains(bar())).toBe(false); });

it("moves the window, fills the screen on a double-click and has Windows' own menu, but not from its buttons", () => {
  const press = (el: Element, type: string, more: MouseEventInit = {}) => act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, detail: 1, ...more })); });
  press(button("Close"), "mousedown"); press(button("Close"), "contextmenu"); press(bar(), "mousedown", { button: 2 });
  expect(ask).not.toHaveBeenCalled();
  press(bar(), "mousedown"); press(bar(), "mousedown", { detail: 2 }); press(bar(), "contextmenu");
  expect(ask.mock.calls).toEqual([["main_drag"], ["main_menu"]]);
  expect(win.toggleMaximize).toHaveBeenCalledOnce();
  expect(bar().hasAttribute("data-tauri-drag-region"), "Tauri's own way sticks after a quick click").toBe(false);
});

it("is allowed to do all of it", () => {
  expect(grants.permissions).toEqual(expect.arrayContaining([...["minimize", "toggle-maximize", "close"].map((p) => `core:window:allow-${p}`), "allow-main-drag", "allow-main-menu"]));
});
