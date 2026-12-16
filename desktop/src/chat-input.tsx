import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { ArrowUp, FileText, Mic, Paperclip, Square, X } from "lucide-react";
import { ACCEPT, MAX_FILES, MAX_SEND, readAttachment, release, type Attachment } from "./attach";

/*
 * The box you write to Qloudy Agent in, on its page and in the floating cloud: the words have the whole width and grow
 * downwards, with the tools in a row under them. Enter sends, Shift+Enter starts a new line. It takes up to four pictures or files
 * (the paperclip, a paste or a drop), and voice typing. Voice only fills the box; you still press Send, since a message
 * on your Claude key costs money. Where the browser has no speech service (the desktop app's window is one), the mic
 * points to the voice typing built into Windows or macOS, which types into any box.
 */
type Result = { isFinal: boolean; 0: { transcript: string } };
type Speech = {
  lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
};
type SpeechWindow = { SpeechRecognition?: new () => Speech; webkitSpeechRecognition?: new () => Speech };
const recognizer = () => (window as unknown as SpeechWindow).SpeechRecognition ?? (window as unknown as SpeechWindow).webkitSpeechRecognition;

export const voiceElsewhere = () => /Mac|iPhone|iPad/i.test(navigator.userAgent)
  ? "Voice typing isn't available here. Use Dictation on your Mac instead: with this box selected, press the microphone key or Fn twice."
  : "Voice typing isn't available here. Use Windows voice typing instead: with this box selected, press the Windows key and H.";
const VOICE_TROUBLE: Record<string, string> = {
  "not-allowed": "The microphone is blocked for this page. Allow it in the site settings, then try again.",
  "audio-capture": "No microphone was found. Plug one in and try again.",
  "no-speech": "I didn't hear anything. Press the mic and try again.",
};

/** The longest message Claude gets, a full prompt. The built-in helper only knows short phrases: in a long text it would pick out stray words. */
export const LONGEST = 100_000, HELPER_LONGEST = 600;

