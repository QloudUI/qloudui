import { CORS } from "./account.ts";
import { linksIn, MAX_LINKS, pictureAt, type Picture } from "./links.ts";
import { add, costOf, type Spent, type Usage } from "./price.ts";
import { MEMORY, SYSTEM, TOOLS } from "./qloudy-prompt.ts";

/*
 * Qloudy Premium's chat: the app sends a message, this asks Claude with our key and sends back its tool calls, which the app checks
 * and runs. The key is the ANTHROPIC_API_KEY secret and never leaves the server; taking the secret away switches the chat off.
 * The model, the instructions and the size of everything are set here, so a changed app can't use it as a free Claude.
 * Nothing typed is stored or logged: an error is logged by its status alone, because its text can repeat the message.
 */
export type Answer = { stop_reason: string | null; content: { type: string; [k: string]: unknown }[]; model?: string; usage?: Usage; spent?: Spent };
export type Desk = {
  auth: { getUser(jwt: string): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  rpc(name: "ask_qloudy", args: { who: string }): PromiseLike<{ data: unknown; error: unknown }>;
};
type Turn = { role: "user" | "assistant"; content: string };
type Ask = { text: string; history: Turn[]; picture?: { media_type: string; data: string }; builds?: boolean };

const TIME = 125_000; // for everything: links, Claude, a second try. The function may take 150 seconds and the app waits 130
const WEB = [{ type: "web_search_20250305", name: "web_search", max_uses: 2 }, { type: "web_fetch_20250910", name: "web_fetch", max_uses: 2, max_content_tokens: 6000 }]; // a search is 1 cent; Anthropic runs both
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
export async function qloudy(req: Request, admin: Desk, env: (k: string) => string | undefined, claude: (key: string, params: object, signal: AbortSignal) => Promise<Answer>, get: (url: string, init: RequestInit) => Promise<Response> = fetch): Promise<Response> {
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

  const signal = AbortSignal.timeout(TIME), pic = ask.picture, image = (p: Picture) => ({ type: "image", source: { type: "base64", media_type: p.media_type, data: p.data } });
  const turns = [...ask.history, { role: "user" as const, content: ask.text }], now = turns.length - 1;
  const links = turns.flatMap((t, at) => (t.role === "user" ? linksIn(t.content).map((url) => ({ at, url })) : [])).reverse().filter((l, i, all) => all.findIndex((x) => x.url === l.url) === i).slice(0, MAX_LINKS).reverse(); // the latest ones, each in the message it came with, so "now darker" still has the pin from before
  const seen = await Promise.all(links.map(async (l) => ({ ...l, picture: await pictureAt(l.url, get, AbortSignal.timeout(8000)) })));
  /** One answer from Claude. look: with the links' pictures. web: with the tools to look things up. */
  const answer = async (look: boolean, web: boolean): Promise<Answer> => {
    const tools = ask.builds === true ? TOOLS : TOOLS.filter((t) => "strict" in t); // an app from before the builder can only run the first ones
    const messages: object[] = turns.map(({ role, content }, at) => {
      const shown = seen.filter((l) => l.at === at).flatMap((l) => (look && l.picture ? [{ type: "text", text: `<link>${l.url}</link> The picture it shows:` }, image(l.picture)] : at === now ? [{ type: "text", text: `<link>${l.url}</link> Its picture couldn't be opened.` }] : []));
      return { role, content: at === now ? [...(pic ? [image(pic)] : []), ...shown, { type: "text", text: content }] : shown.length ? [...shown, { type: "text", text: content }] : content };
    });
    const content: Answer["content"] = [], spent: (Spent | undefined)[] = [];
    for (let go = 0; ; go++) {
      const a = await claude(key, {
        model: "claude-sonnet-5-5", max_tokens: 16_000, output_config: { effort: "low" }, system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }], tools: web ? [...tools, ...WEB] : tools,
        tool_choice: { type: "auto" }, messages: [...messages],
        betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      }, signal);
      content.push(...a.content); spent.push(costOf(a));
      if (a.stop_reason !== "pause_turn" || go === 2) return { stop_reason: a.stop_reason, content, spent: add(spent) }; // paused: it was still looking things up, so it goes on from there
      messages.push({ role: "assistant", content: a.content });
    }
  };
  try {
    /** A picture Claude can't read, or web search switched off in the Claude Console, comes back as a 400: go on without that, then without either. */
    const orWithout = (look: boolean, web: boolean) => (e: { status?: number; message?: string }): Promise<Answer> => {
      if (e?.status !== 400 || !(look || web)) throw e;
      const bad = look && seen.some((l) => l.picture) && /image/i.test(e.message ?? ""), next: [boolean, boolean] = bad ? [false, web] : web ? [look, false] : [false, false];
      console.error("claude", 400, bad ? "trying without the links' pictures" : "trying without the web");
      return answer(...next).catch(orWithout(...next));
    };
    const a: Answer = await answer(true, true).catch(orWithout(true, true));
    const sees = (env("COST_VIEWERS") ?? "").split(",").some((id) => id.trim() === data.user!.id); // account ids; everyone else's app never gets the cost
    return reply({ stop_reason: a.stop_reason, content: a.content.filter((b) => b.type === "tool_use" || b.type === "text"), ...(sees && { spent: a.spent }) });
  } catch (e) {
    console.error("claude", (e as { status?: number })?.status ?? "no answer");
    return reply({ error: "Claude couldn't answer just now. Try again in a moment." }, 502);
  }
}
