// @vitest-environment node
import { describe, expect, it } from "vitest";
import { costOf } from "./functions/_shared/price";
import { gemini, keyOf, openai, providerOf } from "./functions/_shared/providers";
import { qloudy, type Desk } from "./functions/_shared/qloudy";

const IMG = { type: "image", source: { type: "base64", media_type: "image/png", data: "AAAA" } };
/** What qloudy.ts sends, in Claude's shape. */
const PARAMS = {
  model: "claude-sonnet-5-5", max_tokens: 12_000, output_config: { effort: "low" }, betas: ["x"], fallbacks: "default", tool_choice: { type: "auto" },
  system: [{ type: "text", text: "House rules.", cache_control: { type: "ephemeral" } }, { type: "text", text: "The library." }],
  tools: [{ name: "say", description: "Talk.", input_schema: { type: "object", properties: { message: { type: "string" } } } }, { type: "web_search_20250305", name: "web_search" }],
  messages: [{ role: "user", content: "hi" }, { role: "assistant", content: "Hello." }, { role: "user", content: [IMG, { type: "text", text: "a pokemon theme" }] }],
};
function api(answer: object, status = 200) {
  const sent: { url: string; init: RequestInit; body: Record<string, any> }[] = [];
  const get = async (url: string, init: RequestInit) => { sent.push({ url, init, body: JSON.parse(String(init.body)) }); return Response.json(answer, { status }); };
  return { get, sent };
}
const go = (make: typeof gemini, get: Parameters<typeof gemini>[0], params: object = PARAMS) => {
  const seen: string[] = [];
  return make(get)("k-made-up", params, AbortSignal.timeout(2000), (when, b) => seen.push(`${when}:${b.type}`)).then((a) => ({ a, seen }));
};

describe("which company answers", () => {
  it("is the one whose key is there, Claude first, unless QLOUDY_PROVIDER names another", () => {
    const env = (o: Record<string, string>) => (k: string) => o[k];
    expect(providerOf(env({}))).toBe("anthropic");
    expect(providerOf(env({ QLOUDY_PROVIDER: " Gemini " }))).toBe("gemini");
    expect(providerOf(env({ QLOUDY_PROVIDER: "" }))).toBe("anthropic");
    expect([{ GEMINI_API_KEY: "g" }, { OPENAI_API_KEY: "o" }, { GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: "a" }, { GEMINI_API_KEY: "g", ANTHROPIC_API_KEY: " " }, { ANTHROPIC_API_KEY: "a\n" }].map((o) => keyOf(env(o)))).toEqual(["g", "o", "a", "g", "a"]); // putting in another key is enough
    expect(keyOf(env({ QLOUDY_PROVIDER: "gemni", ANTHROPIC_API_KEY: "a" }))).toBeUndefined(); // a typo switches Premium off, not onto Claude
    expect(keyOf(env({ QLOUDY_PROVIDER: "openai", OPENAI_API_KEY: "o", ANTHROPIC_API_KEY: "a" }))).toBe("o");
    expect(keyOf(env({ QLOUDY_PROVIDER: "gemini", ANTHROPIC_API_KEY: "a" }))).toBeUndefined(); // no Gemini key: Premium is off, not silently on Claude
  });
});

