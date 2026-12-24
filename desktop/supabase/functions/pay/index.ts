// Runs on Supabase (Deno). Deploy: supabase functions deploy pay --no-verify-jwt (the function checks the sign-in, or Stripe's signature, itself).
// Needs the secrets STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET and STRIPE_PRICE_ID (README, Payments). Without them buying is closed.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { pay, type Till } from "../_shared/pay.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve((req) => pay(req, admin as unknown as Till, env));
