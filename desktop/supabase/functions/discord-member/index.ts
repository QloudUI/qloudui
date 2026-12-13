// Runs on Supabase (Deno). Deploy: supabase functions deploy discord-member --no-verify-jwt (the function checks the token itself).
// Needs the secret DISCORD_BOT_TOKEN, and the bot added to the QloudUI Discord server.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { member } from "../_shared/discord.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey((k) => Deno.env.get(k)), { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve((req) => member(req, (jwt) => admin.auth.getUser(jwt), Deno.env.get("DISCORD_BOT_TOKEN")));
