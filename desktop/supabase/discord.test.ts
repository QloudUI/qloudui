import { describe, expect, it, vi } from "vitest";
import { GUILD, member } from "./functions/_shared/discord";

const req = (jwt = "t") => new Request("https://x/functions/v1/discord-member", { method: "POST", headers: { authorization: `Bearer ${jwt}` } });
const user = (identities: unknown[]) => async () => ({ data: { user: { identities } }, error: null }) as never;
const discord = [{ provider: "discord", identity_data: { provider_id: "123456789012345678" } }];
const answer = (status: number) => vi.fn(async () => new Response("{}", { status })) as unknown as typeof fetch;

describe("discord-member", () => {
  it("asks Discord about the asker's own Discord ID in the QloudUI server", async () => {
    const get = answer(200);
    const r = await member(req(), user(discord), "bot", get);
    expect(await r.json()).toEqual({ member: true });
    expect(get).toHaveBeenCalledWith(`https://discord.com/api/v10/guilds/${GUILD}/members/123456789012345678`, { headers: { authorization: "Bot bot" } });
  });
  it("says not a member when Discord answers 404, and when no Discord is linked", async () => {
    expect(await (await member(req(), user(discord), "bot", answer(404))).json()).toEqual({ member: false });
    const get = answer(200);
    expect(await (await member(req(), user([{ provider: "email" }]), "bot", get)).json()).toEqual({ member: false });
    expect(get).not.toHaveBeenCalled();
  });
  it("refuses without a sign-in token, and fails closed when the bot isn't set up or Discord errs", async () => {
    expect((await member(new Request("https://x", { method: "POST" }), user(discord), "bot", answer(200))).status).toBe(401);
    expect((await member(req(), user(discord), undefined, answer(200))).status).toBe(503);
    expect((await member(req(), user(discord), "bot", answer(500))).status).toBe(502);
  });
});
