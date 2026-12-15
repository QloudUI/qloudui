import { useEffect, useRef, useState, type FormEvent } from "react";
import { byId } from "./modules";
import { Header } from "./pages";
import { useDraft } from "./theme-state";
import { Preview, Stage } from "./preview";
import { EditBar } from "./edit-bar";
import { answer, type Reply } from "./assistant";
import { Lock } from "lucide-react";
import { Cloud } from "./cloud";
import { MOOD_HINT, MoodButtons } from "./moods-row";
import { ChatInput, SentFiles, sentOf, type Sent } from "./chat-input";
import type { Attachment } from "./attach";
import { forgetKey, MODELS, modelName, saveKey, think, useAgent, type ModelId } from "./agent";
import { PremiumSheet, ReplyActions } from "./cloudy-premium";
import { useStanding } from "./premium";
import { ChatSides, ChatSky, CloudSays, Ideas, PREMIUM_NOTE, snapNow, Starters, takeBack, UndoReply, type ChatSide, type Snap } from "./chat-parts";
import type { Theme } from "./schema/theme";

/*
 * The Qloudy Agent page: the cloud's own page, a chat like the website's agent (localhost:4433/prototype).
 * The built-in helper runs on this computer, free and with no account. Making new things with AI is Qloudy Premium
 * (premium.ts). A Claude key, for testing only, lives in Developer tools (KeyPanel). Each message is one undo step.
 */
const PHRASES: { part: string; items: string[] }[] = [
  { part: "Templates", items: ["Arena", "Cloud Nine", "Ink", "Lo-fi", "Midnight", "Study", "Surprise me"] },
  { part: "Dock", items: ["Dock on the left", "Dock on the bottom", "Bigger icons", "Smaller icons", "Hide the dock", "Keep the dock visible"] },
  { part: "Clock", items: ["Clock top right", "Clock in the middle", "12-hour clock", "24-hour clock", "No clock", "Show the clock"] },
  { part: "Colour", items: ["Make it pink", "Mint", "Amber", "Lavender", "#5fc8ff"] },
  { part: "Look", items: ["Rounder corners", "Square corners", "Serif font", "Rounded font", "Dark mode", "Taskbar on top"] },
  { part: "Pages", items: ["Open the cursor page", "Sounds", "Widgets", "Publish my theme"] },
];
type Line = { id: number; who: "me" | "cloud"; text: string; cost?: string; files?: Sent[]; go?: string; premium?: boolean; before?: Snap; after?: Theme; undone?: boolean }; // before, after: the theme around this reply, so its Undo shows only while that is still the theme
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
      <summary className="cursor-pointer text-[13px] font-semibold text-ink-2">{key ? `Your Claude key · ${modelName(model)}` : "Test Qloudy Agent with your own Claude key"}</summary>
      <form onSubmit={save} className="mt-3 space-y-3">
        <label className="block text-[12px] text-ink-3">Claude API key
          <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" spellCheck={false} placeholder={key ? "Saved. Paste a new one to replace it" : "sk-ant-..."}
            className="mt-1 h-10 w-full rounded-lg border border-control bg-bg px-3 text-[13px] text-ink outline-none [-webkit-text-security:disc] placeholder:text-ink-3 focus:border-accent" />{/* dots without a password field, so the browser never offers to save the key */}
        </label>
        <label className="block text-[12px] text-ink-3">Model
          <select value={pick} onChange={(e) => setPick(e.target.value as ModelId)} className="mt-1 h-10 w-full rounded-lg border border-control bg-bg px-3 text-[13px] text-ink outline-none focus:border-accent">
            {MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="text-[12px] text-warn">{error}</p>}
        <p role="status" className="text-[12px] text-ink-2 empty:hidden">{error ? "" : note}</p>
        <div className="flex gap-2">
          <button className="btn btn-primary">Save</button>
          {key && <button type="button" onClick={() => { forgetKey(); setDraft(""); setNote("Key forgotten. The cloud is back to the built-in helper."); }} className="btn btn-secondary">Forget key</button>}
        </div>
        <p className="text-[12px] text-ink-3">Kept only while QloudUI is open, never saved to a file. It goes only to Anthropic, and every message is billed to this key.</p>
      </form>
    </details>
  );
}

