import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Link, useInRouterContext } from "react-router";
import { Check, CirclePlay, Search } from "lucide-react";
import { Empty, LoadFailed } from "./pages";
import { Preview, Segmented, Stage } from "./preview";
import { useDraft } from "./theme-state";
import { fetchItem, installItem, listItems, looksOf, matches, isMade, plainSort, removeItem, removedWords, source, type Source } from "./catalogue";
import { useEffects } from "./prefs";
import { useCatalogue } from "./catalogue-store";
import { useOs } from "./computer";
import { findWalls, useWalls } from "./wall-library";
import { ByUs } from "./by-us";
import { WallLibrary } from "./wall-library-ui";
import { Thumb, useSeenItem } from "./shelf-thumb";
import { plainWords } from "./plugins";
import { changesOf } from "./changes";
import { ToolsPanel } from "./tools-panel";
import type { Entry, Item, PluginItem } from "./schema/catalogue";
import type { Theme } from "./schema/theme";

/*
 * The Catalogue (docs/catalogue-plan.md, sections 4 and 5): one Shelf component for every kind, in tabs in a fixed order, with one search
 * and one Popular or New switch for all of them. Every shelf has the same parts: a heading with what it holds, cards, and the same
 * buttons. Try on lays an item over your own theme and saves nothing; Install replaces only the part it is for; Remove puts the previous
 * one back. A plugin shows what it will do in plain words first, and has no Try on. Pictures are fetched and drawn only when a card
 * scrolls into view, and a shelf that isn't open draws nothing. It works with no server: the list comes from the committed fixture
 * until the live table exists (catalogue.ts, `source`).
 */
export type ShelfKind = { kind: Entry["kind"]; tab: string; noun: string; about: string };
/** The order, as Shimul set it: the most used first. */
export const SHELVES: ShelfKind[] = [
  { kind: "theme", tab: "Themes", noun: "theme", about: "A whole look at once: a dock, taskbar and more, put on together and taken off together." },
  { kind: "dock", tab: "Docks", noun: "dock", about: "The row of apps at the edge of your screen." },
  { kind: "taskbar", tab: "Taskbars", noun: "taskbar", about: "The bar with your clock, your open apps and Start." },
  { kind: "widget", tab: "Widgets", noun: "widget", about: "Clocks and small readouts that sit on your desktop. Each one you add stays until you remove it." },
  { kind: "island", tab: "Islands", noun: "island", about: "The small pill at the top that grows for a moment to tell you something." },
  { kind: "start", tab: "Start panels", noun: "Start panel", about: "The panel the Start button opens, with every app on this PC." },
  { kind: "launcher", tab: "Launchers", noun: "launcher", about: "The search box a keystroke away." },
  { kind: "plugin", tab: "Plugins", noun: "plugin", about: "Recipes: when something happens, QloudUI does something. Each one says what it does before you turn it on." },
  { kind: "wallpaper", tab: "Wallpapers", noun: "wallpaper pack", about: "Sets of painted wallpapers that go together. They are painted on your PC and kept with your own pictures; nothing is downloaded." },
];
const PAGE = 12;
/** A plugin's first tag says what kind of recipe it is, so the shelf can be narrowed to one. */
const GROUPS = [{ v: "", label: "All" }, { v: "bar", label: "Bar" }, { v: "time", label: "Time of day" }, { v: "power", label: "Power" }, { v: "keys", label: "Keys, sound, apps" }, { v: "desk", label: "Desktop" }];

/** A card's name, linking to its own page. Outside a router (a bare shelf in a test) it is only the name. */
function NameLink({ id, children }: { id: string; children: string }) {
  return useInRouterContext() ? <Link to={`/market/theme/${id}`} className="underline-offset-2 hover:underline">{children}</Link> : <>{children}</>;
}

/** The small label on every card, catalogue or community: what kind of thing it is. */
export const KindChip = ({ kind }: { kind: Entry["kind"] }) => <span className="w-fit rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium capitalize text-ink-2">{SHELVES.find((x) => x.kind === kind)?.noun ?? kind}</span>;

