// node --test opening/words.test.mjs: every sentence of the countdown exists in all eight other languages, with its blanks and its bold
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile, readdir } from 'node:fs/promises';
const read = (f) => readFile(new URL(f, import.meta.url), 'utf8'), html = (await read('index.html')).replace(/<head>[\s\S]*<\/head>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->|<noscript>[\s\S]*?<\/noscript>/g, ''), js = (await Promise.all(['opening.js', 'early.js', 'ask.js', 'hello.js'].map(read))).join();
const NAMES = new Set(['QloudUI', 'Instagram', 'X', 'Reddit', 'Medium', 'YouTube', 'TikTok', 'Discord', 'Telegram', 'Threads', 'Bluesky', 'Pinterest', 'LinkedIn', 'Facebook', '0', '×']), whole = [/<p class="when">(.*?)<\/p>/, /<p class="fine join-terms" hidden>(.*?)<\/p>/].map((r) => r.exec(html)[1]); // translated in one piece, links and all
const said = [...whole, ...whole.reduce((h, w) => h.replace(w, ''), html).split(/<[^>]*>/), ...[...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]), ...[...js.matchAll(/T\('([^'\d][^']*)'/g)].map((m) => m[1]), ...[...js.matchAll(/\['[A-Z]\w+\/\w+', '([^']+)'\]/g)].map((m) => m[1])].filter((s) => s.trim() && !NAMES.has(s.trim())).map((s) => (/^ in \{/.test(s) ? s : s.trim()));
const files = (await readdir(new URL('words/', import.meta.url))).sort();
test('eight languages', () => assert.deepEqual(files, ['de', 'es', 'fr', 'it', 'ja', 'pt', 'ru', 'zh'].map((l) => `${l}.json`)));
for (const f of files) test(f, async () => {
  const words = JSON.parse(await read(`words/${f}`)), marks = (s) => (s.match(/\{\w+\}|<[^>]*>/g) ?? []).sort().join();
  assert.ok(said.length > 55); assert.deepEqual([...new Set(said)].filter((s) => !words[s]), []);
  for (const [en, t] of Object.entries(words)) assert.equal(marks(t), marks(en), en);
});
