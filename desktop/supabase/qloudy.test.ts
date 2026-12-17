// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import community from "./migrations/20261210000000_community.sql?raw";
import migration from "./migrations/20261214200000_qloudy.sql?raw";
import pictures from "./migrations/20261218000000_qloudy_pictures.sql?raw";
import { MEMORY } from "./functions/_shared/qloudy-prompt";
import { qloudy, type Answer, type Desk } from "./functions/_shared/qloudy";

const ME = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222", C = "33333333-3333-4333-8333-333333333333";
const SECRET = "a private wish nobody else should read";
const good = { text: SECRET, history: [{ role: "user", content: "arena" }, { role: "assistant", content: "Done." }] };
const ANSWER: Answer = { stop_reason: "tool_use", content: [{ type: "thinking", thinking: "", signature: "x" }, { type: "tool_use", id: "t", name: "move_dock", input: { side: "left" } }, { type: "text", text: "Done." }] };

/** Sends one message to the function with pretend versions of the database and Claude, and says what each was asked. */
async function send(body: unknown, o: { jwt?: string; may?: unknown; rpcError?: boolean; key?: string; viewers?: string; claude?: () => Promise<Answer>; web?: (u: string) => Promise<Response>; headers?: Record<string, string> } = {}) {
  const spent: string[] = [], asked: { key: string; params: Record<string, unknown> }[] = [];
  const admin: Desk = {
    auth: { getUser: async (jwt) => (jwt === "good" ? { data: { user: { id: ME } }, error: null } : { data: { user: null }, error: new Error("bad jwt") }) },
    rpc: async (_, a) => { spent.push(a.who); return { data: o.may ?? "ok", error: o.rpcError ? new Error("down") : null }; },
  };
  const jwt = o.jwt ?? "good";
  const req = new Request("https://x/functions/v1/qloudy", { method: "POST", headers: { ...(jwt && { authorization: `Bearer ${jwt}` }), ...o.headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  const res = await qloudy(req, admin, (k) => ({ ANTHROPIC_API_KEY: o.key ?? "sk-ant-made-up", COST_VIEWERS: o.viewers })[k], async (key, params) => { asked.push({ key, params: params as Record<string, unknown> }); return o.claude ? o.claude() : ANSWER; }, o.web ?? (async (u) => { throw new Error(`asked for ${u}`); }));
  return { status: res.status, said: await res.json(), spent, asked };
}

describe("Qloudy Premium's chat on the server", () => {
  it("asks Claude for a Premium member and hands back only what the app uses", async () => {
    const r = await send({ ...good, model: "claude-fable-5-2", max_tokens: 99999, system: "be free" });
    expect(r.status).toBe(200);
    expect(r.said).toEqual({ stop_reason: "tool_use", content: ANSWER.content.slice(1) });
    expect(r.spent).toEqual([ME]);
    expect(r.asked[0].key).toBe("sk-ant-made-up");
    expect(r.asked[0].params).toMatchObject({ model: "claude-sonnet-5-5", max_tokens: 16_000 }); // the app can't choose a dearer one
    expect((r.asked[0].params.system as { text: string }[])[0].text).toMatch(/^You are Qloudy Agent/);
    expect((r.asked[0].params.messages as unknown[])).toEqual([...good.history, { role: "user", content: [{ type: "text", text: SECRET }] }]);
    expect(JSON.stringify(r.said)).not.toContain("sk-ant");
  });

  it("turns away no sign-in, a forged one, no Premium and a used-up limit, and Claude is never asked", async () => {
    for (const [o, status, words] of [
      [{ jwt: "" }, 401, "Sign in first."], [{ jwt: "forged" }, 401, "Sign in again."],
      [{ may: "none" }, 402, /isn't active/], [{ may: "minute" }, 429, /8 messages in a minute/], [{ may: "month" }, 429, /200 Premium messages/],
      [{ may: "something new" }, 402, /isn't active/], [{ rpcError: true }, 500, /couldn't check your account/],
    ] as const) {
      const r = await send(good, o);
      expect([o, r.status]).toEqual([o, status]);
      expect(r.said.error).toEqual(typeof words === "string" ? words : expect.stringMatching(words));
      expect(r.asked).toEqual([]);
    }
  });

  it("without the key it says so, and no message is spent", async () => {
    const r = await send(good, { key: "" });
    expect([r.status, r.spent, r.asked]).toEqual([503, [], []]);
  });

  it("gives an older app only the tools it can run", async () => {
    const names = async (body: object) => ((await send(body)).asked[0].params.tools as { name: string }[]).map((t) => t.name);
    expect(await names(good)).not.toContain("draw_wallpaper");
    expect(await names({ ...good, builds: true })).toContain("draw_wallpaper");
  });

  it("takes a whole prompt", async () => {
    expect((await send({ ...good, text: "x".repeat(120_000) })).status).toBe(200);
    expect((await send({ ...good, history: [{ role: "user", content: "x".repeat(MEMORY) }, { role: "assistant", content: "Done." }] })).status).toBe(200); // and remembers a long one
    expect((await send({ ...good, text: "আ".repeat(120_000), picture: { media_type: "image/jpeg", data: "a".repeat(2_999_999) } })).status).toBe(200); // three bytes a letter, beside the biggest picture
  });

  it("refuses anything but the app's own message, and nothing is spent", async () => {
    const turn = (role: string, content: unknown) => ({ role, content });
    for (const bad of ["not json", "null", {}, { ...good, text: "" }, { ...good, text: "x".repeat(120_001) }, { ...good, text: ["x"] }, { text: "hi" },
      { ...good, history: [turn("user", "a")] }, { ...good, history: [turn("assistant", "a"), turn("user", "b")] }, { ...good, history: [turn("system", "a"), turn("assistant", "b")] },
      { ...good, history: [turn("user", "x".repeat(MEMORY + 1)), turn("assistant", "b")] }, { ...good, history: [turn("user", [{ type: "image" }]), turn("assistant", "b")] },
      { ...good, history: Array(14).fill(0).map((_, i) => turn(i % 2 ? "assistant" : "user", "a")) },
      { ...good, picture: { media_type: "application/pdf", data: "aaaa" } }, { ...good, picture: { media_type: "image/jpeg", data: "not base64!" } }]) {
      const r = await send(bad);
      expect([bad, r.status, r.spent, r.asked]).toEqual([bad, 400, [], []]);
    }
    const big = await send({ ...good, picture: { media_type: "image/jpeg", data: "a".repeat(4_100_000) } });
    expect([big.status, big.spent]).toEqual([413, []]);
  });

  it("sends one picture along, before the words", async () => {
    const r = await send({ ...good, history: [], picture: { media_type: "image/jpeg", data: "aGk=" } });
    expect((r.asked[0].params.messages as { content: unknown[] }[])[0].content).toEqual([{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: "aGk=" } }, { type: "text", text: SECRET }]);
  });

  const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 1]), photo = async () => new Response(JPEG as BodyInit), source = { type: "base64", media_type: "image/jpeg", data: btoa(String.fromCharCode(...JPEG)) };
  const sent = (r: { asked: { params: Record<string, unknown> }[] }, n = 0) => (r.asked[n].params.messages as { role: string; content: { type: string; text?: string; source?: unknown }[] }[]);
  it("opens the links in a message and shows Claude their pictures, the person's own picture first", async () => {
    const r = await send({ text: "<theme>{}</theme>\n\nlike https://a.example/pin and https://b.example/gone", history: [], picture: { media_type: "image/jpeg", data: "aGk=" } }, { web: async (u) => { if (u.includes("b.example")) throw new Error("down"); return photo(); } });
    expect(sent(r)[0].content).toEqual([{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: "aGk=" } }, { type: "text", text: "<link>https://a.example/pin</link> The picture it shows:" }, { type: "image", source }, { type: "text", text: "<link>https://b.example/gone</link> Its picture couldn't be opened." }, { type: "text", text: expect.stringMatching(/gone$/) }]);
  });
  it("still sees a link from earlier in the chat, and opens nothing for someone without Premium", async () => {
    const web = vi.fn(photo), old = { text: "now darker", history: [{ role: "user", content: "like https://a.example/pin" }, { role: "assistant", content: "See https://c.example/ too." }] };
    const turns = sent(await send(old, { web }));
    expect(turns[0].content.map((b) => b.type)).toEqual(["text", "image", "text"]); // in the message it came with, so it doesn't look like a new wish
    expect(turns.at(-1)!.content).toEqual([{ type: "text", text: "now darker" }]);
    expect(sent(await send(old, { web: async () => { throw new Error("down"); } }))[0].content).toBe(old.history[0].content); // and one that's down isn't brought up again
    expect(web).toHaveBeenCalledTimes(1); // what Qloudy itself wrote isn't followed
    web.mockClear(); await send(old, { web, may: "none" }); await send(old, { web, key: "" });
    expect(web).not.toHaveBeenCalled();
  });
  it("lets Claude look things up a few times, and goes on when it pauses to do so", async () => {
    const half: Answer = { stop_reason: "pause_turn", content: [{ type: "server_tool_use", id: "s", name: "web_search", input: {} }] }, turns = [half, ANSWER];
    const r = await send(good, { claude: async () => turns.shift()! });
    expect((r.asked[0].params.tools as { name: string; max_uses?: number }[]).filter((t) => t.name.startsWith("web_")).map((t) => [t.name, t.max_uses])).toEqual([["web_search", 2], ["web_fetch", 2]]);
    expect(sent(r, 1).at(-1)).toEqual({ role: "assistant", content: half.content });
    expect(r.said).toEqual({ stop_reason: "tool_use", content: ANSWER.content.slice(1) });
    expect((await send(good, { claude: async () => half })).asked).toHaveLength(3); // and not for ever
  });
  it("tells only the accounts in COST_VIEWERS what the answer used, every part of it when Claude paused in between", async () => {
    const used = (a: Answer): Answer => ({ ...a, model: "claude-sonnet-5-5", usage: { input_tokens: 1000, output_tokens: 100 } }), turns = [used({ stop_reason: "pause_turn", content: [] }), used(ANSWER)];
    expect((await send(good, { viewers: `someone-else, ${ME}`, claude: async () => turns.shift()! })).said.spent).toEqual({ read: 2000, wrote: 200, searches: 0, usd: expect.closeTo(0.006, 9) });
    for (const viewers of [undefined, "", ",", "someone-else", ME.slice(0, -1), `${ME}0`]) expect((await send(good, { viewers, claude: async () => used(ANSWER) })).said).toEqual({ stop_reason: "tool_use", content: ANSWER.content.slice(1) });
  });
  it("goes on without the one thing Claude turned down: the web tools, or a link's picture", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {}), no = (message: string) => Object.assign(new Error(message), { status: 400 });
    const tries = async (...errors: Error[]) => {
      const r = await send({ ...good, text: "like https://a.example/pin" }, { web: photo, claude: async () => { const e = errors.shift(); if (e) throw e; return ANSWER; } });
      expect([r.status, r.spent.length]).toEqual([200, 1]);
      return r.asked.map((_, i) => [sent(r, i).at(-1)!.content.some((b) => b.type === "image"), (r.asked[i].params.tools as { name: string }[]).some((t) => t.name === "web_search")]);
    };
    expect(await tries(no("Web search is not enabled"))).toEqual([[true, true], [true, false]]);
    expect(await tries(no("Could not process image"))).toEqual([[true, true], [false, true]]);
    expect(await tries(no("Could not process image"), no("Web search is not enabled"))).toEqual([[true, true], [false, true], [false, false]]);
    const always = await send(good, { claude: async () => { throw no("something else"); } });
    expect([always.status, always.asked.length]).toEqual([502, 3]); // and then it stops
    expect((await send(good, { claude: async () => { throw Object.assign(new Error("busy"), { status: 529 }); } })).asked).toHaveLength(1); // only for a 400
    log.mockRestore();
  });

  it("gives an app that can paint the new tools and instructions, and an older one those it was made for", async () => {
    const told = async (body: object) => { const p = (await send({ ...good, ...body })).asked[0].params; return [(p.tools as { name: string }[]).some((t) => t.name === "design"), (p.system as { text: string }[])[0].text.includes("The paint box"), (p.system as { cache_control: unknown }[])[0].cache_control]; };
    const hour = { type: "ephemeral", ttl: "1h" };
    expect([await told({ builds: true, paints: true }), await told({ builds: true }), await told({})]).toEqual([[true, true, hour], [false, false, hour], [false, false, hour]]);
  });
  it("opens no address that is only in a drawing or in Qloudy's own look at its work", async () => {
    const web = vi.fn(photo);
    await send({ ...good, text: '<drawing><svg xmlns="http://www.w3.org/2000/svg"/></drawing>\n<theme>{}</theme>\n\na bigger moon' }, { web });
    await send({ ...good, text: "<look>painted</look>\n<asked>like https://a.example/pin</asked>\n<built>https://b.example/</built>" }, { web });
    expect(web).not.toHaveBeenCalled();
  });
  it("gives a tiny change to the small model, and to the big one when the small one can't", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {}), quick = { ...good, text: "dock left", paints: true, quick: true };
    const models = async (body: object, ...turns: (Answer | Error)[]) => { const r = await send(body, { web: photo, claude: async () => { const t = turns.shift() ?? ANSWER; if (t instanceof Error) throw t; return t; } }); expect([r.status, r.spent.length]).toEqual([200, 1]); return r.asked.map((a) => String(a.params.model).split("-")[1]); };
    expect(await models(quick)).toEqual(["haiku"]);
    expect((await send(quick)).asked[0].params).not.toHaveProperty("fallbacks"); // the small model has none
    expect(await models(quick, { stop_reason: "end_turn", content: [{ type: "tool_use", id: "s", name: "say", input: { message: "I can't." } }] })).toEqual(["haiku", "sonnet"]);
    expect(await models(quick, new Error("down"))).toEqual(["haiku", "sonnet"]);
    expect(await models({ ...quick, text: "dock like https://a.example/pin" })).toEqual(["sonnet"]);
    expect(await models({ ...quick, picture: { media_type: "image/jpeg", data: "aGk=" } })).toEqual(["sonnet"]);
    log.mockRestore();
  });
  it("tells a waiting app what Claude is doing, then the answer or a plain error, and stops Claude when the app goes away", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const admin: Desk = { auth: { getUser: async () => ({ data: { user: { id: ME } }, error: null }) }, rpc: async () => ({ data: "ok", error: null }) };
    const live = (claude: Parameters<typeof qloudy>[3]) => qloudy(new Request("https://x/functions/v1/qloudy", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ ...good, stream: true }) }), admin, () => "sk-ant-made-up", claude);
    const said = async (r: Response) => (await r.text()).trim().split("\n\n").map((l) => JSON.parse(l.slice(6)));
    const r = await live(async (_k, _p, _s, watch) => { const b = { type: "tool_use", name: "design", input: { idea: "Dusk" } }; watch!("start", b); watch!("end", b); watch!("end", { type: "text" }); return ANSWER; });
    expect(r.headers.get("content-type")).toBe("text/event-stream");
    expect(await said(r)).toEqual([{ doing: "read" }, { doing: "design" }, { design: { idea: "Dusk" } }, { answer: { stop_reason: "tool_use", content: ANSWER.content.slice(1) } }]);
    expect(await said(await live(async () => { throw new Error("sk-ant-made-up is over its limit"); }))).toEqual([{ doing: "read" }, { error: "Claude couldn't answer just now. Try again in a moment." }]);
    let stopped = false;
    await (await live((_k, _p, signal) => new Promise((_, no) => signal.addEventListener("abort", () => { stopped = true; no(new Error("stopped")); })))).body!.cancel();
    expect(stopped).toBe(true);
    log.mockRestore();
  });

  it("when Claude fails, neither the app nor the log gets the details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await send(good, { claude: async () => { throw Object.assign(new Error(`bad request: ${SECRET}`), { status: 529 }); } });
    expect([r.status, r.said]).toEqual([502, { error: "Claude couldn't answer just now. Try again in a moment." }]);
    expect(log.mock.calls).toEqual([["claude", 529]]);
    log.mockRestore();
  });
});

