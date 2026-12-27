// The New Year countdown on this computer, closed and opened exactly as on the live site: node scripts/opening-preview.mjs [port]
//   /                      the countdown, for your own time zone        /?zone=Pacific/Auckland   as someone in New Zealand sees it
//   /?left=15              15 seconds before midnight, then it opens    /?left=off                back to the real time
import { createServer } from 'node:http'; import { readFile, stat, appendFile } from 'node:fs/promises'; import { extname, join, normalize, sep } from 'node:path';
import { tmpdir } from 'node:os'; import { mkdtemp } from 'node:fs/promises';
import { gate, isZone, opensAt } from '../opening/gate.js'; import { legal } from './legal.mjs';
const port = +(process.argv[2] ?? 4390), site = process.argv[3] ?? 'dist', answers = process.argv[4], TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ics': 'text/calendar; charset=utf-8', '.txt': 'text/plain', '.xml': 'application/xml' };
const HERE = Intl.DateTimeFormat().resolvedOptions().timeZone, IN_SOURCE = { '/opening/glass.css': 'desktop/src/glass.css', '/glass.js': 'desktop/src/glass.js', '/verse/app/early.js': 'scripts/opening-demo.js' }; let number = 0;
const CSP = /for = "\/opening\/\*"[\s\S]*?Content-Security-Policy = "([^"]+)"/.exec(await readFile('netlify.toml', 'utf8'))[1]; // the live site's rules for the countdown, so what they'd block shows here first
// signing up is a stand-in here: nobody signs in and nothing leaves this computer
const LAW = await mkdtemp(join(tmpdir(), 'qloudui-law-')), law = await legal(LAW, { LEGAL_NAME: 'The owner’s name', LEGAL_ADDRESS: 'the owner’s address (set on Netlify)', LEGAL_EMAIL: 'owner@example.com', VITE_LEGAL_DATE: '2026-12-31' }); // the live site has these once the owner filled them in
const read = async (path) => { for (const f of [IN_SOURCE[path], join('.', normalize(path)).startsWith(`opening${sep}`) && join('.', normalize(path)), join(site, normalize(path)), join(LAW, normalize(path))].filter(Boolean)) { try { const at = (await stat(f)).isDirectory() ? join(f, 'index.html') : f; return [await readFile(at), extname(at)]; } catch { /* the next place */ } } return null; };
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost'), path = decodeURIComponent(url.pathname), cookies = Object.fromEntries((req.headers.cookie ?? '').split(/;\s*/).map((c) => c.split('='))), set = [];
  if (path === '/opening/say' && req.method === 'POST') { let b = ''; for await (const c of req) b += c; if (answers) await appendFile(answers, `${b}\n`); else console.log('answer', b); res.writeHead(204).end(); return; }
  if (path === '/opening/number' && req.method === 'POST') { res.writeHead(200, { 'content-type': TYPES['.json'] }).end(JSON.stringify({ number: ++number })); return; }
  let zone = url.searchParams.get('zone') ?? decodeURIComponent(cookies.zone ?? ''); if (url.searchParams.has('zone')) set.push(`zone=${encodeURIComponent(zone)}; Path=/`); if (!isZone(zone)) zone = HERE;
  let shift = +(cookies.shift ?? 0) || 0; const left = url.searchParams.get('left'); if (left !== null) { shift = left === 'off' ? 0 : opensAt(zone) - (+left || 15) * 1000 - Date.now(); set.push(`shift=${shift}; Path=/`); }
  const now = Date.now() + shift, g = gate({ path, zone, now }), head = { 'cache-control': /^\/(verse\/fonts|assets|verse\/templates)\//.test(path) ? 'public, max-age=86400' : 'no-store', ...(set.length ? { 'set-cookie': set } : {}) };
  if (!g.open) { const html = String((await read('/opening/index.html'))[0]).replace('<!--legal-links-->', law.links).replace('<p class="code-line" hidden>', '<p class="code-line">').replace('<!--opening-time-->', `<meta name="opening-at" content="${g.at}"><meta name="opening-now" content="${now}"><meta name="opening-zone" content="${zone}">`); res.writeHead(path === '/' ? 200 : 503, { 'content-type': TYPES['.html'], 'content-security-policy': CSP, ...head }).end(html); return; }
  const got = await read(path === '/' ? '/landing.html' : path); if (!got) { res.writeHead(404, head).end('not here'); return; } res.writeHead(200, { 'content-type': TYPES[got[1]] ?? 'application/octet-stream', ...head }).end(got[0]);
}).listen(port, '127.0.0.1', () => // this computer only
   console.log(`http://localhost:${port}/`));
