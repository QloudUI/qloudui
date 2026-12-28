import { CORS } from "./account.ts";
import { linksIn, MAX_LINKS, pictureAt, type Picture } from "./links.ts";
import { canPaint, MAX_SMALL, paint } from "./painter.ts";
import { add, costOf, limitsOf, type Spent, type Usage } from "./price.ts";
import { MEMORY, OLD_SYSTEM, PLAIN_SYSTEM, PLAIN_TOOLS, OLD_TOOLS, PHOTO_SYSTEM, PHOTO_TOOLS, SYSTEM, TOOLS } from "./qloudy-prompt.ts";
import { finish } from "./quality.ts";
import { lookUp } from "./lookup.ts";
import { keyOf, providerOf } from "./providers.ts";
import { briefOf, CHECK, faultOf, RESEARCH } from "./research.ts";

/*
 * Qloudy Premium's chat: the app sends a message, this asks Claude with our key and sends back its tool calls, which the app checks
 * and runs. The key is the ANTHROPIC_API_KEY secret and never leaves the server; taking the secret away switches the chat off.
 * The model, the instructions and the size of everything are set here, so a changed app can't use it as a free Claude.
 * Nothing typed is stored or logged: an error is logged by its status alone, because its text can repeat the message.
 * What each answer cost goes to the ledger (qloudy_spend, numbers only). The caps are in ask_qloudy(), with the dollar ones from QLOUDY_DAY_USD,
 * QLOUDY_MEMBER_DAY and QLOUDY_MEMBER_USD (price.ts limitsOf). A failed answer is given back; QLOUDY_FALLBACK=off drops the fallback beta.
 */
export type Answer = { stop_reason: string | null; content: { type: string; [k: string]: unknown }[]; model?: string; usage?: Usage; spent?: Spent };
export type Desk = {
  auth: { getUser(jwt: string): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  rpc(name: "ask_qloudy" | "paint_qloudy" | "log_qloudy", args: { who: string; back?: boolean; reservation?: number; free?: boolean; day_usd?: number; member_day?: number; member_usd?: number; model?: string; tokens_in?: number; tokens_out?: number; usd?: number }): PromiseLike<{ data: unknown; error: unknown }>;
};
type Turn = { role: "user" | "assistant"; content: string };
type Ask = { text: string; history: Turn[]; picture?: { media_type: string; data: string }; builds?: boolean; paints?: boolean; stream?: boolean; quick?: boolean; photos?: boolean; painted?: string; again?: boolean; forms?: boolean };
/** Called as Claude writes: a block begins, a block is whole. */
export type Watch = (when: "start" | "end", block: { type: string; name?: string; input?: unknown }) => void;
type Claude = (key: string, params: object, signal: AbortSignal, watch?: Watch) => Promise<Answer>;

const TIME = 125_000; // for everything: links, Claude, a second try. The function may take 150 seconds and the app waits 130
const WEB = [{ type: "web_search_20250305", name: "web_search", max_uses: 2 }, { type: "web_fetch_20250910", name: "web_fetch", max_uses: 2, max_content_tokens: 6000 }]; // a search is 1 cent; Anthropic runs both
const MAX_PICTURE = 3_000_000; // base64 of the JPEG the app shrinks to 1568 px, with room to spare
const MAX_TEXT = 120_000; // LONGEST in the app's src/chat-input.tsx, with room for the theme that goes with it
const MAX_BODY = MAX_PICTURE + MAX_SMALL + 900_000; // a text in Bangla takes three bytes a letter, and so do the 12 earlier messages
const words = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;

/** The message when it's exactly what the app sends, else null. */
function read(raw: string): Ask | null {
  let b: Ask;
  try { b = JSON.parse(raw); } catch { return null; }
  if (!words(b?.text, MAX_TEXT) || !Array.isArray(b.history) || b.history.length > 12 || b.history.length % 2) return null;
  if (!b.history.every((t, i) => t?.role === (i % 2 ? "assistant" : "user") && words(t.content, MEMORY))) return null;
  const p = b.picture, base = (v: unknown, max: number) => words(v, max) && /^[A-Za-z0-9+/]+={0,2}$/.test(v);
  if (p && !(/^image\/(jpeg|png|webp)$/.test(p.media_type) && base(p.data, MAX_PICTURE))) return null;
  if (b.painted !== undefined && !base(b.painted, MAX_SMALL)) return null;
  return b;
}

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });
const REFUSED: Record<string, [string, number]> = {
  none: ["Qloudy Premium isn't active on this account.", 402],
  minute: ["That's 8 messages in a minute, the most Premium takes. Wait a moment.", 429],
  month: ["You've used your 200 Premium messages for the last 31 days. They come back one by one as the days pass.", 429],
  day: ["That's the most Premium messages for one day. They come back one by one over the next 24 hours.", 429],
  new: ["That's all for now. In your first two weeks, 5 more messages come every day. Long ones and pictures use them up sooner.", 429],
  budget: ["You've used this month's share of Premium. It comes back as the days pass.", 429],
  rest: ["Premium is resting for today. It's back tomorrow.", 503],
};
/** What to tell the app when Claude failed, from the status alone. */
const TROUBLE = (status?: number) => status === 429 ? "Qloudy has too many requests right now. Try again in a minute." : status === 529 ? "Qloudy is busy right now. Try again in a moment." : status === 400 ? "Qloudy didn't accept that message. Try saying it another way." : status === undefined ? "I couldn't reach Qloudy. Check the connection and try again." : "Qloudy couldn't answer just now. Try again in a moment.";

