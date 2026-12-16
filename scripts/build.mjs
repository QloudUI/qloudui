// Netlify build: copy only the public landing files into dist/, so server.mjs, docs and node_modules stay off the site.
// The older browser prototype (index.html, app.js, device.html ...) is not shipped: nothing live links to it (see docs/transformation/stage-1-audit.md, item 7).
import { cp, rm, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const FILES = ['landing.html', 'landing.css', 'landing.js', 'templates.js', 'robots.txt', 'sitemap.xml'];
const SKIP_ASSETS = /^(tpl-|shot-|crackedui-icon)/; // only the prototype used these
// A small, safe CSS strip: comments, line breaks and indentation, and spaces around { } ; ,. Strings and calc() are left alone.
const minCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/\s*([{};,])\s*/g, '$1').trim();

await rm('dist', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
for (const f of FILES) await cp(f, `dist/${f}`);
const css = await readFile('landing.css', 'utf8');
await writeFile('dist/landing.css', minCss(css));
console.log(`landing.css ${css.length} -> ${minCss(css).length} bytes`);
let n = 0;
for (const f of await readdir('assets')) if (/^[a-z0-9-]+\.(png|svg|jpg|webp)$/.test(f) && !SKIP_ASSETS.test(f)) { await cp(`assets/${f}`, `dist/assets/${f}`); n++; }
console.log(`dist/ ready: ${FILES.length} files + ${n} assets`);
