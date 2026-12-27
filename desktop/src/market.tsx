import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, NavLink, useSearchParams } from "react-router";
import { Bookmark, HardDriveDownload, Search, Store, Trash2, Upload } from "lucide-react";
import { byId } from "./modules";
import { Empty, Header, Loading, LoadFailed } from "./pages";
import { isOn, useCatalogue } from "./catalogue-store";
import { useLibrary } from "./library";
import { useDraft } from "./theme-state";
import { useWallPacks } from "./wallpapers";
import { MarketBar } from "./market-bar";
import { Segmented } from "./preview";
import { PART_NAME } from "./inside";
import { ALL, CATEGORIES, FILTER_PARTS, SORTS, type Filter } from "./market-facts";
import { Catalogue, SHELVES, type Community, type Pages } from "./shelf";
import { KindChip, MadeBy, MainButton, pageOf, Picture, ThingCard } from "./thing-card";
import { downloads, found, note, remove, shared, useDownloadCount, useHave, type Kind, type Thing } from "./things";
import { ToolsPanel } from "./tools-panel";
import { connected, listThemes, PAGE, takeDown, useCommunity, type Listed } from "./community";

/*
 * The Marketplace: Discover (shelf.tsx), Downloaded (what's on this computer) and Publish (publish.tsx). Looking needs no account.
 */
/** Said when this copy of QloudUI has no server address: the page explains, and nothing else changes. */
export const NotConnected = () => (
  <Empty icon={Store} title="The community isn't reachable from this copy">
    This copy of QloudUI isn't set up with its server's address, so it can't show or publish themes. Everything else works as usual.
  </Empty>
);

/** The shelf and search you last had open in Discover, for the way back from a thing's own page. */
export const place = { now: "" };

/** The Marketplace's three places, under its title. */
export function MarketNav() {
  const n = useDownloadCount();
  return (
    <nav aria-label="Marketplace" className="market-nav">
      <NavLink to="/market" end><Store size={15} aria-hidden /> Discover</NavLink>
      <NavLink to="/market/downloaded"><HardDriveDownload size={15} aria-hidden /> Downloaded <span className="kind-n">{n}</span></NavLink>
      <NavLink to="/market/publish"><Upload size={15} aria-hidden /> Publish</NavLink>
    </nav>
  );
}
export const MarketFrame = ({ children }: { children: ReactNode }) => <><Header m={byId("market")!}><p>{byId("market")!.about}</p></Header><div className="@container max-w-6xl space-y-6 px-8 pt-6 pb-24"><MarketNav />{children}</div></>;

/** Published things as cards, on a profile and on Publish. Your own get Take down. `lead` makes the first one big, `mine={false}` leaves out Take down. */
export function ThemeGrid({ list, empty, onChange, lead, mine = true }: { list: Listed[] | string | null; empty: ReactNode; onChange: () => void; lead?: boolean; mine?: boolean }) {
  const me = useCommunity((s) => s.me), [busy, setBusy] = useState("");
  if (list === null) return <Loading what="themes" />;
  if (typeof list === "string") return <LoadFailed retry={onChange}>{list}</LoadFailed>;
  const down = async (t: Listed) => {
    if (busy || !confirm(`Take ${t.name} off the Marketplace? People who downloaded it keep their copy.`)) return;
    setBusy(t.id); const text = await takeDown(t); setBusy(""); note(text); onChange();
  };
  return (
    <>
      {!list.length ? empty : (
        <ul className="theme-grid" data-lead={(lead && list.length > 2) || undefined}>
          {list.map((t) => <ThingCard key={t.id} t={shared(t)} chip more={mine && me?.id === t.owner && <button type="button" className="btn btn-secondary btn-sm" aria-disabled={!!busy} aria-label={`Take down ${t.name}`} onClick={() => void down(t)}>{busy === t.id ? "Working…" : "Take down"}</button>} />)}
        </ul>
      )}
      <MarketBar />
    </>
  );
}

