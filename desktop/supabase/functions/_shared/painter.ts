import { kind, type Picture } from "./links.ts";
import { GOOGLE_API, providerOf, PROVIDERS } from "./providers.ts";

/*
 * A real picture for the wallpaper: the model that answers writes what should be in it (paint_wallpaper in qloudy-prompt.ts) and this has
 * it painted by the image model of the same company, with the same key. Claude makes no pictures, so on Claude a GEMINI_API_KEY or
 * OPENAI_API_KEY beside its own paints them, and without one Claude draws the wallpaper. Only the words of the picture go out, and a small
 * copy of the one being changed; never who asked. An error is logged by its status alone.
 */
const REST = 10 * 60_000, SLOW = 70_000;
export const MAX_SMALL = 150_000; // the copy of the picture to change, base64
let rested = 0; // after a refusal the next messages don't wait for another one
export const wake = () => { rested = 0; };

type Env = (k: string) => string | undefined;
type Get = (url: string, init: RequestInit) => Promise<Response>;
type Painted = { data: unknown; usd: number };
/** One picture from each company, and what it cost (price lists of 20 Dec 2026). */
const MAKERS = {
  // Nano Banana 3, 2K (Google's price list, 27 Dec 2026): $0.0504 a picture, and its words and thinking
  gemini: async (post: (url: string, body: object) => Promise<any>, prompt: string, small?: string): Promise<Painted> => {
    const r = await post("https://generativelanguage.googleapis.com/v1beta/interactions", {
      model: "gemini-nano-banana-3", store: false, response_format: { type: "image", mime_type: "image/jpeg", aspect_ratio: "16:9", image_size: "2K" },
      input: [{ type: "text", text: prompt }, ...(small ? [{ type: "image", mime_type: "image/jpeg", data: small }] : [])],
    });
    const u = r.usage ?? {};
    return { data: (r.steps ?? []).flatMap((s: { type: string; content?: object[] }) => (s.type === "model_output" ? s.content ?? [] : [])).findLast((c: { type: string }) => c.type === "image")?.data, usd: 0.0504 + ((u.total_input_tokens ?? 0) * 1.5 + (u.total_thought_tokens ?? 0) * 7.5) / 1e6 };
  },
  // GPT-Image-2.6 Flare, billed by the token. Without a count it is booked at a dime, above what one this size should cost
  openai: async (post: (url: string, body: object) => Promise<any>, prompt: string, small?: string): Promise<Painted> => {
    const r = await post(`https://api.openai.com/v1/images/${small ? "edits" : "generations"}`, {
      model: "gpt-image-2.6-flare", prompt, size: "1920x1088", quality: "medium", output_format: "jpeg", // in steps of 16; the theme's "cover" takes the 8 extra lines off
      ...(small && { images: [{ image_url: `data:image/jpeg;base64,${small}` }], store: false }),
    });
    const u = r.usage;
    return { data: r.data?.[0]?.b64_json, usd: u ? ((u.input_tokens ?? 0) * 8 + (u.output_tokens ?? 0) * 30) / 1e6 : 0.1 };
  },
};
/** Whose image model paints: the company that answers when it has one, else another whose key is there. */
const makerOf = (env: Env) => ([providerOf(env), "gemini", "openai"] as const).find((p): p is keyof typeof MAKERS => !!p && p in MAKERS && !!env(PROVIDERS[p])?.trim());
export const canPaint = (env: Env) => !!makerOf(env) && Date.now() > rested;

/** The picture and its price, or null. Never throws. */
export async function paint(prompt: string, small: string | undefined, env: Env, get: Get, signal: AbortSignal): Promise<{ picture: Picture | null; usd: number }> {
  let usd = 0;
  try {
    const who = makerOf(env)!, key = env(PROVIDERS[who])!.trim();
    const r = await MAKERS[who](async (url, body) => {
      const r = await get(url, { method: "POST", headers: { "content-type": "application/json", ...(who === "gemini" ? { "x-goog-api-key": key, "api-revision": GOOGLE_API } : { authorization: `Bearer ${key}` }) }, body: JSON.stringify(body), signal: AbortSignal.any([signal, AbortSignal.timeout(SLOW)]) });
      if (r.ok) return r.json();
      if ([401, 403, 429].includes(r.status)) rested = Date.now() + REST; // a wrong key, or the account's limit is reached
      await r.body?.cancel();
      throw r.status;
    }, prompt, small);
    if (typeof r.data !== "string") return { picture: null, usd };
    usd = r.usd; // it came, so it is billed, whether it can be used or not
    const type = kind(Uint8Array.from(atob(r.data.slice(0, 64)), (c) => c.charCodeAt(0))); // only the start: the whole is megabytes, and the app checks it before keeping it
    return { picture: type && type !== "image/gif" ? { media_type: type, data: r.data } : null, usd };
  } catch (e) {
    console.error("picture", typeof e === "number" ? e : "no answer");
    return { picture: null, usd: typeof e !== "number" && /Timeout|Abort/.test((e as Error)?.name) ? 0.1 : usd }; // given up on, it may still be painted and billed
  }
}
