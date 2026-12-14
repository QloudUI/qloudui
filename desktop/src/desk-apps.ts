import { create } from "zustand";

/*
 * What the desk's two small apps keep on this PC: the Focus Timer and the To-Do Card (catalogue-widgets.tsx). Shared with the desk's own
 * window through the storage event, like installed items. A timer keeps the moment it ends, not a count, so it is right after a restart
 * and costs nothing while it isn't running. Whatever is read back is checked again.
 */
export const KEY = "qloudui.deskapps";
export type Timer = { phase: "focus" | "rest"; endsAt: number | null; left: number | null; chimed: boolean };
export type Todo = { id: string; text: string; done: boolean };
type State = { timer: Timer; todos: Todo[] };
export const MAX_TODOS = 8, MAX_TEXT = 40;
const fresh = (): State => ({ timer: { phase: "focus", endsAt: null, left: null, chimed: true }, todos: [] });

function read(): State {
  const out = fresh();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<State> | null, t = raw?.timer;
    if (t && (t.phase === "focus" || t.phase === "rest")) out.timer = { phase: t.phase, endsAt: Number.isFinite(t.endsAt) ? (t.endsAt as number) : null, left: Number.isFinite(t.left) ? (t.left as number) : null, chimed: t.chimed === true };
    if (Array.isArray(raw?.todos)) out.todos = raw.todos.filter((x): x is Todo => typeof x?.id === "string" && typeof x.text === "string" && typeof x.done === "boolean").slice(0, MAX_TODOS).map((x) => ({ id: x.id.slice(0, 12), text: x.text.slice(0, MAX_TEXT), done: x.done }));
  } catch { /* nothing kept, or unreadable: start empty */ }
  return out;
}
export const useDeskApps = create<State>(() => read());
useDeskApps.subscribe((s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full: it lasts until the app closes */ } });
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) useDeskApps.setState(read(), true); });

const ms = (m: number) => m * 60_000;
/** The timer's own length for a phase, in minutes. */
export const lengthOf = (phase: Timer["phase"], minutes: readonly [number, number]) => (phase === "focus" ? minutes[0] : minutes[1]);
/** Milliseconds left now. */
export const leftNow = (t: Timer, minutes: readonly [number, number], now = Date.now()) => (t.endsAt !== null ? Math.max(0, t.endsAt - now) : t.left ?? ms(lengthOf(t.phase, minutes)));
export const running = (t: Timer) => t.endsAt !== null;
export function startTimer(minutes: readonly [number, number], now = Date.now()) {
  useDeskApps.setState((s) => ({ timer: { ...s.timer, endsAt: now + leftNow(s.timer, minutes, now), left: null, chimed: false } }));
}
export const pauseTimer = (minutes: readonly [number, number], now = Date.now()) => useDeskApps.setState((s) => ({ timer: { ...s.timer, endsAt: null, left: leftNow(s.timer, minutes, now) } }));
export const resetTimer = () => useDeskApps.setState({ timer: fresh().timer });
/** The time ran out: say so once, then the next phase waits to be started. Returns true for the one caller that should chime. */
export function finishTimer(): boolean {
  const t = useDeskApps.getState().timer;
  if (t.endsAt === null || t.chimed) return false;
  useDeskApps.setState({ timer: { phase: t.phase === "focus" ? "rest" : "focus", endsAt: null, left: null, chimed: true } });
  return true;
}
export const clock = (msLeft: number) => { const s = Math.ceil(msLeft / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

export function addTodo(text: string): boolean {
  const t = text.trim().slice(0, MAX_TEXT);
  if (!t || useDeskApps.getState().todos.length >= MAX_TODOS) return false;
  useDeskApps.setState((s) => ({ todos: [...s.todos, { id: Math.random().toString(36).slice(2, 10), text: t, done: false }] }));
  return true;
}
export const tickTodo = (id: string) => useDeskApps.setState((s) => ({ todos: s.todos.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }));
export const removeTodo = (id: string) => useDeskApps.setState((s) => ({ todos: s.todos.filter((x) => x.id !== id) }));
export const clearDone = () => useDeskApps.setState((s) => ({ todos: s.todos.filter((x) => !x.done) }));
