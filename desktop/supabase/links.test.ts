// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { linksIn, pictureAt } from "./functions/_shared/links";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]);
const page = (html: string) => new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
const photo = (bytes: Uint8Array = JPEG) => new Response(bytes as BodyInit, { headers: { "content-type": "image/jpeg" } });
const to = (location: string) => new Response(null, { status: 302, headers: { location } });
/** A pretend web: what each address answers. Anything else is a failure the test should see. */
const web = (sites: Record<string, () => Response>) => vi.fn(async (u: string | URL | Request, init?: RequestInit) => {
  expect(init?.redirect).toBe("manual"); // or a redirect could lead where the first address may not
  const s = sites[String(u)]; if (!s) throw new Error(`asked for ${u}`); return s();
});
const signal = new AbortController().signal;

describe("links in a message", () => {
  it("finds the addresses someone typed, at most three, once each, without the sentence round them", () => {
    expect(linksIn("<theme>{\"a\":\"https://theme.example/\"}</theme>\n\nlike https://pin.it/abc, and (https://a.example/x?b=1&c=2). Also https://pin.it/abc!")).toEqual(["https://pin.it/abc", "https://a.example/x?b=1&c=2"]);
    expect(linksIn("https://en.wikipedia.org/wiki/Dune_(2021_film) (see https://en.wikipedia.org/wiki/Dune_(novel)).")).toEqual(["https://en.wikipedia.org/wiki/Dune_(2021_film)", "https://en.wikipedia.org/wiki/Dune_(novel)"]);
    expect(linksIn("https://a.example/1 https://a.example/2 https://a.example/3 https://a.example/4")).toHaveLength(3);
    expect(linksIn("no links, http://plain.example and https://")).toEqual([]);
  });
  it("isn't slowed down by a message made to be slow", () => {
    const t = performance.now();
    for (const s of [`https://a${".".repeat(110_000)}x`, `https://a.example/${")".repeat(1900)} `.repeat(60), "https://".repeat(15_000), "https://a.b/) ".repeat(8000)]) linksIn(s);
    expect(performance.now() - t).toBeLessThan(500);
  });

  it("gets the picture a page shares, through redirects and with & written as &amp;", async () => {
    const get = web({
      "https://pin.it/abc": () => to("https://a.example/post/1"),
      "https://a.example/post/1": () => page(`<head><meta content="/736x/a.jpg?x=1&amp;y=2" data-app="true" property="og:image"/></head>`),
      "https://a.example/736x/a.jpg?x=1&y=2": () => photo(),
    });
    expect(await pictureAt("https://pin.it/abc", get, signal)).toEqual({ media_type: "image/jpeg", data: btoa(String.fromCharCode(...JPEG)) });
  });

  it("takes a link straight to a picture, and goes by its bytes, not by what the site calls it", async () => {
    expect(await pictureAt("https://a.example/x", web({ "https://a.example/x": () => photo() }), signal)).toMatchObject({ media_type: "image/jpeg" });
    expect(await pictureAt("https://a.example/x", web({ "https://a.example/x": () => photo(new TextEncoder().encode("<svg onload=1>")) }), signal)).toBeNull();
  });

  it("asks Pinterest's own preview service for a pin, in any country, and its page when that fails", async () => {
    const ask = "https://www.pinterest.com/oembed.json?url=https%3A%2F%2Fwww.pinterest.com%2Fpin%2F12%2F";
    const get = web({ "https://pin.it/abc": () => to("https://it.pinterest.com/pin/night-city--12/?lp=true"), [ask]: () => new Response(JSON.stringify({ thumbnail_url: "https://i.pinimg.com/236x/a.jpg" })), "https://i.pinimg.com/736x/a.jpg": () => photo() });
    expect(await pictureAt("https://pin.it/abc", get, signal)).toBeTruthy();
    expect(get).toHaveBeenCalledTimes(3);
    const page2 = web({ [ask]: () => new Response("busy", { status: 500 }), "https://www.pinterest.com/pin/12/": () => page(`<meta property='og:image' content='https://i.pinimg.com/736x/b.jpg'>`), "https://i.pinimg.com/736x/b.jpg": () => photo() });
    expect(await pictureAt("https://www.pinterest.com/pin/12/", page2, signal)).toBeTruthy();
  });

  it("takes Pinterest's no for an answer: no page, no second try", async () => {
    for (const status of [401, 403, 429]) {
      const get = web({ "https://pin.it/abc": () => to("https://www.pinterest.it/pin/12/sent/?invite_code=x"), "https://www.pinterest.com/oembed.json?url=https%3A%2F%2Fwww.pinterest.com%2Fpin%2F12%2F": () => new Response("", { status }) });
      expect(await pictureAt("https://pin.it/abc", get, signal)).toBeNull();
      expect(get).toHaveBeenCalledTimes(2);
    }
  });

  it("never goes to a private address, not from the message, a redirect or a page", async () => {
    const bad = ["http://a.example/", "https://localhost/", "https://127.0.0.1/", "https://2130706433/", "https://0x7f.1/", "https://[::1]/", "https://169.254.169.254/latest/", "https://db.internal/", "https://printer.local/", "https://intranet/", "https://a.localhost/", "https://a.example:8443/", "https://me:pw@a.example/", "https://localhost./", "file:///etc/passwd"];
    for (const u of bad) {
      const none = web({});
      expect([u, await pictureAt(u, none, signal), none.mock.calls.length]).toEqual([u, null, 0]);
      const hop = web({ "https://a.example/x": () => to(u) });
      expect([u, await pictureAt("https://a.example/x", hop, signal), hop.mock.calls.length]).toEqual([u, null, 1]);
      const meta = web({ "https://a.example/x": () => page(`<meta property="og:image" content="${u}">`) });
      expect([u, await pictureAt("https://a.example/x", meta, signal), meta.mock.calls.length]).toEqual([u, null, 1]);
    }
  });

  it("gives up on loops, pages without a picture, files that are too big and sites that are down", async () => {
    expect(await pictureAt("https://a.example/x", web({ "https://a.example/x": () => to("https://a.example/x") }), signal)).toBeNull();
    expect(await pictureAt("https://a.example/x", web({ "https://a.example/x": () => page("<p>hello</p>") }), signal)).toBeNull();
    const big = new Uint8Array(4_000_000); big.set(JPEG);
    expect(await pictureAt("https://a.example/x", web({ "https://a.example/x": () => photo(big) }), signal)).toBeNull();
    expect(await pictureAt("https://a.example/x", async () => { throw new Error("down"); }, signal)).toBeNull();
  });
});
