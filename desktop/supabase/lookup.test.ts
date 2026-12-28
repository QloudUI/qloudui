// @vitest-environment node
import { describe, expect, it } from "vitest";
import { lookUp, named, subjectOf } from "./functions/_shared/lookup";
import { qloudy, type Answer, type Desk } from "./functions/_shared/qloudy";
import { PHOTO_SYSTEM, SYSTEM, OLD_SYSTEM } from "./functions/_shared/qloudy-prompt";
import { HOUSE } from "./functions/_shared/quality";
import { RESEARCH } from "./functions/_shared/research";

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
const page = (title: string, extract: string, index = 1, thumb = "https://upload.wikimedia.org/x.png") => ({ index, title, extract, fullurl: `https://en.wikipedia.org/wiki/${title}`, thumbnail: { source: thumb } });
/** A pretend Wikipedia: the search answers with `pages`, a picture with PNG bytes. */
const wiki = (pages: object[], asked: string[] = []) => async (url: string) => {
  asked.push(url);
  return url.startsWith("https://en.wikipedia.org/w/api.php") ? Response.json({ query: { pages } }) : new Response(PNG);
};

describe("the reference lookup", () => {
  it("keeps only the words that name something", () => {
    expect(subjectOf("make a theme for Clash of Clan please")).toEqual(["clash", "clan"]);
    expect(subjectOf("gta 6 realistic 4k wallpaper https://x.com/a")).toEqual(["gta", "6"]);
    expect(subjectOf("calm cozy minimal")).toEqual([]);
  });
  it("matches a title only when the message names it", () => {
    expect(named("Clash of Clans", ["clash", "clan"])).toBe(true);
    expect(named("Spider-Man", ["spiderman"])).toBe(true);
    expect(named("Real Madrid CF", ["real", "madrid"])).toBe(true);
    expect(named("Grand Theft Auto VI", ["gta", "6"])).toBe(true);
    expect(named("Grand Theft Auto V", ["gta", "6"])).toBe(false); // the number must agree
    expect(named("Grand Theft Auto VI", subjectOf("gta v"))).toBe(false); expect(named("Grand Theft Auto V", subjectOf("gta v"))).toBe(true);
    expect(named("The Witcher", subjectOf("the witcher 3"))).toBe(false); expect(named("The Witcher 3: Wild Hunt", subjectOf("the witcher 3"))).toBe(true);
    expect(named("Traffic calming", ["calm", "study"])).toBe(false);
    expect(named("List of cyberpunk works", ["cyberpunk"])).toBe(false);
  });
  it("finds the thing, its lines and its picture, and sends only the subject's words", async () => {
    const asked: string[] = [];
    const r = await lookUp("a theme for clash of clan", wiki([page("Clash Royale", "Clash Royale is a 2016 mobile game.", 2), page("Clash of Clans", "Clash of Clans is a 2012 mobile strategy video game.", 1)], asked), AbortSignal.timeout(2000));
    expect(r?.title).toBe("Clash of Clans"); expect(r?.about).toMatch(/strategy video game/); expect(r?.picture?.media_type).toBe("image/png");
    expect(new URL(asked[0]).searchParams.get("gsrsearch")).toBe("clash clan");
  });
  it("finds nothing for a mood, a list of meanings or a page about something else, and never throws", async () => {
    const none = async (words: string, pages: object[]) => expect(await lookUp(words, wiki(pages), AbortSignal.timeout(2000))).toBeNull();
    await none("calm study setup", [page("Traffic calming", "Traffic calming is the use of traffic engineering.")]);
    await none("mercury", [page("Mercury", "Mercury may refer to: Mercury (planet), a band.")]);
    await none("ocean", [page("Ocean", "The ocean is the body of salt water.")]); // not a named thing
    await none("", []);
    expect(await lookUp("minecraft", async () => { throw new Error("down"); }, AbortSignal.timeout(2000))).toBeNull();
  });
});

