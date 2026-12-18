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

it("the detailed battery lights one cell per tenth of charge, and always one while there is any", async () => {
  const t = templateById("midnight-city"), nav = navigator as { getBattery?: unknown };
  const lit = async (level: number) => {
    nav.getBattery = async () => Object.assign(new EventTarget(), { level: level / 100, charging: false });
    const w: WidgetComponent = { ...note(1), id: "b", style: { ...note(1).style, accent: "#123456" }, props: { kind: "battery", look: "detailed" } };
    const meter = await render(<WidgetView t={t} w={w} now={new Date()} />).findByRole("meter");
    const on = [...meter.children].filter((c) => (c as HTMLElement).style.background === "rgb(18, 52, 86)").length;
    cleanup();
    return [meter.getAttribute("aria-valuenow"), meter.getAttribute("aria-valuemax"), on];
  };
  try {
    expect(await lit(0)).toEqual(["0", "100", 0]);
    expect(await lit(3)).toEqual(["3", "100", 1]);
    expect(await lit(43)).toEqual(["43", "100", 4]);
    expect(await lit(100)).toEqual(["100", "100", 10]);
  } finally { delete nav.getBattery; }
});
