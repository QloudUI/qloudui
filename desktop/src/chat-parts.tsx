import { useEffect, useRef, useState } from "react";
import { Undo2 } from "lucide-react";
import { againFor, MISSES, useAgent } from "./agent";
import { Cloud, PremiumCloud } from "./cloud";
import { shippedWall } from "./pictures";
import { clockOf, dockAt, dockOf, Segmented, wallOf } from "./preview";
import type { Theme } from "./schema/theme";
import { add, type Spent } from "../supabase/functions/_shared/price.ts";
import { snap, templateById, useDraft } from "./theme-state";

/*
 * What Qloudy Agent's two chats share: its page (ai.tsx) and the floating cloud (assistant.tsx).
 * The chat has two sides under one sky: the free chat by day, Qloudy Premium at dusk (App.css, .chat-sky).
 */
export type ChatSide = "chat" | "premium";
const SIDE = "qloudy-side";
/** The side of the chat used last, so someone with Premium comes back to their chats. */
export const lastSide = () => { try { return localStorage.getItem(SIDE); } catch { return null; } };
export const keepSide = (s: ChatSide) => { try { localStorage.setItem(SIDE, s); } catch { /* blocked: the free side next time */ } };
/** Under the box on the Premium side, where the free chat says nothing leaves the computer. */
export const PREMIUM_NOTE = "Goes to Claude through QloudUI's server, which keeps no copy.";
const PremiumMark = () => <PremiumCloud className="-my-1 size-5 shrink-0" />;

export const ChatSky = ({ side }: { side: ChatSide }) => <span aria-hidden data-side={side} className="chat-sky" />;

/** `name` also groups the two radio buttons, so each chat on screen needs its own. */
export const ChatSides = ({ name, side, onSide }: { name: string; side: ChatSide; onSide: (s: ChatSide) => void }) => (
  <div className="chat-sides"><Segmented name={name} value={side} onChange={onSide} options={[{ v: "chat", label: "Chat" }, { v: "premium", label: "Premium", icon: PremiumMark }]} /></div>
);

/** The cloud's side of the chat: plain words, with the one cloud beside its newest reply. */
/** seat: on its page, the cloud flies in from its corner to here (assistant.tsx) when there's no greeting to land on. */
export const CloudSays = ({ newest, seat, children }: { newest: boolean; seat?: boolean; children: React.ReactNode }) => (
  <>
    <span data-cloud-seat={(seat && newest) || undefined} className="size-7 shrink-0">{newest && <Cloud className="msg size-full -translate-x-0.5 scale-135 drop-shadow-[0_2px_4px_rgba(30,70,160,.4)]" />}</span>
    <div className="min-w-0 flex-1 pt-1 text-ink [overflow-wrap:anywhere]">{children}</div>
  </>
);

type Draft = ReturnType<typeof useDraft.getState>;
export type Snap = Pick<Draft, "baseId" | "draft" | "undo" | "parkedClock">; // everything a reply can change, so Undo is exact
export const snapNow = (): Snap => { const { baseId, draft, undo, parkedClock } = useDraft.getState(); return { baseId, draft, undo, parkedClock }; };
/** Takes a reply back, to the theme as it was before it. */
export function takeBack(before: Snap) {
  const s = useDraft.getState(), top = s.past[s.past.length - 1];
  if (top?.draft === before.draft) { s.back(); useDraft.setState({ undo: before.undo }); } // the usual case: the reply is the last step
  else useDraft.setState({ ...before, past: [...s.past, snap(s)], future: [] }); // history was trimmed: undo as a new step
}

/** Under a reply that changed the theme: take it back, or say that it was. Nothing once the theme has moved on. */
export function UndoReply({ can, undone, onUndo, inline }: { can: boolean; undone?: boolean; onUndo: () => void; /** In a row of buttons, not under the words. */ inline?: boolean }) {
  if (can) return <button onClick={onUndo} aria-label="Undo this change" className={`${inline ? "" : "mt-2 "}btn btn-secondary btn-sm`}><Undo2 size={12} aria-hidden /> Undo</button>;
  return undone ? <span className={`${inline ? "" : "mt-2 block "}text-caption text-ink-3`}>Undone.</span> : null;
}

/** Three things to say next that would change this theme. `turn` moves through the list, so they differ from reply to reply. */
export function nextIdeas(t: Theme, turn: number): string[] {
  const clock = clockOf(t), color = t.designTokens.color.accent, round = Object.values(t.designTokens.radius).some((r) => r > 0);
  const all = [
    dockAt(dockOf(t).frame) === "left" ? "Dock on the bottom" : "Dock on the left",
    color === "#ff5fa2" ? "Make it mint" : "Make it pink",
    !clock ? "Show the clock" : clock.props.hour12 ? "24-hour clock" : "12-hour clock",
    round ? "Square corners" : "Rounder corners",
    Object.values(t.designTokens.typography).every((f) => f === "serif") ? "Rounded font" : "Serif font",
    "Surprise me",
  ];
  return [0, 1, 2].map((i) => all[(turn * 3 + i) % all.length]);
}

/** `next`: Claude's own ideas after its answer. Only Claude can build those, so they go out as a message (onAsk). */
export function Ideas({ turn, onSay, next, onAsk, className = "" }: { turn: number; onSay: (text: string) => void; next?: string[]; onAsk?: (text: string) => void; className?: string }) {
  const t = useDraft((s) => s.draft), own = onAsk && next?.length ? next : null;
  return (
    <div role="group" aria-label="Ideas to try" className={`flex flex-wrap gap-1.5 ${className}`}>
      {(own ?? nextIdeas(t, turn)).map((p, i) => <button key={i} onClick={() => (own ? onAsk! : onSay)(p)} className="btn btn-secondary btn-sm">{p}</button>)}
    </div>
  );
}

