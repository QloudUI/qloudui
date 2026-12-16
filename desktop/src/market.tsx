import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { Image, Lock, QrCode, Store, Upload } from "lucide-react";
import { byId } from "./modules";
import { Empty, Header, Loading, LoadFailed } from "./pages";
import { useDraft } from "./theme-state";
import { Flip, QrBack, themeUrl } from "./share";
import { Catalogue, KindChip } from "./shelf";
import { connected, fileUrl, install, levelOf, listThemes, PAGE, publish, takeDown, unseen, themeOf, useCommunity, type Listed } from "./community";

const DAY = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });

/** Said when this copy of QloudUI has no server address: the page explains, and nothing else changes. */
export const NotConnected = () => (
  <Empty icon={Store} title="The community isn't reachable from this copy">
    This copy of QloudUI isn't set up with its server's address, so it can't show or publish themes. Everything else works as usual.
  </Empty>
);

export const makerOf = (t: Listed) => (t.profiles?.username ? `@${t.profiles.username}` : t.profiles?.name ?? "someone");
/** Does a community theme match the Marketplace search? Its name, line and maker, word by word, like the Catalogue's. */
export const themeMatches = (t: Listed, q: string) => q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => `${t.name} ${t.about} ${makerOf(t)}`.toLowerCase().includes(w));

