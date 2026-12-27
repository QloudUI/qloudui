import { useEffect, useRef, type ComponentType, type ReactNode } from "react";
import { Link, useLocation, useParams } from "react-router";
import { ChevronRight, MonitorUp, PenLine, Search } from "lucide-react";
import { byId, forOs, REACH, reachHint, type Module } from "./modules";
import { useOs } from "./computer";
import { Cloud } from "./cloud";
import { Qloudy, useLate } from "./qloudy";
import { useOnline } from "./moments";
import { macApp, offerApp } from "./get-app";
import { isTauri } from "@tauri-apps/api/core";

/** What is kept and how it reaches Windows. One sentence, the same on every page that says it (View full size points at it). */
export const APPLY_LATER = "Your theme is saved on this computer. Apply to my PC puts it on your desktop with the QloudUI app, and View full size shows it at the size of this window.";
export const APPLY_LATER_MAC = "Your theme is saved on this computer. Apply to my Mac sets its wallpaper and light or dark with the QloudUI app, and View full size shows it at the size of this window.";

/** Every part Studio edits, named by its own page's id. Studio is the one place to edit; a part's page links into it with ?part=. */
export const STUDIO_PARTS = ["wallpaper", "dock", "clock", "taskbar", "launcher", "start", "tray", "notifications", "island", "widgets", "desktop", "shortcuts", "edge", "motion",
  "windows", "layouts", "cursor", "sounds", "system", "shared"] as const;
export type Part = (typeof STUDIO_PARTS)[number];
export const isPart = (id: string | null | undefined): id is Part => (STUDIO_PARTS as readonly string[]).includes(id ?? "");

/** A page's title. stand-in: the same look while the page itself loads, kept from screen readers because it isn't the page yet. */
export function Header({ m, children, standIn }: { m: Module; children?: ReactNode; standIn?: boolean }) {
  const Title = standIn ? "p" : "h1", os = useOs();
  return (
    <header aria-hidden={standIn || undefined} className="px-8 pt-[calc(36px-var(--bar)/2)] [&>p]:mt-1 [&>p]:min-h-[2lh] [&>p]:max-w-[64ch] [&>p]:text-title [&>p]:leading-[1.5] [&>p]:text-ink-2">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 sm:flex-nowrap">
        <Title tabIndex={standIn ? undefined : -1} className="font-display text-[34px] font-bold leading-[1.1] tracking-[-0.025em] focus:outline-none">{forOs(m, os).name}</Title>
        <div className="flex flex-wrap gap-2 sm:shrink-0 sm:justify-end">
          {isPart(m.id) && (standIn ? <span className={EDIT_LOOK}><PenLine size={14} aria-hidden /> Edit in Studio</span>
            : <Link to={`/studio?part=${m.id}`} className={EDIT_LOOK}><PenLine size={14} aria-hidden /> Edit in Studio</Link>)}
          <PreviewChip standIn={standIn} />
        </div>
      </div>
      {children}
    </header>
  );
}

const EDIT_LOOK = "btn btn-secondary btn-sm mt-1 shrink-0";

/** The same corner of every page header: the way to Apply, named for the computer picked. The sentence lives here once. */
function PreviewChip({ standIn }: { standIn?: boolean }) {
  const mac = useOs() === "mac" && (!isTauri() || macApp()), here = useLocation().pathname === "/apply";
  const why = <p id="apply-why" className="sr-only">{mac ? APPLY_LATER_MAC : APPLY_LATER}</p>;
  if (here) return why;
  const look = "btn btn-primary btn-sm mt-1 shrink-0", label = <><MonitorUp size={14} aria-hidden /> {mac ? "Apply to my Mac" : "Apply to my PC"}</>;
  if (standIn) return <span className={look}>{label}</span>;
  return <><Link to="/apply" className={look} aria-haspopup={isTauri() ? undefined : "dialog"} onClick={offerApp}>{label}</Link>{why}</>;
}

function ReachBadge({ m }: { m: Module }) {
  const os = useOs(), reach = forOs(m, os).reach, r = REACH[reach];
  return (
    <span title={reachHint(reach, os)} className="inline-flex items-center rounded-full border border-line px-2 py-0.5 text-caption font-medium text-ink-2">
      {r.label}
    </span>
  );
}

