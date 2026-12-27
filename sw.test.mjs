import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile } from 'node:fs/promises'; import vm from 'node:vm';
const src = await readFile(new URL('./sw.js', import.meta.url), 'utf8');
/** The worker, with a browser around it that is as small as it needs. */
function worker(languages, net) {
  const on = {}, self = { navigator: { languages }, skipWaiting() {}, clients: { claim: async () => {} }, registration: { navigationPreload: { enable: async () => {} } }, addEventListener: (k, f) => { on[k] = f; } };
  vm.runInNewContext(src, { self, fetch: net, Response });
  return (mode, preloadResponse) => { let answer; on.fetch({ request: { mode }, preloadResponse, respondWith: (r) => { answer = r; } }); return answer; };
}
const down = async () => { throw new TypeError('no network'); };
test('without a connection a page is Qloudy, in the visitor’s language', async () => {
  const r = await worker(['nl-NL', 'it-IT', 'en'], down)('navigate'), html = await r.text();
  assert.equal(r.status, 503); assert.match(html, /<html lang="it">/); assert.match(html, /Sei offline/); assert.match(r.headers.get('content-security-policy'), /default-src 'none'/);
  assert.match(await (await worker(['nl'], down)('navigate')).text(), /You're offline/);
});
test('with a connection every page is the network’s own, and files are never touched', async () => {
  const page = new Response('the page'), early = new Response('fetched while waking up');
  assert.equal(await worker(['en'], async () => page)('navigate'), page);
  assert.equal(await worker(['en'], down)('navigate', Promise.resolve(early)), early);
  assert.equal(worker(['en'], down)('no-cors'), undefined);
});
test('it speaks every language the landing page does, three lines each, and keeps no copies', async () => {
  const { LANGS } = await import('./scripts/lang.mjs');
  for (const { id } of LANGS) { const html = await (await worker([id], down)('navigate')).text(); assert.match(html, new RegExp(`<html lang="${id.slice(0, 2)}">`)); assert.doesNotMatch(html, /undefined/); }
  assert.doesNotMatch(src, /caches\./);
});
