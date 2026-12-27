/*
 * Until 1 January 2027, 00:00 where the visitor is, every page of qloudui.com is the countdown (opening/gate.js decides, opening/index.html
 * is the page). "Where" comes from their internet address, so a VPN to New Zealand opens the site early.
 * The way in for the people who make QloudUI: set OPENING_KEY on Netlify (at least 16 characters, never in this public repository), then open
 * https://qloudui.com/?key=THE-KEY once in each browser. Without the variable there is no way in.
 * Delete this file after 1 January 2027, 12:00 UTC. Until then it opens for everyone by itself.
 */
import { gate, LAST } from "../../opening/gate.js";

type Context = { geo?: { timezone?: string } };
declare const Netlify: { env: { get(name: string): string | undefined } };
const COOKIE = "qloudui-in";

export default async (req: Request, context: Context): Promise<Response | undefined> => {
  const url = new URL(req.url), now = Date.now(), g = gate({ path: url.pathname, zone: context.geo?.timezone, now });
  if (g.open) return;
  const key = Netlify.env.get("OPENING_KEY") ?? "", good = key.length >= 16;
  if (good && url.searchParams.get("key") === key) {
    url.searchParams.delete("key");
    return new Response(null, { status: 302, headers: { location: url.pathname + url.search, "cache-control": "no-store", "set-cookie": `${COOKIE}=${encodeURIComponent(key)}; Path=/; Max-Age=${Math.ceil((LAST - now) / 1000)}; HttpOnly; Secure; SameSite=Lax` } });
  }
  if (good && (req.headers.get("cookie") ?? "").split(/;\s*/).includes(`${COOKIE}=${encodeURIComponent(key)}`)) return;

  const page = await fetch(new URL("/opening/index.html", url)), headers = new Headers({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  if (!page.ok) return; // better the site a little early than nothing at all
  for (const h of ["content-security-policy", "x-content-type-options", "referrer-policy", "permissions-policy"]) { const v = page.headers.get(h); if (v) headers.set(h, v); } // netlify.toml's, for /opening/*
  if (url.pathname !== "/") headers.set("retry-after", new Date(g.at).toUTCString()); // tells search engines to keep the page they know and come back
  const html = (await page.text()).replace("<!--opening-time-->", `<meta name="opening-at" content="${g.at}"><meta name="opening-now" content="${Date.now()}"><meta name="opening-zone" content="${g.zone}">`);
  return new Response(req.method === "HEAD" ? null : html, { status: url.pathname === "/" ? 200 : 503, headers });
};

// bypass: if this file ever breaks, people get the site, not an error page
export const config = { path: "/*", onError: "bypass", excludedPath: ["/opening/*", "/assets/*", "/app/assets/*", "/library/*", "/catalogue/*", "/verse/fonts/*"] };
