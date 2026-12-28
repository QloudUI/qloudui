// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import community from "./migrations/20261210000000_community.sql?raw";
import migration from "./migrations/20261214200000_qloudy.sql?raw";
import pictures from "./migrations/20261218000000_qloudy_pictures.sql?raw";
import discord from "./migrations/20261213000000_discord.sql?raw";
import details from "./migrations/20261213120000_profile_details.sql?raw";
import privacy from "./migrations/20261213180000_username_privacy.sql?raw";
import follows from "./migrations/20261213210000_follows.sql?raw";
import members from "./migrations/20261213230000_discord_members.sql?raw";
import sees from "./migrations/20261213235000_who_sees_what.sql?raw";
import reportsSql from "./migrations/20261216000000_reports.sql?raw";
import ledger from "./migrations/20261227000000_qloudy_ledger.sql?raw";
import subscriptions from "./migrations/20261229000000_subscriptions.sql?raw";
import firstDays from "./migrations/20270104000000_first_days.sql?raw";
import freeLooks from "./migrations/20270106000000_free_looks.sql?raw";
import { MEMORY, PLAIN_SYSTEM, PLAIN_TOOLS, SYSTEM, TOOLS } from "./functions/_shared/qloudy-prompt";
import { qloudy, type Answer, type Desk } from "./functions/_shared/qloudy";

const ME = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222", C = "33333333-3333-4333-8333-333333333333";
const SECRET = "a private wish nobody else should read";
const good = { text: SECRET, history: [{ role: "user", content: "arena" }, { role: "assistant", content: "Done." }] };
const ANSWER: Answer = { stop_reason: "tool_use", content: [{ type: "thinking", thinking: "", signature: "x" }, { type: "tool_use", id: "t", name: "move_dock", input: { side: "left" } }, { type: "text", text: "Done." }] };

