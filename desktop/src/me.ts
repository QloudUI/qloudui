import { create } from "zustand";

// Who is signed in, on its own so the sidebar can show it without loading the server code (community.ts) at startup.
/**
 * joined: when the account was made. avatar: the photo's address. discord: the linked Discord account, from the sign-in's own list of identities.
 * username: unique, one person each; null until the server has them (supabase/README.md).
 * open and listed: who can see you (levelOf). The show… ones: which parts others see. All but open and showBadges are undefined on a
 * server without them.
 */
export type Me = { id: string; email: string; name: string | null; premium: boolean; joined: string; discord: Discord | null; avatar?: string | null; username?: string | null; open?: boolean; showBadges?: boolean; listed?: boolean; showThemes?: boolean; showFollowers?: boolean; showFollowing?: boolean; showDiscord?: boolean };
/** public: everyone sees the profile. private: only its card. hidden: only its card, and only with the link, as no list names it. */
export type Level = "public" | "private" | "hidden";
export const levelOf = (me: Me): Level => (me.open !== false ? "public" : me.listed === false ? "hidden" : "private");
/** Whether the themes you publish are for your eyes only. */
export const unseen = (me: Me) => me.open === false || me.showThemes === false;
/** member: in the QloudUI Discord server, as Discord says when the profile loads (the discord-member function). Only members show as connected. */
export type Discord = { name: string; handle: string; since: string; member?: boolean };
/** note: said once the account section is gone, after deleting the account */
export const useCommunity = create<{ me: Me | null; ready: boolean; note: string }>(() => ({ me: null, ready: false, note: "" }));
