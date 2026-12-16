import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Check, Maximize2, MonitorUp, Pencil, Save, Search, SquarePen, Trash2, X } from "lucide-react";
import { buildsIn, changesIn, dayGroup, looksIn, renameChat, themeOf, useChats, type Build, type Chat } from "./chats";
import { ColourBar } from "./chat-parts";
import { useOs } from "./computer";
import { useLibrary } from "./library";
import { byId, forOs } from "./modules";
import { Preview, Segmented } from "./preview";
import { TEMPLATES, type Theme } from "./schema/theme";
import { useTrial } from "./trial-state";

/*
 * Past work with Qloudy Premium, beside its chat (ai.tsx): the chats, what each one built, and every change that was made.
 * In a wide window it stays open next to the conversation; in a narrower one it slides over it (App.css, .past-work).
 */
type Tab = "chats" | "builds" | "changes";
const MORE = 12; // previews drawn at a time: each one is a whole small desktop
const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const day = (at: number) => new Date(at).toLocaleDateString([], { day: "numeric", month: "short" });
const when = (at: number) => { const g = dayGroup(at); return g === "Today" ? time(at) : g === "Yesterday" ? g : day(at); };
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** A small preview that's drawn once it comes near the screen, so a long chat doesn't draw dozens of desktops to open. */
function Look({ t, b }: { t: Theme; b: Build }) {
  const looks = useMemo(() => looksIn(b), [b]);
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(typeof IntersectionObserver !== "function");
  useEffect(() => {
    if (near) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setNear(true); }, { rootMargin: "300px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, [near]);
  return <div ref={box} aria-hidden className="build-look">{near ? <Preview t={t} looks={looks} /> : <div className="aspect-video" />}</div>;
}

/** A list under its days: Today, Yesterday, and so on. */
function Days<T>({ items, at, children }: { items: T[]; at: (x: T) => number; children: (x: T) => ReactNode }) {
  const groups: { name: string; items: T[] }[] = [];
  for (const x of items) { const name = dayGroup(at(x)), last = groups[groups.length - 1]; if (last?.name === name) last.items.push(x); else groups.push({ name, items: [x] }); }
  return <>{groups.map((g) => <section key={g.name} aria-label={g.name} className="mb-3"><h4 className="px-2 pb-1 text-caption text-ink-3">{g.name}</h4><ul className="space-y-0.5">{g.items.map(children)}</ul></section>)}</>;
}

function ChatRow({ c, on, onOpen, onDelete }: { c: Chat; on: boolean; onOpen: () => void; onDelete: () => void }) {
  const [renaming, setRenaming] = useState(false), [name, setName] = useState(c.title);
  const field = useRef<HTMLInputElement>(null), pencil = useRef<HTMLButtonElement>(null), closed = useRef(false);
  useEffect(() => { if (renaming) { closed.current = false; field.current?.select(); } }, [renaming]);
  const finish = (keep: boolean, stay = false) => {
    if (closed.current) return; // Enter closes the field, and closing it blurs it
    closed.current = true; setRenaming(false);
    if (keep) renameChat(c.id, name);
    if (stay) setTimeout(() => pencil.current?.focus()); // closed by a click elsewhere, the focus belongs there
  };
  if (renaming) return (
    <li><input ref={field} aria-label={`New name for ${c.title}`} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} onBlur={() => finish(true)}
      onKeyDown={(e) => { if (e.key === "Enter") finish(true, true); if (e.key === "Escape") { e.stopPropagation(); finish(false, true); } }}
      className="h-9 w-full rounded-lg border border-control bg-bg px-2 text-body text-ink outline-none focus:border-accent" /></li>
  );
  const tool = "grid size-7 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink";
  return (
    <li data-on={on || undefined} className="past-row">
      <button onClick={onOpen} aria-current={on || undefined} title={c.title} className="min-w-0 flex-1 truncate py-2 pl-2 text-left text-body">{c.title}</button>
      <span className="past-tools">
        <button ref={pencil} onClick={() => { setName(c.title); setRenaming(true); }} aria-label={`Rename ${c.title}`} title="Rename" className={tool}><Pencil size={14} aria-hidden /></button>
        <button onClick={onDelete} aria-label={`Delete ${c.title}`} title="Delete" className={tool}><Trash2 size={14} aria-hidden /></button>
      </span>
    </li>
  );
}

export function PastWork({ open, onClose, onNew, onChat, onDelete }: {
  /** Only matters where it slides over the chat. */
  open: boolean; onClose: () => void; onNew: () => void;
  /** Opens a chat, at one of its lines when that's what was picked. */
  onChat: (id: string, line?: string) => void; onDelete: (c: Chat) => void;
}) {
  const { chats, current, ready, trouble } = useChats();
  const [tab, setTab] = useState<Tab>("chats"), [q, setQ] = useState(""), [shown, setShown] = useState(MORE);
  const box = useRef<HTMLElement>(null);
  useEffect(() => { if (open) box.current?.querySelector<HTMLElement>("button")?.focus(); }, [open]);

  const find = q.trim().toLowerCase(), has = (...words: string[]) => !find || words.some((w) => w.toLowerCase().includes(find));
  const list = chats.filter((c) => has(c.title, ...c.lines.map((l) => l.text)));
  const builds = buildsIn(chats).filter((b) => has(b.chat.title, b.line.build.theme.metadata?.name ?? ""));
  const changes = changesIn(chats).filter((x) => has(x.line.build.did, x.chat.title));
  const empty = { chats: "Chats you have here are kept, so you can come back to them.", builds: "What a chat makes shows up here, as it looked at the end.", changes: "Every change Qloudy makes is listed here, newest first." }[tab];
  const none = !{ chats: list, builds, changes }[tab].length;

  return (
    <>
      <button type="button" tabIndex={-1} aria-hidden data-open={open || undefined} onClick={onClose} className="past-scrim" />
      <section ref={box} id="past-work" aria-label="Past work" data-open={open || undefined} data-none={!chats.length || undefined} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); onClose(); } }} className="past-work">
        <div className="flex items-center gap-1 p-2 pb-1">
          <button onClick={onNew} className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-body font-semibold text-ink hover:bg-surface-2"><SquarePen size={16} aria-hidden className="text-accent" /> New chat</button>
          <button onClick={onClose} aria-label="Close past work" className="past-close btn btn-ghost btn-icon"><X size={16} aria-hidden /></button>
        </div>
        <div className="past-tabs px-2 pb-2"><Segmented name="Past work, by kind" value={tab} onChange={(t) => { setTab(t); setShown(MORE); }} options={[{ v: "chats", label: "Chats" }, { v: "builds", label: "Builds" }, { v: "changes", label: "Changes" }]} /></div>
        {chats.length > 0 && (
          <label className="mx-2 mb-2 flex h-8 items-center gap-2 rounded-lg border border-line bg-bg px-2 focus-within:border-accent">
            <Search size={14} aria-hidden className="shrink-0 text-ink-3" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search past work" placeholder="Search" className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-3" />
          </label>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {none && <p className="px-2 py-3 text-body leading-5 text-ink-2">{!ready ? "Reading your chats…" : find ? `Nothing matches “${q.trim()}”.` : empty}</p>}
          {tab === "chats" && <Days items={list} at={(c) => c.at}>{(c) => <ChatRow key={c.id} c={c} on={c.id === current} onOpen={() => onChat(c.id)} onDelete={() => onDelete(c)} />}</Days>}
          {tab === "builds" && (
            <ul className="space-y-2">
              {builds.slice(0, shown).map(({ chat, line, steps }) => { const t = themeOf(line.build); return (
                <li key={chat.id} data-on={chat.id === current || undefined} className="past-build">
                  {t ? <Look t={t} b={line.build} /> : <div className="grid aspect-video place-items-center rounded-lg bg-surface-2 px-3 text-center text-caption text-ink-3">This one can't be shown any more.</div>}
                  <button onClick={() => onChat(chat.id, line.id)} title={chat.title} className="past-cover mt-1.5 block w-full truncate px-1 text-left text-body font-medium text-ink">{chat.title}</button>
                  <span className="block truncate px-1 pb-0.5 text-caption text-ink-3">{plural(steps, "change")}, {when(line.at)}</span>
                </li>
              ); })}
            </ul>
          )}
          {tab === "changes" && (
            <Days items={changes.slice(0, shown * 4)} at={(x) => x.line.at}>{({ chat, line }) => (
              <li key={line.id}><button onClick={() => onChat(chat.id, line.id)} className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-surface-2">
                <span className="block text-body leading-5 text-ink [overflow-wrap:anywhere]">{line.build.did}</span>
                <span className="block truncate text-caption text-ink-3">{time(line.at)}, {chat.title}</span>
              </button></li>
            )}</Days>
          )}
          {(tab === "builds" ? builds.length > shown : tab === "changes" && changes.length > shown * 4) && <button onClick={() => setShown(shown + MORE)} className="btn btn-secondary btn-sm mt-2 w-full">Show more</button>}
        </div>
        {!trouble && <p className="border-t border-line px-4 py-2 text-caption leading-4 text-ink-3">Kept on this computer only.</p>}{/* trouble: the chat says it (ai.tsx), in sight at every width */}
      </section>
    </>
  );
}

/** Adds a build to the library, named after the theme when the chat gave it a name and after the chat when it's a changed template. */
export function saveBuild(b: Build, title: string): string {
  const t = themeOf(b);
  if (!t) return "This version can't be opened any more.";
  const look = (x: Theme) => JSON.stringify({ ...x, metadata: null }), same = useLibrary.getState().items.find((s) => look(s.theme) === look(t));
  if (same) return `It's in your library already, as ${same.theme.metadata.name}.`;
  const said = useLibrary.getState().save(t, b.baseId, TEMPLATES.some((x) => x.metadata.id === t.metadata.id) ? title : t.metadata.name).say;
  return b.made?.length ? `${said} The library keeps the theme; widgets and automations Qloudy made stay with this chat.` : said;
}

/** Under a reply that changed the theme: how the desktop looked after it, what changed, and what to do with it.
 *  `newest`: the last one in the chat is shown large, as it's what was just asked for; the ones before it stay small. */
export function BuildCard({ build, on, newest, onOpen, onSave, children }: { build: Build; /** It's the theme being worked on now. */ on: boolean; newest?: boolean; onOpen: () => void; onSave: () => void; children?: ReactNode }) {
  const t = themeOf(build), apply = forOs(byId("apply")!, useOs()).name, named = !!t && !TEMPLATES.some((x) => x.metadata.name === t.metadata.name);
  const c = t?.designTokens.color, colours = c ? [...new Set([c.background, c.surface, c.accent, c.text])].filter(Boolean) : [];
  return (
    <div className="build-card" data-newest={(newest && !!t) || undefined}>
      {t && <Look t={t} b={build} />}
      <div className="build-words">
        {named && <p className="text-title font-semibold leading-tight text-ink [overflow-wrap:anywhere]">{t.metadata.name}</p>}
        {build.idea && <p className="mt-0.5 text-body text-ink-2">{build.idea}</p>}
        {newest && named && <div className="mt-2"><ColourBar colours={colours} /></div>}
        <p className={named ? "mt-2 text-caption text-ink-3 [overflow-wrap:anywhere]" : "text-body leading-5 font-semibold text-ink [overflow-wrap:anywhere]"}>{build.did}</p>
        {t && on && !newest && <p className="mt-0.5 flex items-center gap-1 text-caption text-ink-2"><Check size={13} aria-hidden className="shrink-0 text-ok" /> In the preview now</p>}
        {!t && <p className="mt-0.5 text-caption text-ink-3">This version can't be opened any more.</p>}
      </div>
      {t && (
          <div className="build-acts">
            {on ? <Link to="/apply" className={`btn btn-sm ${newest ? "btn-primary" : "btn-secondary"}`}><MonitorUp size={13} aria-hidden /> {apply}</Link>
              : <button onClick={onOpen} className="btn btn-secondary btn-sm">Open this version</button>}
            {on && <button onClick={() => useTrial.getState().view()} className="btn btn-secondary btn-sm"><Maximize2 size={13} aria-hidden /> View full size</button>}
            <button onClick={onSave} className="btn btn-secondary btn-sm"><Save size={13} aria-hidden /> Save to library</button>
            {children}
          </div>
      )}
    </div>
  );
}
