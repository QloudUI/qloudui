import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Download, Search, X } from "lucide-react";
import { ByUs } from "./by-us";
import { isMac } from "./keys";
import { fxOf, fxWords } from "./live-fx";
import { LiveWall, useStillReason } from "./live-wall";
import { connected, useCommunity } from "./community";
import { OfferTag, offerWords } from "./offer-tag";
import { keepItem, offerOf, maySee, useOffer, useOwned, useOwnedHere, useWanted, wallKey } from "./owned";
import { LoadFailed, Loading } from "./pages";
import { PAYMENTS_READY } from "./premium";
import { setWallpaperTo, usePictures } from "./pictures";
import { Segmented, wallOf } from "./preview";
import { useDraft } from "./theme-state";
import { findWalls, groupsOf, osIn, saveWall, smallOf, takeWall, useLarge, useWalls, type Wall } from "./wall-library";

const is4K = (w: Wall) => w.wide >= 3840;
/** The sorts of picture people look for, across all the shelves. */
const SORTS = { all: ["All", () => true], live: ["Live", (w) => !!w.live], "4k": ["4K", is4K], "3d": ["3D", (w) => /\b3d\b/i.test(w.words)], paid: ["Paid", (w) => !!w.paid] } as const satisfies Record<string, readonly [string, (w: Wall) => boolean]>;
type Sort = keyof typeof SORTS;

/**
 * The wallpaper library: anyone can look, downloading takes a free account. It's in the Wallpaper page's settings (inCard), on Files, and as the Marketplace's Wallpapers shelf (market: the
 * Marketplace's own search, passed in). Shelves by kind, and inside each the live ones and the normal ones. One click puts a picture on the
 * theme; in the Marketplace it opens large first, and there is a Mac side with the same pictures in a Mac's shape. Undo takes it back.
 */
