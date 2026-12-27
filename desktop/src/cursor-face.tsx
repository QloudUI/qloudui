import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { packOf, SHAPES, type CursorShape, type PackId } from "./cursor-packs";
import { liven } from "./cursor-live";
import { lookKey, mayTake } from "./owned";
import { note, type Thing } from "./things";
import { first } from "./moments";
import { isPremiumCursor } from "./schema/catalogue";
import "./cursors.css";

/** The five shapes that say what a pack is like, the arrow largest. */
const HERO: CursorShape[] = ["arrow", "link", "busy", "text", "move"];
const back = (pack: PackId) => `linear-gradient(135deg, ${packOf(pack).back.join(", ")})`;
function useLive(pack: PackId) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => liven(box.current!, pack), [pack]);
  return box;
}

/** A pack as a picture. Put the mouse on it and your own pointer becomes the pack. */
export function CursorFace({ pack }: { pack: PackId }) {
  return <div ref={useLive(pack)} aria-hidden className="cursor-face" style={{ background: back(pack) }}>{HERO.map((s) => <canvas key={s} data-shape={s} />)}</div>;
}

/** All 17 shapes of a pack, moving as they will on Windows, to try with your own mouse. */
export function CursorBoard({ pack }: { pack: PackId }) {
  return (
    <section aria-labelledby="try-cursor-h">
      <h2 id="try-cursor-h" className="text-title font-semibold text-ink">All 17 shapes</h2>
      <p className="mb-3 mt-0.5 max-w-[70ch] text-body text-ink-2">With a mouse, point at a shape and your pointer becomes it.</p>
      <div ref={useLive(pack)} className="cursor-board" style={{ background: back(pack) }}>
        <ul>{SHAPES.map(([s, , name]) => <li key={s} data-shape={s}><canvas data-shape={s} aria-hidden /><span>{name}</span></li>)}</ul>
      </div>
    </section>
  );
}

/** The files, for Windows without the app. */
export function CursorFiles({ t, pack }: { t: Thing; pack: PackId }) {
  const [part, setPart] = useState<number | null>(null), { name } = packOf(pack);
  const press = async () => {
    if (part !== null) return;
    const no = await mayTake(name, lookKey(t.id), isPremiumCursor(t.id));
    if (no) return note(no);
    setPart(0);
    try { await (await import("./cursor-here")).savePack(pack, setPart); note(`${name} is downloaded`, "Unzip it, then right-click install.inf and choose Install."); first("download"); }
    catch (e) { note(`${name} didn't download`, e instanceof Error ? e.message : String(e)); }
    setPart(null);
  };
  return <button type="button" className="btn btn-secondary" aria-disabled={part !== null} onClick={() => void press()}><Download size={15} aria-hidden /> {part === null ? "Download for Windows" : `Making the files, ${Math.round(part * 100)}%`}</button>;
}
