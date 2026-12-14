import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Search } from "lucide-react";
import { Empty } from "./pages";
import { Preview, Segmented, Stage } from "./preview";
import { useDraft } from "./theme-state";
import { DockLook, plateStyle, useDockReadings } from "./dock-look";
import { fetchItem, installItem, listItems, matches, removeItem, sorted, source, type Source } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { useOs } from "./computer";
import type { Entry, Item } from "./schema/catalogue";

/*
 * The Docks shelf (docs/catalogue-plan.md, sections 4 and 5): the Catalogue's docks, with search and Popular or New.
 * Try on lays a dock over your own theme and saves nothing. Install replaces only the dock. Remove puts the previous one back.
 * A thumbnail is fetched and drawn only when it scrolls into view. The shelf works with no server: it reads the same list
 * from the committed fixture until the live table exists (catalogue.ts, `source`).
 */
const COLOURS = { accent: "#5cd2ff", text: "#ffffff", surface: "#1c2230" };

/** A dock drawn small on a neutral stand-in, once it is on screen. */
export function DockThumb({ entry, src }: { entry: Entry; src: Source }) {
  const box = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false), [item, setItem] = useState<Item | null | "failed">(null), now = useMemo(() => new Date(), []);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return setSeen(true); // no observer to ask: draw it now
    const io = new IntersectionObserver((hits) => { if (hits.some((h) => h.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "120px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  const url = src.previewUrl(entry);
  useEffect(() => {
    if (!seen || url) return;
    let here = true;
    void fetchItem(src, entry).then((v) => { if (here) setItem(v.ok ? v.item : "failed"); });
    return () => { here = false; };
  }, [seen, url, src, entry]);
  const look = item && item !== "failed" ? item : null, readings = useDockReadings(look, now);
  return (
    <div ref={box} data-thumb={entry.id} className="theme-pic">
      {seen && url ? <img src={url} alt="" loading="lazy" className="size-full object-cover" /> : look ? (
        <div style={{ position: "relative", display: "flex", gap: 6, alignItems: "center", justifyContent: "center", width: "74%", height: "34%", padding: 6, boxSizing: "border-box", borderRadius: 14, background: `${COLOURS.surface}cc`, border: `1px solid ${COLOURS.text}22`, ...plateStyle(look, COLOURS) }}>
          <DockLook item={look} colours={COLOURS} readings={readings} />
          {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ flex: "none", height: "72%", aspectRatio: "1", borderRadius: 6, background: i < 3 ? COLOURS.accent : `${COLOURS.text}33` }} />)}
        </div>
      ) : item === "failed" ? <span className="text-[12px] text-ink-3">Couldn't load</span> : null}
    </div>
  );
}

export function DocksShelf({ src = source }: { src?: Source }) {
  const mac = useOs() === "mac"; // a Mac keeps Apple's own Dock: the preview draws none of these there
  const [list, setList] = useState<Entry[] | string | null>(null), [q, setQ] = useState(""), [by, setBy] = useState<"popular" | "new">("popular");
  const [trying, setTrying] = useState<{ entry: Entry; item: Item } | null>(null), [busy, setBusy] = useState(""), [said, setSaid] = useState({ text: "", n: 0 });
  const draft = useDraft((s) => s.draft), mine = useCatalogue((s) => s.items), on = useCatalogue((s) => s.docks[s.docks.length - 1]);
  const load = () => { setList(null); void listItems(src).then(setList); };
  useEffect(load, [src]); // eslint-disable-line react-hooks/exhaustive-deps -- load only reads src
  const say = (text: string) => setSaid((x) => ({ text, n: x.n + 1 }));
  const shown = useMemo(() => (Array.isArray(list) ? sorted(list.filter((e) => matches(e, q)), by) : []), [list, q, by]);
  const tryOn = async (e: Entry) => { setBusy(e.id); const v = await fetchItem(src, e); setBusy(""); if (v.ok) { setTrying({ entry: e, item: v.item }); say(`Trying ${e.name} on your theme. Nothing is saved.`); } else say(v.say); };
  const put = async (e: Entry) => { setBusy(e.id); const text = await installItem(e, src); setBusy(""); say(text); if (text.includes("is your dock now")) setTrying(null); };
  return (
    <section aria-labelledby="docks-h" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="docks-h" className="text-[13px] font-semibold text-ink-2">Docks</h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative block">
            <span className="sr-only">Search docks</span>
            <Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search docks" className="w-48 rounded-md border border-control bg-bg py-1.5 pl-8 pr-2.5 text-[13px] text-ink outline-none focus:border-accent" />
          </label>
          <Segmented name="Order docks by" value={by} options={[{ v: "popular", label: "Popular" }, { v: "new", label: "New" }]} onChange={setBy} />
        </div>
      </div>
      {mac && <p className="text-[13px] text-ink-2">These docks replace the dock QloudUI draws on Windows. A Mac keeps Apple's own Dock, so to see one here, pick Windows on the Dashboard.</p>}
      <p role="status" className={`text-[13px] text-ink [overflow-wrap:anywhere] ${said.text ? "" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
      {trying && (
        <div data-trying-dock={trying.entry.id}>
          <Stage trying={{ theme: draft, add: () => void put(trying.entry), word: `Install ${trying.entry.name}` }}><Preview t={draft} dockLook={trying.item} /></Stage>
          <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={() => { setTrying(null); say("Stopped trying. Your dock is as it was."); }}>Stop trying</button>
        </div>
      )}
      {list === null ? <p className="text-[13px] text-ink-2">Loading docks…</p>
        : typeof list === "string" ? <p role="alert" className="text-[13px] text-ink">{list} <button type="button" className="text-accent underline" onClick={load}>Try again</button></p>
        : !shown.length ? <Empty icon={Search} title={q ? "No dock matches" : "No docks yet"}>{q ? "Try another word." : "Docks show up here as they are added."}</Empty>
        : (
          <ul className="theme-grid">
            {shown.map((e) => (
              <li key={e.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--edge)]">
                <DockThumb entry={e} src={src} />
                <div className="p-3">
                  <h3 className="truncate text-[14px] font-semibold text-ink">{e.name}{on === e.id && <Check size={13} aria-label="On your desktop" className="ml-1.5 inline text-accent" />}</h3>
                  <p className="mt-0.5 line-clamp-2 text-[13px] text-ink-2">{e.line}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-secondary btn-sm" disabled={!!busy} onClick={() => void tryOn(e)} aria-label={`Try on ${e.name}`}>{busy === e.id ? "Working…" : "Try on"}</button>
                    {mine[e.id] ? <button type="button" className="btn btn-secondary btn-sm" onClick={() => { removeItem(e); if (trying?.entry.id === e.id) setTrying(null); say(`${e.name} is removed. Your previous dock is back.`); }} aria-label={`Remove ${e.name}`}>Remove</button>
                      : <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => void put(e)} aria-label={`Install ${e.name}`}>Install</button>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}
