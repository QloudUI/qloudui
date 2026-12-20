import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { templateById } from "./theme-state";
import { EASE_OUT, partMotion } from "./motion";
import { settleOf } from "./dock-magnify";
import { IslandView } from "./island-draw";
import { Notifications } from "./notifications-draw";
import { partOf } from "./shell-draw";
import { settleVersion, type Theme } from "./schema/theme";

const calm = (reduce = false) => vi.stubGlobal("matchMedia", (q: string) => ({ matches: reduce && q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {} }));
beforeEach(() => calm());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const base = () => templateById("midnight-city");
const withMotion = (m: NonNullable<Theme["motion"]>) => ({ ...base(), motion: m });

describe("the theme's motion style reaches every drawn part", () => {
  it("a theme without motion keeps each part's own timing", () => {
    expect(settleOf(base())).toBe(`transform 180ms ${EASE_OUT}`);
    expect(partMotion(base(), { ms: 420, ease: EASE_OUT })).toEqual({ move: true, ms: 420, ease: EASE_OUT });
  });

  it("the dock settles, and the island grows, with the theme's timing", () => {
    const t = withMotion({ panels: "glide", speed: "quick" });
    expect(settleOf(t)).toBe("transform 220ms cubic-bezier(.22,1,.36,1)");
    expect(settleOf(withMotion({ panels: "still", speed: "calm" }))).toBe("none");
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
