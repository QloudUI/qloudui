import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Bot, Check, Copy, ExternalLink, Globe, Link, RefreshCw, Search } from "lucide-react";
import { ACCOUNTS, barsOf, CHANNELS, countIn, dayBy, daysIn, daysUntil, fullDay, fullMonth, hoursOf, IDS, italianDay, lastBy, longDay, monthBack, monthName, num, releasesOf, seriesOf, shortDay, signed, splitOf, standsOut, sumBy, sumOf, ticksFor, type Bar, type Numbers, type Part, type Release, type Series, type Social, type Span } from "./admin-data";
import { source } from "./catalogue";
import { AiCost, OpenReports, OtherReports } from "./admin-ai";
import { adminNumbers } from "./community";
import { Loading, LoadFailed } from "./pages";
import { Segmented } from "./preview";
import { SHELVES } from "./shelf";

/*
 * The numbers only an admin sees. App.tsx keeps the page from everyone else and the server checks again (supabase/functions/admin).
 * A panel where each number opens its own chart, one like it for the website's visitors with where they came from, on what and when,
 * then every social account with its own charts, then the desktop app's downloads, Premium and the Marketplace.
 */
const panel = "rounded-xl border border-line bg-surface shadow-[var(--edge)]";
const h2 = "font-display text-[17px] font-semibold tracking-[-0.01em] text-ink";

export function AdminPage() {
  const [data, setData] = useState<Numbers | string | null>(null), [busy, setBusy] = useState(true), [span, setSpan] = useState<Span>("month"), [note, setNote] = useState("");
  const load = async () => {
    setBusy(true);
    const got = await adminNumbers(), failed = typeof got === "string";
    setData((was) => (failed && was && typeof was !== "string" ? was : got)); // a failed refresh keeps the numbers that are there
    setNote(failed ? got : `Read at ${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`);
    setBusy(false);
  };
  useEffect(() => { void load(); }, []);
  const n = data && typeof data !== "string" ? data : null;
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-8 pt-9 pb-6 max-sm:px-4">
        <div>
          <h1 tabIndex={-1} className="font-display text-[34px] font-bold leading-[1.1] tracking-[-0.025em] focus:outline-none">Admin</h1>
          <p className="mt-1 text-title text-ink-2">{n ? `${num(n.accounts)} ${n.accounts === 1 ? "account" : "accounts"} on ${fullDay(n.today)}.` : "QloudUI in numbers."} Only admins can open this page.</p>
        </div>
        {n && <div className="flex flex-wrap items-center gap-3">
          <p role="status" className="text-caption text-ink-3 max-sm:w-full">{busy ? "Reading…" : note}</p>
          <Segmented<Span> name="Show" value={span} onChange={setSpan} options={[{ v: "month", label: "This month" }, { v: "year", label: "12 months" }]} />
          <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => void load()}><RefreshCw size={14} aria-hidden className={busy ? "motion-safe:animate-spin" : ""} /> Refresh</button>
        </div>}
      </header>
      <div className="space-y-6 px-8 max-sm:px-4">
        {n ? <>
            <Overview n={n} span={span} />
            <Website n={n} span={span} />
            <Accounts n={n} span={span} onSaved={setData} />
            <div className="grid items-start gap-6 lg:grid-cols-2"><div className="min-w-0 space-y-6"><Downloads n={n} /><Premium n={n} /></div><Market n={n} /></div>
            <div className="grid items-start gap-6 lg:grid-cols-2"><AiCost n={n} /><OpenReports n={n} again={() => void load()} /></div>
            <OtherReports n={n} again={() => void load()} />
          </>
          : typeof data === "string" ? <LoadFailed retry={() => { setData(null); void load(); }}>{data}</LoadFailed>
          : <div className={`${panel} grid h-[430px] place-items-center`}><Loading what="the numbers" /></div>}
      </div>
    </>
  );
}

/* ---------- this month against last month ---------- */
/** plain: more of it isn't good news, so the arrow has no colour. */
function Change({ now, was, than, first = "First counted this month", plain }: { now: number | null; was: number | null; than: string; first?: string; plain?: boolean }) {
  if (now === null) return <span className="text-ink-3">Not counted yet</span>;
  if (was === null) return <span className="text-ink-3">{first}</span>;
  const by = now - was, Arrow = by > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1 text-ink-2">
      {by !== 0 && <Arrow size={14} aria-hidden className={`shrink-0 ${plain ? "text-ink-3" : by > 0 ? "text-ok" : "text-warn"}`} />}
      <span><span className="tabular-nums">{signed(by)}</span><span className="text-ink-3"> {than}</span></span>
    </span>
  );
}

