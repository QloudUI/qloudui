import { useEffect, useRef, useState, type DragEvent } from "react";
import { useSearchParams } from "react-router";
import { Check, ImagePlus, Timer, Undo2 } from "lucide-react";
import { screenPixels } from "./dock-fit";
import { photoDesktops, type PhotoLook } from "./photo-desktops";
import { assetOf, pictureUrl, setWallpaperTo, usePictures } from "./pictures";
import { AS_SHIPPED } from "./premium-stage";
import { Preview } from "./preview";
import { freeId, useLibrary } from "./library";
import { reduced } from "./motion";
import { templateById, useDraft } from "./theme-state";
import { useTrial } from "./trial";
import type { Theme } from "./schema/theme";

/** Drop a photo, get three whole desktops in its colours (photo-desktops.ts). The photo joins your own pictures on this computer.
 *  /dashboard?photo brings you straight here: the landing page links to it. */
export function PhotoStart() {
  const [looks, setLooks] = useState<PhotoLook[] | null>(null), [busy, setBusy] = useState(false), [over, setOver] = useState(false), [said, setSaid] = useState(""), [worn, setWorn] = useState<Theme | null>(null), draft = useDraft((s) => s.draft);
  const box = useRef<HTMLElement>(null), file = useRef<HTMLInputElement>(null), title = useRef<HTMLHeadingElement>(null), trip = useRef(0);
  const asked = useSearchParams()[0].has("photo");
  useEffect(() => { if (asked) { box.current?.scrollIntoView?.({ block: "center", behavior: reduced() ? "auto" : "smooth" }); title.current?.focus({ preventScroll: true }); } }, [asked]);

  const take = async (f: File | undefined) => {
    if (!f) return;
    const mine = ++trip.current;
    setBusy(true); setSaid("");
    const { lines, added, already } = await usePictures.getState().add([f]), sha = added[0] ?? already[0], p = usePictures.getState().items.find((x) => x.sha256 === sha);
    const photo = p && assetOf(p), t = structuredClone(templateById("study-os"));
    if (photo) setWallpaperTo(t, photo);
    const px = photo ? await screenPixels(t, pictureUrl(photo), true).catch(() => null) : null;
    if (mine !== trip.current) return; // another photo came in meanwhile
    setBusy(false);
    if (!photo || !px) return setSaid(photo ? "This photo's colours couldn't be read. Try another one." : lines.join(" "));
    setLooks(photoDesktops(photo, px)); setSaid("Three desktops are ready.");
  };
  // its own id each time, so saving it never goes over one you kept before
  const wear = (l: PhotoLook) => { const t = structuredClone(l.theme); t.metadata.id = freeId(t.metadata.name, useLibrary.getState().items.map((s) => s.id)); useDraft.getState().open(l.base, t); };
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); void take([...e.dataTransfer.files].find((f) => f.type.startsWith("image/")) ?? e.dataTransfer.files[0]); };

  return (
    <section ref={box} aria-labelledby="photo-h" aria-busy={busy || undefined} data-photo-start={looks ? "open" : ""}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }} onDrop={drop}
      className={`rounded-xl border bg-surface p-5 shadow-[var(--edge)] ${over ? "border-accent-fill outline-2 outline-dashed outline-accent-fill -outline-offset-8" : "border-line"}`}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <h2 id="photo-h" ref={title} tabIndex={-1} className="font-display text-[19px] font-semibold tracking-tight text-ink outline-none">{over ? "Drop it here" : "Start from your own photo"}</h2>
          <p className="mt-0.5 max-w-prose text-body text-ink-2">Pick one you love and get three whole desktops in its colours. The photo stays on this computer.</p>
        </div>
        <button type="button" onClick={() => file.current?.click()} disabled={busy} className={`btn ${looks ? "btn-secondary" : "btn-primary"}`}><ImagePlus size={14} aria-hidden /> {busy ? "Reading its colours…" : looks ? "Choose another photo" : "Choose a photo"}</button>
        <input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp" aria-label="Photo to start from" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <p role="status" className={said && (!looks || said !== "Three desktops are ready.") ? "mt-3 text-body text-ink-2" : "sr-only"}>{said}</p>
      {worn && worn === draft && <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={() => { useDraft.getState().back(); setWorn(null); setSaid("Your last theme is back."); title.current?.focus(); }}><Undo2 size={13} aria-hidden /> Undo</button>}
      {looks && (
        <ul className="mt-4 grid gap-4 @2xl:grid-cols-3">
          {looks.map((l) => (
            <li key={`${l.id}-${l.theme.designTokens.color.accent}`} data-photo-look={l.id} className="swap-in min-w-0">
              <div aria-hidden><Preview t={l.theme} looks={AS_SHIPPED} /></div>
              <h3 className="mt-2 text-body font-medium text-ink">{l.name}, {l.dark ? "dark" : "light"}</h3>
              <p className="text-caption text-ink-3">{l.about}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary btn-sm" aria-label={`Try ${l.name} full size`} onClick={() => useTrial.getState().start(l.theme.metadata.name, () => wear(l))}><Timer size={13} aria-hidden /> Try it</button>
                <button type="button" className="btn btn-secondary btn-sm" aria-label={`Use ${l.name}`} onClick={() => { wear(l); setWorn(useDraft.getState().draft); setSaid(`${l.theme.metadata.name} is your theme now.`); }}><Check size={13} aria-hidden /> Use this</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
