// Runs on Supabase (Deno). Deploy: npm run checker, then supabase functions deploy check-submission --no-verify-jwt (the function checks the token itself).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { submission, type Admin, type Check } from "../_shared/submission.ts";
import { checkSubmission } from "../_shared/checker.js";
import { draw } from "./draw.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey((k) => Deno.env.get(k)), { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve((req) => submission(req, admin as unknown as Admin, checkSubmission as Check, draw));