/** Published themes as cards: picture, name, who made it, and Install. Your own get Take down. Pressing the picture turns the card over to its QR code. `lead` makes the first one big, `mine={false}` leaves out Take down. */
export function ThemeGrid({ list, empty, onChange, lead, mine = true }: { list: Listed[] | string | null; empty: ReactNode; onChange: () => void; lead?: boolean; mine?: boolean }) {
  const me = useCommunity((s) => s.me), [said, setSaid] = useState({ text: "", n: 0 }), [busy, setBusy] = useState("");
  const act = async (id: string, job: Promise<string>, changes = false) => {
    setBusy(id); const text = await job; setBusy(""); setSaid((x) => ({ text, n: x.n + 1 }));
    if (changes) onChange();
  };
  if (list === null) return <Loading what="themes" />;
  if (typeof list === "string") return <LoadFailed retry={onChange}>{list}</LoadFailed>;
  return (
    <>
      <p role="status" className={`text-body text-ink [overflow-wrap:anywhere] ${said.text ? "mb-3" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
      {!list.length ? empty : (
        <ul className="theme-grid" data-lead={(lead && list.length > 2) || undefined}>
          {list.map((t) => (
            <li key={t.id}><Flip className="h-full" back={(turn) => <QrBack url={themeUrl(t.id)} name={t.name} wall={t.picture && fileUrl(t.picture)} turn={turn} />} front={(turn) => (
            <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--edge)]">
              <button type="button" data-turn="front" onClick={turn} aria-label={`Show the QR code for ${t.name}`} title="Turn over for its QR code" className="theme-pic">
                {t.picture ? <img src={fileUrl(t.picture)} alt="" loading="lazy" className="size-full object-cover" /> : <Image size={20} aria-hidden className="text-ink-3" />}
                <span aria-hidden className="theme-pic-qr"><QrCode size={15} /></span>
              </button>
              <div className="p-3">
                <KindChip kind="theme" />
                <h3 className="mt-1.5 truncate text-label font-semibold text-ink"><Link to={`/market/theme/${t.id}`} className="underline-offset-2 hover:underline">{t.name}</Link></h3>
                <p className="truncate text-caption text-ink-3">
                  By <Link to={`/profile?id=${t.owner}`} className="text-ink-2 underline-offset-2 hover:underline">{makerOf(t)}</Link>, {DAY.format(new Date(t.published_at))}
                </p>
                {me?.id === t.owner && unseen(me) && !t.hidden && <p className="mt-1 flex items-center gap-1 text-caption text-ink-2"><Lock size={12} aria-hidden /> Only you see this</p>}
                {t.hidden && <p className="mt-1 text-caption text-ink-2 [overflow-wrap:anywhere]">QloudUI took this off the Marketplace: {t.hidden}</p>}
                {t.about && <p className="mt-1.5 line-clamp-2 text-body text-ink-2 [overflow-wrap:anywhere]">{t.about}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-secondary btn-sm" disabled={!!busy} onClick={() => act(t.id, install(t))} aria-label={`Install ${t.name}`}>
                    {busy === t.id ? "Working…" : "Install"}
                  </button>
                  {mine && me?.id === t.owner && (
                    <button type="button" className="btn btn-secondary btn-sm" disabled={!!busy} aria-label={`Take down ${t.name}`}
                      onClick={() => { if (confirm(`Take ${t.name} off the Marketplace? People who installed it keep their copy.`)) void act(t.id, takeDown(t), true); }}>
                      Take down
                    </button>
                  )}
                </div>
              </div>
            </div>
            )} /></li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Publish the theme you're editing. Anyone can then see and install it. */
function PublishBox({ onDone }: { onDone: () => void }) {
  const me = useCommunity((s) => s.me), t = useDraft((s) => s.draft);
  const [about, setAbout] = useState(""), [busy, setBusy] = useState(false), [said, setSaid] = useState({ text: "", n: 0 });
  if (!me) return <p className="text-body text-ink-2">To publish your own themes, <Link to="/profile" className="text-accent underline">sign in on your Profile</Link>.</p>;
  if (!me.name) return <p className="text-body text-ink-2">To publish, first <Link to="/profile" className="text-accent underline">pick a name on your Profile</Link>, so people know who made it.</p>;
  const mineOnly = unseen(me);
  const go = async () => {
    setBusy(true); const text = await publish(t, about); setBusy(false); setSaid((x) => ({ text, n: x.n + 1 }));
    if (text.startsWith("Published")) { setAbout(""); onDone(); }
  };
  return (
    <section aria-labelledby="pub-h" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
      <h2 id="pub-h" className="text-label font-semibold text-ink [overflow-wrap:anywhere]">Publish {t.metadata.name}</h2>
      {mineOnly && <p className="mt-1 text-body text-ink">{me.open === false ? `Your profile is ${levelOf(me)}` : "You don't show your themes"}, so only you will see this theme. <Link to="/profile" className="text-accent underline">Change that in Edit profile</Link> to show it to everyone.</p>}
      <p className="mt-1 text-caption text-ink-3">{mineOnly ? "Once you show it, anyone" : "Anyone"} can see and install it, under your name. Pinned apps are left out, and pictures go without hidden details such as where a photo was taken.</p>
      <label className="mt-3 block text-caption text-ink-2">
        A line about it, if you like
        <textarea value={about} onChange={(e) => setAbout(e.target.value)} maxLength={300} rows={2}
          className="mt-1 block w-full resize-y rounded-md border border-control bg-bg px-2.5 py-1.5 text-body text-ink outline-none focus:border-accent" />
      </label>
      <button type="button" className="btn btn-primary mt-3" disabled={busy} onClick={go}><Upload size={15} aria-hidden /> {busy ? "Publishing…" : "Publish"}</button>
      <p role="status" className={`text-body text-ink [overflow-wrap:anywhere] ${said.text ? "mt-3" : "sr-only"}`}><span key={said.n}>{said.text}</span></p>
    </section>
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** The theme a QR code or link points at (/market?theme=…), above the rest. `round` goes up when something was published or taken down. */
function Pointed({ id, round, onChange }: { id: string; round: number; onChange: () => void }) {
  const [t, setT] = useState<Listed | null | string | undefined>(undefined);
  useEffect(() => { let here = true; void (UUID.test(id) ? themeOf(id) : Promise.resolve(null)).then((x) => { if (here) setT(x); }); return () => { here = false; }; }, [id, round]);
  return (
    <section aria-labelledby="at-h">
      <h2 id="at-h" className="mb-3 text-body font-semibold text-ink-2">The theme you opened</h2>
      <ThemeGrid list={t === undefined ? null : typeof t === "string" ? t : t ? [t] : []} onChange={onChange}
        empty={<Empty icon={Store} title="That theme isn't here any more">Whoever made it may have taken it down or made their profile private. The newest themes are below.</Empty>} />
    </section>
  );
}

/** The sidebar's Plugins page: the Catalogue, opened on its Plugins shelf. */
export function PluginsPage() {
  const m = byId("plugins")!;
  return (
    <>
      <Header m={m} />
      <div className="max-w-6xl space-y-6 px-8 py-6"><Catalogue first="plugin" /></div>
    </>
  );
}

export function MarketPage() {
  const m = byId("market")!, [q] = useSearchParams(), at = q.get("theme")?.toLowerCase(), [word, setWord] = useState(""), [list, setList] = useState<Listed[] | string | null>(null), [round, setRound] = useState(0);
  const [end, setEnd] = useState(false), [more, setMore] = useState({ busy: false, say: "" }), turn = useRef(0), told = useRef<HTMLParagraphElement>(null);
  const load = useCallback(() => {
    const mine = ++turn.current; setList(null); setEnd(false); setMore({ busy: false, say: "" }); setRound((n) => n + 1);
    void listThemes().then((l) => { if (turn.current === mine) { setList(l); setEnd(l.length < PAGE); } });
  }, []);
  const older = async () => {
    if (!Array.isArray(list) || more.busy) return;
    const mine = turn.current; setMore({ busy: true, say: "" });
    const l = await listThemes(undefined, list[list.length - 1].published_at);
    if (turn.current !== mine) return; // the list was loaded again meanwhile
    if (typeof l === "string") return setMore({ busy: false, say: l });
    setList([...list, ...l]); setEnd(l.length < PAGE); setMore({ busy: false, say: l.length < PAGE ? "That's all of them." : `${l.length} more themes.` });
    if (l.length < PAGE) told.current?.focus(); // the button goes: the keyboard stays here, not back at the top
  };
  useEffect(() => { if (connected()) load(); }, [load]);
  return (
    <>
      <Header m={m} />
      <div className="max-w-6xl space-y-6 px-8 py-6">
        <Catalogue onSearch={setWord} />
        {!connected() ? <NotConnected /> : (
          <>
            {at && <Pointed key={at} id={at} round={round} onChange={load} />}
            <PublishBox onDone={load} />
            <section aria-labelledby="market-h">
              <h2 id="market-h" className="mb-3 text-body font-semibold text-ink-2">Community themes</h2>
              <ThemeGrid list={word.trim() && Array.isArray(list) ? list.filter((t) => themeMatches(t, word)) : list} onChange={load}
                empty={word.trim() ? <Empty icon={Store} title={end ? "No community theme matches" : "None of the newest themes match"}>{end ? "Try another word." : "Try another word, or look through older themes."}</Empty> : <Empty icon={Store} title="No themes yet">Themes people publish show up here, newest first.</Empty>} />
              {Array.isArray(list) && list.length > 0 && !end && <button type="button" className="btn btn-secondary mt-4" aria-disabled={more.busy} onClick={() => void older()}>{more.busy ? "Loading…" : "Show older themes"}</button>}
              <p ref={told} tabIndex={-1} role="status" className={`text-body text-ink-2 outline-none ${more.say ? "mt-2" : "sr-only"}`}>{more.say}</p>
            </section>
          </>
        )}
      </div>
    </>
  );
}