/** Sends one message to the function with pretend versions of the database and Claude, and says what each was asked. */
async function send(body: unknown, o: { jwt?: string; may?: unknown; rpcError?: boolean; key?: string; viewers?: string; claude?: () => Promise<Answer>; env?: Record<string, string>; web?: (u: string) => Promise<Response>; headers?: Record<string, string> } = {}) {
  const spent: string[] = [], asked: { key: string; params: Record<string, unknown> }[] = [], rpcs: { name: string; args: Record<string, unknown> }[] = [];
  const admin: Desk = {
    auth: { getUser: async (jwt) => (jwt === "good" ? { data: { user: { id: ME } }, error: null } : { data: { user: null }, error: new Error("bad jwt") }) },
    rpc: async (name, a) => { rpcs.push({ name, args: a }); if (name === "ask_qloudy" && !a.back) spent.push(a.who); return { data: o.may ?? "ok", error: o.rpcError ? new Error("down") : null }; },
  };
  const jwt = o.jwt ?? "good";
  const req = new Request("https://x/functions/v1/qloudy", { method: "POST", headers: { ...(jwt && { authorization: `Bearer ${jwt}` }), ...o.headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  const res = await qloudy(req, admin, (k) => ({ ANTHROPIC_API_KEY: o.key ?? "sk-ant-made-up", COST_VIEWERS: o.viewers, ...o.env })[k], async (key, params) => { asked.push({ key, params: params as Record<string, unknown> }); return o.claude ? o.claude() : ANSWER; }, o.web ?? (async (u) => { throw new Error(`asked for ${u}`); }));
  return { status: res.status, said: await res.json(), spent, asked, rpcs };
}

describe("Qloudy Premium's chat on the server", () => {
  it("a look at its own work and the free second try cost dollars but no message, and only the finished picture gets the extra room", async () => {
    const run = async (text: string, extra: object = {}) => { const r = await send({ ...good, text, ...extra }, { may: "ok:7" }); return { free: r.rpcs[0].args.free, order: r.rpcs.map((c) => c.name).join(), max: r.asked.at(-1)!.params.max_tokens }; };
    expect(await run("<look>Your sketch, painted</look>")).toEqual({ free: true, order: "ask_qloudy,log_qloudy", max: 16_000 });
    expect(await run("<look>The wallpaper you just drew, painted.</look>")).toMatchObject({ free: true, max: 16_000 }); // an app from before the sketch: its one look has to bring the finished picture too
    expect(await run("<look>The finished picture, painted</look>")).toMatchObject({ free: true, max: 12_000 });
    expect(await run("Try again, too plain: a moon theme", { again: true })).toMatchObject({ free: true, max: 12_000 });
    for (const not of [{}, { again: "yes" }]) expect(await run("a moon theme", not)).toMatchObject({ free: undefined, order: "ask_qloudy,log_qloudy" });
  });
  it("a page opened before the app had the new brushes isn't told about them", async () => {
    const told = async (extra: object) => ((await send({ ...good, paints: true, ...extra })).asked.at(-1)!.params.system as { text: string }[])[0].text;
    expect(await told({ forms: true })).toBe(SYSTEM); expect(await told({})).toBe(PLAIN_SYSTEM);
    expect(PLAIN_SYSTEM).not.toMatch(/kind="form"|kind="(hair|eye|hand)"|^- (form|hair|eye|hand):|snow = |bushes:|town:|skin of what|paints over your drawing|data-finish|1500 to 4000/m); expect(JSON.stringify(PLAIN_TOOLS)).not.toContain("1500 to 4000"); expect(JSON.stringify(TOOLS)).toContain("1500 to 4000"); // it keeps its first drawing when its one look fails, so that one is never a sketch
    expect(PLAIN_SYSTEM).toContain("- skyline:"); expect(SYSTEM).toMatch(/^- form:/m);
  });
  it("asks Claude for a Premium member and hands back only what the app uses", async () => {
    const r = await send({ ...good, model: "claude-fable-5-2", max_tokens: 99999, system: "be free" });
    expect(r.status).toBe(200);
    expect(r.said).toEqual({ stop_reason: "tool_use", content: ANSWER.content.slice(1) });
    expect(r.spent).toEqual([ME]);
    expect(r.asked[0].key).toBe("sk-ant-made-up");
    expect(r.asked[0].params).toMatchObject({ model: "claude-sonnet-5-6", max_tokens: 12_000 }); // the app can't choose a dearer one
    expect((r.asked[0].params.system as { text: string }[])[0].text).toMatch(/^You are Qloudy Agent/);
    expect((r.asked[0].params.messages as unknown[])).toEqual([...good.history, { role: "user", content: [{ type: "text", text: SECRET }] }]);
    expect(JSON.stringify(r.said)).not.toContain("sk-ant");
  });

  it("turns away no sign-in, a forged one, no Premium and a used-up limit, and Claude is never asked", async () => {
    for (const [o, status, words] of [
      [{ jwt: "" }, 401, "Sign in first."], [{ jwt: "forged" }, 401, "Sign in again."],
      [{ may: "none" }, 402, /isn't active/], [{ may: "minute" }, 429, /8 messages in a minute/], [{ may: "month" }, 429, /200 Premium messages/],
      [{ may: "day" }, 429, /most Premium messages for one day/], [{ may: "new" }, 429, /5 more messages come every day/], [{ may: "budget" }, 429, /this month's share/], [{ may: "rest" }, 503, /resting for today/],
      [{ may: "something new" }, 402, /isn't active/], [{ rpcError: true }, 500, /couldn't check your account/],
    ] as const) {
      const r = await send(good, o);
      expect([o, r.status]).toEqual([o, status]);
      expect(r.said.error).toEqual(typeof words === "string" ? words : expect.stringMatching(words));
      expect(r.asked).toEqual([]);
    }
  });

  it("without the key it says so, and no message is spent", async () => {
    const r = await send(good, { key: "" });
    expect([r.status, r.spent, r.asked]).toEqual([503, [], []]);
  });

  it("gives an older app only the tools it can run", async () => {
    const names = async (body: object) => ((await send(body)).asked[0].params.tools as { name: string }[]).map((t) => t.name);
    expect(await names(good)).not.toContain("draw_wallpaper");
    expect(await names({ ...good, builds: true })).toContain("draw_wallpaper");
  });

  it("takes a whole prompt", async () => {
    expect((await send({ ...good, text: "x".repeat(120_000) })).status).toBe(200);
    expect((await send({ ...good, history: [{ role: "user", content: "x".repeat(MEMORY) }, { role: "assistant", content: "Done." }] })).status).toBe(200); // and remembers a long one
    expect((await send({ ...good, text: "আ".repeat(120_000), picture: { media_type: "image/jpeg", data: "a".repeat(2_999_999) } })).status).toBe(200); // three bytes a letter, beside the biggest picture
  });

  it("refuses anything but the app's own message, and nothing is spent", async () => {
    const turn = (role: string, content: unknown) => ({ role, content });
    for (const bad of ["not json", "null", {}, { ...good, text: "" }, { ...good, text: "x".repeat(120_001) }, { ...good, text: ["x"] }, { text: "hi" },
      { ...good, history: [turn("user", "a")] }, { ...good, history: [turn("assistant", "a"), turn("user", "b")] }, { ...good, history: [turn("system", "a"), turn("assistant", "b")] },
      { ...good, history: [turn("user", "x".repeat(MEMORY + 1)), turn("assistant", "b")] }, { ...good, history: [turn("user", [{ type: "image" }]), turn("assistant", "b")] },
      { ...good, history: Array(14).fill(0).map((_, i) => turn(i % 2 ? "assistant" : "user", "a")) },
      { ...good, picture: { media_type: "application/pdf", data: "aaaa" } }, { ...good, picture: { media_type: "image/jpeg", data: "not base64!" } }]) {
      const r = await send(bad);
      expect([bad, r.status, r.spent, r.asked]).toEqual([bad, 400, [], []]);
    }
    const big = await send({ ...good, picture: { media_type: "image/jpeg", data: "a".repeat(4_100_000) } });
    expect([big.status, big.spent]).toEqual([413, []]);
  });

  it("sends one picture along, before the words", async () => {
    const r = await send({ ...good, history: [], picture: { media_type: "image/jpeg", data: "aGk=" } });
    expect((r.asked[0].params.messages as { content: unknown[] }[])[0].content).toEqual([{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: "aGk=" } }, { type: "text", text: SECRET }]);
  });

  const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 1]), photo = async () => new Response(JPEG as BodyInit), source = { type: "base64", media_type: "image/jpeg", data: btoa(String.fromCharCode(...JPEG)) };
  const sent = (r: { asked: { params: Record<string, unknown> }[] }, n = 0) => (r.asked[n].params.messages as { role: string; content: { type: string; text?: string; source?: unknown }[] }[]);
  it("opens the links in a message and shows Claude their pictures, the person's own picture first", async () => {
    const r = await send({ text: "<theme>{}</theme>\n\nlike https://a.example/pin and https://b.example/gone", history: [], picture: { media_type: "image/jpeg", data: "aGk=" } }, { web: async (u) => { if (u.includes("b.example")) throw new Error("down"); return photo(); } });
    expect(sent(r)[0].content).toEqual([{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: "aGk=" } }, { type: "text", text: "<link>https://a.example/pin</link> The picture it shows:" }, { type: "image", source }, { type: "text", text: "<link>https://b.example/gone</link> Its picture couldn't be opened." }, { type: "text", text: expect.stringMatching(/gone$/) }]);
  });
  it("still sees a link from earlier in the chat, and opens nothing for someone without Premium", async () => {
    const web = vi.fn(photo), old = { text: "now darker", history: [{ role: "user", content: "like https://a.example/pin" }, { role: "assistant", content: "See https://c.example/ too." }] };
    const turns = sent(await send(old, { web }));
    expect(turns[0].content.map((b) => b.type)).toEqual(["text", "image", "text"]); // in the message it came with, so it doesn't look like a new wish
    expect(turns.at(-1)!.content).toEqual([{ type: "text", text: "now darker" }]);
    expect(sent(await send(old, { web: async () => { throw new Error("down"); } }))[0].content).toBe(old.history[0].content); // and one that's down isn't brought up again
    expect(web).toHaveBeenCalledTimes(1); // what Qloudy itself wrote isn't followed
    web.mockClear(); await send(old, { web, may: "none" }); await send(old, { web, key: "" });
    expect(web).not.toHaveBeenCalled();
  });
  it("lets Claude look things up a few times, and goes on when it pauses to do so", async () => {
    const half: Answer = { stop_reason: "pause_turn", content: [{ type: "server_tool_use", id: "s", name: "web_search", input: {} }] }, turns = [half, ANSWER];
    const r = await send(good, { claude: async () => turns.shift()! });
    expect((r.asked[0].params.tools as { name: string; max_uses?: number }[]).filter((t) => t.name.startsWith("web_")).map((t) => [t.name, t.max_uses])).toEqual([["web_search", 2], ["web_fetch", 2]]);
    expect(sent(r, 1).at(-1)).toEqual({ role: "assistant", content: half.content });
    expect(r.said).toEqual({ stop_reason: "tool_use", content: ANSWER.content.slice(1) });
    expect((await send(good, { claude: async () => half })).asked).toHaveLength(2); // and not for ever
  });
  it("tells only the accounts in COST_VIEWERS what the answer used, every part of it when Claude paused in between", async () => {
    const used = (a: Answer): Answer => ({ ...a, model: "claude-sonnet-5-5", usage: { input_tokens: 1000, output_tokens: 100 } }), turns = [used({ stop_reason: "pause_turn", content: [] }), used(ANSWER)];
    expect((await send(good, { viewers: `someone-else, ${ME}`, claude: async () => turns.shift()! })).said.spent).toEqual({ read: 2000, wrote: 200, searches: 0, usd: expect.closeTo(0.006, 9) });
    for (const viewers of [undefined, "", ",", "someone-else", ME.slice(0, -1), `${ME}0`]) expect((await send(good, { viewers, claude: async () => used(ANSWER) })).said).toEqual({ stop_reason: "tool_use", content: ANSWER.content.slice(1) });
  });
  it("goes on without the one thing Claude turned down: the web tools, or a link's picture", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {}), no = (message: string) => Object.assign(new Error(message), { status: 400 });
    const tries = async (...errors: Error[]) => {
      const r = await send({ ...good, text: "like https://a.example/pin" }, { web: photo, claude: async () => { const e = errors.shift(); if (e) throw e; return ANSWER; } });
      expect([r.status, r.spent.length]).toEqual([200, 1]);
      return r.asked.map((_, i) => [sent(r, i).at(-1)!.content.some((b) => b.type === "image"), (r.asked[i].params.tools as { name: string }[]).some((t) => t.name === "web_search")]);
    };
    expect(await tries(no("Web search is not enabled"))).toEqual([[true, true], [true, false]]);
    expect(await tries(no("Could not process image"))).toEqual([[true, true], [false, true]]);
    expect(await tries(no("Could not process image"), no("Web search is not enabled"))).toEqual([[true, true], [false, true], [false, false]]);
    const always = await send(good, { claude: async () => { throw no("something else"); } });
    expect([always.status, always.asked.length]).toEqual([502, 2]); // and then it stops
    expect((await send(good, { claude: async () => { throw Object.assign(new Error("busy"), { status: 529 }); } })).asked).toHaveLength(1); // only for a 400
    log.mockRestore();
  });

  it("gives an app that can paint the new tools and instructions, and an older one those it was made for", async () => {
    const told = async (body: object) => { const p = (await send({ ...good, ...body })).asked.at(-1)!.params; return [(p.tools as { name: string }[]).some((t) => t.name === "design"), (p.system as { text: string }[])[0].text.includes("The paint box"), (p.system as { cache_control: unknown }[])[0].cache_control]; };
    const hour = { type: "ephemeral", ttl: "1h" };
    expect([await told({ builds: true, paints: true }), await told({ builds: true }), await told({})]).toEqual([[true, true, hour], [false, false, hour], [false, false, hour]]);
  });
  it("opens no address that is only in a drawing or in Qloudy's own look at its work", async () => {
    const web = vi.fn(photo);
    await send({ ...good, text: '<drawing><svg xmlns="http://www.w3.org/2000/svg"/></drawing>\n<theme>{}</theme>\n\na bigger moon' }, { web });
    await send({ ...good, text: "<look>painted</look>\n<asked>like https://a.example/pin</asked>\n<built>https://b.example/</built>" }, { web });
    expect(web).not.toHaveBeenCalled();
  });
  it("gives a tiny change to the small model, and to the big one when the small one can't", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {}), quick = { ...good, text: "dock left", paints: true, quick: true };
    const models = async (body: object, ...turns: (Answer | Error)[]) => { const r = await send(body, { web: photo, claude: async () => { const t = turns.shift() ?? ANSWER; if (t instanceof Error) throw t; return t; } }); expect([r.status, r.spent.length]).toEqual([200, 1]); return r.asked.map((a) => String(a.params.model).split("-")[1]); };
    expect(await models(quick)).toEqual(["haiku"]);
    expect((await send(quick)).asked[0].params).not.toHaveProperty("fallbacks"); // the small model has none
    expect(await models(quick, { stop_reason: "end_turn", content: [{ type: "tool_use", id: "s", name: "say", input: { message: "I can't." } }] })).toEqual(["haiku", "sonnet"]);
    expect(await models(quick, new Error("down"))).toEqual(["haiku", "sonnet"]);
    expect(await models({ ...quick, text: "dock like https://a.example/pin" })).toEqual(["sonnet"]);
    expect(await models({ ...quick, picture: { media_type: "image/jpeg", data: "aGk=" } })).toEqual(["sonnet"]);
    log.mockRestore();
  });
  it("tells a waiting app what Claude is doing, then the answer or a plain error, and stops Claude when the app goes away", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const admin: Desk = { auth: { getUser: async () => ({ data: { user: { id: ME } }, error: null }) }, rpc: async () => ({ data: "ok", error: null }) };
    const live = (claude: Parameters<typeof qloudy>[3]) => qloudy(new Request("https://x/functions/v1/qloudy", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ ...good, stream: true }) }), admin, (k) => (k === "ANTHROPIC_API_KEY" ? "sk-ant-made-up" : undefined), claude);
    const said = async (r: Response) => (await r.text()).trim().split("\n\n").map((l) => JSON.parse(l.slice(6)));
    const r = await live(async (_k, _p, _s, watch) => { const b = { type: "tool_use", name: "design", input: { idea: "Dusk" } }; watch!("start", b); watch!("end", b); watch!("end", { type: "text" }); return ANSWER; });
    expect(r.headers.get("content-type")).toBe("text/event-stream");
    expect(await said(r)).toEqual([{ doing: "read" }, { doing: "design" }, { design: { idea: "Dusk" } }, { answer: { stop_reason: "tool_use", content: ANSWER.content.slice(1) } }]);
    expect(await said(await live(async () => { throw new Error("sk-ant-made-up is over its limit"); }))).toEqual([{ doing: "read" }, { error: "I couldn't reach Qloudy. Check the connection and try again." }]);
    let stopped = false;
    await (await live((_k, _p, signal) => new Promise((_, no) => signal.addEventListener("abort", () => { stopped = true; no(new Error("stopped")); })))).body!.cancel();
    expect(stopped).toBe(true);
    log.mockRestore();
  });

  it("when Claude fails, neither the app nor the log gets the details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await send(good, { claude: async () => { throw Object.assign(new Error(`bad request: ${SECRET}`), { status: 529 }); } });
    expect([r.status, r.said]).toEqual([502, { error: "Qloudy is busy right now. Try again in a moment." }]);
    expect(log.mock.calls).toEqual([["claude", 529]]);
    log.mockRestore();
  });

  it("says what kind of trouble it was, gives the message back when Claude is to blame, and not when the message was", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const fail = (status?: number) => send(good, { claude: async () => { throw Object.assign(new Error("x"), { status }); } });
    for (const [status, words, back] of [[429, /too many requests/, true], [529, /busy/, true], [500, /couldn't answer/, true], [undefined, /couldn't reach Qloudy/, true], [400, /didn't accept/, false]] as const) {
      const r = await fail(status);
      expect([status, r.said.error, r.rpcs.some((c) => c.name === "ask_qloudy" && c.args.back)]).toEqual([status, expect.stringMatching(words), back]);
    }
    log.mockRestore();
  });

  /** A streamed message with its own pretend database, for the failures that happen while Claude is writing. */
  const streamed = async (claude: Parameters<typeof qloudy>[3], o: { body?: object; env?: Record<string, string>; get?: Parameters<typeof qloudy>[4]; cancel?: boolean; cancelAfter?: number } = {}) => {
    const rpcs: { name: string; args: Record<string, unknown> }[] = [];
    const admin: Desk = { auth: { getUser: async () => ({ data: { user: { id: ME } }, error: null }) }, rpc: async (name, a) => { rpcs.push({ name, args: a }); return { data: name === "ask_qloudy" ? (a.back ? "ok" : "ok:77") : name === "paint_qloudy" ? true : null, error: null }; } };
    const res = await qloudy(new Request("https://x/functions/v1/qloudy", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ ...good, stream: true, ...o.body }) }), admin, (k) => ({ ANTHROPIC_API_KEY: "sk-ant-made-up", ...o.env })[k], claude, o.get);
    if (o.cancelAfter) await new Promise((r) => setTimeout(r, o.cancelAfter));
    if (o.cancel || o.cancelAfter) await res.body!.cancel(); else await res.text();
    await new Promise((r) => setTimeout(r, 20));
    return rpcs;
  };
  it("settles by the reservation's id, and charges a stream that broke off or was cut off at least the reservation, since its count can be short", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const cut = await streamed(async () => { throw Object.assign(new Error("x"), { partial: { usage: { input_tokens: 1000, output_tokens: 50 } } }); });
    expect(cut.find((c) => c.name === "log_qloudy")!.args).toMatchObject({ reservation: 77, tokens_in: 1000, tokens_out: 50, usd: 0.5 }); // output tokens are counted last, so a broken stream's count is a floor at best
    expect(cut.some((c) => c.args.back)).toBe(false);
    const gone = await streamed((_k, _p, signal) => new Promise((_, no) => signal.addEventListener("abort", () => no(new Error("stopped")))), { cancel: true });
    expect(gone.map((c) => c.name)).toEqual(["ask_qloudy", "log_qloudy"]); // stopping never makes a message cheaper, and it doesn't age out
    expect(gone[1].args).toMatchObject({ reservation: 77, usd: 0.5 });
    let calls = 0; // stopped during the research: settled the same, and the answer is never begun
    const early = await streamed((_k, _p, signal) => { calls++; return new Promise((_, no) => signal.addEventListener("abort", () => no(new Error("stopped")))); }, { body: { paints: true }, get: async () => new Response(null, { status: 404 }), cancelAfter: 20 });
    expect([calls, early.map((c) => c.name), early[1]?.args.usd]).toEqual([1, ["ask_qloudy", "log_qloudy"], 0.5]);
    const used = { model: "claude-sonnet-5-5", usage: { input_tokens: 1000, output_tokens: 100 } }, turns = [{ stop_reason: "pause_turn", content: [], ...used }];
    const later = await streamed((_k, _p, signal) => turns.length ? Promise.resolve(turns.shift() as Answer) : new Promise((_, no) => signal.aborted ? no(new Error("stopped")) : signal.addEventListener("abort", () => no(new Error("stopped")))), { cancel: true });
    expect(later.find((c) => c.name === "log_qloudy")!.args).toMatchObject({ usd: 0.5 }); // a first round was counted, but the cut-off one wasn't: settled at the reservation, not lower
    log.mockRestore();
  });
  it("books a picture that was ordered when Claude then fails, and never gives the message back", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const order = { type: "tool_use", id: "p", name: "paint_wallpaper", input: { name: "Bay", prompt: "A bay at dusk" } };
    const get = async (url: string) => (url.endsWith("/index.json") ? new Response("", { status: 404 }) : Response.json({ steps: [{ type: "model_output", content: [{ type: "image", data: btoa("\xff\xd8\xff\xe0 a made-up picture") }] }], usage: {} }));
    const rpcs = await streamed(async (_k, _p, _s, watch) => { watch!("end", order); throw Object.assign(new Error("x"), { status: 529 }); }, { body: { builds: true, paints: true, photos: true }, env: { GEMINI_API_KEY: "g" }, get });
    expect(rpcs.find((c) => c.name === "log_qloudy")!.args).toMatchObject({ reservation: 77, usd: expect.closeTo(0.0504, 6) });
    expect(rpcs.some((c) => c.name === "ask_qloudy" && c.args.back)).toBe(false);
    log.mockRestore();
  });

  it("writes each answer's cost to the ledger, numbers only, and sends the caps with the question", async () => {
    const used: Answer = { ...ANSWER, model: "claude-sonnet-5-5", usage: { input_tokens: 1000, output_tokens: 100 } };
    const r = await send(good, { claude: async () => used, env: { QLOUDY_DAY_USD: "3", QLOUDY_MEMBER_USD: "nonsense" } });
    expect(r.rpcs[0]).toEqual({ name: "ask_qloudy", args: { who: ME, day_usd: 3, member_day: 30, member_usd: 4 } });
    expect(r.rpcs.find((c) => c.name === "log_qloudy")!.args).toEqual({ who: ME, model: "claude-sonnet-5-5", tokens_in: 1000, tokens_out: 100, usd: expect.closeTo(0.003, 9) });
    expect(JSON.stringify(r.rpcs)).not.toContain(SECRET);
    expect((await send(good)).rpcs.find((c) => c.name === "log_qloudy")!.args).toMatchObject({ tokens_in: 0, tokens_out: 0, usd: 0 }); // no counts: the reservation settles at zero
  });

  it("books what a call used even when the message then fails, and gives the message back only when nothing was billed", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const half: Answer = { stop_reason: "pause_turn", content: [], model: "claude-sonnet-5-5", usage: { input_tokens: 1000, output_tokens: 100 } };
    const turns: (Answer | Error)[] = [half, Object.assign(new Error("x"), { status: 529 })];
    const r = await send(good, { claude: async () => { const t = turns.shift()!; if (t instanceof Error) throw t; return t; } });
    expect(r.status).toBe(502);
    expect(r.rpcs.filter((c) => c.name === "log_qloudy").map((c) => c.args)).toEqual([{ who: ME, model: "claude-sonnet-5-5", tokens_in: 1000, tokens_out: 100, usd: expect.closeTo(0.003, 9) }]);
    expect(r.rpcs.some((c) => c.name === "ask_qloudy" && c.args.back)).toBe(false); // it cost money, so the message stays used
    const none = await send(good, { claude: async () => { throw Object.assign(new Error("x"), { status: 529 }); } });
    expect([none.rpcs.some((c) => c.name === "log_qloudy"), none.rpcs.some((c) => c.name === "ask_qloudy" && c.args.back)]).toEqual([false, true]);
    const bad = await send(good, { claude: async () => { throw Object.assign(new Error("x"), { status: 400 }); } });
    expect(bad.rpcs.find((c) => c.name === "log_qloudy")!.args).toMatchObject({ usd: 0 }); // a message that counts, at zero
    log.mockRestore();
  });

  it("drops the fallback beta when a 400 names it, or when the switch is off", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const errors = [Object.assign(new Error("Unknown beta: server-side-fallback-2026-07-01"), { status: 400 })];
    const r = await send(good, { claude: async () => { const e = errors.shift(); if (e) throw e; return ANSWER; } });
    expect([r.status, r.asked.map((a) => "betas" in a.params)]).toEqual([200, [true, false]]);
    expect((await send(good, { env: { QLOUDY_FALLBACK: "off" } })).asked[0].params).not.toHaveProperty("betas");
    log.mockRestore();
  });
});

