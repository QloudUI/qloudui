// On this computer only: what stands in for /verse/app/early.js in scripts/opening-preview.mjs. Nobody signs in and nothing leaves this computer; every code of six digits works.
let on = false, number = 0; // your number stays yours, also when you change your presents
export const inside = async () => on;
export const by = async () => { await new Promise((ok) => setTimeout(ok, 600)); on = true; return true; }; // the real one leaves for Google's or Discord's page here
export const code = async (mail) => /@/.test(mail);
export const enter = async () => (on = true);
export const join = async (cursor, theme, opens_at) => ({ number: (number ||= (await (await fetch('/opening/number', { method: 'POST' })).json()).number), cursor, theme, opens_at, given_at: null });
