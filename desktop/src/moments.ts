import { useSyncExternalStore, type ReactNode } from "react";
import { create } from "zustand";
import type { Act } from "./qloudy";

/*
 * Small moments Qloudy shares with you (moment-layer.tsx draws them): signing in, a first time, a new badge, the connection going and coming.
 * Each is shown once and leaves by itself; nothing waits for it and nothing under it stops working.
 */
export type Moment = { key: string; is: Act; title: string; words: string; go?: [to: string, label: string]; /** a badge's own medal */ medal?: { tone: string; icon: ReactNode }; ms?: number };
/** on: the app is there to show them. Qloudy Verse shares some of this code and has no layer, so there nothing is spent unseen. */
export const useMoments = create<{ on: boolean; list: Moment[] }>(() => ({ on: false, list: [] }));
export const show = (m: Moment) => { if (useMoments.getState().on) useMoments.setState((s) => { const rest = s.list.filter((x) => x.key !== m.key); return { list: m.key === "net" ? [m, ...rest] : [...rest, m] }; }); }; // the connection can't wait its turn
export const leave = (key: string) => useMoments.setState((s) => ({ list: s.list.filter((x) => x.key !== key) }));

/* ---------- once: what this computer has already celebrated ---------- */
const SEEN = "qd-moments", today = new Set<string>(); // today: storage is blocked, so once while the app is open
const kept = (): string[] => { try { const l: unknown = JSON.parse(localStorage.getItem(SEEN) ?? "[]"); return Array.isArray(l) ? l.filter((x): x is string => typeof x === "string") : []; } catch { return []; } };
/** Which of these are new here. They are written down, so the next time none is. */
function once(keys: string[]): string[] {
  const had = kept(), fresh = keys.filter((k) => !had.includes(k) && !today.has(k));
  if (fresh.length) { fresh.forEach((k) => today.add(k)); try { localStorage.setItem(SEEN, JSON.stringify([...had, ...fresh])); } catch { /* blocked: today has them */ } }
  return fresh;
}

/** An account was deleted: its badges are forgotten here too. */
export const forget = (id: string) => { const left = kept().filter((k) => !k.startsWith(`badge:${id}:`)); try { if (left.length) localStorage.setItem(SEEN, JSON.stringify(left)); else localStorage.removeItem(SEEN); } catch { /* blocked: nothing was kept */ } };

// Nothing here says "your first": someone who used QloudUI before this existed would know better.
const FIRSTS = {
  apply: { title: "This is home now", words: "You'll come back to it every day. The one from before is safe too.", go: ["/past", "Desktops you loved"] },
  wallpaper: { title: "What a view", words: "Look at it for a second. This one is yours." },
  download: { title: "Yours to keep", words: "Use it today, or keep it for a day that needs it." },
  ask: { title: "You said it, and it happened", words: "Ask for anything in your own words. If you don't like it, Undo takes it back." },
  premium: { title: "Made from your words", words: "Tell Qloudy what to change, and keep going until it feels like you." },
  publish: { title: "It's out in the world", words: "Someone could be smiling at it soon. Your badge is on your profile.", go: ["/profile", "See your badge"] },
} satisfies Record<string, Pick<Moment, "title" | "words" | "go">>;
/** A first time. One celebration at a time: another that comes while one is up keeps its turn for the next time it happens. */
export function first(k: keyof typeof FIRSTS) {
  const s = useMoments.getState();
  if (s.on && !s.list.some((m) => m.is === "yay") && once([k]).length) show({ key: k, is: "yay", ...FIRSTS[k] });
}

type Earned = { id: string; title: string; about: string; tone: string };
/** Your badges as your profile reads them. The ones earned since the last time are celebrated together. The first time this computer sees an account it only takes note, unless the account is new. */
export function badgesNow(me: { id: string; joined: string }, earned: Earned[], iconOf: (id: string) => ReactNode) {
  if (!useMoments.getState().on) return;
  const all = `badge:${me.id}:`, known = kept().some((k) => k.startsWith(all)), fresh = once(earned.map((b) => all + b.id)).map((k) => earned.find((b) => all + b.id === k)!);
  if (!fresh.length || (!known && !isNew(me.joined))) return;
  const b = fresh[fresh.length - 1];
  show({ key: "badge", is: "yay", title: fresh.length > 1 ? `${fresh.length} new badges` : `New badge: ${b.title}`, words: fresh.length > 1 ? `${fresh.map((x) => x.title).join(", ")}. Look how far you've come.` : `${b.about}. That's you.`, medal: { tone: b.tone, icon: iconOf(b.id) } });
}

/* ---------- signing in ---------- */
const TRIP = "qd-signing-in", isNew = (joined: string) => Date.now() - Date.parse(joined) < 3600_000;
/** Off to Google's or Discord's page on the website: the page that comes back is a new one, so it's written down. */
export const leaving = () => { try { sessionStorage.setItem(TRIP, "1"); } catch { /* blocked: no welcome, nothing else changes */ } };
/** True once, for whoever just came back from there. */
export const cameBack = () => { try { const was = sessionStorage.getItem(TRIP); sessionStorage.removeItem(TRIP); return !!was; } catch { return false; } };
export const welcome = (me: { name: string | null; joined: string }) => show(isNew(me.joined)
  ? { key: "welcome", is: "yay", title: me.name ? `Hello, ${me.name}` : "Hello, and welcome", words: "This is your place now. Look around, and try on anything you like." }
  : { key: "welcome", is: "yay", title: me.name ? `Welcome back, ${me.name}` : "Welcome back", words: "Everything you saved is right where you left it.", ms: 4500 });

/* ---------- the connection ---------- */
const watchOnline = (f: () => void) => { addEventListener("online", f); addEventListener("offline", f); return () => { removeEventListener("online", f); removeEventListener("offline", f); }; };
export const useOnline = () => useSyncExternalStore(watchOnline, () => navigator.onLine);
/** Says when the connection goes, after a moment so a blink of it says nothing, and when it is back. Returns how to stop. */
export function watchConnection() {
  let told = false, soon: ReturnType<typeof setTimeout> | undefined;
  const look = () => {
    clearTimeout(soon);
    if (navigator.onLine) { if (told) show({ key: "net", is: "yay", title: "You're back online", words: "Everything is here again.", ms: 3000 }); told = false; }
    else if (!told) soon = setTimeout(() => { told = true; show({ key: "net", is: "off", title: "You're offline", words: "What's on this computer still works. The rest comes back with your connection." }); }, 1500);
  };
  look();
  const off = watchOnline(look);
  return () => { clearTimeout(soon); off(); };
}
