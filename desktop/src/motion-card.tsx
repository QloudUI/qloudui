import type { ReactNode } from "react";
import { Card } from "./pages";
import { Row, Segmented } from "./preview";
import { settleVersion, type Theme } from "./schema/theme";

type Edit = (fn: (d: Theme) => void, merge?: string) => void;
type Panels = NonNullable<Theme["motion"]>["panels"] | "default";
type Speed = NonNullable<Theme["motion"]>["speed"];

/** How every part QloudUI draws moves, for any theme. "Default" takes the setting out, so the file keeps its older format. */
export function MotionCard({ t, edit, bare }: { t: Theme; edit: Edit; bare?: boolean }) {
  const m = t.motion, panels: Panels = m?.panels ?? "default";
  const body: ReactNode = <>
    <Row label="Parts move" hint="Dock, island, Start, Quick settings, notifications and dashboard">
      <Segmented<Panels> name="How the parts move" value={panels} options={[{ v: "default", label: "Default" }, { v: "spring", label: "Spring" }, { v: "glide", label: "Glide" }, { v: "still", label: "Still" }]}
        onChange={(v) => edit((d) => { if (v === "default") delete d.motion; else d.motion = { panels: v, speed: d.motion?.speed ?? "normal" }; settleVersion(d); })} />
    </Row>
    <Row label="Speed"><Segmented<Speed> name="Motion speed" disabled={!m || m.panels === "still"} value={m?.speed ?? "normal"} options={[{ v: "calm", label: "Calm" }, { v: "normal", label: "Normal" }, { v: "quick", label: "Quick" }]}
      onChange={(v) => edit((d) => { if (d.motion) d.motion.speed = v; })} /></Row>
    <p className="pt-3 text-caption text-ink-3">Applies to the parts QloudUI draws, not other apps' windows. Your computer's reduced motion setting always wins. {m ? "Older versions of QloudUI can't open a theme that sets it." : ""}</p>
  </>;
  return bare ? body : <Card title="Motion">{body}</Card>;
}
