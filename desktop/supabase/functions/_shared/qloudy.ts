import { CORS } from "./account.ts";
import { MEMORY, SYSTEM, TOOLS } from "./qloudy-prompt.ts";

/*
 * Qloudy Premium's chat: the app sends a message, this asks Claude with our key and sends back its tool calls, which the app checks
 * and runs. The key is the ANTHROPIC_API_KEY secret and never leaves the server; taking the secret away switches the chat off.
 * The model, the instructions and the size of everything are set here, so a changed app can't use it as a free Claude.
 * Nothing typed is stored or logged: an error is logged by its status alone, because its text can repeat the message.
 */
export type Answer = { stop_reason: string | null; content: { type: string; [k: string]: unknown }[] };
export type Desk = {
  auth: { getUser(jwt: string): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  rpc(name: "ask_qloudy", args: { who: string }): PromiseLike<{ data: unknown; error: unknown }>;
};
type Turn = { role: "user" | "assistant"; content: string };
type Ask = { text: string; history: Turn[]; picture?: { media_type: string; data: string }; builds?: boolean };

const MAX_PICTURE = 3_000_000; // base64 of the JPEG the app shrinks to 1568 px, with room to spare
const MAX_TEXT = 120_000; // LONGEST in the app's src/chat-input.tsx, with room for the theme that goes with it
const MAX_BODY = MAX_PICTURE + 900_000; // a text in Bangla takes three bytes a letter, and so do the 12 earlier messages
const words = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;

/** The message when it's exactly what the app sends, else null. */
function read(raw: string): Ask | null {
  let b: Ask;
  try { b = JSON.parse(raw); } catch { return null; }
  if (!words(b?.text, MAX_TEXT) || !Array.isArray(b.history) || b.history.length > 12 || b.history.length % 2) return null;
  if (!b.history.every((t, i) => t?.role === (i % 2 ? "assistant" : "user") && words(t.content, MEMORY))) return null;
  const p = b.picture;
  if (p && !(/^image\/(jpeg|png|webp)$/.test(p.media_type) && words(p.data, MAX_PICTURE) && /^[A-Za-z0-9+/]+={0,2}$/.test(p.data))) return null;
  return b;
}

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });
const REFUSED: Record<string, [string, number]> = {
  none: ["Qloudy Premium isn't active on this account.", 402],
  minute: ["That's 8 messages in a minute, the most Premium takes. Wait a moment.", 429],
  month: ["You've used your 200 Premium messages for the last 31 days. They come back one by one as the days pass.", 429],
};

/** `error` is always a sentence the app can show as it is. */
export async function qloudy(req: Request, admin: Desk, env: (k: string) => string | undefined, claude: (key: string, params: object) => Promise<Answer>): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply({ error: "Sign in first." }, 401);
  const { data, error } = await admin.auth.getUser(jwt);
  if (error || !data?.user) return reply({ error: "Sign in again." }, 401);

  const big = () => reply({ error: "That picture is too big to send. Try a smaller one." }, 413);
  if (Number(req.headers.get("content-length")) > MAX_BODY) return big();
  const raw = await req.text();
  if (raw.length > MAX_BODY) return big();
  const ask = read(raw);
  if (!ask) return reply({ error: "That message couldn't be read. Update QloudUI and try again." }, 400);
  const key = env("ANTHROPIC_API_KEY");
  if (!key) return reply({ error: "Qloudy Premium's AI isn't switched on yet." }, 503);

  const may = await admin.rpc("ask_qloudy", { who: data.user.id }); // counted before the call, so a failed answer counts too
  if (may.error) return reply({ error: "Qloudy Premium couldn't check your account. Try again in a moment." }, 500);
  if (may.data !== "ok") { const [error, status] = REFUSED[String(may.data)] ?? REFUSED.none; return reply({ error }, status); }

  const text = { type: "text", text: ask.text }, pic = ask.picture;
  try {
    const a = await claude(key, {
      model: "claude-sonnet-5-5", max_tokens: 16_000, output_config: { effort: "low" }, system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }], tools: ask.builds === true ? TOOLS : TOOLS.filter((t) => "strict" in t), // an app from before the builder can only run the first ones
      tool_choice: { type: "auto" },
      messages: [...ask.history.map(({ role, content }) => ({ role, content })), { role: "user", content: pic ? [{ type: "image", source: { type: "base64", media_type: pic.media_type, data: pic.data } }, text] : [text] }],
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
    });
    return reply({ stop_reason: a.stop_reason, content: a.content.filter((b) => b.type === "tool_use" || b.type === "text") });
  } catch (e) {
    console.error("claude", (e as { status?: number })?.status ?? "no answer");
    return reply({ error: "Claude couldn't answer just now. Try again in a moment." }, 502);
  }
}