/** `error` is always a sentence the app can show as it is. */
/** A message without the parts the app adds: an address in a drawing isn't a link somebody sent. */
const typed = (text: string) => (text.startsWith("<look>") ? "" : text.replace(/<(drawing|painted)>[\s\S]*?<\/\1>/, ""));
export async function qloudy(req: Request, admin: Desk, env: (k: string) => string | undefined, claude: Claude, get: (url: string, init: RequestInit) => Promise<Response> = fetch): Promise<Response> {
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
  const key = keyOf(env); // the key of the company QLOUDY_PROVIDER names (providers.ts)
  if (!key) return reply({ error: "Qloudy Premium's AI isn't switched on yet." }, 503);

  // checking its own work, and the second try a build comes with, aren't messages the person sent: they cost dollars, so the dollar caps hold for an app that says this of everything, but they use up no message
  const free = ask.again === true || ask.text.startsWith("<look>");
  const caps = limitsOf(env), fallback = env("QLOUDY_FALLBACK") !== "off";
  const may = await admin.rpc("ask_qloudy", { who: data.user.id, day_usd: caps.day, member_day: caps.memberDay, member_usd: caps.memberMonth, ...(free && { free }) }); // counted before the call; given back below when Claude fails
  if (may.error) return reply({ error: "Qloudy Premium couldn't check your account. Try again in a moment." }, 500);
  const said = String(may.data), reservation = /^ok:\d+$/.test(said) ? Number(said.slice(3)) : undefined; // "ok:7": the ledger row held for this message, settled by its id below
  if (!/^ok(:\d+)?$/.test(said)) { const [error, status] = REFUSED[said] ?? REFUSED.none; return reply({ error }, status); }

  const born = Date.now(), gone = new AbortController(), signal = AbortSignal.any([AbortSignal.timeout(TIME), gone.signal]), pic = ask.picture, image = (p: Picture) => ({ type: "image", source: { type: "base64", media_type: p.media_type, data: p.data } });
  const ledger: { spent?: Spent; model: string }[] = []; // every Claude call that answered, whatever happens next: what each used is what is booked
  const HELD = 0.5; // ask_qloudy's default reservation, the worst case of one message
  let booked = false, short = false; // short: a stream broke off, so its count of output tokens can be short
  const anthropic = providerOf(env) === "anthropic"; // the fallback beta and searching while it builds are Claude's alone, so nobody else's refusal is tried again without them
  let beta = fallback && anthropic; // the server-side fallback beta; a 400 that names it drops it for the rest of this message
  const turns = [...ask.history, { role: "user" as const, content: ask.text }], now = turns.length - 1;
  const links = turns.flatMap((t, at) => (t.role === "user" ? linksIn(typed(t.content)).map((url) => ({ at, url })) : [])).reverse().filter((l, i, all) => all.findIndex((x) => x.url === l.url) === i).slice(0, MAX_LINKS).reverse(); // the latest ones, each in the message it came with, so "now darker" still has the pin from before
  const own = typed(ask.text).replace(/<(theme|attached)>[\s\S]*?<\/\1>/g, "").trim().replace(ask.again === true ? /^Try again, [a-z ]{3,20}: / : /^$/, ""), whole_ask = ask.paints === true && ask.quick !== true && !!own; // own: what the person typed, without what the app adds
  const looked = whole_ask ? lookUp(own, get, AbortSignal.timeout(4000)) : Promise.resolve(null); // what the thing they named really is, found by us whatever model answers (lookup.ts)
  const seen = await Promise.all(links.map(async (l) => ({ ...l, picture: await pictureAt(l.url, get, AbortSignal.timeout(8000)) })));
  const ref = await looked;
  const paintsIt = /^<look>(Your sketch|The wallpaper you just drew)/.test(ask.text); // the finished wallpaper is what people see all day, so it gets more room and more care. 16,000 tokens at the 150 a second Sonnet wrote in our tests still fit TIME
  let photos = ask.photos === true && !ask.text.startsWith("<look>") && canPaint(env); // whether the wallpaper is ordered as a picture or drawn by Claude
  /** One answer from Claude. look: with the links' pictures. web: with the tools to look things up. */
  const answer = async (look: boolean, web: boolean, watch?: Watch, quick = false): Promise<Answer> => {
    const paints = ask.paints === true, tools = photos ? PHOTO_TOOLS : paints ? (ask.forms === true ? TOOLS : PLAIN_TOOLS) : ask.builds === true ? OLD_TOOLS : OLD_TOOLS.filter((t) => "strict" in t); // an app from before the builder can only run the first ones
    const messages: object[] = turns.map(({ role, content }, at) => {
      const shown = seen.filter((l) => l.at === at).flatMap((l) => (look && l.picture ? [{ type: "text", text: `<link>${l.url}</link> The picture it shows:` }, image(l.picture)] : at === now ? [{ type: "text", text: `<link>${l.url}</link> Its picture couldn't be opened.` }] : []));
      const found = at === now && ref ? [{ type: "text", text: `<reference>${ref.title}: ${ref.about}${ref.url ? ` (${ref.url})` : ""}</reference>${look && ref.picture ? " Its picture:" : ""}` }, ...(look && ref.picture ? [image(ref.picture)] : [])] : [];
      if (at === now && brief) found.push({ type: "text", text: `<research>${brief}</research>` });
      return { role, content: at === now ? [...found, ...(pic ? [image(pic)] : []), ...(photos && ask.painted ? [{ type: "text", text: "The picture in <painted>, as it is now:" }, image({ media_type: "image/jpeg", data: ask.painted })] : []), ...shown, { type: "text", text: content }] : shown.length ? [...shown, { type: "text", text: content }] : content };
    });
    const content: Answer["content"] = [];
    for (let go = 0; ; go++) {
      const model = quick ? "claude-haiku-5-5" : "claude-sonnet-5-6";
      const a = await claude(key, {
        model, max_tokens: quick ? 2000 : paintsIt ? 16_000 : 12_000, output_config: { effort: paintsIt ? "medium" : "low" },
        system: [{ type: "text", text: photos ? PHOTO_SYSTEM : !paints ? OLD_SYSTEM : ask.forms === true ? SYSTEM : PLAIN_SYSTEM, cache_control: { type: "ephemeral", ttl: "1h" } }], tools: web ? [...tools, ...WEB] : tools, // the instructions are the same for everyone, so one person's message keeps them cheap for the next, for an hour
        tool_choice: { type: "auto" }, messages: [...messages],
        ...(!quick && beta && { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
      }, signal, watch).catch((e: { partial?: Answer }) => { // what a stream had used when it broke off is still billed
        const u = e?.partial?.usage;
        if (u) short = true;
        if (u) ledger.push({ spent: costOf({ model: e.partial?.model ?? model, usage: { ...u, output_tokens: Math.max(u.output_tokens, 1) } }), model: e.partial?.model ?? model });
        throw e;
      });
      content.push(...a.content); ledger.push({ spent: costOf(a), model: a.model ?? model });
      if (a.stop_reason !== "pause_turn" || go === 1) return { stop_reason: a.stop_reason, content: content.filter((b) => b.type !== "tool_use" || tools.some((t) => t.name === b.name)) }; // a call to a tool it wasn't given, such as a drawing while drawing is off, is dropped, whatever model wrote it // paused: it was still looking things up, so it goes on from there
      messages.push({ role: "assistant", content: a.content });
    }
  };
  /** A picture Claude can't read, or web search switched off in the Claude Console, comes back as a 400: go on without that, then without either. */
  const orWithout = (look: boolean, web: boolean, watch?: Watch) => (e: { status?: number; message?: string }): Promise<Answer> => {
    if (e?.status === 400 && beta && /beta|fallback/i.test(e.message ?? "")) { beta = false; console.error("claude", 400, "trying without the fallback beta"); return answer(look, web, watch).catch(orWithout(look, web, watch)); }
    const has = look && (seen.some((l) => l.picture) || !!ref?.picture);
    if (e?.status !== 400 || !(has || web)) throw e; // nothing left to leave out
    const bad = has && /image/i.test(e.message ?? ""), next: [boolean, boolean] = bad ? [false, web] : web ? [look, false] : [false, false];
    console.error("claude", 400, bad ? "trying without the links' pictures" : "trying without the web");
    return answer(...next, watch).catch(orWithout(...next, watch));
  };
  /** A tiny change ("clock bigger") goes to the small model, for a twentieth of the price. When that one does nothing with it, the big one gets it. */
  const small = async (): Promise<Answer | null> => {
    if (ask.quick !== true || ask.paints !== true || pic || links.length) return null;
    const a = await answer(false, false, undefined, true).catch((e: { status?: number }) => { if (signal.aborted) throw e; console.error("claude", e?.status ?? "no answer", "trying the big model"); return null; });
    return a?.stop_reason !== "refusal" && a?.stop_reason !== "max_tokens" && a?.content.some((b) => b.type === "tool_use" && b.name !== "say") ? a : null;
  };
  /** A step of its own: the research before, by the small model, and the check after, by the big one. null when it fails: the answer goes on without it. */
  let brief: string | null = null;
  const aside = async (system: string, content: object[], tools: object[], ms: number, model = "claude-haiku-5-5"): Promise<Answer | null> => {
    const late = AbortSignal.timeout(ms), cost = (spent?: Spent, ran = model) => ledger.push({ spent, model: ran });
    try {
      const a = await claude(key, { model, max_tokens: 2500, output_config: { effort: "low" }, system: [{ type: "text", text: system }], ...(tools.length && { tools }), messages: [{ role: "user", content }] }, AbortSignal.any([signal, late]));
      cost(costOf(a), a.model);
      return a;
    } catch (e) {
      const part = (e as { partial?: Answer })?.partial;
      if (part?.usage) cost(costOf({ model, ...part }), part.model); else if (late.aborted || signal.aborted) cost({ read: 0, wrote: 0, searches: 0, usd: tools.length ? 0.06 : 0.03 }); // cut off with no count: booked at the most it can have used
      return null;
    }
  };
  const research = async (watch?: Watch) => {
    watch?.("start", { type: "server_tool_use", name: "web_search" });
    const a = await aside(RESEARCH, [{ type: "text", text: own.slice(0, 4000) }], [WEB[0]], 15_000);
    brief = a && briefOf(a);
  };
  /** The picture Claude ordered, one a message. A picture to change comes from the person's app, so it could be any picture: Claude sees it above and decides.  It is started the moment the order is written, so it is painted while Claude builds the rest. */
  let job: Promise<Picture | null> | undefined, fresh = true;
  const order = (b: { type: string; name?: unknown; input?: unknown }, done?: (p: Picture) => void) => {
    const i = b.input as { prompt?: unknown; change_current?: unknown } | undefined;
    const change = i?.change_current === true;
    if (job || !photos || b.name !== "paint_wallpaper" || !words(i?.prompt, 4000) || (change && !ask.painted)) return; // "make it night" without the picture would be any night
    fresh = !change;
    const prompt = finish(i.prompt, change);
    job = Promise.resolve(admin.rpc("paint_qloudy", { who: data.user!.id })).then(async (may) => {
      if (may.data !== true) return null;
      const one = async (words: string) => { const { picture, usd } = await paint(words, change ? ask.painted : undefined, env, get, signal); if (usd) ledger.push({ spent: { read: 0, wrote: 0, searches: 0, usd }, model: "picture" }); return picture; };
      let p = await one(prompt);
      if (p && !change && Date.now() - born < TIME / 2) { // checked against their words, and painted once more when it missed, while there is time; when the second doesn't come, the first stays
        const a = await aside(CHECK, [image(p), { type: "text", text: `<asked>${own.slice(0, 2000).replace(/[<>]/g, " ")}</asked>\n<order>${i.prompt}</order>` }], [], 20_000, "claude-sonnet-5-6"), fault = a && faultOf(a);
        if (fault) p = (await one(finish(`${i.prompt} ${fault}`))) ?? p;
      }
      if (!p && !gone.signal.aborted) await Promise.resolve(admin.rpc("paint_qloudy", { who: data.user!.id, back: true })).catch(() => {}); // nothing came, so it doesn't count
      return p;
    }).catch(() => null);
    if (done) job.then((p) => p && done(p));
  };
  /** Settles the message's reservation, by its id, with what was really used, and never below floor. Once. */
  const book = async (floor = 0) => {
    if (booked) return;
    booked = true;
    const used = add(ledger.map((l) => l.spent));
    await Promise.resolve(admin.rpc("log_qloudy", { who: data.user!.id, ...(reservation !== undefined && { reservation }), model: ledger.find((l) => l.model !== "picture" && !/haiku|lite|luna/.test(l.model))?.model ?? ledger.find((l) => l.model !== "picture")?.model ?? "claude-haiku-5-5", tokens_in: Math.round(used?.read ?? 0), tokens_out: Math.round(used?.wrote ?? 0), usd: Math.max(used?.usd ?? 0, floor) })).catch(() => {}); // numbers only; a ledger that can't be written never blocks the answer
  };
  // a failure settles in failed(), after the picture that was ordered has come or not
  const whole = async (watch?: Watch, shown?: (p: Picture) => void) => { const r = await inner(watch, shown); await book(); return r; };
  const inner = async (watch?: Watch, shown?: (p: Picture) => void) => {
    const look: Watch | undefined = watch && ((when, b) => { watch(when, b); if (when === "end") order(b, shown); });
    const little = await small();
    if (!little && whole_ask) { await research(watch); signal.throwIfAborted(); } // stopped while it was looking: the answer isn't begun
    let a = little ?? await answer(true, anthropic, look).catch(orWithout(true, anthropic, look));
    for (const b of a.content) if (b.type === "tool_use") order(b, shown);
    const picture = await job;
    if (job && !picture && fresh && Date.now() - born < TIME / 2) { // no picture came: Claude builds it again and draws the wallpaper, while there is time. A change to a picture stays as it is
      photos = false;
      const b = await answer(true, anthropic, watch).catch(() => null);
      if (b) a = { ...(b.stop_reason !== "refusal" && b.stop_reason !== "max_tokens" && b.content.some((c) => c.name === "say") ? b : a) }; // a whole second answer beats the first one built round a picture that never came; a refusal or half an answer doesn't
    }
    if (picture) { // it goes back inside the first order, or just before the answer when that is streamed; a second one in the same answer is dropped
      const first = a.content.find((b) => b.name === "paint_wallpaper");
      a = { ...a, content: a.content.filter((b) => b.name !== "paint_wallpaper" || b === first).map((b) => (b === first ? { ...b, input: { ...(b.input as object), ...(!shown && { picture }) } } : b)) };
    }
    const sees = (env("COST_VIEWERS") ?? "").split(",").some((id) => id.trim() === data.user!.id); // account ids; everyone else's app never gets the cost
    return { stop_reason: a.stop_reason, content: a.content.filter((b) => b.type === "tool_use" || b.type === "text"), ...(sees && { spent: add(ledger.map((l) => l.spent)) }) };
  };
  const failed = async (e: unknown) => {
    const status = (e as { status?: number })?.status;
    console.error("claude", status ?? "no answer");
    await job; // a picture that was ordered is paid for when it comes, so it is waited for before anything is settled
    if (!ledger.length && !job && !signal.aborted && (status === undefined || status === 429 || status >= 500)) { booked = true; await Promise.resolve(admin.rpc("ask_qloudy", { who: data.user!.id, back: true, ...(reservation !== undefined && { reservation }) })).catch(() => {}); } // nothing billed, Claude's fault or nobody's: no message used, and the reservation goes
    else await book(signal.aborted || short ? HELD : 0); // cut off or broken part-way, the count can be short (output tokens come last): it is charged at least the reservation, so stopping early never makes a message cheaper
    return { error: TROUBLE(status) };
  };
  if (ask.stream === true) { // what Claude is doing, as it does it, then the answer. Closing the app's end stops Claude, so nobody pays for an answer nobody waits for
    const text = new TextEncoder();
    return new Response(new ReadableStream({
      async start(out) {
        const tell = (o: object) => { try { out.enqueue(text.encode(`data: ${JSON.stringify(o)}\n\n`)); } catch { /* the app has gone */ } };
        tell({ doing: "read" });
        await whole((when, b) => { if (when === "start" && b.name) tell({ doing: b.name }); else if (b.type === "tool_use" && b.name === "design") tell({ design: b.input }); }, (picture) => tell({ picture })).then((answer) => tell({ answer }), async (e) => tell(await failed(e)));
        try { out.close(); } catch { /* closed already */ }
      },
      cancel() { gone.abort(); },
    }), { headers: { ...CORS, "content-type": "text/event-stream", "cache-control": "no-store" } });
  }
  return whole().then((a) => reply(a), async (e) => reply(await failed(e), 502));
}
