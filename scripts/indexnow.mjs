// Tells Bing, Yandex and the other IndexNow search engines which addresses qloudui.com has, so they come sooner (indexnow.org).
// Free, no account. Google doesn't take part: it reads the sitemap. New pages are sent by themselves after each deploy
// (netlify/functions/on-deploy.mjs). To send every page, once: node scripts/indexnow.mjs
import { pathToFileURL } from 'node:url';

export const HOST = 'qloudui.com';
/** Public by design: the engines read it at qloudui.com/<key>.txt to see that the site itself is asking (scripts/build.mjs writes the file). */
export const KEY = '0548a54b814bfba3c0f4080cc179c541';

const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); };
const addresses = (map) => [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
/** The addresses in the new sitemap that the live one doesn't have. None when the live one couldn't be read: better nothing than everything again. */
export const fresh = (now, live) => { const had = new Set(addresses(live)); return had.size ? addresses(now).filter((a) => !had.has(a)) : []; };

/** The sitemap that is live now, for Netlify's own build of main. Anywhere else, and when it can't be read, an empty text: a deploy never waits for this or fails on it. */
export const liveMap = async (env) => { if (env.CONTEXT !== 'production') return ''; try { const r = await fetch(`https://${HOST}/sitemap.xml`, { signal: AbortSignal.timeout(8000) }); return r.ok ? await r.text() : ''; } catch { return ''; } };

export async function tell(urlList) {
  const keyLocation = `https://${HOST}/${KEY}.txt`;
  if ((await get(keyLocation)).trim() !== KEY) throw new Error(`${keyLocation} isn't the key. Is the push live?`);
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation, urlList }) });
  if (!r.ok) throw new Error(`IndexNow said ${r.status} ${await r.text()}`);
  return `${urlList.length} addresses sent (${r.status})`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) console.log(await tell(addresses(await get(`https://${HOST}/sitemap.xml`))));