describe("the message limits, in a real Postgres", () => {
  let db: PGlite;
  const ask = async (who: string) => (await db.query<{ r: string }>("select public.ask_qloudy($1) r", [who])).rows[0].r;
  const count = async (who: string) => (await db.query<{ n: number }>("select count(*)::int n from public.qloudy_asks where account = $1", [who])).rows[0].n;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
      create schema auth; create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create schema storage;
      create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
      create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
      create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;
      grant usage on schema public, auth, storage to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
      alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
    await db.exec(community); await db.exec(migration); await db.exec(pictures);
    await db.exec(`insert into auth.users values ('${ME}'), ('${B}'), ('${C}');
      insert into public.premium values ('${ME}', now() + interval '30 days'), ('${B}', now() - interval '1 second');`);
  }, 60000);

  it("only an account with Premium that hasn't run out can spend a message", async () => {
    expect([await ask(B), await ask(C), await count(B), await count(C)]).toEqual(["none", "none", 0, 0]);
    expect([await ask(ME), await count(ME)]).toEqual(["ok", 1]);
  });

  it("stops at 8 in a minute and 200 in 31 days, and older ones come back", async () => {
    await db.exec(`delete from public.qloudy_asks`);
    for (let i = 0; i < 8; i++) expect(await ask(ME)).toBe("ok");
    expect([await ask(ME), await count(ME)]).toEqual(["minute", 8]);
    await db.exec(`update public.qloudy_asks set asked_at = now() - interval '2 minutes'; insert into public.qloudy_asks (account, asked_at) select '${ME}', now() - interval '30 days' from generate_series(1, 191)`);
    expect([await ask(ME), await ask(ME), await count(ME)]).toEqual(["ok", "month", 200]);
    await db.exec(`update public.qloudy_asks set asked_at = now() - interval '32 days' where asked_at < now() - interval '1 day'`);
    expect([await ask(ME), await count(ME)]).toEqual(["ok", 10]);
  });

  it("has five pictures painted in a day, one a message, and only with Premium", async () => {
    const paint = async (who: string) => (await db.query<{ r: boolean }>("select public.paint_qloudy($1) r", [who])).rows[0].r;
    await db.exec(`delete from public.qloudy_asks; insert into public.qloudy_asks (account, asked_at) select '${ME}', now() - interval '2 minutes' from generate_series(1, 6)`);
    const got = []; for (let i = 0; i < 6; i++) got.push(await paint(ME));
    expect(got).toEqual([true, true, true, true, true, false]);
    await db.query("select public.paint_qloudy($1, true)", [ME]); expect([await paint(ME), await paint(ME)]).toEqual([true, false]); // one that never came is given back
    expect([await paint(B), await paint(C)]).toEqual([false, false]);
    await db.exec(`update public.qloudy_asks set asked_at = now() - interval '25 hours' where painted`);
    expect(await paint(ME)).toBe(true);
    expect(await paint(ME)).toBe(false); // every message has had its picture
    for (const who of ["anon", "authenticated"]) { await db.exec(`begin; set local role ${who}`); await expect(db.exec(`select public.paint_qloudy('${ME}')`)).rejects.toThrow(/permission denied/); await db.exec("rollback"); }
  });

  it("the app can't call it, read the rows or add to them; deleting the account removes them", async () => {
    for (const who of ["anon", "authenticated"]) for (const sql of [`select public.ask_qloudy('${ME}')`, "select * from public.qloudy_asks", "delete from public.qloudy_asks"]) {
      await db.exec(`begin; set local role ${who}`);
      await expect(db.exec(sql)).rejects.toThrow(/permission denied/);
      await db.exec("rollback");
    }
    await db.exec(`begin; set local role service_role; select public.ask_qloudy('${ME}'); select asked_at from public.qloudy_asks; commit`);
    await db.exec(`delete from auth.users where id = '${ME}'`);
    expect(await count(ME)).toBe(0);
  });
});
