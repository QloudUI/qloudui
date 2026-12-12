import { create } from "zustand";

// Who is signed in, on its own so the sidebar can show it without loading the server code (community.ts) at startup.
export type Me = { id: string; email: string; name: string | null; premium: boolean };
/** note: said once the account section is gone, after deleting the account */
export const useCommunity = create<{ me: Me | null; ready: boolean; note: string }>(() => ({ me: null, ready: false, note: "" }));