/** Install an entry, then say what it did to your theme. The same words on a shelf and on a detail page. done: it is now yours. */
export async function putEntry(e: Entry, src: Source): Promise<{ say: string; done: boolean }> {
  const text = await installItem(e, src), got = useCatalogue.getState().items[e.id]?.item, t = await import("./catalogue-try"), { edit, draft } = useDraft.getState();
  // a theme is a whole setup: it switches on the parts it dresses (Undo turns them off again); a single part only waits for its own
  const on = got?.kind === "theme" ? t.switchOn(edit, draft, got) : [], none = got && got.kind !== "theme" ? t.missingParts(draft, got) : [];
  return { say: on.length ? `${text} It switched on your ${on.join(", ")}; Undo turns them off again.` : none.length ? `${text} Your theme has no ${none.join(" or ")} yet, so it shows once you turn one on.` : text, done: !!got };
}

function Card({ e, src, busy, on, mine, trying, onTry, onPut, onRemove }: { e: Entry; src: Source; busy: string; on: boolean; mine: boolean; trying: boolean; onTry: () => void; onPut: () => void; onRemove: () => void }) {
  const plugin = e.kind === "plugin", verb = plugin ? "Turn on" : e.kind === "wallpaper" ? "Add" : "Install", off = isMade(e) ? "Delete" : plugin ? "Turn off" : "Remove", state = useSeenItem(e, src);
  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--edge)]" data-trying-card={trying || undefined}>
      {plugin ? <PluginFace e={e} state={state} /> : <Thumb entry={e} state={state} />}
      <div className="flex flex-1 flex-col p-3">
        <KindChip kind={e.kind} />
        <h3 className="mt-1.5 truncate text-label font-semibold text-ink">{isMade(e) ? e.name : <NameLink id={e.id}>{e.name}</NameLink>}{on && <Check size={13} aria-label={plugin ? "On" : "On your desktop"} className="ml-1.5 inline text-accent" />}</h3>
        {!isMade(e) && <p className="truncate text-caption text-ink-3"><ByUs /></p>}
        <p className="mt-0.5 line-clamp-2 text-body text-ink-2">{e.line}</p>
        {state.item && state.item !== "failed" && <ChangesNote item={state.item} />}
        {state.item && state.item !== "failed" && <FitNote item={state.item} />}
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          {!plugin && e.kind !== "wallpaper" && <button type="button" className="btn btn-secondary btn-sm" disabled={!!busy} onClick={onTry} aria-label={`Try on ${e.name}`}>{busy === e.id ? "Working…" : "Try on"}</button>}
          {mine && busy !== e.id /* its wallpapers may still be painting */ ? <button type="button" className="btn btn-secondary btn-sm" onClick={onRemove} aria-label={`${off} ${e.name}`}>{off}</button>
            : <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={onPut} aria-label={`${verb} ${e.name}`}>{(plugin || e.kind === "wallpaper") && busy === e.id ? "Working…" : verb}</button>}
        </div>
      </div>
    </li>
  );
}

/** Before installing: which parts change, what it reads, what it can do. */
/** What an item asks of the computer: glass (a live blur behind it) or parts that keep moving. A wallpaper pack or a plugin asks for neither. */
export const weightOf = (item: Item) => {
  const looks = Object.values(looksOf(item)).map((x) => x.look);
  return { glass: looks.some((l) => l.box.plate === "glass"), moving: looks.some((l) => l.blocks.some((b) => b.motion)) };
};
/** Does it suit this computer? Said on every card, from what the app already measured here (Settings, Effects). */
function FitNote({ item }: { item: Item }) {
  const { slow, slowWhy, effects } = useEffects(), { glass, moving } = weightOf(item), uses = [glass && "glass", moving && "motion"].filter(Boolean).join(" and ");
  const light = effects === "light" || (effects === "auto" && slow);
  const text = !uses ? "Light on any computer." : light ? `Made lighter here${slowWhy ? ` (${slowWhy})` : ""}: QloudUI draws it without ${uses}, so it stays smooth.` : `Uses ${uses}. This computer handles it.`;
  return <p data-fit={!uses ? "light" : light ? "lighter" : "ok"} className="mt-1.5 text-caption text-ink-3">{text}</p>;
}