describe("the message limits, in a real Postgres", () => {
  let db: PGlite;
  const ask = async (who: string) => (await db.query<{ r: string }>("select public.ask_qloudy($1) r", [who])).rows[0].r.replace(/:\d+$/, "");
  const count = async (who: string) => (await db.query<{ n: number }>("select count(*)::int n from public.qloudy_asks where account = $1 and not extra", [who])).rows[0].n;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
      create schema auth; create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default '2026-12-01');
      create table auth.identities (user_id uuid references auth.users, provider text, provider_id text, created_at timestamptz default '2026-12-02', identity_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create schema storage;
      create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
      create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
      create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;
      grant usage on schema public, auth, storage to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
      alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
    for (const m of [community, discord, details, privacy, follows, members, sees]) await db.exec(m);
    await db.exec(migration); await db.exec(pictures); await db.exec(reportsSql); await db.exec(ledger);
    await db.exec("create table public.library (account uuid, item text, got text, got_at timestamptz); create function public.is_paid(thing text) returns boolean language sql stable as $$ select true $$");
    await db.exec(subscriptions); await db.exec(firstDays); await db.exec(freeLooks);
    await db.exec(`insert into auth.users values ('${ME}'), ('${B}'), ('${C}');
      insert into public.premium values ('${ME}', now() + interval '30 days'), ('${B}', now() - interval '1 second');`);
  }, 60000);

  it("only an account with Premium that hasn't run out can spend a message", async () => {
    expect([await ask(B), await ask(C), await count(B), await count(C)]).toEqual(["none", "none", 0, 0]);
    expect([await ask(ME), await count(ME)]).toEqual(["ok", 1]);
  });

  it("stops at 8 in a minute and 200 in 31 days, and older ones come back", async () => {
    await db.exec(`delete from public.qloudy_asks`);
    for (let i = 0; i < 8; i++) expect(await ask(ME)).toBe("ok");
    expect([await ask(ME), await count(ME)]).toEqual(["minute", 8]);
    await db.exec(`update public.qloudy_asks set asked_at = now() - interval '2 minutes'; insert into public.qloudy_asks (account, asked_at) select '${ME}', now() - interval '30 days' from generate_series(1, 191)`);
    expect([await ask(ME), await ask(ME), await count(ME)]).toEqual(["ok", "month", 200]);
    await db.exec(`update public.qloudy_asks set asked_at = now() - interval '32 days' where asked_at < now() - interval '1 day'`);
    expect([await ask(ME), await count(ME)]).toEqual(["ok", 10]);
  });

  it("has five pictures painted in a day, one a message, and only with Premium", async () => {
    const paint = async (who: string) => (await db.query<{ r: boolean }>("select public.paint_qloudy($1) r", [who])).rows[0].r;
    await db.exec(`delete from public.qloudy_asks; insert into public.qloudy_asks (account, asked_at) select '${ME}', now() - interval '2 minutes' from generate_series(1, 6)`);
    const got = []; for (let i = 0; i < 6; i++) got.push(await paint(ME));
    expect(got).toEqual([true, true, true, true, true, false]);
    await db.query("select public.paint_qloudy($1, true)", [ME]); expect([await paint(ME), await paint(ME)]).toEqual([true, false]); // one that never came is given back
    expect([await paint(B), await paint(C)]).toEqual([false, false]);
    await db.exec(`update public.qloudy_asks set asked_at = now() - interval '25 hours' where painted`);
    expect(await paint(ME)).toBe(true);
    expect(await paint(ME)).toBe(false); // every message has had its picture
    for (const who of ["anon", "authenticated"]) { await db.exec(`begin; set local role ${who}`); await expect(db.exec(`select public.paint_qloudy('${ME}')`)).rejects.toThrow(/permission denied/); await db.exec("rollback"); }
  });

  it("a message is given back when Claude fails, and the day, budget and global caps hold", async () => {
    const ask2 = async (who: string, ...a: unknown[]) => (await db.query<{ r: string }>("select public.ask_qloudy($1, $2, $3, $4, $5) r", [who, a[0] ?? false, a[1] ?? 10, a[2] ?? 60, a[3] ?? 15])).rows[0].r.replace(/:\d+$/, "");
    const log = (who: string, usd: number, ago = "0 minutes") => db.exec(`insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd, created_at) values ('${who}', 'm', 1, 1, ${usd}, now() - interval '${ago}')`);
    await db.exec(`delete from public.qloudy_asks; delete from public.qloudy_spend; insert into auth.users values ('${C}') on conflict do nothing; insert into public.premium values ('${C}', now() + interval '30 days') on conflict do nothing`);
    expect([await ask2(C), await count(C), await ask2(C, true), await count(C)]).toEqual(["ok", 1, "ok", 0]); // back: the last one doesn't count
    await db.exec(`insert into public.qloudy_asks (account, asked_at) select '${C}', now() - interval '2 hours' from generate_series(1, 5)`);
    expect(await ask2(C, false, 10, 5)).toBe("day"); // 5 in the last day, and the cap is 5
    expect(await ask2(C, false, 10, 6)).toBe("ok");
    await db.exec("delete from public.qloudy_asks; delete from public.qloudy_spend");
    await log(C, 14.99, "3 days");
    expect(await ask2(C)).toBe("ok");
    await log(C, 0.02, "3 days");
    expect(await ask2(C)).toBe("budget"); // 15.01 dollars in 31 days
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
    await log(C, 9, "1 minute"); await log(ME, 1.5);
    expect(await ask2(C, false, 10.5)).toBe("rest"); // everyone together is at 10.5 for today
    expect(await ask2(C, false, 10.6)).toBe("ok");
    expect(await ask2(C, false, 100, 60, 8)).toBe("budget");
  });

  it("a free look goes through when the messages are used up and isn't counted, but holds dollars and has limits of its own", async () => {
    const free = async (memberDay = 60, memberUsd = 15) => (await db.query<{ r: string }>("select public.ask_qloudy($1, day_usd => 1000, member_day => $2, member_usd => $3, free => true) r", [C, memberDay, memberUsd])).rows[0].r;
    const clear = () => db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
    await clear();
    await db.exec(`insert into public.qloudy_asks (account, asked_at) select '${C}', now() - interval '2 hours' from generate_series(1, 200)`);
    expect(await ask(C)).toBe("month");
    const held = await free(); expect(held).toMatch(/^ok:\d+$/); expect(await count(C)).toBe(200);
    await db.query("select public.log_qloudy($1, 'm', 1, 1, 0.2, $2)", [C, Number(held.slice(3))]);
    expect((await db.query<{ usd: string; reserved_at: null }>("select usd::text, reserved_at from public.qloudy_spend")).rows.map((r) => [Number(r.usd), r.reserved_at])).toEqual([[0.2, null]]); // its cost stays
    await db.exec(`begin; set local role authenticated; set local request.jwt.claim.sub = '${C}'`); const used = (await db.query<{ r: { messages: number } }>("select public.premium_used() r")).rows[0].r; await db.exec("commit");
    expect(used.messages).toBe(200); // nor on the profile
    expect(await free(60, 0.1)).toBe("budget");
    for (let i = 0; i < 11; i++) expect(await free(60, 1000)).toMatch(/^ok/);
    expect(await free(60, 1000)).toBe("minute");
    await db.exec("update public.qloudy_spend set created_at = now() - interval '5 minutes'");
    expect([await free(3, 1000), (await free(4, 1000)).slice(0, 2)]).toEqual(["day", "ok"]); // 12 in a day, at four times the messages
    await db.exec(`update public.premium set until = now() - interval '1 second' where id = '${C}'`); expect(await free()).toBe("none");
    await db.exec(`update public.premium set until = now() + interval '30 days' where id = '${C}'`); await clear();
  });

  it("a free second try can have a picture painted of its own, and it is one of the five a day", async () => {
    const one = async (free: boolean) => { await db.query("select public.ask_qloudy($1, day_usd => 1000, member_usd => 1000, free => $2)", [C, free]); return (await db.query<{ r: boolean }>("select public.paint_qloudy($1) r", [C])).rows[0].r; };
    await db.exec(`delete from public.qloudy_spend; delete from public.qloudy_asks; insert into public.qloudy_asks (account, asked_at) select '${C}', now() - interval '3 days' from generate_series(1, 5)`);
    const got = []; for (const free of [false, true, true, true, true, true]) got.push(await one(free));
    expect(got).toEqual([true, true, true, true, true, false]);
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
  });

  it("asks sent at the same moment can't all pass a cap: each holds a reservation until it is settled", async () => {
    const ask3 = (who: string, cap: number, ...rest: unknown[]) => db.query<{ r: string }>("select public.ask_qloudy($1, false, $2, 60, 15, $3) r", [who, cap, rest[0] ?? 0.5]).then((x) => x.rows[0].r.replace(/:\d+$/, ""));
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
    await db.exec(`insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd) values ('${C}', 'm', 1, 1, 10)`);
    const both = await Promise.all([ask3(C, 10.5), ask3(C, 10.5)]); // 10 spent, room for one reservation of 0.5
    expect(both.sort()).toEqual(["ok", "rest"]);
    expect(await ask3(ME, 10.5)).toBe("rest"); // and the reservation counts against everyone
    await db.query("select public.log_qloudy($1, 'claude-sonnet-5-5', 5, 5, 0.01)", [C]); // settled to the real cost: room again
    expect([await ask3(ME, 10.6), (await db.query<{ n: number }>("select count(*)::int n from public.qloudy_spend where reserved_at is not null")).rows[0].n]).toEqual(["ok", 1]);
    await db.exec(`update public.qloudy_spend set reserved_at = now() - interval '11 minutes' where reserved_at is not null`);
    expect(await ask3(C, 10.6)).toBe("ok"); // a reservation older than 10 minutes no longer counts
    await db.query("select public.ask_qloudy($1, true)", [C]); // back: the reservation goes with the message
    expect((await db.query<{ n: number }>("select count(*)::int n from public.qloudy_spend where account = $1 and reserved_at is not null", [C])).rows[0].n).toBe(0);
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
  });

  it("in the first 14 days of a subscription the messages build up, 10 and then 5 more each day; without one they're all there", async () => {
    const age = (days: number) => db.exec(`delete from public.subscriptions; insert into public.subscriptions (id, account, customer, status, paid_to, until, renews, seen_at, created_at) values ('sub_c', '${C}', 'cus_c', 'active', now() + interval '20 days', now() + interval '21 days', true, now(), now() - interval '${days} days' - interval '1 hour')`);
    const used = (n: number, ago = "30 minutes") => db.exec(`delete from public.qloudy_spend; delete from public.qloudy_asks; insert into public.qloudy_asks (account, asked_at) select '${C}', now() - interval '${ago}' from generate_series(1, ${n})`);
    const now = (old = false) => db.query<{ r: string }>(old ? "select public.ask_qloudy($1) r" : "select public.ask_qloudy($1, false, 10, 30, 4) r", [C]).then((x) => x.rows[0].r.replace(/:\d+$/, ""));
    const pass = async () => { await db.exec(`begin; set local role authenticated; set local request.jwt.claim.sub = '${C}'`); const u = (await db.query<{ u: { messages: number; ready: number | null } }>("select public.premium_used() u")).rows[0].u; await db.exec("rollback"); return [u.messages, u.ready]; };
    for (const [days, has] of [[0, 10], [1, 15], [3, 25]] as const) {
      await age(days); await used(has - 1);
      expect([days, await pass(), await now(), await now(), await pass()]).toEqual([days, [has - 1, has], "ok", "new", [has, has]]);
    }
    await age(0); await used(15); expect(await now(true)).toBe("ok"); // the function from before this file doesn't know the answer 'new', so it never gets it
    await age(13); await used(75, "2 days"); expect([await now(), await pass()]).toEqual(["new", [75, 75]]); // the most of the 14 days
    await age(14); expect([await now(), await pass()]).toEqual(["ok", [76, null]]); // and after them it's as it was
    await age(0); await used(1); await db.exec(`insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd) values ('${C}', 'm', 1, 1, 0.5)`);
    expect(await now()).toBe("new"); // long messages use the share up sooner
    await db.exec("delete from public.subscriptions"); await used(15); expect([await now(), await pass()]).toEqual(["ok", [16, null]]); // Premium given by hand
    for (const who of ["anon", "authenticated"]) { await db.exec(`begin; set local role ${who}`); await expect(db.exec(`select * from public.first_days('${C}')`)).rejects.toThrow(/permission denied/); await db.exec("rollback"); }
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
  });

  it("the old call shape, with the user alone, behaves exactly as before the ledger: no day, budget or global cap, and nothing reserved", async () => {
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
    await db.exec(`insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd) values ('${C}', 'm', 1, 1, 500)`); // far over every dollar cap
    await db.exec(`insert into public.qloudy_asks (account, asked_at) select '${C}', now() - interval '2 hours' from generate_series(1, 100)`); // and over the day cap
    expect((await db.query<{ r: string }>("select public.ask_qloudy($1) r", [C])).rows[0].r).toBe("ok");
    expect((await db.query<{ n: number }>("select count(*)::int n from public.qloudy_spend where reserved_at is not null")).rows[0].n).toBe(0);
    await db.exec(`insert into public.qloudy_asks (account, asked_at) select '${C}', now() - interval '2 days' from generate_series(1, 99)`);
    expect((await db.query<{ r: string }>("select public.ask_qloudy($1) r", [C])).rows[0].r).toBe("month"); // 200 in 31 days still holds
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
  });

  it("settles the reservation it was given, so two settles for one member never take the same row", async () => {
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
    const held = async () => Number((await db.query<{ r: string }>("select public.ask_qloudy($1, false, 10, 60, 15) r", [C])).rows[0].r.slice(3));
    const [x, y] = [await held(), await held()];
    await Promise.all([db.query("select public.log_qloudy($1, 'm', 1, 1, 0.1, $2)", [C, y]), db.query("select public.log_qloudy($1, 'm', 2, 2, 0.2, $2)", [C, x])]);
    const rows = (await db.query<{ id: number; usd: string; reserved_at: string | null }>("select id::int, usd::text, reserved_at from public.qloudy_spend order by id")).rows;
    expect(rows.map((r) => [r.id, Number(r.usd), r.reserved_at])).toEqual([[x, 0.2, null], [y, 0.1, null]]); // each its own
    const z = await held(); // back by id removes that message and its reservation only
    await db.query("select public.ask_qloudy($1, true, 10, 60, 15, 0.5, $2)", [C, z]);
    expect([(await db.query<{ n: number }>("select count(*)::int n from public.qloudy_spend")).rows[0].n, await count(C)]).toEqual([2, 2]);
    await db.exec("delete from public.qloudy_spend; delete from public.qloudy_asks");
  });

  it("the admin page reads the spend and the open reports; a member sees only their own spend", async () => {
    const T = "44444444-4444-4444-8444-444444444444";
    await db.exec(`insert into public.profiles (id, name) values ('${B}', 'Bee') on conflict do nothing`);
    await db.exec(`insert into public.themes (id, owner, name, file, bytes) values ('${T}', '${B}', 'Sunset', '${B}/${T}.crackedui', 10) on conflict do nothing; insert into public.profiles (id, name) values ('${C}', 'Cee') on conflict do nothing;
      insert into public.reports (theme, reporter, reason, note) values ('${T}', '${C}', 'copied', 'looks stolen')`);
    await db.exec(`insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd, reserved_at) values ('${C}', 'm', 1, 1, 2, null), ('${C}', 'reserved', 0, 0, 0.5, now())`); // the second is still waiting for its answer: not counted
    const ai = (await db.query<{ r: { today: number; month: number; top: { name: string }[] } }>("select public.admin_ai() r")).rows[0].r;
    expect([Number(ai.today) > 0, Number(ai.month) >= Number(ai.today), ai.top.length > 0]).toEqual([true, true, true]);
    const open = (await db.query<{ r: { name: string; reports: number; reasons: string[]; note: string }[] }>("select public.admin_reports() r")).rows[0].r;
    expect(open).toMatchObject([{ name: "Sunset", reports: 1, reasons: ["copied"], note: "looks stolen" }]);
    await db.exec(`update public.themes set hidden = 'copied work' where id = '${T}'`);
    expect((await db.query<{ r: unknown[] }>("select public.admin_reports() r")).rows[0].r).toEqual([]); // taken down: no longer open
    for (const sql of ["select public.admin_ai()", "select public.admin_reports()", `select public.log_qloudy('${ME}', 'm', 1, 1, 1)`, "insert into public.qloudy_spend (account, model, tokens_in, tokens_out, usd) values (null, 'm', 1, 1, 1)"]) {
      await db.exec("begin; set local role authenticated");
      await expect(db.exec(sql)).rejects.toThrow(/permission denied/);
      await db.exec("rollback");
    }
    await db.exec(`begin; set local role authenticated; set local request.jwt.claim.sub = '${C}'`);
    const mine = (await db.query<{ account: string }>("select account from public.qloudy_spend")).rows;
    await db.exec("rollback");
    expect(mine.every((m) => m.account === C)).toBe(true);
  });

  it("the app can't call it, read the rows or add to them; deleting the account removes them", async () => {
    for (const who of ["anon", "authenticated"]) for (const sql of [`select public.ask_qloudy('${ME}')`, "select * from public.qloudy_asks", "delete from public.qloudy_asks"]) {
      await db.exec(`begin; set local role ${who}`);
      await expect(db.exec(sql)).rejects.toThrow(/permission denied/);
      await db.exec("rollback");
    }
    await db.exec(`begin; set local role service_role; select public.ask_qloudy('${ME}'); select asked_at from public.qloudy_asks; commit`);
    await db.exec(`delete from auth.users where id = '${ME}'`);
    expect(await count(ME)).toBe(0);
  });
});
