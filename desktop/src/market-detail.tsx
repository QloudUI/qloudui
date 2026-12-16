import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Flag, Image, Link2, Store } from "lucide-react";
import { byId } from "./modules";
import { Empty, Header, Loading, LoadFailed } from "./pages";
import { Preview, Stage } from "./preview";
import { useDraft } from "./theme-state";
import { fetchItem, looksOf, source } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { changesOf } from "./changes";
import { connected, fileUrl, install, REASONS, reportTheme, themeOf, useCommunity, type Listed, type Reason } from "./community";
import { detailUrl } from "./share";
import { makerOf } from "./market";
import { KindChip, putEntry, SHELVES } from "./shelf";
import { Thumb, useSeenItem } from "./shelf-thumb";
import type { Entry, Item } from "./schema/catalogue";
import type { Theme } from "./schema/theme";

/*
 * One theme, or one part, on its own page (#/market/theme/:id): the big picture, the name, who made it, what it changes, Install, Try and a link to
 * share. The id is a catalogue entry's id, or a community theme's (a UUID). Both cards in the Marketplace link here.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
type Found = { from: "catalogue"; entry: Entry } | { from: "community"; theme: Listed };

function useFound(id: string, round: number) {
  const [found, setFound] = useState<Found | null | string | undefined>(undefined), made = useCatalogue((x) => x.items[id]?.entry);
  useEffect(() => {
    let here = true; setFound(undefined);
    const done = (x: Found | null | string) => { if (here) setFound(x); };
    if (UUID.test(id)) { if (!connected()) done(null); else void themeOf(id).then((t) => done(typeof t === "string" ? t : t && { from: "community", theme: t })); }
    else if (made) done({ from: "catalogue", entry: made });
    else source.list().then((l) => done((e => e && !e.disabled ? { from: "catalogue" as const, entry: e } : null)(l.find((x) => x.id === id))), () => done("This theme couldn't be loaded. Check your connection."));
    return () => { here = false; };
  }, [id, round, made]);
  return found;
}

function ShareLink({ id }: { id: string }) {
  const url = detailUrl(id), [said, setSaid] = useState({ text: "", n: 0 });
  const copy = () => { void navigator.clipboard?.writeText(url).then(() => setSaid((x) => ({ text: "Link copied.", n: x.n + 1 })), () => setSaid((x) => ({ text: "Couldn't copy. Select the link and copy it.", n: x.n + 1 }))); };
  return (
    <div>
      <label htmlFor="share-link" className="text-caption font-medium text-ink-2">Share this theme</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input id="share-link" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 basis-60 rounded-md border border-control bg-bg px-2.5 py-1.5 text-body text-ink outline-none focus:border-accent" />
        <button type="button" className="btn btn-secondary btn-sm" onClick={copy}><Link2 size={14} aria-hidden /> Copy link</button>
      </div>
      <p role="status" className="mt-1 text-caption text-ink-2"><span key={said.n}>{said.text}</span></p>
    </div>
  );
}

/** A catalogue entry: it is fetched and checked, so "What it changes" is read from the item itself. */
function EntryBody({ e, say }: { e: Entry; say: (t: string) => void }) {
  const state = useSeenItem(e, source), plugin = e.kind === "plugin", noun = SHELVES.find((x) => x.kind === e.kind)?.noun ?? e.kind;
  const draft = useDraft((x) => x.draft), [busy, setBusy] = useState(false), [trying, setTrying] = useState<{ item: Item; worn: Theme } | null>(null);
  const item = state.item && state.item !== "failed" ? state.item : null, c = item ? changesOf(item) : null;
  const put = async () => { setBusy(true); const r = await putEntry(e, source); setBusy(false); say(r.say); if (r.done) setTrying(null); };
  const tryOn = async () => {
    setBusy(true); const v = await fetchItem(source, e), worn = v.ok ? (await import("./catalogue-try")).wornWith(draft, v.item) : null; setBusy(false);
    if (v.ok) { setTrying({ item: v.item, worn: worn! }); say(`Trying ${e.name} on your theme. Nothing is saved.`); } else say(v.say);
  };
  return (
    <>
      <div className="[&_.theme-pic]:cursor-default [&_.theme-pic]:overflow-hidden [&_.theme-pic]:rounded-xl [&_.theme-pic]:border [&_.theme-pic]:border-line"><Thumb entry={e} state={state} /></div>
      <div className="space-y-4">
        <div><KindChip kind={e.kind} /><h2 className="mt-1.5 font-display text-[26px] font-bold leading-tight text-ink [overflow-wrap:anywhere]">{e.name}</h2><p className="text-body text-ink-3">By QloudUI</p></div>
        <p className="text-body text-ink-2">{e.line}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void put()}>{busy ? "Working…" : plugin ? "Turn on" : e.kind === "wallpaper" ? "Add" : "Install"}</button>
          {!plugin && e.kind !== "wallpaper" && <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void tryOn()}>Try on</button>}
        </div>
        <ShareLink id={e.id} />
      </div>
      <section aria-labelledby="changes-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)] lg:col-span-2">
        <h3 id="changes-h" className="text-label font-semibold text-ink">What it changes</h3>
        {state.item === "failed" ? <p className="mt-1 text-body text-ink-2">Couldn't load the details of this {noun}.</p>
          : !c ? <Loading what="what it changes" />
          : <dl className="mt-2 grid gap-3 text-body text-ink-2 sm:grid-cols-3">
              <div><dt className="font-semibold text-ink">Changes</dt><dd><ul className="list-disc pl-4">{c.changes.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
              <div><dt className="font-semibold text-ink">Reads</dt><dd>{c.reads.length ? c.reads.join(", ") : "Nothing from your PC"}</dd></div>
              <div><dt className="font-semibold text-ink">Can do</dt><dd>{c.can.join(" ")}</dd></div>
            </dl>}
      </section>
      {trying && (
        <div className="lg:col-span-2"><Stage trying={{ theme: trying.worn, add: () => void put(), word: `Install ${e.name}` }}><Preview t={trying.worn} looks={looksOf(trying.item)} open={e.kind === "start" ? "start" : e.kind === "launcher" ? "launcher" : undefined} /></Stage>
          <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={() => { setTrying(null); say(`Stopped trying. Your ${noun} is as it was.`); }}>Stop trying</button></div>
      )}
    </>
  );
}