export function ChangesNote({ item }: { item: Item }) {
  const c = changesOf(item);
  return (
    <details className="mt-2 text-caption text-ink-2">
      <summary className="cursor-pointer select-none text-ink-2 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent">What it changes</summary>
      <dl className="mt-1.5 space-y-1.5">
        <div><dt className="font-semibold text-ink">Changes</dt><dd><ul className="list-disc pl-4">{c.changes.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div><dt className="font-semibold text-ink">Reads</dt><dd>{c.reads.length ? c.reads.join(", ") : "Nothing from your PC"}</dd></div>
        <div><dt className="font-semibold text-ink">Can do</dt><dd>{c.can.join(" ")}</dd></div>
      </dl>
    </details>
  );
}

/** A plugin's card face: what it does, in plain words, once the card is in view. */
function PluginFace({ e, state }: { e: Entry; state: ReturnType<typeof useSeenItem> }) {
  const { ref, item } = state, p = item && item !== "failed" && item.kind === "plugin" ? (item as PluginItem) : null;
  return (
    <div ref={ref} data-plugin-face={e.id} className="flex min-h-[7.5rem] items-start gap-3 border-b border-line bg-surface-2 p-4">
      <CirclePlay size={20} aria-hidden className="mt-0.5 shrink-0 text-accent" />
      <p className="text-body text-ink">{p ? plainWords(p) : item === "failed" ? "Couldn't load" : "Reading the recipe…"}</p>
    </div>
  );
}

export function Shelf({ s, entries, q, by, src, reload }: { s: ShelfKind; entries: Entry[] | string | null; q: string; by: "popular" | "new"; src: Source; reload: () => void }) {
  const mac = useOs() === "mac" && s.kind === "dock"; // a Mac keeps Apple's own Dock: the preview draws none of these there
  const [trying, setTrying] = useState<{ entry: Entry; item: Item; worn: Theme } | null>(null), [busy, setBusy] = useState(""), [said, setSaid] = useState({ text: "", n: 0 }), [shownN, setShownN] = useState(PAGE), [group, setGroup] = useState("");
  const draft = useDraft((x) => x.draft), mine = useCatalogue((x) => x.items), tops = useCatalogue((x) => x.on);
  useEffect(() => setShownN(PAGE), [q, by, group]);
  const say = (text: string) => setSaid((x) => ({ text, n: x.n + 1 }));
  const all = useMemo(() => (Array.isArray(entries) ? plainSort(entries, s.kind, q, by).filter((e) => !group || e.tags[0] === group) : []), [entries, s.kind, q, by, group]);
  const isOn = (e: Entry) => (e.kind === "widget" || e.kind === "plugin" || e.kind === "wallpaper" ? !!mine[e.id] : Object.values(tops).some((st) => st?.[st.length - 1] === e.id));
  const tryOn = async (e: Entry) => {
    setBusy(e.id); const v = await fetchItem(src, e);
    const worn = v.ok ? (await import("./catalogue-try")).wornWith(draft, v.item) : null; setBusy("");
    if (v.ok) { setTrying({ entry: e, item: v.item, worn: worn! }); say(`Trying ${e.name} on your theme. Nothing is saved.`); } else say(v.say);
  };
  const put = async (e: Entry) => { setBusy(e.id); const r = await putEntry(e, src); setBusy(""); say(r.say); if (r.done) setTrying(null); };
  const looks = useMemo(() => (trying ? looksOf(trying.item) : undefined), [trying]);
  return (
    <section aria-labelledby={`${s.kind}-h`} className="space-y-4">
      <div>
        <h2 id={`${s.kind}-h`} className="text-title font-semibold text-ink">{s.kind === "wallpaper" ? "Wallpaper packs" : s.tab}</h2>
        <p className="mt-0.5 text-body text-ink-2">{s.about}</p>
      </div>
      {s.kind === "plugin" && <div className="-m-1 overflow-x-auto p-1" style={{ scrollbarWidth: "thin" }}><div className="min-w-max"><Segmented name="Kind of plugin" value={group} options={GROUPS} onChange={setGroup} /></div></div>}
      {mac && <p className="text-body text-ink-2">These docks replace the dock QloudUI draws on Windows. A Mac keeps Apple's own Dock, so to see one here, pick Windows on the Dashboard.</p>}
      <p role="status" className={`text-body text-ink [overflow-wrap:anywhere] ${said.text ? "" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
      {trying && (
        <div data-trying-dock={trying.entry.kind === "dock" ? trying.entry.id : undefined} data-trying={trying.entry.id}>
          <Stage trying={{ theme: trying.worn, add: () => void put(trying.entry), word: `Install ${trying.entry.name}` }}><Preview t={trying.worn} looks={looks} open={trying.entry.kind === "start" ? "start" : trying.entry.kind === "launcher" ? "launcher" : undefined} /></Stage>
          <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={() => { setTrying(null); say(`Stopped trying. Your ${s.noun} is as it was.`); }}>Stop trying</button>
        </div>
      )}
      {entries === null ? <ul className="theme-grid" aria-busy="true" aria-label={`Loading ${s.tab.toLowerCase()}`}>{Array.from({ length: 6 }, (_, i) => <li key={i} className="h-56 rounded-xl border border-line bg-surface-2" />)}</ul>
        : typeof entries === "string" ? <LoadFailed retry={reload}>{entries}</LoadFailed>
        : !all.length ? <Empty icon={Search} title={q ? `No ${s.noun} matches` : `No ${s.tab.toLowerCase()} yet`}>{q ? "Try another word, or look in another tab." : `${s.tab} show up here as they are added.`}</Empty>
        : (
          <>
            <ul className="theme-grid">
              {all.slice(0, shownN).map((e) => (
                <Card key={e.id} e={e} src={src} busy={busy} on={isOn(e)} mine={!!mine[e.id]} trying={trying?.entry.id === e.id} onTry={() => void tryOn(e)} onPut={() => void put(e)}
                  onRemove={() => { removeItem(e); if (trying?.entry.id === e.id) setTrying(null); say(isMade(e) ? `${e.name} is deleted. Ask Qloudy if you want it made again.` : removedWords(e)); }} />
              ))}
            </ul>
            {all.length > shownN && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShownN((n) => n + PAGE)}>Show {Math.min(PAGE, all.length - shownN)} more {s.tab.toLowerCase()}</button>}
          </>
        )}
    </section>
  );
}

/** The whole Catalogue: a header, one search and one order for every shelf, and the shelves as tabs. */
/** The top of the Catalogue, the way a store opens: the three most loved themes, large, with their kind. "See it" opens its shelf on it. */
function Featured({ list, src, open }: { list: Entry[]; src: Source; open: (e: Entry) => void }) {
  const top = list.filter((e) => e.kind === "theme").sort((a, b) => b.popular - a.popular || b.added.localeCompare(a.added)).slice(0, 3);
  if (!top.length) return null;
  return (
    <section aria-labelledby="featured-h" className="space-y-3">
      <h3 id="featured-h" className="text-title font-semibold text-ink">Featured</h3>
      <ul className="grid gap-4 sm:grid-cols-3">{top.map((e) => <FeaturedCard key={e.id} e={e} src={src} open={open} />)}</ul>
    </section>
  );
}
function FeaturedCard({ e, src, open }: { e: Entry; src: Source; open: (e: Entry) => void }) {
  const state = useSeenItem(e, src);
  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--edge)]">
      <Thumb entry={e} state={state} />
      <div className="flex flex-1 flex-col p-3">
        <KindChip kind={e.kind} />
        <h4 className="mt-1.5 truncate text-label font-semibold text-ink"><NameLink id={e.id}>{e.name}</NameLink></h4>
        <p className="mt-0.5 line-clamp-2 text-body text-ink-2">{e.line}</p>
        <div className="mt-auto pt-3"><button type="button" className="btn btn-primary btn-sm" onClick={() => open(e)} aria-label={`See ${e.name}`}>See it</button></div>
      </div>
    </li>
  );
}
/** onSearch: told every word typed, so the Marketplace can filter community themes by the same search. */
export function Catalogue({ src = source, first, onSearch }: { src?: Source; first?: Entry["kind"]; onSearch?: (q: string) => void }) {
  const [got, setList] = useState<Entry[] | string | null>(null), kept = useCatalogue((x) => x.items), [q, setQ] = useState(""), [by, setBy] = useState<"popular" | "new">("popular"), [at, setAt] = useState(() => Math.max(0, SHELVES.findIndex((x) => x.kind === first)));
  const list = useMemo(() => (Array.isArray(got) ? [...Object.values(kept).map((k) => k.entry).filter((e) => isMade(e) || !got.some((g) => g.id === e.id)), ...got] : got), [got, kept]); // what Qloudy made for you, or came in a design, sits with the rest, so it can be taken off here
  const load = () => { setList(null); void Promise.all(SHELVES.map((s) => listItems(src, s.kind))).then((r) => setList(r.find((x): x is string => typeof x === "string") ?? r.flat() as Entry[])); };
  useEffect(load, [src]); // eslint-disable-line react-hooks/exhaustive-deps -- load only reads src
  useEffect(() => onSearch?.(q), [q, onSearch]);
  const walls = useWalls((x) => x.walls), loadWalls = useWalls((x) => x.load);
  useEffect(() => { void loadWalls(); }, [loadWalls]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = (k: string) => (Array.isArray(list) ? list.filter((e) => e.kind === k && matches(e, q)).length + (k === "wallpaper" && walls ? findWalls(walls, q).length : 0) : null);
  const go = (n: number) => { setAt(n); tabs.current[n]?.focus(); };
  useEffect(() => { // a search with nothing on this shelf opens the first one that has some: "anime" is found whichever tab you were on
    if (!q.trim() || !Array.isArray(list) || (!walls && !useWalls.getState().failed) || count(SHELVES[at].kind)) return;
    const n = SHELVES.findIndex((x) => count(x.kind));
    if (n >= 0) setAt(n);
  }, [q, list, walls]); // eslint-disable-line react-hooks/exhaustive-deps -- not when you pick a tab yourself
  useEffect(() => { // on a phone the picked tab can sit past the edge of the row; only the row moves, never the page
    const tab = tabs.current[at], row = tab?.parentElement;
    if (!tab || !row) return;
    const t = tab.getBoundingClientRect(), r = row.getBoundingClientRect();
    row.scrollLeft += Math.max(0, t.right - r.right) || Math.min(0, t.left - r.left);
  }, [at, got]); // got: the counts widen the tabs once they load
  const key = (e: KeyboardEvent) => {
    const to = e.key === "ArrowRight" ? (at + 1) % SHELVES.length : e.key === "ArrowLeft" ? (at + SHELVES.length - 1) % SHELVES.length : e.key === "Home" ? 0 : e.key === "End" ? SHELVES.length - 1 : -1;
    if (to >= 0) { e.preventDefault(); go(to); }
  };
  const s = SHELVES[at];
  return (
    <section aria-labelledby="catalogue-h" className="space-y-5 rounded-2xl border border-line bg-surface-2 p-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="catalogue-h" className="font-display text-[18px] font-semibold tracking-tight text-ink">Catalogue</h2>
          <p className="mt-0.5 text-body text-ink-2">Made by us, free to use, and checked before anything is used. Try one on first; nothing is saved until you install it.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative block">
            <span className="sr-only">Search the Catalogue</span>
            <Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search themes and parts" className="w-56 rounded-md border border-control bg-bg py-1.5 pl-8 pr-2.5 text-body text-ink outline-none focus:border-accent" />
          </label>
          <Segmented name="Order by" value={by} options={[{ v: "popular", label: "Picks" }, { v: "new", label: "New" }]} onChange={setBy} />
        </div>
      </div>
      {Array.isArray(list) && !q && s.kind === "theme" && <Featured list={list} src={src} open={(e) => { setAt(Math.max(0, SHELVES.findIndex((x) => x.kind === e.kind))); setQ(e.name); }} />}
      <ToolsPanel />
      <div role="tablist" aria-label="Catalogue shelves" onKeyDown={key} className="flex gap-1 overflow-x-auto border-b border-line pb-px" style={{ scrollbarWidth: "thin" }}>
        {SHELVES.map((x, i) => (
          <button key={x.kind} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${x.kind}`} aria-selected={at === i} aria-controls="shelf-panel" tabIndex={at === i ? 0 : -1} onClick={() => setAt(i)}
            className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-body font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${at === i ? "border-accent text-ink" : "border-transparent text-ink-2 pointer-fine:hover:text-ink"}`}>
            {x.tab}{count(x.kind) !== null && <span className="ml-1.5 text-caption text-ink-3">{count(x.kind)}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="shelf-panel" aria-labelledby={`tab-${s.kind}`} className="space-y-8">
        {s.kind === "wallpaper" && <WallLibrary market={q} />}
        {!(s.kind === "wallpaper" && q && Array.isArray(list) && walls && findWalls(walls, q).length > 0 && !list.some((e) => e.kind === "wallpaper" && matches(e, q))) /* wallpapers found: no word about packs that don't match */ && <Shelf key={s.kind} s={s} entries={Array.isArray(list) ? list.filter((e) => e.kind === s.kind) : list} q={q} by={by} src={src} reload={load} />}
      </div>
    </section>
  );
}
