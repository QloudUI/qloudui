// The privacy policy and the terms, qloudui.com/privacy/ and /terms/. Their words are in legal/*.html; who runs QloudUI is not in the
// repository, because a home address in a public git history can never be taken back. Set these for the website build (Netlify,
// Environment variables), and VITE_LEGAL_DATE as a repository variable on GitHub too, so the desktop app shows its links:
//   LEGAL_NAME, LEGAL_EMAIL, VITE_LEGAL_DATE (2027-01-31: the day the owners agreed to the text), LEGAL_ADDRESS and LEGAL_VAT (only if there is one)
// Shimul, 27 Dec 2026: just "QloudUI" and an email, set in netlify.toml. Who sells something has to say who and where they are, so the name and the address come before Stripe's live key (docs/launch-checklist.md).
// Until VITE_LEGAL_DATE is set neither page exists and nothing links to them.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

export const PAGES = [{ at: '/privacy/', name: 'Privacy policy', short: 'Privacy', file: 'privacy', about: 'What QloudUI knows about you, why, and what you can do about it.' }, { at: '/terms/', name: 'Terms of use', short: 'Terms', file: 'terms', about: 'The terms for QloudUI, with the rules for what people publish.' }];
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Who runs QloudUI, or null while the pages wait. A date without the rest stops the build: the app would link to pages with no name on them. */
export function owner(env) {
  const get = (k) => (env[k] ?? '').trim(), day = get('VITE_LEGAL_DATE'), name = get('LEGAL_NAME'), address = get('LEGAL_ADDRESS'), email = get('LEGAL_EMAIL'), vat = get('LEGAL_VAT');
  if (!day) return null;
  const at = new Date(`${day}T12:00:00Z`);
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || isNaN(at) || at.toISOString().slice(0, 10) !== day) throw new Error('VITE_LEGAL_DATE: write it like 2027-01-31');
  if (!name || !/^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(email)) throw new Error('VITE_LEGAL_DATE is set, so LEGAL_NAME and LEGAL_EMAIL have to be too');
  return { who: [name, address, vat && `VAT number ${vat}`].filter(Boolean).join(', '), email, date: at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) };
}

export function page(p, words, o) {
  const body = words.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!o[k]) throw new Error(`legal/${p.file}.html: nothing to put at {{${k}}}`); return esc(o[k]); });
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.name} | QloudUI</title>
<meta name="description" content="${p.about}">
<meta name="color-scheme" content="light">
<link rel="canonical" href="https://qloudui.com${p.at}">
<link rel="icon" href="/verse/qloudui.svg">
<style>
:root { --ink: #0b1b3a; --ink-2: rgba(11, 27, 58, .72); --line: rgba(11, 27, 58, .12); --brand: #2563eb; }
* { box-sizing: border-box; }
body { margin: 0; background: #fff; color: var(--ink); font: 17px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif; }
header, main, footer { width: min(720px, 100% - 40px); margin-inline: auto; }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 20px; padding: 24px 0; }
header a:first-child { display: inline-flex; align-items: center; gap: 10px; margin-right: auto; color: var(--ink); font-weight: 700; text-decoration: none; }
header a, footer a { padding: 8px 0; }
a { color: var(--brand); text-underline-offset: 3px; }
a[aria-current] { color: var(--ink); text-decoration: none; }
:focus-visible { outline: 2px solid var(--brand); outline-offset: 3px; border-radius: 4px; }
h1, h2, h3 { line-height: 1.2; text-wrap: balance; }
h1 { margin: 40px 0 8px; font-size: clamp(32px, 6vw, 44px); letter-spacing: -.03em; }
h2 { margin: 48px 0 12px; font-size: 24px; letter-spacing: -.015em; scroll-margin-top: 16px; }
h3 { margin: 28px 0 8px; font-size: 18px; }
p, ul { margin: 0 0 16px; }
.date { color: var(--ink-2); margin-bottom: 32px; }
ul { padding-left: 22px; }
li { margin-bottom: 8px; }
li::marker { color: var(--ink-2); }
table { width: 100%; margin: 0 0 20px; border-collapse: collapse; }
th, td { padding: 10px 16px 10px 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
main { overflow-wrap: break-word; }
footer { display: flex; flex-wrap: wrap; gap: 4px 20px; margin-top: 64px; padding: 20px 0 40px; border-top: 1px solid var(--line); }
@media print { header, footer { display: none; } }
</style>
</head>
<body>
<header><a href="/"><img src="/verse/qloudui.svg" alt="" width="30" height="30">QloudUI</a>${PAGES.map((x) => `<a href="${x.at}"${x === p ? ' aria-current="page"' : ''}>${x.short}</a>`).join('')}</header>
<main>
<h1>${p.name}</h1>
<p class="date">Last changed on ${o.date}</p>
${body}
</main>
<footer><a href="/">QloudUI</a><a href="/verse/">Qloudy Verse</a><a href="/app/">Open the app</a></footer>
</body>
</html>
`;
}

/** Writes both pages, and hands back the links other pages put in their footer: none while there is nothing to link to. */
export async function legal(dist, env) {
  const o = owner(env);
  if (!o) return { links: '', pages: [] };
  for (const p of PAGES) { await mkdir(`${dist}${p.at}`, { recursive: true }); await writeFile(`${dist}${p.at}index.html`, page(p, await readFile(`legal/${p.file}.html`, 'utf8'), o)); }
  return { links: PAGES.map((p) => `<a href="${p.at}">${p.short}</a>`).join(''), pages: PAGES.map((p) => `https://qloudui.com${p.at}`) };
}
