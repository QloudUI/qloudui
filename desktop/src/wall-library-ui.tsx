import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { Bookmark, Check, Crown, Search, X } from "lucide-react";
import { ByUs } from "./by-us";
import { fxOf, fxWords } from "./live-fx";
import { LiveWall, useStillReason } from "./live-wall";
import { connected, useCommunity } from "./community";
import { OfferTag, offerWords } from "./offer-tag";
import { keepItem, offerOf, maySee, useOffer, useOwned, useOwnedHere, useWanted, wallKey } from "./owned";
import { LoadFailed, Loading } from "./pages";
import { PAY_SOON, PAYMENTS_READY } from "./premium";
import { setWallpaperTo, usePictures } from "./pictures";
import { Segmented, wallOf } from "./preview";
import { useDraft } from "./theme-state";
import { note } from "./things";
import { acrossFor, findWalls, gifSize, groupsOf, saveWall, SHAPES, shapeHere, shapeIn, shapeOf, SORTS, takeWall, cleanNow, useLarge, useSmall, useWalls, type Shape, type Wall } from "./wall-library";
/** A tile's picture: without our name on it for who is signed in (useSmall). */
export function Small({ w, ...img }: { w: Wall } & Omit<ComponentProps<"img">, "src">) {
  const at = useRef<HTMLImageElement>(null), [near, setNear] = useState(false);
  useEffect(() => { // the clean copy is fetched only for a tile coming into view
    const el = at.current; if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") return setNear(true);
    const o = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "400px" });
    o.observe(el); return () => o.disconnect();
  }, [near]);
  return <img ref={at} src={useSmall(w, near)} alt="" loading="lazy" {...img} />;
}

/** What each shape is for, and what to do with the file. */
const FOR: Record<Shape, string> = {
  windows: "Wide pictures for a Windows PC. Use now puts one on your theme; Download saves the file. GIFs can move on your desktop with the QloudUI app.",
  mac: "In the shape of a Mac's screen. Download one, then choose it in System Settings, Wallpaper. A Mac shows a GIF there as a still picture.",
  phone: "Tall pictures for your phone. Download one, then choose it in your phone's wallpaper settings. Open one to move the picture inside the shape.",
  profile: "Square pictures for your profile anywhere. Open one to move the picture inside the square. Not every app plays a GIF.",
};
const is4K = (w: Wall) => w.wide >= 3840;
/** paid: only the premium ones (true) or only the free ones (false). dated: with the day each went up, as on a profile. */
export type Only = { paid?: boolean; dated?: boolean };
/** The sections, then what people also look for across all of them. */
const FILTERS: readonly { v: string; label: string; is: (w: Wall) => boolean }[] = [...SORTS, { v: "4k", label: "4K", is: is4K }, { v: "3d", label: "3D", is: (w) => /\b3d\b/i.test(w.words) }, { v: "paid", label: "Premium", is: (w) => !!w.paid }];

/**
 * The wallpaper library: anyone can look, downloading takes a free account. It's in the Wallpaper page's settings (inCard), on Files, and as the Marketplace's Wallpapers shelf (market: the
 * Marketplace's own search, passed in). A section for each sort (images, GIFs), and inside it a shelf for each kind. One click puts a
 * picture on the theme, and Undo takes it back. In the Marketplace a click opens it large, and each has two buttons: Use now, and
 * Download, in the shape you want it: a Windows PC, a Mac, a phone or a profile picture.
 */
