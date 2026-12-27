// node --test opening/edge.test.mjs: the live site's side of the gate, with Netlify played by this file
import test from 'node:test'; import assert from 'node:assert/strict';
const env = {}; globalThis.Netlify = { env: { get: (n) => env[n] } };
const KEY = 'a-long-test-key-1234', real = Date.now; let asked = 0;
globalThis.fetch = async (u) => { asked++; assert.equal(new URL(u).pathname, '/opening/index.html'); return new Response('<head><!--opening-time--></head>', { headers: { 'content-security-policy': "default-src 'self'", etag: 'x' } }); };
const { default: edge, config } = await import('../netlify/edge-functions/opening.ts');
const ask = (path, { zone = 'Europe/Rome', at = '2026-12-31T12:00:00Z', ...init } = {}) => { Date.now = () => Date.parse(at); return edge(new Request(`https://qloudui.com${path}`, init), { geo: { timezone: zone } }).finally(() => { Date.now = real; }); };
test('a closed page is the countdown, with the site\'s own policy and the moment it opens', async () => {
  const home = await ask('/'), html = await home.text();
  assert.equal(home.status, 200); assert.equal(home.headers.get('content-security-policy'), "default-src 'self'"); assert.equal(home.headers.get('etag'), null); assert.equal(home.headers.get('cache-control'), 'no-store');
  assert.match(html, new RegExp(`opening-at" content="${Date.parse('2026-12-31T23:00:00Z')}"`)); assert.match(html, /opening-zone" content="Europe\/Rome"/);
  const other = await ask('/verse/'); assert.equal(other.status, 503); assert.equal(other.headers.get('retry-after'), 'Thu, 31 Dec 2026 23:00:00 GMT');
  assert.equal(await (await ask('/', { method: 'HEAD' })).text(), '');
});
test('New Zealand gets the site itself, and so does everyone after midnight', async () => {
  assert.equal(await ask('/', { zone: 'Pacific/Auckland' }), undefined); assert.equal(await ask('/app/', { at: '2026-12-31T23:00:00Z' }), undefined);
});
test('the key lets one browser in, and only when there is one', async () => {
  assert.equal((await ask(`/?key=${KEY}`)).status, 200); assert.equal((await ask('/?key=')).status, 200); // no variable, no way in
  env.OPENING_KEY = 'short'; assert.equal((await ask('/?key=short')).status, 200);
  env.OPENING_KEY = KEY; assert.equal((await ask('/?key=wrong')).status, 200);
  const r = await ask(`/verse/?key=${KEY}&a=1`); assert.equal(r.status, 302); assert.equal(r.headers.get('location'), '/verse/?a=1');
  const cookie = r.headers.get('set-cookie').split(';')[0]; assert.match(r.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/);
  assert.equal(await ask('/verse/', { headers: { cookie: `x=1; ${cookie}` } }), undefined);
  assert.equal((await ask('/verse/', { headers: { cookie: 'qloudui-in=no' } })).status, 503);
});
test('the page it reads is never behind the gate itself', () => assert.ok(config.excludedPath.includes('/opening/*')));
