import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-ignore no @types/node here
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
// @ts-ignore
import { tmpdir } from "node:os";
// @ts-ignore plain JavaScript: the website's build runs it as it is
import { joined, suits } from "../../../scripts/verse.mjs";
// @ts-ignore the same
import { fresh, KEY, liveMap } from "../../../scripts/indexnow.mjs";
// @ts-ignore the same
import { leaks, privateIn } from "../../../scripts/private.mjs";
// @ts-ignore the same
import onDeploy from "../../../netlify/functions/on-deploy.mjs";
// @ts-ignore the same
import { CURSOR_KINDS, SUBJECTS } from "../../../verse/topics.mjs";
import catalogue from "../../resources/catalogue/index.json";

afterEach(() => vi.unstubAllGlobals());

describe("something new on the site", () => {
  const subject = (at: string) => (SUBJECTS as { at: string; words: string[]; not?: string[] }[]).find((s) => s.at === at)!;
  it("joins the pages its words fit, after the ones chosen by hand, and once", () => {
    const old = { words: "sky cloud" }, sea = { words: "sea of clouds" }, car = { words: "car japan sunset" }, gate = { words: "torii gate" };
    expect(joined([old], [sea, old, car, gate], suits(subject("cloud-wallpapers")))).toEqual([old, sea]);
    expect([old, sea, car, gate].filter(suits(subject("japan-wallpapers")))).toEqual([gate]);
  });
  it("can use every cursor page's address as a tag", () => { for (const k of CURSOR_KINDS as { at: string }[]) expect(catalogue.filter((e) => e.kind === "cursor" && e.tags.includes(k.at)).length, k.at).toBeGreaterThan(0); });
  it("is what the live sitemap doesn't have yet, and nothing when that can't be read", () => {
    const map = (...at: string[]) => at.map((a) => `<url><loc>${a}</loc><image:image><image:loc>${a}.jpg</image:loc></image:image></url>`).join("");
    expect(fresh(map("a", "b"), map("a"))).toEqual(["b"]);
    expect(fresh(map("a"), map("a", "gone"))).toEqual([]);
    expect(fresh(map("a", "b"), "<h1>Back soon</h1>")).toEqual([]);
  });
  it("never holds up a deploy when the live site doesn't answer well", async () => {
    const answers = [() => new Response("<loc>a</loc>"), () => new Response("busy", { status: 503 }), () => { throw new Error("no line"); }, () => ({ ok: true, text: () => Promise.reject(new Error("cut off")) })], ask = vi.fn(() => answers.shift()!());
    vi.stubGlobal("fetch", ask);
    expect(await liveMap({})).toBe(""); expect(await liveMap({ CONTEXT: "deploy-preview" })).toBe(""); expect(ask).not.toHaveBeenCalled();
    for (const said of ["<loc>a</loc>", "", "", ""]) expect(await liveMap({ CONTEXT: "production" })).toBe(said);
  });
  it("is told to the search engines after a deploy of the real site only", async () => {
    const asked: [string, string?][] = [];
    vi.stubGlobal("fetch", async (url: string, o?: { body: string }) => { asked.push([url, o?.body]); return new Response(url.endsWith(".txt") ? KEY : url.endsWith(".json") ? '["https://qloudui.com/verse/new/"]' : ""); });
    await onDeploy.deploySucceeded({ deploy: { context: "deploy-preview", permalinkUrl: "https://p.example" } });
    expect(asked).toEqual([]);
    await onDeploy.deploySucceeded({ deploy: { context: "production", permalinkUrl: "https://p.example" } });
    expect(asked[0][0]).toBe("https://p.example/new-addresses.json");
    expect(JSON.parse(asked[asked.length - 1][1]!).urlList).toEqual(["https://qloudui.com/verse/new/"]);
  });
});

describe("the check before anything goes public", () => {
  const token = (role: string) => `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ role, iss: "made up" })).replace(/=/g, "")}.${"s".repeat(20)}`;
  it("finds private things", () => {
    // each one is made up, and put together here so that no scanner takes this file for a leak
    const made: Record<string, string> = {
      "a private key": "-----BEGIN " + "PRIVATE KEY-----", "a payment key": "sk_" + "live_" + "0".repeat(12), "a server key": "sb_" + "secret_" + "0".repeat(12), "an AI key": "sk-" + "ant-" + "0".repeat(12),
      "a GitHub key": "gh" + "p_" + "0".repeat(24), "a chat bot key": "discord.com/api/" + "webhooks/1/x", "a phone number": "+39 " + "000 000 0000", "a folder on someone's computer": "C:\\Users" + "\\someone",
      "an email address": "someone" + "@mail.test", "the database's master key": token("service_role"),
    };
    for (const [kind, text] of Object.entries(made)) expect(privateIn(`a = "${text}";`), kind).toEqual([kind]);
  });
  it("finds the other ways to write them", () => {
    for (const t of ["+1 " + "555 000 0000", "tel:+39" + "0000000000"]) expect(privateIn(t), t).toEqual(["a phone number"]);
    for (const t of ["C:/Users" + "/someone/x", "c:\\\\Users" + "\\\\someone", '"/Users' + '/someone/x"', " /home" + "/someone"]) expect(privateIn(t), t).toEqual(["a folder on someone's computer"]);
  });
  it("reads every file of the site, and knows the contact of the privacy policy", async () => {
    const dir = await mkdtemp(`${tmpdir()}/leaks-`), mail = "owner" + "@mail.test";
    await mkdir(`${dir}/a`);
    for (const [f, text] of [["privacy.html", mail], ["a/notes.MD", "sk-" + "ant-" + "0".repeat(12)], ["a/dump.SQL", ""], [".env.local", ""], ["fine.js", "let a=(b)+4294967296"], ["picture.webp", mail]]) await writeFile(`${dir}/${f}`, text);
    const found = (env: object) => leaks(dir, env).then((l: string[]) => l.map((x) => x.replace(/\\/g, "/").split("/").pop()).sort());
    const always = [".env.local: a file that isn't for the public", "dump.SQL: a file that isn't for the public", "notes.MD: an AI key"];
    expect(await found({ LEGAL_EMAIL: ` ${mail}\n` })).toEqual(always);
    expect(await found({})).toEqual([...always, "privacy.html: an email address"]);
  });
  it("lets through what may be public", () => {
    for (const ok of ["you@example.com", "UID:new-year-2027@qloudui.com\r\n", token("anon"), "'/home/web_user'", "C:\\Users\\you\\Pictures", "icon@2x.png?", "2026-12-27", "+1", "sb_publishable_" + "0".repeat(20)]) expect(privateIn(ok), ok).toEqual([]);
    expect(privateIn("Write to owner" + "@mail.test", ["owner" + "@mail.test"])).toEqual([]); // the contact in the privacy policy
  });
});
