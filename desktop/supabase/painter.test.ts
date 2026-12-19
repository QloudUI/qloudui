// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { forget, qloudy, type Answer, type Desk, type Watch } from "./functions/_shared/qloudy";
import { PICTURE_USD, wake } from "./functions/_shared/painter";
import { PHOTO_SYSTEM, PHOTO_TOOLS, SHELF_SYSTEM, SHELF_TOOLS, SYSTEM } from "./functions/_shared/qloudy-prompt";
import { FINISH, finish } from "./functions/_shared/quality";

const JPEG = btoa("\xff\xd8\xff\xe0 a made-up picture");
const use = (name: string, input: object) => ({ type: "tool_use", id: name, name, input });
const ORDER: Answer = { stop_reason: "tool_use", content: [use("paint_wallpaper", { name: "Bay", prompt: "A bay at dusk" }), use("paint_wallpaper", { name: "Two", prompt: "Another" }), use("say", { message: "Done." })] };
const DRAWN: Answer = { stop_reason: "tool_use", content: [use("draw_wallpaper", { name: "Bay", svg: "<svg/>" }), use("say", { message: "Drawn." })] };
const usage = { input_tokens: 0, output_tokens: 1 };

/** One message to the server, with pretend versions of Claude and Cloudflare. */
async function send(o: { body?: object; secrets?: boolean; picture?: () => Promise<Response>; claude?: (n: number) => Answer; hang?: (s: AbortSignal) => void; walls?: object[]; may?: boolean | null } = {}) {
  const asked: { system: { text: string; cache_control?: object }[]; tools: { name: string }[] }[] = [], orders: { url: string; auth: string; form: FormData }[] = [], spends: (boolean | undefined)[] = [];
  const admin: Desk = { auth: { getUser: async () => ({ data: { user: { id: "me" } }, error: null }) }, rpc: async (name, a) => { if (name === "paint_qloudy") spends.push(a.back); if (name === "paint_qloudy" && o.may === null) throw new Error("down"); return { data: name === "ask_qloudy" ? "ok" : o.may ?? true, error: null }; } };
  const env: Record<string, string> = { ANTHROPIC_API_KEY: "sk-ant-made-up", COST_VIEWERS: "me", ...(o.secrets !== false && { CLOUDFLARE_ACCOUNT_ID: "acc", CLOUDFLARE_AI_TOKEN: "made-up-token" }) };
  const claude = async (_: string, p: object, __: AbortSignal, watch?: Watch) => {
    asked.push(p as never);
    const a = { model: "claude-sonnet-5-5", usage, ...(o.claude?.(asked.length) ?? (asked.length === 1 ? ORDER : DRAWN)) };
    for (const b of a.content) { watch?.("start", b); watch?.("end", b); }
    return a;
  };
  const get = async (url: string, init: RequestInit) => { if (url.startsWith("https://en.wikipedia.org/")) return Response.json({ query: { pages: [] } }); if (url.endsWith("/index.json")) return o.walls ? Response.json(o.walls) : new Response("", { status: 404 }); orders.push({ url, auth: (init.headers as Record<string, string>).authorization, form: init.body as FormData }); if (o.hang) { o.hang(init.signal!); return new Promise<Response>((_, no) => { init.signal!.addEventListener("abort", () => no(new Error("stopped"))); }); } return o.picture ? o.picture() : Response.json({ result: { image: JPEG } }); };
  const res = await qloudy(new Request("https://x", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ text: "a bay", history: [], builds: true, paints: true, photos: true, ...o.body }) }), admin, (k) => env[k], claude, get);
  return { res, asked, orders, spends };
}
const names = (a: Answer) => a.content.map((b) => b.name);

