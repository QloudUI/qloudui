import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { EASE_OUT } from "./motion";
import { useWanted } from "./owned";
import { Picture, To } from "./thing-card";
import { note, use, useHave, useNote, type Thing } from "./things";

/*
 * What just happened on the Marketplace, at the bottom of the window, so it's seen from anywhere on a long page. After a download it
 * shows the thing itself, how many you have of its kind, and the two next steps. It waits while you point at it or tab into it.
 */
function Next({ t, done }: { t: Thing; done: () => void }) {
  const { on } = useHave(t), [busy, setBusy] = useState(false);
  const now = async () => { if (busy) return; setBusy(true); const r = await use(t); setBusy(false); note(r.say); };
  return (
    <span className="flex shrink-0 flex-wrap gap-2">
      {!on && <button type="button" className="btn btn-primary btn-sm" aria-disabled={busy} onClick={() => void now()}>{busy ? "Working…" : t.kind === "plugin" ? "Turn on now" : "Use now"}</button>}
      <To to="/market/downloaded" className="btn btn-secondary btn-sm" onClick={done}>See Downloaded</To>
    </span>
  );
}

export function MarketBar() {
  const { title, text, thing, n } = useNote(), [shown, setShown] = useState(false);
  const first = useRef(n), timer = useRef<ReturnType<typeof setTimeout>>(undefined), held = useRef(false), box = useRef<HTMLDivElement>(null);
  const soon = () => { clearTimeout(timer.current); if (!held.current) timer.current = setTimeout(() => setShown(false), useNote.getState().thing ? 9000 : 7000); };
  useEffect(() => { if (n === first.current) return; first.current = -1; setShown(true); soon(); }, [n]); // a note from the page before stays there
  useEffect(() => () => clearTimeout(timer.current), []);
  useWanted((what) => note("You're signed in", `Now you can ${what}. Press it again.`));
  const hold = (on: boolean) => { held.current = on; if (on) clearTimeout(timer.current); else soon(); };
  const close = () => { held.current = false; clearTimeout(timer.current); setShown(false); };
  const up = shown && !!title;
  return (
    <>
      <p role="status" className="sr-only"><span key={n}>{first.current === n ? "" : `${title} ${text}`}</span></p>
      <div ref={box} data-market-bar={up || undefined} onPointerEnter={() => hold(true)} onPointerLeave={() => hold(false)} onFocus={() => hold(true)} onBlur={() => hold(false)} onKeyDown={(e) => { if (e.key === "Escape") close(); }}
        className="market-bar fixed inset-x-0 z-30 mx-auto flex w-fit max-w-[min(42rem,calc(100vw-2rem))] items-center gap-3 rounded-2xl border border-line bg-bg p-2.5 pl-3 text-body text-ink shadow-2xl"
        style={{ opacity: up ? 1 : 0, transform: up ? "none" : "translateY(10px)", visibility: up ? "visible" : "hidden", transition: `opacity 200ms ${EASE_OUT}, transform 260ms ${EASE_OUT}, bottom 260ms ${EASE_OUT}, visibility 0s linear ${up ? "0s" : "260ms"}` }}>
        {thing && <span aria-hidden className="block w-24 shrink-0 overflow-hidden rounded-lg border border-line max-sm:w-16"><Picture key={thing.id} t={thing} /></span>}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
          <div className="min-w-[10rem] flex-1"><p className="font-semibold [overflow-wrap:anywhere]">{title}</p>{text && <p className="text-ink-2 [overflow-wrap:anywhere]">{text}</p>}</div>
          {thing && <Next key={thing.id} t={thing} done={close} />}
        </div>
        <button type="button" className="btn btn-ghost btn-sm btn-icon shrink-0 self-start" aria-label="Close this note" onClick={close}><X size={14} aria-hidden /></button>
      </div>
    </>
  );
}
