// Runs on Supabase (Deno). Deploy: supabase functions deploy delete-account --no-verify-jwt (the function checks the token itself).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { handle, secretKey, type Admin } from "../_shared/account.ts";
import { stopPaying, type Till } from "../_shared/pay.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve((req) => handle(req, admin as unknown as Admin, "delete", (id) => stopPaying(id, admin as unknown as Till, env)));