export function WallLibrary({ inCard, market }: { inCard?: boolean; market?: string }) {
  const { walls, failed, load } = useWalls(), edit = useDraft((s) => s.edit), now = useDraft((s) => wallOf(s.draft)?.sha256), draft = useDraft((s) => s.draft), still = useStillReason();
  const [typed, setQ] = useState(""), [group, setGroup] = useState("All"), [shown, setShown] = useState(12), [side, setSide] = useState<"windows" | "mac">(isMac() ? "mac" : "windows"), [busy, setBusy] = useState(""), [said, setSaid] = useState(""), [over, setOver] = useState(""), [sort, setSort] = useState<Sort>("all"), [large, setLarge] = useState<Wall | null>(null);
  const last = useRef(0), chips = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null), q = market ?? typed;
  const owned = useOwned(), premium = useCommunity((s) => !!s.me?.premium), offer = (w: Wall) => offerOf(owned, wallKey(w.id), premium, w.paid);
  const look = async (w: Wall, tile: HTMLElement) => { if (!(await maySee(`see ${w.name} large`))) return; from.current = tile; setLarge(w); };
  useOwnedHere();
  useEffect(() => { void load(); }, [load]);
  useEffect(() => () => { last.current = -1; }, []); // leaving the page drops a picture still on its way
  useEffect(() => { setShown(12); setSaid(""); }, [q, group, sort]);
  useEffect(() => { const os = osIn(q); if (os) setSide(os); }, [q]); // "anime for mac" turns to the Mac side; the switch still works after
  useEffect(() => { last.current++; setBusy(""); }, [now]); // another wallpaper, also by Undo: a picture still on its way stays out
  useWanted((what) => setSaid(`You're signed in. Now you can ${what}. Press it again.`)); // on the Marketplace its bar says it first or this does, never both
  if (walls?.length === 0) return null; // nothing painted yet
  const fits = walls ? findWalls(walls, q) : [], sorts = (Object.keys(SORTS) as Sort[]).filter((s) => walls?.some(SORTS[s][1])), matching = fits.filter(SORTS[sort][1]), kinds = groupsOf(matching), at = kinds.length === 1 ? kinds[0] : kinds.includes(group) ? group : "All"; // a search for anime is only anime
  const found = matching.filter((w) => at === "All" || w.group === at), browsing = at === "All" && !q.trim(), mac = market !== undefined && side === "mac";
  const see = (k: string) => { setGroup(k); chips.current?.querySelector<HTMLElement>(`[data-kind="${k}"]`)?.focus(); }; // "See all" goes away when pressed: the keyboard goes on from its shelf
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
  const grid = "grid grid-cols-2 gap-x-3 gap-y-4 @xl:grid-cols-3", tile = (w: Wall) => (
    <li key={w.id}>
      <button type="button" aria-pressed={market === undefined ? w.sha256 === now : undefined} aria-haspopup={market === undefined ? undefined : "dialog"} aria-busy={busy === w.id} title={w.name} aria-label={[w.name, w.live && "live", is4K(w) && "4K", offerWords(offer(w)), w.sha256 === now && "in use"].filter(Boolean).join(", ")} className="group block w-full rounded-lg text-left"
        onClick={(e) => (market === undefined ? void use(w) : void look(w, e.currentTarget))} onPointerEnter={() => setOver(w.id)} onPointerLeave={() => setOver("")} onFocus={() => setOver(w.id)} onBlur={() => setOver("")}>
        <span className={`relative block overflow-hidden rounded-lg border-2 ${w.sha256 === now ? "border-accent" : "border-transparent group-hover:border-line"}`}>
          <img src={smallOf(w)} alt="" loading="lazy" style={{ backgroundColor: w.colours[0] }} className={`${mac ? "aspect-[16/10]" : "aspect-video"} w-full object-cover`} />
          {over === w.id && w.live && !still && <LiveWall t={draft} url={smallOf(w)} scene={fxOf(w.live)} min={120} />}
          {(busy === w.id || w.sha256 === now) && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-caption font-medium text-white">{busy === w.id ? "Loading…" : <><Check size={12} aria-hidden /> In use</>}</span>}
          <Marks w={w} />
          <OfferTag o={offer(w)} className="absolute right-2 top-2" />
        </span>
        <span className="mt-1 block truncate text-caption text-ink-2 group-hover:text-ink">{w.name}</span>
      </button>
      {market !== undefined && <p className="truncate text-caption text-ink-3"><ByUs /></p>}
    </li>
  );
  return (
    <section aria-labelledby="wall-library" className="@container space-y-3">
      <div>
        <h2 id="wall-library" className={inCard ? "text-body font-semibold text-ink-2" : "text-title font-semibold text-ink"}>{market === undefined ? "Wallpaper library" : "Wallpapers"}</h2>
        <p className="text-caption text-ink-2">Made for QloudUI with AI. {connected() && (market === undefined ? "Using one takes a free account. " : "Seeing one large, using it or downloading it takes a free account. ")}The ones marked Live move in the preview, and in the Windows app they can move on your desktop too.</p>
      </div>
      {failed ? <LoadFailed retry={() => void load()}>The library couldn't be loaded. Check your connection.</LoadFailed> : !walls ? <Loading what="the library" /> : <>
        {market === undefined && <label className="flex h-9 items-center gap-2 rounded-lg border border-control bg-bg px-2.5 focus-within:border-accent">
          <Search size={14} aria-hidden className="shrink-0 text-ink-3" />
          <input type="search" value={typed} onChange={(e) => setQ(e.target.value)} aria-label="Search the library" placeholder="Anime, city, calm, green" className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-3" />
        </label>}
        {market !== undefined && <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Segmented name="Computer" value={mac ? "mac" : "windows"} options={[{ v: "windows", label: "Windows" }, { v: "mac", label: "Mac" }]} onChange={setSide} />
          <p className="text-caption text-ink-2">{mac ? "In the shape of a Mac's screen. Download one, then choose it in System Settings, Wallpaper. Live ones move here and stay still on a Mac's desktop." : "Wide pictures for a Windows PC. Live ones can move on your desktop with the QloudUI app."}</p>
        </div>}
        {sorts.length > 1 && <div className="-mx-1 overflow-x-auto p-1" style={{ scrollbarWidth: "thin" }}><div className="w-max"><Segmented name="Sort of wallpaper" value={sort} options={sorts.map((s) => ({ v: s, label: `${SORTS[s][0]} ${fits.filter(SORTS[s][1]).length}` }))} onChange={setSort} /></div></div>}
        {kinds.length > 1 && <div ref={chips} role="group" aria-label="Kinds of wallpaper" className="flex flex-wrap gap-1.5">
          {["All", ...kinds].map((x) => <button key={x} type="button" data-kind={x} aria-pressed={at === x} onClick={() => setGroup(x)}
            className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-caption text-ink-2 hover:text-ink aria-pressed:border-accent aria-pressed:text-ink">{x} <span className="text-ink-3">{x === "All" ? matching.length : matching.filter((w) => w.group === x).length}</span></button>)}
        </div>}
        <p role="status" className={`text-caption text-ink-2 ${said || !found.length ? "" : "sr-only"}`}>{said || (found.length ? `${found.length} wallpapers` : q.trim() ? `Nothing matches “${q.trim()}”${sort === "all" ? "" : ` in ${SORTS[sort][0]}`}. Try one word, like sea or night.` : `No ${SORTS[sort][0]} wallpapers here yet.`)}</p>
        {browsing ? kinds.map((k) => { const own = matching.filter((w) => w.group === k); return (
          <div key={k} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-label font-semibold text-ink">{k}</h3>
              {own.length > 3 && <button type="button" className="text-caption text-ink-2 underline-offset-2 hover:text-ink hover:underline" onClick={() => see(k)} aria-label={`See all ${own.length} in ${k}`}>See all {own.length}</button>}
            </div>
            <ul className={`${grid} @xl:[&>li:nth-child(4)]:hidden`}>{own.slice(0, 4).map(tile)}</ul>
          </div>
        ); }) : [["Live wallpapers", found.filter((w) => w.live)] as const, ["Normal wallpapers", found.filter((w) => !w.live)] as const].map(([name, own]) => own.length > 0 && (
          <div key={name} className="space-y-2">
            <h3 className="text-label font-semibold text-ink">{at === "All" ? name : `${at}: ${name.toLowerCase()}`} <span className="font-normal text-ink-3">{own.length}</span></h3>
            <ul className={grid}>{own.slice(0, shown).map(tile)}</ul>
            {own.length > shown && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShown(shown + 24)}>Show more {name.toLowerCase()}</button>}
          </div>
        ))}
      </>}
      {large && <Large w={large} inUse={large.sha256 === now} busy={busy === large.id} said={said} use={() => void use(large)} close={() => { setLarge(null); setSaid(""); from.current?.focus(); /* Safari doesn't by itself */ }} mac={mac} say={setSaid} />}
    </section>
  );
}

const Marks = ({ w }: { w: Wall }) => (w.live || is4K(w) ? <span className="absolute bottom-2 right-2 flex gap-1">{[w.live && "Live", is4K(w) && "4K"].filter(Boolean).map((x) => <span key={x as string} className="rounded-full bg-black/60 px-2 py-0.5 text-caption font-medium text-white">{x}</span>)}</span> : null);

/** One picture, as large as the window allows and moving, before it goes on your theme. */
function Large({ w, inUse, busy, said, use, close, mac, say }: { w: Wall; inUse: boolean; busy: boolean; said: string; use: () => void; close: () => void; mac: boolean; say: (s: string) => void }) {
  const [saving, setSaving] = useState(false), key = wallKey(w.id), offer = useOffer(key, w.paid), kept = useOwned((s) => !!s.kept[key]?.saved), closed = offer.is === "paid";
  const save = async () => { setSaving(true); say(""); say(await saveWall(w, mac)); setSaving(false); };
  const box = useRef<HTMLDialogElement>(null), draft = useDraft((s) => s.draft), [sharp, setSharp] = useState(false), big = useLarge(w), fx = fxOf(w.live);
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal?.(); }, []);
  return (
    <dialog ref={box} aria-labelledby="wall-large" onClose={close} onClick={(e) => { if (e.target === box.current) box.current.close(); }}
      className={`m-auto ${mac ? "w-[min(1100px,94vw,112vh)]" : "w-[min(1100px,94vw,130vh)]"} overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/70`}>
      <div className={`relative ${mac ? "aspect-[16/10]" : "aspect-video"}`} style={{ backgroundColor: w.colours[0] }}>
        {big && <img src={big} alt="" onLoad={() => setSharp(true)} className="absolute inset-0 size-full object-cover" style={{ opacity: sharp ? 1 : 0, transition: "opacity 200ms ease-out" }} />}
        {sharp && fx && <LiveWall t={draft} url={big} scene={fx} min={240} />}
        <button type="button" aria-label="Close" onClick={() => box.current?.close()} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/60 text-white outline-none hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white"><X size={16} aria-hidden /></button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
        <div className="min-w-0">
          <h3 id="wall-large" className="text-title font-semibold text-ink">{w.name}</h3>
          <p className="text-caption text-ink-3" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) box.current?.close(); }}><ByUs /></p>
          <p className="text-body text-ink-2">{[w.group, is4K(w) ? "4K" : "", fx ? fxWords(fx) : "Still picture."].filter(Boolean).join(". ").replace(/\.\./g, ".")}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <OfferTag o={offer} />
            <p className="text-caption text-ink-3">{offer.is === "owned" ? "Yours for good." : offer.is === "member" ? "Download it while you have Premium, and it stays yours after." : closed ? (PAYMENTS_READY ? "Free with Qloudy Premium." : "You can't get this one yet: buying and Qloudy Premium aren't open. Save it for later.") : "Free to download in full. This is a smaller preview."}</p>
          </div>
          <p role="status" className={`mt-1 text-caption text-ink ${said ? "" : "sr-only"}`}>{said}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" disabled={busy || inUse || closed} onClick={use}>{busy ? "Loading…" : inUse ? "In use" : mac ? "Use in my theme" : "Use as wallpaper"}</button>
          <button type="button" className="btn btn-secondary" disabled={saving || closed} onClick={() => void save()}><Download size={15} aria-hidden /> {saving ? "Preparing…" : mac ? "Download for Mac" : "Download to my computer"}</button>
          <button type="button" className="btn btn-secondary" aria-pressed={kept} onClick={() => void keepItem(w.name, key, !kept).then(say)}><Bookmark size={15} aria-hidden fill={kept ? "currentColor" : "none"} /> {kept ? "Saved in library" : "Save to library"}</button>
        </div>
      </div>
    </dialog>
  );
}
