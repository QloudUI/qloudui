/*
 * Qloudy on another company's model. QLOUDY_PROVIDER says which (anthropic, gemini or openai) and that company's key turns it on; unset, it is the first of them whose key is there.
 * qloudy.ts builds every request in Claude's shape; these take it as it is and give back an answer in Claude's shape, so the house rules,
 * the lookup, the picture guards and the ledger stay the same whatever model answers. The research step (research.ts) gets each company's
 * own web search. What only Claude has (searching while it builds, the fallback beta, cache marks) is left out. Prices are in price.ts.
 */
import type { Answer, Watch } from "./qloudy.ts";

type Get = (url: string, init: RequestInit) => Promise<Response>;
type Block = { type: string; text?: string; source?: { media_type: string; data: string } };
type Params = { model: string; max_tokens: number; system: { text: string }[]; tools?: { name: string; description?: string; input_schema?: object }[]; messages: { role: string; content: string | Block[] }[] };

// TODO for whoever owns the key (Manuel?): set a monthly limit in that account too, it stops the bill when our own caps (price.ts) fail. Where: docs/launch-checklist.md, part 2
export const PROVIDERS = { anthropic: "ANTHROPIC_API_KEY", gemini: "GEMINI_API_KEY", openai: "OPENAI_API_KEY" } as const;
export type Provider = keyof typeof PROVIDERS;
const ALL = Object.keys(PROVIDERS) as Provider[];
/** undefined for a name it doesn't know, such as a typo: then no key is found and Premium is off, never quietly on Claude. */
export const providerOf = (env: (k: string) => string | undefined): Provider | undefined => { const p = (env("QLOUDY_PROVIDER") ?? "").trim().toLowerCase(); return p ? ALL.find((a) => a === p) : ALL.find((a) => env(PROVIDERS[a])?.trim()) ?? "anthropic"; };
export const keyOf = (env: (k: string) => string | undefined) => { const p = providerOf(env); return p && env(PROVIDERS[p])?.trim(); }; // a pasted key can end in a new line

/** Claude's big and small model, as each company's. */
const MODELS = { gemini: ["gemini-4-hydrogen", "gemini-3.5-flash-lite"], openai: ["gpt-6.2-sol", "gpt-6-luna"] };
const modelFor = (p: "gemini" | "openai", claude: string) => MODELS[p][claude.includes("haiku") ? 1 : 0];

const blocks = (c: string | Block[]): Block[] => (typeof c === "string" ? [{ type: "text", text: c }] : c);
/** The version of Google's API this is written for, so a newer one can't change the answer's shape. */
export const GOOGLE_API = "2026-05-20";
const ours = (tools: Params["tools"] = []) => tools.filter((t) => t.input_schema); // Claude's own web tools have no schema: no one else runs them
const searches = (tools: Params["tools"] = []) => tools.length === 1 && tools[0].name === "web_search"; // the research step, which every company's own search can do

/** The usage in Claude's shape. Every input token not read from the cache is counted as written to it, a quarter dearer:
 * shortcut: Gemini 4 (from 12 Jan 2027) and OpenAI bill cache writes but don't say how many, so the caps err on the safe side. */
const usage = (all: number, cached: number, out: number) => ({ input_tokens: 0, cache_read_input_tokens: cached, cache_creation_input_tokens: Math.max(all - cached, 0), output_tokens: Math.max(out, 1) }); // they bill the input even with nothing written, which price.ts would skip at 0

async function send(get: Get, url: string, headers: Record<string, string>, body: object, signal: AbortSignal) {
  const r = await get(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal });
  const json = await r.json().catch(() => ({}));
  const message: string = json?.error?.message ?? `status ${r.status}`;
  if (!r.ok) throw Object.assign(new Error(message), { status: r.status === 400 && /api.?key|credential|unauthori[sz]ed/i.test(message) ? 401 : r.status }); // a bad key is no fault of the message: no retry without its pictures
  if (!Number.isFinite(json.usage?.total_input_tokens ?? json.usage?.input_tokens)) throw Object.assign(new Error("an answer without its count"), { status: 502 }); // an answer that can't be costed would pass the caps for free
  return json;
}
/** The stream of Claude's answers shows each part as it comes; here the parts come all at once. */
function shown(a: Answer, watch?: Watch) {
  for (const b of a.content) { watch?.("start", b); watch?.("end", b); }
  return a;
}

