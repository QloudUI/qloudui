// @vitest-environment node
import { describe, expect, it } from "vitest";
import { costOf } from "./functions/_shared/price";
import { gemini, keyOf, openai, providerOf } from "./functions/_shared/providers";
import { forget, qloudy, type Desk } from "./functions/_shared/qloudy";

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
  it("is Claude unless QLOUDY_PROVIDER names another, and that company's key is the one read", () => {
    const env = (o: Record<string, string>) => (k: string) => o[k];
    expect(providerOf(env({}))).toBe("anthropic");
    expect(providerOf(env({ QLOUDY_PROVIDER: " Gemini " }))).toBe("gemini");
    expect(providerOf(env({ QLOUDY_PROVIDER: "" }))).toBe("anthropic");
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
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/interactions"); expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("k-made-up");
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
    await expect(go(gemini, api({ ...ANSWER, usage: undefined }).get)).rejects.toMatchObject({ status: 502 }); // never free
    const failed = await go(gemini, api({ ...ANSWER, status: "failed" }).get).catch((e) => e);
    expect(failed.status).toBe(500); expect(costOf({ model: "gemini-4-hydrogen", usage: failed.partial.usage })!.usd).toBeGreaterThan(0); // a failure that used tokens is still booked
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

describe("Premium on another company's model", () => {
  async function send(env: Record<string, string>) {
    forget();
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
  it("is off, not on Claude, while that company's key is missing", async () => {
    const { res, keys } = await send({ QLOUDY_PROVIDER: "openai", ANTHROPIC_API_KEY: "a-made-up" });
    expect(res.status).toBe(503); expect(keys).toEqual([]);
  });
});
