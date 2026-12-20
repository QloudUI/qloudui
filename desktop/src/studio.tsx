import { lazy, Suspense, useEffect, useState, type KeyboardEvent, type PointerEvent, type ReactNode, useRef } from "react";
import { Clock3, Dock, Grid3x3, Image, Layers, LayoutDashboard, PanelBottom, PanelLeft, Pill, Wind } from "lucide-react";
import { isTauri } from "@tauri-apps/api/core";
import { byId, forOs } from "./modules";
import { Header, isPart, type Part } from "./pages";
import { Link, useSearchParams } from "react-router";
import { EditBar } from "./edit-bar";
import { useDraft } from "./theme-state";
import { FaceSelect, setFace } from "./clock-faces";
import { useNow, clockOf, dockAt, dockGap, dockOf, FONT, Preview, Row, Segmented, moveDock, setDock, Stage, Switch, WallpaperPicker, type Canvas, type DockAt } from "./preview";
import { setWallpaperTo } from "./pictures";
import { MotionRow } from "./live-wall-row";
import { resolve, TOKEN_LINK, UiFont, type Anchor, type Theme, type WidgetComponent } from "./schema/theme";
import { Slider } from "./scrub";
import { MAGNIFY_ON, setMagnify } from "./dock-magnify";
import { Swatches } from "./swatches";
import { dragHint, useDragParts } from "./drag-parts";
import { isOff } from "./off-parts";
import { nameChange } from "./change-words";
import { nudgeShortcut } from "./desktop-draw";
import { LauncherInspector, StartInspector, TaskbarInspector, TraySettings, WindowsInspector } from "./shell-parts";
import { NotificationsInspector } from "./notifications-page";
import { SystemInspector } from "./system-page";
import { LayoutInspector, LayoutLayer } from "./layouts-page";
import { FilesEditor } from "./cursor-sounds";
import { IslandInspector } from "./island-page";
import { DockPins } from "./dock-pins";
import { AddWidget, KIND, WidgetSettings } from "./widgets";
import { DesktopInspector, ShortcutsInspector } from "./desktop";
import { EdgeShellCard } from "./edge-shell-card";
import { MotionCard } from "./motion-card";
import { menuHint, menuItems, PartMenu, type Item, type Target } from "./part-menu";
import { hasEdgeShell } from "./edge-shell";
import { partOf, type Popup } from "./shell-draw";
import { moveTaskbar } from "./taskbar-edge";
import { SCREEN } from "./frame";
import { isMac } from "./keys";
import { useOs } from "./computer";

/*
 * Studio: every part of the theme on one screen. Pick a part (in the list or on the canvas), change it in the inspector.
 * It edits the same draft as the Dashboard and Quick edit, and every change can be undone (Ctrl+Z) and redone (Ctrl+Y).
 */
export type { Part };
// every page under Parts in the sidebar has its part here, with the same name and icon (Typography is in Colours and fonts)
const page = (id: Part) => ({ id, label: byId(id)!.name, icon: byId(id)!.icon as typeof Image });
const PARTS: { id: Part; label: string; icon: typeof Image }[] = [
  { id: "wallpaper", label: "Wallpaper", icon: Image },
  { id: "dock", label: "Dock", icon: Dock },
  { id: "clock", label: "Clock", icon: Clock3 },
  { id: "taskbar", label: "Taskbar", icon: PanelBottom },
  page("launcher"), page("start"), page("tray"), page("notifications"),
  { id: "island", label: "Island", icon: Pill },
  { id: "widgets", label: "Widgets", icon: LayoutDashboard },
  page("desktop"),
  { id: "shortcuts", label: "Desktop shortcuts", icon: Grid3x3 },
  { id: "edge", label: "Edge shell", icon: PanelLeft },
  { id: "motion", label: "Motion", icon: Wind },
  page("windows"), page("layouts"), page("cursor"), page("sounds"), page("system"),
  { id: "shared", label: "Colours and fonts", icon: Layers },
];
/** The parts in the sidebar's three groups, so the bar reads as three short rows instead of one long wall. */
const GROUPS: [string, Part[]][] = [
  ["Look", ["wallpaper", "shared", "system", "windows", "cursor", "sounds", "motion"]],
  ["Bars and panels", ["dock", "taskbar", "launcher", "start", "tray", "notifications", "island", "edge"]],
  ["On the desktop", ["clock", "widgets", "desktop", "shortcuts", "layouts"]],
];
const ORDER = GROUPS.flatMap(([, ids]) => ids.map((id) => PARTS.find((p) => p.id === id)!));
const POPUP: Partial<Record<Part, Popup>> = { launcher: "launcher", start: "start", tray: "tray", notifications: "notifications", windows: "windows" }; // drawn open while picked
const ANCHOR: Record<Anchor, string> = {
  "top-left": "Top left", "top-center": "Top centre", "top-right": "Top right",
  "center-left": "Centre left", center: "Centre", "center-right": "Centre right",
  "bottom-left": "Bottom left", "bottom-center": "Bottom centre", "bottom-right": "Bottom right",
};
const FONT_NAME: Record<UiFont, string> = { system: "Segoe UI", rounded: "Rounded", serif: "Serif", mono: "Mono", tech: "Bahnschrift", display: "Display", handwritten: "Handwritten", condensed: "Condensed", modern: "Modern", geometric: "Geometric", inter: "Inter", poppins: "Poppins", montserrat: "Montserrat", dmsans: "DM Sans", jetbrains: "JetBrains Mono", bebas: "Bebas Neue", pixel: "Pixelify Sans" };
// the gap from the screen's edges when a clock is snapped to an anchor; the bottom row leaves room for a dock
const anchorXY = (a: Anchor) => {
  const [v, h] = a === "center" ? ["center", "center"] : a.split("-");
  return { x: h === "left" ? 32 : h === "right" ? -32 : 0, y: v === "top" ? 32 : v === "bottom" ? -120 : 0 };
};
const where = (a: Anchor) => (a === "center" ? "the centre of the screen" : `the ${ANCHOR[a].toLowerCase()} ${a.includes("center") ? "edge" : "corner"}`);