describe("Gemini", () => {
  const ANSWER = { status: "completed", steps: [{ type: "thought", signature: "s" }, { type: "model_output", content: [{ type: "text", text: "Built it." }] }, { type: "function_call", id: "c1", name: "say", arguments: { message: "Done." } }], usage: { total_input_tokens: 10_000, total_cached_tokens: 4_000, total_output_tokens: 500, total_thought_tokens: 300, total_tool_use_tokens: 1_000 } };
  it("gets the same rules, words, pictures and tools, and nothing only Claude has", async () => {
    const { get, sent } = api(ANSWER);
    await go(gemini, get);
    const { url, init, body } = sent[0];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/interactions"); expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("k-made-up"); expect((init.headers as Record<string, string>)["api-revision"]).toBe("2026-05-20");
    expect(body).toMatchObject({ model: "gemini-4-hydrogen", store: false, system_instruction: "House rules.\n\nThe library.", generation_config: { max_output_tokens: 12_000, thinking_level: "low" } });
    expect(body.tools).toEqual([{ type: "function", name: "say", description: "Talk.", parameters: PARAMS.tools[0].input_schema }]);
    expect(body.input).toEqual([{ type: "user_input", content: [{ type: "text", text: "hi" }] }, { type: "model_output", content: [{ type: "text", text: "Hello." }] }, { type: "user_input", content: [{ type: "image", data: "AAAA", mime_type: "image/png" }, { type: "text", text: "a pokemon theme" }] }]);
    expect(JSON.stringify(body)).not.toMatch(/cache_control|fallbacks|betas|web_search/);
  });
  it("answers in Claude's shape, shows each part, and costs what Google charges or a little more", async () => {
    const { a, seen } = await go(gemini, api(ANSWER).get);
    expect(a.content).toEqual([{ type: "text", text: "Built it." }, { type: "tool_use", id: "c1", name: "say", input: { message: "Done." } }]);
    expect(a.stop_reason).toBe("tool_use"); expect(seen).toEqual(["start:text", "end:text", "start:tool_use", "end:tool_use"]);
    const usd = costOf(a)!.usd, plain = (7_000 * 1.5 + 4_000 * 0.075 + 800 * 7.5) / 1e6; // the tool declarations count as input
    expect(usd).toBeGreaterThanOrEqual(plain); expect(usd).toBeLessThanOrEqual(plain * 1.25);
  });
  it("takes the small model for a small change, and says when it ran out of room", async () => {
    const { get, sent } = api({ ...ANSWER, status: "incomplete" });
    const { a } = await go(gemini, get, { ...PARAMS, model: "claude-haiku-5-5" });
    expect(sent[0].body.model).toBe("gemini-3.5-flash-lite"); expect(a.stop_reason).toBe("max_tokens"); expect(costOf(a)).toBeDefined();
  });
  it("fails with the status, so the app hears what happened", async () => {
    await expect(go(gemini, api({ error: { message: "Resource exhausted" } }, 429).get)).rejects.toMatchObject({ status: 429, message: "Resource exhausted" });
    await expect(go(gemini, api({ error: { message: "API key not valid. Please pass a valid API key." } }, 400).get)).rejects.toMatchObject({ status: 401 }); // not "that message", and no retries
    for (const usage of [undefined, { prompt_tokens: 5 }]) await expect(go(gemini, api({ ...ANSWER, usage }).get)).rejects.toMatchObject({ status: 502 }); // never free, also when the counts have other names
    const failed = await go(gemini, api({ ...ANSWER, status: "failed" }).get).catch((e) => e);
    expect(failed.status).toBe(500); expect(costOf({ model: "gemini-4-hydrogen", usage: failed.partial.usage })!.usd).toBeGreaterThan(0); expect(failed.partial.model).toBe("gemini-4-hydrogen"); // a failure that used tokens is still booked
    const silent = await go(gemini, api({ ...ANSWER, steps: [], usage: { total_input_tokens: 5_000, total_output_tokens: 0 } }).get);
    expect(costOf(silent.a)!.usd).toBeGreaterThan(0); // nothing written, the input still billed
  });
});

describe("OpenAI", () => {
  const ANSWER = { status: "completed", output: [{ type: "reasoning" }, { type: "message", content: [{ type: "output_text", text: "Built it." }] }, { type: "function_call", call_id: "c1", name: "say", arguments: '{"message":"Done."}' }], usage: { input_tokens: 10_000, input_tokens_details: { cached_tokens: 4_000 }, output_tokens: 800 } };
  it("gets the same rules, words, pictures and tools, and nothing only Claude has", async () => {
    const { get, sent } = api(ANSWER);
    await go(openai, get);
    const { url, init, body } = sent[0];
    expect(url).toBe("https://api.openai.com/v1/responses"); expect((init.headers as Record<string, string>).authorization).toBe("Bearer k-made-up");
    expect(body).toMatchObject({ model: "gpt-6.2-sol", store: false, instructions: "House rules.\n\nThe library.", max_output_tokens: 12_000, reasoning: { effort: "low" } });
    expect(body.tools).toEqual([{ type: "function", name: "say", description: "Talk.", parameters: PARAMS.tools[0].input_schema, strict: false }]);
    expect(body.input).toEqual([{ role: "user", content: [{ type: "input_text", text: "hi" }] }, { role: "assistant", content: "Hello." }, { role: "user", content: [{ type: "input_image", image_url: "data:image/png;base64,AAAA" }, { type: "input_text", text: "a pokemon theme" }] }]);
    expect(JSON.stringify(body)).not.toMatch(/cache_control|fallbacks|betas|web_search/);
  });
  it("answers in Claude's shape and costs what OpenAI charges or a little more", async () => {
    const { a, seen } = await go(openai, api(ANSWER).get);
    expect(a.content).toEqual([{ type: "text", text: "Built it." }, { type: "tool_use", id: "c1", name: "say", input: { message: "Done." } }]);
    expect(a.stop_reason).toBe("tool_use"); expect(seen).toHaveLength(4);
    const usd = costOf(a)!.usd, plain = (6_000 * 2 + 4_000 * 0.1 + 800 * 10) / 1e6;
    expect(usd).toBeGreaterThanOrEqual(plain); expect(usd).toBeLessThanOrEqual(plain * 1.25);
  });
  it("says when it refused or ran out of room, and leaves out a call cut off half way", async () => {
    expect((await go(openai, api({ usage: ANSWER.usage, output: [{ type: "message", content: [{ type: "refusal", refusal: "No." }] }] }).get)).a.stop_reason).toBe("refusal");
    expect((await go(openai, api({ usage: ANSWER.usage, status: "incomplete", incomplete_details: { reason: "content_filter" }, output: [] }).get)).a.stop_reason).toBe("refusal");
    await expect(go(openai, api({ usage: ANSWER.usage, status: "failed", error: { message: "server_error" }, output: [] }).get)).rejects.toMatchObject({ status: 500 });
    const { get, sent } = api({ usage: ANSWER.usage, status: "incomplete", incomplete_details: { reason: "max_output_tokens" }, output: [{ type: "function_call", call_id: "c", name: "say", arguments: '{"mess' }] });
    const { a } = await go(openai, get, { ...PARAMS, model: "claude-haiku-5-5" });
    expect(sent[0].body.model).toBe("gpt-6-luna"); expect(a.stop_reason).toBe("max_tokens"); expect(a.content).toEqual([]);
  });
  it("fails with the status", async () => {
    await expect(go(openai, api({ error: { message: "Invalid image" } }, 400).get)).rejects.toMatchObject({ status: 400, message: "Invalid image" });
  });
});

