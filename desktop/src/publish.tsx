import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { CircleCheck, CircleX, ShieldCheck, Upload } from "lucide-react";
import { Empty, Loading } from "./pages";
import { useCatalogue } from "./catalogue-store";
import { useLibrary } from "./library";
import { useDraft } from "./theme-state";
import { isMade, source } from "./catalogue";
import { MarketFrame, NotConnected, ThemeGrid } from "./market";
import { Picture } from "./thing-card";
import { noun, official, type Kind, type Thing } from "./things";
import { connected, levelOf, listThemes, mySubmissions, submit, unseen, useCommunity, type Listed, type Outcome } from "./community";
import { CATEGORIES, type Category } from "./market-facts";
import { first } from "./moments";
import { Qloudy } from "./qloudy";
import type { Theme } from "./schema/theme";
import type { Item } from "./schema/catalogue";

/*
 * Publishing: the rules, what to send, and what came of it. Nothing goes on the Marketplace from here: submit() hands it to QloudUI's
 * server, which checks it and publishes it, or says what to change (community.ts, submission-check.ts).
 */
const RULES = [
  ["Your own work", "Only publish what you made, with pictures you're allowed to share."],
  ["Free for everyone", "No prices, no paid versions, no asking for donations."],
  ["No adverts", "Nothing that promotes a product, a channel or a server. No links and no contact details."],
  ["Nothing harmful", "No programs, scripts or shortcuts to them. Nothing hateful, sexual or meant to trick people."],
] as const;

type Pick = { id: string; name: string; kind: Kind; what: Theme | Extract<Item, { kind: "dock" | "taskbar" | "widget" | "island" | "start" | "launcher" | "plugin" }>; thing: Thing; /** made from someone else's: its name */ remix?: string };
/** What you could publish: the theme you're working on, your saved themes, and what Qloudy made for you. Something you downloaded from someone else only once you've saved changes to it, and then as a remix. */
function useMine(): Pick[] {
  const draft = useDraft((s) => s.draft), saved = useLibrary((s) => s.items), items = useCatalogue((s) => s.items), me = useCommunity((s) => s.me?.id);
  const from = (id: string) => { const s = saved.find((x) => x.id === id); return s?.from && s.from.owner !== me ? { name: s.from.name ?? "someone else's theme", changed: s.versions.length > 0 } : null; };
  const theme = (t: Theme): Pick[] => {
    const of = from(t.metadata.id);
    return of && !of.changed ? [] : [{ id: t.metadata.id, name: t.metadata.name, kind: "theme", what: t, remix: of?.name, thing: { id: t.metadata.id, kind: "theme", name: t.metadata.name, line: "", tags: [], by: null, entry: null, src: source, listed: null, saved: { id: t.metadata.id, baseId: "", savedAt: 0, theme: t, versions: [] } } }];
  };
  return [...theme(draft), ...saved.filter((s) => s.id !== draft.metadata.id).flatMap((s) => theme(s.theme)),
    ...Object.values(items).flatMap(({ entry, item }): Pick[] => (isMade(entry) && item.kind !== "theme" && item.kind !== "wallpaper" && item.kind !== "cursor" ? [{ id: entry.id, name: item.name, kind: item.kind, what: item, thing: official(entry) }] : []))];
}