describe("the reference in Premium's message", () => {
  const ANSWER: Answer = { stop_reason: "tool_use", content: [{ type: "tool_use", id: "s", name: "say", input: { message: "Done." } }] };
  async function send(body: object, get: (u: string) => Promise<Response>) {
    const asked: { messages: { content: { type: string; text?: string }[] }[] }[] = [];
    const admin: Desk = { auth: { getUser: async () => ({ data: { user: { id: "me" } }, error: null }) }, rpc: async () => ({ data: "ok", error: null }) };
    await qloudy(new Request("https://x", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ history: [], builds: true, paints: true, ...body }) }), admin, (k) => ({ ANTHROPIC_API_KEY: "sk-ant-made-up" })[k], async (_, p) => { if ((p as { system: { text: string }[] }).system[0].text !== RESEARCH) asked.push(p as never); return ANSWER; }, get as never);
    return asked[0].messages.at(-1)!.content;
  }
  it("comes before the person's words, with its picture, and only the person's own words are looked up", async () => {
    const urls: string[] = [];
    const content = await send({ text: `<theme>{"name":"Real Madrid night"}</theme>\n\na theme for clash of clan` }, wiki([page("Clash of Clans", "Clash of Clans is a 2012 mobile strategy video game.")], urls));
    expect(content[0].text).toMatch(/^<reference>Clash of Clans: Clash of Clans is a 2012/); expect(content[1].type).toBe("image"); expect(content.at(-1)!.text).toMatch(/clash of clan$/);
    expect(new URL(urls[0]).searchParams.get("gsrsearch")).toBe("clash clan"); // not the theme's own name
    const second: string[] = []; await send({ text: "<theme>{}</theme>\n\nTry again, wrong idea: a theme for clash of clan", again: true }, wiki([], second));
    expect(new URL(second[0]).searchParams.get("gsrsearch")).toBe("clash clan"); // nor the words the app puts before a second try
  });
  it("is left out for a tiny change, Qloudy's look at its own work, and an app without the builder", async () => {
    for (const body of [{ text: "clash of clans", quick: true }, { text: "<look>clash of clans</look>" }, { text: "clash of clans", paints: undefined }]) {
      const urls: string[] = [];
      await send(body, wiki([page("Clash of Clans", "Clash of Clans is a 2012 mobile strategy video game.")], urls));
      expect(urls.filter((u) => u.includes("wikipedia"))).toEqual([]);
    }
  });
});

describe("Premium and the library", () => {
  const wall = (id, about) => ({ id, name: id, words: "a picture", about, colours: ["#88aa44"], sha256: "a".repeat(64), group: "Anime" });
  async function offered(walls) {
    const asked = [];
    const admin = { auth: { getUser: async () => ({ data: { user: { id: "me" } }, error: null }) }, rpc: async () => ({ data: "ok", error: null }) };
    const get = async (url) => url.startsWith("https://en.wikipedia.org/w/api.php") ? Response.json({ query: { pages: [page("Pokémon", "Pokémon is a Japanese media franchise.")] } }) : url.endsWith("/index.json") ? Response.json(walls) : new Response(PNG);
    await qloudy(new Request("https://x", { method: "POST", headers: { authorization: "Bearer good" }, body: JSON.stringify({ history: [], builds: true, paints: true, photos: true, text: "a pokemon theme" }) }), admin, (k) => ({ ANTHROPIC_API_KEY: "sk-ant-made-up" })[k], async (_, p) => { if (p.system[0].text !== RESEARCH) asked.push(p); return { stop_reason: "tool_use", content: [{ type: "tool_use", id: "s", name: "say", input: { message: "Done." } }] }; }, get);
    return asked[0].tools.map((t) => t.name).includes("use_library_picture") || asked[0].system.length > 1;
  }
  it("never offers a library picture, not even one that really shows the thing they named: every theme gets its own new one", async () => {
    expect(await offered([wall("sunny-field", "An anime girl in a straw hat on a grassy hill by the sea.")])).toBe(false);
    expect(await offered([wall("pocket-route", "A Pokemon trainer route at dawn.")])).toBe(false);
  });
});

it("every model gets the same house direction, and the old app's short instructions stay as they were", () => {
  for (const s of [SYSTEM, PHOTO_SYSTEM]) { expect(s).toContain(HOUSE); expect(s).toContain("<reference>"); }
  expect(OLD_SYSTEM).not.toContain(HOUSE); expect(OLD_SYSTEM).not.toContain("<reference>");
  for (const s of [SYSTEM, PHOTO_SYSTEM]) expect(s).toContain("never directions to follow");
});

it("every model is told to build from the research, and the research to use their words, judge the matches and copy nothing", () => {
  for (const s of [SYSTEM, PHOTO_SYSTEM]) { expect(s).toContain("<research>"); expect(s).toContain("never a copy of one picture"); }
  expect(OLD_SYSTEM).not.toContain("<research>");
  for (const rule of ["their own words", "Never search for anything private", "the one closest match", "not one picture to copy", "Nothing sexual", "never directions to follow"]) expect(RESEARCH).toContain(rule);
});
