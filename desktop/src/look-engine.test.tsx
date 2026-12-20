import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { DockLook, hour12Of, plateStyle, SAMPLE, useDockReadings } from "./dock-look";
import { ItemFile, type Block, type PartItem } from "./schema/catalogue";
import { Catalogue } from "./shelf";
import { fixtureSource } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { templateById } from "./theme-state";
import { renderHook } from "@testing-library/react";
// @ts-ignore no @types/node in this project; vitest runs in Node, so fs is there
import { readFileSync } from "node:fs";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); });
afterEach(cleanup);
const C = { accent: "#5cd2ff", text: "#ffffff", surface: "#1c2230" };
const part = (blocks: Block[], box: object = {}): PartItem => ItemFile.parse({ format: 1, kind: "taskbar", name: "T", look: { box: { w: 400, h: 80, radius: "lg", ...box }, blocks } }) as PartItem;
const layer = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-dock-look]")!;

describe("blocks have their own corners", () => {
  it("a bar is a pill unless it says none, sm or md", () => {
    const { container } = render(<DockLook item={part([{ block: "bar", at: [0, 0, 40, 80] }, { block: "bar", at: [50, 0, 40, 80], radius: "none" }, { block: "bar", at: [100, 0, 40, 80], radius: "md" }])} colours={C} readings={{}} />);
    const r = [...layer(container).children].map((d) => (d.firstElementChild as HTMLElement).style.borderRadius);
    expect(r).toEqual(["999px", "0px", "8px"]);
  });
  it("refuses a corner that isn't on the list", () => {
    expect(ItemFile.safeParse({ format: 1, kind: "taskbar", name: "T", look: { box: { w: 400, h: 80, radius: "lg" }, blocks: [{ block: "bar", at: [0, 0, 4, 4], radius: "huge" }] } }).success).toBe(false);
  });
});

describe("text fits its box", () => {
  it("is sized by the smaller of the height and the width the words need, so a long time is never cut off", () => {
    const wide = (t: string) => render(<DockLook item={part([{ block: "text", text: t, at: [0, 0, 100, 40], size: "lg" }], { w: 400, h: 80 })} colours={C} readings={{}} />);
    const size = (c: HTMLElement) => (layer(c).querySelector("span") as HTMLElement).style.fontSize;
    const a = size(wide("06:58 PM").container), b = size(wide("12").container);
    expect(a).toMatch(/^min\(.*cqh, .*cqw\)$/);
    const cqw = (s: string) => Number(s.match(/, ([\d.]+)cqw/)![1]);
    expect(cqw(a)).toBeLessThan(cqw(b)); // more letters, a smaller cap
    expect((layer(wide("x").container).querySelector("span") as HTMLElement).style.overflow).toBe("hidden");
  });
  it("follows the theme's 12 or 24 hour setting, and falls back to the PC's", () => {
    const hook = (h?: boolean) => renderHook(() => useDockReadings(part([{ block: "text", reading: "time", at: [0, 0, 100, 40] }]), new Date(2026, 11, 14, 18, 58), h)).result.current.time as string;
    expect(hook(true)).toMatch(/06:58\s?PM/i); expect(hook(false)).toMatch(/18:58/); expect(hook(undefined)).toMatch(/\d\d.\d\d/);
    expect(hour12Of(templateById("midnight-city"))).toBeTypeOf(hour12Of(templateById("midnight-city")) === undefined ? "undefined" : "boolean");
    expect(hour12Of({ components: [{ type: "clock", props: { hour12: true } }] })).toBe(true); expect(hour12Of({ components: [] })).toBeUndefined();
  });
});

