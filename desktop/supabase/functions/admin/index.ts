// Runs on Supabase (Deno). Deploy: supabase functions deploy admin --no-verify-jwt (the function checks the token and the role itself).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { admin, type Keeper } from "../_shared/admin.ts";

const env = (k: string) => Deno.env.get(k);
const db = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve((req) => admin(req, db as unknown as Keeper, env));
