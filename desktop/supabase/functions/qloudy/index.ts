// Runs on Supabase (Deno). Deploy: supabase functions deploy qloudy --no-verify-jwt (the function checks the token itself).
import Anthropic from "npm:@anthropic-ai/sdk@1.20.0";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { qloudy, type Answer, type Desk, type Watch } from "../_shared/qloudy.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
// qloudy() says when time is up, so a second try and the links fit inside it too
const claude = async (apiKey: string, params: object, signal: AbortSignal, watch?: Watch) => {
  const { messages } = new Anthropic({ apiKey, maxRetries: 1, timeout: 125_000 }).beta;
  if (!watch) return await messages.create(params as never, { signal }) as unknown as Answer;
  const live = messages.stream(params as never, { signal });
  live.on("streamEvent", (e) => { if (e.type === "content_block_start") watch("start", e.content_block as never); });
  live.on("contentBlock", (b) => watch("end", b as never));
  return await live.finalMessage() as unknown as Answer;
};
Deno.serve((req) => qloudy(req, admin as unknown as Desk, env, claude));
