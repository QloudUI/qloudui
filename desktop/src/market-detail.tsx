import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Bookmark, Eye, Flag, Link2, Store } from "lucide-react";
import { Empty, Loading, LoadFailed } from "./pages";
import { fetchItem, source } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { CursorBoard, CursorFiles } from "./cursor-face";
import { canWear } from "./cursor-here";
import type { PackId } from "./cursor-packs";
import { changesOf } from "./changes";
import { connected, fileUrl, listThemes, mineWith, REASONS, reportTheme, setSave, themeOf, useCommunity, versionsOf, type Listed, type Reason, type Version } from "./community";
import { madeFor, useOs } from "./computer";
import { MarketBar } from "./market-bar";
import { MarketFrame, place } from "./market";
import { CATEGORIES, many, partsOn, tooNew } from "./market-facts";
import { FollowButton, FollowSaid, Small, usePeople } from "./people";
import { useEffects } from "./prefs";
import { Reviews } from "./reviews";
import { shareUrl } from "./share";
import { Row, useTryOn } from "./shelf";
import { KindChip, MadeBy, MainButton, Picture, ThingCard } from "./thing-card";
import { maySee, signedIn, useVisitor } from "./owned";
import { note, noun, official, shared, useHave, weightOf, type Thing } from "./things";
import type { Item } from "./schema/catalogue";