/** Under a theme Premium just built: one more try when it missed, which doesn't use a message. */
export function SecondTry({ onAsk, className = "" }: { onAsk: (text: string) => void; className?: string }) {
  const words = useAgent((s) => s.retry);
  return words === null ? null : (
    <div role="group" aria-label="Not what you meant? One free second try" className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <span aria-hidden className="mr-1 text-body text-ink-2">Not what you meant? One more try is free.</span>
      {MISSES.map((m) => <button key={m} onClick={() => onAsk(againFor(m, words))} className="btn btn-secondary btn-sm">{m}</button>)}
    </div>
  );
}

const count = (n: number) => n.toLocaleString("en-US"), dollars = (n: number) => (n < 0.001 ? "under $0.001" : `$${n.toFixed(n < 1 ? 3 : 2)}`);
/** What one answer used, and its price. */
export const Used = ({ spent: s }: { spent?: Spent }) => s && (
  <span className="mt-1.5 block text-caption text-ink-3 tabular-nums">{`Used ${count(s.read + s.wrote)} tokens (${count(s.read)} read, ${count(s.wrote)} written)${s.searches ? ` and ${s.searches} web search${s.searches > 1 ? "es" : ""}` : ""}: ${dollars(s.usd)}`}</span>
);
export function UsedSoFar({ lines }: { lines: { spent?: Spent }[] }) {
  const s = add(lines.map((l) => l.spent));
  return s && <span className="block tabular-nums">{`This chat so far: ${count(s.read + s.wrote)} tokens, ${dollars(s.usd)}`}</span>;
}

/** What Claude is doing, in plain words, by the tool it is writing. */
const STEPS: Record<string, string> = { read: "Reading your message", web_search: "Looking it up", web_fetch: "Reading a page", design: "Finding the idea", draw_wallpaper: "Painting the wallpaper", paint_wallpaper: "Painting the wallpaper", retouch_wallpaper: "Retouching the wallpaper", use_library_picture: "Choosing the wallpaper", set_colours: "Mixing the colours", set_accent: "Mixing the colours", set_widgets: "Making the widgets", make_look: "Making the widgets", make_cursors: "Drawing the pointers", make_automation: "Setting up the automation", say: "Finishing up", paint: "Painting the finished picture", look: "Checking the desktop with fresh eyes", repaint: "That picture didn't come out, drawing it again" };
/** While an answer is on its way: the idea as soon as there is one, then each step, and the picture before it lands. */
export function Working() {
  const d = useAgent((s) => s.doing), [s, setS] = useState(0), end = useRef<HTMLSpanElement>(null);
  useEffect(() => { const t = setInterval(() => setS((n) => n + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => () => useAgent.setState({ doing: null }), []); // the next message starts with a clean line
  useEffect(() => { // the chat follows as it grows, and only the chat: the page stays where it is
    let box = end.current?.parentElement;
    while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    if (box && box !== document.documentElement && box !== document.body) box.scrollTop = box.scrollHeight;
  }, [d?.idea, d?.picture]);
  const step = d && d.step !== "read" ? STEPS[d.step] ?? "Dressing the desktop" : s >= 6 ? "Still working" : "";
  return (
    <div>
      {d?.idea && <div className="msg mb-2.5">
        <p className="font-semibold text-ink">{d.idea}</p>
        {d.feels && <p className="mt-0.5 text-body text-ink-2">{d.feels}</p>}
        {!!d.colours?.length && <span aria-hidden className="mt-2 flex h-5 max-w-[220px] overflow-hidden rounded-full">{d.colours.map((c, i) => <i key={i} className="flex-1" style={{ background: c, flexGrow: i ? 1 : 2 }} />)}</span>}
        {d.picture && <img src={d.picture} alt="" className="msg mt-2.5 aspect-video w-full max-w-[260px] rounded-xl object-cover" />}
      </div>}
      <span ref={end} className="flex min-h-5 items-center gap-1"><i className="dot" /><i className="dot" /><i className="dot" />{step && <span className="ml-2 text-body text-ink-2">{step}{s >= 6 && <span className="tabular-nums">, {s} s</span>}</span>}</span>
    </div>
  );
}

const FEELS = ["cloud-nine", "lofi-room", "arena", "ink-paper"]; // dreamy, cosy, bold, quiet
/** Three templates to start from that feel nothing alike, shown as their own wallpapers. Never the one you're on. */
export function Starters({ onSay }: { onSay: (text: string) => void }) {
  const on = useDraft((s) => s.baseId);
  return (
    <div role="group" aria-label="Templates to start from" className="grid w-full grid-cols-3 gap-2">
      {FEELS.filter((id) => id !== on).slice(0, 3).map(templateById).map((t) => (
        <button key={t.metadata.id} onClick={() => onSay(t.metadata.name)} className="chat-starter">
          <img src={shippedWall(wallOf(t).file, true)} alt="" className="aspect-[4/3] w-full rounded-[10px] object-cover" />
          <span className="block truncate px-0.5 pt-1.5 pb-0.5 text-caption font-medium text-ink">{t.metadata.name}</span>
        </button>
      ))}
    </div>
  );
}
