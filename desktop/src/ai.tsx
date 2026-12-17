import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { byId } from "./modules";
import { Header } from "./pages";
import { oneStep, useDraft } from "./theme-state";
import { Preview, Stage } from "./preview";
import { EditBar } from "./edit-bar";
import { quietly } from "./change-toast";
import { answer, type Reply } from "./answer";
import { Lock, PanelLeft, SquarePen, Undo2 } from "lucide-react";
import { Cloud } from "./cloud";
import { MOOD_HINT, MoodButtons } from "./moods-row";
import { ChatInput, SentFiles, sentOf } from "./chat-input";
import { answered, asked, buildsIn, markUndone, newChat, openChat, putBack, removeChat, reopen, themeOf, unask, useChats, watchBuild, madeIsOn, type Build, type Chat, type Line } from "./chats";
import { BuildCard, PastWork, saveBuild } from "./past-work";
import { useCatalogue } from "./catalogue-store";
import type { Attachment } from "./attach";
import { forgetKey, MODELS, modelName, saveKey, think, useAgent, type ModelId } from "./agent";
import { PremiumSheet, ReplyActions } from "./cloudy-premium";
import { useStanding } from "./premium";
import { Briefs, ChatSides, ChatSky, CloudSays, Ideas, keepSide, lastSide, PREMIUM_NOTE, snapNow, Starters, takeBack, UndoReply, Used, UsedSoFar, Working, type ChatSide, type Snap } from "./chat-parts";
import type { Theme } from "./schema/theme";

/*
 * The Qloudy Agent page: the cloud's own page, a chat like the website's agent (localhost:4433/prototype).
 * The built-in helper runs on this computer, free and with no account. Making new things with AI is Qloudy Premium
 * (premium.ts); its side of the chat keeps every chat and what it built (chats.ts, past-work.tsx).
 * A Claude key, for testing only, lives in Developer tools (KeyPanel). Each message is one undo step.
 */
const PHRASES: { part: string; items: string[] }[] = [
  { part: "Templates", items: ["Arena", "Cloud Nine", "Ink", "Lo-fi", "Midnight", "Study", "Surprise me"] },
  { part: "Dock", items: ["Dock on the left", "Dock on the bottom", "Bigger icons", "Smaller icons", "Hide the dock", "Keep the dock visible"] },
  { part: "Clock", items: ["Clock top right", "Clock in the middle", "12-hour clock", "24-hour clock", "No clock", "Show the clock"] },
  { part: "Colour", items: ["Make it pink", "Mint", "Amber", "Lavender", "#5fc8ff"] },
  { part: "Look", items: ["Rounder corners", "Square corners", "Serif font", "Rounded font", "Dark mode", "Taskbar on top"] },
  { part: "Pages", items: ["Open the cursor page", "Sounds", "Widgets", "Publish my theme"] },
];
/** A line as the page shows it. The free chat's live only here; the Premium side's are chats.ts's, which keeps them. */
type Shown = Line & { premium?: boolean };
let nextId = 1;