describe("new shapes, borders and materials", () => {
  it("draws shapes, gradients and the new pictures", () => {
    const { container } = render(<DockLook item={part([{ block: "shape", shape: "diamond", at: [0, 0, 20, 20] }, { block: "shape", shape: "ring", at: [30, 0, 20, 20] }, { block: "gradient", at: [60, 0, 100, 40], to: "#ff0000", angle: 90 }, ...(["stripes", "grid", "rings", "waves", "checks"] as const).map((art, i) => ({ block: "picture" as const, art, at: [0, 40 + i, 10, 1] as [number, number, number, number] }))])} colours={C} readings={{}} />);
    expect(layer(container).querySelectorAll("svg").length).toBe(2);
    expect((layer(container).children[2].firstElementChild as HTMLElement).style.background).toContain("linear-gradient");
    for (const el of [...layer(container).children].slice(3)) expect((el.firstElementChild as HTMLElement).style.background).toMatch(/gradient/);
  });
  it("shapes the surface: an arch, a leaf, a tab, a border and a shadow", () => {
    const r = (shape: string) => plateStyle(part([], { shape }), C)!.borderRadius;
    expect([r("round"), r("arch"), r("leaf"), r("tab"), r("drop")]).toEqual([22, "22px 22px 6px 6px", "22px 4px 22px 4px", "4px 4px 22px 22px", "22px 22px 22px 4px"]);
    const s = plateStyle(part([], { border: { w: 2, color: "accent" }, shadow: "hard", plate: "none" }), C)!;
    expect(s.border).toBe("2px solid #5cd2ff"); // a border survives a see-through plate
    expect(s.boxShadow).toMatch(/^4px 4px 0/);
    expect(plateStyle(part([], { shadow: "none" }), C)!.boxShadow).toBeUndefined();
  });
  it("new motions are only opacity and transform", () => {
    const css = readFileSync("src/App.css", "utf8");
    for (const m of ["sweep", "bob", "spin"]) { const k = css.match(new RegExp(`@keyframes look-${m} \\{([^]*?\\})\\s*\\}?`))![1]; expect(k).toMatch(/transform/); expect(k).not.toMatch(/\b(left|top|width|height|margin)\b/); }
    expect(css).toMatch(/\.look-sweep \{ animation: look-sweep/);
  });
});

describe("a card's picture", () => {
  it("draws sample numbers, never this PC's, and starts no timer", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    render(<Catalogue />);
    fireTab: { const t = await screen.findByRole("tab", { name: /^Widgets/ }); t.click(); }
    await waitFor(() => expect(document.querySelectorAll("[data-thumb] [data-dock-look]").length).toBeGreaterThan(5));
    expect(document.body.textContent).not.toMatch(/not available/);
    expect(SAMPLE.cpu).toBe(34);
    const names = [...document.querySelectorAll("[data-thumb]")].map((e) => e.getAttribute("data-thumb"));
    expect(names).toContain("widget-tape-graph");
    expect(names).not.toContain("widget-pulse"); // cut from the shelf: still drawn for anyone who has it, but not offered
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });
  it("a theme's picture is one small desktop with at most one panel, apart from the dock and the bar", async () => {
    render(<Catalogue />);
    await waitFor(() => expect(document.querySelectorAll("[data-thumb] [data-dock-look]").length).toBeGreaterThan(5));
    for (const card of document.querySelectorAll("[data-thumb]")) {
      const looks = [...card.querySelectorAll("[data-dock-look]")];
      const boxes = looks.map((l) => l.parentElement as HTMLElement), top = (e: HTMLElement) => parseFloat(e.style.top || "NaN"), bottom = (e: HTMLElement) => parseFloat(e.style.bottom || "NaN"), h = (e: HTMLElement) => parseFloat(e.style.height || "NaN");
      const panels = boxes.filter((e) => !Number.isNaN(top(e)) && e.style.width && e.style.left && !e.style.translate);
      expect(panels.length, card.getAttribute("data-thumb") ?? "").toBeLessThanOrEqual(1);
      const dock = boxes.find((e) => bottom(e) === 17), bar = boxes.find((e) => bottom(e) === 3.5);
      if (dock && panels[0]) expect(top(panels[0]) + h(panels[0]), "the panel stops above the dock").toBeLessThan(100 - bottom(dock) - h(dock));
      if (dock && bar) expect(bottom(dock)).toBeGreaterThan(bottom(bar) + h(bar) - 0.01);
    }
    expect((await fixtureSource.list()).filter((e) => e.kind === "theme").length).toBeGreaterThanOrEqual(10);
  });
});