/** The day the number it's compared with was read on, as that can be well before the month's end. */
const since = (s: Series, month: string) => { const day = dayBy(s, month); return day ? `since ${shortDay(day)}` : ""; };

/** adds: it counts things that happened. than: what it's compared with. first: said when there's nothing to compare with yet. from: the day counting began. note: under its chart. */
type Metric = { key: string; name: string; s: Series; unit: string; about: string; adds: boolean; now: number | null; was: number | null; than: string; first?: string; from?: string; note?: string };
/** "vs 1–16 November": a month that isn't over is compared with as many days of the last one. */
const sameDays = (today: string) => { const day = +today.slice(8), last = monthBack(today, 1); return `vs ${day > 1 ? "1–" : ""}${Math.min(day, daysIn(last))} ${monthName(last)}`; };

/** The numbers along the top. */
function Overview({ n, span }: { n: Numbers; span: Span }) {
  const month = n.today.slice(0, 7), last = monthBack(n.today, 1), day = +n.today.slice(8);
  const all = useMemo<Metric[]>(() => {
    const level = (key: string, name: string, s: Series, unit: string, about: string, was = lastBy(s, last), first?: string, than = since(s, last)): Metric => {
      const began = Object.keys(s).sort()[0];
      return { key, name, s, unit, about, adds: false, now: lastBy(s), was, first, than, note: `Counted on the days an admin opens this page${began ? `, since ${fullDay(began)}` : ""}. The days between keep the last count.` };
    };
    const social = IDS.filter((s) => s !== "discord").map((s) => seriesOf(n, s)), counted = social.filter((s) => dayBy(s)).length, part = counted < social.length ? `${counted} of ${social.length} accounts` : "";
    return [
      { key: "joined", name: "New accounts", s: n.joined, unit: "new", about: "People who made an account.", adds: true, now: countIn(n.joined, month, day), was: countIn(n.joined, last, day), than: sameDays(n.today) },
      level("active", "Active", seriesOf(n, "active"), "active", "People who used their account in the 30 days before."),
      level("premium", "Premium", seriesOf(n, "premium"), "with Premium", "People with Premium on that day."),
      level("discord", "Discord", seriesOf(n, "discord"), "members", "Members of the QloudUI Discord server."),
      level("followers", "Followers", sumOf(social), "followers", `${part ? `From ${part}` : "Every social account together"}, without Discord. An account joins the total on the day it's first counted.`, sumBy(social, last), (part && `From ${part}`) || undefined, `since ${monthName(last)}`),
    ];
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps -- the months follow from n.today
  return <section aria-label="Overview" className={`${panel} overflow-hidden`}><Charts name="Numbers" all={all} today={n.today} span={span} /></section>;
}

/** Who opens qloudui.com, and whether they make an account. */
function Website({ n, span }: { n: Numbers; span: Span }) {
  const site = n.site ?? {}, any = Object.keys(site).length > 0, month = n.today.slice(0, 7), last = monthBack(n.today, 1), day = +n.today.slice(8);
  const all = useMemo<Metric[]>(() => ([
    ["visitors", "Visitors", "visitors", "People who opened the website, once a day each. Someone who comes back on another day counts again.", (v) => v[0]],
    ["opened", "Opened the app", "opened the app", "Visitors who opened the app in their browser, from the website or straight away.", (v) => v[3]],
    ["made", "Made an account", "made an account", "Visitors who made their account that day.", (v) => v[1]],
    ["had", "Signed in", "signed in", "Visitors who already had an account and signed in to it.", (v) => v[2]],
    ["without", "No account", "without an account", "Visitors who left without making an account or signing in. Someone who has one but didn't sign in is counted here too.", (v) => v[0] - v[1] - v[2]],
  ] as [string, string, string, string, (v: NonNullable<Numbers["site"]>[string]) => number | null | undefined][]).flatMap(([key, name, unit, about, of]) => {
    const s = Object.fromEntries(Object.entries(site).map(([d, v]) => [d, of(v)]).filter(([, v]) => typeof v === "number")) as Series, from = Object.keys(s).sort()[0];
    return !from ? [] : { key, name, s, unit, about, adds: true, now: countIn(s, month, day), was: from <= `${last}-01` ? countIn(s, last, day) : null, than: sameDays(n.today), first: `Counted since ${shortDay(from)}`, from, note: `Counted since ${fullDay(from)}, by internet address and browser, so two people who share both count as one. The installed app isn't in here.` };
  }), [n]); // eslint-disable-line react-hooks/exhaustive-deps -- everything here follows from n
  const [came, made, had] = site[n.today] ?? [0, 0, 0];
  return (
    <section aria-labelledby="web-h" className={`${panel} overflow-hidden`}>
      <div className="px-5 pt-5 pb-4 max-sm:px-4">
        <h2 id="web-h" className={h2}>Website</h2>
        <p className="mt-1 text-body text-ink-2">{!any ? "No visits to qloudui.com counted yet." : came ? `${num(came)} ${came === 1 ? "person" : "people"} on qloudui.com today: ${num(made)} made an account, ${num(had)} signed in to one they had and ${num(came - made - had)} left without one.` : "No one on qloudui.com yet today."}</p>
      </div>
      {any && <div className="border-t border-line"><Charts name="Website numbers" all={all} today={n.today} span={span} /></div>}
      {any && n.split && <Details n={n} span={span} />}
    </section>
  );
}

const h3 = "text-title font-semibold text-ink";
/** The visitors up close: what stands out, the channels that sent them, their devices and countries, and the hours they came. */
function Details({ n, span }: { n: Numbers; span: Span }) {
  const says = standsOut(n, span), when = span === "month" ? fullMonth(n.today) : "Last 12 months", hours = useMemo(() => hoursOf(n, span), [n, span]);
  return (
    <>
      <section aria-labelledby="out-h" className="border-t border-line p-5 max-sm:px-4">
        <h3 id="out-h" className={h3}>What stands out</h3>
        {says.length ? <ul className="mt-2 max-w-[75ch] space-y-1.5 text-body text-ink-2">{says.map((s) => <li key={s}>{s}</li>)}</ul>
          : <p className="mt-2 text-body text-ink-2">Too few visitors in this time to say anything fair. From about 50 on, this puts the numbers below into words.</p>}
      </section>
      <div className="grid border-t border-line lg:grid-cols-2">
        <div className="min-w-0 pb-5">
          <Split title="Where they come from" when={when} head="Channel" parts={splitOf(n, "source", span)} made />
          <LinkMaker />
        </div>
        <div className="min-w-0 space-y-2 border-line pb-5 max-lg:border-t lg:border-l">
          <Split title="Devices" when={when} head="Device" parts={splitOf(n, "device", span)} />
          <Split title="Countries" when={when} head="Country" parts={splitOf(n, "country", span)} />
        </div>
      </div>
      <section aria-labelledby="hour-h" className="border-t border-line p-5 max-sm:px-4">
        <h3 id="hour-h" className={h3}>When they come</h3>
        <p className="mt-1 mb-5 text-body text-ink-2">The hour of each visitor's first visit that day, on the clock in Italy. {when}.</p>
        <Bars bars={hours} name={`Visitors by hour of the day, ${when}`} unit="visitors" height={140} adds />
      </section>
    </>
  );
}

const SHOWN = 8;
/** One way to divide the visitors, as a table with a bar each. Past eight, the rest share the last row. made: how many made an account, in place of their share. */
function Split({ title, when, head, parts, made }: { title: string; when: string; head: string; parts: Part[]; made?: boolean }) {
  const id = useId(), all = parts.reduce((t, x) => t + x.visitors, 0), most = parts[0]?.visitors || 1, rest = parts.slice(SHOWN);
  const rows = rest.length > 1 ? [...parts.slice(0, SHOWN), { key: "", name: `${rest.length} more`, visitors: rest.reduce((t, x) => t + x.visitors, 0), made: rest.reduce((t, x) => t + x.made, 0) }] : parts;
  return (
    <section aria-labelledby={id}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 pt-5 pb-3 max-sm:px-4"><h3 id={id} className={h3}>{title}</h3><p className="text-caption text-ink-3">{when}</p></div>
      {rows.length ? <table className="admin-table">
        <thead><tr><th scope="col">{head}</th><th scope="col"><span className="sr-only">Size next to the biggest</span></th><th scope="col" className="text-right">Visitors</th><th scope="col" className="text-right">{made ? "Accounts" : "Share"}</th></tr></thead>
        <tbody>{rows.map((x) => (
          <tr key={x.key}>
            <th scope="row" className="text-ink"><span className="flex items-center gap-2.5">{made && <From id={x.key} />}<span className="min-w-0 truncate" title={x.name}>{x.name}</span></span></th>
            <td className="w-[34%]">{x.key && <span aria-hidden className="block h-2 rounded-r-[4px] bg-accent-fill" style={{ width: `max(2px, ${(x.visitors / most) * 100}%)` }} />}</td>
            <td className="text-right text-ink">{num(x.visitors)}</td>
            <td className="text-right">{made ? num(x.made) : share(x.visitors / all)}</td>
          </tr>
        ))}</tbody>
      </table> : <p className="px-5 text-body text-ink-2 max-sm:px-4">No one in this time.</p>}
    </section>
  );
}
const share = (part: number) => (part < 0.01 ? "<1%" : `${Math.round(part * 100)}%`);
const From = ({ id }: { id: string }) => {
  const { mark } = CHANNELS[id] ?? {}, Icon = { search: Search, ai: Bot, direct: Link }[id] ?? Globe;
  return mark ? <Logo d={mark} /> : <Icon size={16} aria-hidden className="shrink-0" />;
};

/** A link of its own for each place it's shared, so its visitors count under the right name. */
function LinkMaker() {
  const [to, setTo] = useState("instagram"), [said, setSaid] = useState(""), link = `https://qloudui.com/?from=${to}`, id = useId();
  const copy = () => Promise.resolve().then(() => navigator.clipboard.writeText(link)).then(() => setSaid("Link copied."), () => setSaid("Couldn't copy it. Select the link and copy it yourself."));
  return (
    <div className="mx-5 mt-5 rounded-lg border border-line p-4 max-sm:mx-4">
      <label htmlFor={id} className="text-body font-medium text-ink">Links to share</label>
      <p className="mt-1 text-body text-ink-2">Many phone apps don't say where a visitor comes from. Put each place's own link in your profile and posts there, and its visitors count under its name.</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <select id={id} value={to} onChange={(e) => { setTo(e.target.value); setSaid(""); }} className="h-8 rounded-md border border-control bg-bg px-2 text-body text-ink">
          {Object.entries(CHANNELS).filter(([, c]) => c.mark).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}
        </select>
        <code className="min-w-0 select-all break-all text-body text-ink">{link}</code>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copy()}>{said === "Link copied." ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />} Copy link</button>
        <p role="status" className="text-caption text-ink-2">{said}</p>
      </div>
    </div>
  );
}

/** Numbers side by side: each one opens its chart below. */
function Charts({ name, all, today, span }: { name: string; all: Metric[]; today: string; span: Span }) {
  const [open, setOpen] = useState(all[0].key), id = useId(), month = today.slice(0, 7), last = monthBack(today, 1);
  const m = all.find((x) => x.key === open)!, bars = useMemo(() => barsOf(m.s, today, span, m.adds, m.from), [m, today, span]);
  const onKey = (e: KeyboardEvent) => {
    const i = all.indexOf(m), j = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 } as Record<string, number>)[e.key];
    if (j === undefined) return;
    e.preventDefault();
    const to = all[(j + all.length) % all.length].key;
    setOpen(to);
    document.getElementById(`${id}-${to}`)?.focus();
  };
  return (
    <>
      <div role="tablist" aria-label={name} onKeyDown={onKey} className="admin-tabs">
        {all.map((x) => (
          <button key={x.key} id={`${id}-${x.key}`} type="button" role="tab" aria-selected={x === m} aria-controls={`${id}-chart`} tabIndex={x === m ? 0 : -1} onClick={() => setOpen(x.key)} className="admin-tab">
            <span className="text-body font-medium">{x.name}</span>
            <span className="font-display text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">{x.now === null ? "–" : num(x.now)}</span>
            <span className="text-caption"><Change now={x.now} was={x.was} first={x.first} than={x.than} plain={x.key === "without"} /></span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-chart`} aria-labelledby={`${id}-${m.key}`} className="p-5 max-sm:px-4">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="text-body text-ink-2">{m.about}</p>
          <p className="flex gap-4 text-caption text-ink-2"><Key soft>{span === "month" ? monthName(last) : "Earlier months"}</Key><Key>{monthName(month)}{span === "year" && " so far"}</Key></p>
        </div>
        <Bars bars={bars} unit={m.unit} name={`${m.name}, ${span === "month" ? `each day of ${fullMonth(month)}` : "the last 12 months"}`} height={220} adds={m.adds} />
        {m.note && <p className="mt-3 text-caption text-ink-3">{m.note}</p>}
      </div>
    </>
  );
}

const Key = ({ soft, children }: { soft?: boolean; children: ReactNode }) => <span className="inline-flex items-center gap-1.5"><span aria-hidden className={`size-2.5 rounded-[3px] ${soft ? "bg-(--bar-before)" : "bg-accent-fill"}`} />{children}</span>;

/* ---------- the bar chart ---------- */
/** Point at it, or use the arrow keys, to read a bar. adds: it counts things that happened; else a count of 0 is drawn as a thin line, so it differs from no count. */
function Bars({ bars, name, unit, height, adds }: { bars: Bar[]; name: string; unit: string; height: number; adds?: boolean }) {
  const [at, setAt] = useState<number | null>(null), plot = useRef<HTMLDivElement>(null);
  const top = ticksFor(Math.max(0, ...bars.map((b) => Math.max(b.now ?? 0, b.before ?? 0)))), max = top[top.length - 1];
  const none = bars.every((b) => (adds ? !b.now && !b.before : b.now === null && b.before === null));
  const pair = bars.some((x) => x.beforeWhen), b = at === null ? undefined : bars[at];
  const size = (v: number | null) => (v === null || (adds && !v) ? 0 : v === 0 ? "2px" : `max(3px, ${(v / max) * 100}%)`);
  const point = (e: PointerEvent) => { const r = plot.current!.getBoundingClientRect(); setAt(Math.min(bars.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * bars.length)))); };
  const onKey = (e: KeyboardEvent) => {
    const end = bars.length - 1, j = ({ ArrowRight: Math.min(end, (at ?? -1) + 1), ArrowLeft: Math.max(0, (at ?? end + 1) - 1), Home: 0, End: end } as Record<string, number>)[e.key];
    if (j !== undefined) { e.preventDefault(); setAt(j); }
    if (e.key === "Escape") setAt(null);
  };
  const line = (v: number | null, when: string) => `${when}: ${v === null ? "not counted" : `${num(v)} ${unit}`}`;
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3">
      <div aria-hidden className="admin-axis relative text-caption tabular-nums text-ink-3" style={{ height }}>
        <span className="invisible">{num(max)}</span>
        {top.map((t) => <span key={t} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${(t / max) * 100}%` }}>{num(t)}</span>)}
      </div>
      <div ref={plot} role="group" tabIndex={0} aria-label={`Bar chart. ${name}. Use the arrow keys to read it.`} onKeyDown={onKey} onBlur={() => setAt(null)} onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => { if (e.pointerType !== "touch") setAt(null); }}
        className="relative min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent" style={{ height }}>
        {top.map((t) => <span key={t} aria-hidden className={`absolute inset-x-0 h-px ${t ? "bg-line" : "bg-control/60"}`} style={{ bottom: `${(t / max) * 100}%` }} />)}
        <div aria-hidden className="absolute inset-0 flex">
          {bars.map((x, i) => (
            <div key={x.when} className={`flex h-full min-w-0 flex-1 items-end justify-center gap-px rounded-t-sm sm:gap-0.5 ${i === at ? "bg-surface-2" : ""}`}>
              {pair && <span className="admin-bar bg-(--bar-before)" style={{ height: size(x.before) }} />}
              <span className={`admin-bar ${x.current ? "bg-accent-fill" : "bg-(--bar-before)"}`} style={{ height: size(x.now), maxWidth: pair ? undefined : "min(36px, 68%)" }} />
            </div>
          ))}
        </div>
        {none && <p className="pointer-events-none absolute inset-0 grid place-items-center px-4 text-center text-body text-ink-2">{adds ? "No one in this time." : "Nothing counted in this time."}</p>}
        {b && <div aria-hidden className="admin-tip" style={{ left: `clamp(84px, ${((at! + 0.5) / bars.length) * 100}%, calc(100% - 84px))` }}>
          <p className="flex items-center justify-between gap-4"><Key soft={!b.current}>{b.when}</Key><b className="font-semibold tabular-nums">{b.now === null ? "–" : num(b.now)}</b></p>
          {b.beforeWhen && <p className="flex items-center justify-between gap-4 text-ink-2"><Key soft>{b.beforeWhen}</Key><span className="tabular-nums">{b.before === null ? "–" : num(b.before)}</span></p>}
        </div>}
        <p role="status" className="sr-only">{b ? [line(b.now, b.when), ...(b.beforeWhen ? [line(b.before, b.beforeWhen)] : [])].join(". ") : ""}</p>
      </div>
      <span />
      <div aria-hidden className="mt-2 flex text-caption leading-none tabular-nums text-ink-3">
        {/* on a phone every second month */}
        {bars.map((x, i) => <span key={x.when} className="flex min-w-0 flex-1 justify-center">{x.tick && <span className={bars.length === 12 && i % 2 === 0 ? "max-sm:hidden" : ""}>{x.tick}</span>}</span>)}
      </div>
    </div>
  );
}

