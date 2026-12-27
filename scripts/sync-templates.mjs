// Copies the names of the free templates, the names and colours of the Premium themes, one theme for the demo and eight cursor packs from the desktop app into templates.js,
// so the landing page says and shows what the app has. Run after a template changes:  npm run sync-templates
// Source: desktop/resources/default-themes (the desktop app, in this repo). Each file is checked with the app's own theme schema
// (src/schema/theme.ts, every format the app reads), loaded through the app's own Vite, so this script can never
// accept a file the app would refuse, or refuse one it accepts. Nothing is written unless every file passes.
// Each wallpaper is checked against the sha256 in its theme file, then copied to assets/tpl-<file>.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE = resolve(fileURLToPath(import.meta.url), '../..'); // this repo, wherever the script is run from
const APP = resolve(SITE, process.argv[2] || 'desktop');
const DIR = `${APP}/resources/default-themes`, PAID = `${APP}/resources/premium-themes`, WALLS = `${APP}/public/wallpapers`;
const sha = (b) => createHash('sha256').update(b).digest('hex');

// the schema imports files the way Vite does (import.meta.glob, JSON), so it is loaded through the app's Vite, with no server
const { createServer } = await import(pathToFileURL(`${APP}/node_modules/vite/dist/node/index.js`).href);
const vite = await createServer({ root: APP, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
let checkTheme, scenes, packs, premium;
try { ({ checkTheme } = await vite.ssrLoadModule('/src/schema/theme.ts')); scenes = await vite.ssrLoadModule('/src/live-scenes.ts'); packs = (await vite.ssrLoadModule('/src/cursor-packs.ts')).PACKS; premium = new Set((await vite.ssrLoadModule('/src/schema/catalogue.ts')).PREMIUM_CURSORS); }
// the schema module checks the built-in templates as it loads, so a bad one fails here, before the per-file messages below
catch (e) { throw new Error(`The app's schema wouldn't load. Usually one of its own templates in ${DIR} is invalid:
  ${e.message}`); }
finally { await vite.close(); }

const files = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
if (!files.length) throw new Error(`no theme files in ${DIR}`);
const themes = files.map((f) => {
  const checked = checkTheme(JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')));
  if (!checked.ok) throw new Error(`${f}: the app would refuse this file:\n  ${checked.problems.join('\n  ')}`);
  const t = checked.theme, wall = t.assets.find((a) => a.id === t.displays[0].wallpaper.asset);
  // server.mjs and build.mjs only serve and ship asset names like this; anything else would 404 on the site
  if (!/^[a-z0-9-]+\.(jpg|png)$/.test(wall.file)) throw new Error(`${f}: ${wall.file} must be lowercase letters, digits and dashes, .jpg or .png`);
  const bytes = readFileSync(`${WALLS}/${wall.file}`);
  if (sha(bytes) !== wall.sha256) throw new Error(`${f}: ${wall.file} doesn't match the sha256 in the theme file`);
  return { t, wall };
});
const ids = themes.map(({ t }) => t.metadata.id), twice = ids.find((id, i) => ids.indexOf(id) !== i);
if (twice) throw new Error(`two theme files use the id "${twice}"; the landing page would show only one`);
// copied only once every file has passed, so a bad file leaves the site exactly as it was
for (const { wall } of themes) {
  const dest = `${SITE}/assets/tpl-${wall.file}`;
  if (!existsSync(dest) || sha(readFileSync(dest)) !== wall.sha256) copyFileSync(`${WALLS}/${wall.file}`, dest);
}

// the Premium themes the page shows: a name and four colours. Their pictures are assets/{big,wall,mid,thumb}-<id>.webp, made by hand from the app's own
const stage = /const STAGE = \{\r?\n([\s\S]*?)\n\};/.exec(readFileSync(`${SITE}/landing.js`, 'utf8'))?.[1];
if (!stage) throw new Error("landing.js: STAGE, the list of Premium themes the page shows, is gone");
const paid = readdirSync(PAID).filter((f) => f.endsWith('.json') && stage.includes(`'${f.slice(0, -5)}': {`)).sort().map((f) => {
  const checked = checkTheme(JSON.parse(readFileSync(`${PAID}/${f}`, 'utf8')));
  if (!checked.ok) throw new Error(`${f}: the app would refuse this file:\n  ${checked.problems.join('\n  ')}`);
  const { metadata: { id, name }, designTokens: { color: { accent, background, surface, text } } } = checked.theme;
  for (const size of ['big', 'wall', 'mid', 'thumb']) if (!existsSync(`${SITE}/assets/${size}-${id}.webp`)) throw new Error(`${f}: assets/${size}-${id}.webp is missing`);
  return { id, name, color: { accent, background, surface, text } };
});

// the one the page puts on in front of you (#demo): only the parts it shows, with their places, sizes and colours as they are in the file, and the
// scene the app draws over its picture. The rest of a Premium file stays out of the page.
const SHOWN = { taskbar: [], clock: [], widget: ['kind', 'text', 'asset', 'tilt', 'shape', 'zones'], dock: ['iconSize', 'magnify'], launcher: ['hotkey'], island: [] };
const demoOf = (id) => {
  const show = checkTheme(JSON.parse(readFileSync(`${PAID}/${id}.json`, 'utf8'))).theme, wall = show.displays[0].wallpaper.asset;
  for (const a of show.assets) if (a.id !== wall && !existsSync(`${SITE}/assets/bit-${id}-${a.id}.webp`)) throw new Error(`${id}: assets/bit-${id}-${a.id}.webp is missing`);
  return { id, name: show.metadata.name, colours: show.designTokens.color, count: show.components.length, kb: Math.round(show.assets.reduce((n, a) => n + a.bytes, 0) / 1000),
    parts: show.components.filter((c) => SHOWN[c.type]).map(({ type, frame, props }) => ({ type, frame, props: Object.fromEntries(SHOWN[type].filter((k) => k in props).map((k) => [k, props[k]])) })) };
};
const demo = { ...demoOf('attic-rain'), scene: { vert: scenes.VERT, frag: scenes.COMMON + scenes.SCENES.attic.frag } }, build = demoOf('pixel-night'), house = demoOf('garden-day'); // the last two are what Qloudy Premium builds on the page (#build)
// eight cursor packs to try (#cursors), far apart in style
const cursors = ['cat-paw', 'butterfly', 'liquid-chrome', 'koi-pond', 'spirit-fox', 'sakura', 'galaxy', 'diamond'].map((id) => { const p = packs.find((x) => x.id === id); if (!p) throw new Error(`no cursor pack "${id}"`); return { id, name: p.name, back: p.back, ...(premium.has(id) && { paid: true }) }; });

// the free templates as the page's free agent wears them (landing-hear.js)
const looks = themes.map(({ t }) => { const of = (type) => t.components.find((c) => c.type === type), { accent, background, surface, text } = t.designTokens.color; for (const size of ['wall', 'mid']) if (!existsSync(`${SITE}/assets/${size}-${t.metadata.id}.webp`)) throw new Error(`assets/${size}-${t.metadata.id}.webp is missing`);
  return { id: t.metadata.id, name: t.metadata.name, color: { accent, background, surface, text }, radius: t.designTokens.radius.md, font: Object.values(t.designTokens.typography)[0], size: of('dock').props.iconSize, clock: of('clock').frame.anchor }; });

writeFileSync(`${SITE}/templates.js`, `// Generated by scripts/sync-templates.mjs from desktop/resources. Don't edit by hand.
window.QLOUDUI_LOOKS = ${JSON.stringify(looks)};
window.QLOUDUI_PREMIUM = ${JSON.stringify(paid, null, 2)};
window.QLOUDUI_DEMO = ${JSON.stringify(demo)};
window.QLOUDUI_BUILD = ${JSON.stringify(build)};
window.QLOUDUI_HOUSE = ${JSON.stringify(house)};
window.QLOUDUI_CURSORS = ${JSON.stringify(cursors)};
`);
console.log(`templates.js: ${themes.map(({ t }) => `${t.metadata.id} (format ${t.schemaVersion})`).join(', ')}`);
