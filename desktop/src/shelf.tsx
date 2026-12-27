import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Empty, LoadFailed } from "./pages";
import { Preview, Segmented, Stage } from "./preview";
import { useDraft } from "./theme-state";
import { arrived, looked } from "./arrived";
import { fetchItem, listItems, looksOf, source, type Source } from "./catalogue";
import { MADE, useCatalogue } from "./catalogue-store";
import { useLibrary } from "./library";
import { useOs } from "./computer";
import { MarketBar } from "./market-bar";
import { ThingCard } from "./thing-card";
import { maySee } from "./owned";
import { found, haveIt, note, official, owned, use, type Thing } from "./things";
import { findWalls, useWalls } from "./wall-library";
import { WallLibrary, type Only } from "./wall-library-ui";
import { VerseDoor, VerseLink } from "./verse-door";
import type { Entry, Item } from "./schema/catalogue";
import type { Theme } from "./schema/theme";

/*
 * The Marketplace's shelves. All opens like a store: three picks, a row of each main kind, then what's new from the community. The five
 * parts of a desktop share one tab, Parts, with a smaller choice under it. A kind's own place has everything of that kind, QloudUI's and the community's together, and one search looks through all of it. Try on lays an item
 * over your own theme and saves nothing. QloudUI's own come from the list on our site, or offline from the one the app was built with.
 */
export type ShelfKind = { kind: Entry["kind"]; tab: string; noun: string; about: string };
/** The order, as Shimul set it: the most used first. */
export const SHELVES: ShelfKind[] = [
  { kind: "theme", tab: "Themes", noun: "theme", about: "A whole look at once: a dock, taskbar and more, put on together and taken off together." },
  { kind: "dock", tab: "Docks", noun: "dock", about: "The row of apps at the edge of your screen." },
  { kind: "taskbar", tab: "Taskbars", noun: "taskbar", about: "The bar with your clock, your open apps and Start." },
  { kind: "widget", tab: "Widgets", noun: "widget", about: "Clocks and small readouts that sit on your desktop. Use as many at once as you like." },
  { kind: "island", tab: "Islands", noun: "island", about: "The small pill at the top that grows for a moment to tell you something." },
  { kind: "start", tab: "Start panels", noun: "Start panel", about: "The panel the Start button opens, with every app on this PC." },
  { kind: "launcher", tab: "Launchers", noun: "launcher", about: "The search box a keystroke away." },
  { kind: "plugin", tab: "Plugins", noun: "plugin", about: "Recipes: when something happens, QloudUI does something. Each one says what it does before you turn it on." },
  { kind: "cursor", tab: "Cursors", noun: "cursor pack", about: "Mouse pointers for Windows, all 17 shapes in one style. Move your mouse over one to try it." },
  { kind: "wallpaper", tab: "Wallpapers", noun: "wallpaper pack", about: "Sets of painted wallpapers that go together. They're painted on your PC when you use them, and kept with your own pictures." },
];
const PAGE = 12, ROW = 4;
/** A plugin's first tag says what kind of recipe it is, so the shelf can be narrowed to one. */
const GROUPS = [{ v: "", label: "All" }, { v: "bar", label: "Bar" }, { v: "time", label: "Time of day" }, { v: "power", label: "Power" }, { v: "keys", label: "Keys, sound, apps" }, { v: "desk", label: "Desktop" }];
type Order = "popular" | "new";
type Tab = "all" | "community" | "part" | Entry["kind"];
/** The parts of a desktop: one tab together, so every tab fits on one line. */
const PARTS = SHELVES.filter((s) => ["dock", "taskbar", "island", "start", "launcher"].includes(s.kind)), isPart = (v: string) => PARTS.some((s) => s.kind === v);
/** The tab a kind sits under. */
const tabOf = (v: Tab): Tab => (isPart(v) ? "part" : v);
const TABS: { v: Tab; label: string }[] = [{ v: "all", label: "All" }, { v: "theme", label: "Themes" }, { v: "part", label: "Parts" }, { v: "widget", label: "Widgets" }, { v: "plugin", label: "Plugins" }, { v: "cursor", label: "Cursors" }, { v: "wallpaper", label: "Wallpapers" }];
const when = (t: Thing) => t.listed?.published_at ?? t.entry?.added ?? "";
/** Picks: QloudUI's order, then the community's, newest first. New: everything by date. */
const inOrder = (list: Thing[], by: Order) => [...list].sort((a, b) => (by === "popular" ? Number(!!a.by) - Number(!!b.by) || (b.entry?.popular ?? 0) - (a.entry?.popular ?? 0) : 0) || when(b).localeCompare(when(a)) || a.name.localeCompare(b.name));

