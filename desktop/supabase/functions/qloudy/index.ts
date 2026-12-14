// Runs on Supabase (Deno). Deploy: supabase functions deploy qloudy --no-verify-jwt (the function checks the token itself).
import Anthropic from "npm:@anthropic-ai/sdk@1.20.0";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { qloudy, type Answer, type Desk } from "../_shared/qloudy.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
// two tries of 55 seconds fit inside the 150 a function may take
const claude = (apiKey: string, params: object) => new Anthropic({ apiKey, maxRetries: 1, timeout: 55_000 }).beta.messages.create(params as never) as unknown as Promise<Answer>;
Deno.serve((req) => qloudy(req, admin as unknown as Desk, env, claude));
