import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { ThemeArt } from "./premium-stage";
import { PremiumThemes } from "./premium-themes";
import { Preview } from "./preview";
import { PREMIUM_TEMPLATES } from "./schema/theme";
import { installItem, fixtureSource } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { useComputer } from "./computer";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); });
afterEach(cleanup);

it("each premium card shows its theme's own widgets, never the ones installed on this computer", async () => {
  const timer = (await fixtureSource.list()).find((e) => e.kind === "widget" && e.name === "Focus Timer")!;
  await act(async () => { await installItem(timer); });
  for (const t of PREMIUM_TEMPLATES) {
    const { container } = render(<ThemeArt t={t} />);
    expect(container.querySelector("[data-catalogue-widgets]")).toBeNull();
    const own = t.components.filter((c) => c.type === "widget").map((c) => c.id).sort();
    expect(own.length, t.metadata.id).toBeGreaterThanOrEqual(2);
    const drawn = [...container.querySelectorAll<HTMLElement>('[data-part="widget"]')].map((e) => e.dataset.id).sort();
    expect(drawn, t.metadata.id).toEqual(own);
    cleanup();
  }
});

it("a premium card shows example apps in its dock; other previews do so on the website only, as the app shows your own", () => {
  for (const t of PREMIUM_TEMPLATES) {
    if (!t.components.some((c) => c.type === "dock")) continue;
    expect(render(<ThemeArt t={t} />).container.querySelectorAll('[data-part="dock"] [data-sample-app]').length, t.metadata.id).toBeGreaterThanOrEqual(3);
    cleanup();
  }
  const plain = () => render(<Preview t={PREMIUM_TEMPLATES[0]} />).container.querySelectorAll('[data-part="dock"] [data-sample-app]').length;
  expect(plain()).toBe(5);
  cleanup();
  vi.stubGlobal("isTauri", true);
  try { expect(plain()).toBe(0); } finally { vi.unstubAllGlobals(); }
});

it("on the Dashboard every premium theme shows its picture, and on a Mac the live drawing", () => {
  const { container } = render(<PremiumThemes />);
  for (const t of PREMIUM_TEMPLATES) expect(container.querySelector<HTMLImageElement>(`[data-premium="${t.metadata.id}"] img`)?.src, t.metadata.id).toContain(`${t.metadata.id}.webp`);
  act(() => useComputer.setState({ os: "mac" }));
  try { expect(container.querySelectorAll("[data-premium] figure").length).toBe(PREMIUM_TEMPLATES.length); } finally { act(() => useComputer.setState({ os: null })); }
});