/* ---------- social accounts ---------- */
const Logo = ({ d, size = 16 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor" className="shrink-0"><path d={d} /></svg>;
const Mark = ({ id, size }: { id: Social; size?: number }) => <Logo d={ACCOUNTS[id].mark} size={size} />;

/** day: when it was last counted. */
type Row = { id: Social; people: Series; posts: Series; day?: string; now: number | null; was: number | null; made: number | null; madeWas: number | null };

/** Every account as a bar, the biggest first; the picked one opens beside the list. */
function Accounts({ n, span, onSaved }: { n: Numbers; span: Span; onSaved: (n: Numbers) => void }) {
  const last = monthBack(n.today, 1), than = monthName(last);
  const rows = useMemo<Row[]>(() => IDS.map((id) => {
    const people = seriesOf(n, id), posts = seriesOf(n, id, "posts");
    return { id, people, posts, day: dayBy({ ...people, ...posts }), now: lastBy(people), was: lastBy(people, last), made: lastBy(posts), madeWas: lastBy(posts, last) };
  }).sort((a, b) => (b.now ?? -1) - (a.now ?? -1)), [n]); // eslint-disable-line react-hooks/exhaustive-deps -- last follows from n.today
  const [picked, setPicked] = useState<Social>(rows[0].id), most = Math.max(1, ...rows.map((r) => r.now ?? 0));
  return (
    <section aria-labelledby="soc-h" className={`${panel} overflow-hidden`}>
      <h2 id="soc-h" className={`${h2} px-5 pt-5 pb-3 max-sm:px-4`}>Social accounts</h2>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
        <table className="admin-table self-start">
          <thead><tr><th scope="col">Account</th><th scope="col" className="max-sm:hidden"><span className="sr-only">Size next to the biggest</span></th><th scope="col" className="text-right">Followers</th><th scope="col" className="text-right">Since {than}</th><th scope="col" className="text-right">Posts</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} data-on={r.id === picked || undefined}>
              <th scope="row"><button type="button" aria-pressed={r.id === picked} onClick={() => setPicked(r.id)} className="admin-pick"><Mark id={r.id} /><span className="admin-name">{ACCOUNTS[r.id].name}{r.day && r.day !== n.today && <span className="block text-caption leading-4 font-normal text-ink-3">{shortDay(r.day)}</span>}</span></button></th>
              <td className="w-[34%] max-sm:hidden"><span aria-hidden className="block h-2 rounded-r-[4px] bg-accent-fill" style={{ width: r.now === null ? 0 : `max(2px, ${(r.now / most) * 100}%)` }} /></td>
              <td className="text-right text-ink">{r.now === null ? "–" : num(r.now)}</td>
              <td className="text-right">{r.now === null || r.was === null ? "–" : signed(r.now - r.was)}</td>
              <td className="text-right">{r.made === null ? "–" : num(r.made)}</td>
            </tr>
          ))}</tbody>
        </table>
        <Account key={picked} n={n} row={rows.find((r) => r.id === picked)!} span={span} last={last} onSaved={onSaved} />
      </div>
    </section>
  );
}

