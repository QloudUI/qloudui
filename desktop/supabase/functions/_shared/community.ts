import { CORS } from "./account.ts";
import { GUILD } from "./discord.ts";

/*
 * Is this person in the QloudUI Discord server right now? Only Discord knows, and it only tells a bot that's in the server, so this
 * runs here: the bot's token never reaches the app, and the app can't claim a membership it doesn't have. The answer is kept in
 * discord_members, which is what other people's view of the badge reads (profile_of).
 * shortcut: someone who leaves keeps the badge in other people's view until they open their own Profile; recheck on a schedule if that ever matters.
 */
type Res<T> = Promise<{ data: T; error: unknown }>;
export type Keeper = {
  auth: { getUser(jwt: string): Res<{ user: { id: string; identities?: { provider: string; id?: string; identity_data?: { provider_id?: string } }[] } | null }> };
  from(table: string): { upsert(row: object): PromiseLike<{ error: unknown }>; delete(): { eq(c: string, v: string): PromiseLike<{ error: unknown }> } };
};

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });

// when each account last made this ask Discord, so one account can't spend the bot's Discord rate limit
// shortcut: kept per running copy of the function only; move it to a table if Discord's limit is still reached
const ASKED = new Map<string, number>();
export const WAIT = 10_000;

export async function community(req: Request, admin: Keeper, env: (k: string) => string | undefined, ask: typeof fetch = fetch, asked = ASKED, now = Date.now): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply({ error: "Sign in first." }, 401);
  const { data, error } = await admin.auth.getUser(jwt);
  if (error || !data?.user) return reply({ error: "Sign in again." }, 401);
  const me = data.user, d = me.identities?.find((i) => i.provider === "discord"), discord = d?.identity_data?.provider_id ?? d?.id;
  const out = () => admin.from("discord_members").delete().eq("account", me.id);

  const invite = env("DISCORD_INVITE") ?? ""; // empty until someone makes one: the check still works, and the app says the invite is coming
  if (!discord) return (await out()).error ? reply({ error: "Couldn't save that." }, 500) : reply({ member: false, joined: null, invite });
  const bot = env("DISCORD_BOT_TOKEN");
  if (!bot) return reply({ error: "The Discord bot isn't set up." }, 503);

  const at = now();
  if (at - (asked.get(me.id) ?? -Infinity) < WAIT) return reply({ error: "Asked a moment ago. Try again in a few seconds." }, 429);
  if (asked.size > 10_000) asked.clear();
  asked.set(me.id, at);
  const r = await ask(`https://discord.com/api/v10/guilds/${GUILD}/members/${encodeURIComponent(discord)}`, { headers: { authorization: `Bot ${bot}` }, signal: AbortSignal.timeout(5000) }).catch(() => null);
  const said = (await r?.json().catch(() => null)) as { joined_at?: string | null; code?: number } | null | undefined;
  if (r?.ok && said?.joined_at) {
    const kept = await admin.from("discord_members").upsert({ account: me.id, joined_at: said.joined_at });
    return kept.error ? reply({ error: "Couldn't save that." }, 500) : reply({ member: true, joined: said.joined_at, invite });
  }
  // 10007 unknown member, 10013 unknown user. Any other no (a wrong token or server, Discord being down) says nothing about the person, so it takes nothing away
  if (r?.status === 404 && (said?.code === 10007 || said?.code === 10013)) return (await out()).error ? reply({ error: "Couldn't save that." }, 500) : reply({ member: false, joined: null, invite });
  return reply({ error: "Discord didn't answer." }, 502);
}
