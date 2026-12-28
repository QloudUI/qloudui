// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { bot } from "./functions/_shared/bot";
import { COMMANDS, FAQ, PLACE, type On, type State, type Store, type Theme } from "./functions/_shared/bot-parts";
import { GUILD } from "./functions/_shared/discord";
import sql from "./migrations/20261217120000_discord_bot.sql?raw";

const APP = "900000000000000001", ANN = "900000000000000002", BOB = "900000000000000003", MEMBER = "0", STAFF = "8";
const THEME: Theme = { id: "11111111-1111-4111-8111-111111111111", name: "Rainy Night", picture: "a/b.jpg", published_at: "2026-12-17T10:00:00Z", profiles: { username: "ann" } };
let keys: CryptoKeyPair, hex = "";
beforeAll(async () => {
  keys = (await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"])) as CryptoKeyPair;
  hex = Buffer.from(await crypto.subtle.exportKey("raw", keys.publicKey)).toString("hex");
});

type Sent = { method: string; path: string; body: any };
let sent: Sent[], says: Record<string, unknown>, jobs: Promise<unknown>[], state: State | null, saved: Partial<State>[], gone: string[][], market: Theme[], given: string | null, waits: number[];
const calls = (method: string, part: string) => sent.filter((s) => s.method === method && s.path.includes(part));
const posted = (channel: string) => sent.filter((s) => s.method === "POST" && s.path === `/channels/${channel}/messages`).map((s) => s.body);

beforeEach(() => {
  sent = []; jobs = []; waits = []; saved = []; gone = []; market = [THEME]; given = "reward-id";
  state = { setup: null, members: [ANN, BOB], themes_at: "2026-12-17T09:00:00Z" };
  says = { "GET /applications/@me": { id: APP, flags: 0 }, "GET /guilds/members": [{ user: { id: ANN } }, { user: { id: BOB } }] };
});
/** Discord, played by `says`: an answer by "METHOD /path", a number for a refusal with that status, and {id} for the rest. */
const ask = (async (url: string, init: RequestInit = {}) => {
  const path = url.replace("https://discord.com/api/v10", ""), method = init.method ?? "GET", body = init.body ? JSON.parse(String(init.body)) : undefined;
  sent.push({ method, path, body });
  const key = `${method} ${path.split("?")[0].replace(`/guilds/${GUILD}/members`, "/guilds/members")}`, a = says[key];
  if (Array.isArray(a) && typeof a[0] === "number") says[key] = a[1]; // [429, then this]
  if (Array.isArray(a) && a[0] === 429) return new Response(JSON.stringify({ retry_after: 0.5 }), { status: 429 });
  if (a instanceof Uint8Array) return new Response(a.slice());
  if (a === "down") throw new TypeError(`error sending request for url (${url})`);
  if (typeof a === "number") return new Response(JSON.stringify({ message: "no" }), { status: a });
  return method === "PUT" || method === "DELETE" ? new Response(null, { status: 204 }) : new Response(JSON.stringify(a ?? (path.includes("messages?") ? [] : path.endsWith("/threads/active") ? { threads: [] } : { id: "1234567890123" })), { status: 200 });
}) as unknown as typeof fetch;
const store: Store = {
  turn: async () => { const s = state; state = null; return s; },
  save: async (s) => void saved.push(s),
  left: async (ids) => void gone.push(ids),
  reward: async () => given,
  themes: async (by) => market.filter((t) => (by.id ? t.id === by.id : by.name ? t.name.toLowerCase().includes(by.name.toLowerCase()) : t.published_at > by.after!)),
};
const on = (env: Record<string, string> = { DISCORD_BOT_TOKEN: "t", SUPABASE_URL: "https://x.supabase.co" }): On => ({ key: hex, env: (k) => env[k], ask, store, later: (p) => void jobs.push(p), pause: async (ms) => void waits.push(ms) });
const settle = async () => { for (let i = 0; i < jobs.length; i++) await jobs[i]; };

async function send(body: object, { at = String(Math.floor(Date.now() / 1000)), forged = false, bare = false } = {}) {
  const text = JSON.stringify(body), sig = Buffer.from(await crypto.subtle.sign("Ed25519", keys.privateKey, new TextEncoder().encode(at + text))).toString("hex");
  const headers: Record<string, string> = bare ? {} : { "x-signature-ed25519": forged ? sig.replace(/^../, (h) => (h === "00" ? "11" : "00")) : sig, "x-signature-timestamp": at };
  return bot(new Request("https://x.supabase.co/functions/v1/discord-bot", { method: "POST", headers, body: text }), on());
}
/** Someone uses the bot. Gives what they see at once, and after the work is done. */
async function use(type: number, data: object, { permissions = MEMBER, guild = GUILD, ...more }: { permissions?: string; guild?: string; message?: object } = {}) {
  const r = await (await send({ id: "1", type, application_id: APP, token: "tok", guild_id: guild, channel_id: "777", member: { permissions, user: { id: ANN, username: "ann" } }, data, ...more })).json();
  await settle();
  return { ...r, then: calls("PATCH", "/webhooks/").at(-1)?.body.content as string | undefined };
}
const command = (name: string, options: Record<string, string | number> = {}, as = MEMBER, resolved?: object) => use(2, { name, options: Object.entries(options).map(([n, value]) => ({ name: n, value })), resolved }, { permissions: as });
const submit = (id: string, values: Record<string, string>) => use(5, { custom_id: id, components: Object.entries(values).map(([custom_id, value]) => ({ type: 18, component: { type: 4, custom_id, value } })) });
const bob = { users: { [BOB]: { id: BOB, username: "bob" } }, members: { [BOB]: { permissions: "0" } } };

describe("who the bot listens to", () => {
  it("answers Discord's ping, and refuses anything Discord didn't sign", async () => {
    expect(await (await send({ type: 1 })).json()).toEqual({ type: 1 });
    expect((await send({ type: 1 }, { forged: true })).status).toBe(401);
    expect((await send({ type: 1 }, { bare: true })).status).toBe(401);
    expect((await send({ type: 1 }, { at: String(Math.floor(Date.now() / 1000) - 3600) })).status).toBe(401); // an old one, sent again
  });
  it("only works in the QloudUI server", async () => {
    expect((await use(2, { name: "help" }, { guild: "1" })).data.content).toMatch(/only works in the QloudUI server/);
  });
  it("says so when the token isn't there", async () => {
    expect((await bot(new Request("https://x.supabase.co/functions/v1/discord-bot", { method: "POST", body: "{}" }), on({}))).status).toBe(503);
  });
});

describe("for members", () => {
  it("has commands Discord accepts, and an answer for every question", async () => {
    for (const c of COMMANDS) {
      if (c.type !== 3) { expect(c.name).toMatch(/^[a-z-]{1,32}$/); expect(c.description!.length).toBeLessThanOrEqual(100); }
      expect((c.options ?? []).map((o) => o.required ?? false)).toEqual([...(c.options ?? [])].map((o) => o.required ?? false).sort((a, b) => Number(b) - Number(a))); // required ones first
    }
    expect(FAQ.length).toBeLessThanOrEqual(25);
    for (const f of FAQ) {
      const r = await command("faq", { question: f.id });
      expect(r).toMatchObject({ type: 4, data: { allowed_mentions: { parse: [] } } });
      expect(r.data.content).toContain(f.say);
      expect(r.data.flags).toBe(64);
      expect((await command("faq", { question: f.id }, STAFF)).data.flags).toBeUndefined(); // everyone can read the team's answer
    }
  });
  it("finds a theme with its picture and link, or says there's none, only to the person who asked", async () => {
    const r = await command("theme", { name: "rainy" });
    expect(r).toMatchObject({ type: 5, data: { flags: 64 } }); // its name and picture are a stranger's
    expect(calls("PATCH", "/webhooks/")[0].body.embeds[0]).toMatchObject({ title: "Rainy Night", url: `https://qloudui.com/app/#/market/theme/${THEME.id}`, image: { url: "https://x.supabase.co/storage/v1/object/public/themes/a/b.jpg" } });
    expect((await command("theme", { name: "zzz" })).then).toMatch(/No theme/);
  });
  it("sends a bug to the team only, since Discord's AutoMod doesn't read what bots post", async () => {
    expect(await command("bug")).toMatchObject({ type: 9, data: { custom_id: "bug" } });
    const r = await submit("bug", { what: "The dock\nis gone @everyone", system: "Windows 11", steps: "" });
    expect(r).toMatchObject({ type: 5, data: { flags: 64 }, then: expect.stringMatching(/Thank you/) });
    expect(sent.filter((s) => s.method === "POST").map((s) => s.path)).toEqual([`/channels/${PLACE.log}/messages`]);
    const [card] = posted(PLACE.log);
    expect(card.allowed_mentions).toEqual({ parse: [] });
    expect(card.embeds[0].fields.map((f: { name: string }) => f.name)).toEqual(["What happened", "System", "From"]); // the empty one is left out
    expect(card.components[0].components[0].custom_id).toBe("post:bug");
  });
  it("stops after three in ten minutes", async () => {
    const mine = { timestamp: new Date().toISOString(), embeds: [{ footer: { text: `from ${ANN}` } }] }, old = { ...mine, timestamp: "2026-01-01T00:00:00Z" };
    says[`GET /channels/${PLACE.log}/messages`] = [mine, mine, old];
    await submit("suggest", { title: "a", idea: "b" });
    expect(posted(PLACE.log)).toHaveLength(1);
    says[`GET /channels/${PLACE.log}/messages`] = [mine, mine, mine];
    for (const form of ["suggest", "private"]) expect((await submit(form, { title: "a", idea: "b", what: "c" })).then).toMatch(/few minutes/);
    expect(sent.filter((s) => s.method === "POST")).toHaveLength(1);
  });
  it("opens one private thread with the team, not two", async () => {
    const r = await submit("private", { what: "My account is stuck" });
    const t = calls("POST", `/channels/${PLACE.contact}/threads`)[0].body;
    expect(t).toMatchObject({ type: 12, invitable: false, name: `help-ann-${ANN}` });
    expect(posted("1234567890123")[0].components[0].components[0].custom_id).toBe("close");
    expect(JSON.stringify(posted(PLACE.log))).not.toContain("stuck"); // the team's log says there is one, not what it says
    expect(r.then).toContain("<#1234567890123>");
    says[`GET /guilds/${GUILD}/threads/active`] = { threads: [{ id: "554", name: `help-ann-${BOB}`, parent_id: PLACE.contact }, { id: "555", name: `help-oldname-${ANN}`, parent_id: PLACE.contact }] };
    expect((await submit("private", { what: "again" })).then).toContain("<#555>");
    expect(JSON.stringify(posted("555"))).toContain("again"); // a new question is never lost
    expect(posted(PLACE.log)).toHaveLength(2);
    expect(calls("PUT", `/channels/555/thread-members/${ANN}`)).toHaveLength(1); // they may have left it
    expect(calls("POST", `/channels/${PLACE.contact}/threads`)).toHaveLength(1);
  });
  it("closes a private thread", async () => {
    const r = await use(3, { custom_id: "close" });
    expect(r.data.content).toContain(`<@${ANN}>`);
    expect(calls("PATCH", "/channels/777")[0].body).toEqual({ archived: true, locked: true });
  });
  it("hands a reported message to the team, and nobody else sees who reported it", async () => {
    const r = await use(2, { name: "Report to the team", type: 3, target_id: "42", resolved: { messages: { 42: { id: "42", channel_id: "777", content: "bad words", author: { id: BOB, username: "bob" } } } } });
    expect(r.data.flags).toBe(64);
    expect(JSON.stringify(posted(PLACE.log)[0])).toContain(`https://discord.com/channels/${GUILD}/777/42`);
    expect(sent.filter((s) => s.method === "POST" && !s.path.includes(PLACE.log))).toEqual([]);
  });
  it("says it didn't work when Discord says no, instead of hanging", async () => {
    for (const no of [500, "down"]) {
      says[`POST /channels/${PLACE.log}/messages`] = no;
      expect((await submit("bug", { what: "a", system: "b", steps: "" })).then).toMatch(/didn't work/);
    }
  });
});

describe("when Discord is slow", () => {
  it("waits as long as Discord asks, and tries once more", async () => {
    says[`POST /channels/${PLACE.log}/messages`] = [429, { id: "1" }];
    expect((await submit("bug", { what: "a", system: "b", steps: "" })).then).toMatch(/Thank you/);
    expect(waits).toEqual([500]);
  });
  it("tries an answer again, and keeps the answer's key out of the logs", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    says[`PATCH /webhooks/${APP}/tok/messages/@original`] = "down";
    await command("theme", { name: "rainy" });
    expect(calls("PATCH", "/webhooks/")).toHaveLength(2);
    expect(logged.mock.calls.flat().map(String).join()).not.toContain("tok");
    logged.mockRestore();
  });
});

describe("for the team", () => {
  it("is closed to members, whatever Discord's own settings say", async () => {
    for (const [c, o] of [["warn", { member: BOB, reason: "x" }], ["warnings", { member: BOB }], ["clear", { count: 5 }], ["reward", { member: BOB, title: "x" }]] as const) expect((await command(c, { ...o }, MEMBER, bob)).data.content).toMatch(/only for the team/);
    expect((await use(3, { custom_id: `share:${THEME.id}` })).data.content).toMatch(/only for the team/);
    expect((await use(3, { custom_id: "post:bug" }, { message: { embeds: [{ title: "x" }] } })).data.content).toMatch(/only for the team/);
    expect(sent.filter((s) => s.method !== "GET")).toEqual([]);
  });
  it("warns someone in a message, keeps it in the log and counts the earlier ones", async () => {
    says[`GET /channels/${PLACE.log}/messages`] = [{ id: "9", timestamp: "2026-12-01T00:00:00Z", embeds: [{ footer: { text: `warning ${BOB}` }, fields: [{ name: "Reason", value: "ads" }] }] }, { id: "8", timestamp: "2026-12-01T00:00:00Z", embeds: [{ footer: { text: `warning ${ANN}` } }] }];
    const r = await command("warn", { member: BOB, reason: "spam" }, STAFF, bob);
    expect(posted(PLACE.log)[0].embeds[0].footer.text).toBe(`warning ${BOB}`);
    expect(posted("1234567890123")[0].content).toContain("spam"); // the direct message
    expect(r.then).toMatch(/warning 2/);
    expect((await command("warnings", { member: BOB }, STAFF, bob)).then).toContain("ads");
    says[`GET /channels/${PLACE.log}/messages`] = [];
    expect((await command("warnings", { member: BOB }, STAFF, bob)).then).toMatch(/no warnings in the newest 500/);
  });
  it("says when the message couldn't reach them, and never warns the team or a bot", async () => {
    says["POST /users/@me/channels"] = 403;
    expect((await command("warn", { member: BOB, reason: "spam" }, STAFF, bob)).then).toMatch(/direct messages are closed/);
    expect((await command("warn", { member: BOB, reason: "x" }, STAFF, { ...bob, members: { [BOB]: { permissions: "8" } } })).data.content).toMatch(/team/);
    expect((await command("warn", { member: BOB, reason: "x" }, STAFF, { ...bob, users: { [BOB]: { id: BOB, username: "b", bot: true } } })).data.content).toMatch(/bot/);
  });
  it("clears messages, but not pinned or old ones, and says so in the log", async () => {
    const id = (ms: number) => String((BigInt(ms) - 1420070400000n) << 22n), now = Date.now();
    const a = id(now - 1000), b = id(now - 2000), pinned = id(now - 3000), old = id(now - 15 * 86_400_000);
    says["GET /channels/777/messages"] = [{ id: a }, { id: b }, { id: pinned, pinned: true }, { id: old }];
    expect((await command("clear", { count: 10 }, STAFF)).then).toMatch(/2 messages/);
    expect(calls("POST", "/channels/777/messages/bulk-delete")[0].body).toEqual({ messages: [a, b] });
    expect(posted(PLACE.log)).toHaveLength(1);
    says["GET /channels/777/messages"] = [{ id: a }]; // Discord's bulk delete needs two
    await command("clear", { count: 1 }, STAFF);
    expect(calls("DELETE", `/channels/777/messages/${a}`)).toHaveLength(1);
  });
  it("gives a badge for the profile, or says they haven't linked Discord", async () => {
    expect((await command("reward", { member: BOB, title: "Beta tester" }, STAFF, bob)).then).toMatch(/Beta tester/);
    given = null;
    expect((await command("reward", { member: BOB, title: "Beta tester" }, STAFF, bob)).then).toMatch(/hasn't linked/);
  });
  it("posts a bug or an idea once the team says yes, with its thread and votes, and its writer in it", async () => {
    const press = (kind: string, embed: object) => use(3, { custom_id: `post:${kind}` }, { permissions: STAFF, message: { embeds: [{ type: "rich", footer: { text: `from ${BOB}` }, ...embed }] } });
    expect(await press("suggest", { title: "More docks", fields: [{ name: "The idea", value: "Please" }] })).toMatchObject({ type: 7, data: { components: [] } });
    expect(posted(PLACE.ideas)[0].embeds[0]).toMatchObject({ title: "More docks", fields: [{ value: "Please" }] });
    expect(calls("PUT", "/reactions/").map((s) => decodeURIComponent(s.path.split("/reactions/")[1]))).toEqual(["👍/@me", "👎/@me"]);
    expect(calls("PUT", `/channels/1234567890123/thread-members/${BOB}`)).toHaveLength(1);
    const bug = { title: "Bug report", fields: [{ name: "What happened", value: "The dock\nis gone" }] };
    await press("bug", bug);
    expect(calls("POST", `/channels/${PLACE.bugs}/messages/1234567890123/threads`)[0].body.name).toBe("The dock is gone");
    sent = [];
    says[`POST /channels/${PLACE.bugs}/messages/1234567890123/threads`] = 403;
    expect((await press("bug", bug)).then).toBeUndefined(); // it's public, so the button stays away
    says[`POST /channels/${PLACE.bugs}/messages`] = 500;
    expect((await press("bug", bug)).then).toMatch(/didn't work/);
    expect(calls("PATCH", "/webhooks/")[0].body.components[0].components[0].custom_id).toBe("post:bug");
  });
  it("shares a new theme once the team says yes, unless it's gone from the Marketplace", async () => {
    const button = { custom_id: `share:${THEME.id}` }, r = await use(3, button, { permissions: STAFF, message: { id: "5" } });
    expect(r).toMatchObject({ type: 7, data: { components: [] } });
    expect(posted(PLACE.newThemes)[0].embeds[0].title).toBe("Rainy Night");
    market = [];
    expect((await use(3, button, { permissions: STAFF, message: { id: "5" } })).then).toMatch(/isn't in the Marketplace/);
    expect(posted(PLACE.newThemes)).toHaveLength(1);
  });
});

describe("every minute", () => {
  const tick = async () => { const r = await bot(new Request("https://x.supabase.co/functions/v1/discord-bot/tick", { method: "POST" }), on()); await settle(); return r.status; };
  it("sets itself up once: its commands, its address, the member list and the buttons", async () => {
    expect(await tick()).toBe(204);
    expect(calls("PUT", `/applications/${APP}/guilds/${GUILD}/commands`)[0].body).toHaveLength(COMMANDS.length);
    expect(calls("PATCH", "/applications/@me")[0].body).toMatchObject({ interactions_endpoint_url: "https://x.supabase.co/functions/v1/discord-bot", flags: 1 << 15 });
    expect(posted(PLACE.contact)[0].components[0].components.map((b: { custom_id: string }) => b.custom_id)).toEqual(["bug", "suggest", "private"]);
    const { setup } = saved.find((s) => s.setup)!;
    sent = []; state = { setup: setup!, members: [ANN, BOB], themes_at: THEME.published_at };
    await tick();
    expect(sent.filter((s) => s.method !== "GET")).toEqual([]);
  });
  it("changes its own buttons instead of posting them again", async () => {
    says[`GET /channels/${PLACE.contact}/messages`] = [{ id: "66", author: { id: APP }, components: [{}] }];
    await tick();
    expect(posted(PLACE.contact)).toEqual([]);
    expect(calls("PATCH", `/channels/${PLACE.contact}/messages/66`)).toHaveLength(1);
  });
  it("takes the server's picture once, if it has none", async () => {
    Object.assign(says, { [`GET /guilds/${GUILD}`]: { icon: "abc" }, [`GET https://cdn.discordapp.com/icons/${GUILD}/abc.png`]: new Uint8Array([1, 2, 3]) });
    await tick();
    expect(calls("PATCH", "/users/@me")[0].body).toEqual({ avatar: "data:image/png;base64,AQID" });
    expect(calls("PATCH", "/applications/@me")[1].body).toMatchObject({ icon: "data:image/png;base64,AQID" });
    sent = []; state = { setup: null, members: [ANN, BOB], themes_at: "2026-12-17T09:00:00Z" }; says["GET /applications/@me"] = { id: APP, flags: 0, icon: "abc" };
    await tick();
    expect(calls("PATCH", "/users/@me")).toEqual([]);
  });
  it("does nothing when it isn't its turn, so anyone may call it", async () => {
    state = null;
    expect(await tick()).toBe(204);
    expect(sent).toEqual([]);
  });
  it("starts by learning who's there, without a word", async () => {
    state = { setup: null, members: null, themes_at: THEME.published_at };
    await tick();
    expect(saved).toContainEqual({ members: [ANN, BOB] });
    expect(posted(PLACE.log)).toEqual([]);
  });
  it("logs who came and who left, and takes the badge from who left", async () => {
    state = { setup: null, members: [BOB, "900000000000000009"], themes_at: THEME.published_at };
    says["GET /guilds/members"] = [{ user: { id: ANN, username: "ann" } }, { user: { id: BOB } }];
    await tick();
    const said = JSON.stringify(posted(PLACE.log));
    expect(posted(PLACE.log)).toHaveLength(2);
    expect(said).toContain(`<@${ANN}> (ann)`); expect(said).toContain("<@900000000000000009>"); expect(said).not.toContain(BOB);
    expect(gone).toEqual([["900000000000000009"]]);
    expect(saved).toContainEqual({ members: [ANN, BOB] });
  });
  it("believes an empty list is a mistake, not that everyone left", async () => {
    says["GET /guilds/members"] = [];
    await tick();
    expect(gone).toEqual([]);
    expect(saved.some((s) => "members" in s)).toBe(false);
  });
  it("puts many joins in one line", async () => {
    says["GET /guilds/members"] = [ANN, BOB, ...Array.from({ length: 30 }, (_, i) => `9100000000000000${10 + i}`)].map((id) => ({ user: { id, username: "x" } }));
    await tick();
    const [m] = posted(PLACE.log).filter((m) => m.embeds[0].title.startsWith("Joined"));
    expect(m.embeds[0].title).toBe("Joined: 30 people");
    expect(m.embeds[0].fields[0].value.split("\n")).toHaveLength(10);
    expect(m.embeds[0].fields[1].value).toMatch(/20 others/);
  });
  it("asks the team about a new theme, once", async () => {
    await tick();
    const ask = posted(PLACE.log).find((m) => m.components)!;
    expect(ask.components[0].components[0].custom_id).toBe(`share:${THEME.id}`);
    expect(posted(PLACE.newThemes)).toEqual([]);
    expect(saved).toContainEqual({ themes_at: THEME.published_at });
  });
  it("doesn't get stuck on a theme Discord refuses", async () => {
    says[`POST /channels/${PLACE.log}/messages`] = 400;
    await tick();
    expect(saved).toContainEqual({ themes_at: THEME.published_at });
  });
  it("goes on when one part fails", async () => {
    says["GET /guilds/members"] = 403;
    await tick();
    expect(saved).toContainEqual({ themes_at: THEME.published_at });
  });
});

describe("what the bot keeps", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
      create schema auth; create table auth.users (id uuid primary key); create table auth.identities (user_id uuid, provider text, provider_id text);
      create table public.discord_members (account uuid primary key, joined_at timestamptz not null);
      grant usage on schema public to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
    await db.exec(sql);
  }, 60000);
  const as = async (role: string, q: string) => { await db.exec(`set role ${role}`); try { return await db.query(q); } finally { await db.exec("reset role"); } };

  it("is closed to everyone but the server", async () => {
    for (const role of ["anon", "authenticated"]) {
      await expect(as(role, "select * from public.discord_bot")).rejects.toThrow(/permission denied/);
      await expect(as(role, "select public.discord_left('{1}')")).rejects.toThrow(/permission denied/);
    }
    expect((await as("service_role", "select * from public.discord_bot")).rows).toHaveLength(1);
  });
  it("has one row, and one turn a minute", async () => {
    await expect(as("service_role", "insert into public.discord_bot default values")).rejects.toThrow();
    const turn = "update public.discord_bot set turn_at = now() where turn_at < now() - interval '50 seconds' returning setup, members, themes_at";
    expect((await as("service_role", turn)).rows).toHaveLength(1);
    expect((await as("service_role", turn)).rows).toHaveLength(0);
  });
  it("takes the badge from whoever left, and from nobody else", async () => {
    const a = "11111111-1111-4111-8111-111111111111", b = "21111111-1111-4111-8111-111111111111";
    await db.exec(`insert into auth.identities values ('${a}', 'discord', '${ANN}'), ('${b}', 'discord', '${BOB}'), ('${b}', 'google', '${ANN}'); insert into public.discord_members values ('${a}', now()), ('${b}', now())`);
    await as("service_role", `select public.discord_left('{${ANN}}')`);
    expect((await db.query<{ account: string }>("select account from public.discord_members")).rows).toEqual([{ account: b }]);
  });
});