/** One account in full: both numbers against last month, a chart of each, and where they come from. */
function Account({ n, row, span, last, onSaved }: { n: Numbers; row: Row; span: Span; last: string; onSaved: (n: Numbers) => void }) {
  const { name, at } = ACCOUNTS[row.id], live = n.live.includes(row.id), chat = row.id === "discord";
  const latest = n.readings.filter((r) => r.name === row.id).pop(), when = latest && (latest.day === n.today ? "today" : `on ${longDay(latest.day)}`);
  const from = n.silent.includes(row.id) ? `${name} didn't answer just now.${when ? ` These numbers were read ${when}.` : ""}`
    : live ? `Read from ${name} each time this page opens.` : latest ? `${latest.typed ? "Typed" : "Read"} ${when}.` : "No numbers yet.";
  const chart = (title: string, s: Series, now: number | null, was: number | null, height: number) => (
    <div>
      <p className="mb-3 flex flex-wrap items-baseline gap-x-2.5"><span className="text-body text-ink-2">{title}</span><span className="text-heading font-semibold leading-none tabular-nums text-ink">{now === null ? "–" : num(now)}</span>{now !== null && <span className="text-caption"><Change now={now} was={was} than={since(s, last)} /></span>}</p>
      <Bars bars={barsOf(s, n.today, span, false)} name={`${title} on ${name}`} unit={title.toLowerCase()} height={height} />
    </div>
  );
  return (
    <section aria-labelledby="acc-h" className="[&_.admin-axis]:min-w-9 space-y-6 border-line p-5 max-lg:border-t max-sm:px-4 lg:border-l lg:pt-2">
      <div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3 id="acc-h" className="flex items-center gap-2.5 text-title font-semibold text-ink"><Mark id={row.id} size={18} />{name}</h3>
          {at && <a href={`https://${at}`} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 text-body text-accent underline-offset-2 hover:underline"><span className="truncate">{chat ? "Invite link" : at.includes("?") ? "Profile" : at.split("/").pop()}</span><ExternalLink size={12} aria-hidden className="shrink-0" /><span className="sr-only"> (opens in a new tab)</span></a>}
        </div>
        <p className="mt-1 text-body text-ink-2">{from}</p>
      </div>
      {(live || row.now !== null || row.made !== null) && <>
        {chart(chat ? "Members" : "Followers", row.people, row.now, row.was, 120)}
        {!chat && chart("Posts", row.posts, row.made, row.madeWas, 84)}
      </>}
      {!live && <Typed id={row.id} people={row.now} posts={row.made} onSaved={onSaved} />}
    </section>
  );
}

/** The numbers of an account whose site doesn't hand them over, or not yet. */
function Typed({ id, people, posts, onSaved }: { id: Social; people: number | null; posts: number | null; onSaved: (n: Numbers) => void }) {
  const [f, setF] = useState({ people: people === null ? "" : String(people), posts: posts === null ? "" : String(posts) }), [said, setSaid] = useState(""), [busy, setBusy] = useState(false);
  const { name, needs } = ACCOUNTS[id], chat = id === "discord";
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const read = (s: string) => (s.trim() === "" ? null : /^\d+$/.test(s.trim()) ? Number(s) : NaN), typed = { name: id, people: read(f.people), posts: read(f.posts) }, given = [typed.people, typed.posts].filter((v) => v !== null);
    if (!given.length) return setSaid("Type at least one number.");
    if (given.some((v) => !Number.isSafeInteger(v) || v < 0)) return setSaid("Use whole numbers, 0 or more.");
    setBusy(true);
    const got = await adminNumbers(typed);
    setBusy(false);
    if (typeof got === "string") return setSaid(got);
    setSaid("Saved for today.");
    onSaved(got);
  };
  const input = (k: "people" | "posts", label: string) => (
    <label className="min-w-0 flex-1 text-caption text-ink-2">{label}
      <input type="text" inputMode="numeric" autoComplete="off" value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setSaid(""); }} className="mt-1 w-full rounded-md border border-control bg-bg px-2.5 py-1.5 text-body tabular-nums text-ink" />
    </label>
  );
  return (
    <form onSubmit={save} noValidate>
      <p className="mb-3 text-body text-ink-2">{needs || chat ? `${name} can update by itself with ${needs ?? "its bot's key"}. Until then, type today's numbers.` : `${name} can't be read automatically yet, so type today's numbers here.`}</p>
      <div className="flex items-end gap-3">{input("people", chat ? "Members" : "Followers")}{!chat && input("posts", "Posts")}<button type="submit" disabled={busy} className="btn btn-secondary">{busy ? "Saving…" : "Save"}</button></div>
      <p role="status" className="mt-2 min-h-[1lh] text-caption text-ink-2">{said}</p>
    </form>
  );
}

