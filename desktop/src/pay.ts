import { invoke, isTauri } from "@tauri-apps/api/core";
import { payPage, readMe, useCommunity } from "./community";
import { GET_PREMIUM, signedIn } from "./owned";
import { loadPlan, PAY_SOON, usePlan } from "./premium";

/*
 * The way to Stripe's page and back, for the app (subscribe.tsx) and Qloudy Verse (verse/account.ts). Paying happens there and never here:
 * no card number comes near QloudUI. Premium is on when the server says so (Stripe tells it), not because someone came back.
 */

/** Opens the page. Returns what to say. */
async function go(job: "start" | "manage", back?: string): Promise<string> {
  const r = await payPage(job, back);
  if ("say" in r) return r.say;
  if (!isTauri()) { location.assign(r.url); return "Opening Stripe's page."; }
  try { await invoke("open_link", { url: r.url }); } catch { return "Your browser couldn't be opened. Nothing was charged."; } // the app's window never leaves the app
  if (job === "manage") return "Stripe's page is open in your browser.";
  void premiumOn(15);
  return "Stripe's page is open in your browser. Pay there, then come back here. Premium switches on by itself.";
}
export const managePremium = () => go("manage");
/** Subscribe, from anywhere: asks to sign in first when needed. `back`: the page of Qloudy Verse to come back to; the app comes back to the profile. */
export async function getPremium(name: string, what?: string, back?: string): Promise<string> {
  await loadPlan();
  if (!usePlan.getState().plan) return PAY_SOON(name, what);
  if (!(await signedIn(GET_PREMIUM))) return "Premium takes a free account first. Nothing was charged.";
  return useCommunity.getState().me?.premium ? "You have Qloudy Premium already." : go("start", back);
}

let until = 0;
/** After Stripe's page: asks every few seconds whether Premium is on, for so many minutes. False when it isn't by then. */
export async function premiumOn(minutes: number): Promise<boolean> {
  const mine = (until = performance.now() + minutes * 60_000), on = () => !!useCommunity.getState().me?.premium;
  while (!on() && mine === until && performance.now() < until) {
    await new Promise((ok) => setTimeout(ok, 4000));
    await readMe().catch(() => {});
  }
  return on();
}
