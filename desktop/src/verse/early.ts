import { checkCode, connected, joinEarly, myEarlyBird, sendCode, signInWith, startCommunity, useCommunity } from "../community";

/** Signing up on the New Year countdown (opening/early.js): the same account as in the app, without the app. scripts/opening-demo.js stands in for it on this computer. */
const ready = () => new Promise<void>((ok) => { if (useCommunity.getState().ready) return ok(); const stop = useCommunity.subscribe((s) => { if (s.ready) { stop(); ok(); } }); });
/** Whether someone is signed in, also right after Google or Discord sent them back. */
export async function inside(): Promise<boolean> { if (!connected()) return false; startCommunity(); await ready(); return !!useCommunity.getState().me; }
/** Leaves for their page and comes back to /verse/: the countdown stands there too, and Supabase lets nobody come back to an address that isn't on its list (supabase/README.md). */
export const by = (who: "google" | "discord") => signInWith(who, "/verse/");
export const code = async (mail: string, near: HTMLElement) => { startCommunity(); return (await sendCode(mail, near)).ok; };
export const enter = async (mail: string, digits: string) => { if ((await checkCode(mail, digits)) !== "Signed in.") return false; await new Promise((ok) => setTimeout(ok)); return inside(); };
export const join = joinEarly, mine = myEarlyBird;