/** For testing the Claude mode with your own key; it sits in Developer tools, out of everyone else's way. */
export function KeyPanel() {
  const key = useAgent((s) => s.key), model = useAgent((s) => s.model);
  const [draft, setDraft] = useState(""), [pick, setPick] = useState<ModelId>(model), [error, setError] = useState(""), [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (key && !draft.trim()) { useAgent.setState({ model: pick }); setNote(`Now using ${modelName(pick)}.`); return; } // only the model changed
    const why = saveKey(draft, pick);
    setError(why ?? "");
    if (!why) { setDraft(""); setNote(`Key saved. The cloud now answers with Claude ${modelName(pick)}.`); } // the field never keeps the key on screen
  };
  return (
    <details className="group rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer text-body font-semibold text-ink-2">{key ? `Your Claude key · ${modelName(model)}` : "Test Qloudy Agent with your own Claude key"}</summary>
      <form onSubmit={save} className="mt-3 space-y-3">
        <label className="block text-caption text-ink-3">Claude API key
          <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" spellCheck={false} placeholder={key ? "Saved. Paste a new one to replace it" : "sk-ant-..."}
            className="mt-1 h-10 w-full rounded-lg border border-control bg-bg px-3 text-body text-ink outline-none [-webkit-text-security:disc] placeholder:text-ink-3 focus:border-accent" />{/* dots without a password field, so the browser never offers to save the key */}
        </label>
        <label className="block text-caption text-ink-3">Model
          <select value={pick} onChange={(e) => setPick(e.target.value as ModelId)} className="mt-1 h-10 w-full rounded-lg border border-control bg-bg px-3 text-body text-ink outline-none focus:border-accent">
            {MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="text-caption text-warn">{error}</p>}
        <p role="status" className="text-caption text-ink-2 empty:hidden">{error ? "" : note}</p>
        <div className="flex gap-2">
          <button className="btn btn-primary">Save</button>
          {key && <button type="button" onClick={() => { forgetKey(); setDraft(""); setNote("Key forgotten. The cloud is back to the built-in helper."); }} className="btn btn-secondary">Forget key</button>}
        </div>
        <p className="text-caption text-ink-3">Kept only while QloudUI is open, never saved to a file. It goes only to Anthropic, and every message is billed to this key.</p>
      </form>
    </details>
  );
}

/** What you sent. A whole pasted prompt is folded to its first lines, with a way to read the rest. */
function LongText({ text }: { text: string }) {
  const [all, setAll] = useState(false), long = text.length > 600 || text.split("\n").length > 10;
  return <><span className={`block whitespace-pre-line ${long && !all ? "line-clamp-[8]" : ""}`}>{text}</span>{long && <button onClick={() => setAll(!all)} aria-expanded={all} className="mt-1 text-caption font-semibold underline underline-offset-2">{all ? "Show less" : "Show all"}</button>}</>;
}

/** Brings a line of the chat into view and lights it up once. */
function pointAt(id: string) {
  const el = document.getElementById(`line-${id}`);
  el?.scrollIntoView?.({ block: "center" }); el?.classList.add("line-found");
  setTimeout(() => el?.classList.remove("line-found"), 1600);
  return !!el;
}
const texts = new WeakMap<Theme, string>(); // a theme is never changed in place, so its text is worked out once
const textOf = (t: Theme) => texts.get(t) ?? (texts.set(t, JSON.stringify(t)), texts.get(t)!);

