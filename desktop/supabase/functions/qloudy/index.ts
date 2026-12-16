// Runs on Supabase (Deno). Deploy: supabase functions deploy qloudy --no-verify-jwt (the function checks the token itself).
import Anthropic from "npm:@anthropic-ai/sdk@1.20.0";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { qloudy, type Answer, type Desk } from "../_shared/qloudy.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
// qloudy() says when time is up, so a second try and the links fit inside it too
const claude = (apiKey: string, params: object, signal: AbortSignal) => new Anthropic({ apiKey, maxRetries: 1, timeout: 125_000 }).beta.messages.create(params as never, { signal }) as unknown as Promise<Answer>;
Deno.serve((req) => qloudy(req, admin as unknown as Desk, env, claude));
