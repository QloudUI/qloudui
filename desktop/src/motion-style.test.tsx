import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { templateById } from "./theme-state";
import { EASE_OUT, partMotion } from "./motion";
import { settleMs } from "./dock-magnify";
import { IslandView } from "./island-draw";
import { Notifications } from "./notifications-draw";
import { partOf, ShellLayer } from "./shell-draw";
import { settleVersion, type Theme } from "./schema/theme";

const calm = (reduce = false) => vi.stubGlobal("matchMedia", (q: string) => ({ matches: reduce && q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {} }));
beforeEach(() => calm());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const base = () => templateById("midnight-city");
const withMotion = (m: NonNullable<Theme["motion"]>) => ({ ...base(), motion: m });

describe("the theme's motion style reaches every drawn part", () => {
  it("a theme without motion keeps each part's own timing", () => {
    expect(settleMs(base())).toBe(180);
    expect(partMotion(base(), { ms: 420, ease: EASE_OUT })).toEqual({ move: true, ms: 420, ease: EASE_OUT });
  });

  it("the dock settles, and the island grows, with the theme's timing", () => {
    const t = withMotion({ panels: "glide", speed: "quick" });
    expect(settleMs(t)).toBe(220);
    expect(settleMs(withMotion({ panels: "still", speed: "calm" }))).toBe(0);
    // the island: the pill's scale animation uses the theme's duration
    const calls: unknown[] = [];
    const proto = HTMLElement.prototype as unknown as { animate?: unknown };
    const old = proto.animate; proto.animate = (_k: unknown, o: unknown) => { calls.push(o); return {}; };
    try {
      const isle = partOf(withIsland(t), "island")!;
      const { rerender } = render(<IslandView t={withIsland(t)} p={isle} />);
      rerender(<IslandView t={withIsland(t)} p={{ ...isle, props: { ...isle.props, shows: ["media", "volume"] } }} />); // a wider pill: it grows
      expect(calls.some((o) => (o as { duration: number }).duration === 220)).toBe(true);
      expect(calls.some((o) => (o as { duration: number }).duration === 420)).toBe(false);
    } finally { proto.animate = old; }
  });

  it("a panel appears in the theme's style, and not at all without one", () => {
    const calls: unknown[] = [];
    const proto = HTMLElement.prototype as unknown as { animate?: unknown };
    const old = proto.animate; proto.animate = (_k: unknown, o: unknown) => { calls.push(o); return {}; };
    try {
      const mk = (t: Theme) => <Notifications t={t} n={{ id: "n", type: "notifications", display: t.displays[0].id, layer: "above-windows", frame: { anchor: "bottom-right", x: -12, y: -60, width: 360, height: "auto" }, style: { background: "#111111", accent: "#5cd2ff", text: "#ffffff", radius: 12 }, props: { showCalendar: false } } as never} now={new Date(0)} />;
      render(mk(base())); expect(calls).toHaveLength(0);
      cleanup(); render(mk(withMotion({ panels: "spring", speed: "calm" }))); expect(calls).toHaveLength(2); expect((calls[0] as { duration: number }).duration).toBe(520); // the slide out of its edge, and a short fade over its first third
      cleanup(); calls.length = 0; render(mk(withMotion({ panels: "still", speed: "calm" }))); expect(calls).toHaveLength(0);
      cleanup(); calm(true); render(mk(withMotion({ panels: "spring", speed: "calm" }))); expect((calls[0] as { duration: number }).duration).toBe(150); // reduced motion wins
    } finally { proto.animate = old; }
  });

  it("an app window grows out of the icon that was pressed, stays to play its way back when closed, and a still theme's just appears", () => {
    const calls: { el: HTMLElement; frames: Keyframe[]; o: KeyframeAnimationOptions }[] = [];
    const protos = [HTMLElement.prototype, Element.prototype] as unknown as { animate?: unknown }[], old = protos.map((p) => p.animate);
    protos.forEach((p) => { p.animate = function (this: HTMLElement, frames: Keyframe[], o: KeyframeAnimationOptions) { calls.push({ el: this, frames, o }); return {}; }; });
    const box = (l: number, t: number, w: number, h: number) => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h, x: l, y: t, toJSON() {} }) as DOMRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) { return this.tagName === "FIGURE" ? box(0, 0, 1280, 720) : this.matches('[data-part="window"]') ? box(340, 140, 600, 360) : box(0, 0, 0, 0); });
    vi.useFakeTimers();
    try {
      const t = { ...withMotion({ panels: "glide", speed: "normal" }), windows: { border: "#5cd2ff", corners: "round" as const } };
      const desk = (open?: "windows", th: Theme = t) => <figure><ShellLayer t={th} open={open} now={new Date(0)} /></figure>;
      const r = render(desk());
      window.dispatchEvent(new MouseEvent("pointerdown", { clientX: 640, clientY: 690 })); // an icon in the dock, under the window's middle
      r.rerender(desk("windows"));
      const win = r.container.querySelector<HTMLElement>('[data-part="window"]')!;
      expect(win.style.transformOrigin).toBe("50% 152.778%"); // the press, measured from the window's own box: it grows from there
      expect(calls[calls.length - 1].o).toMatchObject({ duration: 434, easing: "cubic-bezier(.2,0,0,1)" }); // a little longer than a panel's 360, and a gentle start expect(calls[calls.length - 1].frames[0]).toMatchObject({ scale: 0.08, opacity: 0 });
      r.rerender(desk());
      const going = r.container.querySelector<HTMLElement>('[data-part="window"]')!;
      expect(going.dataset.leaving).toBe("true"); expect(going.style.pointerEvents).toBe("none"); // still drawn, on its way back, and it takes no clicks
      expect(going.style.transformOrigin).toBe("50% 152.778%"); expect(calls[calls.length - 1].o).toMatchObject({ duration: 304, fill: "forwards" });
      act(() => { vi.advanceTimersByTime(310); });
      expect(r.container.querySelector('[data-part="window"]')).toBeNull();
      // opened with no press on this desktop (a key, or a page that draws it open): it settles into place from its own middle
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
      r.rerender(desk("windows"));
      expect(calls[calls.length - 1].frames[0]).toMatchObject({ scale: 0.94 });
      // a still theme: nothing moves, and the closed window goes at once
      r.unmount(); calls.length = 0;
      const still = { ...t, motion: { panels: "still" as const, speed: "quick" as const } }, s = render(desk("windows", still));
      expect(calls).toHaveLength(0);
      s.rerender(desk(undefined, still));
      expect(s.container.querySelector('[data-part="window"]')).toBeNull();
    } finally { protos.forEach((p, i) => { p.animate = old[i]; }); vi.useRealTimers(); vi.restoreAllMocks(); }
  });

  it("picking a motion makes the theme version 4, and taking it out goes back", () => {
    const t = settleVersion({ ...withMotion({ panels: "spring", speed: "normal" }) });
    expect(t.schemaVersion).toBeGreaterThanOrEqual(4);
    const { motion: _m, ...rest } = t; void _m;
    expect(settleVersion({ ...rest } as Theme).schemaVersion).toBe(base().schemaVersion);
  });
});

function withIsland(t: Theme): Theme {
  const p = { id: "island", type: "island", display: t.displays[0].id, layer: "above-windows", frame: { anchor: "top-center", x: 0, y: 12, width: "auto", height: "auto" }, style: { background: "#111111", accent: "#5cd2ff", text: "#ffffff", radius: 20 }, props: { shows: ["media"], expandOnHover: false } };
  return { ...t, components: [...t.components, p as never] };
}
