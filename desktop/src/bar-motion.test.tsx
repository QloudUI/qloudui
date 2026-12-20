import { afterEach, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { templateById } from "./theme-state";
import { Taskbar } from "./shell-draw";
import { barMotion } from "./motion";
import type { TaskbarComponent, Theme } from "./schema/theme";

afterEach(cleanup);
const bar = (over: Partial<TaskbarComponent["props"]> = {}): TaskbarComponent => ({
  id: "taskbar", type: "taskbar", display: "main", layer: "above-windows", frame: { anchor: "bottom-center", x: 0, y: 0, width: "auto", height: 40 },
  style: { background: "#101010", accent: "#5cd2ff", text: "#ffffff", radius: 0 }, props: { position: "bottom", height: 40, labels: false, centered: false, autoHide: false, ...over },
});
const draw = (t: Theme, b: TaskbarComponent) => render(<Taskbar t={t} b={b} now={new Date()} />).container.querySelector<HTMLElement>('[data-part="taskbar"]')!;

it("a theme with motion gives its bar the same style and speed, from the edge the bar sits on", () => {
  const t = { ...structuredClone(templateById("midnight-city")), motion: { panels: "spring", speed: "quick" } } as Theme;
  const el = draw(t, bar({ position: "top" }));
  expect(el.dataset.motion).toBe("spring");
  expect(el.dataset.from).toBe("top");
  expect(el.style.getPropertyValue("--m-ms")).toBe("220ms");
  expect(el.hasAttribute("data-arriving")).toBe(true); // its buttons arrive with it, only at first
  cleanup();
  const pills = draw(t, bar({ look: "pills" }));
  expect(pills.dataset.motion).toBe("spring");
  expect(pills.dataset.from).toBe("bottom");
});

it("a theme without motion leaves the bar exactly as it was, and still only fades", () => {
  const plain = draw(structuredClone(templateById("midnight-city")) as Theme, bar());
  expect(plain.dataset.motion).toBeUndefined();
  expect(plain.style.getPropertyValue("--m-ms")).toBe("");
  expect(barMotion({ motion: { panels: "still", speed: "calm" } } as Theme, "bottom")).toEqual({ attrs: { "data-motion": "still", "data-from": "bottom" }, vars: { "--m-ms": "520ms", "--m-ease": "ease" } });
});

it("the stylesheet moves the bar only when motion is allowed, and never with transform", () => {
  const css = readFileSync("src/App.css", "utf8"), at = css.indexOf("the bar's own motion"), block = css.slice(at, css.indexOf("\n}\n", at));
  expect(block).toContain("@media (prefers-reduced-motion: no-preference)");
  expect(block).toContain("@keyframes bar-in");
  expect(block).not.toMatch(/transform\s*:/);
});

it("the buttons' entrance is tied to the bar arriving, so a tile added later never waits", () => {
  const css = readFileSync("src/App.css", "utf8");
  const rule = css.split("\n").find((l) => l.includes("animation: bar-item-in"))!, before = css.slice(0, css.indexOf(rule)).split("\n").pop()! + css.slice(css.indexOf(rule) - 400, css.indexOf(rule));
  expect(before).toContain("[data-arriving]");
});
