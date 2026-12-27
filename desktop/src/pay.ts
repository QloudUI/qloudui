import { invoke, isTauri } from "@tauri-apps/api/core";
import { payPage, readMe, useCommunity } from "./community";
import { GET_PREMIUM, loadOwned, offerOf, signedIn, useOwned } from "./owned";
import { loadPlan, PAY_SOON, usePlan } from "./premium";

/*
 * The way to Stripe's page and back, for the app (subscribe.tsx) and Qloudy Verse (verse/account.ts). Paying happens there and never here:
 * no card number comes near QloudUI. Premium is on when the server says so (Stripe tells it), not because someone came back.
 */

/** Opens the page. Returns what to say. */
async function go(job: "start" | "buy" | "manage", back?: string, item?: string): Promise<string> {
  const r = await payPage(job, back, item);
  if ("say" in r) return r.say;
  if (!isTauri()) { location.assign(r.url); return "Opening Stripe's page."; }
  try { await invoke("open_link", { url: r.url }); } catch { return "Your browser couldn't be opened. Nothing was charged."; } // the app's window never leaves the app
  if (job === "manage") return "Stripe's page is open in your browser.";
  void (item ? boughtOn(item, 15) : premiumOn(15));
  return `Stripe's page is open in your browser. Pay there, then come back here. ${item ? "It opens" : "Premium switches on"} by itself.`;
}
export const managePremium = () => go("manage");
/** Subscribe, from anywhere: asks to sign in first when needed. `back`: the page of Qloudy Verse to come back to; the app comes back to the profile. */
export async function getPremium(name: string, what?: string, back?: string): Promise<string> {
  await loadPlan();
  if (!usePlan.getState().plan) return PAY_SOON(name, what);
  if (!(await signedIn(GET_PREMIUM))) return "Premium takes a free account first. Nothing was charged.";
  return useCommunity.getState().me?.premium ? "You have Qloudy Premium already." : go("start", back);
}

const BUYING = "qloudy-buying";
/** What someone went to Stripe's page for, for when they're back (subscribe.tsx, BoughtNote). Null in another browser, such as after paying from the installed app. */
export const buying = (): { key: string; name: string } | null => { try { return JSON.parse(sessionStorage.getItem(BUYING) ?? "null"); } catch { return null; } };
/** One Premium thing on its own, theirs for good, without a subscription. */
export async function buyOne(name: string, key: string, back?: string): Promise<string> {
  await loadPlan();
  if (!usePlan.getState().plan) return PAY_SOON(name);
  if (!(await signedIn(`buy ${name}`))) return "Buying takes a free account first. Nothing was charged.";
  await loadOwned(); // a present, or bought on another computer
  const { is } = offerOf(useOwned.getState(), key, !!useCommunity.getState().me?.premium, true);
  if (is !== "paid") return `${name} is ${is === "member" ? "free with your Premium" : "yours already"}. Nothing was charged.`;
  try { sessionStorage.setItem(BUYING, JSON.stringify({ key, name })); } catch { /* blocked: the thank you names nothing */ }
  return go("buy", back, key);
}

let until = 0;
/** After Stripe's page: asks every few seconds whether it's there, for so many minutes. False when it isn't by then. */
async function wait(minutes: number, on: () => boolean, read: () => Promise<unknown>): Promise<boolean> {
  const mine = (until = performance.now() + minutes * 60_000);
  while (!on() && mine === until && performance.now() < until) {
    await new Promise((ok) => setTimeout(ok, 4000));
    await read().catch(() => {});
  }
  return on();
}
export const premiumOn = (minutes: number) => wait(minutes, () => !!useCommunity.getState().me?.premium, readMe);
export const boughtOn = (key: string, minutes: number) => wait(minutes, () => offerOf(useOwned.getState(), key, false, true).is === "owned", loadOwned);