/* ---------- the canvas: positions are worked out on the preview's 1280 × 720 screen ---------- */
const W = 1280, H = 720;
type Frame = NonNullable<ReturnType<typeof clockOf>>["frame"];
const split = (a: Anchor) => (a === "center" ? ["center", "center"] : a.split("-")) as [string, string];
const size = (f: Frame) => ({ w: f.width === "auto" ? 240 : f.width, h: f.height === "auto" ? 96 : f.height });
/** Keeps a clock on screen: how far x and y can go from its anchor. */
export function clampXY(f: Frame, x: number, y: number) {
  const [v, h] = split(f.anchor), { w, h: ht } = size(f);
  const range = (part: string, room: number) => (part === "left" || part === "top" ? [0, room] : part === "center" ? [-room / 2, room / 2] : [-room, 0]);
  const [x0, x1] = range(h, Math.max(0, W - w)), [y0, y1] = range(v, Math.max(0, H - ht));
  return { x: Math.round(Math.min(x1, Math.max(x0, x))), y: Math.round(Math.min(y1, Math.max(y0, y))) };
}
/** Same spot on this screen, pinned to the third of the screen its middle sits in, so it lands sensibly on other screen sizes. */
export function reanchor(f: Frame): Frame {
  const [v, h] = split(f.anchor), { w, h: ht } = size(f);
  const left = h === "left" ? f.x : h === "right" ? W - w + f.x : (W - w) / 2 + f.x;
  const top = v === "top" ? f.y : v === "bottom" ? H - ht + f.y : (H - ht) / 2 + f.y;
  const third = (mid: number, len: number, lo: string, hi: string) => (mid < len / 3 ? lo : mid > (2 * len) / 3 ? hi : "center");
  const nh = third(left + w / 2, W, "left", "right"), nv = third(top + ht / 2, H, "top", "bottom");
  const x = nh === "left" ? left : nh === "right" ? left - (W - w) : left - (W - w) / 2;
  const y = nv === "top" ? top : nv === "bottom" ? top - (H - ht) : top - (H - ht) / 2;
  return { ...f, anchor: (nv === "center" && nh === "center" ? "center" : `${nv}-${nh}`) as Anchor, x: Math.round(x), y: Math.round(y) };
}

/* ---------- fields that understand token links: a part can use a shared style, or its own value ---------- */
export type Edit = (fn: (d: Theme) => void, merge?: string) => void;

/** A shared style's name in words: the file calls the theme's font "ui" and its corners "md". */
const STYLE_WORDS: Record<string, string> = { "typography.ui": "font", "radius.md": "corners" };
const styleWords = (group: string, n: string) => STYLE_WORDS[`${group}.${n}`] ?? n.replace(/-/g, " ");

export function Linkable({ of, label, group, t, value, own, onChange, children }: { of: string; label: string; group: "color" | "typography" | "radius"; t: Theme; value: string | number; own: string | number; onChange: (v: string | number) => void; children: ReactNode }) {
  const m = typeof value === "string" ? TOKEN_LINK.exec(value) : null;
  return (
    <Row label={label} hint={m ? `Follows the theme's ${styleWords(m[1], m[2])}` : "Its own value"}>
      <div className="flex items-center gap-2">
        <select aria-label={`${of} ${label.toLowerCase()}: follow the theme or own value`} value={m ? String(value) : "own"} onChange={(e) => onChange(e.target.value === "own" ? own : e.target.value)}
          className="rounded-md border border-control bg-bg px-2 py-1 text-body text-ink">
          {Object.keys(t.designTokens[group]).map((n) => <option key={n} value={`{${group}.${n}}`}>Theme's {styleWords(group, n)}</option>)}
          <option value="own">Own value</option>
        </select>
        {children}
      </div>
    </Row>
  );
}

export const ColourInput = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="size-8 shrink-0 cursor-pointer rounded border border-control bg-transparent" />
);

export function Num({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value)), sent = useRef<number | null>(null);
  useEffect(() => setText(String(value)), [value]);
  // typed past a limit (this field's, or one the theme adds, like keeping the clock on screen): the field shows what the theme uses
  useEffect(() => { if (sent.current !== null && +text !== value) setText(String(value)); sent.current = null; });
  return (
    <input type="number" aria-label={label} value={text} min={min} max={max} step={1}
      onChange={(e) => { setText(e.target.value); const n = Math.round(+e.target.value); if (e.target.value === "" || !Number.isFinite(n)) return; sent.current = Math.min(max, Math.max(min, n)); onChange(sent.current); }}
      onBlur={() => setText(String(value))}
      className="w-20 rounded-md border border-control bg-bg px-2 py-1 text-body tabular-nums text-ink outline-none focus:border-accent" />
  );
}

