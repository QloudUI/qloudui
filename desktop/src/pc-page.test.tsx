import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
let app = true, refuse = "";
const calls: [string, unknown][] = [], pc: Record<string, number> = {}, was: Record<string, number> = {};
vi.mock("@tauri-apps/api/core", async (real) => ({
  ...(await real<object>()),
  isTauri: () => app,
  invoke: async (cmd: string, a?: { id: string; value: number }) => {
    if (cmd !== "pc_look") calls.push([cmd, a]);
    if (cmd === "pc_look") return Object.entries(pc).map(([id, value]) => ({ id, value, changed: was[id] !== undefined && was[id] !== value }));
    if (cmd === "pc_set") { if (a!.id === refuse) throw "Windows didn't take the change"; if (!a!.id.endsWith("-light")) was[a!.id] ??= pc[a!.id]; pc[a!.id] = a!.value; }
    if (cmd === "pc_undo") { Object.assign(pc, was); for (const k of Object.keys(was)) delete was[k]; }
  },
}));
const { PcPage } = await import("./pc-page");
const open = async () => { const r = render(<MemoryRouter><PcPage /></MemoryRouter>); await act(() => new Promise((f) => setTimeout(f, 0))); return r; };
const flip = (name: string) => fireEvent.click(screen.getByRole("switch", { name }));
const back = () => screen.getByRole("button", { name: "Put the switches back" });

beforeEach(() => { app = true; refuse = ""; calls.length = 0; for (const k of Object.keys(was)) delete was[k]; Object.assign(pc, { "windows-light": 0, "apps-light": 0, glass: 1, "bar-colour": 0, "title-colour": 0, centre: 1, "task-view": 1, seconds: 0, names: 0, motion: 1 }); });
afterEach(cleanup);

it("asks Windows for each switch in the order pressed, puts them back, and says so", async () => {
  await open();
  expect(back().getAttribute("aria-disabled")).toBe("true");
  flip("Seconds in the clock"); flip("Lighter PC");
  await waitFor(() => expect(back().getAttribute("aria-disabled")).toBe("false"));
  expect(calls).toEqual([["pc_set", { id: "seconds", value: 1 }], ["pc_set", { id: "glass", value: 0 }], ["pc_set", { id: "motion", value: 0 }]]);
  back().focus(); fireEvent.click(back());
  await screen.findByText("The switches are back as they were. Light or dark stays as you picked it.");
  expect([pc.seconds, pc.glass, pc.motion]).toEqual([0, 1, 1]);
  expect(document.activeElement).toBe(back()); // the keyboard keeps its place
});
it("light or dark isn't part of putting back, says so, and offers every pair Windows can have", async () => {
  Object.assign(pc, { "windows-light": 1, "apps-light": 0 });
  await open();
  const pick = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });
  expect(pick("Dark apps").checked).toBe(true);
  expect(screen.getByText(/Put the switches back leaves this alone/)).toBeTruthy();
  fireEvent.click(pick("Dark"));
  await waitFor(() => expect([pc["windows-light"], pc["apps-light"], pick("Dark").checked]).toEqual([0, 0, true]));
  expect(back().getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(pick("Dark apps"));
  await waitFor(() => expect([pc["windows-light"], pc["apps-light"]]).toEqual([1, 0]));
});
it("a switch Windows refuses goes back, and a quick second one that works doesn't hide that", async () => {
  await open(); refuse = "glass";
  flip("See-through taskbar and menus"); flip("Seconds in the clock");
  await screen.findByText("Windows didn't take the change.");
  expect(screen.getByRole("switch", { name: "See-through taskbar and menus" }).getAttribute("aria-checked") ?? String(screen.getByRole<HTMLInputElement>("switch", { name: "See-through taskbar and menus" }).checked)).toBe("true");
  expect(pc.seconds).toBe(1);
});
it("on the website only the drawing changes", async () => {
  app = false; const { container } = await open();
  flip("Animations");
  expect(container.querySelector(".pc-draw")!.hasAttribute("data-still")).toBe(true);
  fireEvent.click(back());
  expect(container.querySelector(".pc-draw")!.hasAttribute("data-still")).toBe(false);
  expect(calls).toEqual([]);
  expect(screen.getByRole("link", { name: "Get the app" })).toBeTruthy();
});