/*
 * One thing on its own page (#/market/theme/:id): the big picture, the name, Get and Try on, who made it and Follow, what it changes,
 * what people say about it, and more by the same person. The id is a catalogue entry's id, or a published thing's (a UUID). Every card and QR code leads here.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function useFound(id: string, round: number) {
  const [got, setGot] = useState<Thing | null | string | undefined>(undefined), made = useCatalogue((x) => (id.startsWith("made-") ? x.items[id]?.entry : undefined)), mine = useCatalogue((x) => !!x.items[id]); // taken off the shelf, it still opens for whoever has it
  useEffect(() => {
    let here = true; setGot(undefined);
    const done = (x: Thing | null | string) => { if (here) setGot(x); };
    if (UUID.test(id)) { if (!connected()) done(null); else void themeOf(id).then((t) => done(t && typeof t === "object" ? shared(t) : t)); }
    else if (made) done(official(made));
    else source.list().then((l) => done(((e) => (e && (!e.disabled || mine) ? official(e) : null))(l.find((x) => x.id === id))), () => done("This couldn't be loaded. Check your connection."));
    return () => { here = false; };
  }, [id, round, made, mine]);
  return got;
}

function ShareLink({ id }: { id: string }) {
  const url = shareUrl(id), [said, setSaid] = useState({ text: "", n: 0 });
  const copy = () => { void navigator.clipboard?.writeText(url).then(() => setSaid((x) => ({ text: "Link copied.", n: x.n + 1 })), () => setSaid((x) => ({ text: "Couldn't copy. Select the link and copy it.", n: x.n + 1 }))); };
  return (
    <div>
      <label htmlFor="share-link" className="text-caption font-medium text-ink-2">Share it</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input id="share-link" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 basis-60 rounded-md border border-control bg-bg px-2.5 py-1.5 text-body text-ink outline-none focus:border-accent" />
        <button type="button" className="btn btn-secondary btn-sm" onClick={copy}><Link2 size={14} aria-hidden /> Copy link</button>
      </div>
      <p role="status" className="mt-1 text-caption text-ink-2"><span key={said.n}>{said.text}</span></p>
    </div>
  );
}

/** Does it suit this computer? From what the app already measured here (Settings, Effects). */
function FitNote({ item }: { item: Item }) {
  const { slow, slowWhy, effects } = useEffects(), { glass, moving } = weightOf(item), uses = [glass && "glass", moving && "motion"].filter(Boolean).join(" and ");
  const light = effects === "light" || (effects === "auto" && slow);
  const text = !uses ? "Light on any computer." : light ? `Made lighter here${slowWhy ? ` (${slowWhy})` : ""}: QloudUI draws it without ${uses}, so it stays smooth.` : `Uses ${uses}. This computer handles it.`;
  return <p data-fit={!uses ? "light" : light ? "lighter" : "ok"} className="mt-4 border-t border-line pt-3 text-body text-ink-2">{text}</p>;
}
const DAY = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric" });
/** What the check read from something published, and the server's numbers. One from before that says less, so the page does too. */
function Facts({ t }: { t: Listed }) {
  const os = useOs(), parts = t.kind && t.kind !== "theme" ? [] : partsOn(t.parts ?? [], os), [was, setWas] = useState<Version[]>([]);
  useEffect(() => { let here = true; if ((t.release ?? 1) > 1) void versionsOf(t.id).then((v) => { if (here) setWas(v); }); return () => { here = false; }; }, [t.id, t.release]);
  const facts: [string, string][] = [
    ["For", t.platforms?.length ? madeFor(t.platforms).replace("Made for ", "") : ""], ["Style", t.category ? CATEGORIES[t.category] : ""],
    [t.updated_at ? "Updated" : "Published", DAY.format(new Date(t.updated_at ?? t.published_at))],
    ["Version", t.version ?? ""], ["Theme format", t.format ? String(t.format) : ""], ["Downloaded by", t.installs === undefined ? "" : t.installs ? many(t.installs, "account") : "No one yet"], ["Saved by", t.saves ? many(t.saves, "account") : ""],
  ];
  return (
    <>
      {parts.length > 0 && <>
        <p className="mt-4 text-body text-ink-2">{os === "mac" ? "On a Mac" : "On Windows"}, part by part:</p>
        <ul className="mt-2 grid gap-x-6 text-body sm:grid-cols-2">{parts.map((p) => <li key={p.name} className="flex justify-between gap-4 border-b border-line py-1.5"><span className="text-ink">{p.name}</span><span className="text-right text-ink-3">{p.how}</span></li>)}</ul>
      </>}
      <dl className="mt-4 grid grid-cols-2 gap-3 text-body sm:grid-cols-4">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-caption text-ink-3">{k}</dt><dd className="text-ink">{v}</dd></div>)}</dl>
      {t.note && <p className="mt-4 text-body text-ink-2 [overflow-wrap:anywhere]"><span className="font-semibold text-ink">New in this version:</span> {t.note}</p>}
      {was.length > 0 && <details className="mt-3 text-body text-ink-2"><summary className="cursor-pointer text-ink">Earlier versions</summary>
        <ul className="mt-2 space-y-1.5">{was.map((v) => <li key={v.release} className="[overflow-wrap:anywhere]">{DAY.format(new Date(v.made_at))}{v.version && `, version ${v.version}`}{v.note && `: ${v.note}`}</li>)}</ul></details>}
    </>
  );
}
/** What it changes, what it reads and what it can do, read from the item itself once it's fetched and checked. */
function Changes({ t }: { t: Thing }) {
  const [item, setItem] = useState<Item | null | string>(null);
  useEffect(() => { let here = true; if (t.entry) void fetchItem(t.src, t.entry).then((v) => { if (here) setItem(v.ok ? v.item : v.say); }); return () => { here = false; }; }, [t]);
  const c = item && typeof item === "object" ? changesOf(item) : null;
  return (
    <section aria-labelledby="changes-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
      <h2 id="changes-h" className="text-title font-semibold text-ink">What it changes</h2>
      {!t.entry ? <p className="mt-2 max-w-[70ch] text-body text-ink-2">It's a full theme: wallpaper, colours and every part. It's checked again on your computer as it arrives, and lands in your Themes. Nothing on your desktop changes until you use it, and Undo brings back what you had.</p>
        : typeof item === "string" ? <p className="mt-2 text-body text-ink-2">{item}</p>
        : !c ? <Loading what="what it changes" />
        : <><dl className="mt-3 grid gap-4 text-body text-ink-2 @2xl:grid-cols-3">
            <div><dt className="font-semibold text-ink">Changes</dt><dd><ul className="list-disc pl-4">{c.changes.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
            <div><dt className="font-semibold text-ink">Reads</dt><dd>{c.reads.length ? c.reads.join(", ") : "Nothing from your PC"}</dd></div>
            <div><dt className="font-semibold text-ink">Can do</dt><dd>{c.can.join(" ")}</dd></div>
          </dl><FitNote item={item as Item} /></>}
      {t.listed && <Facts t={t.listed} />}
    </section>
  );
}

/** Tell QloudUI something is wrong with what someone else published. */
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
      {!sent && <button type="button" className="btn btn-ghost btn-sm -ml-2" aria-expanded={open} onClick={() => setOpen(!open)}><Flag size={14} aria-hidden /> Report it</button>}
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

/** Who built it, with Follow, and a way to their profile. */
function Maker({ t }: { t: Listed }) {
  const state = usePeople(t.owner), { people, me, own } = state, p = t.profiles, name = p?.name ?? "Someone", known = people && typeof people === "object" ? people : null;
  const n = known?.followers?.n;
  return (
    <section aria-labelledby="maker-h" className="rounded-xl border border-line bg-surface p-4">
      <h2 id="maker-h" className="text-caption font-medium text-ink-3">Made by</h2>
      <div className="mt-2 flex items-center gap-3">
        <Small p={{ id: t.owner, name, avatar: p?.avatar ? fileUrl(p.avatar) : null }} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-label font-semibold text-ink"><Link to={`/profile?id=${t.owner}`} className="underline-offset-2 hover:underline">{name}</Link></p>
          <p className="text-caption text-ink-3 [overflow-wrap:anywhere]">{[p?.username && `@${p.username}`, n !== undefined && `${n} follower${n === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}</p>
        </div>
        {own ? <span className="text-caption text-ink-3">That's you</span>
          : known && (me ? <FollowButton name={name} on={known.yours} press={() => void state.follow({ id: t.owner, name, username: p?.username ?? "", avatar: null, open: true, yours: known.yours }, !known.yours)} />
            : <Link to={`/profile?next=${t.owner}`} className="btn btn-secondary btn-sm">Sign in to follow</Link>)}
      </div>
      <FollowSaid said={state.said} />
    </section>
  );
}

/** More by the same person, or more of the same kind from QloudUI. */
function More({ t, ...tr }: { t: Thing; tryOn: (t: Thing) => void; trying?: string }) {
  const [list, setList] = useState<Thing[]>([]), by = t.by?.id;
  useEffect(() => {
    let here = true; const put = (l: Thing[]) => { if (here) setList(l.filter((x) => x.id !== t.id).slice(0, 4)); };
    if (t.listed && by) void listThemes(by).then((l) => { if (Array.isArray(l)) put(l.map(shared)); });
    else source.list().then((l) => put(l.filter((e) => e.kind === t.kind && !e.disabled).sort((a, b) => b.popular - a.popular).map((e) => official(e))), () => {});
    return () => { here = false; };
  }, [t, by]);
  if (!list.length) return null;
  return <Row id="more-h" title={t.by ? `More by ${t.by.name}` : `More ${noun(t.kind)}s`}><ul className="thing-row">{list.map((x) => <ThingCard key={x.id} t={x} chip={!!t.by} onTry={tr.tryOn} trying={tr.trying === x.id} />)}</ul></Row>;
}

const SAVED = (name: string) => `${name} is in your library, under Saved.`;
/** Saving something for later, and whether your account downloaded it, which a review needs. `have`: it's on this computer. */
function useKept(l: Listed | null, have: boolean) {
  const id = useCommunity((s) => s.me?.id), what = l && id && id !== l.owner ? l.id : null, [mine, setMine] = useState<{ saved: boolean; installed: boolean } | null>(null);
  const look = useCallback(() => { if (what) void mineWith(what).then(setMine); else setMine(null); }, [what]);
  useEffect(look, [look, have]); // a download was counted meanwhile
  const keep = async () => {
    const on = !mine!.saved; setMine({ ...mine!, saved: on }); // at once, and back when the server says no
    const no = await setSave(l!.id, on);
    if (no) setMine((x) => x && { ...x, saved: !on });
    note(no || (on ? SAVED(l!.name) : `${l!.name} isn't saved any more.`));
  };
  /** Someone without an account: ask first, then save it. */
  const keepNew = async () => {
    if (!(await signedIn(`save ${l!.name}`)) || useCommunity.getState().me?.id === l!.owner) return;
    const no = await setSave(l!.id, true);
    note(no || SAVED(l!.name)); void mineWith(l!.id).then(setMine);
  };
  return { mine, keep, keepNew };
}

/** Which cursor pack this is, once its file is read. */
function usePack(t: Thing) {
  const [pack, setPack] = useState<PackId | null>(null);
  useEffect(() => { let here = true; if (t.kind === "cursor" && t.entry) void fetchItem(t.src, t.entry).then((v) => { if (here && v.ok && v.item.kind === "cursor") setPack(v.item.pack); }); return () => { here = false; }; }, [t]);
  return pack;
}
function Body({ t }: { t: Thing }) {
  const tr = useTryOn(), { mine, on } = useHave(t), tries = t.entry && t.kind !== "plugin" && t.kind !== "wallpaper" && t.kind !== "cursor", l = t.listed, pack = usePack(t);
  const me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready), kept = useKept(l, mine), own = !!l && me?.id === l.owner, visitor = useVisitor(), social = l?.release !== undefined; // a server without saves and reviews says nothing about them
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 @3xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="detail-pic overflow-hidden rounded-xl border border-line">{visitor && !mine ? ( // as small as on its card
          <div className="flex min-h-[12rem] flex-col items-center justify-center gap-3 bg-surface-2 p-4 @xl:aspect-video">
            <div className="w-full max-w-[18rem] overflow-hidden rounded-lg border border-line"><Picture t={t} alt={`${t.name}, as its maker pictured it`} /></div>
            {ready && <button type="button" className="btn btn-secondary btn-sm" onClick={() => void maySee(`see ${t.name} large`)}>Sign in to see it large</button>}
          </div>) : <Picture t={t} alt={`${t.name}, as its maker pictured it`} />}</div>
        <div className="space-y-4">
          <div>
            <KindChip kind={t.kind} />
            <h2 className="mt-2 font-display text-[28px] font-bold leading-tight tracking-[-0.02em] text-ink [overflow-wrap:anywhere]">{t.name}</h2>
            {!l && <div className="mt-1.5"><MadeBy t={t} /></div>}
          </div>
          {l?.hidden && <p className="rounded-lg border border-line bg-surface p-3 text-body text-ink [overflow-wrap:anywhere]">QloudUI took this off the Marketplace, so only you see it: {l.hidden}</p>}
          {t.line && <p className="text-label text-ink-2 [overflow-wrap:anywhere]">{t.line}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <MainButton t={t} size="" />
            {tries && <button type="button" data-try={t.id} className="btn btn-secondary" onClick={() => void tr.tryOn(t)}><Eye size={15} aria-hidden /> Try on</button>}
            {pack && !(mine && canWear()) && <CursorFiles t={t} pack={pack} />}
            {kept.mine && <button type="button" className="btn btn-secondary" aria-pressed={kept.mine.saved} onClick={() => void kept.keep()}><Bookmark size={15} aria-hidden fill={kept.mine.saved ? "currentColor" : "none"} /> {kept.mine.saved ? "Saved" : "Save"}</button>}
            {ready && !me && social && <button type="button" className="btn btn-ghost" onClick={() => void kept.keepNew()}><Bookmark size={15} aria-hidden /> Save</button>}
          </div>
          <p className="text-caption text-ink-3">{on ? "It's in use now." : mine ? "It's saved on this computer and works without internet." : `Free${connected() ? " with an account" : ""}. It's saved on this computer, and nothing changes until you use it.`}{kept.mine && !kept.mine.installed && !mine && " Your account remembers that you downloaded it, so you can review it. The maker sees only how many did."}</p>
          {!mine && tooNew(l?.format) && <p className="text-body text-ink">It was made with a newer QloudUI. Update QloudUI, then get it.</p>}
          {own && social && <p className="text-body text-ink-2">To change it, <Link to={`/market/publish?over=${l.id}`} className="text-accent underline">publish an update</Link>. Its link, reviews and numbers stay.</p>}
          {l && <Maker t={l} />}
          <ShareLink id={t.id} />
          {l && <Report t={l} />}
        </div>
      </div>
      {tr.stage}
      {pack && <CursorBoard pack={pack} />}
      <Changes t={t} />
      {l && social && <Reviews t={l} installed={mine || !!kept.mine?.installed} />}
      <More t={t} tryOn={tr.tryOn} trying={tr.trying} />
    </>
  );
}

export function ThemeDetail() {
  const { id = "" } = useParams(), [round, setRound] = useState(0), got = useFound(id, round), t = useMemo(() => (got && typeof got === "object" ? got : null), [got]);
  useEffect(() => { if (t) document.title = `${t.name} · QloudUI`; }, [t, id]); // a bookmark or a shared tab says which theme
  return (
    <MarketFrame>
      <Link to={`/market${place.now}`} className="btn btn-ghost btn-sm -ml-2 w-fit"><ArrowLeft size={14} aria-hidden /> Back to Discover</Link>
      {got === undefined ? <Loading what="this" />
        : typeof got === "string" ? <LoadFailed retry={() => setRound((n) => n + 1)}>{got}</LoadFailed>
        : !t ? <Empty icon={Store} title="That isn't here any more" action={<Link to="/market" className="btn btn-secondary btn-sm">Go to the Marketplace</Link>}>Whoever made it may have taken it down or made their profile private, or the link is wrong.</Empty>
        : <Body key={id} t={t} />}
      <MarketBar />
    </MarketFrame>
  );
}