/** The sidebar's Plugins page: the Plugins shelf on its own, with the settings plugins use. */
export function PluginsPage() {
  const m = byId("plugins")!;
  return <><Header m={m} /><div className="@container max-w-6xl space-y-6 px-8 py-6 pb-24"><Catalogue only="plugin" /><ToolsPanel /></div></>;
}

const FIELD = "mt-1 block h-10 w-full rounded-md border border-control bg-bg px-2.5 text-body text-ink outline-none focus:border-accent";
const NAMED = (o: Record<string, string>, none: string): [string, string][] => [["", none], ...Object.entries(o)];
/** Sort and narrow down what the community made. The server does it, so it looks through all of it, not only what's on the page. */
function Filters({ by, set, me }: { by: Filter; set: (f: Filter) => void; me: boolean }) {
  const pick = (label: string, k: keyof Filter, options: [string, string][]) => (
    <label className="block min-w-0 text-caption text-ink-2">{label}
      <select value={by[k]} onChange={(e) => set({ ...by, [k]: e.target.value })} className={`${FIELD} sm:w-auto`}>{options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select>
    </label>
  );
  return (
    <div className="mb-4 grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap">
      {pick("Sort by", "sort", Object.entries(SORTS).filter(([k]) => me || k !== "saved"))}
      {pick("Style", "category", NAMED(CATEGORIES, "Any style"))}
      {pick("Made for", "os", [["", "Any computer"], ["windows", "Windows"], ["mac", "Mac"]])}
      {pick("Changes the", "part", [["", "Any part"], ...FILTER_PARTS.map((p): [string, string] => [p, PART_NAME[p]])])}
      {(by.category || by.os || by.part) && <button type="button" className="btn btn-ghost btn-sm mb-1 justify-self-start" onClick={() => set({ ...ALL, sort: by.sort })}>Clear filters</button>}
    </div>
  );
}

/** What the community published, a page at a time. `on`: ask for it at all. */
function usePages(by: Filter, on: boolean, none: ReactNode): Pages {
  const [list, setList] = useState<Listed[] | string | null>(null), [end, setEnd] = useState(false), [more, setMore] = useState({ busy: false, say: "" }), turn = useRef(0), told = useRef<HTMLParagraphElement>(null);
  const load = useCallback(() => {
    const mine = ++turn.current; setList(null); setEnd(false); setMore({ busy: false, say: "" });
    if (on) void listThemes(undefined, [], by).then((l) => { if (turn.current === mine) { setList(l); setEnd(l.length < PAGE); } });
  }, [by, on]);
  useEffect(load, [load]);
  const things = useMemo(() => (Array.isArray(list) ? list.map(shared) : []), [list]);
  const next = async () => {
    if (!Array.isArray(list) || more.busy) return;
    const mine = turn.current; setMore({ busy: true, say: "" });
    const l = await listThemes(undefined, list, by);
    if (turn.current !== mine) return; // the list was loaded again meanwhile
    if (typeof l === "string") return setMore({ busy: false, say: l });
    setList([...list, ...l]); setEnd(l.length < PAGE); setMore({ busy: false, say: l.length < PAGE ? "That's all of them." : `${l.length} more.` });
    if (l.length < PAGE) told.current?.focus(); // the button goes: the keyboard stays here, not back at the top
  };
  return {
    things, end,
    older: <div>{!end && <button type="button" className="btn btn-secondary mt-4" aria-disabled={more.busy} onClick={() => void next()}>{more.busy ? "Loading…" : by.sort === "newest" ? "Load older ones" : "Load more"}</button>}<p ref={told} tabIndex={-1} role="status" className={`text-body text-ink-2 outline-none ${more.say ? "mt-2" : "sr-only"}`}>{more.say}</p></div>,
    instead: !connected() ? <NotConnected /> : list === null ? <Loading what="the community" /> : typeof list === "string" ? <LoadFailed retry={load}>{list}</LoadFailed> : none,
  };
}
/** The community's things: the newest for every shelf, and what its own tab shows, sorted and narrowed down as you picked. */
function useCommunityThings(): Community {
  const me = useCommunity((s) => !!s.me), [want, setWant] = useState(ALL), by = useMemo(() => (want.sort === "saved" && !me ? { ...want, sort: ALL.sort } : want), [want, me]);
  const all = JSON.stringify(by) === JSON.stringify(ALL), narrowed = !!(by.category || by.os || by.part);
  const newest = usePages(ALL, connected(), <Empty icon={Upload} title="Nothing from the community yet" action={<Link to="/market/publish" className="btn btn-primary btn-sm">Publish something</Link>}>Made a theme, a dock or a plugin you like? Put it here with your name on it.</Empty>);
  const picked = usePages(by, connected() && !all, narrowed ? <Empty icon={Search} title="Nothing matches these filters" action={<button type="button" className="btn btn-secondary btn-sm" onClick={() => setWant({ ...ALL, sort: by.sort })}>Clear filters</button>}>Pick another style or part, or look through all of it.</Empty>
    : by.sort === "saved" ? <Empty icon={Bookmark} title="Nothing saved yet">Press Save on a thing's page to keep it here. Only you see this list.</Empty> : newest.instead);
  const can = newest.things.some((t) => t.listed!.release !== undefined); // a server without those columns can't sort by them
  return { ...newest, tab: all ? newest : picked, filters: can ? <Filters by={by} set={setWant} me={me} /> : null };
}

export function MarketPage() {
  const [q, setParams] = useSearchParams(), at = q.get("theme")?.toLowerCase(), community = useCommunityThings();
  const moved = (kind: string, words: string) => { // in the address, so Back from a thing's page lands on the same shelf
    const to = new URLSearchParams({ ...(kind !== "all" && { kind }), ...(words && { q: words }) });
    place.now = to.size ? `?${to}` : "";
    if (`${to}` !== `${q}`) setParams(to, { replace: true });
  };
  const [round, setRound] = useState(0);
  useEffect(() => { if (`${q}` !== place.now.slice(1)) setRound((n) => n + 1); }, [q]); // Discover pressed again, or Back: the address says which shelf
  if (at) return <Navigate to={`/market/theme/${encodeURIComponent(at)}`} replace />; // the address older QR codes carry
  return <MarketFrame><Catalogue key={round} community={community} start={{ kind: q.get("kind"), q: q.get("q") }} onMove={moved} /></MarketFrame>;
}

/** One downloaded thing: what it is, whether it's in use, and what you can do with it. */
function Mine({ t }: { t: Thing }) {
  const { on } = useHave(t), made = !!t.entry?.id.startsWith("made-");
  return (
    <li data-mine={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3">
      <Link to={pageOf(t)} tabIndex={-1} aria-hidden className="block w-28 shrink-0 overflow-hidden rounded-lg border border-line"><Picture t={t} /></Link>
      <div className="min-w-[9rem] flex-1">
        <h3 className="truncate text-label font-semibold text-ink">{made ? t.name : <Link to={pageOf(t)} className="block truncate leading-6 underline-offset-2 hover:underline">{t.name}</Link>}</h3>
        <div className="mt-1 flex flex-wrap items-center gap-2"><KindChip kind={t.kind} /><MadeBy t={t} /></div>
      </div>
      <div className="flex items-center gap-2">
        {made && t.kind !== "wallpaper" && <Link to={`/market/publish?item=${t.id}`} className="btn btn-ghost btn-sm" aria-label={`Publish ${t.name}`}>Publish</Link>}
        <MainButton t={t} />
        <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label={`${made ? "Delete" : "Remove"} ${t.name}`} title={made ? "Delete" : on ? "Remove from this computer. What it changed goes back." : "Remove from this computer"} onClick={() => { const said = remove(t); if (said) note(said); }}><Trash2 size={15} aria-hidden /></button>
      </div>
    </li>
  );
}
const List = ({ id, title, list }: { id: string; title: string; list: Thing[] }) => list.length > 0 && (
  <section aria-labelledby={id}>
    <h3 id={id} className="mb-2 text-body font-semibold text-ink-2">{title} <span className="font-normal text-ink-3">{list.length}</span></h3>
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface shadow-[var(--edge)] [&_h3]:text-label">{list.map((t) => <Mine key={t.id} t={t} />)}</ul>
  </section>
);

export function DownloadedPage() {
  const items = useCatalogue((s) => s.items), on = useCatalogue((s) => s.on), themes = useLibrary((s) => s.items), packs = useWallPacks((s) => s.packs), [kind, setKind] = useState<Kind | "">(""), [q, setQ] = useState("");
  const all = useMemo(() => downloads(items, themes).reverse(), [items, themes]), kinds = SHELVES.filter((s) => all.some((t) => t.kind === s.kind)), at = kinds.some((s) => s.kind === kind) ? kind : "";
  const shown = all.filter((t) => (!at || t.kind === at) && found(t, q)), head = useRef<HTMLHeadingElement>(null), n = useRef(all.length);
  const draft = useDraft((s) => s.draft.metadata.id), used = (t: Thing) => (t.saved ? t.saved.id === draft : t.kind === "wallpaper" ? !!packs[t.id] : isOn({ items, on }, t));
  useEffect(() => { if (all.length < n.current) head.current?.focus(); n.current = all.length; }, [all.length]); // the row you removed is gone with its button
  return (
    <MarketFrame>
      {!all.length ? <Empty icon={HardDriveDownload} title="Nothing downloaded yet" action={<Link to="/market" className="btn btn-primary btn-sm">Browse the Marketplace</Link>}>What you get from the Marketplace is saved on this computer and listed here, ready to use even without internet.</Empty> : (
        <section aria-labelledby="have-h" className="space-y-5">
          <div>
            <h2 id="have-h" ref={head} tabIndex={-1} className="text-heading font-semibold text-ink outline-none">On this computer</h2>
            <p className="mt-0.5 max-w-[70ch] text-body text-ink-2">{all.length} saved, {all.filter(used).length} in use. Keep as many as you like and switch whenever you want. They work without internet.{shown.some((t) => t.saved && used(t)) && " A full theme stays in use until you use another one."}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 empty:hidden">
            {kinds.length > 1 && <div className="-m-1 min-w-0 overflow-x-auto p-1" style={{ scrollbarWidth: "thin" }}><div className="min-w-max"><Segmented name="Kind" value={at} options={[{ v: "" as Kind | "", label: `All ${all.length}` }, ...kinds.map((s) => ({ v: s.kind, label: `${s.tab} ${all.filter((t) => t.kind === s.kind).length}` }))]} onChange={setKind} /></div></div>}
            {all.length > 8 && <label className="relative block"><span className="sr-only">Search what you downloaded</span><Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-8 w-48 rounded-full border border-control bg-bg pl-8 pr-3 text-body text-ink outline-none focus:border-accent" /></label>}
          </div>
          {shown.length ? <><List id="used-h" title="In use" list={shown.filter(used)} /><List id="rest-h" title="Ready to use" list={shown.filter((t) => !used(t))} /></> : <Empty icon={Search} title="Nothing matches">Try another word.</Empty>}
        </section>
      )}
      <p className="text-body text-ink-2">Themes you made yourself are in <Link to="/themes" className="text-accent underline">Themes</Link>. Wallpapers from the library are with your pictures in <Link to="/assets" className="text-accent underline">Files</Link>.</p>
      <ToolsPanel />
      <MarketBar />
    </MarketFrame>
  );
}
