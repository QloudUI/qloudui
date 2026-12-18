// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { community, WAIT, type Keeper } from "./functions/_shared/community";
import { GUILD } from "./functions/_shared/discord";

const ME = "11111111-1111-4111-8111-111111111111", ID = "80351110224678912";
const ENV: Record<string, string> = { DISCORD_BOT_TOKEN: "bot", DISCORD_INVITE: "https://discord.gg/qloudui" };
const post = (token = "good") => new Request("https://x.supabase.co/functions/v1/discord-community", { method: "POST", headers: token ? { authorization: `Bearer ${token}` } : {} });

/** One signed-in person (token "good"), with Discord linked or not; `answer` is what Discord says about them. */
async function run({ linked = true, answer, env = ENV, token }: { linked?: boolean; answer?: () => Promise<Response>; env?: Record<string, string>; token?: string }) {
  const log: string[] = [], ask = vi.fn(answer ?? (async () => new Response("{}", { status: 500 })));
  const admin: Keeper = {
    auth: { getUser: async (jwt) => (jwt === "good" ? { data: { user: { id: ME, identities: linked ? [{ provider: "email", id: ME }, { provider: "discord", id: ID }] : [{ provider: "email", id: ME }] } }, error: null } : { data: { user: null }, error: new Error("bad jwt") }) },
    from: (t) => ({ upsert: async (row) => { log.push(`keep ${t} ${JSON.stringify(row)}`); return { error: null }; }, delete: () => ({ eq: async (c, v) => { log.push(`forget ${t} ${c}=${v}`); return { error: null }; } }) }),
  };
  const res = await community(post(token), admin, (k) => env[k], ask as unknown as typeof fetch, new Map());
  return { status: res.status, body: await res.json(), log, ask };
}
const says = (body: object, status = 200) => async () => new Response(JSON.stringify(body), { status });
const FORGET = [`forget discord_members account=${ME}`];

describe("Who is in the QloudUI Discord", () => {
  it("asks Discord about the linked account, and keeps when it joined", async () => {
    const r = await run({ answer: says({ joined_at: "2026-12-13T09:00:00Z" }) });
    expect(r.body).toEqual({ member: true, joined: "2026-12-13T09:00:00Z", invite: ENV.DISCORD_INVITE });
    expect(r.log).toEqual([`keep discord_members {"account":"${ME}","joined_at":"2026-12-13T09:00:00Z"}`]);
    const [url, init] = r.ask.mock.calls[0] as unknown as [string, { headers: object }];
    expect(url).toBe(`https://discord.com/api/v10/guilds/${GUILD}/members/${ID}`);
    expect(init.headers).toEqual({ authorization: "Bot bot" });
  });

  it("still checks before there's an invite", async () => {
    const r = await run({ env: { DISCORD_BOT_TOKEN: "bot" }, answer: says({ joined_at: "2026-12-13T09:00:00Z" }) });
    expect(r.body).toEqual({ member: true, joined: "2026-12-13T09:00:00Z", invite: "" });
  });

  it("someone who never joined, or left, isn't a member any more and gets the invite", async () => {
    const r = await run({ answer: says({ code: 10007, message: "Unknown Member" }, 404) });
    expect(r.body).toEqual({ member: false, joined: null, invite: ENV.DISCORD_INVITE });
    expect(r.log).toEqual(FORGET);
  });

  it("takes nothing away when Discord's no isn't about the person: a wrong server, a wrong token, too many questions, no answer", async () => {
    for (const answer of [says({ code: 10004, message: "Unknown Guild" }, 404), says({ code: 0 }, 401), says({ code: 50001 }, 403), says({ retry_after: 1 }, 429), async () => new Response("down", { status: 503 }), () => Promise.reject(new Error("timeout"))]) {
      const r = await run({ answer });
      expect([r.status, r.log]).toEqual([502, []]);
    }
  });

  it("forgets the day once Discord is unlinked, without asking Discord", async () => {
    const r = await run({ linked: false });
    expect(r.body.member).toBe(false);
    expect(r.log).toEqual(FORGET);
    expect(r.ask).not.toHaveBeenCalled();
  });

  it("does nothing without the person's own sign-in, or before the bot is set up", async () => {
    for (const token of ["", "forged"]) { const r = await run({ token }); expect([r.status, r.log]).toEqual([401, []]); }
    const r = await run({ env: {} });
    expect([r.status, r.log]).toEqual([503, []]);
    expect(r.ask).not.toHaveBeenCalled();
  });
});

it("asks Discord once every few seconds per account at most (audit B-14)", async () => {
  const ask = vi.fn(async () => new Response(JSON.stringify({ joined_at: "2026-12-13T09:00:00Z" })));
  const admin: Keeper = { auth: { getUser: async () => ({ data: { user: { id: ME, identities: [{ provider: "discord", id: ID }] } }, error: null }) }, from: () => ({ upsert: async () => ({ error: null }), delete: () => ({ eq: async () => ({ error: null }) }) }) };
  const asked = new Map<string, number>(), at = (ms: number) => community(post(), admin, (k) => ENV[k], ask as unknown as typeof fetch, asked, () => ms);
  expect((await at(0)).status).toBe(200);
  expect((await at(WAIT - 1)).status).toBe(429);
  expect((await at(WAIT)).status).toBe(200);
  expect(ask).toHaveBeenCalledTimes(2);
});