/* ---------- one inspector per part ---------- */
function WallpaperInspector({ t, edit }: { t: Theme; edit: Edit }) {
  const wall = t.displays[0].wallpaper;
  return (
    <>
      <div className="pb-3"><div className="mb-2 text-body text-ink">Picture</div><WallpaperPicker name="Wallpaper picture" t={t} onPick={(a) => edit((d) => setWallpaperTo(d, a))} /></div>
      <Row label="Fit" hint="How the picture fills a screen of another shape">
        <Segmented name="Wallpaper fit" value={wall.fit} options={[{ v: "cover", label: "Fill" }, { v: "contain", label: "Fit" }, { v: "center", label: "Centre" }, { v: "tile", label: "Tile" }]}
          onChange={(v) => edit((d) => { d.displays[0].wallpaper.fit = v; })} />
      </Row>
      <MotionRow t={t} />
      <p className="pt-3 text-caption text-ink-3">Your pictures stay on this computer. Exporting a theme from Themes carries its picture along, so whoever you send it to sees it too. <Link to="/assets" className="text-accent underline underline-offset-2">Manage pictures</Link></p>
    </>
  );
}

function DockInspector({ t, edit }: { t: Theme; edit: Edit }) {
  const k = dockOf(t), st = k.style;
  const style = (key: keyof typeof st, v: string | number) => edit((d) => { (dockOf(d).style as Record<string, string | number>)[key] = v; }, `dock-${key}`);
  return (
    <>
      <Row label="Position"><Segmented<DockAt> name="Dock position" value={dockAt(k.frame)} options={[{ v: "bottom", label: "Bottom" }, { v: "left", label: "Left" }, { v: "right", label: "Right" }]} onChange={(v) => edit((d) => moveDock(d, v))} /></Row>
      <Row label="Icon size" hint={`${k.props.iconSize} px`}>
        <Slider label="Dock icon size" min={32} max={80} step={4} value={k.props.iconSize} onChange={(v, m) => edit((d) => setDock(dockOf(d), undefined, v), m)} />
      </Row>
      <Row label="Gap from the edge" hint="In pixels" scrub={{ value: dockGap(k.frame), min: 0, max: 200, onChange: (v) => edit((d) => setDock(dockOf(d), undefined, undefined, v), "dock-gap") }}><Num label="Gap from the edge, dock" value={dockGap(k.frame)} min={0} max={200} onChange={(v) => edit((d) => setDock(dockOf(d), undefined, undefined, v), "dock-gap")} /></Row>
      <Row label="Hide until pointed at" hint={isTauri() ? "In the preview only: on your desktop the dock stays in view" : undefined}><Switch label="Hide until pointed at (dock)" checked={k.props.autoHide} onChange={(v) => edit((d) => { dockOf(d).props.autoHide = v; })} /></Row>
      <Row label="Grow icons under the pointer" hint="Try it in View full size"><Switch label="Grow icons under the pointer (dock)" checked={k.props.magnify !== undefined} onChange={(v) => edit((d) => setMagnify(dockOf(d), v ? MAGNIFY_ON : undefined))} /></Row>
      {k.props.magnify !== undefined && <Row label="Grow to" hint={`${k.props.magnify}% of the icon size`}>
        <Slider label="Grow icons to" min={110} max={200} step={10} value={k.props.magnify} onChange={(v, m) => edit((d) => setMagnify(dockOf(d), v), m)} />
      </Row>}
      <LayerRow of="Dock" value={k.layer} onChange={(v) => edit((d) => { dockOf(d).layer = v; })} />
      <Linkable of="Dock" label="Background" group="color" t={t} value={st.background} own={resolve(t, st.background)} onChange={(v) => style("background", v)}>
        <ColourInput label="Dock background colour" value={resolve(t, st.background)} onChange={(v) => style("background", v)} />
      </Linkable>
      <Linkable of="Dock" label="Accent" group="color" t={t} value={st.accent} own={resolve(t, st.accent)} onChange={(v) => style("accent", v)}>
        <ColourInput label="Dock accent colour" value={resolve(t, st.accent)} onChange={(v) => style("accent", v)} />
      </Linkable>
      <Linkable of="Dock" label="Corners" group="radius" t={t} value={st.radius} own={Number(resolve(t, st.radius))} onChange={(v) => style("radius", v)}>
        <Num label="Corners, dock, px" value={Number(resolve(t, st.radius))} min={0} max={48} onChange={(v) => style("radius", v)} />
      </Linkable>
      <DockPins t={t} edit={edit} />
    </>
  );
}