export function WallLibrary({ inCard, market, paid, dated }: { inCard?: boolean; market?: string } & Only) {
  const { walls: every, failed, load } = useWalls(), walls = paid === undefined ? every : every?.filter((w) => !!w.paid === paid), edit = useDraft((s) => s.edit), now = useDraft((s) => wallOf(s.draft)?.sha256), draft = useDraft((s) => s.draft), still = useStillReason();
  const [typed, setQ] = useState(""), [group, setGroup] = useState("All"), [shown, setShown] = useState(12), [sort, setSort] = useState("all"), [side, setSide] = useState<Shape>(shapeHere), [saving, setSaving] = useState<string[]>([]), [busy, setBusy] = useState(""), [said, setSaid] = useState(""), [over, setOver] = useState(""), [large, setLarge] = useState<Wall | null>(null);
  const opened = useRef(false), last = useRef(0), chips = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null), q = market ?? typed;
  const owned = useOwned(), premium = useCommunity((s) => !!s.me?.premium), offer = (w: Wall) => offerOf(owned, wallKey(w.id), premium, w.paid);
  const look = async (w: Wall, tile: HTMLElement) => { if (!(await maySee(`see ${w.name} large`)) || last.current < 0) return; from.current = tile; opened.current = true; setSaid(""); setLarge(w); };
  useOwnedHere();
  useEffect(() => { void load(); }, [load]);
  useEffect(() => () => { last.current = -1; }, []); // leaving the page drops a picture still on its way
  useEffect(() => { setShown(12); setSaid(""); }, [q, group, sort]);
  useEffect(() => { const to = shapeIn(q); if (to) setSide(to); }, [q]); // "anime for my phone" turns to Phone; the switch still works after
  useEffect(() => { last.current++; setBusy(""); }, [now]); // another wallpaper, also by Undo: a picture still on its way stays out
  useWanted((what) => setSaid(`You're signed in. Now you can ${what}. Press it again.`)); // on the Marketplace its bar says it first or this does, never both
  if (walls?.length === 0) return null; // nothing painted yet
  const all = walls ? findWalls(walls, q) : [], sorts = FILTERS.filter((s) => walls?.some(s.is)), only = sorts.find((s) => s.v === sort), matching = only ? all.filter(only.is) : all, kinds = groupsOf(matching), at = kinds.length === 1 ? kinds[0] : kinds.includes(group) ? group : "All"; // a search for anime is only anime
  const found = matching.filter((w) => at === "All" || w.group === at), browsing = at === "All" && !q.trim(), shape: Shape = market === undefined ? "windows" : side, few = browsing && !only;
  const seeSort = (v: string) => { setSort(v); requestAnimationFrame(() => document.querySelector<HTMLElement>('input[name="Sort of wallpaper"]:checked')?.focus()); };
  const see = (k: string) => { setGroup(k); chips.current?.querySelector<HTMLElement>(`[data-kind="${k}"]`)?.focus(); }; // "See all" goes away when pressed: the keyboard goes on from its shelf
  const tell = (text: string) => (market !== undefined && !opened.current ? note(text) : setSaid(text)); // from a card: in the bar at the bottom, as the top of the page may be far away
  const save = async (w: Wall, across?: number, still?: boolean) => {
    if (saving.includes(w.id)) return;
    setSaving((s) => [...s, w.id]);
    const here = !!(await usePictures.getState().blobOf(w.sha256)); // as saveWall: a picture already on this computer is never asked about
    if (here || !connected() || useCommunity.getState().me) tell(w.live && !still ? `Making the GIF of ${w.name}. It takes a few seconds.` : `Preparing ${w.name}.`); // a visitor is asked to sign in first: nothing is being prepared yet
    const text = await saveWall(w, shape, across, still);
    setSaving((s) => s.filter((x) => x !== w.id));
    if (last.current >= 0) tell(text);
  };
  const use = async (w: Wall) => {
    const mine = ++last.current; // also when it's the one in use: that takes back a click on another
    setBusy(""); setSaid("");
    if (w.sha256 === now) return;
    setBusy(w.id);
    const got = await takeWall(w);
    if (mine !== last.current) return; // another one was picked meanwhile
    setBusy("");
    if (typeof got === "string") return tell(got);
    if (wallOf(useDraft.getState().draft)?.sha256 !== now) return; // you chose another wallpaper while this one was loading
    edit((d) => setWallpaperTo(d, got));
    tell(`${w.name} is your wallpaper now.${usePictures.getState().persistent ? " It's kept with your pictures." : ""}`);
  };
  const row = shape === "phone" ? 5 : shape === "profile" ? 4 : 3, grid = `grid grid-cols-2 gap-x-3 gap-y-4 ${{ 3: "@xl:grid-cols-3", 4: "@xl:grid-cols-4", 5: "@xl:grid-cols-5" }[row]}`, tile = (w: Wall) => (
    <li key={w.id}>
      <button type="button" aria-pressed={market === undefined ? w.sha256 === now : undefined} aria-haspopup={market === undefined ? undefined : "dialog"} aria-busy={busy === w.id} title={w.name} aria-label={[w.name, w.live ? "GIF" : is4K(w) && shape === "windows" && "4K", offerWords(offer(w)), w.sha256 === now && "in use"].filter(Boolean).join(", ")} className="group block w-full rounded-lg text-left"
        onClick={(e) => (market === undefined ? void use(w) : void look(w, e.currentTarget))} onPointerEnter={() => setOver(w.id)} onPointerLeave={() => setOver("")} onFocus={() => setOver(w.id)} onBlur={() => setOver("")}>
        <span className={`relative block overflow-hidden rounded-lg border-2 ${w.sha256 === now ? "border-accent" : "border-transparent group-hover:border-line"}`} style={{ backgroundColor: w.colours[0], aspectRatio: shapeOf(shape).ratio }}>
          <Cut shape={shape} across={acrossFor(w, shape)}>
            <Small w={w} className="absolute inset-0 size-full object-cover" />
            {over === w.id && w.live && !still && <LiveWall t={draft} url={cleanNow(w)} scene={fxOf(w.live)} min={120} />}
          </Cut>
          {(busy === w.id || w.sha256 === now) && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-caption font-medium text-white">{busy === w.id ? "Loading…" : <><Check size={12} aria-hidden /> In use</>}</span>}
          <Marks w={w} shape={shape} />
          <OfferTag o={offer(w)} className="absolute right-2 top-2" />
        </span>
        <span className="mt-1 block truncate text-caption text-ink-2 group-hover:text-ink">{w.name}</span>
        {dated && w.added && <time dateTime={w.added} className="block text-caption text-ink-3">Posted {new Date(`${w.added}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</time>}
      </button>
      {market !== undefined && <><p className="truncate text-caption text-ink-3"><ByUs /></p><div className="mt-1.5 flex flex-wrap gap-1.5"><Two small w={w} shape={shape} closed={offer(w).is === "paid"} pay={() => tell(PAY_SOON(w.name))} inUse={w.sha256 === now} busy={busy === w.id} use={() => void use(w)} saving={saving.includes(w.id)} save={() => void save(w)} /></div></>}
    </li>
  );
  return (
    <section aria-labelledby="wall-library" className="@container space-y-3">
      <div>
        <h2 id="wall-library" className={inCard ? "text-body font-semibold text-ink-2" : "text-title font-semibold text-ink"}>{market === undefined ? "Wallpaper library" : "Wallpapers"}</h2>
        <p className="text-caption text-ink-2">Made for QloudUI with AI. {connected() && (market === undefined ? "Using one takes a free account. " : "Seeing one large, using it or downloading it takes a free account.")}{market === undefined ? "GIFs move in the preview, and in the Windows app they can move on your desktop too." : ""}</p>
      </div>
      {failed ? <LoadFailed retry={() => void load()}>The library couldn't be loaded. Check your connection.</LoadFailed> : !walls ? <Loading what="the library" /> : <>
        {market === undefined && <label className="flex h-9 items-center gap-2 rounded-lg border border-control bg-bg px-2.5 focus-within:border-accent">
          <Search size={14} aria-hidden className="shrink-0 text-ink-3" />
          <input type="search" value={typed} onChange={(e) => setQ(e.target.value)} aria-label="Search the library" placeholder="Anime, city, calm, green" className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-3" />
        </label>}
        {market !== undefined && <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Segmented name="Made for" value={side} options={SHAPES.map(({ v, label }) => ({ v, label }))} onChange={setSide} />
          <p className="text-caption text-ink-2">{FOR[side]}</p>
        </div>}
        {sorts.length > 1 && <div className="-mx-1 overflow-x-auto p-1" style={{ scrollbarWidth: "thin" }}><div className="w-max"><Segmented name="Sort of wallpaper" value={only?.v ?? "all"} options={[{ v: "all", label: `All ${all.length}` }, ...sorts.map((s) => ({ v: s.v, label: `${s.label} ${all.filter(s.is).length}` }))]} onChange={setSort} /></div></div>}
        {kinds.length > 1 && <div ref={chips} role="group" aria-label="Kinds of wallpaper" className="flex flex-wrap gap-1.5">
          {["All", ...kinds].map((x) => <button key={x} type="button" data-kind={x} aria-pressed={at === x} onClick={() => setGroup(x)}
            className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-caption text-ink-2 hover:text-ink aria-pressed:border-accent aria-pressed:text-ink">{x} <span className="text-ink-3">{x === "All" ? matching.length : matching.filter((w) => w.group === x).length}</span></button>)}
        </div>}
        <p role="status" className={`text-caption text-ink-2 ${said || !found.length ? "" : "sr-only"}`}>{said || (found.length ? `${found.length} wallpapers` : q.trim() ? `Nothing matches “${q.trim()}”${only ? ` in ${only.label}` : ""}. Try one word, like sea or night.` : `No ${only?.label} wallpapers here yet.`)}</p>
        {browsing && only ? kinds.map((k) => { const own = matching.filter((w) => w.group === k); return (
          <div key={k} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-label font-semibold text-ink">{k}</h3>
              {own.length > row && <button type="button" className="text-caption text-ink-2 underline-offset-2 hover:text-ink hover:underline" onClick={() => see(k)} aria-label={`See all ${own.length} in ${k}`}>See all {own.length}</button>}
            </div>
            <ul className={grid}>{own.slice(0, row).map(tile)}</ul>
          </div>
        ); }) : SORTS.map((s) => [s.label, found.filter(s.is), s.v] as const).map(([name, own, v]) => own.length > 0 && (
          <div key={name} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className={few ? "text-title font-semibold text-ink" : "text-label font-semibold text-ink"}>{at === "All" ? name : `${at}: ${name}`} <span className="font-normal text-ink-3">{own.length}</span></h3>
              {few && own.length > row * 2 && <button type="button" className="text-caption text-ink-2 underline-offset-2 hover:text-ink hover:underline" onClick={() => seeSort(v)} aria-label={`See all ${own.length} ${name}`}>See all {own.length}</button>}
            </div>
            <ul className={grid}>{own.slice(0, few ? row * 2 : shown).map(tile)}</ul>
            {!few && own.length > shown && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShown(shown + 24)}>Show more {name === "GIFs" ? name : name.toLowerCase()}</button>}
          </div>
        ))}
      </>}
      {large && <Large w={large} inUse={large.sha256 === now} busy={busy === large.id} said={said} use={() => void use(large)} close={() => { opened.current = false; setLarge(null); setSaid(""); from.current?.focus(); /* Safari doesn't by itself */ }} shape={shape} saving={saving.includes(large.id)} save={(across, still) => void save(large, across, still)} say={setSaid} />}
    </section>
  );
}

const Marks = ({ w, shape }: { w: Wall; shape: Shape }) => (w.live || is4K(w) ? <span className="absolute bottom-2 right-2 flex gap-1">{[w.live && "GIF", is4K(w) && !w.live && shape === "windows" && "4K"].filter(Boolean).map((x) => <span key={x as string} className="rounded-full bg-black/60 px-2 py-0.5 text-caption font-medium text-white">{x}</span>)}</span> : null);

/** A picture cut to a shape, as its download will be. What moves in it is drawn on the whole picture, so it's the whole one that sits behind the cut. */
function Cut({ shape, across, children }: { shape: Shape; across: number; children: ReactNode }) {
  const wide = Math.max(100, (16 / 9 / shapeOf(shape).ratio) * 100);
  return <span className="absolute inset-y-0 block" style={{ width: `${wide}%`, left: `${-(wide - 100) * across}%` }}>{children}</span>;
}

/** One picture, as large as the window allows and moving: use it, or download it. A phone's or a profile's cut can be moved first. */
function Large({ w, inUse, busy, said, use, close, shape, saving, save, say }: { w: Wall; inUse: boolean; busy: boolean; said: string; say: (s: string) => void; use: () => void; close: () => void; shape: Shape; saving: boolean; save: (across: number, still?: boolean) => void }) {
  const box = useRef<HTMLDialogElement>(null), draft = useDraft((s) => s.draft), [sharp, setSharp] = useState(false), [across, setAcross] = useState(acrossFor(w, shape)), big = useLarge(w), key = wallKey(w.id), offer = useOffer(key, w.paid), kept = useOwned((s) => !!s.kept[key]?.saved), closed = offer.is === "paid", fx = fxOf(w.live), ratio = shapeOf(shape).ratio, narrow = ratio <= 1;
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal?.(); }, []);
  return (
    <dialog ref={box} aria-labelledby="wall-large" onClose={close} onClick={(e) => { if (e.target === box.current) box.current.close(); }}
      className="m-auto overflow-auto rounded-2xl border border-line bg-bg p-0 text-ink backdrop:bg-black/70" style={{ width: narrow ? "min(440px, 94vw)" : `min(1100px, 94vw, ${Math.round(73 * ratio)}vh)` }}>
      <div className="relative mx-auto overflow-hidden" style={{ backgroundColor: w.colours[0], aspectRatio: ratio, width: narrow ? `min(100%, ${Math.round(62 * ratio)}vh)` : undefined }}>
        <Cut shape={shape} across={across}>
          <Small w={w} loading="eager" className="absolute inset-0 size-full object-cover" />
          {big && <img src={big} alt="" onLoad={() => setSharp(true)} className="absolute inset-0 size-full object-cover" style={{ opacity: sharp ? 1 : 0, transition: "opacity 200ms ease-out" }} />}
          {big && sharp && fx && <LiveWall t={draft} url={big} scene={fx} min={240} />}
        </Cut>
        <button type="button" aria-label="Close" onClick={() => box.current?.close()} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/60 text-white outline-none hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white"><X size={16} aria-hidden /></button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
        {narrow && <label className="flex w-full items-center gap-3 text-caption text-ink-2"><span className="shrink-0">Move the picture</span><input type="range" min={0} max={1} step={.01} value={across} onChange={(e) => setAcross(+e.target.value)} style={{ "--f": across } as CSSProperties} className="slider w-full" /></label>}
        <div className="min-w-0">
          <h3 id="wall-large" className="text-title font-semibold text-ink">{w.name}</h3>
          <p className="text-caption text-ink-3" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) box.current?.close(); }}><ByUs /></p>
          <p className="text-body text-ink-2">{[w.group, is4K(w) && shape === "windows" ? "4K" : "", fx ? fxWords(fx) : "Still picture."].filter(Boolean).join(". ").replace(/\.\./g, ".")}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <OfferTag o={offer} />
            <p className="text-caption text-ink-3">{offer.is === "owned" ? "Yours for good." : offer.is === "member" ? "Download it while you have Premium, and it stays yours after." : closed ? (PAYMENTS_READY ? "Free with Qloudy Premium." : "Buying Premium wallpapers opens soon. Save it for later.") : "Free to download in full. This is a smaller preview."}</p>
          </div>
          {w.live && <p className="text-caption text-ink-3">The GIF is {gifSize(shape).join(" × ")} pixels and loops.{is4K(w) && shape === "windows" ? " Use now and the still picture are the full 4K." : ""}</p>}
          <p role="status" className={`mt-1 text-caption text-ink ${said ? "" : "sr-only"}`}>{said}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Two w={w} shape={shape} closed={closed} pay={() => say(PAY_SOON(w.name))} inUse={inUse} busy={busy} use={use} saving={saving} save={() => save(across)} />
          {w.live && !closed && <button type="button" className="btn btn-ghost" aria-disabled={saving || undefined} onClick={() => save(across, true)}>Download as a still picture</button>}
          <button type="button" className="btn btn-ghost" aria-pressed={kept} onClick={() => void keepItem(w.name, key, !kept).then(say)}><Bookmark size={15} aria-hidden fill={kept ? "currentColor" : "none"} /> {kept ? "Saved in library" : "Save to library"}</button>
        </div>
      </div>
    </dialog>
  );
}

/** The two things to do with any wallpaper: put it on your theme now, or keep the file. While one is on its way it's only aria-disabled, so the keyboard keeps its place. On a Windows PC using it comes first; elsewhere, the file. */
function Two({ w, shape, closed, pay, inUse, busy, use, saving, save, small }: { w: Wall; shape: Shape; /** it has a price you haven't paid */ closed: boolean; pay: () => void; inUse: boolean; busy: boolean; use: () => void; saving: boolean; save: () => void; small?: boolean }) {
  const size = small ? "btn-sm min-w-fit flex-1" : "", first = shape === "windows";
  if (closed) return <button type="button" className={`btn btn-primary ${size}`} aria-label={`Payment required: ${w.name}`} onClick={pay}><Crown size={15} aria-hidden className="text-[#f2c14e]" /> Payment required</button>; // as on Qloudy Verse
  return (
    <>
      <button type="button" className={`btn ${size} ${first ? "btn-primary" : "btn-secondary"}`} disabled={closed} aria-disabled={busy || inUse || undefined} aria-label={`${busy ? "Loading" : inUse ? "In use" : "Use now"}: ${w.name}`} onClick={() => { if (!busy && !inUse) use(); }}>{busy ? "Loading…" : inUse ? "In use" : "Use now"}</button>
      <button type="button" className={`btn ${size} ${first ? "btn-secondary" : "btn-primary"}`} disabled={closed} aria-disabled={saving || undefined} aria-label={`${saving ? "Preparing" : "Download"}: ${w.name}`} onClick={save}>{saving ? "Preparing…" : "Download"}</button>
    </>
  );
}
