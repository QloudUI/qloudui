// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import community from "./migrations/20261210000000_community.sql?raw";
import migration from "./migrations/20261217120000_qloudy_pictures.sql?raw";
import { picture, type Vault } from "./functions/_shared/picture";
import { PHOTO_SYSTEM, PHOTO_TOOLS, SYSTEM, TOOLS } from "./functions/_shared/qloudy-prompt";

const ME = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222";
const SECRET = "a private wish nobody else should read";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const MADE = { data: [{ b64_json: "/9j/AAAA" }], usage: { input_tokens: 200, output_tokens: 2400 } };

/** Asks for one picture with pretend versions of the database and OpenAI, and says what each was told. */
async function send(body: unknown, o: { jwt?: string; may?: unknown; key?: string; viewers?: string; openai?: () => Promise<Response> } = {}) {
  const told: unknown[][] = [], asked: { url: string; init: RequestInit }[] = [];
  const admin: Vault = {
    auth: { getUser: async (jwt) => (jwt === "good" ? { data: { user: { id: ME } }, error: null } : { data: { user: null }, error: new Error("bad jwt") }) },
    rpc: async (name, a) => { told.push([name, a]); return { data: name === "start_picture" ? o.may ?? { id: 7, left: 24 } : null, error: null }; },
  };
  const jwt = o.jwt ?? "good";
  const req = new Request("https://x/functions/v1/picture", { method: "POST", headers: jwt ? { authorization: `Bearer ${jwt}` } : {}, body: typeof body === "string" ? body : JSON.stringify(body) });
  const res = await picture(req, admin, (k) => ({ OPENAI_API_KEY: o.key ?? "sk-made-up", COST_VIEWERS: o.viewers, SUPABASE_SERVICE_ROLE_KEY: "service" })[k], async (url, init) => { asked.push({ url, init }); return o.openai ? o.openai() : json(MADE); });
  return { status: res.status, said: await res.json(), told, asked, sent: asked[0] && JSON.parse(String(asked[0].init.body)) };
}
const ended = (r: { told: unknown[][] }) => r.told.filter(([n]) => n === "finish_picture").map(([, a]) => (a as { ended: string }).ended);