export function AiPage() {
  const m = byId("ai")!, t = useDraft((s) => s.draft), key = useAgent((s) => s.key), model = useAgent((s) => s.model);
  useCatalogue((s) => s.items); // a made widget added or removed changes which build is the one on your desktop
  const { chats, current, trouble } = useChats(), chat = chats.find((c) => c.id === current);
  const member = useStanding() === "premium", [picked, pickSide] = useState<ChatSide | null>(null);
  const side = picked ?? (member && lastSide() === "premium" ? "premium" : "chat"), setSide = (s: ChatSide) => { pickSide(s); keepSide(s); };
  const asks = side === "premium" && member, sheet = side === "premium" && !member; // with Premium, its side is this chat answered by Claude; without, the way to get it
  const [free, setFree] = useState<Shown[]>([]), [busy, setBusy] = useState(false), [past, setPast] = useState(false), [back, setBack] = useState("");
  const [note, setNote] = useState<{ text: string; n: number; undo?: () => void }>({ text: "", n: 0 }), [fill, setFill] = useState<{ text: string }>();
  const log: Shown[] = asks ? chat?.lines ?? [] : free;
  const input = useRef<HTMLTextAreaElement>(null), list = useRef<HTMLOListElement>(null), pane = useRef<HTMLDivElement>(null), opener = useRef<HTMLButtonElement>(null), alive = useRef(0), fromReply = useRef(false), target = useRef(""), waitingOn = useRef(false), undoBtn = useRef<HTMLButtonElement>(null), deleted = useRef<Chat[]>([]);
  const around = useRef(new Map<string, { before: Snap; after: Theme }>()); // the theme around each reply, so its Undo shows only while that is still the theme
  const tell = (text: string, undo?: () => void) => setNote((x) => ({ text, undo, n: x.n + 1 }));
  useEffect(() => () => { alive.current++; }, []); // leaving the page drops a reply still on its way
  useEffect(() => useChats.subscribe((s, was) => { if (was.owner && s.owner !== was.owner) { alive.current++; setBusy(false); setNote({ text: "", n: 0 }); deleted.current = []; } }), []); // so does signing out
  const first = useRef(true);
  useEffect(() => {
    const found = !!target.current && pointAt(target.current);
    target.current = "";
    if (!found) {
      if (pane.current) pane.current.scrollTop = pane.current.scrollHeight;
      if (!first.current) list.current?.lastElementChild?.scrollIntoView?.({ block: "nearest" }); // a phrase pressed further down the page: bring its answer into view
    }
    first.current = false;
  }, [log.length, busy, current, asks]);

  const send = (raw: string, files: Attachment[] = [], ready = false) => {
    const q = raw.trim();
    if ((!q && !files.length) || busy) return false;
    const kept = asks; // the side it was sent on keeps it, wherever you are when the answer comes
    if (sheet) setSide("chat"); // a phrase pressed below while the way to Premium shows: its answer is in the chat
    setBack(""); setNote({ text: "", n: 0 }); deleted.current = [];
    const into = kept ? asked(q, sentOf(files)) : "";
    if (!kept) setFree((l) => [...l, { id: `free-${nextId++}`, who: "me" as const, text: q, at: Date.now(), files: sentOf(files) }].slice(-30));
    const trip = alive.current;
    const finish = (apply: () => Reply) => {
      if (trip !== alive.current) return;
      const before = snapNow(), built = watchBuild(), fold = oneStep();
      const idea = kept ? useAgent.getState().doing?.idea : undefined;
      let r!: Reply;
      quietly(() => {
        try { r = apply(); } catch { r = { say: "Something went wrong. Try again in a moment.", changed: false }; }
        fold(r.also); // a message that did three things is one undo step, with the widgets and automations it made
      });
      const id = kept ? answered(into, { text: r.say, go: r.go, next: r.next, spent: r.spent, ...(r.changed && { build: { ...built(before.draft), idea } }) }) : `free-${nextId++}`;
      if (r.changed) around.current.set(id, { before, after: useDraft.getState().draft });
      if (!kept) setFree((l) => [...l, { id, who: "cloud" as const, text: r.say, at: Date.now(), spent: r.spent, go: r.go, premium: r.premium, next: r.next }].slice(-30));
      setBusy(false);
    };
    const next = ready && asks ? () => answer(q) : think(q, files, () => trip === alive.current, asks);
    if (typeof next === "function") finish(next);
    else { waitingOn.current = asks; setBusy(true); void next.then(finish, () => finish(() => ({ say: "Something went wrong. Try again in a moment.", changed: false }))); }
    return true;
  };
  // asked on the Dashboard: it's the first message here. Taken out of the address's state first, so a reload doesn't ask again
  const asked0 = (useLocation().state as { ask?: unknown } | null)?.ask, go = useNavigate();
  useEffect(() => {
    if (typeof asked0 !== "string") return;
    const t = setTimeout(() => { void go("/ai", { replace: true, state: null }); if (asks) newChat(); send(asked0.slice(0, 600)); input.current?.focus(); }); // once the page has settled, so a redraw as it opens can't send it twice or drop it
    return () => clearTimeout(t);
  }, [asked0]); // eslint-disable-line react-hooks/exhaustive-deps -- once for each ask
  const say = (phrase: string) => send(phrase, [], true); // a ready-made phrase is one the built-in helper knows, so on the Premium side it doesn't spend one of the month's messages
  /** Stops waiting: an answer that still comes changes nothing. */
  const stop = () => { if (busy) { alive.current++; setBusy(false); } };
  const undo = (l: Shown) => {
    const a = around.current.get(l.id);
    if (a) takeBack(a.before);
    if (asks && chat) markUndone(chat.id, l.id); else setFree((all) => all.map((x) => (x.id === l.id ? { ...x, undone: true } : x)));
    input.current?.focus();
  };

  /* past work */
  const quiet = () => setNote((x) => (x.undo ? x : { text: "", n: 0 })); // an Undo on offer stays until the next message
  const fresh = () => { stop(); if (asks) newChat(); else { setFree([]); if (useAgent.getState().by === "key") useAgent.setState({ history: [] }); } setPast(false); setBack(""); quiet(); input.current?.focus(); };
  const goTo = (id: string, line?: string) => {
    if (id !== current) { stop(); openChat(id); quiet(); setBack(id); }
    target.current = id !== current && line ? line : ""; setPast(false);
    if (line && id === current) requestAnimationFrame(() => pointAt(line));
    input.current?.focus({ preventScroll: true });
  };
  const closePast = () => { setPast(false); opener.current?.focus(); };
  const drop = async (c: Chat) => {
    if (c.id === current) stop();
    const gone = await removeChat(c.id);
    if (!gone) return tell(`${c.title} couldn't be deleted. Try again.`);
    const all = deleted.current = [...deleted.current, gone], what = all.length > 1 ? `${all.length} chats` : gone.title; // one Undo for everything deleted in a row
    tell(`Deleted ${what}.`, () => void putBack(...all).then((ok) => { if (ok) deleted.current = []; tell(ok ? `Brought back ${what}.` : "That couldn't be brought back: this computer's storage for the app is full."); input.current?.focus(); }));
    setPast(false); setTimeout(() => undoBtn.current?.focus()); // the row is gone, and where past work slid over the chat the Undo was under it
  };
  const openBuild = (b: Build) => { if (reopen(b)) { setBack(""); tell("Opened that version. Undo, above the preview, brings back what you had."); } };
  const isNow = (b: Build) => textOf(b.theme) === textOf(t) && madeIsOn(b);
  const latest = asks && chat ? buildsIn([chat])[0] : undefined, moved = !!latest && back === chat?.id && !!themeOf(latest.line.build) && !isNow(latest.line.build);
  const recent = asks && !log.length ? buildsIn(chats).filter((b) => themeOf(b.line.build)).slice(0, 3) : [];
  const waiting = busy && waitingOn.current === asks; // the dots show on the side that asked
  const said = log.filter((l) => l.who === "cloud"), last = said[said.length - 1], end = log[log.length - 1], lost = asks && !busy && end?.who === "me" ? end : null;

  return (
    <div className="ai-page">
      <Header m={m}>
        <p className="mt-0.5 max-w-[68ch] text-ink-2">Tell the cloud how you want your desktop, and watch the preview change as you talk.</p>
      </Header>
      <div data-ai-stage className="@container px-8 py-6">
        <div className="chat-work grid grid-cols-[minmax(0,1fr)] gap-6">
          <section aria-labelledby="ai-chat" className="chat-panel rounded-2xl border border-line bg-surface shadow-[var(--edge)]">
            <ChatSky side={side} />
            <h2 id="ai-chat" className="sr-only">{asks && chat ? chat.title : "Chat with the cloud"}</h2>
            {asks && <PastWork open={past} onClose={closePast} onNew={fresh} onChat={goTo} onDelete={(c) => void drop(c)} />}
            <div className="chat-talk" onFocusCapture={() => { if (past) setPast(false); }} data-empty={(!sheet && !log.length) || undefined}>
              <div className="chat-bar">
                {asks ? <button ref={opener} onClick={() => setPast(true)} aria-expanded={past} aria-controls="past-work" aria-label="Past work" title="Past chats, builds and changes" className="past-opener btn btn-ghost btn-icon"><PanelLeft size={17} aria-hidden /></button> : <span className="size-9" />}
                <ChatSides name="Chat or Premium" side={side} onSide={(s) => { fromReply.current = false; setSide(s); }} />
                {log.length > 0 && !sheet ? <button onClick={fresh} aria-label="New chat" title="New chat" className="btn btn-ghost btn-icon"><SquarePen size={17} aria-hidden /></button> : <span className="size-9" />}
              </div>
              {sheet && <div className="min-h-0 flex-1 overflow-y-auto"><div className="mx-auto max-w-[520px]"><PremiumSheet focus={fromReply.current} /></div></div>}
              <div ref={pane} hidden={sheet} className="chat-pane">
                <div className="chat-lane">
                  {!log.length && (
                    <div className="flex flex-col items-center">
                      {/* where the cloud lands when you come to this page: it lives here while you're on it */}
                      <span data-cloud-seat className="chat-hello size-36"><Cloud className="size-full drop-shadow-[0_8px_14px_rgba(30,70,160,.28)]" /></span>
                      <h3 className="chat-title -mt-4">{asks ? "What should we build?" : "How should your desktop feel?"}</h3>
                      <p className="mt-1.5 mb-4 max-w-[44ch] text-center text-label text-balance text-ink-2">{asks ? "Describe a place, a mood or a picture you like. I'll paint the wallpaper and design the widgets to match." : "Say it in a few words, or start from one of these."}</p>
                    </div>
                  )}
                  <ol ref={list} aria-label="Chat with the cloud" className="flex flex-col gap-5 py-2 text-label leading-[22px] empty:hidden">
                    {log.map((l) => l.who === "me"
                      ? <li key={l.id} id={`line-${l.id}`} className="msg max-w-[85%] self-end rounded-[20px] rounded-br-[6px] bg-accent-fill px-4 py-2.5 text-on-accent [overflow-wrap:anywhere]"><span className="sr-only">You: </span><SentFiles files={l.files} /><LongText text={l.text} /></li>
                      : <li key={l.id} id={`line-${l.id}`} className="msg flex gap-3">
                          <CloudSays newest={l === last && !busy && !lost} seat>
                            <span className="whitespace-pre-line">{l.text}</span>
                            <Used spent={l.spent} />
                            <ReplyActions go={l.go} premium={l.premium} onPremium={() => { fromReply.current = true; setSide("premium"); }} />
                            {l.build && asks
                              ? <BuildCard build={l.build} newest={l === last && !l.undone} on={!l.undone && isNow(l.build)} onOpen={() => openBuild(l.build!)} onSave={() => tell(saveBuild(l.build!, chat!.title))}><UndoReply inline can={around.current.get(l.id)?.after === t} undone={l.undone} onUndo={() => undo(l)} /></BuildCard>
                              : <UndoReply can={around.current.get(l.id)?.after === t} undone={l.undone} onUndo={() => undo(l)} />}
                          </CloudSays>
                        </li>)}
                    {waiting && <li aria-label="Thinking" className="msg flex gap-3"><CloudSays newest seat><Working /></CloudSays></li>}
                    {lost && <li className="msg flex gap-3"><CloudSays newest seat><span className="text-ink-2">This one has no answer: it was stopped, or the chat was closed before it came.</span>
                      {lost.text && !lost.files && <button onClick={() => { unask(chat!.id, lost.id); send(lost.text); }} className="btn btn-secondary btn-sm mt-2 flex">Send it again</button>}</CloudSays></li>}
                  </ol>
                  {log.length > 0 && !busy && !lost && <Ideas turn={said.length} onSay={say} next={last?.next} onAsk={asks || key ? send : undefined} className="mt-1 mb-1 pl-10" />}
                </div>
              </div>
              <div hidden={sheet} className="chat-write">
                {asks && trouble && <p role="alert" className="chat-note text-warn!">{trouble}</p>}
                {moved && <p className="chat-note"><span className="min-w-0 flex-1">Your desktop has changed since this chat.</span><button onClick={() => openBuild(latest!.line.build)} className="btn btn-secondary btn-sm">Open this chat's build</button></p>}
                <p role="status" className={note.text ? "chat-note" : "sr-only"}><span key={note.n} className="min-w-0 flex-1 [overflow-wrap:anywhere]">{note.text}</span>{note.undo && <button ref={undoBtn} onClick={note.undo} className="btn btn-secondary btn-sm"><Undo2 size={13} aria-hidden /> Undo</button>}</p>
                <ChatInput away={sheet} helper={!asks && !key} onPremium={member ? () => setSide("premium") : undefined} onSend={send} onStop={stop} busy={busy} inputRef={input} fill={fill} label="Describe your desktop" placeholder={asks ? "A place, a mood, a film, or add a picture" : key ? "Calm study setup, or add a picture you like" : "Arena, dock on the left, pink"} />
                <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-caption text-ink-3">{asks ? <span>{PREMIUM_NOTE}<UsedSoFar lines={log} /></span> : key ? `Testing on your Claude key (${modelName(model)}).` : <><Lock size={12} aria-hidden className="shrink-0" /> Runs on this computer. Nothing you type leaves it.</>}</p>
              </div>
              {!sheet && !log.length && (
                <div className="chat-lane chat-after">
                  {recent.length > 0
                    ? <section aria-label="Your latest builds"><h3 className="mb-2 text-body font-semibold text-ink-2">Carry on with one of these</h3><ul className="grid grid-cols-3 gap-3">{recent.map(({ chat: c, line }) => (
                        <li key={c.id} className="past-build"><div aria-hidden><Preview t={themeOf(line.build)!} /></div><button onClick={() => goTo(c.id)} title={c.title} className="past-cover mt-1.5 block w-full truncate px-1 text-left text-caption font-medium text-ink">{c.title}</button></li>
                      ))}</ul></section>
                    : asks ? <Briefs onPick={(text) => setFill({ text })} /> : <Starters onSay={say} />}
                  {!asks && <Ideas turn={0} onSay={say} className="chat-first mt-3 justify-center" />}
                </div>
              )}
            </div>
            <p aria-live="polite" className="sr-only"><span key={last?.id}>{busy ? "" : last?.text ?? ""}</span></p>
          </section>

          <div className="stage-col space-y-4">
            <EditBar />
            <Stage><Preview t={t} /></Stage>
            <p className="text-caption text-ink-3">Each message is one step, so one Undo takes back everything it changed.</p>

            <section aria-labelledby="ai-moods" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
              <h2 id="ai-moods" className="text-body font-semibold text-ink-2">Or pick a mood</h2>
              <p id="ai-moods-hint" className="mt-1 mb-3 text-caption text-ink-3">{MOOD_HINT}</p>
              <MoodButtons labelledBy="ai-moods" describedBy="ai-moods-hint" />
            </section>

            <section aria-labelledby="ai-phrases" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
              <h2 id="ai-phrases" className="text-body font-semibold text-ink-2">Phrases to try</h2>
              <p className="mt-1 text-caption text-ink-3">Click one to send it. Each one also works typed in your own words.</p>
              <div className="mt-3 space-y-3">
                {PHRASES.map((g) => (
                  <div key={g.part} role="group" aria-label={g.part}>
                    <h3 className="mb-1.5 text-caption font-medium text-ink-2">{g.part}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {g.items.map((p) => <button key={p} onClick={() => say(p)} disabled={busy} className="rounded-full border border-line px-3 py-1 text-caption text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40">{p}</button>)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
