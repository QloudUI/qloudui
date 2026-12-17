// Runs on Supabase (Deno). Deploy: supabase functions deploy picture --no-verify-jwt (the function checks the token itself).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { picture, type Vault } from "../_shared/picture.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve((req) => picture(req, admin as unknown as Vault, env));
