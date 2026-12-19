// Runs on Supabase (Deno). Deploy: supabase functions deploy qloudy --no-verify-jwt (the function checks the token itself).
import Anthropic from "npm:@anthropic-ai/sdk@1.20.0";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { gemini, openai, providerOf } from "../_shared/providers.ts";
import { qloudy, type Answer, type Desk, type Watch } from "../_shared/qloudy.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
// qloudy() says when time is up, so a second try and the links fit inside it too
const claude = async (apiKey: string, params: object, signal: AbortSignal, watch?: Watch) => {
  const { messages } = new Anthropic({ apiKey, maxRetries: 1, timeout: 125_000 }).beta;
  if (!watch) return await messages.create(params as never, { signal }) as unknown as Answer;
  const live = messages.stream(params as never, { signal });
  let seen: Answer["usage"]; // what the stream reported so far, so an answer cut off half way is still counted
  live.on("streamEvent", (e) => {
    if (e.type === "content_block_start") watch("start", e.content_block as never);
    if (e.type === "message_start") seen = { ...e.message.usage } as never;
    if (e.type === "message_delta" && seen) seen = { ...seen, output_tokens: e.usage.output_tokens } as never;
  });
  live.on("contentBlock", (b) => watch("end", b as never));
  try { return await live.finalMessage() as unknown as Answer; } catch (e) { throw Object.assign(e as object, { partial: { usage: seen } }); }
};
const ask = { anthropic: claude, gemini: gemini(fetch), openai: openai(fetch) }[providerOf(env) ?? "anthropic"]; // with an unknown name there is no key, so this is never called; QLOUDY_PROVIDER picks whose model answers
Deno.serve((req) => qloudy(req, admin as unknown as Desk, env, ask));