describe("Qloudy Premium's pictures on the server", () => {
  it("asks OpenAI for a Premium member, and the app can't choose a dearer model, size or quality", async () => {
    const r = await send({ prompt: SECRET, size: "8000x8000", quality: "max", model: "other", n: 10 });
    expect([r.status, r.said]).toEqual([200, { jpeg: "/9j/AAAA", left: 24 }]);
    expect(r.sent).toMatchObject({ model: "gpt-image-2.6-flare", size: "2560x1440", quality: "high", n: 1, output_format: "jpeg", moderation: "auto" });
    expect(r.sent.prompt).toContain(SECRET); expect(r.sent.prompt).toMatch(/No words, letters, logos/);
    expect(r.sent.safety_identifier).toMatch(/^[0-9a-f]{64}$/); expect(JSON.stringify(r.sent)).not.toContain(ME); // a code, never the account
    expect((await send({ prompt: "x", big: true })).sent.size).toBe("3840x2160");
    expect(ended(r)).toEqual(["done"]);
  });
  it("turns away no sign-in, no Premium, used-up limits and odd requests, and OpenAI is never asked", async () => {
    for (const [body, o, status, words] of [
      [{ prompt: "x" }, { jwt: "" }, 401, /Sign in first/], [{ prompt: "x" }, { jwt: "forged" }, 401, /Sign in again/],
      [{ prompt: "x" }, { may: { no: "none" } }, 402, /isn't active/], [{ prompt: "x" }, { may: { no: "busy" } }, 429, /still making/],
      [{ prompt: "x" }, { may: { no: "month" } }, 429, /25 pictures/], [{ prompt: "x" }, { may: { no: "day" } }, 429, /40 pictures/], [{ prompt: "x" }, { may: { no: "new" } }, 402, /isn't active/],
      [{ prompt: "x" }, { key: "" }, 503, /isn't switched on/], [{ prompt: " " }, {}, 400, /couldn't be read/], [{ prompt: "x".repeat(3001) }, {}, 400, /couldn't be read/], ["not json", {}, 400, /couldn't be read/], ["null", {}, 400, /couldn't be read/],
    ] as const) {
      const r = await send(body, o);
      expect([o, r.status]).toEqual([o, status]); expect(r.said.error).toMatch(words); expect(r.asked).toEqual([]);
    }
  });
  it("gives a refused or failed one back, and never logs what was asked", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const blocked = await send({ prompt: SECRET }, { openai: async () => json({ error: { code: "moderation_blocked", message: SECRET, moderation_details: { moderation_stage: "input" } } }, 400) });
    expect([blocked.status, ended(blocked)]).toEqual([422, ["refused"]]); expect(blocked.said.error).toMatch(/safety check/);
    expect(ended(await send({ prompt: "x" }, { openai: async () => json({ error: { code: "moderation_blocked", moderation_details: { moderation_stage: "output" } } }, 400) }))).toEqual(["failed"]); // it was drawn first
    for (const status of [400, 401, 403, 429]) { const r = await send({ prompt: SECRET }, { openai: async () => json({ error: { message: SECRET } }, status) }); expect([status, r.status, ended(r)]).toEqual([status, 502, ["refused"]]); } // our trouble, not theirs
    for (const openai of [async () => json({ error: { message: SECRET } }, 500), async () => json({ data: [] }), async () => new Response("<html>"), async () => { throw new Error(SECRET); }]) {
      const r = await send({ prompt: SECRET }, { openai });
      expect([r.status, ended(r)]).toEqual([502, ["failed"]]);
    }
    expect(JSON.stringify(log.mock.calls)).not.toContain(SECRET); log.mockRestore();
  });
  it("tells the cost only to the accounts that may see it", async () => {
    expect((await send({ prompt: "x" }, { viewers: `someone, ${ME}` })).said.spent).toEqual({ read: 200, wrote: 2400, searches: 0, usd: 0.073 });
    expect((await send({ prompt: "x" }, { viewers: "someone" })).said.spent).toBeUndefined();
  });
});

it("only the app that can fetch a picture hears about the tool", () => {
  const names = (t: { name: string }[]) => t.map((x) => x.name);
  expect(names(PHOTO_TOOLS)).toContain("make_picture"); expect(names(TOOLS)).not.toContain("make_picture"); expect(SYSTEM).not.toMatch(/make_picture|made_picture/);
  expect(PHOTO_SYSTEM).toMatch(/make_picture is the first choice/); expect(PHOTO_SYSTEM).not.toMatch(/can't make photos|undefined/); expect(SYSTEM).toMatch(/can't make photos/);
});

describe("the limits in the database", () => {
  let db: PGlite;
  type Took = { id?: number; left?: number; no?: string };
  const start = async (who = ME) => (await db.query<{ r: Took }>("select public.start_picture($1) r", [who])).rows[0].r;
  const finish = (id: number, how: string) => db.query("select public.finish_picture($1, $2)", [id, how]);
  const states = async () => (await db.query<{ state: string }>("select state from public.qloudy_pictures order by id")).rows.map((r) => r.state);
  const fresh = () => db.exec("delete from public.qloudy_pictures");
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
    await db.exec(community); await db.exec(migration);
    await db.exec(`insert into auth.users values ('${ME}'), ('${B}');
      insert into public.premium values ('${ME}', now() + interval '30 days'), ('${B}', now() - interval '1 second');`);
  }, 60000);

  it("needs Premium that hasn't run out, and makes one at a time", async () => {
    expect(await start(B)).toEqual({ no: "none" });
    const one = await start(); expect(one.left).toBe(24);
    expect(await start()).toEqual({ no: "busy" });
    await finish(one.id!, "done"); expect((await start()).left).toBe(23);
    await fresh();
  });
  it("stops at 25 in 31 days, and an old one comes back", async () => {
    for (let i = 0; i < 25; i++) await finish((await start()).id!, "done");
    expect(await start()).toEqual({ no: "month" });
    await db.exec("update public.qloudy_pictures set asked_at = now() - interval '32 days' where id = (select min(id) from public.qloudy_pictures)");
    expect((await start()).left).toBe(0);
    await fresh();
  });
  it("gives back every refused one and five failed ones, and stops at 40 tries a day", async () => {
    for (let i = 0; i < 6; i++) await finish((await start()).id!, "failed");
    expect((await states()).filter((s) => s === "returned")).toHaveLength(5); expect((await states())[5]).toBe("done");
    for (let i = 0; i < 34; i++) await finish((await start()).id!, "refused");
    expect(await start()).toEqual({ no: "day" });
    await fresh();
  });
  it("can't be finished twice, and one that never came back counts but doesn't block for long", async () => {
    const { id } = await start(); await finish(id!, "done"); await finish(id!, "refused"); expect(await states()).toEqual(["done"]);
    await start(); await db.exec("update public.qloudy_pictures set asked_at = now() - interval '4 minutes' where state = 'running'");
    expect((await start()).left).toBe(22);
    await fresh();
  });
  it("is closed to every account, signed in or not", async () => {
    for (const role of ["anon", "authenticated"]) for (const q of ["select * from public.qloudy_pictures", `select public.start_picture('${ME}')`, "select public.finish_picture(1, 'done')"]) {
      await db.exec(`set role ${role}`); await expect(db.query(q)).rejects.toThrow(/permission denied/); await db.exec("reset role");
    }
  });
});