describe("the wallpaper from an image model", () => {
  beforeEach(() => { wake(); forget(); });
  it("orders one picture, puts it in the answer, and adds its price", async () => {
    const { res, asked, orders } = await send(), said = await res.json() as Answer;
    expect(names(said)).toEqual(["paint_wallpaper", "say"]);
    expect((said.content[0].input as { picture: object }).picture).toEqual({ media_type: "image/jpeg", data: JPEG });
    expect(said.spent!.usd).toBeCloseTo(PICTURE_USD + 10 / 1e6);
    expect(asked).toHaveLength(1); expect(orders).toHaveLength(1);
    expect(orders[0].url).toBe("https://api.cloudflare.com/client/v4/accounts/acc/ai/run/@cf/black-forest-labs/flux-2-klein-4b");
    expect(Object.fromEntries(orders[0].form)).toEqual({ prompt: `A bay at dusk. ${FINISH}`, width: "1920", height: "1088" }); // the words of the picture with the house finish, and nothing about who asked
    expect(JSON.stringify(said)).not.toContain("made-up-token");
  });
  it("shows the picture as soon as it's there, and sends the answer after it", async () => {
    const { res } = await send({ body: { stream: true } }), events = (await res.text()).trim().split("\n\n").map((l) => JSON.parse(l.slice(6)));
    expect(events.find((e) => e.picture)).toEqual({ picture: { media_type: "image/jpeg", data: JPEG } });
    const last = events[events.length - 1].answer;
    expect(names(last)).toEqual(["paint_wallpaper", "say"]); expect(JSON.stringify(last)).not.toContain(JPEG); // once, not twice
  });
  it("changes the picture that is there only when Claude says so", async () => {
    const change = (): Answer => ({ stop_reason: "tool_use", content: [use("paint_wallpaper", { name: "Night", prompt: "Make it night", change_current: true })] });
    expect((await send({ body: { painted: JPEG }, claude: change })).orders[0].form.get("input_image_0")).toBeInstanceOf(Blob);
    expect((await send({ body: { painted: JPEG } })).orders[0].form.get("input_image_0")).toBeNull();
    const seen = (await send({ body: { painted: JPEG }, claude: change })).asked[0] as { messages: { content: unknown }[] };
    expect(JSON.stringify(seen.messages[seen.messages.length - 1].content)).toContain(JPEG); // Claude sees what it is asked to change, so nobody can have any picture changed unseen
    expect((await send({ claude: change })).orders).toHaveLength(0); // no picture to change
    const no = await send({ body: { painted: JPEG }, claude: change, picture: async () => new Response("no", { status: 500 }) });
    expect(no.asked).toHaveLength(1); // a photo isn't swapped for a drawing
    expect((await send({ body: { painted: "not base64!" } })).res.status).toBe(400);
  });
  it("builds again around a library picture when no picture comes, never a drawing, and after a used-up day doesn't ask again for a while", async () => {
    const walls = [{ id: "sky-train", name: "Train", words: "sky", about: "A train", colours: ["#6fb6e8"], sha256: "a".repeat(64), group: "Anime" }];
    const pick: Answer = { stop_reason: "tool_use", content: [use("use_library_picture", { id: "sky-train" }), use("say", { message: "Picked." })] };
    for (const picture of [async () => new Response("no", { status: 500 }), async () => Response.json({ result: { image: btoa("<html>") } }), async () => { throw new Error("down"); }]) {
      const { res, asked } = await send({ picture, walls, claude: (n) => (n > 1 ? pick : ORDER) }), said = await res.json() as Answer;
      expect(names(said)).toEqual(["use_library_picture", "say"]);
      expect(asked.map((a) => a.system[0].text)).toEqual([PHOTO_SYSTEM, SHELF_SYSTEM]);
      expect(asked[1].tools.map((t) => t.name)).not.toContain("draw_wallpaper");
      expect(said.spent!.usd).toBeCloseTo(20 / 1e6); // both answers, no picture
      forget();
    }
    await send({ picture: async () => new Response("limit", { status: 429 }) });
    const next = await send({ claude: () => DRAWN });
    expect(next.orders).toHaveLength(0); expect(next.asked[0].system[0].text).toBe(SHELF_SYSTEM);
    expect(names(await next.res.json() as Answer)).toEqual(["say"]); // the drawing it wasn't offered is dropped
  });
  it("keeps the second answer when it keeps their wallpaper, since the first was built round a picture that never came", async () => {
    const kept: Answer = { stop_reason: "tool_use", content: [use("set_accent", { color: "#ff5fa2" }), use("say", { message: "Kept yours." })] };
    expect(names(await (await send({ picture: async () => new Response("no", { status: 500 }), claude: (n) => (n > 1 ? kept : ORDER) })).res.json() as Answer)).toEqual(["set_accent", "say"]);
  });
  it("keeps the rest of the theme when the second try fails too", async () => {
    const { res } = await send({ picture: async () => new Response("no", { status: 500 }), claude: (n) => { if (n > 1) throw new Error("down"); return ORDER; } });
    expect(names(await res.json() as Answer)).toContain("say");
    const refused = await send({ picture: async () => new Response("no", { status: 500 }), claude: (n) => (n > 1 ? { stop_reason: "refusal", content: [] } : ORDER) });
    const said = await refused.res.json() as Answer; expect(said.stop_reason).toBe("tool_use"); expect(names(said)).toContain("say");
  });
  it("lets Claude check its own drawing with the drawing tools", async () => {
    const { asked } = await send({ body: { text: "<look>The wallpaper you just drew, painted.</look>" }, claude: () => DRAWN });
    expect(asked[0].system[0].text).toBe(SYSTEM); expect(asked[0].tools.map((t) => t.name)).toContain("draw_wallpaper");
  });
  it("stops painting when the person stops", async () => {
    let gone: AbortSignal | undefined;
    const { res } = await send({ body: { stream: true }, hang: (s) => { gone = s; } }), read = res.body!.getReader();
    while (!gone) await read.read();
    await read.cancel(); expect(gone.aborted).toBe(true);
  });
  it("never has a new app's wallpaper drawn without the secrets; an app that can't take a picture draws as before", async () => {
    const none = await send({ secrets: false, claude: () => DRAWN }), tools = none.asked[0].tools.map((t) => t.name);
    expect(tools).not.toContain("draw_wallpaper"); expect(tools).not.toContain("retouch_wallpaper"); expect(none.asked[0].system[0].text).toBe(SHELF_SYSTEM);
    expect(names(await none.res.json() as Answer)).toEqual(["say"]);
    const old = await send({ body: { photos: undefined }, claude: () => DRAWN });
    expect(old.asked[0].tools.map((t) => t.name)).toContain("draw_wallpaper"); expect(names(await old.res.json() as Answer)).toEqual(["draw_wallpaper", "say"]);
  });
});

