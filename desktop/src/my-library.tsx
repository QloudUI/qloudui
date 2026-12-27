import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { BookmarkX, Download, HardDriveDownload, Bookmark } from "lucide-react";
import { source } from "./catalogue";
import { communityOf, type Listed } from "./community";
import { OfferTag } from "./offer-tag";
import { ThemeStill } from "./premium-stage";
import { wearPremium } from "./premium-themes";
import { isPremiumCursor } from "./schema/catalogue";
import { PREMIUM_TEMPLATES, type Theme } from "./schema/theme";
import { keepItem, loadOwned, lookKey, offerOf, themeKey, useOffer, useOwned, useOwnedHere, wallKey } from "./owned";
import { MarketBar } from "./market-bar";
import { Empty, Loading, LoadFailed } from "./pages";
import { setWallpaperTo } from "./pictures";
import { Segmented, wallOf } from "./preview";
import { useDraft } from "./theme-state";
import { ThingCard } from "./thing-card";
import { PayButton } from "./subscribe";
import { note, official, shared, type Thing } from "./things";
import { saveWall, shapeHere, takeWall, useWalls, type Wall } from "./wall-library";
import { Small } from "./wall-library-ui";

/*
 * Your library, on your profile: what you own (downloaded from the Marketplace, yours for good), what you saved for later, and what you
 * uploaded. It's kept with your account, so it's the same on every computer. Only you see it. What's on this computer is in
 * Marketplace, Downloaded.
 */
type Tab = "owned" | "saved" | "uploaded";

function WallCard({ w, saved }: { w: Wall; saved: boolean }) {
  const offer = useOffer(wallKey(w.id), w.paid), on = useDraft((s) => wallOf(s.draft)?.sha256 === w.sha256), [busy, setBusy] = useState(""), closed = offer.is === "paid";
  const use = async () => {
    setBusy("use"); const got = await takeWall(w); setBusy("");
    if (typeof got === "string") return note(got);
    useDraft.getState().edit((d) => setWallpaperTo(d, got)); note(`${w.name} is your wallpaper now.`);
  };
  const save = async () => { setBusy("save"); const said = await saveWall(w, shapeHere()); setBusy(""); note(said); };
  return (
    <li data-wall={w.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--edge)]">
      <div className="relative"><Small w={w} className="aspect-video w-full object-cover" style={{ backgroundColor: w.colours[0] }} /><OfferTag o={offer} className="absolute right-2 top-2" /></div>
      <div className="flex flex-1 flex-col gap-2 border-t border-line p-3">
        <div className="min-w-0"><h3 className="truncate text-label font-semibold text-ink">{w.name}</h3><p className="text-caption text-ink-3">{["Wallpaper", w.group, w.live && "Live", w.wide >= 3840 && "4K"].filter(Boolean).join(", ")}</p></div>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          {closed ? <PayButton name={w.name} item={wallKey(w.id)} say={note} art={<Small w={w} className="aspect-video w-full object-cover" />} className="btn-primary btn-sm" /> : <>
          <button type="button" className="btn btn-primary btn-sm" aria-label={`Use ${w.name}`} disabled={on || !!busy} onClick={() => void use()}>{on ? "In use" : busy === "use" ? "Loading…" : "Use"}</button>
          <button type="button" className="btn btn-secondary btn-sm" aria-label={`Download ${w.name} to my computer`} disabled={!!busy} onClick={() => void save()}><Download size={14} aria-hidden /> {busy === "save" ? "Preparing…" : "Download"}</button></>}
          {saved && <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label={`Take ${w.name} off Saved`} title="Take off Saved" onClick={() => void keepItem(w.name, wallKey(w.id), false).then((t) => note(t))}><BookmarkX size={15} aria-hidden /></button>}
        </div>
      </div>
    </li>
  );
}

/** A Premium theme that's yours, such as a present from the New Year countdown. */
function ThemeCard({ t }: { t: Theme }) {
  const { id, name } = t.metadata;
  return (
    <li data-theme-item={id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--edge)]">
      <div aria-hidden><ThemeStill t={t} /></div>
      <div className="flex flex-1 flex-col gap-2 border-t border-line p-3">
        <div className="min-w-0"><h3 className="truncate text-label font-semibold text-ink">{name}</h3><p className="text-caption text-ink-3">Premium theme, yours to keep</p></div>
        <button type="button" className="btn btn-primary btn-sm mt-auto self-start" aria-label={`Use ${name}`} onClick={() => { wearPremium(t); note(`${name} is your theme now. Undo brings the last one back.`); }}>Use</button>
      </div>
    </li>
  );
}

