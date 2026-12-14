import { memo, useContext, useMemo, type ReactNode } from "react";
import { px } from "./frame";
import { RADII } from "./schema/catalogue";
import type { Theme } from "./schema/theme";
import { useWidgets } from "./catalogue-store";
import { LookCtx, PartLook, plateStyle, useDockClock, useDockReadings, inks, type Colours } from "./dock-look";
import { usePluginEffects } from "./plugins";

/*
 * Catalogue widgets on the desktop, and the plugin ask that hides widgets (docs/catalogue-plan.md, sections 3 and 7). Every widget that
 * is installed draws in a column at the right edge, in the preview and in the desk's own window, which both draw through WidgetsLayer.
 * Each one reads only what its blocks name, and a clock ticks only for a widget that shows the time or the date. Nothing is drawn, and
 * nothing ticks, when none is installed.
 */
const hex = (v: unknown, or: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : or);
const coloursOf = (t: Theme): Colours => {
  const c = t.designTokens.color as Record<string, unknown>;
  return { accent: hex(c.accent, "#5cd2ff"), text: hex(c.text, "#ffffff"), surface: hex(c.surface ?? c.background, "#1c2230") };
};

/** Hides what is inside while a recipe that is on asks for it (the focus recipe). A clock runs only for recipes with a time window. */
export function HideWidgets({ children }: { children: ReactNode }) {
  return usePluginEffects("hide-widgets").hideWidgets ? null : <>{children}</>;
}

const One = memo(function One({ item, colours }: { item: ReturnType<typeof useWidgets>[number]; colours: Colours }) {
  const readings = useDockReadings(item, useDockClock(item)), c = inks(item, colours), { w, h } = item.look.box;
  return (
    <div data-part="widget" data-widget-look={item.name} role="group" aria-label={item.name}
      style={{ position: "relative", flex: "none", width: px(w), height: px(h), boxSizing: "border-box", borderRadius: px(RADII[item.look.box.radius]), background: `${c.surface}d9`, boxShadow: `inset 0 0 0 1px ${c.text}1f, 0 ${px(12)} ${px(32)} rgba(0,0,0,.28)`, backdropFilter: "blur(16px)", color: c.text, fontFamily: "system-ui, sans-serif", ...plateStyle(item, colours) }}>
      <PartLook item={item} colours={colours} readings={readings} />
    </div>
  );
});

export function CatalogueWidgets({ t }: { t: Theme }) {
  const on = useWidgets(), tried = useContext(LookCtx).widget; // Try on shows one more, without installing it
  const list = useMemo(() => (tried ? [...on.filter((x) => x.name !== tried.name), tried] : on), [on, tried]);
  if (!list.length) return null;
  const colours = coloursOf(t);
  return (
    <div data-catalogue-widgets aria-label="Widgets" role="group" className="pointer-events-none absolute flex flex-col items-end"
      style={{ right: px(24), top: px(72), bottom: px(72), gap: px(12), flexWrap: "wrap", alignContent: "flex-end", overflow: "hidden" }}>
      {list.map((it) => <One key={it.name} item={it} colours={colours} />)}
    </div>
  );
}
