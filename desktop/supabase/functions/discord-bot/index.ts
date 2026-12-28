// Runs on Supabase (Deno). Deploy: supabase functions deploy discord-bot --no-verify-jwt (Discord signs its requests, and the function checks that).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { secretKey } from "../_shared/account.ts";
import { bot } from "../_shared/bot.ts";
import type { State, Store, Theme } from "../_shared/bot-parts.ts";

const env = (k: string) => Deno.env.get(k), options = { auth: { persistSession: false, autoRefreshToken: false } };
const openKey = () => { try { const k = JSON.parse(env("SUPABASE_PUBLISHABLE_KEYS") ?? "{}").default; if (typeof k === "string" && k) return k; } catch { /* not set */ } return env("SUPABASE_ANON_KEY")!; };
// anyone: sees only what the Marketplace shows everyone
const admin = createClient(env("SUPABASE_URL")!, secretKey(env), options), anyone = createClient(env("SUPABASE_URL")!, openKey(), options);
const good = <T>({ data, error }: { data: T; error: { message: string } | null }) => { if (error) throw new Error(error.message); return data; };

const store: Store = {
  turn: async () => good(await admin.from("discord_bot").update({ turn_at: new Date().toISOString() }).lt("turn_at", new Date(Date.now() - 50_000).toISOString()).select("setup, members, themes_at").maybeSingle()) as State | null,
  save: async (s) => { good(await admin.from("discord_bot").update(s).eq("one", true)); },
  left: async (ids) => { good(await admin.rpc("discord_left", { ids })); },
  reward: async (discord_id, title, about) => good(await admin.rpc("give_reward", { discord_id, title, about })) as string | null,
  themes: async ({ id, name, after }) => {
    const q = anyone.from("themes").select("id, name, picture, published_at, profiles(username)").order("published_at", { ascending: !!after }).limit(5);
    return good(await (id ? q.eq("id", id) : name ? q.ilike("name", `%${name.replace(/[\\%_]/g, "\\$&")}%`) : q.gt("published_at", after!))) as unknown as Theme[];
  },
};
// the app's public key, from its General Information page at discord.com/developers: not a secret, it only checks that Discord signed something
const key = "a1f8409edbc0c545690c2dc6e3e70f18e78b41cc421f8ff1fac0a78a556efeca";
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };
Deno.serve((req) => bot(req, { key, env, ask: fetch, store, later: (p) => EdgeRuntime.waitUntil(p), pause: (ms) => new Promise((r) => setTimeout(r, ms)) }));
