/*
 * Qloudy looks at links. Claude can read a page's words by itself but never sees its pictures, so this finds the one picture a page
 * shares for previews (og:image, or Pinterest's own preview service) and hands it over with the message. The addresses come from a
 * stranger's message or a stranger's page, so every hop is checked: https, a public name, no port or password. What comes back goes
 * to Claude alone, and only when its bytes are a picture.
 */
export type Picture = { media_type: string; data: string };
type Get = (url: string, init: RequestInit) => Promise<Response>;
const US = "QloudUI link preview (+https://qloudui.com)"; // said openly, so a site can refuse us
const MAX_PAGE = 2_000_000, MAX_FILE = 2_500_000, HOPS = 5;
export const MAX_LINKS = 3;

/** The address when it's a public https one, else null. shortcut: a public name that points at a private address still gets through; nothing but a picture ever comes back, and Supabase's functions have no private network of ours to reach. */
function open(address: string, base?: string): URL | null {
  let u: URL;
  try { u = new URL(address, base); } catch { return null; }
  const host = u.hostname.replace(/\.$/, ""); // the URL parser has already turned 2130706433 and 0x7f.1 into 127.0.0.1
  const named = /\.[a-z][a-z0-9-]*$/i.test(host) && !/\.(local|localhost|internal|lan|home|corp|arpa)$/i.test(host); // a dot and a name at the end: not an IP address, not "intranet"
  return u.protocol === "https:" && !u.port && !u.username && !u.password && named ? u : null;
}

/** An address as it was meant: without the full stop or bracket of the sentence round it, but with a bracket of its own, as in /Dune_(2021_film). */
function tidy(u: string): string {
  let end = u.length, extra = u.split(")").length - u.split("(").length; // closing brackets with no opening one
  for (; end > 0; end--) {
    const c = u[end - 1];
    if (c === ")" ? extra-- <= 0 : !".,;:!?]}*".includes(c)) break;
  }
  return u.slice(0, end);
}
/** The web addresses in one message, at most three. */
export function linksIn(message: string): string[] {
  const found = (message.replace(/^<theme>[\s\S]*?<\/theme>/, "").match(/https:\/\/[^\s<>"'`]+/g) ?? []).slice(0, 20).filter((u) => u.length <= 2000).map(tidy); // both limits keep a hostile message from taking the server's time
  return [...new Set(found)].filter((u) => open(u)).slice(0, MAX_LINKS);
}

/** The body, or null past `max` bytes. */
async function body(r: Response, max: number): Promise<Uint8Array | null> {
  const reader = r.body?.getReader(), parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = (await reader?.read()) ?? { done: true, value: undefined };
    if (done || !value) break;
    size += value.length;
    if (size > max) { await reader!.cancel(); return null; }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  parts.reduce((at, p) => (all.set(p, at), at + p.length), 0);
  return all;
}
/** What kind of picture the bytes are. The site's own word for it is not asked. */
export function kind(b: Uint8Array): string | null {
  const at = (i: number, s: string) => [...s].every((c, n) => b[i + n] === c.charCodeAt(0));
  return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "image/jpeg" : at(1, "PNG") && b[0] === 0x89 ? "image/png" : at(0, "RIFF") && at(8, "WEBP") ? "image/webp" : at(0, "GIF8") ? "image/gif" : null;
}
function base64(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
/** The picture a page names for previews. */
function shared(html: string): string | null {
  for (const [tag] of html.matchAll(/<meta\b[^<>]*>/gi)) {
    if (!/\b(?:property|name)\s*=\s*["'](?:og:image(?::url|:secure_url)?|twitter:image)["']/i.test(tag)) continue;
    const c = /\bcontent\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(tag);
    if (c) return (c[1] ?? c[2]).replace(/&(?:amp|#38|#x26);/gi, "&");
  }
  return null;
}

/** The picture behind a link, or null. Never throws. `page`: whether the answer may still be a page that names one. */
export async function pictureAt(link: string, get: Get, signal: AbortSignal, page = true): Promise<Picture | null> {
  try {
    let u = open(link);
    for (let hop = 0; u && hop < HOPS; hop++) {
      const pin = page && /(^|\.)pinterest(\.[a-z]{2,3}){1,2}$/.test(u.hostname) && /\/pin\/(?:[^/]*--)?(\d+)/.exec(u.pathname);
      if (pin) { // its page is 1.5 MB, and this answers in under 1 KB
        const r = await get(`https://www.pinterest.com/oembed.json?url=${encodeURIComponent(`https://www.pinterest.com/pin/${pin[1]}/`)}`, { redirect: "manual", signal, headers: { "user-agent": US } }).catch(() => null);
        if (r && [401, 403, 429].includes(r.status)) return null; // refused: Pinterest limits automated visits, so no other way in is tried
        const small: unknown = r?.ok ? (await r.json().catch(() => null))?.thumbnail_url : null;
        const got = typeof small === "string" ? (await pictureAt(small.replace("/236x/", "/736x/"), get, signal, false)) ?? (await pictureAt(small, get, signal, false)) : null;
        if (got) return got;
      }
      const r: Response = await get(u.href, { redirect: "manual", signal, headers: { "user-agent": US, accept: "image/webp,image/png,image/jpeg,text/html;q=0.9" } });
      if (r.status >= 300 && r.status < 400) { const on = r.headers.get("location"); await r.body?.cancel(); u = on ? open(on, u.href) : null; continue; }
      if (!r.ok) { await r.body?.cancel(); return null; }
      const html = (r.headers.get("content-type") ?? "").includes("html"), b = await body(r, html ? MAX_PAGE : MAX_FILE);
      if (!b) return null;
      const type = kind(b);
      if (type) return b.length <= MAX_FILE ? { media_type: type, data: base64(b) } : null;
      const next = html && page ? shared(new TextDecoder().decode(b)) : null, to = next && open(next, u.href);
      return to ? await pictureAt(to.href, get, signal, false) : null;
    }
  } catch { /* down, too slow or not a page: the reply says the link couldn't be opened */ }
  return null;
}