export function AiPage() {
  const m = byId("ai")!, t = useDraft((s) => s.draft), key = useAgent((s) => s.key), model = useAgent((s) => s.model);
  const [log, setLog] = useState<Line[]>([]), [busy, setBusy] = useState(false), [side, setSide] = useState<ChatSide>("chat");
  const member = useStanding() === "premium", asks = side === "premium" && member, sheet = side === "premium" && !member; // with Premium, its side is this chat answered by Claude; without, the way to get it
  const input = useRef<HTMLTextAreaElement>(null), list = useRef<HTMLOListElement>(null), pane = useRef<HTMLDivElement>(null), alive = useRef(0), fromReply = useRef(false);
  useEffect(() => () => { alive.current++; }, []); // leaving the page drops a reply still on its way
  useEffect(() => {
    if (pane.current) pane.current.scrollTop = pane.current.scrollHeight;
    list.current?.lastElementChild?.scrollIntoView?.({ block: "nearest" }); // a phrase pressed further down the page: bring its answer into view
  }, [log, busy]);

  const send = (raw: string, files: Attachment[] = [], ready = false) => {
    const q = raw.trim();
    if ((!q && !files.length) || busy) return false;
    if (sheet) setSide("chat"); // a phrase pressed below while the way to Premium shows: its answer is in the chat
    setLog((l) => [...l, { id: nextId++, who: "me" as const, text: q, files: sentOf(files) }].slice(-30));
    const trip = alive.current;
    const finish = (apply: () => Reply) => {
      if (trip !== alive.current) return;
      const before = snapNow(), from = useDraft.getState().past.length;
      let r: Reply;
      try { r = apply(); } catch { r = { say: "Something went wrong. Try again in a moment.", changed: false }; }
      useDraft.getState().squash(from); // a message that did three things is one undo step
      setLog((l) => [...l, { id: nextId++, who: "cloud" as const, text: r.say, cost: r.cost, go: r.go, premium: r.premium, ...(r.changed && { before, after: useDraft.getState().draft }) }].slice(-30));
      setBusy(false);
    };
    const next = ready && asks ? () => answer(q) : think(q, files, () => trip === alive.current, asks);
    if (typeof next === "function") finish(next);
    else { setBusy(true); void next.then(finish, () => finish(() => ({ say: "Something went wrong. Try again in a moment.", changed: false }))); }
    return true;
  };
  const say = (phrase: string) => send(phrase, [], true); // a ready-made phrase is one the built-in helper knows, so on the Premium side it doesn't spend one of the month's messages
  const undo = (l: Line) => { if (l.before) takeBack(l.before); setLog((all) => all.map((x) => (x.id === l.id ? { ...x, undone: true } : x))); input.current?.focus(); };
  const said = log.filter((l) => l.who === "cloud"), last = said[said.length - 1];

  return (
    <>
      <Header m={m}>
        <p className="mt-0.5 max-w-[68ch] text-ink-2">Tell the cloud how you want your desktop, and watch the preview change as you talk.</p>
      </Header>
      <div data-ai-stage className="@container space-y-4 px-8 py-6">
        <EditBar />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 @3xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="stage-col space-y-3 @3xl:sticky @3xl:top-6 @3xl:self-start">
            <Stage><Preview t={t} /></Stage>
            <p className="text-[12px] text-ink-3">Each message is one step, so one Undo takes back everything it changed.</p>
          </div>

          <div className="space-y-4">
            <section aria-labelledby="ai-chat" className="chat-panel rounded-xl border border-line bg-surface shadow-[var(--edge)]">
              <ChatSky side={side} />
              <h2 id="ai-chat" className="sr-only">Chat with the cloud</h2>
              <ChatSides name="Chat or Premium" side={side} onSide={(s) => { fromReply.current = false; setSide(s); }} />
              {sheet && <div className="min-h-0 flex-1 overflow-y-auto"><PremiumSheet focus={fromReply.current} /></div>}
              <div ref={pane} hidden={sheet} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4">
                {!log.length && (
                  <div className="my-auto flex flex-col items-center py-2">
                    {/* where the cloud lands when you come to this page: it lives here while you're on it */}
                    <span data-cloud-seat className="chat-hello size-32"><Cloud className="size-full drop-shadow-[0_8px_14px_rgba(30,70,160,.28)]" /></span>
                    <h3 className="chat-title -mt-5">How should your desktop feel?</h3>
                    <p className="mt-1 mb-4 text-center text-[13px] text-balance text-ink-2">Say it in a few words, or start from one of these.</p>
                    <Starters onSay={say} />
                    <Ideas turn={0} onSay={say} className="chat-first mt-3 justify-center" />
                  </div>
                )}
                <ol ref={list} aria-label="Chat with the cloud" className="flex flex-col gap-3 pt-2 text-[13px] leading-5 empty:hidden">
                  {log.map((l) => l.who === "me"
                    ? <li key={l.id} className="msg max-w-[85%] self-end rounded-[18px] rounded-br-[6px] bg-accent-fill px-3.5 py-2 text-on-accent [overflow-wrap:anywhere]"><span className="sr-only">You: </span><SentFiles files={l.files} /><span className="line-clamp-[10]">{l.text}</span></li>
                    : <li key={l.id} className="msg flex gap-2">
                        <CloudSays newest={l === last && !busy}>
                          {l.text}
                          {l.cost && <span className="mt-1 block text-[12px] text-ink-3">Cost {l.cost}</span>}
                          <ReplyActions go={l.go} premium={l.premium} onPremium={() => { fromReply.current = true; setSide("premium"); }} />
                          <UndoReply can={!!l.after && l.after === t} undone={l.undone} onUndo={() => undo(l)} />
                        </CloudSays>
                      </li>)}
                  {busy && <li aria-label="Thinking" className="msg flex gap-2"><CloudSays newest><span className="flex h-5 items-center gap-1"><i className="dot" /><i className="dot" /><i className="dot" /></span></CloudSays></li>}
                </ol>
                {log.length > 0 && !busy && <Ideas turn={said.length} onSay={say} className="mt-3 mb-1 pl-9" />}
              </div>
              <div hidden={sheet} className="p-3 pt-2">
                <ChatInput away={sheet} helper={!asks && !key} onPremium={member ? () => setSide("premium") : undefined} onSend={send} busy={busy} inputRef={input} label="Describe your desktop" placeholder={key || asks ? "Calm study setup, or add a picture you like" : "Arena, dock on the left, pink"} />
                <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[12px] text-ink-3">{asks ? PREMIUM_NOTE : key ? `Testing on your Claude key (${modelName(model)}).` : <><Lock size={12} aria-hidden className="shrink-0" /> Runs on this computer. Nothing you type leaves it.</>}</p>
              </div>
              <p aria-live="polite" className="sr-only"><span key={last?.id}>{busy ? "" : last?.text ?? ""}</span></p>
            </section>

            <section aria-labelledby="ai-moods" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
              <h2 id="ai-moods" className="text-[13px] font-semibold text-ink-2">Or pick a mood</h2>
              <p id="ai-moods-hint" className="mt-1 mb-3 text-[12px] text-ink-3">{MOOD_HINT}</p>
              <MoodButtons labelledBy="ai-moods" describedBy="ai-moods-hint" />
            </section>

            <section aria-labelledby="ai-phrases" className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
              <h2 id="ai-phrases" className="text-[13px] font-semibold text-ink-2">Phrases to try</h2>
              <p className="mt-1 text-[12px] text-ink-3">Click one to send it. Each one also works typed in your own words.</p>
              <div className="mt-3 space-y-3">
                {PHRASES.map((g) => (
                  <div key={g.part} role="group" aria-label={g.part}>
                    <h3 className="mb-1.5 text-[12px] font-medium text-ink-2">{g.part}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {g.items.map((p) => <button key={p} onClick={() => say(p)} disabled={busy} className="rounded-full border border-line px-3 py-1 text-[12px] text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40">{p}</button>)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
