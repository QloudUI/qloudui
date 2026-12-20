import { afterEach, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { templateById } from "./theme-state";
import { checkTheme, type WidgetComponent } from "./schema/theme";
import { MAX_SCALE, MIN_SCALE, scaled, WidgetView, widgetScale, widgetSize } from "./widgets-draw";

afterEach(cleanup);

const note = (k: number): WidgetComponent => ({
  id: "widget-note", display: "main", layer: "desktop", type: "widget",
  frame: { anchor: "top-left", x: 32, y: 32, ...scaled("note", "detailed", k) },
  style: { background: "#1b1b1b", text: "#ffffff", accent: "#5cd2ff", radius: 12, font: "system" },
  props: { kind: "note", look: "detailed", text: "hi" },
});

it("reads a widget's size back from its frame, so a theme needs no new field", () => {
  expect(widgetScale(note(1))).toBe(1);
  expect(widgetScale(note(1.6))).toBeCloseTo(1.6, 2);
  expect(scaled("note", "detailed", 2)).toEqual({ width: widgetSize("note", "detailed").width * 2, height: widgetSize("note", "detailed").height * 2 });
});

it("draws a scaled widget at its look's size, scaled up, and an unscaled one untouched", () => {
  const t = templateById("midnight-city");
  const big = render(<WidgetView t={t} w={note(1.5)} now={new Date()} />).container.querySelector<HTMLElement>('[data-part="widget"] > div')!;
  expect(big.style.transform).toBe("scale(1.5)");
  cleanup();
  const plain = render(<WidgetView t={t} w={note(1)} now={new Date()} />).container.querySelector<HTMLElement>('[data-part="widget"] > div')!;
  expect(plain.style.transform).toBe("");
});

it("keeps a theme valid at the smallest and biggest size", () => {
  for (const k of [MIN_SCALE, MAX_SCALE]) {
    const t = templateById("midnight-city");
    t.components = [...t.components.filter((c) => c.type !== "widget"), { ...note(k), display: t.displays[0].id }]; (t as { schemaVersion: number }).schemaVersion = 3; // widgets are format 3, as the app sets when one is added
    const r = checkTheme(t); expect(r.ok ? "" : JSON.stringify(r).slice(0, 400)).toBe("");
  }
});

it("the battery ring empties with the charge and turns red when low, as Apple's Batteries does", async () => {
  const t = templateById("midnight-city"), nav = navigator as { getBattery?: unknown };
  const ring = async (level: number, charging = false) => {
    nav.getBattery = async () => Object.assign(new EventTarget(), { level: level / 100, charging });
    const w: WidgetComponent = { ...note(1), id: "b", style: { ...note(1).style, accent: "#34c759" }, props: { kind: "battery", look: "detailed" } };
    const r = render(<WidgetView t={t} w={w} now={new Date()} />), meter = await r.findByRole("meter"), arc = r.container.querySelector("circle[stroke-dasharray]")!, bolt = r.container.querySelector<HTMLElement>("[data-bolt]");
    const [on, all] = arc.getAttribute("stroke-dasharray")!.split(" ").map(Number);
    cleanup();
    return [meter.getAttribute("aria-valuenow"), arc.getAttribute("stroke"), Math.round((on / all) * 100), bolt?.style.left ?? null];
  };
  try {
    expect(await ring(72)).toEqual(["72", "#34c759", 72, null]);
    expect(await ring(15)).toEqual(["15", "#ff3b30", 15, null]);
    expect(await ring(15, true)).toEqual(["15", "#34c759", 15, "50%"]); // charging: green again, the bolt at twelve o'clock
  } finally { delete nav.getBattery; }
});

it("a widget saved at an older size draws in its look's own proportions", () => {
  const old: WidgetComponent = { ...note(1), frame: { anchor: "top-left", x: 0, y: 0, width: 230, height: 86 }, props: { kind: "note", look: "small", text: "hi" } };
  const box = render(<WidgetView t={templateById("midnight-city")} w={old} now={new Date()} />).container.querySelector<HTMLElement>('[data-part="widget"]')!;
  expect(box.style.height).toContain("* 230)"); // square, as wide as it was saved, not 86 high
});
