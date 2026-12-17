import { useEffect, useRef, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { fxOf, fxWords } from "./live-fx";
import { LiveWall, useStillReason } from "./live-wall";
import { LoadFailed, Loading } from "./pages";
import { setWallpaperTo, usePictures } from "./pictures";
import { wallOf } from "./preview";
import { useDraft } from "./theme-state";
import { findWalls, fullOf, groupsOf, inGroup, smallOf, takeWall, useWalls, type Wall } from "./wall-library";

const is4K = (w: Wall) => w.wide >= 3840;

/**
 * The free wallpaper library, in the Wallpaper page's settings (inCard), on Files, and as the Marketplace's Wallpapers shelf (market: the
 * Marketplace's own search, passed in). One click puts a picture on the theme; in the Marketplace it opens large first. Undo takes it back.
 */
export function WallLibrary({ inCard, market }: { inCard?: boolean; market?: string }) {
  const { walls, failed, load } = useWalls(), edit = useDraft((s) => s.edit), now = useDraft((s) => wallOf(s.draft)?.sha256), draft = useDraft((s) => s.draft), still = useStillReason();
  const [typed, setQ] = useState(""), [group, setGroup] = useState("All"), [shown, setShown] = useState(12), [busy, setBusy] = useState(""), [said, setSaid] = useState(""), [over, setOver] = useState(""), [large, setLarge] = useState<Wall | null>(null);
  const last = useRef(0), q = market ?? typed;
  useEffect(() => { void load(); }, [load]);
  useEffect(() => () => { last.current = -1; }, []); // leaving the page drops a picture still on its way
  useEffect(() => { setShown(12); setSaid(""); }, [q, group]);
  useEffect(() => { last.current++; setBusy(""); }, [now]); // another wallpaper, also by Undo: a picture still on its way stays out
  if (walls?.length === 0) return null; // nothing painted yet
  const matching = walls ? findWalls(walls, q) : [], found = matching.filter((w) => inGroup(w, group));
  const use = async (w: Wall) => {
    const mine = ++last.current; // also when it's the one in use: that takes back a click on another
    setBusy(""); setSaid("");
    if (w.sha256 === now) return;
    setBusy(w.id);
    const got = await takeWall(w);
    if (mine !== last.current) return; // another one was picked meanwhile
    setBusy("");
    if (typeof got === "string") return setSaid(got);
    if (wallOf(useDraft.getState().draft)?.sha256 !== now) return; // you chose another wallpaper while this one was loading
    edit((d) => setWallpaperTo(d, got));
    setSaid(`${w.name} is your wallpaper now.${usePictures.getState().persistent ? " It's kept with your pictures." : ""}`);
  };
  return (
    <section aria-labelledby="wall-library" className="@container space-y-3">
      <div>
        <h2 id="wall-library" className={inCard ? "text-body font-semibold text-ink-2" : "text-title font-semibold text-ink"}>{market === undefined ? "Free library" : "Wallpapers"}</h2>
        <p className="text-caption text-ink-2">Made for QloudUI with AI. Free to use, no account needed. The ones marked Live move in the preview, and in the Windows app they can move on your desktop too.</p>
      </div>
      {failed ? <LoadFailed retry={() => void load()}>The library couldn't be loaded. Check your connection.</LoadFailed> : !walls ? <Loading what="the library" /> : <>
        {market === undefined && <label className="flex h-9 items-center gap-2 rounded-lg border border-control bg-bg px-2.5 focus-within:border-accent">
          <Search size={14} aria-hidden className="shrink-0 text-ink-3" />
          <input type="search" value={typed} onChange={(e) => setQ(e.target.value)} aria-label="Search the library" placeholder="Anime, city, calm, green" className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-3" />
        </label>}
        <div role="group" aria-label="Kinds of wallpaper" className="flex flex-wrap gap-1.5">
          {groupsOf(walls).map((x) => <button key={x} type="button" aria-pressed={group === x} onClick={() => setGroup(x)}
            className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-caption text-ink-2 hover:text-ink aria-pressed:border-accent aria-pressed:text-ink">{x} <span className="text-ink-3">{matching.filter((w) => inGroup(w, x)).length}</span></button>)}
        </div>
        <p role="status" className={`text-caption text-ink-2 ${said || !found.length ? "" : "sr-only"}`}>{said || (found.length ? `${found.length} wallpapers` : matching.length ? `No ${group} wallpaper matches “${q.trim()}”. All has ${matching.length}.` : `Nothing matches “${q.trim()}”. Try one word, like sea or night.`)}</p>
        <ul className={`grid grid-cols-2 gap-3 @xl:grid-cols-3 ${market === undefined ? "@4xl:grid-cols-4" : "gap-y-4"}`}>
          {found.slice(0, shown).map((w) => (
            <li key={w.id}>
              <button type="button" aria-pressed={market === undefined ? w.sha256 === now : undefined} aria-haspopup={market === undefined ? undefined : "dialog"} aria-busy={busy === w.id} title={w.name} aria-label={[w.name, w.live && "live", is4K(w) && "4K", w.sha256 === now && "in use"].filter(Boolean).join(", ")} className="group block w-full rounded-lg text-left"
                onClick={() => (market === undefined ? void use(w) : setLarge(w))} onPointerEnter={() => setOver(w.id)} onPointerLeave={() => setOver("")} onFocus={() => setOver(w.id)} onBlur={() => setOver("")}>
                <span className={`relative block overflow-hidden rounded-lg border-2 ${w.sha256 === now ? "border-accent" : "border-transparent group-hover:border-line"}`}>
                  <img src={smallOf(w)} alt="" loading="lazy" style={{ backgroundColor: w.colours[0] }} className="aspect-video w-full object-cover" />
                  {over === w.id && w.live && !still && <LiveWall t={draft} url={smallOf(w)} scene={fxOf(w.live)} min={120} />}
                  {(busy === w.id || w.sha256 === now) && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-caption font-medium text-white">{busy === w.id ? "Loading…" : <><Check size={12} aria-hidden /> In use</>}</span>}
                  <Marks w={w} />
                </span>
                <span className="mt-1 block truncate text-caption text-ink-2 group-hover:text-ink">{w.name}</span>
              </button>
            </li>
          ))}
        </ul>
        {found.length > shown && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShown(shown + 24)}>Show more</button>}
      </>}
      {large && <Large w={large} inUse={large.sha256 === now} busy={busy === large.id} said={said} use={() => void use(large)} close={() => { setLarge(null); setSaid(""); }} />}
    </section>
  );
}

const Marks = ({ w }: { w: Wall }) => (w.live || is4K(w) ? <span className="absolute bottom-2 right-2 flex gap-1">{[w.live && "Live", is4K(w) && "4K"].filter(Boolean).map((x) => <span key={x as string} className="rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white">{x}</span>)}</span> : null);

/** One picture, as large as the window allows and moving, before it goes on your theme. */
function Large({ w, inUse, busy, said, use, close }: { w: Wall; inUse: boolean; busy: boolean; said: string; use: () => void; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null), draft = useDraft((s) => s.draft), [sharp, setSharp] = useState(false), fx = fxOf(w.live);
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal?.(); }, []);
  return (
    <dialog ref={box} aria-labelledby="wall-large" onClose={close} onClick={(e) => { if (e.target === box.current) box.current.close(); }}
      className="m-auto w-[min(1100px,94vw,130vh)] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/70">
      <div className="relative aspect-video" style={{ backgroundColor: w.colours[0] }}>
        <img src={smallOf(w)} alt="" className="absolute inset-0 size-full object-cover" />
        <img src={fullOf(w)} alt="" onLoad={() => setSharp(true)} className="absolute inset-0 size-full object-cover" style={{ opacity: sharp ? 1 : 0, transition: "opacity 200ms ease-out" }} />
        {sharp && fx && <LiveWall t={draft} url={fullOf(w)} scene={fx} min={240} />}
        <button type="button" aria-label="Close" onClick={() => box.current?.close()} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/60 text-white outline-none hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white"><X size={16} aria-hidden /></button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
        <div className="min-w-0">
          <h3 id="wall-large" className="text-title font-semibold text-ink">{w.name}</h3>
          <p className="text-body text-ink-2">{[w.group, is4K(w) ? "4K" : "", fx ? fxWords(fx) : "Still picture."].filter(Boolean).join(". ").replace(/\.\./g, ".")}</p>
          <p role="status" className={`mt-1 text-caption text-ink ${said ? "" : "sr-only"}`}>{said}</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={busy || inUse} onClick={use}>{busy ? "Loading…" : inUse ? "In use" : "Use as wallpaper"}</button>
      </div>
    </dialog>
  );
}