/** `uploaded`: what you published, as the profile shows it. */
export function MyLibrary({ uploaded, n }: { uploaded: ReactNode; n: number | null }) {
  useOwnedHere();
  const [tab, setTab] = useState<Tab>("owned"), { kept, prices, state } = useOwned(), { walls, failed, load } = useWalls();
  const [looks, setLooks] = useState<Thing[]>([]), [theirs, setTheirs] = useState<{ owned: Listed[] | string; saved: Listed[] | string } | null>(null);
  const read = useCallback(() => { setTheirs(null); void Promise.all([communityOf("installs"), communityOf("saves")]).then(([owned, saved]) => setTheirs({ owned, saved })); }, []);
  useEffect(read, [read]);
  useEffect(() => { void load(); source.list().then((l) => setLooks(l.map((e) => official(e))), () => {}); }, [load]);
  const lists = useMemo(() => {
    const of = (which: "owned" | "saved") => {
      const has = (key: string, paid?: boolean) => (which === "owned" ? offerOf({ kept, prices }, key, false, paid).is === "owned" : !!kept[key]?.saved), when = (key: string) => kept[key]?.got_at ?? "", people = theirs?.[which];
      return {
        walls: (walls ?? []).filter((w) => has(wallKey(w.id), w.paid)).sort((a, b) => when(wallKey(b.id)).localeCompare(when(wallKey(a.id)))),
        things: [...looks.filter((t) => has(lookKey(t.id), isPremiumCursor(t.id))), ...(Array.isArray(people) ? people.map(shared) : [])],
        themes: PREMIUM_TEMPLATES.filter((t) => has(themeKey(t.metadata.id), true)),
        bad: typeof people === "string" ? people : "",
      };
    };
    return { owned: of("owned"), saved: of("saved") };
  }, [kept, prices, walls, looks, theirs]);
  const count = (t: "owned" | "saved") => lists[t].themes.length + lists[t].walls.length + lists[t].things.length, at = tab === "uploaded" ? null : lists[tab], waiting = state === "idle" || !theirs || (!walls && !failed), broken = state === "failed" || failed || at?.bad;
  return (
    <section aria-labelledby="lib-h" className="min-w-0">
      <h2 id="lib-h" className="text-title font-semibold text-ink">Your library</h2>
      <div className="my-3"><Segmented name="Library" value={tab} onChange={setTab} options={[{ v: "owned", label: waiting ? "Owned" : `Owned ${count("owned")}` }, { v: "saved", label: waiting ? "Saved" : `Saved ${count("saved")}` }, { v: "uploaded", label: n === null ? "Uploaded" : `Uploaded ${n}` }]} /></div>
      {!at ? uploaded : <>
        <p className="mb-4 text-body text-ink-2">{tab === "owned" ? "What you downloaded from the Marketplace. It stays yours, also after Premium ends, and you can download it again on any computer. What someone else made can't be published again as it is." : "For later. Saving keeps it in this list; it's yours once you download it. Only you see this."}</p>
        {broken && <div className="mb-4"><LoadFailed retry={() => { void loadOwned(); void load(); read(); }}>Part of your library couldn't be loaded. Check your connection.</LoadFailed></div>}
        {waiting ? <Loading what="your library" /> : at.themes.length + at.walls.length + at.things.length > 0 ? <ul className="theme-grid">{at.themes.map((t) => <ThemeCard key={t.metadata.id} t={t} />)}{at.walls.map((w) => <WallCard key={w.id} w={w} saved={tab === "saved"} />)}{at.things.map((t) => <ThingCard key={t.id} t={t} chip />)}</ul>
          : !broken && <Empty icon={tab === "owned" ? HardDriveDownload : Bookmark} title={tab === "owned" ? "Nothing here yet" : "Nothing saved yet"} action={<Link to="/market?kind=wallpaper" className="btn btn-primary btn-sm">Browse wallpapers</Link>}>{tab === "owned" ? "Download something from the Marketplace and it's listed here for good." : "Press Save to library on something you like."}</Empty>}
        <p className="mt-4 text-body text-ink-2">What's on this computer is in <Link to="/market/downloaded" className="text-accent underline">Downloaded</Link>.</p>
        <MarketBar />
      </>}
    </section>
  );
}
