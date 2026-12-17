import { Link } from "react-router";
import { byId, forOs, REACH, reachHint } from "./modules";
import { Header } from "./pages";
import { useDraft } from "./theme-state";
import { Preview, Stage } from "./preview";
import { EditBar } from "./edit-bar";
import { INSPECTORS, type Edit } from "./studio";
import type { Popup } from "./shell-draw";
import { settleVersion, type Theme } from "./schema/theme";
import { isOff } from "./off-parts";
import { locate } from "./preview-motion";
import { canAnimate } from "./motion";
import { useMemo, useRef, type ReactNode } from "react";
import { Monitor } from "lucide-react";
import { useOs } from "./computer";
import { ScheduleSection } from "./wall-schedule-ui";
import { WallLibrary } from "./wall-library-ui";
import { DesktopSection } from "./wall-desktop";

/*
 * Pages for one part of the theme (Dock, Wallpaper, Widgets): a large preview and only that part's settings.
 * They edit the same draft as the Studio, with the same undo, redo and save, so nothing here is a second copy of anything.
 */
// add: switches the part on. While the theme goes without it, the preview tries it on, so you see it before you choose.
// `about` says what the page does today; the module list's own text describes the finished module
// onMac: what's different when the Dashboard says this is for a Mac. windowsOnly names what a Mac uses instead; its preview is then
// drawn as on Windows, where the part exists. notes replace the Windows notes there.
const DRAWN_AS: Record<string, string> = { windows: "window", desktop: "shortcut" }; // a part whose drawing (data-part) has another name than its page
export type OnMac = { windowsOnly?: string; notes?: string[] };
export function PartPage({ id, title, about, notes, Inspector, open, onMac, add }: { id: string; title: string; about: string; notes: string[]; Inspector: (p: { t: Theme; edit: Edit }) => ReactNode; open?: Popup; onMac?: OnMac; add?: (edit: Edit) => void }) {
  const m = byId(id)!, t = useDraft((s) => s.draft), edit = useDraft((s) => s.edit);
  const box = useRef<HTMLDivElement>(null), off = !!add && isOff(t, id);
  const worn = useMemo(() => { let d = t; if (off) add!((fn) => { d = structuredClone(t); fn(d); settleVersion(d); }); return d; }, [t, off]); // eslint-disable-line react-hooks/exhaustive-deps -- add is a new function each render, and always does the same
  const put = () => {
    add!(edit);
    requestAnimationFrame(() => { // the button is gone: its place is the part's own switch, and a ring shows where the part landed
      box.current?.querySelector<HTMLElement>('section [role="switch"]')?.focus({ preventScroll: true });
      const fig = box.current?.querySelector<HTMLElement>("figure");
      if (canAnimate(fig)) locate(fig!, DRAWN_AS[id] ?? id);
    });
  };
  const mac = useOs() === "mac", winOnly = mac && onMac?.windowsOnly, shown = mac && onMac?.notes ? onMac.notes : notes;
  return (
    <>
      <Header m={m}>
        <p className="mt-0.5 text-ink-2">{about}</p>
      </Header>
      <div className="@container space-y-4 px-8 py-6">
        <EditBar />
        <div ref={box} className="grid grid-cols-[minmax(0,1fr)] gap-6 @3xl:grid-cols-[minmax(0,1fr)_360px]">
          <div data-trying={off ? id : undefined} className="stage-col @3xl:sticky @3xl:top-6 @3xl:self-start">
            <Stage trying={off ? { theme: worn, add: put } : undefined}><Preview t={worn} open={open} os={winOnly ? "windows" : undefined} /></Stage>
          </div>
          {/* settings straight after the preview, notes after them: on one column the switch isn't a screen further down */}
          <div className="space-y-3">
            {winOnly && (
              <p data-windows-only className="flex gap-2.5 rounded-xl border border-line bg-surface-2 px-4 py-3 text-body text-ink-2">
                <Monitor size={15} aria-hidden className="mt-0.5 shrink-0 text-accent" />
                <span><span className="font-semibold text-ink">Windows only.</span> {onMac!.windowsOnly} The preview shows it as on Windows, for anyone who uses this theme there.</span>
              </p>
            )}
            <section aria-label={`${title} settings`} className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
              <h2 className="mb-3 text-body font-semibold text-ink-2">{title}</h2>
              <Inspector t={t} edit={edit} />
            </section>
            <ul className="space-y-1 text-caption text-ink-3">
              {(() => { const os = mac && !winOnly ? "mac" : "windows", reach = forOs(m, os).reach; // a Windows-only page reads as on Windows
                return <li><span className="font-medium text-ink-2">{REACH[reach].label}.</span> {reachHint(reach, os)}</li>; })()}
              {shown.map((n) => <li key={n}>{n}</li>)}
              <li><Link to="/studio" className="text-accent underline underline-offset-2">Open the Studio</Link> to edit every part on one canvas.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

export const DockPage = () => (
  <PartPage id="dock" Inspector={INSPECTORS.dock} title="Dock"
    onMac={{ notes: ["On a Mac, QloudUI draws its own dock and doesn't replace Apple's, which hides while yours is up and comes back after. Its apps are the ones in Apple's Dock, plus any you add in Studio. The preview draws a Mac dock in Apple's glass, where your theme says and at its icon size, to show how the desktop fits around it."] }} about="The app's own dock: where it sits, icon size, gap from the edge, auto-hide and colours." notes={["Growing icons only shows in View full size. The space between icons needs a newer theme format, so it isn't here yet."]} />
);

// the time-of-day settings and this PC's own live on this page only; the Studio's wallpaper settings stay as they were
const WallpaperSettings = (p: { t: Theme; edit: Edit }) => <><INSPECTORS.wallpaper {...p} /><div className="mt-4 border-t border-line pt-4"><WallLibrary inCard /></div><DesktopSection t={p.t} /><ScheduleSection /></>;
export const WallpaperPage = () => (
  <PartPage id="wallpaper" Inspector={WallpaperSettings} title="Wallpaper" about="The picture behind your desktop and how it fills the screen."
    onMac={{ notes: ["The picture goes on every screen. A different one for each works on Windows only."] }}
    notes={["The theme's picture goes on every screen. With more than one connected, the QloudUI app lets you pick another picture here for each of the others."]} />
);