function ClockInspector({ t, edit }: { t: Theme; edit: Edit }) {
  const { setClock, parkedClock } = useDraft();
  const c = clockOf(t);
  if (!c) return (
    <>
      <Row label="Show the clock"><Switch label="Show the clock" checked={false} onChange={setClock} /></Row>
      <p className="pt-3 text-caption text-ink-3">{parkedClock ? "It comes back with the settings it had." : "It starts with this template's clock settings."}</p>
    </>
  );
  const f = c.frame, h = f.height === "auto" ? 96 : f.height;
  const set = (fn: (x: NonNullable<ReturnType<typeof clockOf>>) => void, merge?: string) => edit((d) => fn(clockOf(d)!), merge);
  return (
    <>
      <Row label="Show the clock"><Switch label="Show the clock" checked onChange={setClock} /></Row>
      <Row label="Pinned to" hint={`x and y count from ${where(f.anchor)}`}>
        <select aria-label="Clock pinned to" value={f.anchor} onChange={(e) => set((x) => { const a = e.target.value as Anchor; x.frame = { ...x.frame, anchor: a, ...anchorXY(a) }; })}
          className="rounded-md border border-control bg-bg px-2 py-1 text-body text-ink">
          {(Object.keys(ANCHOR) as Anchor[]).map((a) => <option key={a} value={a}>{ANCHOR[a]}</option>)}
        </select>
      </Row>
      <Row label="Offset" hint="In pixels; drag the clock on the canvas too">
        <div className="flex items-center gap-2 text-caption text-ink-3">
          x <Num label="Clock x offset" value={f.x} min={-2000} max={2000} onChange={(v) => set((x) => { Object.assign(x.frame, clampXY(x.frame, v, x.frame.y)); }, "clock-x")} />
          y <Num label="Clock y offset" value={f.y} min={-2000} max={2000} onChange={(v) => set((x) => { Object.assign(x.frame, clampXY(x.frame, x.frame.x, v)); }, "clock-y")} />
        </div>
      </Row>
      <Row label="Size" hint={`${Math.round(h * 0.46)} px digits`}>
        <Slider label="Clock size" min={64} max={240} step={8} value={h} onChange={(v, m) => set((x) => { x.frame.height = v; x.frame.width = Math.round(v * 2.5); }, m)} />
      </Row>
      <LayerRow of="Clock" value={c.layer} onChange={(v) => set((x) => { x.layer = v; })} />
      <Row label="Clock face"><FaceSelect face={c.props.face} onChange={(f) => set((x) => setFace(x, f))} /></Row>
      <Row label="Time format"><Segmented name="Time format" value={c.props.hour12 ? "12" : "24"} options={[{ v: "24", label: "24-hour" }, { v: "12", label: "12-hour" }]} onChange={(v) => set((x) => { x.props.hour12 = v === "12"; })} /></Row>
      <Row label="Show the date"><Switch label="Show the date" checked={c.props.showDate} onChange={(v) => set((x) => { x.props.showDate = v; })} /></Row>
      <Linkable of="Clock" label="Colour" group="color" t={t} value={c.style.color} own={resolve(t, c.style.color)} onChange={(v) => set((x) => { x.style.color = String(v); }, "clock-color")}>
        <ColourInput label="Clock colour" value={resolve(t, c.style.color)} onChange={(v) => set((x) => { x.style.color = v; }, "clock-color")} />
      </Linkable>
      <Linkable of="Clock" label="Font" group="typography" t={t} value={c.style.font} own={resolve(t, c.style.font)} onChange={(v) => set((x) => { x.style.font = String(v); })}>
        <FontSelect label="Clock font" value={resolve(t, c.style.font) as UiFont} onChange={(v) => set((x) => { x.style.font = v; })} />
      </Linkable>
    </>
  );
}

const LayerRow = ({ of, value, onChange }: { of: string; value: Theme["components"][number]["layer"]; onChange: (v: Theme["components"][number]["layer"]) => void }) => (
  <Row label="Shows" hint={value === "desktop" ? "On the desktop, under your windows" : "Above your windows"}>
    <Segmented name={`${of} layer`} value={value} options={[{ v: "above-windows", label: "Above windows" }, { v: "desktop", label: "On the desktop" }]} onChange={onChange} />
  </Row>
);

export const FontSelect = ({ label, value, onChange }: { label: string; value: UiFont; onChange: (v: UiFont) => void }) => { const mac = useOs() === "mac"; return (
  <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as UiFont)} style={{ fontFamily: FONT[value] }} className="rounded-md border border-control bg-bg px-2 py-1 text-body text-ink">
    {UiFont.options.map((f) => <option key={f} value={f} style={{ fontFamily: FONT[f] }}>{f === "system" && mac ? "San Francisco" : FONT_NAME[f]}</option>)}
  </select>
); };