function Said({ r }: { r: Outcome }) {
  const ok = r.state === "published", Icon = ok ? CircleCheck : CircleX;
  return (
    <div className={`rounded-xl border p-4 ${ok ? "border-line bg-surface" : "border-warn bg-surface"}`}>
      <p className="flex items-start gap-2 text-label font-semibold text-ink"><Icon size={18} aria-hidden className={`mt-0.5 shrink-0 ${ok ? "text-ok" : "text-warn"}`} /><span className="[overflow-wrap:anywhere]">{r.say}</span></p>
      {r.problems.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-11 text-body text-ink [overflow-wrap:anywhere]">{r.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
    </div>
  );
}

const FIELD = "mt-1.5 block w-full rounded-lg border border-control bg-bg px-3 text-body font-normal text-ink outline-none focus:border-accent", LABEL = "block text-label font-semibold text-ink";
function SubmitForm({ yours, onDone }: { /** what you have on the Marketplace */ yours: Listed[]; onDone: (r: Outcome) => void }) {
  const me = useCommunity((s) => s.me)!, mine = useMine(), [q] = useSearchParams(), [picked, setPicked] = useState(q.get("item") ?? "");
  const old = yours.find((t) => t.id === q.get("over")), same = old ? mine.filter((x) => x.kind === (old.kind ?? "theme")) : []; // updating this one: start from yours with its name, or at least of its kind
  const at = mine.find((x) => x.id === picked) ?? same.find((x) => x.name === old!.name) ?? same[0] ?? mine[0];
  const [replaces, setReplaces] = useState<string | null>(q.get("over")), can = yours.filter((t) => t.release !== undefined && (t.kind ?? "theme") === at?.kind), over = can.find((t) => t.id === replaces);
  const [about, setAbout] = useState(""), [category, setCategory] = useState<Category | "">(""), [news, setNews] = useState(""), [agreed, setAgreed] = useState(false), [busy, setBusy] = useState(false), [out, setOut] = useState<Outcome | null>(null), told = useRef<HTMLDivElement>(null);
  useEffect(() => { setAbout(over?.about ?? ""); setCategory(over?.category ?? ""); setNews(""); }, [over?.id]); // eslint-disable-line react-hooks/exhaustive-deps -- what's there now, so an update doesn't wipe it
  const go = async () => {
    if (busy || !agreed || !at) return;
    setBusy(true); setOut(null);
    const r = await submit(at.what, about, { category, note: news, over }).catch((): Outcome => ({ state: "failed", say: "It couldn't be made ready to send. Try again.", problems: [] }));
    setBusy(false); setOut(r);
    if (r.state === "published") { if (!unseen(me)) first("publish"); setAbout(""); setCategory(""); setNews(""); setReplaces(null); setAgreed(false); }
    onDone(r); requestAnimationFrame(() => told.current?.focus());
  };
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); void go(); }}>
      {unseen(me) && <p className="text-body text-ink">{me.open === false ? `Your profile is ${levelOf(me)}` : "You don't show your themes"}, so only you will see what you publish. <Link to="/profile" className="text-accent underline">Change that in Edit profile</Link> to show it to everyone.</p>}
      {!at ? <p className="text-body text-ink-2">The theme you're working on came from someone else. Make it your own and save it first, or <Link to="/templates" className="text-accent underline">start a new one</Link>.</p> : <>
        <fieldset>
          <legend className="mb-2 text-label font-semibold text-ink">What do you want to publish?</legend>
          <div className="pick-grid">
            {mine.map((x) => (
              <label key={x.id} className="pick">
                <input type="radio" name="what" value={x.id} checked={x.id === at.id} onChange={() => { setPicked(x.id); setOut(null); }} className="sr-only" />
                <span aria-hidden className="block overflow-hidden rounded-t-[10px]"><Picture t={x.thing} /></span>
                <span className="block p-2.5"><span className="block truncate text-body font-semibold text-ink">{x.name}</span><span className="block text-caption text-ink-3 first-letter:uppercase">{noun(x.kind)}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {at.remix && <p className="text-body text-ink">It's made from {at.remix}, so it goes out as a remix of it, with that name in the file.</p>}
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          {can.length > 0 && <label className={LABEL}>Publish it as
            <select value={over?.id ?? ""} onChange={(e) => { setReplaces(e.target.value || null); setOut(null); }} className={`${FIELD} h-10`}>
              <option value="">Something new</option>
              {can.map((t) => <option key={t.id} value={t.id}>An update to {t.name}</option>)}
            </select>
          </label>}
          <label className={LABEL}>Style <span className="font-normal text-ink-3">(optional)</span>
            <select value={category} onChange={(e) => setCategory(e.target.value as Category | "")} className={`${FIELD} h-10`}>
              <option value="">Not chosen</option>
              {Object.entries(CATEGORIES).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
            </select>
          </label>
        </div>
        {over && <p className="max-w-2xl text-body text-ink-2 [overflow-wrap:anywhere]">{over.name}'s page, link, reviews and numbers stay, and it opens {over.name === at.name ? "this version" : at.name} from now on. People who downloaded it keep the version they have. The files of the version before stay on QloudUI's server until your next update, so to remove a picture for good, take it down instead.</p>}
        <label className={LABEL}>One line about it <span className="font-normal text-ink-3">(optional)</span>
          <textarea value={about} onChange={(e) => setAbout(e.target.value)} maxLength={300} rows={2} placeholder="What's it like, and who is it for?" className={`${FIELD} max-w-2xl resize-y py-2`} />
        </label>
        {over && <label className={LABEL}>What's new in it <span className="font-normal text-ink-3">(optional)</span>
          <textarea value={news} onChange={(e) => setNews(e.target.value)} maxLength={300} rows={2} className={`${FIELD} max-w-2xl resize-y py-2`} />
        </label>}
        <label className="flex max-w-2xl items-start gap-2.5 text-body text-ink"><input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]" /> I made this, I may share everything in it, and it follows the rules.</label>
        <button type="submit" className="btn btn-primary" aria-disabled={busy || !agreed}><Upload size={15} aria-hidden /> {busy ? "Checking…" : "Submit for the check"}</button>
        {busy && <div className="flex items-center gap-2.5"><Qloudy is="wait" className="size-12" /><p role="status" className="text-body text-ink-2">Sending {at.name} and checking it. This can take a minute with big pictures.</p></div>}
      </>}
      <div ref={told} tabIndex={-1} role="status" className="outline-none">{out && <Said r={out} />}</div>
    </form>
  );
}

export function PublishPage() {
  const me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready), id = me?.name ? me.id : null;
  const [list, setList] = useState<Listed[] | string | null>(null), [sent, setSent] = useState<Awaited<ReturnType<typeof mySubmissions>> | null>(null), [said, setSaid] = useState<Outcome | null>(null);
  const load = useCallback(() => { if (!id) return; void listThemes(id).then(setList); void mySubmissions().then(setSent); }, [id]);
  useEffect(load, [load]);
  const theSame = (a: { kind: string; name: string }, b: { kind?: string; name: string }) => a.kind === (b.kind ?? "theme") && a.name === b.name, up = Array.isArray(list) ? list : [];
  const refused = (Array.isArray(sent) ? sent : []).filter((s, i, all) => (s.state === "refused" || Date.now() - Date.parse(s.created_at) > 300_000) // a check takes seconds: one that's still open after five minutes was cut off
    && all.findIndex((x) => theSame(x, s)) === i && !up.some((t) => theSame(s, t) && Date.parse(t.updated_at ?? t.published_at) > Date.parse(s.created_at)) // only the last try, and not once it went through
    && !(said?.state === "refused" && JSON.stringify(s.problems) === JSON.stringify(said.problems))); // the form says that one already
  return (
    <MarketFrame>
      {!connected() ? <NotConnected /> : <>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 @4xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <section aria-labelledby="rules-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
            <h2 id="rules-h" className="text-title font-semibold text-ink">The rules</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-3 @2xl:grid-cols-2">{RULES.map(([t, d]) => <div key={t}><dt className="text-body font-semibold text-ink">{t}</dt><dd className="mt-0.5 text-body text-ink-2">{d}</dd></div>)}</dl>
          </section>
          <section aria-labelledby="check-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
            <h2 id="check-h" className="flex items-center gap-2 text-title font-semibold text-ink"><ShieldCheck size={18} aria-hidden className="text-accent" /> What happens next</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-body text-ink-2">
              <li>It goes to a closed place on QloudUI's server. Nobody else can open it there.</li>
              <li>The server checks every file for hidden programs, scripts and anything that isn't a setting, and reads the words for links, prices and adverts. It can't judge what a picture shows, so anyone can report something that breaks the rules.</li>
              <li>If it passes, it goes on the Marketplace with your name and profile. If not, you're told what to change.</li>
              <li>A theme's preview picture gets QloudUI's name across it. What people download doesn't.</li>
            </ol>
          </section>
        </div>
        {!ready ? <Loading what="your account" /> : !me ? <p className="text-label text-ink">To publish something, <Link to="/profile?next=publish" className="text-accent underline">sign in on your Profile</Link>. Looking around needs no account.</p>
          : !me.name ? <p className="text-label text-ink">To publish, first <Link to="/profile" className="text-accent underline">pick a name on your Profile</Link>, so people know who made it.</p>
          : sent === "off" ? <p role="status" className="text-label text-ink">Publishing isn't switched on yet on QloudUI's server. What you make stays saved on this computer.</p>
          : list === null || sent === null ? <Loading what="your things" /> // an update starts from what's on the Marketplace now
          : <section aria-label="Submit something"><SubmitForm yours={up} onDone={(r) => { setSaid(r); load(); }} /></section>}
        {refused.length > 0 && (
          <section aria-labelledby="sent-h">
            <h2 id="sent-h" className="mb-3 text-title font-semibold text-ink">Not published</h2>
            <ul className="space-y-3">{refused.map((s) => <li key={s.id} className="rounded-xl border border-line bg-surface p-4"><p className="text-label font-semibold text-ink [overflow-wrap:anywhere]">{s.name || "Something you sent"} <span className="font-normal text-ink-3">{noun(s.kind as Kind)}</span></p>
              {s.problems.length ? <ul className="mt-1 list-disc space-y-1 pl-5 text-body text-ink-2 [overflow-wrap:anywhere]">{s.problems.map((p) => <li key={p}>{p}</li>)}</ul> : <p className="mt-1 text-body text-ink-2">The check didn't finish. Submit it again.</p>}</li>)}</ul>
          </section>
        )}
        {id && <section aria-labelledby="yours-h"><h2 id="yours-h" className="mb-3 text-title font-semibold text-ink">Yours on the Marketplace</h2><ThemeGrid list={list} onChange={load} empty={<Empty icon={Upload} title="Nothing of yours yet">What you publish shows up here, and on your profile.</Empty>} /></section>}
      </>}
    </MarketFrame>
  );
}
