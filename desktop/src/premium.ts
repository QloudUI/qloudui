import { create } from "zustand";
import { connected, planNow, useCommunity, type Plan } from "./community";

/*
 * Qloudy Premium. Everything the app does on this computer stays free and needs no account. Making new things with AI
 * (pictures, icons, whole themes) is premium: first an account (community.ts, sign-in by emailed code), then a subscription.
 * The server decides who has premium (supabase/migrations, table premium); the app only reads it, so nobody can unlock it
 * by editing the page.
 */

/** guest: no account, or no server to have one on. free: signed in. premium: signed in and subscribed. */
export type Standing = "guest" | "free" | "premium";
export const standingOf = (me: ReturnType<typeof useCommunity.getState>["me"]): Standing => (!me ? "guest" : me.premium ? "premium" : "free");
export const useStanding = () => useCommunity((s) => standingOf(s.me));

/** What Premium costs. Null while buying isn't open: the server opens it by having its Stripe keys (supabase/README.md, Payments), so nothing here changes that day. */
export const usePlan = create<{ plan: Plan | null }>(() => ({ plan: null }));
let asked = -Infinity, asking: Promise<void> = Promise.resolve();
/** Reads it, once. While it isn't open, again after a minute at the earliest. */
export function loadPlan(): Promise<void> {
  if (connected() && !usePlan.getState().plan && performance.now() - asked > 60_000) { asked = performance.now(); asking = planNow().then((plan) => usePlan.setState({ plan })); }
  return asking;
}
/** "$2.99": in the currency Premium is sold in, which single things are too, unless you say another. */
export const cash = (cents: number, currency = usePlan.getState().plan?.currency ?? "usd") => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
/** "$6.99 a month" */
export const perMonth = (p: Plan) => `${cash(p.cents, p.currency)} a ${p.every}`;
/** The most a month of Premium holds. The server counts and stops there (supabase/functions). */
export const MONTH = { messages: 200, inOneDay: 30, wallpapers: 30 };
/** In the first days of a subscription the messages build up: these to start with, then more each day (first_days in supabase/migrations). */
export const FIRST = { messages: 10, more: 5, days: 14 };
/** What Payment required says while buying isn't open: the same words as on Qloudy Verse (verse/verse.js, payNote). */
export const PAY_SOON = (name: string, what = "wallpapers") => `Payments are coming soon. We're still setting up payments for Premium ${what}, so ${name} can't be bought yet.`;
// The Premium chat builds through the server (agent.ts, agent-build.ts, supabase/functions/qloudy): themes, drawn wallpapers, cursors,
// shortcut icons, widgets and automations. shortcut: pictures are drawn, not photographed; photos take an image service with its own key.
export const MAKING_READY = true;

const NOUN = String.raw`(?:images?|pictures?|photos?|wallpapers?|backgrounds?|icons?|art|artwork|illustrations?|logos?|themes?|cursors?)\b`;
const WORDS = String.raw`(?:\s+\w+){0,5}?\s+`; // "draw me a set of pastel icons"
const SURE = new RegExp(String.raw`\b(?:generat(?:e|es|ed|ing)|draw|create|invent)\b${WORDS}${NOUN}|\bai[ -](?:made\s+|generated\s+)?${NOUN}`);
const MAYBE = new RegExp(String.raw`\b(?:make|design|paint|render)\b${WORDS}${NOUN}`);
/**
 * Whether a message asks to make something new, which only premium does. "sure": "generate a forest wallpaper", "draw me an icon".
 * "maybe": "make a wallpaper" asks for one, but "paint my wallpaper blue" and "make the icons bigger" are edits, so the helper
 * tries first and offers premium only when it found nothing to change.
 */
export function wantsMaking(text: string): "sure" | "maybe" | null {
  const t = text.toLowerCase();
  return SURE.test(t) ? "sure" : MAYBE.test(t) ? "maybe" : null;
}

/** What Qloudy says when someone asks for a premium thing, for where they stand. Without a plan it never suggests you can pay today. */
export function premiumAnswer(s: Standing = standingOf(useCommunity.getState().me)): string {
  const what = "Making new pictures, icons and themes with AI", plan = usePlan.getState().plan;
  if (s === "premium") return "You have Qloudy Premium. Choose Premium above the chat and describe the desktop you want, and I'll build it.";
  if (!plan) return `${what} will be Qloudy Premium, and it isn't open yet.${s === "free" ? " You're already signed in, so you're ready for it." : connected() ? " A free account now gets you ready for it." : ""} Everything else here works without an account.`;
  return `${what} is Qloudy Premium, ${perMonth(plan)}. ${s === "guest" ? "It takes a free account, then a subscription." : "You're signed in, so a subscription is the last step."} Everything else here is free.`;
}
