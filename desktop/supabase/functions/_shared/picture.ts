import { CORS, secretKey } from "./account.ts";
import { pictureCost, type PictureUsage } from "./price.ts";

/*
 * Qloudy Premium's pictures: Claude writes what the wallpaper should show (the make_picture tool), the app sends that here, and this asks
 * OpenAI for it with our key. The key is the OPENAI_API_KEY secret and never leaves the server; taking it away switches pictures off, and
 * Claude goes back to drawing. The model, the sizes and the quality are set here, so a changed app can't ask for dearer ones.
 * Nothing is stored or logged but the status of an error. OpenAI gets the description and a scrambled code for the account, no name or email.
 */
export const MODEL = "gpt-image-2.6-flare", MAX_PROMPT = 3000;
const SIZES = { usual: "2560x1440", big: "3840x2160" };
const TIME = 130_000; // the function may take 150 seconds
/** Goes with every description, whatever it says. */
const ALWAYS = "\n\nThis is a desktop wallpaper, shown full screen. Fill the whole frame, with no border. No words, letters, logos or watermarks, and no app windows, icons or user interface. No real person's likeness. Keep the top left and the lowest tenth calm and uncluttered, because a clock and a dock sit there.";

type Took = { id: number; left: number } | { no: string };
export type Vault = {
  auth: { getUser(jwt: string): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  rpc(name: "start_picture" | "finish_picture", args: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
};
const REFUSED: Record<string, [string, number]> = {
  none: ["Qloudy Premium isn't active on this account.", 402],
  busy: ["I'm still making your last picture. Try again in a minute.", 429],
  month: ["You've used your 25 pictures for the last 31 days. They come back one by one as the days pass. I can still draw one: ask for a drawn wallpaper.", 429],
  day: ["That's 40 pictures tried in a day, the most Premium takes. Try again tomorrow.", 429],
};
const NOT_NOW = "The picture didn't come out this time. Ask for it again in a moment.";
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });

/** The same code for the same account every time, which only our secret can make: OpenAI can stop one person without knowing who. */
async function codeFor(id: string, secret: string) {
  const b = (s: string) => new TextEncoder().encode(s), key = await crypto.subtle.importKey("raw", b(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", key, b(id)))].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** `error` is always a sentence the app can show as it is. */
export async function picture(req: Request, admin: Vault, env: (k: string) => string | undefined, get: (url: string, init: RequestInit) => Promise<Response> = fetch): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply({ error: "Sign in first." }, 401);
  const { data, error } = await admin.auth.getUser(jwt);
  if (error || !data?.user) return reply({ error: "Sign in again." }, 401);
  const unread = () => reply({ error: "That picture couldn't be read. Update QloudUI and try again." }, 400);
  if (Number(req.headers.get("content-length")) > 20_000) return unread();
  const b = await req.json().catch(() => null) as { prompt?: unknown; big?: unknown } | null, prompt = typeof b?.prompt === "string" ? b.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_PROMPT) return unread();
  const key = env("OPENAI_API_KEY");
  if (!key) return reply({ error: "Making pictures isn't switched on yet." }, 503);

  const may = await admin.rpc("start_picture", { who: data.user.id }), took = may.data as Took | null; // set aside before any money is spent
  if (may.error || !took) return reply({ error: "Qloudy Premium couldn't check your account. Try again in a moment." }, 500);
  if (!("id" in took)) { const [error, status] = REFUSED[took.no] ?? REFUSED.none; return reply({ error }, status); }
  const end = async (ended: "done" | "refused" | "failed") => { const r = await admin.rpc("finish_picture", { which: took.id, ended }); if (r.error) console.error("picture", "couldn't close", took.id); };

  try {
    const r = await get("https://api.openai.com/v1/images/generations", {
      method: "POST", signal: AbortSignal.timeout(TIME), headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, prompt: prompt + ALWAYS, n: 1, size: b?.big === true ? SIZES.big : SIZES.usual, quality: "high", output_format: "jpeg", output_compression: 92, moderation: "auto", safety_identifier: await codeFor(data.user.id, secretKey(env)) }), // a JPEG keeps OpenAI's "made with AI" label inside the file
    });
    const said = await r.json().catch(() => null) as { data?: { b64_json?: unknown }[]; usage?: PictureUsage; error?: { code?: string; moderation_details?: { moderation_stage?: string } } } | null;
    if (!r.ok) {
      const blocked = said?.error?.code === "moderation_blocked", made = blocked && said?.error?.moderation_details?.moderation_stage !== "input"; // turned down after it was drawn: OpenAI may charge for it
      console.error("openai", r.status, blocked ? "blocked" : "");
      await end(made || r.status >= 500 ? "failed" : "refused"); // any other 4xx drew nothing: a bad key or a spent budget is our trouble, so it uses up nobody's pictures
      return blocked ? reply({ error: "The safety check turned that picture down. Try describing it another way." }, 422) : reply({ error: NOT_NOW }, 502);
    }
    const jpeg = said?.data?.[0]?.b64_json;
    if (typeof jpeg !== "string" || !jpeg.startsWith("/9j/")) { console.error("openai", "no picture"); await end("failed"); return reply({ error: NOT_NOW }, 502); }
    await end("done");
    const sees = (env("COST_VIEWERS") ?? "").split(",").some((id) => id.trim() === data.user!.id);
    return reply({ jpeg, left: took.left, ...(sees && { spent: pictureCost(said?.usage) }) });
  } catch {
    console.error("openai", "no answer"); await end("failed");
    return reply({ error: NOT_NOW }, 502);
  }
}
