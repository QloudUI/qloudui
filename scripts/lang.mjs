// The landing page in more languages: scripts/build.mjs writes a real page for each (dist/es/ and so on), so search engines can read them.
// English is the text in landing.html; landing-lang/<id>.json maps each English string to its translation. A new language also goes in
// landing-boot.js, the footer menu and hreflang links of landing.html, sitemap.xml and netlify.toml (desktop/src/landing-lang.test.ts).
export const LANGS = [['en', 'en', 'English'], ['it', 'it', 'Italiano'], ['es', 'es', 'Español'], ['pt', 'pt-BR', 'Português'], ['de', 'de', 'Deutsch'], ['fr', 'fr', 'Français'], ['ja', 'ja', '日本語'], ['zh', 'zh-Hans', '简体中文'], ['ru', 'ru', 'Русский']].map(([id, code, name]) => ({ id, code, name }));
export const url = (l) => `https://qloudui.com/${l.id === 'en' ? '' : `${l.id}/`}`;

const text = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attr = (s) => text(s).replace(/"/g, '&quot;');
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c'); // a </script> inside can't close the block

/** The same rules as landing.js uses on "/": whole text nodes, four attributes, and sentences that hold the brand's empty span. */
export function translate(html, words) {
  const has = (k) => Object.hasOwn(words, k);
  for (const k of Object.keys(words)) if (k.includes('<span data-brand>')) html = html.replaceAll(`>${k}<`, () => `>${words[k]}<`);
  return html.split(/(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<[^>]*>)/).map((part, i) => {
    if (i % 2) return /^<(!|script)/.test(part) ? part : part.replace(/ (aria-label|placeholder|alt|content)="([^"]*)"/g, (m, a, v) => (has(v) ? ` ${a}="${attr(words[v])}"` : m));
    const t = part.trim();
    return has(t) ? part.replace(t, () => text(words[t])) : part;
  }).join('');
}

/** The built English page (home) as the page for one language. */
export function page(home, lang, words) {
  return translate(home, words)
    .replace('<html lang="en">', `<html lang="${lang.code}">`)
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g, (_, a) => a + url(lang))
    .replace(/(<script type="application\/ld\+json">)(.*?)(<\/script>)/, (_, a, data, z) => { const d = JSON.parse(data); return a + json({ ...d, url: url(lang), description: words[d.description] ?? d.description }) + z; })
    .replace(' aria-current="page"', '')
    .replace(`data-lang="${lang.id}"`, (m) => `${m} aria-current="page"`)
    .replace(/(<span class="lang-now">)[^<]*/, (_, a) => a + lang.name)
    // the words the script needs, as data (the policy allows it: it never runs), so this page asks for no other file
    .replace('<script src="/templates.js">', (m) => `<script type="application/json" id="lang-dict">${json(words)}</script>\n  ${m}`);
}