/** Tell QloudUI something is wrong with a theme someone else published. */
function Report({ t }: { t: Listed }) {
  const me = useCommunity((s) => s.me), [open, setOpen] = useState(false), [reason, setReason] = useState<Reason | "">(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [sent, setSent] = useState(false), [said, setSaid] = useState({ text: "", n: 0 }), told = useRef<HTMLParagraphElement>(null);
  if (me?.id === t.owner) return null;
  const send = async () => {
    if (!reason || busy) return;
    setBusy(true); const r = await reportTheme(t.id, reason, note); setBusy(false);
    setSent(r.ok); setSaid((x) => ({ text: r.say, n: x.n + 1 }));
    if (r.ok) told.current?.focus(); // the form goes: the keyboard stays here, not back at the top
  };
  const field = "mt-1 block w-full rounded-md border border-control bg-bg px-2.5 text-body text-ink outline-none focus:border-accent";
  return (
    <div>
      {!sent && <button type="button" className="btn btn-ghost btn-sm -ml-2" aria-expanded={open} onClick={() => setOpen(!open)}><Flag size={14} aria-hidden /> Report this theme</button>}
      {open && !sent && (!me?.name
        ? <p className="mt-1 text-body text-ink-2">To report it, first <Link to="/profile" className="text-accent underline">{me ? "pick a name on your Profile" : "sign in on your Profile"}</Link>. The maker isn't told who reported it.</p>
        : <form className="mt-2 space-y-3 rounded-xl border border-line bg-surface p-4" onSubmit={(e) => { e.preventDefault(); void send(); }}>
            <label className="block text-caption text-ink-2">What's wrong with it?
              <select required value={reason} onChange={(e) => setReason(e.target.value as Reason)} className={`${field} h-10`}>
                <option value="" disabled>Choose one</option>
                {Object.entries(REASONS).map(([k, say]) => <option key={k} value={k}>{say}</option>)}
              </select>
            </label>
            <label className="block text-caption text-ink-2">Anything that helps us check, such as a link to the original
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} className={`${field} resize-y py-1.5`} />
            </label>
            <p className="text-caption text-ink-3">The maker isn't told who reported it.</p>
            <button type="submit" className="btn btn-secondary btn-sm" aria-disabled={busy}>{busy ? "Sending…" : "Send report"}</button>
          </form>)}
      <p ref={told} tabIndex={-1} role="status" className={`text-body text-ink outline-none ${said.text ? "mt-2" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
    </div>
  );
}

/** A community theme: its picture, its maker and Install. There is no Try for these: the file is only opened when you install it. */
function ThemeBody({ t, say }: { t: Listed; say: (t: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="theme-pic overflow-hidden rounded-xl border border-line" style={{ cursor: "default" }}>{t.picture ? <img src={fileUrl(t.picture)} alt={`${t.name}, as its maker pictured it`} className="size-full object-cover" /> : <Image size={28} aria-hidden className="text-ink-3" />}</div>
      <div className="space-y-4">
        <div>
          <KindChip kind="theme" /><h2 className="mt-1.5 font-display text-[26px] font-bold leading-tight text-ink [overflow-wrap:anywhere]">{t.name}</h2>
          <p className="text-body text-ink-3">By <Link to={`/profile?id=${t.owner}`} className="text-accent underline-offset-2 hover:underline">{makerOf(t)}</Link></p>
        </div>
        {t.hidden && <p className="rounded-lg border border-line bg-surface p-3 text-body text-ink [overflow-wrap:anywhere]">QloudUI took this off the Marketplace, so only you see it: {t.hidden}</p>}
        {t.about && <p className="text-body text-ink-2 [overflow-wrap:anywhere]">{t.about}</p>}
        <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" disabled={busy} onClick={async () => { setBusy(true); const text = await install(t); setBusy(false); say(text); }}>{busy ? "Working…" : "Install"}</button></div>
        <ShareLink id={t.id} />
        <Report t={t} />
      </div>
      <section aria-labelledby="changes-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)] lg:col-span-2">
        <h3 id="changes-h" className="text-label font-semibold text-ink">What it changes</h3>
        <p className="mt-1 text-body text-ink-2">Installing downloads the theme and checks it first, the same as any file from a stranger. Pinned apps never come along. You can undo it afterwards.</p>
      </section>
    </>
  );
}

export function ThemeDetail() {
  const m = byId("market")!, { id = "" } = useParams(), [round, setRound] = useState(0), found = useFound(id, round), [said, setSaid] = useState({ text: "", n: 0 });
  const say = (text: string) => setSaid((x) => ({ text, n: x.n + 1 }));
  const name = found && typeof found === "object" ? (found.from === "catalogue" ? found.entry : found.theme).name : "";
  useEffect(() => { if (name) document.title = `${name} · QloudUI`; }, [name, id]); // a bookmark or a shared tab says which theme
  return (
    <>
      <Header m={m} />
      <div className="max-w-5xl space-y-5 px-8 py-6">
        <Link to="/market" className="btn btn-ghost btn-sm -ml-2 w-fit"><ArrowLeft size={14} aria-hidden /> Back to the Marketplace</Link>
        <p role="status" className={`text-body text-ink [overflow-wrap:anywhere] ${said.text ? "" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
        {found === undefined ? <Loading what="this theme" />
          : typeof found === "string" ? <LoadFailed retry={() => setRound((n) => n + 1)}>{found}</LoadFailed>
          : !found ? <Empty icon={Store} title="That theme isn't here" action={<Link to="/market" className="btn btn-secondary btn-sm">Go to the Marketplace</Link>}>It may have been taken down, or the link is wrong.</Empty>
          : <div className="grid items-start gap-6 lg:grid-cols-2">{found.from === "catalogue" ? <EntryBody key={id} e={found.entry} say={say} /> : <ThemeBody key={id} t={found.theme} say={say} />}</div>}
      </div>
    </>
  );
}