export const gemini = (get: Get) => async (key: string, params: object, signal: AbortSignal, watch?: Watch): Promise<Answer> => {
  const p = params as Params, model = modelFor("gemini", p.model);
  const r = await send(get, "https://generativelanguage.googleapis.com/v1beta/interactions", { "x-goog-api-key": key, "api-revision": GOOGLE_API }, {
    model, store: false, system_instruction: p.system.map((s) => s.text).join("\n\n"),
    generation_config: { max_output_tokens: p.max_tokens, thinking_level: "low" },
    ...(searches(p.tools) ? { tools: [{ type: "google_search" }] } : p.tools && { tools: ours(p.tools).map((t) => ({ type: "function", name: t.name, description: t.description, parameters: t.input_schema })) }),
    input: p.messages.map((m) => ({
      type: m.role === "assistant" ? "model_output" : "user_input",
      content: blocks(m.content).flatMap((b): object[] => (b.type === "text" ? [{ type: "text", text: b.text }] : b.type === "image" && b.source ? [{ type: "image", data: b.source.data, mime_type: b.source.media_type }] : [])),
    })),
  }, signal);
  const u = r.usage;
  const listed = (r.steps ?? []).reduce((n: number, s: { type: string; arguments?: { queries?: string[] } }) => n + (s.type === "google_search_call" ? Math.max(s.arguments?.queries?.length ?? 0, 1) : 0), 0);
  const looked = Math.max(listed, (u.grounding_tool_count ?? []).reduce((n: number, g: { count?: number }) => n + (g.count ?? 0), 0)); // the second is what is billed; it can be more than the searches it lists
  const counted = { model, usage: { server_tool_use: { web_search_requests: looked }, ...usage((u.total_input_tokens ?? 0) + (u.total_tool_use_tokens ?? 0), u.total_cached_tokens ?? 0, (u.total_output_tokens ?? 0) + (u.total_thought_tokens ?? 0)) } };
  if (r.status === "failed") throw Object.assign(new Error(r.errors?.[0]?.message ?? "failed"), { status: 500, partial: counted }); // what it used is still booked (qloudy.ts)
  const content: Answer["content"] = (r.steps ?? []).flatMap((s: { type: string; content?: Block[]; id?: string; name?: string; arguments?: object }) =>
    s.type === "model_output" ? (s.content ?? []).filter((c) => c.type === "text").map((c) => ({ type: "text", text: c.text })) : s.type === "function_call" ? [{ type: "tool_use", id: s.id, name: s.name, input: s.arguments ?? {} }] : []);
  return shown({ content, stop_reason: r.status === "incomplete" ? "max_tokens" : content.some((b) => b.type === "tool_use") ? "tool_use" : "end_turn", ...counted }, watch);
};

export const openai = (get: Get) => async (key: string, params: object, signal: AbortSignal, watch?: Watch): Promise<Answer> => {
  const p = params as Params, model = modelFor("openai", p.model);
  const r = await send(get, "https://api.openai.com/v1/responses", { authorization: `Bearer ${key}` }, {
    model, store: false, instructions: p.system.map((s) => s.text).join("\n\n"), max_output_tokens: p.max_tokens, reasoning: { effort: "low" },
    ...(searches(p.tools) ? { tools: [{ type: "web_search", search_context_size: "low" }], max_tool_calls: 2 } : p.tools && { tools: ours(p.tools).map((t) => ({ type: "function", name: t.name, description: t.description, parameters: t.input_schema, strict: false })) }),
    input: p.messages.map((m) => m.role === "assistant"
      ? { role: "assistant", content: blocks(m.content).filter((b) => b.type === "text").map((b) => b.text).join("\n") }
      : { role: "user", content: blocks(m.content).flatMap((b): object[] => (b.type === "text" ? [{ type: "input_text", text: b.text }] : b.type === "image" && b.source ? [{ type: "input_image", image_url: `data:${b.source.media_type};base64,${b.source.data}` }] : [])) }),
  }, signal);
  const u = r.usage, looked = (r.output ?? []).filter((o: { type: string }) => o.type === "web_search_call").length;
  const counted = { model, usage: { server_tool_use: { web_search_requests: looked }, ...usage(u.input_tokens ?? 0, u.input_tokens_details?.cached_tokens ?? 0, u.output_tokens ?? 0) } };
  if (r.status === "failed") throw Object.assign(new Error(r.error?.message ?? "failed"), { status: 500, partial: counted });
  let refused = r.incomplete_details?.reason === "content_filter";
  const content: Answer["content"] = (r.output ?? []).flatMap((o: { type: string; content?: Block[]; call_id?: string; name?: string; arguments?: string }) => {
    if (o.type === "message") return (o.content ?? []).flatMap((c) => (c.type === "refusal" ? ((refused = true), []) : c.type === "output_text" ? [{ type: "text", text: c.text }] : []));
    if (o.type !== "function_call") return [];
    try { return [{ type: "tool_use", id: o.call_id, name: o.name, input: JSON.parse(o.arguments ?? "{}") }]; } catch { return []; } // a call cut off half way is left out, as Claude's would be
  });
  return shown({ content, stop_reason: refused ? "refusal" : r.status === "incomplete" && r.incomplete_details?.reason === "max_output_tokens" ? "max_tokens" : content.some((b) => b.type === "tool_use") ? "tool_use" : "end_turn", ...counted }, watch);
};