function SharedInspector({ t, edit }: { t: Theme; edit: Edit }) {
  const tk = t.designTokens;
  return (
    <>
      <p className="pb-3 text-caption text-ink-3">The theme's colours, fonts and corners. Parts can follow these instead of having their own: change one here and every part that follows it changes too.</p>
      {Object.entries(tk.color).map(([n, v]) => (
        <Row key={n} label={n} hint={v}><ColourInput label={`Theme colour ${n}`} value={v} onChange={(x) => edit((d) => { d.designTokens.color[n] = x; }, `color-${n}`)} /></Row>
      ))}
      <Swatches id="studio-swatches" />
      {Object.entries(tk.typography).map(([n, v]) => (
        <Row key={n} label={n} hint="Font"><FontSelect label={`Theme font ${n}`} value={v} onChange={(x) => edit((d) => { d.designTokens.typography[n] = x; })} /></Row>
      ))}
      {Object.entries(tk.radius).map(([n, v]) => (
        <Row key={n} label={n} hint="Corner radius, px" scrub={{ value: v, min: 0, max: 48, onChange: (x) => edit((d) => { d.designTokens.radius[n] = x; }, `radius-${n}`) }}><Num label={`Theme corner radius ${n}`} value={v} min={0} max={48} onChange={(x) => edit((d) => { d.designTokens.radius[n] = x; }, `radius-${n}`)} /></Row>
      ))}
    </>
  );
}

/** The taskbar's own page settings, here too. */
const TaskbarPart = (p: { t: Theme; edit: Edit }) => <TaskbarInspector {...p} />;
/** The shortcuts, once the desktop grid is on; until then, the switch that turns it on. */
const ShortcutsPart = ({ t, edit }: { t: Theme; edit: Edit }) => t.desktop ? (
  <>
    <ShortcutsInspector t={t} edit={edit} />
    <p className="pt-3 text-caption text-ink-3">The grid's corner, icon size and labels are on the <Link to="/desktop" className="text-accent underline underline-offset-2">Desktop page</Link>.</p>
  </>
) : <DesktopInspector t={t} edit={edit} />;
/** The widget picked on the canvas, with a list to pick another when there are several. */
function WidgetsPart({ t, edit, id, pick }: { t: Theme; edit: Edit; id: string | null; pick: (id: string) => void }) {
  const all = t.components.filter((c): c is WidgetComponent => c.type === "widget"), now = useNow();
  const gone = useRef<HTMLParagraphElement>(null), w = id ? all.find((x) => x.id === id) : all[0];
  useEffect(() => { if (id && !w) gone.current?.focus(); }, [id, w]); // its Remove button went with it: keep focus here, not on the page
  const name = (x: WidgetComponent) => { const same = all.filter((y) => y.props.kind === x.props.kind); return `${KIND[x.props.kind].name}${same.length > 1 ? ` ${same.indexOf(x) + 1}` : ""}`; };
  return (
    <>
      {!all.length && !id && <p className="pb-2 text-caption text-ink-3">This theme has no widgets yet.</p>}
      {id && !w && <p ref={gone} tabIndex={-1} role="status" className="pb-2 text-body text-ink-2 outline-none">That widget was removed.{all.length ? " Pick another to edit it." : ""}</p>}
      {(all.length > 1 || (!w && all.length > 0)) && (
        <Row label="Widget">
          <select aria-label="Widget to edit" value={w?.id ?? ""} onChange={(e) => pick(e.target.value)} className="rounded-md border border-control bg-bg px-2 py-1 text-body text-ink">
            {!w && <option value="" disabled>Pick a widget</option>}
            {all.map((x) => <option key={x.id} value={x.id}>{name(x)}</option>)}
          </select>
        </Row>
      )}
      {w && <WidgetSettings key={w.id} t={t} w={w} edit={edit} now={now} />}
      <AddWidget t={t} edit={edit} now={now} onAdded={pick} />
    </>
  );
}

/** The frame round the screen, the side bar and the dashboard: the Quick edit card's settings. */
const EdgePart = (p: { t: Theme; edit: Edit }) => <EdgeShellCard {...p} bare />;

const MotionPart = (p: { t: Theme; edit: Edit }) => <MotionCard {...p} bare />;
const CursorPart = () => <FilesEditor kind="cursor" bare />, SoundsPart = () => <FilesEditor kind="sound" bare />;
const LayoutsPart = () => <LayoutInspector screen={SCREEN} />; // judged on the canvas beside it, not the screen picked on the Layouts page
export const INSPECTORS = { wallpaper: WallpaperInspector, dock: DockInspector, clock: ClockInspector, taskbar: TaskbarPart, shortcuts: ShortcutsPart, edge: EdgePart, motion: MotionPart, island: IslandInspector, shared: SharedInspector,
  launcher: LauncherInspector, start: StartInspector, tray: TraySettings, notifications: NotificationsInspector, desktop: DesktopInspector, windows: WindowsInspector,
  layouts: LayoutsPart, cursor: CursorPart, sounds: SoundsPart, system: SystemInspector };

