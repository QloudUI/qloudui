import { kind, type Picture } from "./links.ts";

/*
 * A real picture for the wallpaper, from FLUX.2 [klein] on Cloudflare Workers AI: Claude writes what should be in it (paint_wallpaper in
 * qloudy-prompt.ts) and this has it painted. It needs two secrets, CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN. Without them, or when
 * the day's free amount is used up, Qloudy draws the wallpaper itself as before. Only the words of the picture go out, and a small copy
 * of the one being changed; never who asked. An error is logged by its status alone.
 */
const MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const REST = 10 * 60_000, SLOW = 60_000;
/** One picture: 12 tiles of 512 x 512 at $0.000287 (Cloudflare's price list, December 2026). The first 10,000 neurons of a day, about 30 pictures, are free. */
export const PICTURE_USD = 0.0034;
export const MAX_SMALL = 150_000; // the copy of the picture to change, base64. Cloudflare takes it under 512 x 512
let rested = 0; // after a refusal the next messages don't wait for another one
export const wake = () => { rested = 0; };

type Env = (k: string) => string | undefined;
export const canPaint = (env: Env) => !!env("CLOUDFLARE_ACCOUNT_ID") && !!env("CLOUDFLARE_AI_TOKEN") && Date.now() > rested;

/** The picture, or null. Never throws. */
export async function paint(prompt: string, small: string | undefined, env: Env, get: (url: string, init: RequestInit) => Promise<Response>, signal: AbortSignal): Promise<Picture | null> {
  const form = new FormData();
  form.append("prompt", prompt);
  form.append("width", "1920"); form.append("height", "1088"); // in steps of 16; the theme's "cover" takes the 8 extra lines off
  try {
    if (small) form.append("input_image_0", new Blob([Uint8Array.from(atob(small), (c) => c.charCodeAt(0))], { type: "image/jpeg" }), "now.jpg");
    const r = await get(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env("CLOUDFLARE_ACCOUNT_ID")!.trim())}/ai/run/${MODEL}`, { method: "POST", headers: { authorization: `Bearer ${env("CLOUDFLARE_AI_TOKEN")!.trim()}` }, body: form, signal: AbortSignal.any([signal, AbortSignal.timeout(SLOW)]) });
    if (!r.ok) {
      console.error("picture", r.status);
      if ([401, 403, 429].includes(r.status)) rested = Date.now() + REST; // a wrong key, or the day's free amount is used up
      await r.body?.cancel();
      return null;
    }
    const data = (await r.json())?.result?.image;
    if (typeof data !== "string") return null;
    const type = kind(Uint8Array.from(atob(data.slice(0, 64)), (c) => c.charCodeAt(0))); // only the start: the whole is megabytes, and the app checks it before keeping it
    return type && type !== "image/gif" ? { media_type: type, data } : null;
  } catch { console.error("picture", "no answer"); return null; }
}
