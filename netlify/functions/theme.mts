/*
 * https://qloudui.com/t/<id>: the link people share for a published theme. A chat or a post reads the title and picture here, because the
 * app's own addresses sit after a # that no server ever sees; a person goes straight on to the theme's page in the app.
 * It asks QloudUI's server as a signed-out visitor, with the same public key the website carries, so the server's own rules decide what
 * may be shown. A theme that is private, taken off or not there gets the same page as a wrong link: nothing about it.
 */
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const PICTURE = /^[0-9a-f-]{36}\/[0-9a-f-]{36}(\.cover)?\.jpg$/;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
type Theme = { name: string; about: string; picture: string | null; profiles: { name: string } | null };

async function themeOf(id: string, env: Record<string, string | undefined>): Promise<Theme | null> {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = env;
  if (!url || !key) return null;
  try {
    const r = await fetch(`${url}/rest/v1/themes?id=eq.${id}&select=name,about,picture,profiles(name)&limit=1`, { headers: { apikey: key }, signal: AbortSignal.timeout(4000) });
    return r.ok ? ((await r.json())[0] ?? null) : null;
  } catch { return null; } // the link still works, only without its picture
}

export async function page(req: Request, env: Record<string, string | undefined>): Promise<Response> {
  const id = new URL(req.url).pathname.split("/")[2]?.toLowerCase() ?? "", real = UUID.test(id), t = real ? await themeOf(id, env) : null;
  const to = real ? `/app/#/market/theme/${id}` : "/app/#/market";
  const title = t ? `${t.name} by ${t.profiles?.name ?? "someone"}` : "A theme on QloudUI", about = t?.about || "See it, then install it on your own desktop with QloudUI.";
  const image = t?.picture && PICTURE.test(t.picture) ? `${env.VITE_SUPABASE_URL}/storage/v1/object/public/themes/${t.picture}` : "https://qloudui.com/assets/wall-midnight-city.webp";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:site_name" content="QloudUI">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}">${real ? `<meta property="og:url" content="https://qloudui.com/t/${id}">` : ""}
<meta property="og:image" content="${esc(image)}"><meta property="og:image:alt" content="${esc(t ? `The wallpaper of ${t.name}` : "A desktop made with QloudUI")}">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url=${to}">
</head><body><p><a href="${to}">Open ${esc(t?.name ?? "the Marketplace")} on QloudUI</a></p></body></html>`;
  return new Response(html, { headers: {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "public, max-age=60", // short: a theme taken down or made private stops showing within a minute
    "content-security-policy": "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", // netlify.toml's headers don't reach a function's page
    "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin",
  } });
}

declare const process: { env: Record<string, string | undefined> }; // Netlify runs this in Node; the app has no types for it
export default (req: Request) => page(req, process.env);
export const config = { path: "/t/:id" };