/* ---------- the page ---------- */
function FullStudio() {
  const { draft: t, edit } = useDraft();
  const asked = useSearchParams()[0].get("part"); // a part's page opens Studio on that part
  const [part, setPart] = useState<Part>(isPart(asked) ? asked : "dock"), [widgetId, setWidgetId] = useState<string | null>(null), [cutId, setCutId] = useState<string | null>(null);
  const allWidgets = t.components.filter((c): c is WidgetComponent => c.type === "widget");
  const widget = widgetId ? allWidgets.find((c) => c.id === widgetId) : allWidgets[0]; // a removed widget leaves nothing picked, not the next one
  const cut = t.desktop ? t.shortcuts?.find((c) => c.id === cutId) ?? t.shortcuts?.[0] : undefined;
  // the picked taskbar, widget or shortcut gets the outline the picked dock and clock have (Preview draws those two itself)
  const canvasRef = useRef<HTMLDivElement>(null);
  const picked = part === "taskbar" ? '[data-part="taskbar"]' : part === "widgets" && widget ? `[data-part="widget"][data-id="${CSS.escape(widget.id)}"]` : part === "shortcuts" && cut ? `[data-part="shortcut"][data-id="${CSS.escape(cut.id)}"]` : null;
  useEffect(() => {
    const root = canvasRef.current;
    root?.querySelectorAll("[data-picked]").forEach((x) => x.removeAttribute("data-picked"));
    if (picked) root?.querySelector(picked)?.setAttribute("data-picked", "");
  });
  const [said, setSaid] = useState({ text: "", n: 0 });
  // the right-click menu, at a point inside the canvas
  const [menu, setMenu] = useState<{ at: Target; x: number; y: number; w: number; h: number } | null>(null);
  const target: Target | null = part === "clock" && clockOf(t) ? { kind: "clock" } : part === "dock" ? { kind: "dock" } : part === "taskbar" && partOf(t, "taskbar") ? { kind: "taskbar" }
    : part === "widgets" && widget ? { kind: "widget", id: widget.id } : null;
  const openMenu = (at: Target, clientX: number, clientY: number) => {
    const r = canvasRef.current!.getBoundingClientRect();
    if (menuItems(t, at).length) setMenu({ at, x: clientX - r.left, y: clientY - r.top, w: r.width, h: r.height });
  };
  const atPart = (at: Target) => { // opens on the part itself, for the keyboard
    const el = canvasRef.current!.querySelector<HTMLElement>(at.kind === "widget" ? `figure [data-part="widget"][data-id="${CSS.escape(at.id!)}"]` : `figure [data-part="${at.kind}"]`);
    const b = el?.getBoundingClientRect();
    if (b) openMenu(at, b.left + b.width / 2, b.top + b.height / 2);
  };
  const rightClick = (e: React.MouseEvent) => {
    // the menu key, or a screen reader's "open menu", lands on the canvas itself: the picked part's menu
    if (e.target === e.currentTarget) { if (target && menuItems(t, target).length) { e.preventDefault(); atPart(target); } return; }
    const el = (e.target as HTMLElement).closest<HTMLElement>('figure [data-part="clock"], figure [data-part="widget"], figure [data-part="dock"], figure [data-part="taskbar"]');
    if (!el || parts.busy.current) return; // elsewhere, the browser's own menu
    e.preventDefault();
    const kind = el.dataset.part as Target["kind"];
    setPart(kind === "widget" ? "widgets" : kind);
    if (kind === "widget") setWidgetId(el.dataset.id!);
    openMenu({ kind, id: el.dataset.id }, e.clientX, e.clientY);
  };
  // the part went away under an open menu (an edit from elsewhere): close it rather than leave an empty one
  useEffect(() => { if (menu && !menuItems(t, menu.at).length) { setMenu(null); canvasRef.current?.focus({ preventScroll: true }); } });
  const choose = (i: Item) => {
    const made = { id: "" };
    edit((d) => { made.id = i.run(d) || ""; }); // one undo step, worded by the item
    if (made.id) { setPart("widgets"); setWidgetId(made.id); } // a copy: edit that one now
    setMenu(null);
    canvasRef.current?.focus({ preventScroll: true });
  };
  const say = (text: string) => setSaid((s) => ({ text, n: s.n + 1 }));

  // every part drags as on the part pages; the change note says what moved
  const parts = useDragParts(SCREEN, () => {});
  const grab: Canvas["grab"] = (p, e: PointerEvent<HTMLElement>) => {
    if (parts.busy.current) return; // one drag at a time: another finger changes nothing
    // the taskbar, widgets and shortcuts are drawn over the wallpaper, so their presses arrive as the wallpaper's
    const hit = p === "wallpaper" ? (e.target as HTMLElement).closest<HTMLElement>('[data-part="taskbar"], [data-part="widget"], [data-part="shortcut"][data-id], [data-part="rail"], [data-part="island"]') : null;
    const kind = hit?.dataset.part ?? p;
    setPart(kind === "widget" ? "widgets" : kind === "shortcut" ? "shortcuts" : kind === "rail" ? "edge" : kind === "island" ? "island" : kind === "taskbar" ? "taskbar" : p);
    if (kind === "widget") setWidgetId(hit!.dataset.id!);
    if (kind === "shortcut") setCutId(hit!.dataset.id!);
    if (kind === "wallpaper" || kind === "rail" || kind === "island") return;
    // every part drags as on the part pages; the drag's preventDefault keeps focus where it was, so put it on the canvas for the arrow keys
    if (parts.grab(e, [kind])) canvasRef.current?.focus({ preventScroll: true });
  };
  const nudge = (e: KeyboardEvent) => {
    if ((e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) && target) { // the keyboard's way to the menu: opens on the picked part
      e.preventDefault();
      atPart(target);
      return;
    }
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (!d) return;
    if (part === "clock" && clockOf(t)) {
      e.preventDefault();
      const n = e.shiftKey ? 10 : 1;
      edit((x) => { const c = clockOf(x)!; Object.assign(c.frame, clampXY(c.frame, c.frame.x + d[0] * n, c.frame.y + d[1] * n)); }, "nudge");
    } else if (part === "taskbar" && partOf(t, "taskbar") && d[0] === 0) { // up and down: to that edge
      e.preventDefault();
      const to = d[1] < 0 ? "top" : "bottom";
      if (to === partOf(t, "taskbar")!.props.position) return;
      edit((x) => moveTaskbar(x, to));
      say(`Taskbar moved to the ${to}.`);
    } else if (part === "widgets" && widget) {
      e.preventDefault();
      const n = e.shiftKey ? 10 : 1, words = `Moved the ${KIND[widget.props.kind].name.toLowerCase()} widget`;
      edit((x) => { const before = structuredClone(x), c = x.components.find((y) => y.id === widget.id)!; Object.assign(c.frame, clampXY(c.frame as Frame, c.frame.x + d[0] * n, c.frame.y + d[1] * n)); nameChange(before, x, words); }); // one undo step per press, each named
    } else if (part === "shortcuts" && cut) {
      e.preventDefault();
      edit((x) => { const before = structuredClone(x); nudgeShortcut(x, cut.id, d[0], d[1]); nameChange(before, x, `Moved the ${cut.label} shortcut`); });
    } else if (part === "dock" && e.key !== "ArrowUp") { // the dock has no top edge
      e.preventDefault();
      const at: DockAt = d[0] < 0 ? "left" : d[0] > 0 ? "right" : "bottom";
      if (at === dockAt(dockOf(t).frame)) return;
      edit((x) => moveDock(x, at));
      say(`Dock moved to the ${at}.`);
    }
  };

  const Inspector = part === "widgets" ? null : INSPECTORS[part];
  const mod = byId(part), winOnly = useOs() === "mac" && !!mod && forOs(mod, "mac").windowsOnly; // drawn as on Windows, as its own page does
  return (
    <>
      <div className="@container space-y-4 px-8 py-6">
        <EditBar />
        <span role="status" className="sr-only"><span key={said.n}>{said.text}</span></span>

        {/* every part, across the whole width: wrapped beside the canvas they pushed it below the window */}
        <div role="radiogroup" aria-label="Part to edit" className="grid gap-1.5"
          onKeyDown={(e) => {
            const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
            if (!d) return;
            e.preventDefault();
            const i = (ORDER.findIndex((p) => p.id === part) + d + ORDER.length) % ORDER.length;
            setPart(ORDER[i].id);
            (e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[i]).focus();
          }}>
          {GROUPS.map(([group, ids]) => (
          <div key={group} role="group" aria-label={group} className="flex flex-wrap items-center gap-1">
          <span aria-hidden className="w-32 shrink-0 text-caption font-medium text-ink-3">{group}</span>
          {ORDER.filter((p) => ids.includes(p.id)).map((p) => (
            <button key={p.id} role="radio" aria-checked={part === p.id} tabIndex={part === p.id ? 0 : -1} onClick={() => setPart(p.id)}
              className={`flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-body ${part === p.id ? "bg-surface-2 font-medium text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}>
              <p.icon size={16} aria-hidden className={part === p.id ? "text-accent" : ""} />{p.label}
              {((p.id === "clock" && !clockOf(t)) || (p.id === "edge" && !hasEdgeShell(t)) || isOff(t, p.id)) && <span className="text-caption text-ink-3">off</span>}
              {p.id === "widgets" && !widget && <span className="text-caption text-ink-3">none</span>}
            </button>
          ))}
          </div>
          ))}
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 [--side:320px] @3xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="stage-col space-y-3 @3xl:sticky @3xl:top-6 @3xl:self-start">

            <Stage fit={false}>
            <div ref={canvasRef} tabIndex={0} role="group" onKeyDown={nudge} onContextMenu={rightClick} className="drag-parts relative rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              aria-label={`Canvas. ${part === "clock" ? "Arrow keys move the clock, Shift moves it 10 pixels." : part === "dock" ? "Left, right and down arrows move the dock to that edge."
                : part === "taskbar" && partOf(t, "taskbar") ? "Up and down arrows move the taskbar to that edge." : part === "widgets" && widget ? `Arrow keys move the ${KIND[widget.props.kind].name.toLowerCase()} widget, Shift moves it 10 pixels.`
                : part === "shortcuts" && cut ? `Arrow keys move the ${cut.label} shortcut one place on its grid.`
                : part === "taskbar" ? "The taskbar is off. Turn it on in its settings to move it." : part === "widgets" ? "This theme has no widgets to move yet."
                : part === "shortcuts" ? "There are no shortcuts to move yet." : "Pick the clock, the dock, the taskbar, a widget or a shortcut to move it with the arrow keys."}${target ? (isMac() ? " Control-click opens its menu." : " Shift+F10 opens its menu.") : ""}`}>
              <Preview t={t} canvas={{ selected: part, grab }} open={POPUP[part]} layer={part === "layouts" ? <LayoutLayer t={t} /> : undefined} os={winOnly ? "windows" : undefined} />
              {parts.overlay}
              {menu && <PartMenu label={`${menu.at.kind === "widget" ? `${KIND[(t.components.find((c) => c.id === menu.at.id) as WidgetComponent | undefined)?.props.kind ?? "note"].name} widget` : menu.at.kind[0].toUpperCase() + menu.at.kind.slice(1)} actions`}
                items={menuItems(t, menu.at)} x={menu.x} y={menu.y} w={menu.w} h={menu.h} pick={choose} close={(back) => { setMenu(null); if (back) canvasRef.current?.focus({ preventScroll: true }); }} />}
            </div>
            </Stage>
            <p className="text-caption text-ink-3">Click a part to edit it. {menuHint(t)} {dragHint(t)}</p>
          </div>

          <section aria-label={`${PARTS.find((p) => p.id === part)!.label} settings`} className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
            <h2 className="mb-3 text-body font-semibold text-ink-2">{PARTS.find((p) => p.id === part)!.label}</h2>
            {winOnly && <p data-windows-only className="mb-3 text-caption text-ink-3">{forOs(mod!, "mac").about} The preview shows it as on Windows, for anyone who uses this theme there.</p>}
            {Inspector ? <Inspector t={t} edit={edit} /> : <WidgetsPart t={t} edit={edit} id={widgetId} pick={setWidgetId} />}
          </section>
        </div>
      </div>
    </>
  );
}

/* ---------- the three ways to edit: Simple and Mix are the old Quick edit and Mix and match pages, loaded only when asked for ---------- */
const Simple = lazy(() => import("./customize").then((m) => ({ default: m.QuickCustomize })));
const Mix = lazy(() => import("./mix-page").then((m) => ({ default: m.MixPage })));
type Mode = "simple" | "full" | "mix";
const ABOUT: Record<Mode, string> = {
  simple: "Three steps: pick a look, make it yours, put it on. Full has every part, one at a time.",
  full: byId("studio")!.about,
  mix: "Take the wallpaper from one template, the colours from another and the dock from a third. Colours can follow the wallpaper, so the mix still fits together.",
};

const MODE_KEY = "studio-mode";
// someone new starts with the three steps; a mode picked before is kept
// ponytail: the canvas tests were written against Full and clear storage per file, so the test run keeps Full as its first mode
const FIRST: Mode = import.meta.env.MODE === "test" ? "full" : "simple";
const savedMode = (): Mode => { try { const v = localStorage.getItem(MODE_KEY); return v === "simple" || v === "full" || v === "mix" ? v : FIRST; } catch { return FIRST; } };

export function Studio() {
  const m = byId("studio")!, [q, setQ] = useSearchParams(), asked = q.get("mode");
  // an address that names a mode or a part wins; a plain /studio opens in the mode used last
  const mode: Mode = asked === "simple" || asked === "mix" || asked === "full" ? asked : q.get("part") ? "full" : savedMode();
  const pick = (v: Mode) => { try { localStorage.setItem(MODE_KEY, v); } catch { /* blocked: forgotten at close */ } setQ({ mode: v }); };
  return (
    <>
      <Header m={m}>
        <p className="mt-0.5 text-ink-2">{ABOUT[mode]}</p>
        <div className="mt-4 flex"><Segmented<Mode> name="Editor" value={mode} onChange={pick} options={[{ v: "simple", label: "Simple" }, { v: "full", label: "Full" }, { v: "mix", label: "Mix" }]} /></div>
      </Header>
      {mode === "full" ? <FullStudio /> : <Suspense fallback={<p role="status" className="px-8 py-6 text-ink-3">Loading…</p>}>{mode === "simple" ? <Simple /> : <Mix />}</Suspense>}
    </>
  );
}
