// Netlify build: copy only the public landing files into dist/, so server.mjs, docs and node_modules stay off the site.
// The older browser prototype (index.html, app.js, device.html ...) is not shipped: nothing live links to it (see docs/transformation/stage-1-audit.md, item 7).
import { cp, rm, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { KEY, fresh, liveMap } from './indexnow.mjs';
import { LANGS, page } from './lang.mjs';
import { legal } from './legal.mjs';
import { FEELS, sitemap, spectrum, verse } from './verse.mjs';

const FILES = ['landing.html', 'landing.css', 'landing.js', 'landing-hear.js', 'landing-boot.js', 'templates.js', 'sw.js', 'robots.txt', 'sitemap.xml'];
const SKIP_ASSETS = /^(tpl-|shot-|crackedui-icon)/; // only the prototype used these
// A small, safe CSS strip: comments, line breaks and indentation, and spaces around { } ; ,. Strings and calc() are left alone.
const minCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/\s*([{};,])\s*/g, '$1').trim();

await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
for (const f of FILES) await cp(f, `dist/${f}`);
await writeFile(`dist/${KEY}.txt`, KEY); // scripts/indexnow.mjs
await writeFile('dist/google1b427c1f6e8336ab.html', 'google-site-verification: google1b427c1f6e8336ab.html'); // shows Google Search Console that the site is ours. Public by design; it has to stay
await writeFile('dist/glass.js', `${await readFile('desktop/src/glass.js', 'utf8')}\n${await readFile('waiting.js', 'utf8')}`); // how the glass buttons move, on the landing page and in Verse; and Qloudy when the next page is slow or can't come
// the privacy policy and the terms, once the owners' details are set
const law = await legal('dist', process.env);
console.log(law.links ? 'privacy policy and terms written' : 'no privacy policy or terms yet: VITE_LEGAL_DATE is not set (scripts/legal.mjs)');
// Qloudy Verse's band on the landing page, and its two numbers, from the library itself
const walls = JSON.parse(await readFile('library/index.json', 'utf8')).filter((w) => !w.paid), landing = await readFile('landing.html', 'utf8');
if (!landing.includes('<!--verse-spectrum-->')) throw new Error("landing.html: the place for Qloudy Verse's band is gone");
if (!landing.includes('<!--legal-links-->')) throw new Error('landing.html: the place for the privacy and terms links is gone');
const month = /MONTH = \{ messages: (\d+), inOneDay: (\d+), wallpapers: (\d+) \}/.exec(await readFile('desktop/src/premium.ts', 'utf8')); // what a month of Premium holds
const first = /FIRST = \{ messages: (\d+),/.exec(await readFile('desktop/src/premium.ts', 'utf8')); // and what its first day does
if (!month || !first) throw new Error("desktop/src/premium.ts: MONTH or FIRST isn't where the landing page looks for it");
// how many Premium themes the page lets you try: the keys of STAGE in landing.js (the opening's extra four live in TOURS and aren't counted)
function pageThemes(js) { const block = /const STAGE = \{\r?\n([\s\S]*?)\n\};/.exec(js), n = block ? (block[1].match(/^ {2}'[a-z0-9-]+': \{/gm) ?? []).length : 0; if (!n) throw new Error("landing.js: STAGE isn't where the build counts the page's Premium themes"); return n; }
const COUNTS = { 'verse-all': walls.length, 'verse-live': walls.filter((w) => w.live).length, 'cursor-packs': FEELS.flatMap((f) => f.packs).length, 'free-cursors': Object.values(JSON.parse(await readFile('verse/things.json', 'utf8')).things).filter((t) => t.pack && !t.paid).length, 'month-messages': month[1], 'day-messages': month[2], 'first-messages': first[1], 'month-wallpapers': month[3], 'premium-themes': (await readdir('desktop/resources/premium-themes')).filter((f) => f.endsWith('.json')).length,
  'free-templates': (await readdir('desktop/resources/default-themes')).filter((f) => f.endsWith('.json')).length, 'page-themes': pageThemes(await readFile('landing.js', 'utf8')) };
const numbers = (s) => s.replace(/\{\{([\w-]+)\}\}/g, (_, k) => { if (!(k in COUNTS)) throw new Error(`landing page: no number called ${k}`); return COUNTS[k]; });
const home = numbers(landing.replace('<!--verse-spectrum-->', () => spectrum(walls)).replace('<!--legal-links-->', law.links));
await writeFile('dist/landing.html', home);
// the same page in every other language, /es/ and so on, and each dictionary for "/", which translates in the browser (scripts/lang.mjs)
await mkdir('dist/landing-lang');
for (const l of LANGS.filter((x) => x.id !== 'en')) {
  const words = numbers(await readFile(`landing-lang/${l.id}.json`, 'utf8'));
  await writeFile(`dist/landing-lang/${l.id}.json`, words);
  await mkdir(`dist/${l.id}`);
  await writeFile(`dist/${l.id}/index.html`, page(home, l, JSON.parse(words)));
}
console.log(`landing page in ${LANGS.length} languages`);
// the visitor counter's address and public key, the same two the web app is built with
const NONE = "{ url: '', key: '' }", js = await readFile('landing.js', 'utf8'), { VITE_SUPABASE_URL: url = '', VITE_SUPABASE_PUBLISHABLE_KEY: key = '' } = process.env;
if (!js.includes(NONE)) throw new Error('landing.js: the place for the counter is gone');
await writeFile('dist/landing.js', js.replace(NONE, () => JSON.stringify({ url, key })));
console.log(`visits are ${url && key ? '' : 'not '}counted`);
const css = `${await readFile('desktop/src/glass.css', 'utf8')}\n${await readFile('landing.css', 'utf8')}`; // the glass buttons are the app's own
await writeFile('dist/landing.css', minCss(css));
console.log(`landing.css ${css.length} -> ${minCss(css).length} bytes`);
let n = 0;
await cp('desktop/src/example-apps', 'dist/assets/apps', { recursive: true, filter: (f) => !/\.(?!svg$)\w+$/.test(f) }); // the landing's docks use the app's own icons
for (const f of await readdir('assets')) if (/^[a-z0-9-]+\.(png|svg|jpg|webp)$/.test(f) && !SKIP_ASSETS.test(f)) { await cp(`assets/${f}`, `dist/assets/${f}`); n++; }
// the Marketplace's own items, for the installed apps (desktop/src/catalogue.ts)
await cp('desktop/resources/catalogue', 'dist/catalogue', { recursive: true });
// the wallpaper list, its small pictures (desktop/src/wall-library.ts), Verse's marked Full HD previews and the landing band's small crops, and nothing else: the originals take an account
await cp('library', 'dist/library', { recursive: true, filter: (f) => /^library([\\/](index\.json|(small|preview|strip)([\\/].*)?))?$/.test(f) });
// The New Year countdown: netlify/edge-functions/opening.ts shows it in place of every page until 1 January 2027, 00:00 where the visitor is
await cp('opening', 'dist/opening', { recursive: true, filter: (f) => !/\.test\.mjs$/.test(f) });
await writeFile('dist/opening/glass.css', minCss(await readFile('desktop/src/glass.css', 'utf8')));
await writeFile('dist/opening/opening.css', minCss(await readFile('opening/opening.css', 'utf8')));
const ask = await readFile('opening/ask.js', 'utf8'), waiting = await readFile('opening/index.html', 'utf8');
if (!ask.includes(NONE) || !waiting.includes('<!--legal-links-->') || !waiting.includes('<!--opening-time-->')) throw new Error('opening/: the place for the server settings, the legal links or the opening time is gone');
await writeFile('dist/opening/ask.js', ask.replace(NONE, () => JSON.stringify({ url, key })));
const CODE = '<p class="code-line" hidden>'; if (!waiting.includes(CODE)) throw new Error('opening/index.html: the line about the New Year code is gone');
await writeFile('dist/opening/index.html', waiting.replace('<!--legal-links-->', law.links).replace(CODE, process.env.NEW_YEAR_CODE === 'yes' ? '<p class="code-line">' : CODE)); // the code exists in Stripe first, then we promise it (desktop/supabase/README.md, Payments)
// The check for robots at the sign-in: one page for a frame (desktop/src/captcha.ts). The site key is public
const robots = process.env.TURNSTILE_SITE_KEY ?? ''; if (robots && !/^[0-9]x[\w-]{10,60}$/.test(robots)) throw new Error("TURNSTILE_SITE_KEY doesn't look like a Turnstile site key");
await cp('check', 'dist/check', { recursive: true });
await writeFile('dist/check/index.html', (await readFile('check/index.html', 'utf8')).replace('{{site-key}}', robots));
console.log(`sign-in codes are ${robots ? '' : 'not '}checked for robots`);
// Qloudy Verse, qloudui.com/verse: the same library as plain pages that search engines can read, and their addresses in the sitemap
const pages = await verse('dist', { url, key }, law.links), map = await readFile('sitemap.xml', 'utf8');
const now = sitemap(map, [...law.pages.map((loc) => ({ loc })), ...pages]);
await writeFile('dist/sitemap.xml', now);
// the addresses this build adds to the live site: netlify/functions/on-deploy.mjs sends them to the search engines once it's up
await writeFile('dist/new-addresses.json', JSON.stringify(fresh(now, await liveMap(process.env))));
console.log(`${pages.length} Qloudy Verse pages`);
console.log(`dist/ ready: ${FILES.length} files + ${n} assets`);