/* ---------- downloads, Premium and the Marketplace ---------- */
/** GitHub keeps the installers, and counts their downloads for anyone to read. */
function Downloads({ n }: { n: Numbers }) {
  const [all, setAll] = useState<Release[] | null | "failed">(null);
  useEffect(() => { // n: the page was refreshed
    let here = true;
    fetch("https://api.github.com/repos/QloudUI/qloudui/releases?per_page=100").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(releasesOf).then((x) => { if (here) setAll(x); }, () => { if (here) setAll((was) => (Array.isArray(was) ? was : "failed")); });
    return () => { here = false; };
  }, [n]);
  const list = Array.isArray(all) ? all : [], sum = (k: "windows" | "mac", of = list) => of.reduce((t, r) => t + r[k], 0), old = list.slice(5);
  const rows = old.length > 1 ? [...list.slice(0, 5), { version: `${old.length} older`, day: "", windows: sum("windows", old), mac: sum("mac", old) }] : list;
  return (
    <section aria-labelledby="dl-h" className={`${panel} overflow-hidden`}>
      <div className="px-5 pt-5 pb-3 max-sm:px-4">
        <h2 id="dl-h" className={h2}>Desktop app downloads</h2>
        {list.length > 0 && <p className="mt-1 text-body text-ink-2">{num(sum("windows") + sum("mac"))} since {fullDay(list[list.length - 1].day)}: {num(sum("windows"))} for Windows and {num(sum("mac"))} for Mac.</p>}
        {all === "failed" && <p className="mt-1 text-body text-ink-2">GitHub didn't give the download counts just now. Refresh to try again.</p>}
        {Array.isArray(all) && !all.length && <p className="mt-1 text-body text-ink-2">No version of the app is out yet.</p>}
        {all === null && <Loading what="the downloads" />}
      </div>
      {rows.length > 0 && <>
        <table className="admin-table">
          <thead><tr><th scope="col">Version</th><th scope="col">Released</th><th scope="col" className="text-right">Windows</th><th scope="col" className="text-right">Mac</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.version}><th scope="row" className="text-ink">{r.version}</th><td>{r.day && fullDay(r.day)}</td><td className="text-right text-ink">{num(r.windows)}</td><td className="text-right text-ink">{num(r.mac)}</td></tr>)}</tbody>
        </table>
        <p className="border-t border-line px-5 py-3 text-caption text-ink-3 max-sm:px-4">GitHub counts every download, so someone who downloads twice counts twice. On Windows, updates of the installed app are in here too.</p>
      </>}
    </section>
  );
}

