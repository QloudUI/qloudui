import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "../../netlify/functions/theme.mts";

const ID = "33333333-3333-4333-8333-333333333333", env = { VITE_SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co", VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test" };
const open = async (path: string, rows: unknown, with_: object = env) => {
  const ask = vi.fn(async (_u: string, _i?: RequestInit) => { if (rows instanceof Error) throw rows; return new Response(JSON.stringify(rows)); }); vi.stubGlobal("fetch", ask);
  const r = await page(new Request(`https://qloudui.com${path}`), with_ as never), html = await r.text();
  return { r, ask, doc: new DOMParser().parseFromString(html, "text/html"), html };
};
const meta = (d: Document, p: string) => d.querySelector(`meta[property="${p}"], meta[name="${p}"]`)?.getAttribute("content");
afterEach(() => { vi.unstubAllGlobals(); });

describe("a theme's share link", () => {
  it("names the theme and shows its picture to whoever reads the page, and sends people on to it", async () => {
    const { r, ask, doc } = await open(`/t/${ID}`, [{ name: "Night", about: "Dark and quiet.", picture: `${ID}/${ID}.cover.jpg`, profiles: { name: "Ada" } }]);
    expect(r.status).toBe(200);
    expect([doc.title, meta(doc, "og:title"), meta(doc, "og:description"), meta(doc, "og:image")]).toEqual(["Night by Ada", "Night by Ada", "Dark and quiet.", `${env.VITE_SUPABASE_URL}/storage/v1/object/public/themes/${ID}/${ID}.cover.jpg`]);
    expect(doc.querySelector("meta[http-equiv=refresh]")!.getAttribute("content")).toBe(`0; url=/app/#/market/theme/${ID}`);
    expect(doc.querySelector("a")!.getAttribute("href")).toBe(`/app/#/market/theme/${ID}`);
    expect(ask.mock.calls[0][1]!.headers).toEqual({ apikey: "sb_publishable_test" }); // as a signed-out visitor: the server hides what isn't public
  });

  it("can't be made to run or load anything by a theme's name, line or picture", async () => {
    const bad = `"><script>alert(1)</script><meta http-equiv="refresh" content="0; url=https://evil.example">`;
    const { doc, r } = await open(`/t/${ID}`, [{ name: bad, about: bad, picture: `https://evil.example/x.jpg"><b>`, profiles: { name: bad } }]);
    expect(doc.querySelectorAll("script, b, meta[http-equiv=refresh]")).toHaveLength(1); // only its own refresh
    expect(doc.title).toContain("<script>");
    expect(meta(doc, "og:image")).toBe("https://qloudui.com/assets/wall-midnight-city.webp");
    expect(r.headers.get("content-security-policy")).toContain("default-src 'none'");
  });

  it("says the same for a theme that's private, gone or never there, and when the server is down", async () => {
    const gone = await open(`/t/${ID}`, []), down = await open(`/t/${ID}`, new Error("down")), unset = await open(`/t/${ID}`, [], {});
    expect(gone.doc.title).toBe("A theme on QloudUI");
    expect([down.html, unset.html]).toEqual([gone.html, gone.html]);
    expect(unset.ask).not.toHaveBeenCalled();
  });

  it("never asks the server about something that isn't a theme's id", async () => {
    for (const path of ["/t/", "/t/x%22", "/t/..%2Fprofiles", `/t/${ID}&select=*`]) {
      const { ask, doc } = await open(path, []);
      expect(ask).not.toHaveBeenCalled();
      expect(doc.querySelector("a")!.getAttribute("href")).toBe("/app/#/market");
    }
  });
});
