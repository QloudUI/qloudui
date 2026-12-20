import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { isTauri } from "@tauri-apps/api/core";
import { spectrumOf, stripOf } from "../../scripts/spectrum.mjs";
import { outside } from "./credits";
import type { Entry } from "./schema/catalogue";
import { smallOf, useWalls } from "./wall-library";

const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Qloudy Verse has a page for every section of the Marketplace (scripts/verse.mjs, PLACES; a test keeps the two the same). */
export const VERSE_AT: Partial<Record<Entry["kind"], string>> = { theme: "templates/", dock: "docks/", taskbar: "taskbars/", island: "islands/", start: "start-panels/", launcher: "launchers/", widget: "widgets/", plugin: "plugins/", cursor: "cursors/", wallpaper: "4k-wallpapers/" };
const verse = () => (isTauri() ? "https://qloudui.com/verse/" : "/verse/");
/** From a section here to its page there. */
export const VerseLink = ({ kind, what }: { kind: Entry["kind"]; what: string }) => VERSE_AT[kind] ? <a href={`${verse()}${VERSE_AT[kind]}`} onClick={outside} className="btn btn-secondary btn-sm shrink-0" aria-label={`${what} on Qloudy Verse`}>Open on Qloudy Verse <ArrowUpRight size={14} aria-hidden /></a> : null;

/** The Marketplace's way into Qloudy Verse (qloudui.com/verse): every wallpaper as one strip of its own colours, in rainbow order (scripts/spectrum.mjs,
 * the same band as the landing page's). One strip at a time opens to its picture: under the pointer, or on its own every few seconds while it's in view. */
export function VerseDoor() {
  const { walls, load } = useWalls(), band = useRef<HTMLDivElement>(null);
  useEffect(() => { void load().catch(() => {}); }, [load]);
  const list = useMemo(() => (walls ? spectrumOf(walls.filter((w) => !w.paid)) : []), [walls]); // Qloudy Verse has a page for every free picture
  const [open, setOpen] = useState(-1), near = useRef(false), seen = useRef(new Set<string>()); // seen: pictures that stay on their strip once loaded, so closing fades them out
  if (list[open]) seen.current.add(list[open].id);
  useEffect(() => { if (list.length && open < 0) setOpen(Math.floor(list.length / 3)); }, [list, open]);
  useEffect(() => {
    const el = band.current;
    if (!el || !list.length || reduced() || typeof IntersectionObserver === "undefined") return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => { if (!near.current && !reduced()) setOpen((i) => (i + 5) % list.length); }, 2800);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(timer); };
  }, [list.length]);
  const home = verse(), moving = list.filter((w) => w.live).length;
  return (
    <section aria-labelledby="verse-door-h" className="verse-door">
      <div className="verse-door-words">
        <h2 id="verse-door-h" className="text-title font-semibold text-ink">Qloudy Verse</h2>
        <p className="text-body text-ink-2">{list.length ? `All ${list.length} wallpapers, sorted by colour. ${moving} of them move. ` : ""}Search them with a picture of your own, like the ones you love and see what's trending this week.</p>
        <a className="btn btn-primary" href={home} onClick={outside}>Open Qloudy Verse <ArrowUpRight size={16} aria-hidden /></a>
      </div>
      {/* the same pictures are a press away in Qloudy Verse, so the strips aren't stops for the keyboard or a screen reader */}
      <div ref={band} className="verse-band" aria-hidden onPointerLeave={() => { near.current = false; }}>
        {list.map((w, i) => (
          <a key={w.id} href={`${home}${w.id}/`} tabIndex={-1} className={i === open ? "open" : undefined}
            style={{ "--g": stripOf(w), ...(seen.current.has(w.id) && { "--pic": `url("${smallOf(w)}")` }), "--x": `${Math.round(w.focus * 100)}%` } as React.CSSProperties}
            onPointerOver={(e) => { if (e.pointerType === "mouse") { near.current = true; setOpen(i); } }}
            onClick={(e) => { if (i !== open) { e.preventDefault(); setOpen(i); } else outside(e); }}><span>{w.name}</span></a>
        ))}
      </div>
    </section>
  );
}