function Premium({ n }: { n: Numbers }) {
  const list = n.premium.map((p) => ({ ...p, left: daysUntil(n.today, p.until), over: new Date(p.until) <= new Date() }));
  const rows = [...list.filter((p) => !p.over), ...list.filter((p) => p.over).reverse()]; // who ends soonest first, then who ended last
  return (
    <section aria-labelledby="prem-h" className={`${panel} overflow-hidden`}>
      <h2 id="prem-h" className={`${h2} px-5 pt-5 pb-3 max-sm:px-4`}>Premium members</h2>
      {rows.length ? <table className="admin-table">
        <thead><tr><th scope="col">Member</th><th scope="col">Ends</th><th scope="col" className="text-right">Time left</th></tr></thead>
        <tbody>{rows.map((p, i) => (
          <tr key={i}>
            <th scope="row" className="w-[46%] max-w-0 truncate text-ink" title={p.name ?? undefined}>{p.name ?? "No profile yet"}</th>
            <td>{fullDay(italianDay(p.until))}</td>
            <td className="text-right">{p.over ? "Ended" : p.left <= 0 ? "Ends today" : p.left === 1 ? "1 day" : `${num(p.left)} days`}</td>
          </tr>
        ))}</tbody>
      </table> : <p className="px-5 pb-5 text-body text-ink-2 max-sm:px-4">No one has Premium yet. Members show up here with the day it ends.</p>}
    </section>
  );
}