export const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
    <h2 className="mb-3 text-body font-semibold text-ink-2">{title}</h2>
    {children}
  </section>
);

/** Details most people never need, one press away and still found by the browser's search. */
export const Fold = ({ label, children }: { label: string; children: ReactNode }) => (
  <details className="group border-t border-line pt-3">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md py-0.5 text-body text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
      {label}<ChevronRight size={15} aria-hidden className="shrink-0 text-ink-3 transition-transform duration-150 group-open:rotate-90" />
    </summary>
    <div className="mt-3">{children}</div>
  </details>
);

/** An empty list: what goes here, how to add the first one, and the one button that does it. */
export function Empty({ icon: Icon, title, children, action }: { icon: ComponentType<{ size?: number; "aria-hidden"?: boolean; className?: string }>; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="naps flex flex-col items-center gap-2 rounded-xl border border-line bg-surface px-6 py-8 text-center shadow-[var(--edge)]">
      <span className="relative mb-1"><Cloud className="size-24" /><span className="absolute right-1 bottom-2 grid size-8 place-items-center rounded-full border border-line bg-bg text-ink-2"><Icon size={16} aria-hidden /></span></span>
      <h3 className="text-title font-semibold text-ink">{title}</h3>
      <p className="max-w-[44ch] text-body text-ink-2">{children}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Something still arriving: one quiet line, announced once to screen readers. After a second Qloudy waits with you, and after eight it says so. */
export function Loading({ what }: { what: string }) {
  const late = useLate();
  return <div className="flex min-h-10 items-center gap-2.5"><p role="status" className="text-body text-ink-2">{`Loading ${what}…`}{late && " It's slower than usual, but it's still coming."}</p><Qloudy is="wait" className="q-late size-10" /></div>;
}

/** Something that didn't arrive: what went wrong in plain words, and the one button that tries again. When the connection comes back it tries by itself. */
export function LoadFailed({ children, retry }: { children: ReactNode; retry: () => void }) {
  const online = useOnline(), again = useRef(retry);
  useEffect(() => { again.current = retry; });
  useEffect(() => { const f = () => again.current(); addEventListener("online", f); return () => removeEventListener("online", f); }, []);
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-[var(--edge)]">
      <Qloudy key={online ? "no" : "off"} is={online ? "no" : "off"} className="size-12" />
      <p className="min-w-0 flex-1 basis-56 text-body text-ink [overflow-wrap:anywhere]">{online ? children : "You're offline. This comes back by itself when your connection does."}</p>
      <button type="button" className="btn btn-secondary btn-sm" onClick={retry}>Try again</button>
    </div>
  );
}

/* ---------- a module that is not built yet: say what it will do, show no fake controls ---------- */
/** An address that isn't a page: say so, keep the address, and point at the two ways out. */
export function NotFound() {
  return (
    <header className="px-8 pb-6 pt-[calc(36px-var(--bar)/2)]">
      <h1 tabIndex={-1} className="font-display text-[34px] font-bold leading-[1.1] tracking-[-0.025em] focus:outline-none">This page isn't here</h1>
      <p className="mt-2 max-w-[64ch] text-title leading-[1.5] text-ink-2">The address may be old or mistyped. Go back to the Dashboard, or search for the page you want.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/dashboard" className="btn btn-primary btn-sm">Go to the Dashboard</Link>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => dispatchEvent(new Event("open-palette"))}><Search size={14} aria-hidden /> Find a page</button>
      </div>
    </header>
  );
}

export function ModulePage() {
  const m = byId(useParams().id), os = useOs();
  if (!m) return <NotFound />;
  return (
    <>
      <Header m={m}>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <ReachBadge m={m} />
        </div>
      </Header>
      <div className="max-w-2xl space-y-4 px-8 py-6">
        <p className="text-title leading-relaxed text-ink">{forOs(m, os).about}</p>
        <p className="text-body text-ink-3">{reachHint(forOs(m, os).reach, os)}</p>
        <p className="rounded-md border border-line bg-surface-2 px-4 py-3 text-body text-ink-2">
          Coming soon. This page only describes the feature, so nothing here changes your theme.
        </p>
      </div>
    </>
  );
}