describe("the wallpaper library", () => {
  beforeEach(() => { wake(); forget(); });
  const walls = [{ id: "sky-train", name: "Train across the plain", words: "anime sky", about: "A small train on flooded rails", colours: ["#6fb6e8"], sha256: "a".repeat(64), group: "Anime", live: "mist:.4 water:.6" }, { id: "../bad", name: "x" }];
  const near = (id: string): Answer => ({ stop_reason: "tool_use", content: [use("paint_wallpaper", { name: "Bay", prompt: "A bay at dusk", instead: id }), use("say", { message: "Done." })] });
  it("goes along as a list of its own, with the tool to use it, painter or not", async () => {
    for (const secrets of [true, false]) {
      const { asked } = await send({ walls, secrets }), list = asked[0].system[1];
      expect(list.text).toContain("sky-train | Train across the plain | Anime | A small train on flooded rails | #6fb6e8 | live: mist water"); expect(list.text).not.toContain("bad"); expect(list.cache_control).toBeTruthy();
      expect(asked[0].tools.map((t) => t.name)).toContain("use_library_picture"); expect(list.text).not.toContain("draw_wallpaper"); expect(list.text.includes("can't be painted right now")).toBe(!secrets);
      forget();
    }
  });
  it("is left out when it can't be read, and for an app that doesn't know it", async () => {
    for (const o of [{}, { walls: [] }, { walls, body: { photos: undefined } }, { walls, body: { text: "<look>painted</look>" } }]) {
      const { asked } = await send({ ...o, claude: () => DRAWN });
      expect(asked[0].system).toHaveLength(1); expect(asked[0].tools.map((t) => t.name)).not.toContain("use_library_picture"); forget();
    }
  });
  it("stands in for a picture that can't be painted, without asking Claude again", async () => {
    for (const o of [{ may: false }, { may: null }, { picture: async () => new Response("no", { status: 500 }) }]) {
      const { res, asked } = await send({ ...o, walls, claude: () => near("sky-train") }), said = await res.json() as Answer;
      expect(asked).toHaveLength(1); expect(said.content[0].input).toEqual({ name: "Bay", prompt: "A bay at dusk", instead: "sky-train" }); forget();
    }
    expect((await send({ may: false, walls, claude: (n) => (n > 1 ? DRAWN : near("made-up")) })).asked).toHaveLength(2); // not in the list: Claude picks again from the library
  });
  it("keeps the second answer when that one picks from the library", async () => {
    const pick: Answer = { stop_reason: "tool_use", content: [use("use_library_picture", { id: "sky-train" }), use("say", { message: "Picked." })] };
    expect(names(await (await send({ may: false, walls, claude: (n) => (n > 1 ? pick : ORDER) })).res.json() as Answer)).toEqual(["use_library_picture", "say"]);
  });
  it("gives the picture back when none came, and only then", async () => {
    expect((await send()).spends).toEqual([undefined]);
    expect((await send({ picture: async () => new Response("no", { status: 500 }) })).spends).toEqual([undefined, true]);
    expect((await send({ may: false })).spends).toEqual([undefined]);
  });
  it("paints nothing for someone who had today's pictures", async () => expect((await send({ may: false })).orders).toHaveLength(0));
});

it("Claude is told about one way to make a picture at a time", () => {
  const tools = PHOTO_TOOLS.map((t) => t.name);
  expect(tools).toContain("paint_wallpaper"); expect(tools).not.toContain("draw_wallpaper"); expect(tools).toContain("retouch_wallpaper"); // for a wallpaper drawn earlier
  expect(PHOTO_SYSTEM).not.toMatch(/draw_wallpaper|<paint |paint box|photo-real/); expect(SYSTEM).not.toMatch(/paint_wallpaper|change_current/);
  expect(SHELF_TOOLS.map((t) => t.name).filter((n) => /wallpaper/.test(n))).toEqual(["use_picture_as_wallpaper", "set_wallpaper"]); expect(SHELF_SYSTEM).not.toMatch(/draw_wallpaper|paint_wallpaper|retouch_wallpaper|<paint |paint box/);
});

it("gives every new picture order the house finish and keeps owned names away from the image model", () => {
  expect(finish("Spider-Man swinging over a Gotham street at night, Studio Ghibli colours.")).toBe(`an original hero swinging over a street at night, colours. ${FINISH}`);
  expect(finish("a Hulk smash in a castle in Hogwarts at dusk, Barbie-pink sky")).toBe(`an original hero smash in a castle at dusk, Barbie-pink sky. ${FINISH}`);
  expect(finish("A halo of venom-green light over one piece of Thor's hammer")).toBe(`A halo of venom-green light over one piece of Thor's hammer. ${FINISH}`); // everyday words stay
  expect(finish("Make it night, Batman", true)).toBe("Make it night, an original hero"); // a change gets no finish
});
