/*
 * Is the person asking in the QloudUI Discord server? Their Profile shows Discord as connected only if so.
 * The bot only sits in the server: this asks Discord's API at the moment of asking, so leaving the server shows up too,
 * and nothing has to run all day. The bot's token stays on the server (DISCORD_BOT_TOKEN); the answer is about the asker alone.
 */
import { CORS } from "./account.ts";

export const GUILD = "1581676380712599604"; // the QloudUI Discord server
type Identity = { provider: string; id?: string; identity_data?: { provider_id?: string; sub?: string } };
type GetUser = (jwt: string) => Promise<{ data: { user: { identities?: Identity[] } | null }; error: unknown }>;

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });

export async function member(req: Request, getUser: GetUser, token: string | undefined, get: typeof fetch = fetch): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply({ error: "Sign in first." }, 401);
  const { data, error } = await getUser(jwt);
  if (error || !data?.user) return reply({ error: "Sign in again." }, 401);
  const d = data.user.identities?.find((i) => i.provider === "discord");
  const id = d?.identity_data?.provider_id ?? d?.identity_data?.sub ?? d?.id;
  if (!id) return reply({ member: false }); // no Discord linked
  if (!/^\d{5,25}$/.test(id)) return reply({ error: "That Discord ID looks wrong." }, 500);
  if (!token) return reply({ error: "The Discord bot isn't set up yet." }, 503);
  const r = await get(`https://discord.com/api/v10/guilds/${GUILD}/members/${id}`, { headers: { authorization: `Bot ${token}` } });
  if (r.ok) return reply({ member: true });
  if (r.status === 404) return reply({ member: false });
  return reply({ error: "Discord didn't answer." }, 502);
}