describe("the research step with each company's own web search", () => {
  const LOOK = { ...PARAMS, model: "claude-haiku-5-5", tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 2 }] };
  it("is Google's for Gemini and OpenAI's for GPT, and every search is counted", async () => {
    const g = api({ status: "completed", steps: [{ type: "google_search_call", arguments: { queries: ["a"] } }, { type: "google_search_result" }, { type: "model_output", content: [{ type: "text", text: "MATCH: x" }] }], usage: { total_input_tokens: 0, total_output_tokens: 1, grounding_tool_count: [{ type: "google_search", count: 2 }] } });
    const { a } = await go(gemini, g.get, LOOK);
    expect(g.sent[0].body.tools).toEqual([{ type: "google_search" }]); expect(a.content).toEqual([{ type: "text", text: "MATCH: x" }]);
    expect(costOf(a)).toMatchObject({ searches: 2, usd: expect.closeTo(0.028, 4) }); // it ran one more than it listed, and that one is billed too
    const o = api({ status: "completed", output: [{ type: "web_search_call", status: "completed" }, { type: "message", content: [{ type: "output_text", text: "MATCH: x" }] }], usage: { input_tokens: 0, output_tokens: 1 } });
    const b = (await go(openai, o.get, LOOK)).a;
    expect(o.sent[0].body).toMatchObject({ tools: [{ type: "web_search", search_context_size: "low" }], max_tool_calls: 2 }); expect(b.content).toEqual([{ type: "text", text: "MATCH: x" }]);
    expect(costOf(b)).toMatchObject({ searches: 1, usd: expect.closeTo(0.01, 4) });
  });
  it("takes a job with no tools at all, such as the check", async () => {
    const { tools: _, ...none } = PARAMS, g = api({ status: "completed", steps: [], usage: { total_input_tokens: 1 } }), o = api({ status: "completed", output: [], usage: { input_tokens: 1 } });
    await go(gemini, g.get, none); await go(openai, o.get, none); expect([...g.sent, ...o.sent].some((s) => "tools" in s.body)).toBe(false);
  });
});

describe("Premium on another company's model", () => {
  async function send(env: Record<string, string>) {
    const keys: string[] = [], logged: Record<string, unknown>[] = [];
    const admin: Desk = { auth: { getUser: async () => ({ data: { user: { id: "me" } }, error: null }) }, rpc: async (name, args) => { if (name === "log_qloudy") logged.push(args); return { data: "ok:1", error: null }; } };
    const res = await qloudy(new Request("https://x", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ history: [], builds: true, text: "hi" }) }), admin, (k) => env[k],
      async (key) => { keys.push(key); return { model: "gemini-4-hydrogen", stop_reason: "tool_use", content: [{ type: "tool_use", id: "s", name: "say", input: { message: "Hi." } }], usage: { input_tokens: 0, cache_creation_input_tokens: 100, output_tokens: 10 } }; },
      async () => new Response(null, { status: 404 }));
    return { res, keys, logged };
  }
  it("uses that company's key, and books its model and price", async () => {
    const { res, keys, logged } = await send({ QLOUDY_PROVIDER: "gemini", GEMINI_API_KEY: "g-made-up", ANTHROPIC_API_KEY: "a-made-up" });
    expect(res.status).toBe(200); expect(keys).toEqual(["g-made-up"]);
    expect(logged[0]).toMatchObject({ model: "gemini-4-hydrogen" }); expect(logged[0].usd).toBeGreaterThan(0);
  });
  it("asks once when that company turns a message down: there is no Claude extra to leave out", async () => {
    let asked = 0;
    const admin: Desk = { auth: { getUser: async () => ({ data: { user: { id: "me" } }, error: null }) }, rpc: async () => ({ data: "ok:1", error: null }) };
    const res = await qloudy(new Request("https://x", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ history: [], builds: true, text: "hi" }) }), admin, (k) => (k === "GEMINI_API_KEY" ? "g" : undefined), async () => { asked++; throw Object.assign(new Error("Invalid value in v1beta"), { status: 400 }); });
    expect([res.status, asked]).toEqual([502, 1]);
  });
  it("is off, not on Claude, while that company's key is missing", async () => {
    const { res, keys } = await send({ QLOUDY_PROVIDER: "openai", ANTHROPIC_API_KEY: "a-made-up" });
    expect(res.status).toBe(503); expect(keys).toEqual([]);
  });
});