/** What the community published, so far, and what stands in its place when there's nothing to show. */
export type Pages = { things: Thing[]; end: boolean; older: ReactNode; instead: ReactNode };
/** The newest from the community, and what its own tab shows under the filters (market.tsx loads both). */
export type Community = Pages & { tab: Pages; filters: ReactNode };

/** The theme you have with the item laid over it. Nothing is saved until you press Use. */
function Trying({ t, item, worn, done }: { t: Thing; item: Item; worn: Theme; done: (focusBack: boolean) => void }) {
  const box = useRef<HTMLElement>(null), looks = useMemo(() => looksOf(item), [item]), head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { box.current?.scrollIntoView?.({ block: "nearest" }); head.current?.focus({ preventScroll: true }); }, [t]);
  const put = async () => { const r = await use(t); note(r.say); if (r.ok) done(true); };
  return (
    <section ref={box} aria-labelledby="trying-h" data-trying={t.id} data-trying-dock={t.kind === "dock" ? t.id : undefined} className="scroll-mt-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 id="trying-h" ref={head} tabIndex={-1} className="text-title font-semibold text-ink outline-none">Trying {t.name}</h2>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => done(true)}>Stop trying</button>
      </div>
      <Stage trying={{ theme: worn, add: () => void put(), word: `Use ${t.name}` }}><Preview t={worn} looks={looks} open={t.kind === "start" ? "start" : t.kind === "launcher" ? "launcher" : undefined} /></Stage>
    </section>
  );
}
/** Try on, for any page with cards: the stage to show, and what a card calls. */
export function useTryOn() {
  const draft = useDraft((x) => x.draft), [on, setOn] = useState<{ t: Thing; item: Item; worn: Theme } | null>(null);
  const turn = useRef(0);
  const tryOn = async (t: Thing) => {
    const mine = ++turn.current;
    if (!haveIt(t) && !(await maySee(`try on ${t.name}`))) return;
    const v = await fetchItem(t.src, t.entry!);
    if (mine !== turn.current) return; // another one was pressed while this one loaded
    if (!v.ok) return note(v.say);
    setOn({ t, item: v.item, worn: (await import("./catalogue-try")).wornWith(draft, v.item) });
  };
  const done = (back: boolean) => { const id = on?.t.id; setOn(null); if (back && id) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-try="${CSS.escape(id)}"]`)?.focus()); }; // the keyboard, and the page, go back to the card
  return { tryOn, trying: on?.t.id, stage: on && <Trying t={on.t} item={on.item} worn={on.worn} done={done} /> };
}
type Try = Pick<ReturnType<typeof useTryOn>, "tryOn" | "trying">;

/** A heading with a row of cards under it; a narrow window scrolls the row sideways. */
export function Row({ id, title, action, children }: { id: string; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-3 flex items-center justify-between gap-3"><h2 id={id} className="text-title font-semibold text-ink">{title}</h2>{action}</div>
      {children}
    </section>
  );
}
const Skeleton = ({ what }: { what: string }) => <ul className="theme-grid" aria-busy="true" aria-label={`Loading ${what}`}>{Array.from({ length: 8 }, (_, i) => <li key={i} className="h-60 rounded-xl border border-line bg-surface-2" />)}</ul>;

const SeeAll = ({ go, n, what }: { go: () => void; n?: number; what: string }) => <button type="button" className="btn btn-ghost btn-sm" onClick={go} aria-label={`See all ${what}`}>See all{n ? ` ${n}` : ""} <ArrowRight size={14} aria-hidden /></button>;
const picksOf = (things: Thing[], k: Entry["kind"]) => inOrder(things.filter((t) => t.kind === k && !t.by), "popular");

/** All: how the Marketplace opens. */
function Home({ things, painted, community, go, ...tr }: Try & { things: Thing[]; /** how many are in the wallpaper library */ painted: number; community?: Community; go: (t: Tab) => void }) {
  const top = picksOf(things, "theme").slice(0, 3), fresh = community?.things.slice(0, ROW) ?? [];
  const ours = useMemo(() => things.filter((t) => !t.by && !t.id.startsWith(MADE)), [things]), news = useMemo(() => { const is = arrived(ours.map((t) => t.id)); return ours.filter((t) => is.has(t.id)).slice(0, ROW); }, [ours]);
  useEffect(() => looked(ours.map((t) => t.id)), [ours]);
  return (
    <div className="space-y-9">
      {news.length > 0 && <Row id="news-h" title="New since your last visit"><ul className="thing-row">{news.map((t) => <ThingCard key={t.id} t={t} chip onTry={tr.tryOn} trying={tr.trying === t.id} />)}</ul></Row>}
      {top.length > 0 && <Row id="picks-h" title="Picked by QloudUI"><ul className="thing-row" data-three>{top.map((t) => <ThingCard key={t.id} t={t} onTry={tr.tryOn} trying={tr.trying === t.id} />)}</ul></Row>}
      {painted > 0 && <VerseDoor />}
      {TABS.slice(1).map(({ v, label }) => { // Parts shows the best of each part, up to a row
        const some = v === "part" ? PARTS.flatMap((s) => picksOf(things, s.kind).slice(0, 1)).slice(0, ROW) : picksOf(things, v as Entry["kind"]).slice(v === "theme" ? top.length : 0).slice(0, ROW);
        return some.length > 0 && <Row key={v} id={`row-${v}`} title={label} action={<SeeAll go={() => go(v)} n={things.filter((t) => tabOf(t.kind) === v).length + (v === "wallpaper" ? painted : 0)} what={label.toLowerCase()} />}><ul className="thing-row">{some.map((t) => <ThingCard key={t.id} t={t} chip={v === "part"} onTry={tr.tryOn} trying={tr.trying === t.id} />)}</ul></Row>;
      })}
      {community && <Row id="fresh-h" title="New from the community" action={fresh.length > 0 && <SeeAll go={() => go("community")} what="community things" />}>{fresh.length ? <ul className="thing-row">{fresh.map((t) => <ThingCard key={t.id} t={t} chip onTry={tr.tryOn} trying={tr.trying === t.id} />)}</ul> : community.instead}</Row>}
    </div>
  );
}

/** One grid of cards, a page at a time. */
function Grid({ list, what, chip, ...tr }: Try & { list: Thing[]; what: string; chip?: boolean }) {
  const [n, setN] = useState(PAGE);
  return (
    <>
      <ul className="theme-grid">{list.slice(0, n).map((t) => <ThingCard key={t.id} t={t} chip={chip} onTry={tr.tryOn} trying={tr.trying === t.id} />)}</ul>
      {list.length > n && <button type="button" className="btn btn-secondary mt-4" onClick={() => setN(n + PAGE)}>Show {Math.min(PAGE, list.length - n)} more {what}</button>}
    </>
  );
}

const MAC_CURSORS = <p className="text-body text-ink-2">A Mac lets you change its pointer's size and colours, not its design. You can try these here, and they work on Windows.</p>;
const MAC_DOCKS = <p className="text-body text-ink-2">These docks replace the dock QloudUI draws on Windows. A Mac keeps Apple's own Dock, so to see one here, pick Windows on the Dashboard.</p>;

/** Parts: a row of each, or what matches your search, all together. */
function Parts({ things, q, by, go, more, ...tr }: Try & { things: Thing[]; q: string; by: Order; go: (t: Tab) => void; more?: ReactNode }) {
  const mac = useOs() === "mac", hits = q ? inOrder(things.filter((t) => isPart(t.kind) && found(t, q)), by) : [];
  return (
    <section aria-label="Parts" className="space-y-6">
      {q ? <h2 className="sr-only">Parts that match</h2> : <p className="max-w-[70ch] text-body text-ink-2">The pieces of a desktop. Use one on its own with any theme.</p>}
      {mac && MAC_DOCKS}
      {!q ? PARTS.map((s) => {
        const list = inOrder(things.filter((t) => t.kind === s.kind), by);
        return list.length > 0 && <Row key={s.kind} id={`row-${s.kind}`} title={s.tab} action={<SeeAll go={() => go(s.kind)} n={list.length} what={s.tab.toLowerCase()} />}><ul className="thing-row">{list.slice(0, ROW).map((t) => <ThingCard key={t.id} t={t} onTry={tr.tryOn} trying={tr.trying === t.id} />)}</ul></Row>;
      }) : hits.length ? <Grid key={`${q} ${by}`} list={hits} what="parts" chip {...tr} /> : <Empty icon={Search} title="No part matches">Try another word, or look in All.</Empty>}
      {more}
    </section>
  );
}

/** Everything of one kind. */
function Shelf({ s, things, q, by, plain, more, ...tr }: Try & { s: ShelfKind; things: Thing[]; q: string; by: Order; plain?: boolean; more?: ReactNode }) {
  const mac = useOs() === "mac" && (s.kind === "dock" || s.kind === "cursor"), [group, setGroup] = useState(""); // a Mac keeps Apple's own Dock: the preview draws none of these there
  useCatalogue((x) => x.items); useLibrary((x) => x.items); // the count below
  const list = useMemo(() => inOrder(things.filter((t) => t.kind === s.kind && found(t, q) && (!group || t.tags[0] === group)), by), [things, s.kind, q, by, group]), have = owned(s.kind);
  return (
    <section aria-labelledby={`${s.kind}-h`} className="space-y-4">
      {plain ? <h2 id={`${s.kind}-h`} className="sr-only">All {s.tab.toLowerCase()}</h2> : <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 id={`${s.kind}-h`} className="text-heading font-semibold text-ink">{s.tab}</h2><p className="mt-0.5 max-w-[70ch] text-body text-ink-2">{s.about}{!have.startsWith("0 ") && ` You have ${have}.`}</p></div><VerseLink kind={s.kind} what={s.tab} /></div>}
      {s.kind === "plugin" && <div className="-m-1 overflow-x-auto p-1" style={{ scrollbarWidth: "thin" }}><div className="w-max"><Segmented name="Kind of plugin" value={group} options={GROUPS} onChange={setGroup} /></div></div>}
      {mac && (s.kind === "dock" ? MAC_DOCKS : MAC_CURSORS)}
      {list.length ? <Grid key={`${q} ${by} ${group}`} list={list} what={s.tab.toLowerCase()} {...tr} />
        : <Empty icon={Search} title={q ? `No ${s.noun} matches` : `No ${s.tab.toLowerCase()} yet`}>{q ? "Try another word, or look in All." : `${s.tab} show up here as they are added.`}</Empty>}
      {more}
    </section>
  );
}

/** Search, the kinds as tabs, and what the picked one holds. `only`: one kind and no tabs (the Plugins page). */
const watchOnline = (on: () => void) => { addEventListener("online", on); addEventListener("offline", on); return () => { removeEventListener("online", on); removeEventListener("offline", on); }; };
const useOnline = () => useSyncExternalStore(watchOnline, () => navigator.onLine);

export function Catalogue({ src = source, only, community, start, onMove, walls: just }: { src?: Source; only?: Entry["kind"]; community?: Community; /** which wallpapers, as on QloudUI's profile */ walls?: Only; /** the kind and the words to open with */ start?: { kind: string | null; q: string | null }; onMove?: (kind: string, q: string) => void }) {
  const [got, setGot] = useState<Entry[] | string | null>(null), [q, setQ] = useState(start?.q ?? ""), [by, setBy] = useState<Order>("popular"), tr = useTryOn(), online = useOnline();
  const [at, setAt] = useState<Tab>(only ?? (start?.kind === "community" || start?.kind === "part" || SHELVES.some((s) => s.kind === start?.kind) ? start!.kind as Tab : "all"));
  useEffect(() => onMove?.(at, q), [at, q]); // eslint-disable-line react-hooks/exhaustive-deps -- says where you are, when that changes
  const load = () => { setGot(null); void Promise.all(SHELVES.map((s) => listItems(src, s.kind))).then((r) => setGot(r.find((x): x is string => typeof x === "string") ?? r.flat() as Entry[])); };
  useEffect(() => { void import("./cursor-here").then((m) => m.check()); }, []);
  useEffect(load, [src]); // eslint-disable-line react-hooks/exhaustive-deps -- load only reads src
  const theirs = community?.things, things = useMemo(() => [...(Array.isArray(got) ? got.map((e) => official(e, src)) : []), ...(theirs ?? [])], [got, theirs, src]);
  const every = useWalls((x) => x.walls), walls = just?.paid === undefined ? every : every?.filter((w) => !!w.paid === just.paid), loadWalls = useWalls((x) => x.load);
  useEffect(() => { if (!only) void loadWalls(); }, [only, loadWalls]);
  const word = q.trim(), painted = walls ? findWalls(walls, word).length : 0, tabs = community ? [...TABS, { v: "community" as const, label: "Community" }] : TABS, tab0 = tabOf(at);
  const hits = useMemo(() => things.filter((t) => found(t, word)), [things, word]), count = (v: Tab) => (v === "all" ? hits : v === "community" ? hits.filter((t) => t.by) : hits.filter((t) => t.kind === v || tabOf(t.kind) === v)).length + (v === "all" || v === "wallpaper" ? painted : 0);
  const els = useRef(new Map<Tab, HTMLButtonElement | null>()), top = useRef<HTMLDivElement>(null);
  const go = (v: Tab, focus = true) => { setAt(v); if (focus) els.current.get(tabOf(v))?.focus({ preventScroll: true }); };
  const see = (v: Tab) => { go(v); top.current?.scrollIntoView?.({ block: "nearest" }); }; // See all, far down the page
  useEffect(() => { // on a phone the picked tab can sit past the edge of the row; only the row moves, never the page
    const tab = els.current.get(tab0), row = tab?.parentElement;
    if (!tab || !row) return;
    const t = tab.getBoundingClientRect(), r = row.getBoundingClientRect();
    row.scrollLeft += Math.max(0, t.right - r.right) || Math.min(0, t.left - r.left);
  }, [tab0, got]); // got: the counts widen the tabs once they load
  const key = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.v === tab0), to = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (to >= 0) { e.preventDefault(); go(tabs[to].v); }
  };
  const s = SHELVES.find((x) => x.kind === at), ready = Array.isArray(got), sayings = { tryOn: tr.tryOn, trying: tr.trying };
  // shortcut: search looks through what's loaded, so it says so. Ask the server once the community is many pages long
  const deeper = community && !community.end && theirs?.length ? <div><p className="text-body text-ink-2">From the community, only the newest {theirs.length} were searched.</p>{community.older}</div> : null;
  const rest = community && !community.end && theirs?.length ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => see("community")}>Look through more from the community <ArrowRight size={14} aria-hidden /></button> : null;
  const tab = community?.tab, shown = tab?.things.filter((t) => found(t, word)) ?? [];
  const body = at === "community" ? <><h2 className="sr-only">From the community</h2>{community!.filters}
      {shown.length ? <><Grid key={word} list={shown} what="things" chip {...sayings} />{tab!.older}</>
        : word && tab!.things.length ? <><Empty icon={Search} title={tab!.end ? "Nothing from the community matches" : "None of these match"}>{tab!.end ? "Try another word." : "Try another word, or load more."}</Empty>{tab!.older}</> : tab!.instead}</>
    : got === null ? <Skeleton what={s ? s.tab.toLowerCase() : "the Marketplace"} />
    : typeof got === "string" ? <LoadFailed retry={load}>{got}</LoadFailed>
    : at === "wallpaper" ? <div className="space-y-8"><VerseDoor /><WallLibrary market={word} {...just} />{(!painted || count("wallpaper") > painted) && <Shelf s={{ ...s!, tab: "Wallpaper packs" }} things={things} q={word} by={by} {...sayings} more={rest} />}</div>
    : s ? <Shelf key={s.kind} s={s} things={things} q={word} by={by} plain={!!only} {...sayings} more={rest} />
    : at === "part" ? <Parts things={things} q={word} by={by} go={see} {...sayings} more={rest} />
    : word ? <>{hits.length ? <section aria-labelledby="hits-h" className="space-y-4"><h2 id="hits-h" className="text-title font-semibold text-ink">{hits.length === 1 ? "1 match" : `${hits.length} matches`}</h2><Grid key={`${word} ${by}`} list={inOrder(hits, by)} what="matches" chip {...sayings} /></section>
      : !painted && <Empty icon={Search} title="Nothing matches">Try another word, such as a colour, a part or a maker's name.</Empty>}{painted > 0 && <WallLibrary market={word} {...just} />}{deeper}</>
    : <Home things={things} painted={painted} community={community} go={see} {...sayings} />;
  return (
    <div className="space-y-6">
      {!online && <p role="status" className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-body text-ink-2">You're offline. What's on this computer still works. Pictures and new things from the Marketplace come back when you're connected.</p>}
      <div ref={top} className="scroll-mt-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative block min-w-0 flex-1 basis-64">
            <span className="sr-only">{only ? `Search ${s!.tab.toLowerCase()}` : "Search the Marketplace"}</span>
            <Search size={16} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={only ? `Search ${s!.tab.toLowerCase()}` : "Search the Marketplace"} className="h-10 w-full rounded-full border border-control bg-bg pl-10 pr-4 text-label text-ink outline-none focus:border-accent" />
          </label>
          {(s || word || at === "part") && at !== "community" && <Segmented name="Order by" value={by} options={[{ v: "popular", label: "Picks" }, { v: "new", label: "New" }]} onChange={setBy} />}
        </div>
        {!only && (
          <div role="tablist" aria-label="Kinds" onKeyDown={key} className="kind-tabs">
            {tabs.map((x) => (
              <button key={x.v} ref={(el) => { els.current.set(x.v, el); }} type="button" className="glass" role="tab" id={`tab-${x.v}`} aria-selected={tab0 === x.v} aria-controls="shelf-panel" tabIndex={tab0 === x.v ? 0 : -1} onClick={() => go(x.v, false)}>
                {x.label}{ready && <span className="kind-n">{count(x.v)}</span>}
              </button>
            ))}
          </div>
        )}
        {!only && tab0 === "part" && <div className="-mx-1 mt-4 overflow-x-auto p-1" style={{ scrollbarWidth: "thin" }}><div className="w-max"><Segmented name="Kind of part" value={at} options={[{ v: "part" as Tab, label: "All parts" }, ...PARTS.map((p) => ({ v: p.kind as Tab, label: ready ? `${p.tab} ${count(p.kind)}` : p.tab }))]} onChange={(v) => go(v, false)} /></div></div>}
      </div>
      {tr.stage}
      <div {...(!only && { role: "tabpanel", id: "shelf-panel", "aria-labelledby": `tab-${tab0}` })}>{body}</div>
      <MarketBar />
    </div>
  );
}
