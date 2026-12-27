import { useEffect } from "react";
import { create } from "zustand";
import { GET_PREMIUM, useGate } from "./me";
import { connected, myLibrary, ownItem, pricesNow, saveItem, useCommunity, type Kept } from "./community";
import { loadPlan, PAY_SOON, usePlan } from "./premium";

/*
 * Looking at the Marketplace needs no account. Downloading does, a free one: this asks for it, then asks the server whether the thing is
 * yours to take. What you take is yours for good, also what you took while you had Premium, unless you got the money back. The server decides all of it
 * (supabase/migrations/20261220000000_library.sql); this file only shows it and asks.
 */
/** A thing's name on the server: a wallpaper from the library, or a look, widget, plugin or cursor pack QloudUI made. */
export const wallKey = (id: string) => `wall:${id}`, lookKey = (id: string) => `look:${id}`, /** a Premium theme, by its template id */ themeKey = (id: string) => `theme:${id}`, postKey = (id: string) => `post:${id}`; // post: what someone posted, by its theme id

/** Kept over a trip to Google's or Discord's page, so what you wanted can be said when you're back (market-bar.tsx). */
export const WANTED = "qd-wanted";

type Owned = { /** whose library this is */ who: string | null; kept: Record<string, Kept>; prices: Record<string, number>; /** idle: not asked yet. off: a server without libraries */ state: "idle" | "ready" | "off" | "failed" };
export const useOwned = create<Owned>(() => ({ who: null, kept: {}, prices: {}, state: "idle" }));
useCommunity.subscribe((s, was) => { if (s.me?.id !== was.me?.id) useOwned.setState({ who: s.me?.id ?? null, kept: {}, state: "idle" }); }); // never someone else's, not even for a moment
let turn = 0;
export async function loadOwned() {
  if (!connected()) return;
  const mine = ++turn, who = useCommunity.getState().me?.id ?? null;
  const [prices, rows] = await Promise.all([pricesNow(), who ? myLibrary() : []]);
  if (mine !== turn || who !== (useCommunity.getState().me?.id ?? null)) return; // someone else by now
  useOwned.setState((s) => ({ prices: prices ?? s.prices, ...(rows === null ? { state: "failed" as const } : rows === "off" ? { state: "off" as const, kept: {} } : { state: "ready" as const, kept: Object.fromEntries(rows.map((r) => [r.item, r])) }) }));
}
/** On a page that shows prices or your library: read them, and again for whoever signs in and when you come back to the window, so a new price is never an old one. */
export function useOwnedHere() {
  const id = useCommunity((s) => s.me?.id), ready = useCommunity((s) => s.ready);
  useEffect(() => {
    if (!ready) return;
    const read = () => { if (!document.hidden) { void loadOwned(); void loadPlan(); } };
    read(); document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [id, ready]);
}

/** free: costs nothing. owned: yours. member: has a price, free for you while you have Premium. paid: has a price. */
export type Offer = { is: "free" | "owned" | "member" | "paid"; cents: number };
export const offerOf = (s: Pick<Owned, "kept" | "prices">, key: string, premium: boolean, paid = false): Offer => {
  const cents = s.prices[key] ?? (paid ? s.prices[`${key.split(":")[0]}:*`] : 0) ?? 0, got = s.kept[key]?.got;
  return { cents, is: got && (got !== "free" || !(cents || paid)) ? "owned" : cents || paid ? (premium && usePlan.getState().plan ? "member" : "paid") : "free" }; // until buying opens, Premium members wait too (Shimul, 18 Dec 2026)
};
/** `paid`: the thing says itself that it costs money, for when the prices couldn't be read. */
export const useOffer = (key: string, paid?: boolean) => {
  const kept = useOwned((s) => s.kept), prices = useOwned((s) => s.prices), premium = useCommunity((s) => !!s.me?.premium);
  usePlan((s) => s.plan); // offerOf reads it
  return offerOf({ kept, prices }, key, premium, paid);
};
/** What to call a thing when only its name on the server is known. */
export const nameOf = (key: string) => {
  const [kind, id] = key.split(":");
  return kind === "post" ? "A wallpaper from Qloudy Verse" : `${id.replace(/^cursor-/, "").split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")} ${kind === "look" ? "cursors" : kind === "theme" ? "theme" : "wallpaper"}`;
};

/* ---------- asking to sign in (signin-gate.tsx shows it) ---------- */
export { GET_PREMIUM, useGate };
/** Nobody signed in, where one could: they see small pictures only, as anything large on a screen can be copied with a screenshot. */
export const useVisitor = () => useCommunity((s) => !s.me) && connected();
/** Back from Google's or Discord's page, which forgot what was pressed: hands it over once, such as "download Fox girl". */
export function useWanted(tell: (what: string) => void) {
  const me = useCommunity((s) => s.me?.id);
  useEffect(() => {
    const what = me && !useGate.getState().done && sessionStorage.getItem(WANTED);
    if (what) { sessionStorage.removeItem(WANTED); tell(what); }
  }, [me]);
}
/** Before something is shown large. True at once for who is signed in, and in a copy without a server. */
export const maySee = async (what: string) => !connected() || signedIn(what);
const settled = () => new Promise<void>((ok) => { if (useCommunity.getState().ready) return ok(); const stop = useCommunity.subscribe((s) => { if (s.ready) { stop(); ok(); } }); });
/** True once someone is signed in, false when they closed the question. `what`: what they wanted, such as "download Fox girl". */
export async function signedIn(what: string): Promise<boolean> {
  await settled();
  if (useCommunity.getState().me) return true;
  useGate.getState().done?.(false); // one question at a time
  sessionStorage.setItem(WANTED, what);
  return new Promise((done) => useGate.setState({ what, done: (ok) => { sessionStorage.removeItem(WANTED); done(ok); } }));
}

export const CANCELLED = "That takes a free account. Nothing was downloaded.";
/** Before any download of something on the Marketplace. "" when it may go on, else what to say. A copy of QloudUI without a server never asks. */
export async function mayTake(name: string, key: string | null, paid = false, verb = "download"): Promise<string> {
  if (!connected()) return paid ? "This one isn't reachable from this copy of QloudUI." : "";
  if (!(await signedIn(`${verb} ${name}`))) return CANCELLED;
  if (!key) return "";
  if (paid) await Promise.all([loadPlan(), useOwned.getState().state === "idle" && loadOwned()]); // a present is yours, also before this page has read your library
  if (paid && !usePlan.getState().plan && offerOf(useOwned.getState(), key, false, true).is !== "owned") return PAY_SOON(name, key.startsWith("look:cursor-") ? "cursors" : undefined); // one taken before stays yours
  const who = useCommunity.getState().me?.id, r = await ownItem(key);
  if ("no" in r) return r.no === "other" && key.startsWith("look:") ? "" : r.say; // those files are open, so they don't wait for the server's list
  if ("off" in r) return paid ? "Paid wallpapers aren't switched on yet on QloudUI's server." : "";
  if (useCommunity.getState().me?.id === who) useOwned.setState((s) => ({ kept: { ...s.kept, [key]: { item: key, saved: s.kept[key]?.saved ?? false, got: r.how, got_at: s.kept[key]?.got_at ?? new Date().toISOString() } } }));
  void loadOwned(); // a list asked for before this doesn't have it yet, and would take it off again
  return "";
}
/** Save something for later, or take it off. Shows at once, and goes back when the server says no. Returns what to say. */
export async function keepItem(name: string, key: string, on: boolean): Promise<string> {
  if (!connected()) return "Saving needs QloudUI's server, and this copy isn't set up with it.";
  if (!(await signedIn(`save ${name}`))) return "You need a free account to save things.";
  const put = (saved: boolean) => useOwned.setState((s) => {
    const { [key]: was, ...rest } = s.kept;
    return { kept: saved || was?.got ? { ...rest, [key]: was ? { ...was, saved } : { item: key, got: null, got_at: null, saved } } : rest };
  });
  put(on);
  const no = await saveItem(key, on);
  if (no) put(!on); else void loadOwned();
  return no || (on ? `${name} is in your library, under Saved.` : `${name} isn't saved any more.`);
}