/** Pinterest often refuses our server, and a pasted picture always arrives. */
const PIN = /(^|[\s/.(])(pin\.it|pinterest(\.[a-z]{2,3}){1,2})\//i;

export function ChatInput({ onSend, onStop, busy, label, placeholder, inputRef, className = "", away, helper, onPremium, fill }: {
  /** Returns false when the message wasn't taken, so what you wrote stays in the box. */
  onSend: (text: string, files: Attachment[]) => boolean;
  /** While a reply is on its way, Send is a Stop button. */
  onStop?: () => void;
  busy: boolean; label: string; placeholder: string; inputRef: RefObject<HTMLTextAreaElement | null>; className?: string;
  /** The box is out of sight (the Premium side shows): the microphone must not keep listening behind it. */
  away?: boolean;
  /** The built-in helper answers, not Claude. */
  helper?: boolean;
  /** Someone with Premium, on the free side: moves this chat to the Premium side, with the words still in the box. */
  onPremium?: () => void;
  /** Words to put in the box, to change or send. A new object each time, so the same words can be put there again. */
  fill?: { text: string };
}) {
  const [text, setText] = useState(""), [files, setFiles] = useState<Attachment[]>([]), [note, setNote] = useState("");
  const [listening, setListening] = useState(false), [dropping, setDropping] = useState(false);
  const picker = useRef<HTMLInputElement>(null), rec = useRef<Speech | null>(null), said = useRef(""), count = useRef(0), held = useRef<Attachment[]>([]);
  count.current = files.length; held.current = files;
  const long = !!helper && text.trim().length > HELPER_LONGEST, over = text.trim().length > LONGEST, ready = (!!text.trim() || files.length > 0) && !busy && !long && !over;
  useEffect(() => () => { rec.current?.abort(); held.current.forEach(release); }, []); // leaving stops the microphone and lets go of the tray
  useEffect(() => { if (away && rec.current) { rec.current.abort(); rec.current = null; setListening(false); } }, [away]);

  useEffect(() => { if (fill) { setText(fill.text); inputRef.current?.focus(); } }, [fill]); // eslint-disable-line react-hooks/exhaustive-deps -- the box is the same one throughout

  const add = async (list: File[]) => {
    if (!list.length) return;
    const took: Attachment[] = [], why: string[] = [];
    for (const f of list) { const r = await readAttachment(f); if (typeof r === "string") why.push(r); else took.push(r); }
    const room = Math.max(0, MAX_FILES - count.current), keep: Attachment[] = [];
    let size = held.current.reduce((n, a) => n + a.data.length, 0);
    for (const a of took.slice(0, room)) {
      if (size + a.data.length > MAX_SEND) { why.push(`${a.name} would make this message too big to send. Send it on its own.`); release(a); continue; }
      size += a.data.length; keep.push(a);
    }
    took.slice(room).forEach(release);
    if (took.length > room) why.push(`Up to ${MAX_FILES} files go with one message.`);
    count.current += keep.length; held.current = [...held.current, ...keep]; // counted at once, so a second drop before the redraw can't slip past the limits
    setFiles((cur) => [...cur, ...keep]);
    setNote(why.join(" "));
  };
  const drop = (a: Attachment) => { release(a); setFiles((cur) => cur.filter((x) => x.id !== a.id)); inputRef.current?.focus(); };

  const listen = () => {
    if (rec.current) { const r = rec.current; rec.current = null; r.stop(); setListening(false); inputRef.current?.focus(); return; }
    const R = recognizer();
    if (!R) { setNote(voiceElsewhere()); inputRef.current?.focus(); return; }
    const r = new R();
    r.lang = document.documentElement.lang || navigator.language || "en-US";
    r.interimResults = true; r.continuous = true;
    said.current = text.trim() ? `${text.trimEnd()} ` : "";
    r.onresult = (e) => {
      if (rec.current !== r) return; // a phrase landing after Send or Stop stays out of the box
      let heard = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) said.current += e.results[i][0].transcript; else heard += e.results[i][0].transcript;
      }
      setText(said.current + heard);
    };
    r.onerror = (e) => { if (e.error !== "aborted") setNote(VOICE_TROUBLE[e.error] ?? voiceElsewhere()); };
    r.onend = () => { if (rec.current === r) { rec.current = null; setListening(false); } };
    try { r.start(); rec.current = r; setListening(true); setNote(""); } catch { setNote(voiceElsewhere()); }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    rec.current?.abort(); rec.current = null; said.current = ""; setListening(false); // abort, not stop: stop would still deliver the last words, back into the emptied box
    if (onSend(text, files)) { files.forEach(release); setText(""); setFiles([]); count.current = 0; setNote(""); } // the chat's bubbles draw from the small copy, not the file
    inputRef.current?.focus();
  };

  const icon = "grid size-9 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40";
  return (
    <form
      onSubmit={submit}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDropping(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropping(false); }}
      onDrop={(e) => { e.preventDefault(); setDropping(false); void add([...e.dataTransfer.files]); }}
      className={className}
    >
      <div data-over={dropping || undefined} className="composer rounded-[20px] border border-control bg-bg p-1.5">
      {files.length > 0 && (
        <ul aria-label="Attached" className="mb-1 flex flex-wrap gap-1.5 p-1">
          {files.map((f) => (
            <li key={f.id} className="flex max-w-[180px] items-center gap-1.5 rounded-lg border border-line bg-surface-2 py-1 pr-1 pl-1 text-caption text-ink-2">
              {f.url ? <img src={f.url} alt="" className="size-7 rounded-md object-cover" /> : <FileText size={15} aria-hidden className="ml-1 shrink-0" />}
              <span className="min-w-0 truncate">{f.name}</span>
              <button type="button" onClick={() => drop(f)} aria-label={`Remove ${f.name}`} className="grid size-6 shrink-0 place-items-center rounded-md hover:bg-surface hover:text-ink"><X size={12} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
      <textarea ref={inputRef} rows={1} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" aria-label={label}
        placeholder={listening ? "Listening…" : placeholder}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (ready) e.currentTarget.form!.requestSubmit(); } }} // isComposing: Enter that only picks a word in Japanese or Chinese typing doesn't send
        onPaste={(e) => { const pasted = [...e.clipboardData.files]; if (pasted.length) { e.preventDefault(); void add(pasted); } }}
        className="block max-h-32 min-h-9 w-full resize-none bg-transparent px-2.5 py-2 text-body leading-5 text-ink outline-none [field-sizing:content] placeholder:text-ink-3" />
      <div className="flex items-center gap-0.5">
        <button type="button" onClick={() => picker.current?.click()} disabled={busy || files.length >= MAX_FILES} aria-label="Add a picture or file" title="Add a picture, PDF or text file (or paste or drop one here)" className={icon}><Paperclip size={17} aria-hidden /></button>
        <input ref={picker} type="file" multiple accept={ACCEPT} hidden onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ""; }} />
        <button type="button" onClick={listen} aria-pressed={listening} aria-label={listening ? "Stop voice typing" : "Type with your voice"} title={listening ? "Stop voice typing" : "Type with your voice"}
          className={listening ? "grid size-9 shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent motion-safe:animate-pulse" : icon}><Mic size={17} aria-hidden /></button>
        {busy && onStop
          ? <button type="button" onClick={() => { onStop(); inputRef.current?.focus(); }} aria-label="Stop" title="Stop waiting for this answer" className="ml-auto grid size-9 shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent"><Square size={13} fill="currentColor" aria-hidden /></button>
          : <button aria-label="Send" disabled={!ready} className="ml-auto grid size-9 shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent transition-opacity disabled:opacity-40"><ArrowUp size={17} aria-hidden /></button>}
      </div>
      </div>
      {long && !over && onPremium && <button type="button" onClick={() => { onPremium(); inputRef.current?.focus(); }} className="btn btn-primary mt-2">Switch to Premium and keep my text</button>}
      <p role="status" className="mt-2 text-caption text-ink-2 empty:hidden">{over ? `This text is ${text.trim().length.toLocaleString("en-US")} characters, and one message holds ${LONGEST.toLocaleString("en-US")}. Shorten it, or send it in parts.` : long ? "That's too long for the free chat, which knows short phrases like “dock on the left”. Premium, above, reads a whole prompt." : note || (!helper && !files.length && PIN.test(text) ? "Pinterest often blocks links. To match a pin, right-click its picture, choose Copy image, then paste it here." : "")}</p>
    </form>
  );
}

/** The pictures and file names a sent message carried, for its bubble in the chat. */
export type Sent = { name: string; url?: string };
export const sentOf = (files: Attachment[]): Sent[] | undefined => (files.length ? files.map((f) => ({ name: f.name, url: f.kind === "image" ? `data:${f.mime};base64,${f.data}` : undefined })) : undefined); // the small copy made for Claude, so nothing holds the original file
export function SentFiles({ files }: { files?: Sent[] }) {
  if (!files) return null;
  return (
    <span className="mb-1.5 flex flex-wrap gap-1.5">
      {files.map((f, i) => f.url
        ? <img key={i} src={f.url} alt={f.name} className="max-h-24 max-w-[140px] rounded-[10px] object-cover" />
        : <span key={i} className="inline-flex items-center gap-1 rounded-md bg-black/15 px-2 py-1 text-caption"><FileText size={13} aria-hidden />{f.name}</span>)}
    </span>
  );
}
