import { create } from "zustand";

// Who is signed in, on its own so the sidebar can show it without loading the server code (community.ts) at startup.
/**
 * joined: when the account was made. avatar: the photo's address. discord: the linked Discord account, from the sign-in's own list of identities.
 * username: unique, one person each; null until the server has them (supabase/README.md).
 * until: when Premium ends if nothing renews it; null without Premium.
 * admin: the server's word that this account may open the admin page. Changed here it opens an empty one: the server checks again.
 * open and listed: who can see you (levelOf). The show… ones: which parts others see. All but open and showBadges are undefined on a
 * server without them.
 */
export type Me = { id: string; email: string; name: string | null; premium: boolean; until?: string | null; joined: string; discord: Discord | null; avatar?: string | null; username?: string | null; open?: boolean; showBadges?: boolean; listed?: boolean; showThemes?: boolean; showFollowers?: boolean; showFollowing?: boolean; showDiscord?: boolean; admin?: boolean };
/** public: everyone sees the profile. private: only its card. hidden: only its card, and only with the link, as no list names it. */
export type Level = "public" | "private" | "hidden";
export const levelOf = (me: Me): Level => (me.open !== false ? "public" : me.listed === false ? "hidden" : "private");
/** Whether the themes you publish are for your eyes only. */
export const unseen = (me: Me) => me.open === false || me.showThemes === false;
export type Discord = { name: string; handle: string; since: string };
/** note: said once the account section is gone, after deleting the account */
export const useCommunity = create<{ me: Me | null; ready: boolean; note: string }>(() => ({ me: null, ready: false, note: "" }));
/** The question to sign in before a download (signin-gate.tsx). what: what they wanted to do. done: who waits for the answer. */
/** What asks to sign in before paying: the question then says what costs money and what doesn't. */
export const GET_PREMIUM = "get Qloudy Premium";
export const useGate = create<{ what: string; done: ((ok: boolean) => void) | null }>(() => ({ what: "", done: null }));