function Market({ n: { themes, today } }: { n: Numbers }) {
  const [by, setBy] = useState<{ name: string; n: number }[] | null | "failed">(null), [added, setAdded] = useState<string[]>([]), last = monthBack(today, 1);
  useEffect(() => {
    let here = true;
    source.list()
      .then((all) => { if (here) setAdded(all.map((e) => e.added)); return all; })
      .then((all) => SHELVES.map((s) => ({ name: s.tab, n: all.filter((e) => e.kind === s.kind).length })).sort((a, b) => b.n - a.n))
      .then((x) => { if (here) setBy(x); }, () => { if (here) setBy("failed"); });
    return () => { here = false; };
  }, []);
  const list = Array.isArray(by) ? by : [], most = Math.max(1, ...list.map((x) => x.n));
  return (
    <section aria-labelledby="mk-h" className={`${panel} overflow-hidden`}>
      <div className="px-5 pt-5 pb-3 max-sm:px-4">
        <h2 id="mk-h" className={h2}>Marketplace</h2>
        {list.length > 0 && <p className="mt-1 text-body text-ink-2">{num(list.reduce((t, x) => t + x.n, 0))} items in {list.filter((x) => x.n).length} sections, plus {themes === 1 ? "1 theme" : `${num(themes)} themes`} published by people. Items added: {num(added.filter((d) => d.startsWith(today.slice(0, 7))).length)} in {monthName(today)}, {num(added.filter((d) => d.startsWith(last)).length)} in {monthName(last)}.</p>}
        {by === "failed" && <p className="mt-1 text-body text-ink-2">The Marketplace list couldn't be read.</p>}
        {by === null && <Loading what="the Marketplace" />}
      </div>
      {list.length > 0 && <table className="admin-table">
        <thead><tr><th scope="col">Section</th><th scope="col"><span className="sr-only">Size next to the biggest</span></th><th scope="col" className="text-right">Items</th></tr></thead>
        <tbody>{list.map((x) => (
          <tr key={x.name}>
            <th scope="row" className="text-ink">{x.name}</th>
            <td className="w-[55%]"><span aria-hidden className="block h-2 rounded-r-[4px] bg-accent-fill" style={{ width: `${(x.n / most) * 100}%` }} /></td>
            <td className="text-right text-ink">{num(x.n)}</td>
          </tr>
        ))}</tbody>
      </table>}
    </section>
  );
}
