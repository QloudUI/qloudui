// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import grants from "../src-tauri/capabilities/default.json";

const win = vi.hoisted(() => ({ minimize: vi.fn(() => Promise.resolve()), toggleMaximize: vi.fn(() => Promise.resolve()), close: vi.fn(() => Promise.resolve()), startDragging: vi.fn(() => Promise.resolve()), isMaximized: vi.fn(() => Promise.resolve(false)) }));
vi.mock("@tauri-apps/api/window", () => ({ getCurrentWindow: () => win }));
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
  expect(win.startDragging).toHaveBeenCalledOnce();
  expect(shut).not.toHaveBeenCalled();
  press("click", 400, 120); // beside the dialog, below the bar: the dialog's own business
  expect(shut).toHaveBeenCalledOnce();
});

it("stays outside the page, which the app's own dialogs switch off", () => { expect(box.contains(bar())).toBe(false); });

it("is allowed to do all of it, and to be dragged", () => {
  expect(bar().hasAttribute("data-tauri-drag-region")).toBe(true);
  expect(grants.permissions).toEqual(expect.arrayContaining(["minimize", "toggle-maximize", "close", "start-dragging"].map((p) => `core:window:allow-${p}`)));
});
