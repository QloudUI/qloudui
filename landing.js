import { hear, fresh, wantsNew, wantsUndo } from './landing-hear.js';

/* ---- change these two when the name and the invite are final ---- */
const BRAND = 'QloudUI';
const DISCORD_URL = 'https://discord.gg/2yVZHESvrr'; // the same invite as INVITE in desktop/src/community.ts; empty = buttons say the invite is coming

document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// a real spring (response 0.42 s, damping 0.78, ~2% overshoot) as a WAAPI easing; the same curve is --spring in landing.css
const SPRING_PTS = [0, 0.0277, 0.0931, 0.1815, 0.2845, 0.3874, 0.4874, 0.5805, 0.6671, 0.7405, 0.8034, 0.856, 0.9002, 0.9343, 0.9608, 0.981, 0.9961, 1.0063, 1.013, 1.017, 1.0189, 1.0193, 1.0187, 1.0173, 1.0155, 1.0135, 1.0116, 1.0096, 1.0078, 1.0062, 1.0048, 1.0036, 1.0026, 1.0018, 1.0012, 1.0007, 1];
const SPRING = CSS.supports('transition-timing-function', 'linear(0, 1)') ? { easing: `linear(${SPRING_PTS.join(', ')})`, duration: 580 } : { easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', duration: 600 };
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


/* ---------- language and device: detected, never asked ----------
   Language: landing-boot.js picks it (the page's own, or on "/" the footer's remembered choice, else the browser's). English is the
   text in the HTML; landing-lang/<id>.json holds the others, built into each translated page. Device: same rules as /onboard.js
   detect(); ?device=windows|macos|ios|android|none forces one for testing. */
const inline = $('#lang-dict');
const words = inline ? JSON.parse(inline.textContent) : await window.SITE_WORDS;
const LANG = (words && window.SITE_LANG) || 'en';
const DICT = words || {};
const LOCALE = { pt: 'pt-BR', zh: 'zh-Hans' }[LANG] || LANG;
// the hero, the thumbnails and the device screens show today
const TODAY = new Date().toLocaleDateString(LANG === 'en' ? 'en-GB' : LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
const T = (en, vars = {}) => (DICT[en] || en).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
function detectDevice() {
  const forced = new URLSearchParams(location.search).get('device');
  if (forced) return ['windows', 'macos', 'ios', 'android'].includes(forced) ? forced : null;
  const ua = navigator.userAgent, p = navigator.userAgentData?.platform || navigator.platform || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/.test(ua) || (/mac/i.test(p) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/mac/i.test(p)) return 'macos';
  if (/win/i.test(p)) return 'windows';
  return null; // Linux, ChromeOS and the rest: the neutral page
}
const DEVICE = detectDevice();
document.documentElement.lang = LOCALE;
if (DEVICE) document.documentElement.dataset.os = DEVICE;
if (LANG !== 'en' && !inline) { // "/" only: a translated page arrives translated (scripts/lang.mjs does the same there)
  const tr = (v) => DICT[v.trim()] ? v.replace(v.trim(), DICT[v.trim()]) : v;
  const brandOnly = (el) => [...el.children].every((c) => c.hasAttribute('data-brand'));
  $$('body *').forEach((el) => {
    if (!el.children.length || !el.querySelector('[data-brand]') || !brandOnly(el)) return;
    const key = el.innerHTML.replace(/data-brand=""/g, 'data-brand').trim(); // the browser writes the empty attribute as data-brand=""
    if (DICT[key]) { el.innerHTML = el.innerHTML.replace(/data-brand=""/g, 'data-brand').replace(key, DICT[key]); el.dataset.tr = ''; }
  });
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (!n.parentElement.closest('[data-tr],script') && DICT[n.nodeValue.trim()]) n.nodeValue = tr(n.nodeValue);
  $$('[aria-label],[placeholder],[alt]').forEach((el) => ['aria-label', 'placeholder', 'alt'].forEach((a) => { const v = el.getAttribute(a); if (v && DICT[v]) el.setAttribute(a, DICT[v]); }));
  document.title = DICT[document.title] || document.title;
  const md = $('meta[name="description"]'); if (md && DICT[md.content]) md.content = DICT[md.content];
}
document.documentElement.classList.remove('translating');
// the footer's language menu: real links, so it works without this; this marks the current one and remembers a choice
{ const menu = $('details.lang'), head = $('summary', menu);
  $$('a', menu).forEach((a) => {
    if (a.dataset.lang === LANG) { a.setAttribute('aria-current', 'page'); $('.lang-now', menu).textContent = a.textContent; } else a.removeAttribute('aria-current');
    a.addEventListener('click', () => { try { localStorage.setItem('crackedui-lang', a.dataset.lang); } catch { if (a.dataset.lang === 'en') a.href = '/?lang=en'; } });
  });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; head.focus(); } });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
}
// the main buttons (the opening and the last section) offer the app for the visitor's own computer; a phone gets the browser version first
{ const FILES = 'https://github.com/QloudUI/qloudui/releases/latest/download/', os = { windows: ['Windows.exe', T('Download for Windows'), T("It isn't signed yet, so Windows asks before it runs.")], macos: ['Mac.dmg', T('Download for Mac'), T("It isn't signed yet, so your Mac asks you to allow it.")] }[DEVICE];
  $$('.cta-row').forEach((row) => { const get = $('.get', row), go = $('.try', row); if (!get) return;
    if (os) { get.href = `${FILES}QloudUI-${os[0]}`; get.textContent = os[1]; } else if (DEVICE) { row.prepend(go); go.classList.remove('btn-ghost'); get.classList.add('btn-ghost'); } });
  const mine = os && $(`#download a[href$="${os[0]}"]`); // their own system comes first in the download list, with the one blue button
  if (mine) { $('#download .btn:not(.btn-ghost)').classList.add('btn-ghost'); mine.classList.remove('btn-ghost'); $('.dl-rows').prepend(mine.closest('.dl-row')); }
  if (os) { const a = document.createElement('a'); a.href = '#download'; a.textContent = T('What to expect'); $('.os-line span').append(` ${os[2]} `, a); } }

/* ---------- brand + Discord ---------- */
$$('[data-brand]').forEach((el) => { el.textContent = BRAND; });
$$('[data-discord]').forEach((a) => {
  if (DISCORD_URL) { a.href = DISCORD_URL; a.target = '_blank'; a.rel = 'noopener'; return; }
  a.addEventListener('click', (e) => { e.preventDefault(); toast(T('The Discord invite is coming soon.')); });
});


/* ---------- the cloud (same drawing as the app icon: frosted puffs, pill eyes cut out) ---------- */
const PUFFS = '<rect x="262" y="520" width="500" height="250" rx="125"/><circle cx="382" cy="530" r="132"/><circle cx="522" cy="452" r="170"/><circle cx="664" cy="530" r="134"/><circle cx="304" cy="640" r="112"/><circle cx="728" cy="644" r="108"/>';
let cloudN = 0;
function cloudSVG(kind) {
  const u = `cl${++cloudN}`, tile = kind === 'tile';
  // small tiles get bigger eyes so they still read at 28-30 px
  const eyes = tile
    ? '<rect x="418" y="500" width="70" height="140" rx="35"/><rect x="536" y="500" width="70" height="140" rx="35"/>'
    : '<rect x="432" y="510" width="48" height="112" rx="24"/><rect x="546" y="510" width="48" height="112" rx="24"/>';
  return `<svg viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><defs>
${tile ? `<linearGradient id="${u}bg" x1=".2" y1="1" x2=".8" y2="0"><stop offset="0" stop-color="#1E6BFF"/><stop offset="1" stop-color="#7AD7FF"/></linearGradient>
<radialGradient id="${u}sp" cx=".78" cy=".18" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<clipPath id="${u}t"><rect width="1024" height="1024" rx="230"/></clipPath>` : ''}
<linearGradient id="${u}b" x1=".2" y1=".1" x2=".85" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe0ff"/></linearGradient>
<mask id="${u}m"><rect width="1024" height="1024" fill="#fff"/>${tile ? `<g class="eyes" fill="#000">${eyes}</g>` : ''}</mask>
<filter id="${u}f" x="-20%" y="-20%" width="140%" height="140%">
<feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer>
<feGaussianBlur in="inv" stdDeviation="20" result="invb"/>
<feOffset in="invb" dx="-16" dy="-22" result="sh"/><feComposite in="sh" in2="SourceAlpha" operator="in" result="shIn"/>
<feFlood flood-color="#1c46c9" flood-opacity=".42"/><feComposite in2="shIn" operator="in" result="shade"/>
<feOffset in="invb" dx="12" dy="16" result="hl"/><feComposite in="hl" in2="SourceAlpha" operator="in" result="hlIn"/>
<feFlood flood-color="#fff" flood-opacity=".95"/><feComposite in2="hlIn" operator="in" result="hilite"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="hilite"/></feMerge></filter>
<filter id="${u}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="28"/></filter>
</defs><g${tile ? ` clip-path="url(#${u}t)"` : ''}>
${tile ? `<rect width="1024" height="1024" fill="url(#${u}bg)"/><rect width="1024" height="1024" fill="url(#${u}sp)"/>` : ''}
<g fill="#fff" opacity=".38" filter="url(#${u}g)">${PUFFS}</g>
<g opacity=".95"><g filter="url(#${u}f)"><g mask="url(#${u}m)" fill="url(#${u}b)">${PUFFS}</g></g></g>
</g></svg>${tile ? '' : `<svg class="cloud-eyes" viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><defs>
<linearGradient id="${u}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0ff"/><stop offset="1" stop-color="#3a7bff"/></linearGradient></defs>
<g class="eyes" fill="url(#${u}e)">${eyes}</g></svg>`}`; // eyes in their own layer: moving them never re-runs the body's blur filters
}
$$('.cloud[data-cloud]').forEach((el) => { el.innerHTML = cloudSVG(el.dataset.cloud); });

/* The flying cloud is drawn once into a bitmap (body + soft shadow): scaling, stretching and tilting a bitmap is pure GPU work,
   while the live SVG re-runs two large blur filters whenever its size changes (measured: an ~890 ms first frame). Eyes stay live SVG. */
async function bakeCloud(el, px = 1024, sh = { a: 0.26, blur: 0.06, y: 0.05 }) {
  const svg = $('svg:not(.cloud-eyes)', el);
  try {
    const xml = new XMLSerializer().serializeToString(svg).replace('<svg ', `<svg width="${px}" height="${px}" xmlns="http://www.w3.org/2000/svg" `);
    const src = new Image(); src.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`; await src.decode();
    const c = document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d'); g.shadowColor = `rgba(37, 99, 235, ${sh.a})`; g.shadowBlur = px * sh.blur; g.shadowOffsetY = px * sh.y;
    g.drawImage(src, 0, 0, px, px);
    const url = URL.createObjectURL(await new Promise((r, j) => c.toBlob((b) => (b ? r(b) : j()), 'image/png')));
    const img = new Image(); img.className = 'cloud-baked'; img.alt = ''; img.src = url; await img.decode();
    svg.replaceWith(img); el.classList.add('is-baked');
  } catch { /* shortcut: if the browser refuses to draw the SVG (old Safari taints it), the live SVG stays */ }
}
const dockCloud = $('.cloud-dock');
(window.requestIdleCallback || setTimeout)(async () => { // one at a time, so no single long task right after load
  const big = { a: 0.22, blur: 0.075, y: 0.062 }; // matches the old drop-shadow(0 34px 40px) at the hero's size
  if (dockCloud) await bakeCloud(dockCloud);
  for (const el of $$('.cloud-hero, .cloud-final')) await bakeCloud(el, 1024, big);
  await bakeCloud($('.lil-cloud'), 256);
});

/* ---------- eyes that follow the pointer, with a blink ----------
   One rAF loop that runs only while something is still moving, and only for clouds on screen. */
(() => {
  const watchers = $$('.cloud[data-eyes]').map((el) => ({ el, g: $('.eyes', el), x: -14, y: 6, tx: -14, ty: 6, s: 1, blinkAt: 0, visible: false }));
  if (!watchers.length) return;
  const paint = (w) => w.g.setAttribute('transform', `translate(${w.x.toFixed(2)} ${w.y.toFixed(2)}) translate(513 566) scale(1 ${w.s.toFixed(3)}) translate(-513 -566)`);
  watchers.forEach(paint);
  if (RM()) return; // reduced motion: eyes stay still, no blinking

  const io = new IntersectionObserver((es) => es.forEach((e) => { const w = watchers.find((v) => v.el === e.target); if (w) w.visible = e.isIntersecting; }));
  watchers.forEach((w) => io.observe(w.el));

  let px = null, py = null, raf = 0;
  const now = () => performance.now();
  const schedule = (w) => { w.blinkAt = now() + 2600 + Math.random() * 3900; };
  watchers.forEach(schedule);

  function aim() {
    if (px === null) return;
    for (const w of watchers) {
      if (!w.visible) continue;
      const r = w.el.getBoundingClientRect();
      const dx = px - (r.left + r.width * 0.5), dy = py - (r.top + r.height * 0.553);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / Math.max(120, r.width * 0.9));
      w.tx = (dx / d) * 34 * k; w.ty = (dy / d) * 24 * k;
    }
  }
  function frame(t) {
    let busy = false;
    for (const w of watchers) {
      if (!w.visible) continue;
      w.x += (w.tx - w.x) * 0.18; w.y += (w.ty - w.y) * 0.18;
      if (Math.abs(w.tx - w.x) > 0.05 || Math.abs(w.ty - w.y) > 0.05) busy = true;
      const p = (t - w.blinkAt) / 180; // 0..1 while blinking
      if (p >= 0 && p <= 1) { w.s = 1 - 0.9 * Math.sin(Math.PI * p); busy = true; }
      else if (p > 1) { w.s = 1; schedule(w); }
      paint(w);
    }
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; aim(); kick(); }, { passive: true });
  addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; aim(); kick(); }, { passive: true });
  // touch screens have no hover: the eyes glance the way you scroll, then settle back. No layout reads here.
  if (matchMedia('(hover: none)').matches) {
    let lastY = scrollY, settle = 0;
    addEventListener('scroll', () => {
      const dy = scrollY - lastY; lastY = scrollY;
      if (!dy) return;
      for (const w of watchers) { w.tx = -4; w.ty = dy > 0 ? 24 : -18; }
      kick(); clearTimeout(settle);
      settle = setTimeout(() => { for (const w of watchers) { w.tx = -14; w.ty = 6; } kick(); }, 450);
    }, { passive: true });
  }
  // blinks need a tick even when the pointer is still; one cheap timer, no loop while idle
  setInterval(() => { if (!document.hidden && watchers.some((w) => w.visible && now() >= w.blinkAt)) kick(); }, 500);
})();

/* ---------- themes ---------- */
// The nine Premium themes, with the names and colours of the app's own theme files (templates.js, generated by scripts/sync-templates.mjs).
// STAGE says how this page dresses each one: what the demo preview shows, and the loose pieces of the opening's desktop as
// [picture, x %, y %, width in vw, turn]. Its order is the display order.
const STAGE = {
  'aero-dream': { use: T('For sunny days'), bar: 'full', widget: 'clock', layout: 'center', order: ['notes', 'music', 'terminal'], loose: [['blob', 63, 74, 7, -8], ['bubble', 72, 63, 5, 0], ['clover', 82, 72, 5.4, 10]] },
  'attic-rain': { use: T('For music and chill'), bar: 'minimal', widget: 'music', layout: 'float', order: ['music', 'notes', 'terminal'], loose: [['plant', 55, 70, 6, 0], ['cassette', 71, 81, 7.4, -10], ['mug', 85, 75, 5, 4]] },
  'ink-frame': { use: T('For deep focus'), bar: 'minimal', widget: 'thin', layout: 'half', order: ['notes', 'terminal', 'music'], loose: [['crane', 59, 63, 12, -4], ['maple', 49, 77, 3.4, 14]] },
  'garden-day': { use: T('For slow mornings'), bar: 'full', widget: 'clock', layout: 'center', order: ['notes', 'music', 'terminal'], loose: [['rose', 62, 74, 6, -10], ['daisy', 71, 65, 5, 12], ['peony', 83, 72, 5.4, 0]] },
  'pixel-night': { use: T('For gaming'), bar: 'full', widget: 'stats', layout: 'dwindle', order: ['terminal', 'music', 'notes'], loose: [['cat', 63, 75, 8, 0], ['lantern', 73, 66, 4, 0], ['can', 83, 72, 3, 8]] },
  'pastel-pop': { use: T('For playful days'), bar: 'full', widget: 'clock', layout: 'columns', order: ['notes', 'music', 'terminal'], loose: [['rainbow', 63, 74, 8, 0], ['star', 73, 65, 4.6, 12], ['heart', 83, 72, 3.6, -6]] },
  'cobalt-console': { use: T('For coding'), bar: 'full', widget: 'stats', layout: 'code', order: ['terminal', 'notes', 'music'], loose: [['seal', 64, 74, 6, 0], ['bars', 83, 73, 6, 0]] },
  'blue-hour': { use: T('For writing'), bar: 'minimal', widget: 'thin', layout: 'half', order: ['notes', 'terminal', 'music'], loose: [['mothcut', 62, 72, 8, -8], ['candle', 71, 74, 3, 0], ['stars', 84, 70, 5, 0]] },
  'desk-grid': { use: T('For studying'), bar: 'full', widget: 'clock', layout: 'dwindle', order: ['notes', 'terminal', 'music'], loose: [['sticky', 64, 73, 7, 6], ['clip', 73, 66, 1.8, 14]] },
};
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const dress = ({ id, name, color: c }) =>
  [id, { ...STAGE[id], name, wall: `/assets/wall-${id}.webp`, mid: `/assets/mid-${id}.webp`, accent: c.accent, on: lum(c.accent) > 0.45 ? '#0b0d10' : '#ffffff', g: [c.surface, c.background, c.surface], base: c.background, win: c.surface, text: c.text, light: lum(c.surface) > 0.5 }];
const THEMES = Object.fromEntries((window.QLOUDUI_PREMIUM || []).filter((t) => STAGE[t.id] || console.warn(`landing: no STAGE entry for theme "${t.id}"`)).map(dress)
  .sort(([a], [b]) => Object.keys(STAGE).indexOf(a) - Object.keys(STAGE).indexOf(b)));
// Four of the newer Premium themes open the page, Seaside Stop first. Only the opening shows them; the pills and the "nine" in the text stay as they are.
// shortcut: names and colours copied by hand from desktop/resources/premium-themes on main (pictures in assets/), so sync-templates doesn't see them; move them into STAGE once this branch has main's theme files
const TOURS = Object.fromEntries([
  [{ id: 'seaside-stop', name: 'Seaside Stop', color: { accent: '#1c6aa8', background: '#cfe8f7', surface: '#fdfaf0', text: '#17364f' } }, { use: T('For sunny days'), loose: [['cat', 52, 64, 4.8, -4], ['hat', 61, 78, 5.6, 8], ['shell', 63, 62, 3.4, 0]] }],
  [{ id: 'corner-shop', name: 'Corner Shop', color: { accent: '#ffb45c', background: '#0c2430', surface: '#123240', text: '#f7ecd8' } }, { use: T('For music and chill'), loose: [['tabby', 62, 70, 6, 0], ['orange', 55, 78, 4, -10], ['umbrella', 84, 54, 4.4, 12]] }],
  [{ id: 'lantern-ferry', name: 'Lantern Ferry', color: { accent: '#f0b35a', background: '#0b1538', surface: '#14224f', text: '#f3ead2' } }, { use: T('For writing'), loose: [['lamp', 63, 64, 4.6, 0], ['hydrangea', 62, 76, 5.4, 6], ['boat', 84, 56, 6, -6]] }],
  [{ id: 'pilot-seat', name: 'Pilot Seat', color: { accent: '#f2a24b', background: '#0d1a1f', surface: '#14262c', text: '#f5e7cf' } }, { use: T('For deep focus'), loose: [['goggles', 62, 74, 7.4, -8], ['knitcat', 72, 62, 5, 0], ['patch', 84, 54, 4.6, 10]] }],
].map(([t, stage]) => { STAGE[t.id] = stage; const out = dress(t); delete STAGE[t.id]; return out; }));
const STOCK = { name: T('Stock'), accent: '#8a93a6', on: '#0b0d10', g: ['#262a33', '#24282f', '#1b1f26'], base: '#0b0c0f', win: '#14161b', text: '#e6e8ec' };
// a mini desktop that draws the template's own setup: wallpaper art, layout, apps
const THUMB_RECTS = { // x, y, w, h in percent of the thumbnail, in the template's app order
  dwindle: [[4, 15, 54, 64], [60, 15, 36, 31], [60, 48, 36, 31]],
  center: [[26, 40, 48, 42]],
  code: [[4, 30, 54, 50], [61, 46, 35, 34]],
  half: [[4, 15, 44, 64]],
  float: [[8, 22, 50, 48], [46, 14, 42, 36], [34, 48, 38, 30]],
  columns: [[4, 15, 29.3, 64], [35.3, 15, 29.3, 64], [66.7, 15, 29.3, 64]],
};
const APP_BODY = {
  terminal: '<i class="t-acc"></i><i></i><i class="short"></i><i></i>',
  notes: '<i class="h"></i><i></i><i></i><i class="short"></i>',
  music: '<span class="art-sq"></span><i></i><i class="short"></i>',
};
// a widget keeps its strip (the big clock and the status chips at the top, the music card at the bottom): windows that
// would reach into it are squeezed, all together so the tiling keeps its shape, into the space the widget leaves
// (only when a window reaches the widget's side of the screen: a half layout on the left keeps its height under a clock on the right)
const clear = (rects, room) => {
  if (!room) return rects;
  const [lo, hi, left, right] = room;
  if (!rects.some(([x, , w]) => x < right && x + w > left)) return rects;
  const top = Math.min(...rects.map((r) => r[1])), bottom = Math.max(...rects.map((r) => r[1] + r[3]));
  const a = Math.max(top, lo), b = Math.min(bottom, hi), k = (b - a) / (bottom - top);
  return k <= 0 || (k === 1 && a === top) ? rects : rects.map(([x, y, w, h]) => [x, a + (y - top) * k, w, h * k]); // k <= 0: no room left, leave them be
};
// the room each widget leaves the windows: [from, to] in % of the height, then the widget's [left, right] in % of the width.
// Thumbnails also sit on the device section's 16:9 screens, where the widgets take a bigger share of the height
const ROOM = {
  thumb: { clock: [36, 100, 25, 75], stats: [24, 100, 66, 100], thin: [36, 100, 60, 100], music: [0, 61, 0, 30] },
  preview: { clock: [29, 100, 30, 70], stats: [15, 100, 70, 100], thin: [31, 100, 60, 100], music: [0, 72, 0, 25] },
};
const thumb = (t, img = t.mid) => { // img: 640 px for cards (all of them sit in the page at once), the full wallpaper for big screens
  const rects = clear(THUMB_RECTS[t.layout] || THUMB_RECTS.dwindle, ROOM.thumb[t.widget]);
  const wins = rects.map((r, i) => { const app = (t.order || ['terminal', 'notes', 'music'])[i];
    return `<span class="w app-${app}${i === 0 ? ' w1' : ''}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%">${APP_BODY[app]}</span>`; }).join('');
  const bg = img ? `url(${img}) center / cover` : swatch(t);
  const widget = { clock: `<span class="wg wg-clock">21:40<small>${TODAY}</small></span>`, thin: '<span class="wg wg-thin">21:40</span>',
    music: '<span class="wg wg-music"><span class="art-sq"></span><span class="bars"><b></b><b></b><b></b><b></b><b></b><b></b></span></span>', stats: `<span class="wg wg-stats">cpu 12% · ${T('rain 14°')}</span>` }[t.widget] || '';
  return `<span class="sw${t.light ? ' light' : ''}" data-bar="${t.bar || 'full'}" style="background:${bg};--win:${t.win};--acc:${t.accent};--txt:${t.text}">
  <span class="tb"><b></b><b></b><b></b></span>${widget}${wins}
  <span class="dk"><b></b><b></b><b></b><b></b><b></b></span></span>`;
};
const swatch = (t) => `radial-gradient(60% 80% at 20% 20%, ${t.g[0]}, transparent 65%), radial-gradient(60% 80% at 85% 30%, ${t.g[1]}, transparent 65%), radial-gradient(70% 70% at 50% 110%, ${t.g[2]}, transparent 60%), ${t.base}`;

const preview = $('#preview');
let current = 'attic-rain';
const story = { step: null }; // which of the three steps is on screen
let themed = false;
function oldWall() { // the current wallpaper, frozen in a copy above the live one
  const wall = $('.pv-wall', preview);
  const copy = wall.cloneNode(true); copy.classList.add('pv-wall-old');
  const cs = getComputedStyle(wall); for (const k of ['background-image', 'background-color', 'background-size', 'background-position', 'opacity']) copy.style.setProperty(k, cs.getPropertyValue(k)); copy.style.transition = 'none';
  wall.after(copy); return copy;
}
function fadeWall() { // one cheap opacity animation
  if (RM()) return; const copy = oldWall();
  copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }).onfinish = () => copy.remove();
}
function applyTheme(t, label) { // theme colours live on the preview only; the page keeps its own palette
  if (themed) fadeWall(); themed = true;
  const s = preview.style;
  s.setProperty('--accent', t.accent); s.setProperty('--on-accent', t.on);
  ['--g1', '--g2', '--g3'].forEach((k, i) => s.setProperty(k, t.g[i]));
  s.setProperty('--base', t.base); s.setProperty('--pv-win', t.win); s.setProperty('--pv-text', t.text);
  preview.classList.toggle('light', !!t.light);
  preview.dataset.bar = t.bar || 'full';
  preview.style.setProperty('--wall', t.wall ? `url(${t.wall})` : 'none');
  const wg = $('.pv-widgets'), time = new Date().toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' });
  wg.dataset.kind = t.widget || '';
  wg.innerHTML = { clock: `<div class="w-clock">${time}<small>${TODAY}</small></div>`, thin: `<div class="w-thin">${time}<small>${TODAY}</small></div>`,
    music: '<div class="w-music"><span class="art-sq"></span><span><b>Golden Hour</b><small>lo-fi radio</small></span><span class="bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div>',
    stats: `<div class="w-stats"><span>cpu 12%</span><span>ram 41%</span><span>${T('rain 14°')}</span></div>` }[t.widget] || '';
  $('#pv-chip').textContent = label || (t.use ? `${t.name}, ${t.use.toLowerCase()}` : t.name);
}
function syncRadios(id) { // id = null when the agent made a custom theme
  if (id) current = id;
  $$('.theme').forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.id === id)); b.tabIndex = b.dataset.id === current ? 0 : -1; });
}
function pickTheme(id) { const t = THEMES[id]; applyTheme(t); syncRadios(id); layout = t.layout; order = [...t.order]; placeWindows(); }

const themesEl = $('.themes');
themesEl.innerHTML = Object.entries(THEMES).map(([id, t]) => `
  <button class="theme" role="radio" data-id="${id}" aria-checked="false" tabindex="-1" style="--acc:${t.accent}">
    ${thumb(t)}
    <span class="meta"><span class="nm"><i class="dot"></i>${t.name}<em>${t.use}</em></span></span>
  </button>`).join('');
themesEl.addEventListener('click', (e) => { const b = e.target.closest('.theme'); if (b) { pickTheme(b.dataset.id); } });
themesEl.addEventListener('keydown', (e) => {
  const ids = Object.keys(THEMES), i = ids.indexOf(current);
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d && e.key !== 'Home' && e.key !== 'End') return;
  e.preventDefault();
  const next = e.key === 'Home' ? ids[0] : e.key === 'End' ? ids.at(-1) : ids[(i + d + ids.length) % ids.length];
  pickTheme(next);
  $(`.theme[data-id="${next}"]`).focus();
});

/* ---------- preview window layouts (percent of the preview) ---------- */
const A = { x: 1.2, y: 8.6, w: 97.6, h: 77, g: 1.2 };
const LAYOUTS = {
  code: (o) => ({ [o[0]]: [A.x, 24, 56, 62], [o[1]]: [59.5, 42, 39, 44], [o[2]]: [59.5, 42, 39, 44] }),
  center: (o) => ({ [o[0]]: [25, 40, 50, 44], [o[1]]: [25, 40, 50, 44], [o[2]]: [25, 40, 50, 44] }),
  half: (o) => ({ [o[0]]: [A.x, A.y, 45, A.h], [o[1]]: [A.x, A.y, 45, A.h], [o[2]]: [A.x, A.y, 45, A.h] }),
  dwindle: (o) => { const w = (A.w - A.g) / 2, h = (A.h - A.g) / 2; return { [o[0]]: [A.x, A.y, w, A.h], [o[1]]: [A.x + w + A.g, A.y, w, h], [o[2]]: [A.x + w + A.g, A.y + h + A.g, w, h] }; },
  columns: (o) => { const w = (A.w - 2 * A.g) / 3; return Object.fromEntries(o.map((id, i) => [id, [A.x + i * (w + A.g), A.y, w, A.h]])); },
  free: (o) => Object.fromEntries(o.map((id) => [id, look.clock === 'bottom-right' || look.dock === 'right' ? [11, 56, 27, 29] : [63, 56, 27, 29]])), // the free agent's desktop: one small window, out of the clock's and the dock's way
  float: (o) => ({ [o[0]]: [6, 13, 52, 52], [o[1]]: [48, 20, 40, 44], [o[2]]: [24, 46, 46, 34] }),
};
let layout = 'float', order = ['terminal', 'notes', 'music'];
let placed = false;
function placeWindows() {
  const box = LAYOUTS[layout](order), fit = clear(order.map((id) => box[id]), ROOM.preview[$('.pv-widgets').dataset.kind]);
  const rects = Object.fromEntries(order.map((id, i) => [id, fit[i]])), wins = order.map((id) => $(`.pv-win[data-app="${id}"]`));
  const flip = placed && !RM(), before = flip ? wins.map((w) => w.getBoundingClientRect()) : null;
  if (flip) wins.forEach((w) => w.getAnimations({ subtree: true }).forEach((x) => { if (x.id === 'flip') x.cancel(); })); // fast switches: start from where it is, not from a stale offset
  placed = true;
  order.forEach((id, i) => {
    const el = $(`.pv-win[data-app="${id}"]`), [x, y, w, h] = rects[id];
    Object.assign(el.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, zIndex: ['center', 'half', 'free'].includes(layout) ? (i === 0 ? 3 : 1) : 2 + i });
    el.classList.toggle('focused', i === 0);
    el.style.opacity = ((layout === 'center' || layout === 'half' || layout === 'free') && i !== 0) || (layout === 'code' && i === 2) ? '0' : '1';
  });
  $('.pv-title').textContent = T({ terminal: 'Terminal', notes: 'Notes', music: 'Music' }[order[0]]);
  if (!flip) return;
  // FLIP: windows jump to their new box, then a transform carries them from the old box to it (no layout per frame)
  wins.forEach((w, i) => {
    const a = before[i], b = w.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.005 && Math.abs(sy - 1) < 0.005) return;
    // follow the spring sample by sample: the window scales, its contents scale back by the inverse, so text clips like a real resize instead of squashing
    const fr = SPRING_PTS.map((p, k) => { const q = 1 - p, x = sx + (1 - sx) * p, y = sy + (1 - sy) * p;
      return { offset: k / (SPRING_PTS.length - 1), win: `translate(${dx * q}px, ${dy * q}px) scale(${x}, ${y})`, kid: `scale(${1 / x}, ${1 / y})` }; });
    const t = { duration: SPRING.duration, easing: 'linear', id: 'flip' };
    w.animate(fr.map((f) => ({ offset: f.offset, transform: f.win })), t);
    for (const kid of w.children) { kid.style.transformOrigin = '0 0'; kid.animate(fr.map((f) => ({ offset: f.offset, transform: f.kid })), t); }
  });
}

/* ---------- the free agent, shown at work ----------
   What it understands is in landing-hear.js, the app's own words. Every piece of a sentence leaves the chat as a drop of water and lands on the
   part it changes, so you see how it works. The desktop wears the free templates, from their own files (window.QLOUDUI_LOOKS). */
const LOOKS = window.QLOUDUI_LOOKS, lookOf = (id) => LOOKS.find((l) => l.id === id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (x) => x * x * (3 - 2 * x);
const FACES = { rounded: 'var(--display)', serif: 'Georgia, "Times New Roman", serif', mono: 'var(--mono)', tech: '"Bahnschrift", "DIN Alternate", var(--font)' };
const GAP = /^(ja|zh)/.test(document.documentElement.lang) ? '' : ' ';
let look = fresh(lookOf('cumulus')), past = []; // what the agent's desktop wears, and what it wore before, for "undo"
const freeClock = document.createElement('div'); freeClock.className = 'fr-clock'; freeClock.setAttribute('aria-hidden', 'true'); preview.append(freeClock);
const PART = { wall: () => preview, dock: () => $('.pv-dock', preview), clock: () => freeClock, window: () => $('.pv-win[data-app="music"]', preview) };
const middle = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height * (el === preview ? 0.44 : 0.5) }; };
const isFree = () => preview.classList.contains('is-free');

/** Puts the look on as it is, without a show. */
function dressFree() {
  const t = lookOf(look.id), s = preview.style, c = t.color;
  for (const [k, v] of Object.entries({ '--accent': look.accent, '--base': c.background, '--pv-win': c.surface, '--pv-text': c.text, '--g1': c.background, '--g2': c.surface, '--g3': c.background, '--wall': `url(/assets/wall-${t.id}.webp)`, '--size': look.size, '--round': look.round, '--face': FACES[look.font] ?? 'var(--font)' })) s.setProperty(k, v);
  preview.classList.toggle('light', lum(c.surface) > 0.5); preview.classList.toggle('is-hiding', look.hide); preview.dataset.dock = look.dock; preview.dataset.clock = look.clock ?? 'off'; preview.dataset.bar = 'full'; $('.pv-widgets').dataset.kind = ''; $('.pv-widgets').innerHTML = '';
  freeClock.innerHTML = `${new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: look.twelve }).replace(/ ?[ap]m/i, '')}<small>${TODAY}</small>`;
  $('#pv-chip').textContent = T('{name}, a free template', { name: t.name }); layout = 'free'; order = ['music', 'notes', 'terminal']; placeWindows();
}
/** From where it was to where it is now, on the spring. */
const glide = (el, a) => { const b = el.getBoundingClientRect(); if (!a.width || !b.width) return; const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2, k = a.height / b.height; if (Math.abs(x) + Math.abs(y) > 1 || Math.abs(k - 1) > 0.02) el.animate([{ transform: `translate(${x}px, ${y}px) scale(${k})` }, { transform: 'none' }], { duration: 820, easing: SPRING.easing }); };
/** The desktop changes. part: where a drop just landed. back: the last change is drunk back. Without a part it changes quietly. */
function wear(next, part, back) {
  const was = look; look = next; if (!isFree()) return; const show = part && !RM(), icons = $$('.pv-dock i', preview), before = show && [icons.map((i) => i.getBoundingClientRect()), freeClock.getBoundingClientRect()];
  const wall = $('.pv-wall', preview), p = show && middle(PART[part]()), box = show && preview.getBoundingClientRect(), hit = show && `${((p.x - box.left) / box.width * 100).toFixed(1)}% ${((p.y - box.top) / box.height * 100).toFixed(1)}%`, copy = was.id !== next.id && !RM() && oldWall();
  dressFree();
  if (copy) { // the next picture floods out from where the drop fell. Undo: the last one runs together into a drop again
    const wide = [{ clipPath: `circle(0% at ${hit})` }, { clipPath: `circle(125% at ${hit})` }]; if (show && !back) wall.before(copy);
    const a = !show ? copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 }) : back ? copy.animate(wide.toReversed(), { duration: 620, easing: 'cubic-bezier(0.5, 0, 0.85, 0.5)', fill: 'forwards' }) : wall.animate(wide, { duration: 1050, easing: 'cubic-bezier(0.16, 0.7, 0.3, 1)' });
    a.finished.then(() => copy.remove(), () => copy.remove());
  }
  if (!show) return;
  const row = icons.map((i) => i.getBoundingClientRect()), far = row.map((b, i) => [before[0][i].left - b.left, before[0][i].top - b.top]);
  if (far.some(([x, y]) => Math.abs(x) + Math.abs(y) > 2) || before[0][0].width !== row[0].width) { // the icons jump over one by one, in an arc, and the dock grows under them
    icons.forEach((el, i) => { const [x, y] = far[i], k = before[0][i].width / row[i].width, hopUp = Math.min(box.height * 0.16, Math.hypot(x, y) * 0.3); el.animate([{ transform: `translate(${x}px, ${y}px) scale(${k})`, easing: 'cubic-bezier(0.3, 0, 0.6, 1)' }, { transform: `translate(${x * 0.45}px, ${y * 0.45 - hopUp}px) scale(${(k + 1) / 2 * 1.12})`, offset: 0.52, easing: 'cubic-bezier(0.4, 0, 0.5, 1)' }, { transform: 'translateY(4%) scale(1.06, 0.92)', offset: 0.84, easing: 'ease-out' }, { transform: 'none' }], { duration: 640, delay: i * 48, fill: 'backwards' }); });
    $('.pv-dock', preview).animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 120, easing: SPRING.easing, fill: 'backwards', pseudoElement: '::before' });
  }
  glide(freeClock, before[1]);
  if (part === 'window') hop([PART.window(), freeClock]);
  if (!back) for (const d of [0, 110]) { const ring = document.createElement('i'); ring.className = 'fr-ring'; Object.assign(ring.style, { left: hit.split(' ')[0], top: hit.split(' ')[1] }); preview.append(ring); ring.animate([{ transform: 'scale(0.1)', opacity: 0.95 }, { transform: 'scale(1)', opacity: 0 }], { duration: 760, delay: d, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)', fill: 'both' }).finished.then(() => ring.remove(), () => ring.remove()); }
}
/** A drop on its way from a to b. p: 0 to 1. It swells first, then goes faster and faster, and gets longer the faster it goes. */
const newDrop = (step) => { const d = document.createElement('i'); d.className = 'fr-drop'; d.setAttribute('aria-hidden', 'true'); if (step.part === 'wall') { d.classList.add('is-full'); d.style.backgroundImage = `url(/assets/mid-${step.look.id}.webp)`; } if (step.part === 'window') d.style.setProperty('--ink-drop', step.look.accent); document.body.append(d); return d; }; // the drop with a template holds its picture
function flyDrop(d, a, b, p) {
  if (p <= 0 || p >= 1) { d.style.opacity = 0; return; }
  const e = p < 0.22 ? 0 : ((p - 0.22) / 0.78) ** 1.9, q = 1 - e, mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 70 - Math.abs(b.x - a.x) * 0.1, x = q * q * a.x + 2 * q * e * mx + e * e * b.x, y = q * q * a.y + 2 * q * e * my + e * e * b.y, vx = q * (mx - a.x) + e * (b.x - mx), vy = q * (my - a.y) + e * (b.y - my), big = p < 0.22 ? ease(p / 0.22) : 1, long = 1 + e * 0.45;
  d.style.opacity = 1; d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${Math.atan2(vy, vx).toFixed(3)}rad) scale(${(big * long).toFixed(3)}, ${(big / long).toFixed(3)})`;
}
const shoot = (from, step, back) => { if (RM() || !isFree()) return Promise.resolve(); const d = newDrop(step), t0 = performance.now(); return new Promise((ok) => requestAnimationFrame(function go(now) { const p = clamp((now - t0) / 640, 0.001), a = middle(from), b = middle(PART[step.part]()); flyDrop(d, back ? b : a, back ? a : b, p); if (p < 1) return requestAnimationFrame(go); d.remove(); ok(); })); };

const log = $('#chat-log');
const bubble = (to, role, html) => { const li = document.createElement('li'); li.className = `msg ${role}`; li.innerHTML = html; to.append(li); to.scrollTop = to.scrollHeight; return li; };
const TYPING = `<i></i><i></i><i></i><span class="sr">${T('Typing…')}</span>`;

/* ---------- Qloudy Premium, shown: a wish is typed, and Qloudy works on it ----------
   The steps, the idea on top, the colours and the small picture are the ones of the app's own Premium chat (desktop/src/chat-parts.tsx).
   What it builds is a real Premium theme, Pixel Night. The Premium section (#build) also builds the whole desktop from it. */
const WISH = T('A quiet hill town at night, in pixel art. A late train, a black cat, one vending machine still on.'), BUILT = window.QLOUDUI_BUILD;
const typeOut = async (into, text, alive) => { for (let i = 1; i <= text.length && alive(); i++) { into(text.slice(0, i)); if (!RM()) await new Promise((ok) => setTimeout(ok, 14 + Math.random() * 28 + (/[,.]/.test(text[i - 1]) ? 170 : 0))); } };
/** alive(): false once something newer began, and then this one stops for good. on(step): what else happens during a step. */
async function dream(to, alive, on = () => {}) {
  const wait = (ms) => new Promise((ok) => setTimeout(() => { if (alive()) ok(); }, RM() ? 0 : ms)), li = bubble(to, 'ai dream', '<b></b><span></span><span class="d-sw"></span><img alt="" hidden><span class="dream-step" aria-hidden="true"><i></i><i></i><i></i><em></em><time></time></span>');
  const [idea, feel, sw, pic, step] = li.children, end = () => { to.scrollTop = to.scrollHeight; }, t0 = performance.now(), tick = setInterval(() => { if (!alive() || !step.isConnected) return clearInterval(tick); $('time', step).textContent = T('{n} s', { n: Math.round((performance.now() - t0) / 1000) }); }, 250);
  pic.onload = end;
  for (const [name, text, ms] of [['read', T('Reading your message'), 900], ['idea', T('Finding the idea'), 1300], ['picture', T('Painting the wallpaper'), 2600], ['colours', T('Mixing the colours'), 1000], ['widgets', T('Making the widgets'), 1500], ['dress', T('Dressing the desktop'), 1700], ['look', T('Checking the picture with fresh eyes'), 1100]]) {
    $('em', step).textContent = text;
    if (name === 'picture') { idea.textContent = BUILT.name; feel.textContent = T('A town after dark in big pixels. One amber light, and a train that is always a little late.'); }
    if (name === 'colours') { pic.src = `/assets/mid-${BUILT.id}.webp`; pic.hidden = false; }
    if (name === 'widgets') sw.innerHTML = Object.values(BUILT.colours).map((c) => `<i style="background:${c}"></i>`).join('');
    end(); await Promise.all([on(name), wait(ms)]);
  }
  step.remove();
}
/** The app's switch between its two chats. pick(true): Premium. */
function sides(chat, pick) {
  const head = $('.chat-head', chat), name = $('b', head), badge = $('.badge', head), was = [name.textContent, badge.textContent], el = document.createElement('div'); el.className = 'sides'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', T('Chat or Premium'));
  el.innerHTML = `<button type="button" aria-pressed="true">${T('Chat')}</button><button type="button" aria-pressed="false">${T('Premium')}</button>`; head.after(el); const both = $$('button', el);
  const set = (on) => { chat.classList.toggle('is-prem', on); both.forEach((x, i) => x.setAttribute('aria-pressed', String(on === (i === 1)))); name.textContent = on ? 'Qloudy Premium' : was[0]; badge.textContent = on ? T('Demo') : was[1]; };
  both.forEach((b, i) => b.addEventListener('click', () => { const on = i === 1; if (chat.classList.contains('is-prem') === on) return; set(on); pick(on); }));
  return set;
}
const READY = () => `${T('Pixel Night is ready. Do you want to change anything?')} <a href="#build">${T('See it built on a whole desktop')}</a><small>${T('Demo reply, scripted')}</small>`;
const ONE_WISH = 'This demo knows one wish. When Premium opens, it builds yours.';

let busy = false;
const SAID = (what) => `${esc(what)}<small>${T('Demo reply, scripted')}</small>`;
function send(text, meant = text) { // meant: the English behind a translated suggestion, which the agent knows
  text = text.trim().slice(0, 200); if (!text || busy) return; talkDemo.mine(); busy = true;
  const me = bubble(log, 'user', esc(text)), dots = bubble(log, 'ai typing', TYPING), undo = wantsUndo(meant), steps = undo ? [] : hear(meant, look, LOOKS, T), wait = (ms) => new Promise((ok) => setTimeout(ok, RM() ? 0 : ms));
  const says = (html) => { dots.remove(); bubble(log, 'ai', html); busy = false; };
  setTimeout(async () => {
    if (undo) { const last = past.pop(); if (!last) return says(esc(T("There's nothing left to undo."))); wear(last, 'wall', true); await wait(420); await shoot(me, { part: 'wall', look }, true); return says(SAID(T('Undone.'))); }
    if (!steps.length) return says(wantsNew(meant) ? `${T("The free agent changes what you have. Painting something new is Premium's work.")} <a href="#premium">${T('See how Premium works')}</a>` : esc(T("This demo doesn't know that one. Try “Arena”, “dock on the left” or “rounder corners”.")));
    past.push(look); await Promise.all(steps.map(async (s, i) => { await wait(i * 380); await shoot(me, s); wear(s.look, s.part); }));
    await wait(300); says(SAID(steps.map((s) => s.says).join(GAP)));
  }, RM() ? 0 : 420);
}
bubble(log, 'ai', T('Hi. Tell me what to change on your desktop.'));
const CHIPS = [[T('Arena, dock on the right'), 'arena, dock on the right'], [T('Midnight, make it mint'), 'midnight, make it mint'], [T('Rounder corners'), 'rounder corners'], [T('Surprise me'), 'surprise me'], [T('Undo'), 'undo']];
$('#chips').innerHTML = CHIPS.map(([c, en]) => `<button type="button" class="glass" data-say="${en}">${c}</button>`).join('');
$('#chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) send(b.textContent, b.dataset.say); });
$('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); talkDemo.mine(); const i = $('#chat-input'); if (!busy) { send(i.value); i.value = ''; } }); // mine() first: the story's half-typed words are never sent as the reader's

/* ---------- a part of the page that holds still until its story is told ----------
   Time moves the story along. Scrolling hurries it, scrolling back up winds it back, and when it's over the page goes on. show(t) draws any moment of it.
   place(): how far down it stands still, whether there's room for that, and whether it sits under the preview. live(): false while something else is on. */
function reel({ hold, eye, end, place, show, live }) {
  const inn = $('.hold-in', hold); let at = RM() ? end : 0, seen = at, playing = true, free = false, top = 0, len = 0, was = null, rest = 0, then = 0, raf = 0, near = false, wide = 0;
  const into = () => clamp(top - hold.getBoundingClientRect().top, 0, len);
  function letGo() { if (free) return; free = true; if (len) { hold.style.setProperty('--run', `${Math.round(Math.min(len, into() + innerHeight * 0.3))}px`); len = hold.offsetHeight - inn.offsetHeight; } } // the rest of the way is below the screen, so nothing jumps
  function frame(now) {
    const dt = Math.min(0.05, (now - then) / 1000), y = into(), self = near && playing && live() && at < end; then = now; raf = 0;
    if (!free && len) { if (was !== null && Math.abs(y - was) > 0.5) { at += (y - was) / len * end; rest = Math.max(rest, now + 700); } at = Math.max(at, y / len * end); } was = y;
    if (self && now > rest) at += dt;
    at = clamp(at, 0, end); seen += (at - seen) * (1 - Math.exp(-dt * 9)); if (Math.abs(at - seen) < 0.01) seen = at; show(seen);
    if (seen === end && y < len - 40) letGo();
    if (self || seen !== at) raf = requestAnimationFrame(frame);
  }
  function go() { if (raf) return; then = performance.now(); raf = requestAnimationFrame(frame); }
  function measure() {
    if (innerWidth === wide && hold.classList.contains('is-under')) return; wide = innerWidth; // a phone's address bar comes and goes: not a new size
    const p = place(); hold.classList.toggle('is-under', p.under); top = Math.round(p.top); hold.style.setProperty('--top', `${top}px`); hold.classList.toggle('is-on', !RM() && p.room); len = Math.max(0, hold.offsetHeight - inn.offsetHeight); if (len < 10) len = 0; was = null; go();
  }
  measure(); addEventListener('resize', measure); document.fonts?.ready.then(() => { wide = 0; measure(); });
  addEventListener('scroll', () => { if (near || seen !== at) go(); }, { passive: true });
  new IntersectionObserver(([e]) => { near = e.isIntersecting && !RM(); hold.classList.toggle('is-near', e.isIntersecting); if (near) go(); }, { threshold: 0.5 }).observe(eye);
  return { go, letGo, stop() { letGo(); playing = false; }, from(t) { letGo(); playing = true; at = seen = t; show(t); go(); }, rewind() { if (!free && into() === 0 && at) { at = seen = 0; show(0); } } };
}

/* ---------- the agent's step: five messages, and what they do ---------- */
const TALK = [[T('Something cozy'), 'something cozy'], [T('Dock on the left,|bigger icons'), 'dock on the left, bigger icons'], [T('Neon,|clock in the middle|and make it pink'), 'neon, clock in the middle and make it pink'], [T('Surprise me'), 'surprise me'], [T('Undo'), 'undo']];
const talkDemo = (() => {
  const input = $('#chat-input'), tells = $$('.tell > div'), hold = $('.talk-hold'), first = look, acts = [], marks = []; let yours = false, count = 0, now = look, t = 1;
  for (const [words, en] of TALK) { // when each message is typed and sent, when its drops land, and when the answer comes
    const parts = words.split('|'), plain = parts.join(GAP), type = t, sent = type + Math.max(0.5, plain.length * 0.042) + 0.4, undo = wantsUndo(en), steps = undo ? [{ part: 'wall', look: past.at(-1), says: T('Undone.') }] : hear(en, now, LOOKS, T, () => lookOf('cloud-nine'));
    const own = steps.map((s, i) => ({ ...s, undo, land: undo ? sent + 0.5 : sent + 0.95 + i * 0.55 })), reply = own.at(-1).land + (undo ? 1.1 : 0.5), row = (role, html) => { const li = bubble(log, role, html); li.hidden = true; return li; };
    const me = row('user', parts.map((p) => `<span>${esc(p)}</span>`).join(GAP)); own.forEach((m, i) => { m.from = $$('span', me)[i] ?? me; m.drop = newDrop(m); });
    acts.push({ plain, type, sent, reply, me, own, was: now, dots: row('ai typing', TYPING), says: row('ai', esc(steps.map((s) => s.says).join(GAP))) }); marks.push(...own); past.push(now); now = own.at(-1).look; t = reply + 1.4;
  }
  past = []; log.scrollTop = 0; log.setAttribute('aria-live', 'off'); // it plays by itself: a screen reader isn't interrupted
  const end = acts.at(-1).reply + 1.2, tell = (n) => tells.forEach((x, i) => x.classList.toggle('is-on', i === n));
  /** Someone touches the chat, or the story is over: from here on it's theirs. */
  function mine() {
    if (yours) return; yours = true; play.stop(); const last = acts.findLast((a) => !a.me.hidden); if (last?.says.hidden) { last.says.hidden = false; count = marks.indexOf(last.own.at(-1)) + 1; wear(last.own.at(-1).look); } // what was asked is still answered
    for (const a of acts) for (const x of [a.me, a.dots, a.says]) if (x.hidden || x === a.dots) x.remove(); marks.forEach((m) => m.drop.remove()); log.setAttribute('aria-live', 'polite');
    past = []; for (const a of acts) if (marks.indexOf(a.own[0]) < count) { if (a.own[0].undo) past.pop(); else past.push(a.was); } input.value = ''; input.readOnly = false; tell(tells.length - 1); progress(1);
  }
  const progress = (p) => { if (story.step === 'agent') $('.stage-progress i').style.setProperty('--p', ((2 + p) / 3).toFixed(3)); };
  function show(t) {
    if (yours) return; let news = false; const put = (el, off) => { if (el.hidden !== off) { el.hidden = off; news = true; } };
    const act = acts.findLast((a) => t >= a.type), typed = act && t < act.sent ? act.plain.slice(0, Math.ceil(clamp((t - act.type) / (act.sent - 0.4 - act.type)) * act.plain.length)) : ''; if (input.value !== typed) { input.value = typed; input.scrollLeft = input.scrollWidth; }
    for (const a of acts) { put(a.me, t < a.sent); put(a.dots, t < a.sent + 0.25 || t >= a.reply); put(a.says, t < a.reply); if (a.me.children.length > 1) a.own.forEach((m) => m.from.classList.toggle('is-now', t >= m.land - 0.75 && t < m.land + 0.5)); }
    if (news) log.scrollTop = log.scrollHeight;
    tell(t < acts[2].type ? 0 : t < acts[3].type ? 1 : t < end - 0.3 ? 2 : 3);
    const n = marks.filter((m) => t >= m.land).length; if (n !== count) { const up = n === count + 1, m = marks[n - 1]; count = n; wear(n ? m.look : first, up && m.part, up && m.undo); }
    const here = story.step === 'agent'; for (const m of marks) { const p = m.undo ? (t - m.land - 0.42) / 0.64 : (t - m.land + 0.64) / 0.64; if (p > 0 && p < 1 && here) { const a = middle(m.from), b = middle(PART[m.part]()); flyDrop(m.drop, m.undo ? b : a, m.undo ? a : b, p); } else m.drop.style.opacity = 0; }
    progress(t / end); if (t >= end) mine();
  }
  const stage = $('.stage'), play = reel({ hold, eye: $('.chat', hold), end, show, live: () => story.step === 'agent' && !yours, place() {
    const under = Math.abs(stage.getBoundingClientRect().left - hold.getBoundingClientRect().left) < 40, top = under ? parseFloat(getComputedStyle(stage).top) + stage.offsetHeight + 4 : 100 + innerHeight * 0.03; return { under, top, room: under ? innerHeight - top > 330 : innerHeight >= 560 }; } });
  input.addEventListener('focus', mine); // someone wants to type: the box is theirs
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); for (const id of new Set(marks.map((m) => m.look.id))) for (const size of ['wall', 'mid']) new Image().src = `/assets/${size}-${id}.webp`; } }, { rootMargin: '900px 0px' }).observe(hold);
  return { mine, enter() { preview.classList.add('is-free'); fadeWall(); dressFree(); if (yours) progress(1); play.go(); }, leave() { if (!isFree()) return; fadeWall(); preview.classList.remove('is-free', 'is-hiding'); marks.forEach((m) => { m.drop.style.opacity = 0; }); play.rewind(); } };
})();

/* ---------- story: each step sets the pinned preview (stock, template, agent) ---------- */
const STEPS = ['stock', 'template', 'agent'];
function showStep(name) {
  if (story.step === name) return;
  story.step = name;
  $$('.step').forEach((s) => s.classList.toggle('active', s.dataset.step === name));
  $$('.stage-steps li').forEach((li) => li.classList.toggle('on', li.dataset.for === name));
  $('.stage-progress i').style.setProperty('--p', String((STEPS.indexOf(name) + (name === 'agent' ? 0 : 1)) / STEPS.length));
  if (name === 'agent') return talkDemo.enter();
  talkDemo.leave();
  if (name === 'stock') { applyTheme(STOCK); syncRadios(null); layout = 'float'; order = ['terminal', 'notes', 'music']; placeWindows(); }
  if (name === 'template' && THEMES[current]) pickTheme(current);
}
const stepIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) showStep(e.target.dataset.step); }), { rootMargin: '-45% 0px -45% 0px' });
$$('.step').forEach((s) => stepIO.observe(s));

/* ---------- toast ---------- */
let toastEl, toastTimer;
(function makeToast() {
  toastEl = document.createElement('div');
  toastEl.setAttribute('role', 'status');
  Object.assign(toastEl.style, { position: 'fixed', left: '50%', bottom: '24px', transform: 'translateX(-50%)', zIndex: 200, padding: '12px 18px', borderRadius: '999px', background: 'rgba(10,22,51,0.92)', color: '#fff', font: '600 15px var(--font)', boxShadow: '0 20px 50px rgba(10,30,110,0.35)', transition: 'opacity 200ms ease-out', opacity: '0', pointerEvents: 'none' });
  document.body.append(toastEl); // the live region must exist before its text changes
})();
function toast(text) {
  toastEl.textContent = text; toastEl.style.opacity = '1';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.style.opacity = '0'; }, 2200);
}

/* spring in Apple's terms: response (s) and damping ratio, as stiffness/damping for unit mass */
const spring = (response, damping) => ({ k: (2 * Math.PI / response) ** 2, c: 4 * Math.PI * damping / response });

/* ---------- nav on phones and tablets: the links fold into a menu under the button ---------- */
(() => {
  const btn = $('.nav-menu'), list = $('#nav-links');
  if (!btn || !list) return;
  const set = (on) => { btn.setAttribute('aria-expanded', String(on)); list.classList.toggle('open', on); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  list.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && list.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav')) set(false); });
  matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) set(false); }); // wider: the links are back in the bar
})();

let cloudFx = null; // set by the cloud mascot below: hop() and nod()

/* ---------- agent chat: the docked cloud opens it; answers come from this page's FAQ, so it never makes things up ---------- */
const agentChat = (() => {
  const panel = $('#agent-panel'), dock = $('.agent-dock'), alog = $('#ap-log'), input = $('#ap-input');
  if (!panel || !dock) return null;
  const add = (role, html) => bubble(alog, role, html);
  const STOP = new Set('the and you your are for with can how what does this that have about from will just its into there them they who why when which che come cosa con dei del della delle gli per sono una uno non più sul sulla nel nella tuo tuoi tua mio miei mia alla dal dalla'.split(' '));
  const keys = (s) => (s.toLowerCase().match(/\p{L}{3,}/gu) || []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 5)); // 5-letter stems: "templates" meets "template"
  const faq = $$('.faq-list details').map((d) => { const q = $('summary', d).textContent, a = $('p', d).textContent; return { q, a, kq: new Set(keys(q)), ka: new Set(keys(a)) }; });
  const faqA = (i) => esc((faq[i]?.a || '').replace(/^(Yes|Sì)\.\s*/, '')); // answers that open with "Yes." read oddly out of their question
  const names = LOOKS.map((l) => l.name);
  const INTENTS = [
    [/^\s*(hi|hey|hello|ciao|yo)\b/i, () => T('Hi. Ask me about the templates, the agent, or where your data lives.')],
    [/\b(is|are)\b.*\b(agent|ai|bot|chat)\b.*\breal\b|\b(agent|ai|bot)\b.*\breal\b|\b(agente|ia|bot)\b.*\b(vero|reale|finto)\b/i, () => T('I answer from the FAQ on this page. In the app, the agent runs on a built-in planner by default, and a Claude-powered mode is in testing.')],
    [/\b(price|prices|cost|costs|pay|paid|money|subscription|free|prezzo|prezzi|costo|costa|gratis|gratuito|gratuiti|pagare|abbonamento)\b/i, () => faqA(0)],
    [/(which|what|list|show|how many|quali|elenco|mostra|quanti).*(template|theme|modell|tem[ai]\b)/i, () => T('There are {n}: {names}. {a}', { n: names.length, names: esc(names.join(', ')), a: faqA(0) })],
    [/\b(download|install|windows|mac|macos|linux|replace|scarica|scaricare|installa|installare|sostituisce|sostituire)\b/i, () => faqA(1)],
    [/\b(open|try|start|launch|apri|aprire|provare|prova|avvia)\b[^?.]*\bapp\b|\bhow (do i|to) (get|use)\b[^?.]*\bapp\b/i, () => T('Open the app at <a href="/app/">/app</a>, click the cloud in the corner and describe the desktop you want.')],
  ];
  function answer(text) {
    for (const [re, fn] of INTENTS) if (re.test(text)) return fn();
    const same = faq.find((f) => f.q === text); if (same) return esc(same.a); // a suggestion in any language
    const k = keys(text); let best = null, top = 0;
    for (const f of faq) { const s = k.reduce((n, w) => n + (f.kq.has(w) ? 2 : f.ka.has(w) ? 1 : 0), 0); if (s > top) { top = s; best = f; } }
    return top >= 2 ? esc(best.a) : panel.classList.contains('is-prem') ? T(ONE_WISH) : T("I don't know that one yet. Try asking about templates, the agent, your data or the price. For anything else, the team answers in the Discord.");
  }
  let busy = false, talk = 0;
  function send(text) {
    text = text.trim().slice(0, 200);
    if (!text || busy) return false;
    busy = true; const my = talk; add('user', esc(text));
    const typing = add('ai typing', TYPING);
    setTimeout(() => { if (my !== talk) return; typing.remove(); add('ai', answer(text)); busy = false; cloudFx?.nod(); }, RM() ? 120 : 450);
    return true;
  }
  $('#ap-chips').innerHTML = ['Are the templates free?', 'Is the agent real?', 'Where is my data?'].map((c) => `<button type="button" class="glass">${T(c)}</button>`).join('');
  $('#ap-chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) send(b.textContent); });
  $('#ap-form').addEventListener('submit', (e) => { e.preventDefault(); if (send(input.value)) input.value = ''; }); // keep the text if a reply is still coming

  const hi = () => add('ai', T("Hi, I'm the {brand} cloud. Ask me anything about the app.", { brand: esc(BRAND) }));
  sides(panel, async (on) => {
    const my = ++talk, alive = () => my === talk; busy = on; alog.replaceChildren(); input.readOnly = on; input.value = ''; if (!on) return hi();
    await typeOut((t) => { input.value = t; input.scrollLeft = input.scrollWidth; }, WISH, alive); if (!alive()) return; input.value = ''; add('user', esc(WISH)); cloudFx?.nod();
    await dream(alog, alive); add('ai', READY()); input.readOnly = busy = false; cloudFx?.hop();
  });
  alog.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) api.toggle(false); }); // it leads down the page: the chat steps aside
  const api = { onChange: null, isOpen: () => panel.classList.contains('is-open') };
  api.toggle = (open = !api.isOpen()) => {
    if (open === api.isOpen()) return;
    panel.classList.toggle('is-open', open); dock.setAttribute('aria-expanded', String(open));
    if (open) dock.classList.remove('is-tucked');
    if (open) { cloudFx?.hop(); if (!alog.children.length) hi(); setTimeout(() => input.focus({ preventScroll: true }), 80); }
    const hadFocus = panel.contains(document.activeElement);
    api.onChange?.(); // may make the dock inert (footer on screen, or flying home)
    if (!open && hadFocus) (dock.inert ? $('#main') : dock).focus({ preventScroll: true });
  };
  $('.ap-close', panel).addEventListener('click', () => api.toggle(false));
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') api.toggle(false); });
  return api;
})();

/* ---------- the cloud mascot travels with you: hero → corner (agent chat) → final section, and back ----------
   One fixed element does every flight (FLIP: it stands in for the big clouds while it flies).
   A flight = crouch, leap along an arc, stretch with speed, squint, puff trail, squash on landing.
   Every flight starts from where the cloud is right now, with its current velocity, so it can be redirected mid-air. */
(() => {
  const hero = $('.hero'), wrap = $('.hero-cloud'), big = $('.cloud-hero'), fin = $('.cloud-final'), dock = $('.agent-dock');
  if (!hero || !wrap || !big || !dock) return;
  const bob = $('.dock-bob', dock), de = document.documentElement;
  const trail = document.createElement('div'); trail.className = 'cloud-trail'; trail.setAttribute('aria-hidden', 'true'); document.body.append(trail);
  const hint = document.createElement('div'); hint.className = 'dock-hint'; hint.setAttribute('aria-hidden', 'true'); hint.textContent = T('Hi! Ask me anything'); document.body.append(hint);

  // where each home is on screen right now: centre (px) and size relative to the dock
  function rest() { const cs = getComputedStyle(dock); return { x: de.clientWidth - parseFloat(cs.right) - dock.offsetWidth / 2, y: de.clientHeight - parseFloat(cs.bottom) - dock.offsetHeight / 2 }; }
  function home(m) {
    if (m === 'dock') { const r = rest(); return { x: r.x, y: r.y, s: 1, r: 0 }; }
    const el = homeEl(m), b = el.getBoundingClientRect();
    if (m === 'hero') { // the scroll animation also scales and tilts the hero cloud
      const mx = new DOMMatrixReadOnly(getComputedStyle(wrap).transform);
      return { x: b.left + b.width / 2, y: b.top + b.height / 2, s: (big.offsetWidth * Math.hypot(mx.a, mx.b)) / dock.offsetWidth, r: Math.atan2(mx.b, mx.a) * 180 / Math.PI };
    }
    return { x: b.left + b.width / 2, y: b.top + b.height / 2, s: b.width / dock.offsetWidth, r: 0 };
  }
  const homeEl = (m) => (m === 'hero' ? big : fin);

  let mode = 'hero', fly = null, raf = 0, hinted = false, hintTimer = 0;
  const cur = { x: 0, y: 0, s: 1, r: 0, vx: 0, vy: 0, t: 0 };
  const show = () => { // who is visible: the big clouds only while the cloud is at home there
    const flying = !!fly;
    big.style.opacity = mode === 'hero' && !flying ? '' : '0';
    if (fin) fin.style.opacity = mode === 'final' && !flying ? '' : '0';
    dock.style.opacity = flying || mode === 'dock' ? '1' : '0';
    dock.classList.toggle('is-flying', flying);
    dock.classList.toggle('is-docked', mode === 'dock' && !flying);
    dock.inert = !(mode === 'dock' && !flying);
    if (flying || mode !== 'dock') dock.classList.remove('is-tucked'); // flights measure from the untucked spot
  };
  function place(x, y, s, r, st = 0, ang = 0, q = 0) {
    const p = rest();
    dock.style.transform = `translate3d(${x - p.x}px, ${y - p.y}px, 0) rotate(${r}deg) rotate(${ang}rad) scale(${1 + st}, ${1 - st * 0.55}) rotate(${-ang}rad) scale(${s * (1 + q)}, ${s * (1 - q)})`;
  }

  function puff(x, y, size, vx, vy) {
    if (trail.childElementCount > 36) return;
    const el = document.createElement('i'); el.style.width = el.style.height = `${size}px`; trail.append(el);
    const jx = (Math.random() - 0.5) * size * 0.8 - vx * 40, jy = (Math.random() - 0.5) * size * 0.8 - vy * 40 - 10;
    el.animate([
      { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(0.55)`, opacity: 0.95 },
      { transform: `translate(${x + jx}px, ${y + jy}px) translate(-50%, -50%) scale(1.35)`, opacity: 0 },
    ], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }).onfinish = () => el.remove();
  }
  const fx = (frames, ms, easing = 'ease-out') => { if (!RM()) bob.animate(frames, { duration: ms, easing }); };
  const land = () => fx([{ transform: 'scale(1.24, 0.76)' }, { transform: 'scale(0.92, 1.09)', offset: 0.4 }, { transform: 'scale(1.04, 0.97)', offset: 0.7 }, { transform: 'none' }], 620);
  cloudFx = {
    hop: () => fx([{ transform: 'none' }, { transform: 'translateY(2px) scale(1.1, 0.88)', offset: 0.15 }, { transform: 'translateY(-16px) scale(0.93, 1.08)', offset: 0.45 }, { transform: 'scale(1.1, 0.9)', offset: 0.75 }, { transform: 'none' }], 580),
    gulp: () => fx([{ transform: 'none' }, { transform: 'scale(1.2, 1.12)', offset: 0.25 }, { transform: 'scale(0.94, 1.05)', offset: 0.55 }, { transform: 'scale(1.03, 0.98)', offset: 0.8 }, { transform: 'none' }], 560),
    give: () => fx([{ transform: 'none' }, { transform: 'scale(1.12, 0.84)', offset: 0.35 }, { transform: 'scale(0.95, 1.06)', offset: 0.65 }, { transform: 'none' }], 420),
    home: () => (mode === 'dock' && !fly ? rest() : null), // where he sits, or nothing while he is somewhere else
    nod: () => fx([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.05, 0.95)', offset: 0.4 }, { transform: 'none' }], 380),
  };
  function hintOn(on) {
    clearTimeout(hintTimer); hint.classList.toggle('is-on', on);
    if (on) { hinted = true; hintTimer = setTimeout(() => hint.classList.remove('is-on'), 4500); }
  }
  hint.addEventListener('click', () => { hintOn(false); agentChat?.toggle(true); });

  const settle = () => { if (!fly) Object.assign(cur, home(mode), { vx: 0, vy: 0, t: performance.now() }); };
  function go(to) {
    if (to === mode && !fly) return;
    settle();
    hintOn(false);
    mode = to;
    if (RM()) { fly = null; dock.style.transform = ''; show(); return; } // reduced motion: swap in place, no flight
    launch();
  }
  function launch() {
    const E = home(mode), dist = Math.hypot(E.x - cur.x, E.y - cur.y), moving = Math.hypot(cur.vx, cur.vy) > 0.25;
    fly = { t0: performance.now(), D: Math.min(1250, Math.max(760, 640 + dist * 0.35)), A: moving ? 0 : 0.14, // crouch only from a standstill
      x0: cur.x, y0: cur.y, s0: cur.s, r0: cur.r, vx0: cur.vx, vy0: cur.vy, lastPuff: 0 };
    show();
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    raf = 0;
    if (!fly) return;
    const f = fly, E = home(mode), u = Math.min(1, (now - f.t0) / f.D);
    const m = Math.max(0, (u - f.A) / (1 - f.A)); // flight progress after the crouch
    const e = 0.5 * m + 0.5 * (0.5 - 0.5 * Math.cos(Math.PI * m)); // half linear: launches and lands with some speed
    // arc: a cubic Bézier that leaves along the current velocity, lifts, and drops onto the target from above
    const dx = E.x - f.x0, dy = E.y - f.y0, lift = Math.min(Math.hypot(dx, dy) * 0.45, 320), T = f.D * (1 - f.A) / 3;
    const p1x = f.x0 + f.vx0 * T, p1y = f.y0 + f.vy0 * T - lift, p2x = E.x - dx * 0.15, p2y = E.y - lift * 0.6;
    const a = 1 - e, x = a * a * a * f.x0 + 3 * a * a * e * p1x + 3 * a * e * e * p2x + e * e * e * E.x;
    const y = a * a * a * f.y0 + 3 * a * a * e * p1y + 3 * a * e * e * p2y + e * e * e * E.y;
    const g = E.s < f.s0 ? 1 - (1 - m) * (1 - m) : m * m; // shrink early when leaving, grow late when arriving
    const s = f.s0 + (E.s - f.s0) * g;
    const dt = Math.max(1, now - cur.t), vx = (x - cur.x) / dt, vy = (y - cur.y) / dt, speed = Math.hypot(vx, vy);
    Object.assign(cur, { x, y, s, vx, vy, t: now, r: f.r0 + (E.r - f.r0) * e });
    const crouch = u < f.A ? Math.sin((Math.PI / 2) * (u / f.A)) * 0.17 : 0;
    const st = Math.min(speed * 0.16, 0.28), tilt = Math.max(-18, Math.min(18, vx * 11));
    place(x, y + crouch * dock.offsetHeight * s * 0.25, s, cur.r + tilt, st, Math.atan2(vy, vx), crouch);
    if (speed > 0.25 && now - f.lastPuff > 34) { f.lastPuff = now; puff(x - vx * 12, y - vy * 12 + dock.offsetHeight * s * 0.15, Math.max(14, Math.min(130, dock.offsetWidth * s * 0.42)), vx, vy); }
    if (u < 1) { raf = requestAnimationFrame(frame); return; }
    fly = null; Object.assign(cur, E, { vx: 0, vy: 0 });
    dock.style.transform = mode === 'dock' ? '' : dock.style.transform;
    show();
    if (mode === 'dock') { land(); if (!hinted && !agentChat?.isOpen()) setTimeout(() => mode === 'dock' && !fly && hintOn(true), 500); }
  }

  // which home the scroll position asks for; the gaps between the in/out lines stop it ping-ponging at an edge
  function want() {
    const y = scrollY, out = hero.offsetHeight - innerHeight * 0.75; // he stays with the opening until its screen leaves
    let w = mode === 'hero' ? (y > out ? 'dock' : 'hero') : (y < out - innerHeight * 0.2 ? 'hero' : 'dock');
    if (w === 'dock' && fin && !agentChat?.isOpen()) {
      const top = fin.getBoundingClientRect().top;
      if (mode === 'final' ? top < innerHeight * 0.8 : top < innerHeight * 0.62) w = 'final';
    }
    return w;
  }
  function check() { const w = want(); if (w !== mode) { if (w === 'hero') agentChat?.toggle(false); go(w); } }
  let sq = 0; // at most one check per frame, however many scroll events arrive
  addEventListener('scroll', () => { if (!sq) sq = requestAnimationFrame(() => { sq = 0; check(); }); }, { passive: true });
  addEventListener('resize', () => { if (!fly && mode === 'dock') dock.style.transform = ''; check(); });
  mode = want(); show(); // a reload mid-page starts at the right home, without a flight
  if (agentChat) agentChat.onChange = () => { if (agentChat.isOpen()) hintOn(false); check(); show(); };
  dock.addEventListener('click', () => agentChat?.toggle());
})();

/* ---------- the opening: every drop Qloudy lets go of holds a whole desktop ----------
   The first screen is a full-size desktop. Everything on it, the headline's lettering included, belongs to a template. Qloudy is a cloud,
   so he rains: a drop falls with the next template already inside it, hits the screen like water, and that desktop floods out from the
   splash. Letters and icons bob up when the water reaches them. He does it once by himself (from a plain desktop), then when you scroll or
   click, and at the end the page shrinks into a screen you can dress yourself. Scrolling back up he drinks it in again: the water draws
   together under him, the letters fly along, and he gets rounder with every gulp.
   The pictures and the water are one WebGL canvas; the words, the clock and the dock stay normal page elements on top of it. */
const WATER = `#version 300 es
precision highp float;
uniform sampler2D A, B; uniform vec2 S; uniform float R, T, K, M; uniform vec4 D[7], P[6]; out vec4 o;
float drops(vec2 p) { // how far p is from the water's edge, negative inside
  float d = 1e5;
  for (int i = 0; i < 7; i++) {
    vec4 c = D[i]; if (c.z <= 0.) continue;
    vec2 q = p - c.xy; float up = smoothstep(0., 1.8, -q.y / c.z) * c.w;
    q *= vec2(1. + up * 1.3, 1. / (1. + up * 1.05)); // a falling drop has a tail
    float a = atan(q.y, q.x), n = float(i), w = min(c.z * .05, 13.) * max(1. - c.w, 0.) * smoothstep(20., 110., c.z); // small ones are round
    float e = length(q) - c.z - w * (sin(a * 3. + T * 1.7 + n) + .7 * sin(a * 5. - T * 2.3 + n * 2.) + .3 * sin(a * 9. + T * 1.3));
    float k = min(46., c.z * .7), h = max(k - abs(d - e), 0.) / k; d = min(d, e) - h * h * k * .25;
  }
  return d;
}
void main() {
  float m = abs(M), sip = step(M, -.5); // M: 1 a drop falls, -1 the cloud drinks, 0 at rest
  vec2 p = vec2(gl_FragCoord.x, S.y * R - gl_FragCoord.y) / R, off = vec2(0.); float lit = 0.;
  for (int i = 0; i < 6; i++) { // rings behind the pointer
    if (P[i].z <= 0.) continue;
    vec2 q = p - P[i].xy; float l = length(q), d = l - (1. - P[i].z) * 170.; if (abs(d) > 70.) continue;
    float w = sin(d * .15) * exp(-d * d / 700.) * P[i].z * P[i].z * P[i].w; off += q / max(l, 1.) * w * 9.; lit += w * .07;
  }
  if (m < .5) { o = vec4(texture(A, (p + off) / S).rgb + lit, 1.); return; }
  float d = drops(p); vec2 n = vec2(dFdx(d), -dFdy(d)); n /= max(length(n), 1e-4);
  vec3 a = texture(A, (p + off + n * 10. * exp(-max(d, 0.) / 16.)) / S).rgb + lit;
  a *= 1. - .34 * exp(-max(d, 0.) / 20.) * (.55 + .45 * dot(n, vec2(.45, .89))); // its shadow on the old desktop
  float w = min(max(D[0].z * .62, 10.), 44.), e = 1. - clamp(-d / w, 0., 1.), wave = sin(d * .085 - sip * T * 11.) * exp(d / 130.) * smoothstep(0., -w, d);
  vec2 whole = S * .5 + (p - D[0].xy) / D[0].z * S.y * .62; // the whole desktop, seen inside the drop
  vec2 at = mix(p, whole, K) - n * e * e * w * 1.1 + n * wave * (9. + sip * 9.) * m + off;
  vec3 b = texture(B, clamp(at / S, .002, .998)).rgb + lit + wave * .05 * m;
  float l = dot(n, normalize(vec2(-.5, -.86))), rim = e * e * m;
  b += rim * (pow(max(l, 0.), 3.) * .75 + max(-l, 0.) * .22) - rim * (1. - abs(l)) * .1;
  if (K > .01) { vec2 g = (p - D[0].xy) / D[0].z - vec2(-.34, -.36); b += K * .85 * smoothstep(.2, .1, length(g * vec2(1., 1.5))) * smoothstep(300., 130., D[0].z); } // the window's reflection
  o = vec4(mix(a, b, smoothstep(.8, -.8, d * R)), 1.);
}`;
(() => {
  const run = $('.hero-run'), pin = $('.hero-pin'), desk = $('.desk'), worlds = $('.worlds'), copy = $('.desk-copy'), acts = $('.desk-acts'), rider = $('.hero-cloud'), tryOn = $('.hero-try'), picker = $('.hs-picker'), nav = $('.nav');
  const LOOK = { ...THEMES, ...TOURS }; // the opening can wear the four above too
  if (!run || !desk || !LOOK['seaside-stop']) return;
  const TOUR = ['seaside-stop', 'corner-shop', 'lantern-ferry', 'pilot-seat'].filter((id) => LOOK[id]); // far apart in mood, so every drop is a surprise
  const first = $('.say', copy), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const canvas = document.createElement('canvas');
  let gl = RM() || innerHeight < 480 ? null : canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  let calm = !gl; // less motion asked for, a phone held sideways (too low for the show), or no graphics: the finished desktop, and nothing moves
  const time = () => new Date().toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  const src = (id) => (desk.clientWidth * devicePixelRatio > 1280 ? `/assets/big-${id}.webp` : LOOK[id].wall);

  /* a template's layer. Its bits (letters, words, clock, dock, icons) each come up when the water reaches them */
  const bit = (html, cls = '') => `<span class="bit ${cls}">${html}</span>`;
  const words = (text) => { // pieces a line may break between; Japanese and Chinese have no spaces to go by
    if (!/^(ja|zh)/.test(document.documentElement.lang) || !window.Intl?.Segmenter) return text.split(/([ \n\t]+)/); // not \s: French keeps its « with the word by a hard space
    const out = []; for (const s of new Intl.Segmenter(document.documentElement.lang, { granularity: 'word' }).segment(text)) { const was = out.at(-1) ?? ' ', now = s.segment;
      if (was.trim() && now.trim() && (/[「『（“《]$/.test(was) || !s.isWordLike && !/^[「『（“《]/.test(now) || /[ァ-ー]$/.test(was) && /^[ァ-ー]/.test(now))) out[out.length - 1] += now; else out.push(now); }
    return out;
  };
  const split = (el, letters) => { for (const n of [...el.childNodes]) if (n.nodeType === 1) split(n, letters); else {
    const box = document.createElement('span'); box.innerHTML = words(n.data.replace(/[ \n\t]+/g, ' ')).map((w) => { const x = [...w].map((c) => c.replace(/[&<>]/g, (z) => `&#${z.charCodeAt(0)};`)); return !w.trim() ? w : letters ? `<span class="word">${x.map((c) => bit(c)).join('')}</span>` : bit(x.join(''), 'word'); }).join(''); n.replaceWith(...box.childNodes); } };
  function world(id) { // id null: the plain desktop everybody starts with
    const bg = document.createElement('div'), t = LOOK[id]; bg.className = 'world'; bg.dataset.look = id || 'stock';
    bg.innerHTML = `${t && calm ? '<img alt="" decoding="async">' : ''}<span class="w-time bit">${time()}<small>${TODAY}</small></span><span class="w-dock bit">${'<i class="bit"></i>'.repeat(5)}</span>${(t?.loose ?? []).map(([f, x, y, size, turn]) => `<span class="w-loose bit" style="left:${x}%;top:${y}%;width:${size}vw"><img src="/assets/bit-${id}-${f}.webp" alt="" decoding="async" draggable="false" style="rotate:${turn}deg"></span>`).join('')}`;
    if (t) { bg.style.setProperty('--win', t.win); bg.style.setProperty('--acc', t.accent); bg.style.setProperty('--txt', t.text); }
    const say = first.cloneNode(true), p = document.createElement('p'), h = $('h1', say); p.className = 'big'; p.innerHTML = h.innerHTML; h.replaceWith(p); say.className = 'say'; say.setAttribute('aria-hidden', 'true'); // a picture of the words; the real ones stay for screen readers (.sr)
    say.dataset.look = id || 'stock'; split(p, true); split($('.lede', say), false);
    worlds.append(bg); copy.append(say);
    const w = { id, bg, say, bits: [...$$('.bit', bg), ...$$('.bit', say)].map((el) => ({ el, x: 0, y: 0, on: false, loose: el.classList.contains('w-loose') })), on: true, im: calm ? $('img', bg) : t ? new Image() : null,
      load() { if (w.im && !w.im.src) w.im.src = src(id); return w.im ? w.im.decode().catch(() => { w.lost = true; }).then(() => paint(w)) : Promise.resolve(paint(w)); }, drop() { w.dead = true; bg.remove(); say.remove(); if (w.tex) gl?.deleteTexture(w.tex); } };
    return w;
  }
  const seen = (w, on) => { if (w.on !== on) { w.on = on; w.bg.style.visibility = w.say.style.visibility = on ? 'visible' : 'hidden'; if (!on) for (const b of w.bits) b.el.classList.remove('sip'); } };
  const lift = (w, test, to) => { for (const b of w.bits) { const on = test(b); if (b.on === on) continue; // to: where the cloud drinks; what the water leaves behind flies there
    b.on = on; if (to && !on) { b.el.style.setProperty('--fx', `${(to.x - b.x).toFixed(0)}px`); b.el.style.setProperty('--fy', `${(to.y - b.y).toFixed(0)}px`); } b.el.classList.toggle('sip', !!to && !on); b.el.classList.toggle('on', on); } };

  /* the water */
  let prog, U, W = 0, H = 0, res = 1, thrift = 1, late = 0; const sheet = document.createElement('canvas'); // thrift: a slow computer draws moving water with fewer dots, never the picture at rest
  function wake() {
    const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s); return s; };
    prog = gl.createProgram(); make(gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }'); const f = make(gl.FRAGMENT_SHADER, WATER); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error('opening', gl.getShaderInfoLog(f)); return false; }
    gl.useProgram(prog); U = Object.fromEntries(['A', 'B', 'S', 'R', 'T', 'K', 'M', 'D', 'P'].map((k) => [k, gl.getUniformLocation(prog, k)])); gl.uniform1i(U.B, 1); return true;
  }
  function paint(w) { // the wallpaper, cropped to the screen and quieter where the words stand, becomes the picture the water shows
    if (calm || !W || w.dead || !prog || (w.im && !w.im.naturalWidth && !w.lost)) return;
    const c = sheet.getContext('2d'), cw = sheet.width = Math.round(W * res), ch = sheet.height = Math.round(H * res), cs = getComputedStyle(w.bg);
    c.fillStyle = w.id ? LOOK[w.id].win : '#5f6e84'; c.fillRect(0, 0, cw, ch); // a picture that never came leaves the template's own colour, so its words stay readable
    if (w.im && !w.lost) { const s = Math.max(cw / w.im.naturalWidth, ch / w.im.naturalHeight), iw = w.im.naturalWidth * s, ih = w.im.naturalHeight * s; c.drawImage(w.im, (cw - iw) * (parseFloat(cs.getPropertyValue('--focus')) || 50) / 100, (ch - ih) / 2, iw, ih); }

    const shade = cs.getPropertyValue('--shade'), deg = shade.match(/([\d.]+)deg/); // the same gradient the calm version gets from the stylesheet
    if (deg) { const a = deg[1] * Math.PI / 180, l = (Math.abs(cw * Math.sin(a)) + Math.abs(ch * Math.cos(a))) / 2, g = c.createLinearGradient(cw / 2 - Math.sin(a) * l, ch / 2 + Math.cos(a) * l, cw / 2 + Math.sin(a) * l, ch / 2 - Math.cos(a) * l);
      for (const [, colour, from, to] of shade.matchAll(/(rgba?\([^)]+\))\s*([\d.]+)%?(?:\s+([\d.]+)%)?/g)) { g.addColorStop(from / 100, colour); if (to) g.addColorStop(to / 100, colour); } c.fillStyle = g; c.fillRect(0, 0, cw, ch); }
    w.tex ??= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, w.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); kick();
  }
  const D = new Float32Array(28), P = new Float32Array(24); // drops: x, y, radius, tail; pointer rings: x, y, life, strength

  const opener = world(TOUR[0]), stock = world(null), stack = [stock, opener, ...(calm ? [] : TOUR.slice(1).map(world))];
  for (const b of stock.bits) { b.on = true; b.el.classList.add('on', 'now'); } // already there: nothing to animate
  first.className = 'sr'; desk.classList.add('is-live');

  // the bar on top wears the template too, until the page turns white again
  let worn = null;
  const wear = (id) => { if (worn === id) return; worn = id; const t = LOOK[id]; nav.classList.toggle('is-worn', !!t);
    for (const [k, v] of [['--nav-bg', t?.win], ['--nav-ink', t?.text]]) t ? nav.style.setProperty(k, v) : nav.style.removeProperty(k);
    $('.btn-ghost', nav).classList.toggle('on-dark', !!t && parseInt(t.text.slice(1, 3), 16) > 127); }; // light words: the bar is dark, and so is its glass

  /* pills: the nine themes to try on */
  let shown = TOUR[0], over = null, next = null; // someone asked for a template. over: on its way down; next: waiting for its picture or its turn
  const pills = Object.keys(THEMES).map((id) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hs-pick glass'; b.dataset.id = id;
    b.innerHTML = `<i style="background-image:url(${THEMES[id].wall.replace('/wall-', '/thumb-')})"></i>`; b.append(THEMES[id].name);
    b.addEventListener('click', () => pick(id)); picker.append(b); return b;
  });
  const mark = (id) => { if (shown === id && pills[0].hasAttribute('aria-pressed')) return; shown = id; $('.see-through', acts).classList.toggle('on-bright', ['ink-frame', 'garden-day', 'pastel-pop', 'seaside-stop'].includes(id)); /* the bright pictures */ pills.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); };

  /* geometry, measured once per size */
  const fromTop = 92; let seg = 1, small = 0.7, wide = true, cloud = 200, rest = { x: 0, y: 0 }, start = 0, tall = 0;
  const locate = (ws) => { const box = desk.getBoundingClientRect(), s = box.width / W; desk.classList.add('is-measured'); // where each bit is, without its bobbing
    for (const w of ws) for (const b of w.bits) { const r = b.el.getBoundingClientRect(); b.x = (r.left + r.width / 2 - box.left) / s; b.y = (r.top + r.height / 2 - box.top) / s; } desk.classList.remove('is-measured'); };
  const all = () => [...stack, over?.w, next?.w].filter(Boolean);
  function measure(again) {
    const same = W === desk.clientWidth && H === desk.clientHeight; if (same && !again) return; // a phone's address bar sliding away is no new size
    W = desk.clientWidth; H = desk.clientHeight; wide = W > 820; cloud = rider.offsetWidth; seg = pin.clientHeight * 0.75; start = run.getBoundingClientRect().top + scrollY; tall = run.offsetHeight;
    small = Math.min(0.86, (H - fromTop - tryOn.offsetHeight - 52) / H);
    rest = wide ? { x: Math.min(W - cloud * 0.62, W * 0.79), y: Math.max(fromTop + cloud * 0.42, H * 0.36) } : { x: W - cloud * 0.52, y: Math.min(H - cloud * 0.5, Math.max(H * 0.68, copy.offsetTop + copy.offsetHeight + cloud * 0.42)) };
    locate(all()); if (same) return;
    res = Math.min(devicePixelRatio, 2, Math.sqrt(2.2e6 / (W * H))); // never more than about 2 million dots, so a small laptop keeps up
    for (const w of all()) if (w.tex || !w.id) paint(w);
  }

  /* one drop's life, f 0..1: it grows under him, falls, hits, and floods the screen; what splashes off lands further out */
  const belly = { at: 0, v: 0, to: 0 }, ROUND = spring(0.5, 0.32); // how round he is from drinking; it wobbles off again when he is done
  const GROW = 0.17, HIT = 0.38, SPLASH = [[-0.34, -0.2, 0.6, 11], [0.3, -0.26, 0.52, 13], [-0.2, 0.27, 0.5, 9], [0.36, 0.2, 0.62, 12], [-0.46, 0.12, 0.7, 14], [0.08, -0.42, 0.66, 8]];
  function water(f, to) {
    const r0 = clamp(Math.min(W, H) * 0.1, 40, 78), far = Math.hypot(Math.max(to.x, W - to.x), Math.max(to.y, H - to.y)) + 90, y0 = rest.y + cloud * 0.3; D.fill(0);
    if (f < GROW) { const g = ease(f / GROW); D.set([rest.x, y0 + r0 * g * 0.9, r0 * (0.2 + 0.8 * g), 0.5 * g]); return 1; }
    if (f < HIT) { const u = (f - GROW) / (HIT - GROW); D.set([mix(rest.x, to.x, u), mix(y0 + r0 * 0.9, to.y, u * u * 0.8 + u * 0.2), r0, 0.5 + 0.5 * u]); return 1; }
    const s = (f - HIT) / (1 - HIT); D.set([to.x, to.y, r0 + (far - r0) * s ** 1.3, clamp(1 - s * 14)]);
    SPLASH.forEach(([dx, dy, land, r], i) => { const u = (f - HIT) / (land - HIT), x = to.x + dx * W, y = to.y + dy * H;
      D.set(u < 1 ? [mix(to.x, x, u), mix(to.y, y, u) - Math.sin(Math.PI * u) * H * 0.16, r * (1 + Math.sin(Math.PI * u)), 0] : [x, y, r + far * 0.5 * ((f - land) / (1 - land)) ** 0.8, 0], (i + 1) * 4); });
    return 1 - ease(clamp(s / 0.5));
  }
  /* the way back, g 0..1: the water draws together under him, hangs there by a neck, and goes up in one last gulp. Drops it left behind hurry after it */
  const LEFT = [[0.06, 0.9], [0.2, 0.16], [0.34, 0.94], [0.62, 0.96], [0.96, 0.92], [0.04, 0.46]], mouth = () => ({ x: rest.x, y: rest.y + cloud * 0.2 });
  function sip(g) {
    const M = mouth(), far = Math.hypot(Math.max(M.x, W - M.x), Math.max(M.y, H - M.y)) + 90, r1 = clamp(Math.min(W, H) * 0.14, 52, 116), hang = r1 * 2.3; D.fill(0);
    if (g < 0.66) { const u = g / 0.66; D.set([M.x, M.y + hang * u * u, Math.sqrt(mix(far * far, r1 * r1, u ** 0.85)), 2.1 * u ** 1.6]); } // the same amount of water every moment, so its edge starts slowly and then runs
    else { const u = (g - 0.66) / 0.34, e = u * u; D.set([M.x, M.y + hang * (1 - e), r1 * (1 - e) ** 0.7, 2.1 + e]); }
    LEFT.forEach(([lx, ly], i) => {
      const x0 = lx * W, y0 = ly * H, d = Math.hypot(x0 - M.x, y0 - M.y), g0 = 0.66 * clamp((far * far - d * d) / (far * far - r1 * r1)) ** (1 / 0.85), v = clamp((g - g0) / Math.min(0.42, 0.96 - g0)); if (v <= 0 || v >= 1) return;
      const t = v * v; D.set([mix(x0, M.x, t), mix(y0, M.y, t) + Math.sin(Math.PI * t) * H * 0.07, (11 + i * 1.7) * Math.min(1, v * 7) * (1 - 0.55 * t), 0.7 * t], (i + 1) * 4);
    });
    return ease(clamp((g - 0.08) / 0.5));
  }
  const wet = (x, y, pad = -6) => { for (let i = 0; i < 28; i += 4) { // the same shape the shader draws, without its ripples
    const r = D[i + 2]; if (r <= 30) continue; const dy = y - D[i + 1], up = ease(clamp(-dy / r / 1.8)) * D[i + 3]; if (Math.hypot((x - D[i]) * (1 + up * 1.3), dy / (1 + up * 1.05)) < r + pad) return true; } return false; };
  // where the drops land: beside the words, or under them on a phone, so you see them hit
  const spot = (i) => { const [x, y] = (wide ? [[0.57, 0.6], [0.6, 0.42], [0.62, 0.74], [0.55, 0.52]] : [[0.36, 0.8], [0.5, 0.86], [0.3, 0.76], [0.44, 0.82]])[i % 4]; return { x: x * W, y: y * H }; };

  function draw(a, b, f, to, q, now, back) { // a is being covered by b or, on the way back, comes out from under it. q: how far the page has shrunk into a screen
    const moving = f > 0 && f < 1, top = f >= 1 ? b : a, K = !moving ? 0 : back ? sip(1 - f) : water(f, to), flood = back || f > HIT;
    for (const w of [...stack, over?.w]) if (w) seen(w, moving ? w === a || w === b : w === top);
    // on the way back the old letters leave a little before the water does, the new ones wait until it is gone
    if (moving) { lift(a, (t) => !flood || !wet(t.x, t.y, back ? 60 : -6)); lift(b, (t) => flood && wet(t.x, t.y, back ? Math.max(-90, -D[2] * 0.3) : -6), back && mouth()); } else lift(top, () => true);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.tex ?? null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, (moving ? a : top).tex ?? null);
    const dots = res * (moving ? thrift : 1), cw = Math.round(W * dots), ch = Math.round(H * dots); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    gl.viewport(0, 0, cw, ch); gl.uniform2f(U.S, W, H); gl.uniform1f(U.R, dots); gl.uniform1f(U.T, now / 1000); gl.uniform1f(U.K, K); gl.uniform1f(U.M, !moving ? 0 : back ? -1 : 1); gl.uniform4fv(U.D, D); gl.uniform4fv(U.P, P); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the bar changes when the water reaches its middle
    const on = moving ? (flood && wet(W / 2, 44) ? b : a) : top; wear(q > 0.35 ? null : on.id); if (on.id) mark(on.id); run.style.background = q ? '' : LOOK[on.id]?.win ?? ''; // what shows under the screen when a phone's address bar slides away
    // the page turns out to be a desktop on a screen
    const e = ease(q), s = 1 - (1 - small) * e;
    desk.style.transform = q ? `translateY(${fromTop * e}px) scale(${s})` : ''; desk.style.setProperty('--q', e.toFixed(3));
    tryOn.style.transform = `translateY(${((1 - e) * 60).toFixed(1)}%)`; tryOn.style.opacity = clamp(q * 2 - 0.6, 0.001); /* never quite 0: the pills get drawn while nobody waits for them */ tryOn.style.pointerEvents = q > 0.7 ? 'auto' : 'none';
    const gone = q > 0.25; acts.style.opacity = clamp(1 - q * 4); if (acts.inert !== gone) acts.inert = gone;
    // the cloud: he draws himself together, lets go, and springs back
    const g = moving && back ? 1 - f : 0, gulp = g && g < 0.97 ? Math.sin(g * 44) * 0.03 * ease(clamp(g * 5)) : 0; belly.to = g ? 0.2 * ease(clamp(g / 0.75)) : 0; rider.classList.toggle('is-sipping', g > 0.02 && g < 0.97);
    const p = moving && !back ? f : 0, sq = gulp + p < GROW ? ease(p / GROW) * 0.13 : Math.exp(-(p - GROW) * 9) * Math.cos((p - GROW) * 34) * 0.13 * (p > 0 ? 1 : 0), hop = p > GROW ? Math.exp(-(p - GROW) * 7) * Math.sin(Math.min(Math.PI, (p - GROW) * 12)) * cloud * 0.16 : 0;
    const c = (1 - (wide ? 0.25 : 0.4) * e) * (1 + belly.at); rider.style.transform = `translate3d(${(W / 2 + (rest.x - W / 2) * s - cloud / 2).toFixed(1)}px, ${(fromTop * e + rest.y * s - cloud / 2 - hop).toFixed(1)}px, 0) scale(${((1 + sq) * c).toFixed(3)}, ${((1 - sq) * c).toFixed(3)})`;
  }

  /* where we are: 0 is the plain desktop, 1 the first template, and scrolling asks for the ones after it. A drop always finishes its fall */
  const N = stack.length - 2; let started = false, pos = 0, v = 0, raf = 0, before = 0, back = false;
  const goal = () => clamp((scrollY - start) / seg, 0, N + 1);
  const due = () => { const n = started ? 1 + Math.floor(Math.min(N, goal() + 0.72)) : 0, dry = stack.findIndex((w, i) => i <= n && !w.tex); return dry > 0 ? Math.max(dry - 1, Math.floor(pos)) : n; }; // never onto a template whose picture is still on its way
  function frame(now) {
    raf = 0; if (calm) return; const gap = now - before, dt = Math.min(50, gap || 16); before = now; let busy = false;
    if (over || pos % 1) { late = late * 0.9 + (gap > 24 && gap < 400 ? 0.1 : 0); if (late > 0.6 && thrift > 0.45) { thrift *= 0.75; late = 0; } }
    const to = goal(), want = due(); v += (to - v) * (1 - Math.exp(-dt / 75)); if (Math.abs(to - v) < 0.0008) v = to; else busy = true;
    const q = clamp((v - N) / 0.85);
    for (let i = 2; i < 24; i += 4) if (P[i] > 0) { P[i] = Math.max(0, P[i] - dt / 1100); busy = true; }
    const s = Math.min(0.032, dt / 1000); belly.v += (ROUND.k * (belly.to - belly.at) - ROUND.c * belly.v) * s; belly.at += belly.v * s; if (Math.abs(belly.at - belly.to) + Math.abs(belly.v) > 0.004) busy = true;
    if (over) {
      const i = over.i; over.t = Math.min(1, over.t + dt / (want === over.want ? 1500 : 500)); draw(stack[i], over.w, over.t, over.to, q, now); busy = true;
      if (over.t >= 1) { const w = over.w; stack[i].drop(); stack[i] = w; over = null; }
    } else if (started && pos === want && next?.ready) { // one that was asked for while something else was falling goes as soon as that is done
      const { w, to: at } = next; next = null; busy = true; if (w.id === stack[pos].id) w.drop(); else { locate([w]); over = { w, t: 0, i: pos, want, to: at ?? spot(Math.floor(Math.random() * 4)) }; }
    } else {
      if (pos !== want) { const left = Math.abs(want - pos), step = dt / 1700 * Math.max(1, left * 1.6), was = pos; pos = pos < want ? Math.min(want, pos + step) : Math.max(want, pos - step); busy = true;
        if (was % 1 === 0 || Math.floor(was) !== Math.floor(pos)) back = pos < was; } // turned round halfway, the same water runs the other way
      if (pos !== 1 || to > 0.25) tell(false); else if (!hint.dataset.said) { hint.dataset.said = 1; setTimeout(() => tell(pos === 1 && !over), 1100); }
      const k = Math.min(N, Math.floor(pos)); draw(stack[k], stack[k + 1], pos - k, spot(k), q, now, back);
    }
    if (busy) kick();
  }
  function kick() { if (!raf && !calm && prog) raf = requestAnimationFrame(frame); }

  // he says once that you can do this too
  const hint = document.createElement('span'); hint.className = 'rain-hint'; hint.textContent = T('Pick a spot. I’ll make it rain.');
  const tell = (on) => hint.classList.toggle('is-on', on);

  async function pick(id, to) { // the last one asked for wins
    if (next?.w.id === id) { next.to = to; return; }
    next?.w.drop(); const w = world(id), mine = next = { w, to, ready: false }; seen(w, false); await w.load();
    if (next !== mine) return;
    if (calm) { const old = stack[0]; stack[0] = w; next = null; seen(w, true); lift(w, () => true); old.drop(); mark(id); return; }
    mine.ready = true; kick();
  }

  function still() { // nothing moves: the finished desktop, the words and the pills under it. Also where the show ends up if the graphics give out
    const old = all(), tallWas = run.offsetHeight, y = scrollY, past = y > start + tallWas, w = (calm = true, world(shown)); old.forEach((o) => o.drop()); gl = prog = over = next = null; stack.splice(0, stack.length, w); lift(w, () => true); w.load();
    canvas.remove(); hint.remove(); wear(null); run.classList.remove('is-run'); acts.inert = false; for (const el of [desk, rider, tryOn, acts, run]) el.removeAttribute('style'); dispatchEvent(new Event('resize'));
    if (past) scrollTo({ top: y - tallWas + run.offsetHeight, behavior: 'instant' }); // someone reading further down stays where they are
  }

  mark(TOUR[0]);
  if (calm) { still(); return; }
  run.classList.add('is-run'); worlds.prepend(canvas); rider.append(hint); if (!wake()) { still(); return; } measure(); paint(stock); dispatchEvent(new Event('resize')); // the opening is tall now: the cloud's script looks again where he belongs
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); prog = null; setTimeout(() => { if (!prog && !calm) still(); }, 2000); });
  canvas.addEventListener('webglcontextrestored', () => { if (calm) return; if (!wake()) { still(); return; } for (const w of all()) { w.tex = null; paint(w); } });
  addEventListener('resize', () => { if (calm) return; if (innerHeight < 480 && screen.orientation?.type.startsWith('landscape')) { still(); return; } measure(); kick(); }); document.fonts?.ready.then(() => { if (!calm) { measure(true); kick(); } });
  addEventListener('scroll', () => { if (scrollY < start + tall || v < N + 1) kick(); }, { passive: true }); // further down the page there is nothing to draw
  // the desktop is water: moving over it leaves rings, and a click makes a drop fall right there
  let last = { x: 0, y: 0 }, slot = 0; const point = (e) => { const b = desk.getBoundingClientRect(), s = b.width / W; return { x: (e.clientX - b.left) / s, y: (e.clientY - b.top) / s }; };
  const ring = (p, power) => { P.set([p.x, p.y, 1, power], slot * 4); slot = (slot + 1) % 6; kick(); };
  let poked = null; const poke = (p) => { // the crane, the mug and the flowers hop when you touch them
    const w = over || pos % 1 ? null : stack[pos], b = w?.bits.find((t) => t.loose && t.on && Math.hypot(t.x - p.x, t.y - p.y) < t.el.offsetWidth / 2); if (b === poked) return; poked = b;
    b?.el.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-7deg) scale(1.06)', offset: 0.3 }, { transform: 'translateY(0) rotate(4deg) scale(1.05, 0.93)', offset: 0.6 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); };
  desk.addEventListener('pointermove', (e) => { if (calm) return; const p = point(e); if (Math.hypot(p.x - last.x, p.y - last.y) > 90) { last = p; ring(p, 0.55); } poke(p); }, { passive: true });
  desk.addEventListener('click', (e) => {
    if (calm || e.target.closest('a, button, .os-line')) return;
    const p = point(e), here = new Set([...stack, over?.w].map((w) => w?.id)), ids = Object.keys(THEMES), at = ids.indexOf(over?.w.id ?? shown), order = [...ids.slice(at + 1), ...ids.slice(0, at)]; ring(p, 1.4); tell(false); hint.dataset.said = 1; pick(order.find((id) => !here.has(id)) ?? order[0], p);
  });
  // someone tabbing to the pills gets taken to where they show
  picker.addEventListener('focusin', () => { if (!calm && goal() < N + 0.9) scrollTo({ top: start + seg * (N + 1), behavior: 'instant' }); });
  const others = () => Promise.all(stack.slice(2).map((w) => w.load()));
  if (goal() > 0) { v = goal(); Promise.all([opener.load(), others()]).then(() => { started = true; pos = due(); kick(); }); kick(); return; } // a reload further down: no show, just the right desktop
  kick();
  // the plain desktop stands for a moment, so you see what changes
  const settled = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))).then(() => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 700 }) : setTimeout(r, 300)))); // the page's own start-up work done first, so the first drop doesn't stutter
  Promise.all([opener.load(), new Promise((r) => setTimeout(r, 650)), settled]).then(() => { started = true; for (const b of stock.bits) b.el.classList.remove('now'); kick(); });
  if (document.readyState === 'complete') others(); else addEventListener('load', others, { once: true });
})();

/* ---------- inside the app: tabs switch the real app screen (all images load together, so a switch never waits) ---------- */
(() => {
  const tabs = $$('.in-tab'), shots = $$('.in-shots img'), panel = $('#in-panel');
  if (!tabs.length || tabs.length !== shots.length) return;
  // decode every screen as soon as it arrives, so the first switch to a page doesn't stall on a 2560 px image
  shots.forEach((s) => (s.complete ? s.decode() : s.addEventListener('load', () => s.decode(), { once: true }))?.catch?.(() => {}));
  const pick = (i, focus) => {
    tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    shots.forEach((s, k) => { s.classList.toggle('on', k === i); if (k === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('pointerdown', (e) => { if (e.button === 0) pick(i); }); // answer on press, not release
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', (e) => {
      const n = tabs.length, to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); pick((to + n) % n, true);
    });
  });
})();

/* ---------- what the two built desktops share (the demo below, and #build) ---------- */
const u = (n) => `calc(var(--u) * ${n})`; // a theme's file counts in pixels of a 1280 wide screen
const at = ({ frame: { anchor, x, y, width, height } }) => `${anchor.startsWith('bottom') ? `bottom:${u(-y)}` : `top:${u(y)}`};${anchor.endsWith('right') ? `right:${u(-x)}` : anchor.endsWith('left') ? `left:${u(x)}` : 'left:50%;translate:-50% 0'};${width > 0 ? `width:${u(width)};` : ''}${height > 0 ? `height:${u(height)};` : ''}`;
const month = () => { const n = new Date(), first = (new Date(n.getFullYear(), n.getMonth(), 1).getDay() + 6) % 7, days = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(), names = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(LOCALE, { weekday: 'narrow' }));
  return `<b>${n.toLocaleDateString(LOCALE, { month: 'long' })}</b><span class="d-days">${names.map((d) => `<i>${d}</i>`).join('')}${'<span></span>'.repeat(first)}${[...Array(days)].map((_, i) => `<span${i + 1 === n.getDate() ? ' class="now"' : ''}>${i + 1}</span>`).join('')}</span>`; };
const nowTime = () => new Date().toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
const PLAIN = () => `<div class="d-old"><span class="d-bar"><i></i><i></i><i></i><i></i><b>${nowTime()}</b></span></div>`;
const DOCKED = ['files', 'browser', 'music', 'photos', 'notes'].map((a) => `<i style="background-image:url(/assets/apps/${a}.svg)"></i>`).join('');
/* the LCD clock, bar by bar, as desktop/src/clock-faces.tsx draws it */
const LIT = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'], BAR = { a: [5, 2, 15, 2], b: [18, 5, 18, 15], c: [18, 21, 18, 31], d: [5, 34, 15, 34], e: [2, 21, 2, 31], f: [2, 5, 2, 15], g: [5, 18, 15, 18] };
const lcd = () => { const n = new Date(), d = [...`${n.getHours()}`.padStart(2, '0'), ...`${n.getMinutes()}`.padStart(2, '0')];
  return `<svg viewBox="0 0 116 52"><rect x="1.5" y="1.5" width="113" height="49" rx="9" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="3"/>${d.map((v, i) => `<g transform="translate(${[8, 32, 64, 88][i]} 8)">${Object.entries(BAR).map(([k, [a, b, c, e]]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="currentColor" stroke-opacity="${LIT[v].includes(k) ? 1 : 0.13}" stroke-width="3.6"/>`).join('')}</g>`).join('')}<circle cx="58" cy="20" r="2.2" fill="currentColor"/><circle cx="58" cy="32" r="2.2" fill="currentColor"/></svg>`; };
const clock24 = (timeZone) => new Date().toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }); // both built desktops show 24 hours
const topBar = (bar) => `<span class="d-part b-bar" style="height:${u(bar.frame.height)}"><svg viewBox="180 270 670 510"><path fill="currentColor" d="M330 780a150 150 0 0 1-22-298 210 210 0 0 1 400-24 162 162 0 0 1 4 322z"/></svg><i></i><i></i><i></i><b>${clock24()}</b></span>`;
const stickers = (D, pics) => pics.map((p) => `<span class="d-part d-pic is-${p.props.shape}" style="${at(p)}rotate:${p.props.tilt ?? 0}deg"><img loading="lazy" src="/assets/bit-${D.id}-${p.props.asset}.webp" alt=""></span>`).join('');
const hop = (els, gap = 60) => { if (!RM()) els.forEach((el, i) => el.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.06, 0.98)', offset: 0.3 }, { transform: 'translateY(2%) scale(0.98, 1.02)', offset: 0.6 }, { transform: 'none' }], { duration: 560, delay: i * gap, easing: 'ease-out' })); };
const wave = (icons, magnify) => { if (!RM()) icons.forEach((el, i) => el.animate([{ transform: 'none' }, { transform: `translateY(-16%) scale(${magnify / 100})`, offset: 0.4 }, { transform: 'none' }], { duration: 620, delay: i * 85, easing: 'ease-in-out' })); };

/* ---------- the demo: Attic Rain moves in, part by part ----------
   Everything it shows comes from the theme's own file (window.QLOUDUI_DEMO, written by scripts/sync-templates.mjs): where each part
   sits, its size, its colours, its words. The picture moves with the app's own shader for it (desktop/src/live-scenes.ts, "attic").
   It plays once when it comes into view; the button takes it off and puts it on again, and each line of the list shows its part. */
(() => {
  const D = window.QLOUDUI_DEMO, box = $('.demo-screen'), list = $('.demo-parts'), go = $('.demo-go'); if (!D || !box) return;
  const of = (type, kind) => D.parts.filter((p) => p.type === type && (!kind || p.props.kind === kind));
  const [clock] = of('clock'), [cal] = of('widget', 'calendar'), [note] = of('widget', 'note'), pics = of('widget', 'picture'), [dock] = of('dock'), [find] = of('launcher'), [island] = of('island');

  const alt = $('img', box).alt, tell = (on) => box.setAttribute('aria-label', on ? `${D.name}. ${alt}` : T('A plain desktop, before the theme')); box.setAttribute('role', 'img'); tell(false);
  for (const [k, v] of Object.entries(D.colours)) box.style.setProperty(`--${k}`, v);
  box.innerHTML = `${PLAIN()}
    <div class="d-new"><span class="d-wall"></span><canvas></canvas></div>
    <span class="d-part d-island" style="${at(island)}"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6"/></svg><svg viewBox="0 0 24 24"><rect x="3" y="7.5" width="15" height="9" rx="2.5"/><path d="M21 10.5v3M6 10.5v3M9 10.5v3M12 10.5v3"/></svg></span>
    <span class="d-part d-clock" style="${at(clock)}"><span class="d-lcd">${lcd()}</span><small>${TODAY}</small></span>
    <span class="d-part d-card d-cal" style="${at(cal)}">${month()}</span>
    <span class="d-part d-card d-note" style="${at(note)}"><b>${T('Notes')}</b><span>${esc(note.props.text)}</span></span>
    ${stickers(D, pics)}
    <span class="d-part d-dock" style="${at(dock)}--icon:${u(dock.props.iconSize)}">${DOCKED}</span>
    <span class="d-part d-find" style="${at(find)}"><span class="d-type"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><b></b></span><span class="d-hit"><i style="background-image:url(/assets/apps/music.svg)"></i>${T('Music')}</span></span>
    <i class="d-drop"></i>`;
  const q = (s) => $(s, box), old = q('.d-old'), fresh = q('.d-new'), icons = $$('.d-dock i', box), widgets = [q('.d-cal'), q('.d-note'), ...$$('.d-pic', box)], typed = q('.d-type b'), hit = q('.d-hit');

  /* the picture, moving. No WebGL: the still one stays */
  const film = (() => {
    const cv = q('canvas'); let gl, loc, t0 = 0, raf = 0, last = 0, seen = false, on = false, ok = null;
    const make = () => { ok = false; gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, D.scene.vert)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, D.scene.frag)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return; gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      loc = Object.fromEntries(['R', 'T', 'IR'].map((n) => [n, gl.getUniformLocation(p, n)]));
      const img = new Image(); img.onload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform2f(loc.IR, img.naturalWidth, img.naturalHeight); ok = true; size(); go(); }; img.src = `/assets/big-${D.id}.webp`; };
    const size = () => { if (!ok) return; const w = Math.min(1600, Math.round(cv.clientWidth * Math.min(1.5, devicePixelRatio || 1))); if (cv.width === w) return; cv.width = w; cv.height = Math.round(w * 9 / 16); gl.viewport(0, 0, cv.width, cv.height); };
    const draw = (now) => { raf = 0; if (!on || !seen || !ok || document.hidden) return; if (now - last > 30) { last = now; gl.uniform2f(loc.R, cv.width, cv.height); gl.uniform1f(loc.T, (now - t0) / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.style.opacity = 1; } go(); };
    const go = () => { if (!raf && on && seen && ok) raf = requestAnimationFrame(draw); };
    if (!RM()) { new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && ok === null) make(); go(); }, { rootMargin: '300px' }).observe(box); addEventListener('resize', size); document.addEventListener('visibilitychange', go);
      cv.addEventListener('webglcontextlost', () => { ok = false; cv.style.opacity = 0; }); }
    return { on: () => { t0 = performance.now(); on = true; go(); }, off: () => { on = false; } };
  })();

  /* what each line of the list does */
  let turn = 0, worn = false; const wait = (ms, my) => new Promise((ok) => { setTimeout(() => { if (my === turn) ok(); }, RM() ? 0 : ms); }); // a newer turn leaves the older one waiting for good
  const ripple = () => wave(icons, dock.props.magnify);
  const flick = () => { if (!RM()) q('.d-lcd').animate([{ opacity: 0.15 }, { opacity: 1, offset: 0.12 }, { opacity: 0.2, offset: 0.2 }, { opacity: 0.9, offset: 0.34 }, { opacity: 0.35, offset: 0.42 }, { opacity: 1 }], { duration: 620 }); };
  let asking = 0;
  async function ask() { const me = ++asking, my = turn, still = () => me === asking && my === turn, word = T('Music').slice(0, 3).toLowerCase(), w = q('.d-find'); typed.textContent = ''; hit.classList.remove('in'); w.classList.add('in');
    await wait(420, my); for (const c of word) { if (!still()) return; typed.textContent += c; await wait(150, my); } if (!still()) return; hit.classList.add('in'); await wait(1500, my); if (still()) w.classList.remove('in'); }
  const show = (...els) => els.forEach((el) => el.classList.add('in'));
  const [accent, back, surface, text] = [D.colours.accent, D.colours.background, D.colours.surface, D.colours.text];
  const LINES = [
    { name: T('Wallpaper'), says: T('Rain, string lights and a cat that breathes'), ms: 2500, enter: () => {}, act: () => film.on() },
    { name: T('Colours'), says: `<span class="d-sw">${[accent, text, surface, back].map((c) => `<i style="background:${c}"></i>`).join('')}</span><code>${accent}</code>`, ms: 700, enter: () => show(q('.d-island')), act: () => hop([q('.d-island'), q('.d-clock'), q('.d-cal'), q('.d-note'), q('.d-dock')]) },
    { name: T('Clock'), says: T('An amber LCD, 24 hours'), ms: 850, enter: () => { show(q('.d-clock')); flick(); }, act: flick },
    { name: T('Widgets'), says: T('A calendar, a note and {n} pictures', { n: pics.length }), ms: 1500, enter: (my) => widgets.forEach(async (w, i) => { await wait(i * 130, my); show(w); }), act: () => hop(widgets) },
    { name: T('Dock'), says: T('{n} px icons that grow to {m}%', { n: dock.props.iconSize, m: dock.props.magnify }), ms: 1500, enter: (my) => { show(q('.d-dock')); wait(380, my).then(ripple); }, act: ripple },
    { name: T('Search'), says: T('{keys} finds your apps', { keys: find.props.hotkey.split('+').map((k) => k[0].toUpperCase() + k.slice(1)).join(' + ') }), ms: 2600, enter: ask, act: ask },
  ];
  list.innerHTML = LINES.map((l, i) => `<li><button type="button" data-i="${i}"><b>${l.name}</b><span>${l.says}</span></button></li>`).join('');
  const rows = $$('li', list), light = (i) => rows.forEach((r, k) => r.classList.toggle('is-now', k === i));
  $('.demo-sum').textContent = T('The whole theme is {n} parts and {k} KB. It also has a start menu, quick switches and notifications.', { n: D.count, k: D.kb });

  async function putOn() {
    const my = ++turn; worn = true; tell(true); go.textContent = T('Take it off'); box.classList.add('is-on');
    if (!RM()) { const h = box.clientHeight; await q('.d-drop').animate([{ transform: `translateY(${-h * 0.75}px) scale(0.7, 1.35)`, opacity: 1 }, { transform: 'translateY(0) scale(0.8, 1.5)', opacity: 1, offset: 0.92 }, { transform: 'translateY(0) scale(2.6, 0.3)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(0.55, 0, 0.9, 0.6)' }).finished; if (my !== turn) return; }
    fresh.classList.add('in'); film.on();
    for (const [i, l] of LINES.entries()) { light(i); rows[i].classList.add('is-in'); l.enter(my); await wait(l.ms, my); }
    light(-1);
  }
  async function takeOff() { // the last to come is the first to go; then the picture runs back to where the drop fell
    const my = ++turn; worn = false; tell(false); go.textContent = T('Put it on'); light(-1); q('.d-find').classList.remove('in');
    const parts = [q('.d-dock'), ...widgets.toReversed(), q('.d-clock'), q('.d-island')].filter((p) => p.classList.contains('in'));
    for (const p of parts) { p.classList.remove('in'); await wait(55, my); }
    rows.toReversed().forEach((r) => r.classList.remove('is-in')); fresh.classList.remove('in'); box.classList.remove('is-on'); await wait(800, my); film.off();
  }
  go.hidden = false; go.addEventListener('click', () => (worn ? takeOff() : putOn()));
  list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (!worn) { putOn(); return; } if (rows[i].classList.contains('is-in')) { LINES[i].act(turn); if (![...rows].some((r) => r.classList.contains('is-now')) && !RM()) { light(i); setTimeout(() => rows[i].classList.contains('is-now') && rows.every((r) => r.classList.contains('is-in')) && light(-1), 900); } } });
  // the dock grows under the pointer, by the number in the file
  const near = (x) => icons.forEach((el) => { const r = el.getBoundingClientRect(), d = x === null ? 1 : Math.min(1, Math.abs(x - r.left - r.width / 2) / (r.width * 2.2)); el.style.transform = d < 1 ? `scale(${(1 + (dock.props.magnify / 100 - 1) * (1 - d * d)).toFixed(3)})` : ''; });
  q('.d-dock').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !RM()) near(e.clientX); }); q('.d-dock').addEventListener('pointerleave', () => near(null));
  setInterval(() => { q('.d-lcd').innerHTML = lcd(); }, 15000);
  if (RM()) putOn(); else new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); setTimeout(() => { if (!turn) putOn(); }, 450); }, { threshold: 0.55 }).observe(box);
})();

let pixelTown = () => {};
/* ---------- Qloudy Premium, the second wish: a pixel town (#build) ----------
   The wish is typed into the chat, and the desktop next to it is made from Pixel Night's own file (window.QLOUDUI_BUILD). The picture is
   painted the way Qloudy does everything: he rains it. Every drop is one big pixel of the real wallpaper, and once they lie, they get finer. */
(() => {
  const D = BUILT, chat = $('.build-chat'), box = $('.town'); if (!D || !box) return;
  const of = (type, kind) => D.parts.filter((p) => p.type === type && (!kind || p.props.kind === kind)), [clock] = of('clock'), [cal] = of('widget', 'calendar'), [note] = of('widget', 'note'), [world] = of('widget', 'worldclock'), [dock] = of('dock'), [bar] = of('taskbar');
  const face = (zone) => { const [h, m] = clock24(zone).split(':').map(Number); return `<span><svg viewBox="0 0 66 66"><circle cx="33" cy="33" r="30"/><path d="M33 33V17" transform="rotate(${h * 30 + m / 2} 33 33)"/><path d="M33 33V10" transform="rotate(${m * 6} 33 33)"/></svg>${esc(zone.split('/').pop().replace('_', ' '))}</span>`; };
  const alt = $('img', box).alt, tell = (on) => box.setAttribute('aria-label', on ? `${D.name}. ${alt}` : T('A plain desktop, before the theme')); box.setAttribute('role', 'img');
  for (const [k, v] of Object.entries(D.colours)) box.style.setProperty(`--${k}`, v);
  box.innerHTML = `${PLAIN()}<div class="d-new"><span class="d-wall"></span><canvas></canvas></div><canvas class="b-paint"></canvas>
    ${topBar(bar)}
    <span class="d-part b-clock" style="${at(clock)}"><b>${clock24()}</b><small>${TODAY}</small></span>
    <span class="d-part d-card d-cal" style="${at(cal)}">${month()}</span>
    <span class="d-part d-card d-note" style="${at(note)}"><b>${T('Notes')}</b><span>${esc(note.props.text)}</span></span>
    <span class="d-part d-card b-world" style="${at(world)}">${world.props.zones.map(face).join('')}</span>
    ${stickers(D, of('widget', 'picture'))}
    <span class="d-part d-dock" style="${at(dock)}--icon:${u(dock.props.iconSize)}">${DOCKED}</span>
    <i class="cloud b-cloud">${cloudSVG('hero')}</i>`;
  chat.innerHTML = `<div class="chat-head"><span class="cloud cloud-chat">${cloudSVG('tile')}</span><b>Qloudy Premium</b><span class="badge">${T('Demo')}</span></div><ol class="chat-log"></ol><div class="chips for-town"></div><div class="build-say" aria-hidden="true"><span></span><i class="send glass tint"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></i></div>`;
  const q = (s) => $(s, box), fresh = q('.d-new'), cv = q('.b-paint'), cloud = q('.b-cloud'), dk = q('.d-dock'), icons = $$('.d-dock i', box), pics = $$('.d-pic', box), widgets = [q('.b-clock'), q('.d-cal'), q('.d-note'), q('.b-world')];
  const to = $('.chat-log', chat), field = $('.build-say', chat), typed = $('span', field), chips = $('.chips', chat); void bakeCloud(cloud, 512);
  let turn = 0, snow = false, left = false, scene = null, seen = false; const show = (els, gap, alive) => els.forEach((el, i) => setTimeout(() => { if (alive()) el.classList.add('in'); }, RM() ? 0 : i * gap));
  const greet = () => { to.replaceChildren(); bubble(to, 'ai', T('Hi. Describe the desktop you want, and I will build it.')); typed.textContent = ''; field.hidden = false; chips.hidden = true; }, clear = () => cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);

  /* the picture: 32 x 18 drops, a band at a time from the ground up, out of a cloud that walks there and back. Then every drop splits until it's sharp */
  async function paint(alive) {
    const img = new Image(); img.src = `/assets/big-${D.id}.webp`; await img.decode().catch(() => {}); if (!alive()) return;
    if (RM() || !img.naturalWidth) { fresh.classList.add('in'); return; }
    const C = 32, R = 18, BANDS = 3, RUN = 820, FALL = 440, k = Math.min(40, Math.ceil((cv.clientWidth * Math.min(2, devicePixelRatio || 1)) / C)), g = cv.getContext('2d'); cv.width = C * k; cv.height = R * k;
    const blocks = (w) => { const c = document.createElement('canvas'); c.width = w; c.height = (w * R) / C; const x = c.getContext('2d', { willReadFrequently: w === C }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c; };
    const ink = blocks(C).getContext('2d').getImageData(0, 0, C, R).data, drops = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const band = BANDS - 1 - Math.floor((r * BANDS) / R), way = band % 2 ? 1 - c / (C - 1) : c / (C - 1), i = (r * C + c) * 4; drops.push({ c, r, at: (band + way) * RUN + ((R - 1 - r) % (R / BANDS)) * 34 + Math.random() * 70, ink: `rgb(${ink[i]} ${ink[i + 1]} ${ink[i + 2]})` }); }
    const walk = (f, y = 0) => { cloud.style.transform = `translate(${(f - 0.5) * (box.clientWidth - cloud.offsetWidth * 0.7)}px, ${y}px)`; }; walk(0); await new Promise((ok) => setTimeout(ok, 440)); if (!alive()) return; cloud.classList.add('is-walking');
    const all = BANDS * RUN + 300 + FALL, t0 = performance.now();
    await new Promise((ok) => requestAnimationFrame(function draw(now) {
      if (!alive()) return; const t = Math.max(0, now - t0), b = Math.min(BANDS - 0.001, t / RUN), f = b % 1; walk(Math.floor(b) % 2 ? 1 - f : f, Math.sin(t / 70) * 3); g.clearRect(0, 0, cv.width, cv.height);
      for (const d of drops) { const p = (t - d.at) / FALL; if (p <= 0) continue; const y = p < 1 ? 2.5 + (d.r - 2.5) * p * p : d.r; g.fillStyle = d.ink; g.fillRect(d.c * k, y * k, k, k); if (p >= 1 && p < 1.5) { g.fillStyle = `rgb(255 255 255 / ${(1.5 - p) * 0.7})`; g.fillRect(d.c * k, y * k, k, k); } } // it flashes when it lands
      if (t < all) requestAnimationFrame(draw); else ok();
    }));
    cloud.classList.remove('is-walking'); walk(0.5); g.imageSmoothingEnabled = false;
    for (const w of [64, 128, 320]) { g.drawImage(blocks(w), 0, 0, cv.width, cv.height); await new Promise((ok) => setTimeout(ok, 210)); if (!alive()) return; }
    fresh.classList.add('in'); await cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340 }).finished; if (alive()) clear();
  }
  const step = (alive) => async (name) => {
    if (name === 'idea') cloud.classList.add('in');
    if (name === 'picture') { await paint(alive); tell(true); }
    if (name === 'colours') show([q('.b-bar')], 0, alive);
    if (name === 'widgets') { cloud.classList.remove('in'); show(widgets, 150, alive); }
    if (name === 'dress') { show([...pics, dk], 130, alive); setTimeout(() => { if (alive()) wave(icons, dock.props.magnify); }, pics.length * 130 + 420); }
    if (name === 'look') hop([...widgets, ...pics], 45);
  };

  /* asking for a change: what the chips do really happens on the desktop */
  const flake = () => { fresh.classList.toggle('is-snowing', snow); scene?.setMoving(snow && seen); };
  const swing = (alive) => { dk.classList.remove('in'); setTimeout(() => { if (!alive()) return; dk.classList.toggle('is-left', left); void dk.offsetWidth; dk.classList.add('in'); }, RM() ? 0 : 280); };
  const ASK = [
    { name: () => (snow ? T('Stop the snow') : T('Let it snow')), go: () => { snow = !snow; flake(); return snow ? T('Snow is falling over the town.') : T('The snow has stopped.'); } },
    { name: () => (left ? T('Dock at the bottom') : T('Dock on the left')), go: (alive) => { left = !left; swing(alive); return left ? T('The dock is on the left now.') : T('The dock is back at the bottom.'); } },
    { name: () => T('Build it again'), go: null },
    { name: () => T("My grandmother's house"), go: null, house: true },
  ];
  chips.innerHTML = ASK.map(() => '<button type="button" class="glass"></button>').join(''); const buttons = $$('button', chips), name = () => buttons.forEach((b, i) => { b.textContent = ASK[i].name(); });
  let asked = false; chips.addEventListener('click', (e) => { const b = e.target.closest('button'), a = ASK[buttons.indexOf(b)]; if (!a || asked) return; to.setAttribute('aria-live', 'polite'); if (a.house) { turn++; return $('#build').dispatchEvent(new Event('house')); } if (!a.go) return build(); asked = true; const my = turn, alive = () => my === turn;
    bubble(to, 'user', b.textContent); const dots = bubble(to, 'ai typing', TYPING); setTimeout(() => { asked = false; if (!alive()) return; dots.remove(); const says = a.go(alive); name(); bubble(to, 'ai', says); }, RM() ? 0 : 700); });

  async function build(self) {
    const my = ++turn, alive = () => my === turn, focus = chips.contains(document.activeElement); to.setAttribute('aria-live', self ? 'off' : 'polite'); greet(); if (focus) { chat.tabIndex = -1; chat.focus({ preventScroll: true }); }
    if (snow) { snow = false; flake(); } const on = $$('.d-part.in', box).reverse(); on.forEach((p, i) => setTimeout(() => { if (alive()) p.classList.remove('in'); }, RM() ? 0 : i * 40)); await new Promise((ok) => setTimeout(ok, on.length && !RM() ? on.length * 40 + 260 : 0)); if (!alive()) return;
    left = false; dk.classList.remove('is-left'); fresh.classList.remove('in'); cloud.classList.remove('in', 'is-walking'); cloud.style.transform = ''; clear(); tell(false);
    await typeOut((t) => { typed.textContent = t; field.scrollTop = field.scrollHeight; }, WISH, alive); if (!alive()) return; if (!RM()) { $('.send', field).animate([{ transform: 'none' }, { transform: 'scale(0.84)' }, { transform: 'none' }], { duration: 260, delay: 160 }); await new Promise((ok) => setTimeout(ok, 380)); }
    if (!alive()) return; typed.textContent = ''; bubble(to, 'user', esc(WISH)); await dream(to, alive, step(alive)); bubble(to, 'ai', `${T('Pixel Night is ready. Do you want to change anything?')}<small>${T('Demo reply, scripted')}</small>`);
    if (!RM() && !scene) try { const m = await import('/verse/app/live.js'); scene = m.play($('canvas', fresh), 'snow:.9', `/assets/big-${D.id}.webp`, false); } catch { /* no snow */ }
    if (!alive()) return; buttons[0].hidden = !scene; name(); field.hidden = true; chips.hidden = false; to.scrollTop = to.scrollHeight;
  }
  tell(false); greet(); name(); new IntersectionObserver(([e]) => { seen = e.isIntersecting; scene?.setMoving(snow && seen); }).observe(box);
  pixelTown = build;
})();

/* ---------- Qloudy Premium, the first wish: a place someone misses (#build) ----------
   The wish is typed across the whole evening sky, then it goes into the chat and a sheet of paper takes its place. Qloudy walks over it and lets
   paint fall: colour first, then the picture dries out of it. The camera visits everything the wish named, and then it's a desktop: Garden Day,
   part by part from its own file (window.QLOUDUI_HOUSE). ---------- */
(() => {
  const D = window.QLOUDUI_HOUSE, panel = $('#build'), hold = $('.build-hold'), box = $('.house'), chat = $('.build-chat'), to = $('.chat-log', chat), line = $('.wish-line'), ear = $('.wish-cloud'), field = $('.build-say', chat); if (!D || !box) return;
  const of = (type, kind) => D.parts.filter((p) => p.type === type && (!kind || p.props.kind === kind)), [clock] = of('clock'), [cal] = of('widget', 'calendar'), [note] = of('widget', 'note'), [dock] = of('dock'), [bar] = of('taskbar'), pics = of('widget', 'picture');
  const PARTS = T("My grandmother's house in June.|Roses up to the roof,|the crooked path,|her small window at the top.").split('|'), WORDS = PARTS.join(GAP), pace = [...WORDS].map((c) => (/[.,、。，]/.test(c) ? 8 : 1)), beats = pace.reduce((a, b) => a + b, 0);
  const TYPE = 0.9, SENT = TYPE + 4.6, RAIN = SENT + 1.5, PASS = 1.35, FALL = 0.42, SOAK = 1.15, DRIES = 0.7, DRY = RAIN + PASS * 2 + FALL + DRIES + SOAK, LOOK = DRY + 0.2, HOMEWARD = LOOK + 7.4, DRESS = HOMEWARD + 1.9, DONE = DRESS + 2.3, END = DONE + 1; // seconds
  const SEES = [[LOOK + 0.1, LOOK + 2.6], [LOOK + 3, LOOK + 4.9], [LOOK + 5.4, HOMEWARD + 0.2]], WORK = [[SENT, T('Reading your message')], [RAIN, T('Painting the wallpaper')], [HOMEWARD, T('Mixing the colours')], [DRESS, T('Dressing the desktop')]];
  const PATH = [[LOOK, 0.5, 0.5, 1], [LOOK + 1.1, 0.63, 0.46, 2.1], [LOOK + 2.7, 0.57, 0.42, 2.5], [LOOK + 3.6, 0.42, 0.74, 2.2], [LOOK + 5, 0.4, 0.7, 2.4], [LOOK + 6.1, 0.452, 0.28, 3.6], [HOMEWARD, 0.452, 0.27, 4], [DRESS + 0.2, 0.5, 0.5, 1]]; // when, where in the picture (0 to 1), how close
  const picture = '/assets/big-garden-day.webp', alt = $('img', box).alt; for (const [k, v] of Object.entries(D.colours)) box.style.setProperty(`--${k}`, v); box.setAttribute('role', 'img'); box.setAttribute('aria-label', `${D.name}. ${alt}`);
  box.innerHTML = `<div class="h-cam"><canvas class="h-paint" width="800" height="450"></canvas><img class="h-wall" src="/assets/wall-garden-day.webp" alt="" loading="lazy" decoding="async"><canvas class="h-petals"></canvas></div><p class="h-say">${PARTS.slice(1).map((p) => `<span>${esc(p)}</span>`).join('')}</p>
    ${topBar(bar)}<span class="d-part d-clock" style="${at(clock)}"><span class="d-lcd">${lcd()}</span><small>${TODAY}</small></span><span class="d-part d-card d-cal" style="${at(cal)}">${month()}</span>${stickers(D, pics)}
    <span class="d-part d-card d-note" style="${at(note)}"><b>${T('Notes')}</b><span>${esc(note.props.text)}</span></span><span class="d-part d-dock" style="${at(dock)}--icon:${u(dock.props.iconSize)}">${DOCKED}</span><i class="cloud b-cloud">${cloudSVG('hero')}</i>`;
  const q = (s) => $(s, box), cam = q('.h-cam'), cv = q('.h-paint'), g = cv.getContext('2d'), wall = q('.h-wall'), cloud = q('.b-cloud'), says = $$('.h-say span', box), icons = $$('.d-dock i', box), parts = [q('.b-bar'), q('.d-clock'), q('.d-cal'), ...$$('.is-frame', box), ...$$('.is-sticker', box), q('.d-note'), q('.d-dock')]; void bakeCloud(cloud, 512);
  const hi = to.firstElementChild, rows = [['user', PARTS.map((p) => `<span>${esc(p)}</span>`).join(GAP)], ['ai dream', `<span class="d-sw">${Object.values(D.colours).map((c) => `<i style="background:${c}"></i>`).join('')}</span><span class="dream-step"><i></i><i></i><i></i><em></em></span>`], ['ai', T("It's ready. I kept the path crooked.")]].map(([role, html]) => bubble(to, role, html));
  const [wish, work, last] = rows, spans = $$('span', wish), chips = document.createElement('div'); chips.className = 'chips for-house'; chips.innerHTML = `<button type="button" class="glass">${T('Now a pixel town at night')}</button><button type="button" class="glass">${T('Play it again')}</button>`; chat.insertBefore(chips, field);

  /* the paint: every drop soaks into the paper twice, first as wet colour and then as the picture. Where each one falls is fixed, so the story runs backwards too */
  const W = cv.width, H = cv.height, DRAW = 0.024, dice = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, sheet = (w, h, o) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', o); }, S = 4, soft = sheet(W / S, H / S), sharp = sheet(W, H), dry = sheet(W, H), wet = sheet(24, 14, { willReadFrequently: true }); let img = null, ink = null;
  const drops = [...Array(20)].map((_, i) => { const low = i > 9, k = (i % 10 + 0.5) / 10, f = low ? 1 - k : k; return { x: f * W, y: (low ? 0.62 + dice(i) * 0.34 : 0.08 + dice(i) * 0.36) * H, r: W * (0.17 + dice(i + 40) * 0.07), at: (low ? PASS : 0) + k * PASS, blot: i % 3, turn: dice(i + 9) * 7 }; });
  const blots = [0, 1, 2].map((n) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 256; for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2, far = i % 2 ? 0 : 46 + dice(n * 50 + i) * 30, r = i % 2 ? 78 : 26 + dice(n * 90 + i) * 26, px = 128 + Math.cos(a) * far, py = 128 + Math.sin(a) * far, s = x.createRadialGradient(px, py, 0, px, py, r); s.addColorStop(0, '#000'); s.addColorStop(0.72, 'rgba(0, 0, 0, 0.9)'); s.addColorStop(1, 'transparent'); x.fillStyle = s; x.fillRect(px - r, py - r, r * 2, r * 2); } return c; });
  const load = () => { if (img) return; void bakeCloud(ear, 512); img = new Image(); img.src = picture; img.decode().then(() => { dry.imageSmoothingQuality = 'high'; dry.drawImage(img, 0, 0, W, H); wet.drawImage(img, 0, 0, 24, 14); ink = wet.getImageData(0, 0, 24, 14).data; wall.src = picture; drawn = -1; play.go(); }, () => play.from(END)); }; // no big picture: the finished desktop, with the small one
  let drawn = -1;
  function brush(k) { // k: seconds since the first drop
    k = clamp(k, 0, DRY - RAIN); if (!ink || k === drawn || (Math.abs(k - drawn) < DRAW && k > 0 && k < DRY - RAIN)) return; // 40 pictures a second are enough for paint
    drawn = k; g.clearRect(0, 0, W, H); if (!k) return;
    const within = (m, what) => { m.globalCompositeOperation = 'source-in'; m.drawImage(what.canvas, 0, 0, m.canvas.width, m.canvas.height); m.globalCompositeOperation = 'source-over'; };
    for (const late of [0, DRIES]) {
      soft.clearRect(0, 0, W / S, H / S);
      for (const d of drops) { const p = clamp((k - d.at - FALL - late) / SOAK); if (!p) continue; const r = d.r * (0.16 + 1.14 * (1 - (1 - p) ** 3)) / S; soft.save(); soft.globalAlpha = Math.min(1, p * 4); soft.translate(d.x / S, d.y / S); soft.rotate(d.turn); soft.drawImage(blots[d.blot], -r, -r, r * 2, r * 2); soft.restore(); }
      if (late) { sharp.clearRect(0, 0, W, H); sharp.drawImage(soft.canvas, 0, 0, W, H); within(sharp, dry); g.globalAlpha = 1; g.drawImage(sharp.canvas, 0, 0); } else { within(soft, wet); g.globalAlpha = 0.82; g.drawImage(soft.canvas, 0, 0, W, H); }
    }
    g.globalAlpha = 1; for (const d of drops) { const p = (k - d.at) / FALL; if (p <= 0 || p >= 1) continue; const i = (Math.min(13, Math.floor(d.y / H * 14)) * 24 + Math.min(23, Math.floor(d.x / W * 24))) * 4, y = 84 + (d.y - 84) * p * p; g.fillStyle = `rgb(${ink[i]} ${ink[i + 1]} ${ink[i + 2]})`; g.beginPath(); g.ellipse(d.x, y, 9 - p * 2, 11 + p * 13, 0, 0, 7); g.fill(); }
  }
  let petals = null, asked = false; const moving = (on) => { petals?.setMoving(on); if (!on || asked || RM()) return; asked = true; import('/verse/app/live.js').then((m) => { petals = m.play(q('.h-petals'), 'petals:.45 glow:.35', picture, isDone); }, () => {}); };
  let isDone = false, heard = 0, written = -1;

  function show(t) {
    if (panel.dataset.wish !== 'house') return; const early = t < SENT, done = t >= DONE;
    if (early !== panel.classList.contains('is-wish')) { // the big words go where the chat will have them
      if (!early) { const a = line.getBoundingClientRect(), b = chat.getBoundingClientRect(); panel.style.setProperty('--wx', `${b.left + b.width * 0.55 - a.left - a.width / 2}px`); panel.style.setProperty('--wy', `${b.top + 110 - a.top - a.height / 2}px`); }
      panel.classList.toggle('is-wish', early); }
    let n = 0, sum = 0; const upto = clamp((t - TYPE) / (SENT - TYPE - 0.7)) * beats; while (n < pace.length && (sum += pace[n]) <= upto + 0.01) n++; const text = [...WORDS].slice(0, n).join(''); if (written !== n) { written = n; line.firstChild.textContent = text; line.lastChild.textContent = WORDS.slice(text.length); } // the rest is there but unseen, so no word jumps to the next line
    const said = early ? PARTS.filter((_, i) => text.length >= PARTS.slice(0, i + 1).join(GAP).length).length : heard; if (said > heard) hop([ear]); heard = said; // he nods at everything you tell him
    let news = false; [early, t < SENT + 0.7 || done, !done].forEach((off, i) => { if (rows[i].hidden !== off) { rows[i].hidden = off; news = true; } }); const doing = WORK.findLast(([a]) => t >= a)?.[1] ?? '', em = $('em', work); if (em.textContent !== doing) em.textContent = doing;
    const sw = $('.d-sw', work); if (sw.hidden !== t < HOMEWARD) { sw.hidden = t < HOMEWARD; news = true; } if (news) to.scrollTop = to.scrollHeight; if (chips.hidden === done) chips.hidden = !done;
    const now = SEES.findIndex(([a, b]) => t >= a && t < b); spans.forEach((x, i) => x.classList.toggle('is-now', now >= 0 && i === now + 1)); says.forEach((x, i) => x.classList.toggle('is-on', i === now)); box.classList.toggle('is-close', now >= 0);
    brush(t - RAIN); wall.classList.toggle('is-in', t >= DRY - 0.25); const out = t >= RAIN - 0.75 && t < DRY - 0.7; if (cloud.classList.contains('in') !== out) cloud.classList.toggle('in', out);
    const w = clamp((t - RAIN) / PASS, 0, 2), f = w > 1 ? 2 - w : w; cloud.classList.toggle('is-walking', w > 0 && w < 2); cloud.style.transform = `translate(${((f - 0.5) * box.clientWidth * 0.94).toFixed(1)}px, ${(Math.sin(t * 14) * 3).toFixed(1)}px)`;
    const i = Math.max(0, PATH.findLastIndex(([a]) => t >= a)), a = PATH[i], b = PATH[i + 1] ?? a, k = b === a ? 0 : ease((t - a[0]) / (b[0] - a[0])), mix = (j) => a[j] + (b[j] - a[j]) * k, z = t < LOOK ? 1 : a[3] * (b[3] / a[3]) ** k, x = clamp(0.5 - mix(1) * z, 1 - z, 0), y = clamp(0.5 - mix(2) * z, 1 - z, 0); cam.style.transform = z > 1.001 ? `translate(${(x * 100).toFixed(2)}%, ${(y * 100).toFixed(2)}%) scale(${z.toFixed(4)})` : '';
    parts.forEach((p, j) => { const on = t >= DRESS + j * 0.11; if (on === p.classList.contains('in')) return; p.classList.toggle('in', on); if (on && p === parts.at(-1)) setTimeout(() => wave(icons, dock.props.magnify), RM() ? 0 : 360); });
    if (isDone !== done) { isDone = done; moving(done); box.classList.toggle('is-done', done); }
  }
  const play = reel({ hold, eye: panel, end: END, show, live: () => panel.dataset.wish === 'house' && !!ink, place: () => ({ under: innerWidth <= 900, top: innerWidth <= 700 ? 76 : 92, room: innerHeight >= (innerWidth <= 900 ? 560 : 520) }) }); // it waits for its picture
  /** Which of the two wishes is on. */
  const pick = (name) => { panel.dataset.wish = name; if (name !== 'house') { play.stop(); petals?.setMoving(false); panel.classList.remove('is-wish'); return; } to.replaceChildren(hi, ...rows); to.setAttribute('aria-live', 'polite'); field.hidden = true; chat.tabIndex = -1; chat.focus({ preventScroll: true }); play.from(RM() ? END : TYPE); };
  chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b === chips.firstElementChild) { pick('pixel'); chat.tabIndex = -1; chat.focus({ preventScroll: true }); pixelTown(); } else pick('house'); }); panel.addEventListener('house', () => pick('house'));
  addEventListener('click', (e) => { if (e.target.closest?.('a[href="#build"]') && panel.dataset.wish === 'house') { pick('pixel'); pixelTown(); } }); // the cloud's own chat has just told about the town
  to.setAttribute('aria-live', 'off'); field.hidden = true; panel.classList.add('is-wish'); if (RM()) load(); else { show(0); new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '1200px 0px' }).observe(hold); }
})();

/* ---------- joining, shown: Mika is made up and nothing is sent ----------
   A word finds pictures in Qloudy Verse (the ones Verse really finds for it: library/index.json), the first one opens with our name on it,
   and Mika joins. The steps are the real ones (desktop/src/verse/account.ts), and so is what comes after: a free account takes the mark off a
   free picture. The mark breaks into drops and the cloud drinks them. ---------- */
(() => {
  const box = $('.join-stage'); if (!box) return;
  const FINDS = { // the word: its picture, what moves in it, where its subject is (%), and everything Verse finds for the word, the picture first
    fox: ['fox-moon', 'Fox girl under the moon', 'embers:.8 petals:.3:1 glow:.6', 78, ['red-fox-snow', 'stained-fox']],
    lantern: ['paper-lantern-girl', 'The lantern seller', 'glow mist:.55:.2', 76, ['ramen-alley', 'ramadan-lanterns', 'pumpkin-field', 'sakura-bridge']],
    sakura: ['blossom-shrine', 'Shrine under the blossoms', 'petals', 82, ['cherry-canal', 'sakura-bridge']],
  }, SHELF = 'city-balcony fox-moon big-wave ramen-alley cherry-canal night-drive paper-lantern-girl astronaut-sea red-fox-snow sakura-bridge dragon-ridge blossom-shrine corgi-train stained-fox tokyo-alley ramadan-lanterns ringed-world jdm-golden pumpkin-field glow-forest'.split(' ');
  const pic = $('.join-pic', box), card = $('.join-card', box), cloud = $('.cloud', card), [visit, get] = $$('a', card), wait = (ms) => new Promise((ok) => setTimeout(ok, RM() ? 0 : ms));
  const MAIL = 'mika@example.com', CODE = '482913', el = (tag, name, words = '') => { const n = document.createElement(tag); n.className = name; n.textContent = words; return n; }, btn = (name, words) => { const b = el('button', name, words); b.type = 'button'; return b; };
  const title = el('b', ''), say = el('p', ''), words = el('div', 'join-words'), form = el('div', 'join-form'), go = btn('btn btn-lg', ''), find = el('div', 'join-find'), shot = el('div', 'join-shot'), tag = el('span', 'join-tag'), hold = btn('btn btn-ghost see-through join-play', T('Pause'));
  words.setAttribute('role', 'group'); words.setAttribute('aria-label', T('Words to search for')); for (const w of Object.keys(FINDS)) words.append(btn('btn btn-ghost', w));
  form.setAttribute('aria-hidden', 'true'); say.setAttribute('aria-live', 'polite'); find.setAttribute('aria-hidden', 'true'); hold.hidden = true;
  form.innerHTML = `<div class="join-f"><small>${T('Email')}</small><span></span></div><div class="join-f join-code"><small>${T('Code')}</small><span>${'<i></i>'.repeat(6)}</span></div>`;
  find.innerHTML = `<span class="join-q"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><b></b></span><div class="join-grid">${SHELF.map((id) => `<img data-id="${id}" src="/library/small/${id}.webp" alt="" loading="lazy" decoding="async">`).join('')}</div>`;
  shot.innerHTML = '<img alt="" decoding="async"><img class="join-seed" alt="" hidden>'; shot.append(tag, hold); pic.append(find, shot); cloud.after(title, say, words, form); get.after(go, el('small', 'join-note', T('Mika is made up. Nothing is sent.')));
  const [big, seed] = $$('img', shot), typed = $('.join-q b', find), grid = $('.join-grid', find), tiles = $$('img', grid), [mail, code] = $$('.join-f', form), digits = $$('i', code);

  /* the mark, drawn like the one on every preview (desktop/src/library-mark.png), and its drops */
  const cv = el('canvas', 'join-mark'), g = cv.getContext('2d'), ink = document.createElement('canvas'), left = document.createElement('canvas'); box.append(cv); cv.setAttribute('aria-hidden', 'true');
  let W = 0, H = 0, k = 1, gap = 6, marked = false, clean = false, busy = false, seen = false, drops = [];
  const show = () => { g.clearRect(0, 0, cv.width, cv.height); if (marked) g.drawImage(ink, 0, 0); };
  function measure() {
    if (busy && marked) return; W = box.clientWidth; H = box.clientHeight; k = Math.min(2, devicePixelRatio || 1); if (!W) return;
    for (const c of [cv, ink, left]) { c.width = W * k; c.height = H * k; }
    const q = ink.getContext('2d', { willReadFrequently: true }), w = pic.clientWidth, h = pic.clientHeight, size = w < 700 ? w * 0.17 : Math.min(w, h * 16 / 9) * 0.096;
    const wide = size * 4.2, mid = getComputedStyle(card).position === 'absolute' ? Math.max(w / 2, card.offsetLeft + card.offsetWidth + wide / 2) : w / 2; // in the middle, or beside the card where that would cover it
    q.scale(k, k); q.font = `900 ${size}px ${getComputedStyle(title).fontFamily}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.shadowColor = 'rgba(4, 10, 26, 0.6)'; q.shadowBlur = size * 0.16 * k; q.fillStyle = 'rgba(255, 255, 255, 0.7)'; q.fillText('QloudUI', mid, h / 2);
    const x0 = Math.max(0, mid - wide / 2), y0 = h / 2 - size * 0.6, px = q.getImageData(x0 * k, y0 * k, wide * k, size * 1.2 * k); drops = []; gap = Math.max(5, size / 12);
    for (let y = gap / 2; y < size * 1.2; y += gap) for (let x = gap / 2 + (Math.round(y / gap) % 2) * gap / 2; x < wide; x += gap) if (px.data[((y * k | 0) * px.width + (x * k | 0)) * 4 + 3] > 120) drops.push({ x: x0 + x, y: y0 + y, r: gap * (0.42 + Math.random() ** 2 * 0.62), lag: Math.random(), bend: Math.random() - 0.5 });
    show();
  }
  const bead = document.createElement('canvas'); { // one drop of water: clear in the middle, darker at its edge, a light on its shoulder
    const c = bead.getContext('2d'), a = c.createRadialGradient(32, 32, 0, 32, 32, 31), b = c.createRadialGradient(24, 21, 0, 24, 21, 12); bead.width = bead.height = 64;
    for (const [at, of] of [[0, 'rgba(228, 242, 255, 0.62)'], [0.6, 'rgba(178, 214, 250, 0.7)'], [0.88, 'rgba(84, 142, 214, 0.86)'], [1, 'rgba(84, 142, 214, 0)']]) a.addColorStop(at, of); b.addColorStop(0, '#fff'); b.addColorStop(1, 'rgba(255, 255, 255, 0)'); for (const f of [a, b]) { c.fillStyle = f; c.fillRect(0, 0, 64, 64); } }
  /** The letters break into drops, and the cloud drinks them. */
  function drink() {
    if (RM() || !drops.length) { marked = false; show(); return Promise.resolve(); }
    const a = box.getBoundingClientRect(), b = cloud.getBoundingClientRect(), to = { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height * 0.62 }, far = Math.max(...drops.map((d) => Math.hypot(d.x - to.x, d.y - to.y))), TRIP = 760, all = 900 + TRIP, l = left.getContext('2d');
    l.globalCompositeOperation = 'copy'; l.drawImage(ink, 0, 0); l.globalCompositeOperation = 'destination-out';
    drops.forEach((d) => { d.at = (Math.hypot(d.x - to.x, d.y - to.y) / far) * 680 + d.lag * 220; d.gone = false; });
    cloud.animate([{ transform: 'none' }, { transform: 'scale(1.08, 1.05)', offset: 0.35 }, { transform: 'scale(1.17, 1.13)', offset: 0.8 }, { transform: 'scale(1.06, 1.22)', offset: 0.88 }, { transform: 'scale(1.1, 0.92)', offset: 0.95 }, { transform: 'none' }], { duration: all + 260, easing: 'ease-in-out' });
    return new Promise((ok) => { const t0 = performance.now(); requestAnimationFrame(function draw(now) {
      const t = now - t0, fly = []; g.clearRect(0, 0, cv.width, cv.height);
      for (const d of drops) {
        const p = Math.min(1, Math.max(0, (t - d.at) / TRIP)); // 0: still a piece of a letter. 1: drunk
        if (p > 0 && !d.gone) { d.gone = true; l.beginPath(); l.arc(d.x * k, d.y * k, gap * 1.4 * k, 0, 7); l.fill(); }
        if (p > 0 && p < 1) fly.push([d, p]);
      }
      g.globalAlpha = 1 - Math.min(1, Math.max(0, (t - 620) / 420)); g.drawImage(left, 0, 0); g.globalAlpha = 1; // the letters' shadow goes with the last drops
      for (const [d, p] of fly) { // it swells to a bead first, then goes faster and faster, longer the faster it goes
        const e = p * p * (0.35 + 0.65 * p), mx = (d.x + to.x) / 2 + d.bend * 120, my = Math.min(d.y, to.y) - 46 + d.bend * 60, u = 1 - e, x = u * u * d.x + 2 * u * e * mx + e * e * to.x, y = u * u * d.y + 2 * u * e * my + e * e * to.y + Math.sin(Math.min(1, p * 2.2) * Math.PI) * d.r * 1.6 /* it sags before it goes */, vx = u * (mx - d.x) + e * (to.x - mx), vy = u * (my - d.y) + e * (to.y - my), long = 1 + p * p * 1.5, r = d.r * (p < 0.25 ? 0.9 + p * 2.4 : 1.7 - 0.8 * p);
        g.save(); g.scale(k, k); g.translate(x, y); g.rotate(Math.atan2(vy, vx)); g.scale(r * long, r / Math.sqrt(long)); g.drawImage(bead, -1, -1, 2, 2); g.restore();
      }
      if (t < all) return requestAnimationFrame(draw); marked = false; show(); ok();
    }); });
  }

  /* the picture it really is: it moves. Drawn by the app's own code, only while it's on screen */
  let scene = null, rest = false, turn = 0; const run = () => { scene?.setMoving(clean && seen && !rest); hold.hidden = !scene || !clean; };
  hold.addEventListener('click', () => { rest = !rest; hold.textContent = rest ? T('Play') : T('Pause'); run(); });
  async function wake([id, , live]) { if (RM()) return; const my = turn; try { const m = await import('/verse/app/live.js'), c = document.createElement('canvas'); if (my !== turn) return; c.setAttribute('aria-hidden', 'true'); tag.before(c); scene = m.play(c, live, `/assets/join-${id}.webp`, true); if (!scene) c.remove(); } catch { /* it stays a still picture */ } if (scene) say.textContent = T('Our name is gone. This is what members see, and this picture moves too.'); run(); }

  /* the card says where Mika is. Each step hides some buttons, and the keyboard follows to one that is still there */
  const step = (name, head, text, act) => {
    const had = card.contains(document.activeElement); box.dataset.step = name; title.textContent = head; say.textContent = text; go.textContent = act;
    words.hidden = name !== 'find'; form.hidden = name !== 'join'; visit.hidden = get.hidden = name !== 'done'; go.hidden = name === 'find'; go.classList.toggle('btn-ghost', name === 'done');
    if (had && document.activeElement?.closest('[hidden]') || (had && document.activeElement === document.body)) (name === 'find' ? $('button', words) : name === 'join' ? go : visit).focus({ preventScroll: true });
  };
  const start = () => step('find', T('Find one you like'), T('Press a word, and Qloudy Verse shows the pictures that fit.'), '');
  /** Tiles that move to their new place from where they were. */
  const shuffle = (change) => { const was = new Map(tiles.map((t) => [t, t.getBoundingClientRect()])); change(); if (RM()) return;
    for (const t of tiles) { const a = was.get(t), b = t.getBoundingClientRect(); if (!b.width) continue; if (!a.width) t.animate([{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SPRING.easing }); else t.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 680, easing: SPRING.easing }); } };
  const type = async (into, letters, ms) => { for (const c of letters) { into(c); await wait(ms * (0.7 + Math.random() * 0.6)); } };
  let hurry = null; // pressed "Join as Mika" before the demo got there by itself

  async function search(word, self) { // self: it started on its own, so a screen reader isn't interrupted
    if (busy) return; busy = true; const it = FINDS[word], hits = [it[0], ...it[4]]; say.setAttribute('aria-live', self ? 'off' : 'polite');
    $$('button', words).forEach((b) => { b.setAttribute('aria-disabled', 'true'); b.classList.toggle('btn-ghost', b.textContent !== word); }); say.textContent = T('Searching Qloudy Verse for “{word}”.', { word });
    big.src = matchMedia('(max-width: 760px)').matches ? `/assets/join-${it[0]}-s.webp` : `/assets/join-${it[0]}.webp`; big.alt = T('{name}, a free wallpaper from Qloudy Verse', { name: it[1] }); shot.style.setProperty('--at', `${it[3]}%`); get.href = `/verse/${it[0]}/`; tag.textContent = T('Watermarked preview');
    typed.textContent = ''; find.classList.add('is-typing'); await wait(260); await type((c) => { typed.textContent += c; }, word, 120); await wait(220); find.classList.remove('is-typing');
    shuffle(() => { tiles.forEach((t) => { t.hidden = !hits.includes(t.dataset.id); t.style.order = hits.indexOf(t.dataset.id); }); grid.classList.add('is-found'); }); await Promise.all([wait(1500), big.decode().catch(() => {})]);
    const tile = tiles.find((t) => t.dataset.id === it[0]), a = tile.getBoundingClientRect(), b = pic.getBoundingClientRect(); seed.src = tile.src; measure(); marked = true; show(); // it opens out of its tile, with our name on it
    box.classList.add('is-open'); if (!RM()) { seed.hidden = false; seed.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 760 }).finished.then(() => { seed.hidden = true; }, () => {}); cv.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 820 }); await shot.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: 'none' }], { duration: 820, easing: 'cubic-bezier(0.3, 0.9, 0.2, 1)' }).finished; }
    step('join', T('Join free'), T('An email and a 6-digit code, or Google or Discord. It takes about a minute, and you pay nothing.'), T('Join as Mika'));
    await Promise.race([wait(2600), new Promise((ok) => { hurry = ok; })]); hurry = null; go.setAttribute('aria-disabled', 'true');
    say.textContent = T('Mika types an email, then the code.'); mail.classList.add('is-on'); await type((c) => { $('span', mail).textContent += c; }, MAIL, 42); await wait(280); mail.classList.remove('is-on');
    let i = 0; await type((c) => { const d = digits[i++]; d.textContent = c; if (!RM()) d.animate([{ transform: 'scale(0.5)' }, { transform: 'scale(1.14)', offset: 0.6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }, CODE, 105); await wait(320);
    title.textContent = T('Hi, Mika!'); await drink(); clean = true; box.classList.add('is-clean'); tag.textContent = T('Original, 3840 x 2160');
    step('done', T('Hi, Mika!'), T('Our name is gone. This is what members see.'), T('Search again')); go.removeAttribute('aria-disabled'); busy = false; void wake(it);
  }
  async function again() { // the picture goes back to the shelf, and the shelf fills up
    if (busy) return; busy = true; turn++; clean = false; run(); start(); $('span', mail).textContent = ''; digits.forEach((d) => { d.textContent = ''; }); typed.textContent = '';
    if (!RM()) await shot.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.86)' }], { duration: 300, easing: 'ease-in' }).finished;
    box.classList.remove('is-open', 'is-clean'); scene?.stop(); scene = null; $('canvas', shot)?.remove(); shuffle(() => { tiles.forEach((t) => { t.hidden = false; t.style.order = ''; }); grid.classList.remove('is-found'); });
    $$('button', words).forEach((b) => { b.removeAttribute('aria-disabled'); b.classList.add('btn-ghost'); }); busy = false;
  }
  words.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) search(b.textContent); }); go.addEventListener('click', () => { say.setAttribute('aria-live', 'polite'); hurry ? hurry() : again(); }); start();
  document.fonts.load(`900 90px ${getComputedStyle(title).fontFamily}`).then(measure, measure); new ResizeObserver(measure).observe(box);
  let once = 0, played = false; const some = Object.keys(FINDS)[Math.floor(Math.random() * 3)]; // another picture on another visit
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); clearTimeout(once); if (e.intersectionRatio > 0.6 && !played && !busy && !RM()) once = setTimeout(() => { if (box.dataset.step === 'find') { played = true; search(some, true); } }, 3500); }, { threshold: [0, 0.65] }).observe(box); // nobody pressed for a while: it shows itself, once
})();

/* ---------- cursors: eight of the packs from Qloudy Verse to try, drawn by the app's own code (desktop/src/verse/cursors.ts) ----------
   Over the desk the mouse is the pack. Until a mouse comes, and on a touch screen, the pointer walks the desk by itself or follows a finger. */
(() => {
  const box = $('.curs'), packs = window.QLOUDUI_CURSORS; if (!box || !packs) return;
  new IntersectionObserver(async ([e], io) => {
    if (!e.isIntersecting) return; io.disconnect();
    let m; try { m = await import('/verse/app/cursors.js'); } catch { return; } // the picture stays
    const ZONES = [['text', T('Select this sentence.')], ['link', T('Open a link')], ['move', T('Move me')], ['busy', T('Loading')], ['unavailable', T('Locked')], ['resize-horizontal', T('Resize')]];
    const pad = document.createElement('div'); pad.className = 'curs-pad'; const TAG = { link: ['a', 'href="/verse/cursors/"'], 'resize-horizontal': ['input', `type="range" value="50" aria-label="${T('Resize')}"`] }; // the desk works: the link opens, the card moves, the divider slides
    pad.innerHTML = `${ZONES.map(([s, words]) => { const [tag, more] = TAG[s] ?? ['span', '']; return `<${tag} class="z z-${s}" data-shape="${s}" ${more}>${tag === 'input' ? '' : `${words}</${tag}>`}`; }).join('')}<span class="curs-ghost" aria-hidden="true">${['arrow', ...ZONES.map((z) => z[0])].map((s) => `<canvas data-shape="${s}"></canvas>`).join('')}</span>`;
    const picks = document.createElement('div'); picks.className = 'curs-picks'; picks.setAttribute('role', 'group'); picks.setAttribute('aria-label', T('Cursor packs'));
    const CROWN = '<svg class="curs-crown" role="img" aria-label="Premium" viewBox="0 0 24 24"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294zM5 21h14"/></svg>';
    const HAND = ['arrow', 'link', 'busy', 'text', 'move'], tint = (p) => `style="--a:${p.back[0]};--b:${p.back[1]}"`; // the five pointers of a pack's picture, in the order desktop/src/cursors.css spreads them
    picks.innerHTML = packs.map((p, n) => `${n === 4 ? '<i class="curs-break"></i>' : ''}<button type="button" data-id="${p.id}" ${tint(p)}><span class="curs-face"><i class="curs-set" aria-hidden="true"><canvas data-shape="arrow"></canvas></i>${p.paid ? CROWN : ''}</span>${esc(p.name)}</button>`).join('');
    const all = $('.text-link', box); all.className = 'btn curs-all'; $('.curs-head', box).append(all);
    $('.curs-pic', box).replaceWith(pad, picks);
    const tiles = $$('button', picks), nth = (id) => packs.findIndex((p) => p.id === id);
    tiles.forEach((b) => m.liven(b, b.dataset.id)); // the arrow plays all the time, and over a tile the mouse is that pack
    const more = tiles.map((b) => { const el = document.createElement('i'); el.className = 'curs-more'; el.innerHTML = HAND.slice(1).map((s, n) => `<canvas data-shape="${s}" style="--i:${n}"></canvas>`).join(''); $('.curs-set', b).append(el); return el; }); // the other four play while their tile is open

    /* one tile is always open and shows five pointers: the one you point at, or else the one the desk wears. An open tile only grows around the mouse, so the row never slips away under it */
    let worn = null, open = null, still = null, soon = 0;
    const show = (id) => { clearTimeout(soon); if (id === open) return; if (open) tiles[nth(open)].classList.remove('is-open'); still?.(); open = id; tiles[nth(id)].classList.add('is-open'); still = m.liven(more[nth(id)], id); };
    const home = () => { clearTimeout(soon); soon = setTimeout(() => show(worn), 160); };
    picks.addEventListener('pointerover', (e) => { const b = e.pointerType === 'mouse' && e.target.closest('button'); if (b) { clearTimeout(soon); soon = setTimeout(() => show(b.dataset.id), 60); } }); picks.addEventListener('pointerleave', home); // a mouse on its way across the row opens nothing
    picks.addEventListener('focusin', (e) => { if (e.target.matches('button:focus-visible')) show(e.target.dataset.id); }); picks.addEventListener('focusout', (e) => { if (!picks.contains(e.relatedTarget)) home(); });
    new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); const stops = more.map((el, n) => m.liven(el, packs[n].id)); setTimeout(() => stops.forEach((s) => s()), 900); }).observe(picks); // one picture of each, so no tile opens empty

    const ghost = $('.curs-ghost', pad), pics = Object.fromEntries($$('canvas', ghost).map((c) => [c.dataset.shape, c])), zones = $$('.z', pad);
    let left = 0, stop = null, raf = 0, seen = false, mouse = false, finger = false, i = -1, next = 0, last = 0; const p = { x: 40, y: 40, vx: 0, vy: 0 }, to = { x: 40, y: 40 }, S = spring(0.7, 0.9), F = spring(0.16, 1);
    const paint = (k) => { pad.style.setProperty('--a', k.back[0]); pad.style.setProperty('--b', k.back[1]); };
    /* a press: the tile grows into the desk, its pointers fly to where each is used, and the desk's things come up through the new colour */
    let flight = 0; const leaf = (src, x, y, size) => { const f = document.createElement('canvas'); f.className = 'curs-fly'; f.width = src.width; f.height = src.height; f.getContext('2d').drawImage(src, 0, 0); f.style.translate = `${x}px ${y}px`; f.style.scale = size / 76; pad.append(f); return f; };
    const pour = (k) => {
      const r = pad.getBoundingClientRect(), face = $('.curs-face', tiles[nth(k.id)]), a = face.getBoundingClientRect(), f = document.createElement('i'), x = a.left - r.left, y = a.top - r.top, my = ++flight; f.className = 'curs-flood'; f.style.cssText = `--a:${k.back[0]};--b:${k.back[1]}`; pad.append(f);
      f.animate([{ transform: `translate(${x}px, ${y}px) scale(${a.width / r.width}, ${a.height / r.height})` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(0.3, 0.9, 0.25, 1)' }).finished.then(() => { paint(k); f.remove(); }, () => {}); // by now everything has come up
      zones.forEach((z) => { const d = 150 + Math.hypot(z.offsetLeft + z.offsetWidth / 2 - x - a.width / 2, z.offsetTop + z.offsetHeight / 2 - y) * 0.34, long = d + 560, o = d / long; // each thing goes under when the colour gets to it, and comes up on top of it
        z.animate([{ zIndex: 0, opacity: 1, transform: 'none' }, { zIndex: 0, opacity: 1, transform: 'none', offset: o }, { zIndex: 2, opacity: 0, transform: 'translateY(18px) scale(0.93)', offset: o, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' }, { zIndex: 2, opacity: 1, transform: 'none' }], { duration: long }); });
      const old = Object.values(pics).find((q) => q.classList.contains('on')); if (old && !mouse) { const g = leaf(old, p.x - 17, p.y - 12, 76); g.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.2) rotate(50deg)', opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).onfinish = () => g.remove(); }
      ghost.style.opacity = 0; p.x = p.y = 34; p.vx = p.vy = 0;
      HAND.forEach((s, n) => { const from = $(`canvas[data-shape="${s}"]`, face); if (from.width !== from.height) return; // not drawn yet
        const b = from.getBoundingClientRect(), z = zones.find((q) => q.dataset.shape === s), tx = z ? z.offsetLeft + z.offsetWidth * 0.74 - 38 : p.x - 17, ty = z ? z.offsetTop + z.offsetHeight * 0.62 - 38 : p.y - 12;
        const g = leaf(from, 0, 0, 76), t = { duration: 700, delay: n * 45, fill: 'both' };
        g.animate([{ translate: `${b.left - r.left}px 0` }, { translate: `${tx}px 0` }], { ...t, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)' }); // sideways and upwards don't keep the same time, so it flies in a curve
        g.animate([{ transform: `translateY(${b.top - r.top}px)`, scale: b.width / 76 }, { transform: `translateY(${ty}px)`, scale: 1 }], { ...t, easing: 'cubic-bezier(0.2, 0.85, 0.3, 1)' });
        g.animate([{ opacity: 1 }, { opacity: s === 'arrow' ? 1 : 0 }], { duration: 260, delay: s === 'arrow' ? 700 : 1150 + n * 45, fill: 'forwards' }).onfinish = () => { if (s === 'arrow' && my === flight) ghost.style.opacity = ''; g.remove(); }; });
      setTimeout(() => { if (my === flight) ghost.style.opacity = ''; }, 1100); };
    const wear = (id, first) => { if (id === worn) return; worn = id; stop?.(); const k = packs[nth(id)]; if (first || RM()) paint(k); else pour(k); show(id); stop = m.liven(pad, id); left = zones.length + 1; next = first ? 0 : performance.now() + 1250; /* one walk round the desk for each pack, then it rests */ tiles.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); };
    wear(packs[0].id, true);
    const slide = $('input', pad); slide.addEventListener('input', () => slide.style.setProperty('--at', `${slide.value}%`));
    $('.z-unavailable', pad).addEventListener('click', (ev) => { if (!RM()) ev.currentTarget.animate([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340 }); });
    const loose = $('.z-move', pad); let grab = null;
    loose.addEventListener('pointerdown', (ev) => { grab = [ev.clientX, ev.clientY]; loose.setPointerCapture(ev.pointerId); loose.classList.add('is-held'); });
    loose.addEventListener('pointermove', (ev) => { if (!grab) return; const w = pad.clientWidth, h = pad.clientHeight; loose.style.translate = `${Math.max(-loose.offsetLeft, Math.min(w - loose.offsetLeft - loose.offsetWidth, ev.clientX - grab[0]))}px ${Math.max(-loose.offsetTop, Math.min(h - loose.offsetTop - loose.offsetHeight, ev.clientY - grab[1]))}px`; });
    loose.addEventListener('lostpointercapture', () => { grab = null; loose.classList.remove('is-held'); loose.style.translate = ''; }); // let go, and it springs home
    picks.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) { wear(b.dataset.id); go(); } });
    const over = () => { const r = pad.getBoundingClientRect(), z = zones.find((el) => { const b = el.getBoundingClientRect(); return p.x > b.left - r.left && p.x < b.right - r.left && p.y > b.top - r.top && p.y < b.bottom - r.top; }), s = z?.dataset.shape ?? 'arrow'; for (const [k, c] of Object.entries(pics)) c.classList.toggle('on', k === s); zones.forEach((el) => el.classList.toggle('is-over', el === z)); };
    const place = () => { ghost.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; over(); };
    const step = (now) => { raf = 0; if (!seen || mouse) return; const dt = Math.min(0.032, (now - (last || now)) / 1000) || 0.016; last = now;
      if (!finger && now > next) { if (!left) return; left--; i = (i + 1) % zones.length; const z = zones[i]; to.x = z.offsetLeft + z.offsetWidth * 0.55; to.y = z.offsetTop + z.offsetHeight * 0.5; next = now + 2100; }
      const s = finger ? F : S; for (const [k, v] of [['x', 'vx'], ['y', 'vy']]) { p[v] += (s.k * (to[k] - p[k]) - s.c * p[v]) * dt; p[k] += p[v] * dt; } place(); go(); };
    const go = () => { if (!raf && seen && !mouse && !RM()) raf = requestAnimationFrame(step); };
    new IntersectionObserver(([x]) => { seen = x.isIntersecting; last = 0; go(); }).observe(pad);
    pad.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') { mouse = true; pad.classList.add('has-mouse'); zones.forEach((z) => z.classList.remove('is-over')); } });
    pad.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'mouse') return; const r = pad.getBoundingClientRect(); p.x = ev.clientX - r.left; p.y = ev.clientY - r.top; p.vx = p.vy = 0; mouse = false; pad.classList.remove('has-mouse'); last = 0; next = 0; go(); });
    const touch = (ev) => { if (ev.pointerType === 'mouse') return; const r = pad.getBoundingClientRect(); finger = true; to.x = ev.clientX - r.left; to.y = ev.clientY - r.top - 34; if (RM()) { Object.assign(p, to); place(); } else go(); }; // a little above the finger, so you see it
    pad.addEventListener('pointerdown', touch); pad.addEventListener('pointermove', touch); for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, (ev) => { if (ev.pointerType !== 'mouse') { finger = false; next = performance.now() + 1500; } });
    if (RM()) { const z = zones[1]; requestAnimationFrame(() => { p.x = z.offsetLeft + z.offsetWidth / 2; p.y = z.offsetTop + z.offsetHeight / 2; place(); }); }
  }, { rootMargin: '500px' }).observe(box);
})();

/* ---------- the Premium card leans to the pointer, and its two small clouds come out when it is in view ---------- */
(() => {
  const card = $('.prem-card'); if (!card) return; const face = $('.prem-face', card);
  $$('[data-side]', card).forEach((el) => { const [a, b] = el.dataset.side === 'coral' ? ['#ffb59e', '#ff6f9c'] : ['#ffe58f', '#ffb43d']; el.innerHTML = `<svg viewBox="180 270 670 510" aria-hidden="true"><defs><linearGradient id="pc-${el.dataset.side}" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g fill="url(#pc-${el.dataset.side})">${PUFFS}</g></svg>`; });
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { card.classList.add('is-here'); io.disconnect(); } }, { threshold: 0.6 }).observe(card);
  if (RM()) return;
  card.addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; card.classList.add('is-held'); face.style.transform = `rotateX(${(-y * 16).toFixed(1)}deg) rotateY(${(x * 20).toFixed(1)}deg)`; face.style.setProperty('--lx', `${((x + 0.5) * 100).toFixed(0)}%`); face.style.setProperty('--ly', `${((y + 0.5) * 100).toFixed(0)}%`); });
  card.addEventListener('pointerleave', () => { card.classList.remove('is-held'); face.style.transform = ''; });
})();

/* ---------- features: five of the app's settings, small enough to try here. Each takes the place of its picture ---------- */
(() => {
  const ids = Object.keys(THEMES); if (ids.length < 9) return; // no themes: the pictures stay
  const put = (cell, html, label) => { const img = $(`${cell} img`); if (!img) return null; const el = document.createElement('div'); el.className = 't-demo'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', label); el.innerHTML = html; img.replaceWith(el); return el; };
  const now = () => new Date().toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  const wear = (el, t) => { for (const [k, v] of [['--win', t.win], ['--acc', t.accent], ['--txt', t.text]]) el.style.setProperty(k, v); };
  const mini = (id, size = 'mid') => { const t = THEMES[id]; return `<div class="mini" style="--win:${t.win};--acc:${t.accent};--txt:${t.text}"><span class="m-wall" style="background-image:url(/assets/${size}-${id}.webp)"></span><span class="m-bar"><b></b><b></b><b></b></span><span class="m-win"><i></i><i></i><i></i><i></i></span><span class="m-clock">${now()}<small>${TODAY}</small></span><span class="m-dock" data-dock="${id}">${'<i></i>'.repeat(5)}</span></div>`; };
  function pour(box, id, size, x = 50, y = 88) { // the next wallpaper spreads from a spot like a drop that landed
    const old = $$('.m-wall', box), el = document.createElement('span'); el.className = 'm-wall'; el.style.backgroundImage = `url(/assets/${size}-${id}.webp)`; old.at(-1).after(el);
    if (RM()) { old.forEach((o) => o.remove()); return; }
    el.animate([{ clipPath: `circle(0% at ${x}% ${y}%)` }, { clipPath: `circle(130% at ${x}% ${y}%)` }], { duration: 760, easing: 'cubic-bezier(0.4, 0.1, 0.2, 1)' }).onfinish = () => old.forEach((o) => o.remove());
  }
  const pop = (el) => { if (!RM() && el) el.animate([{ transform: 'scale(0.9, 1.08)' }, { transform: 'scale(1.06, 0.95)', offset: 0.4 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };

  { // mix and match: three looks on one desktop
    const pick = { wall: 'aero-dream', colours: 'ink-frame', dock: 'pixel-night' }, ROWS = [['wall', T('Wallpaper'), ['aero-dream', 'attic-rain', 'ink-frame', 'garden-day', 'pixel-night']], ['colours', T('Colours'), ['attic-rain', 'ink-frame', 'pastel-pop', 'cobalt-console', 'garden-day']], ['dock', T('Dock'), ['pixel-night', 'pastel-pop', 'cobalt-console', 'ink-frame', 'attic-rain']]];
    const face = (kind, id) => { const t = THEMES[id]; return kind === 'wall' ? `<i style="background-image:url(/assets/thumb-${id}.webp)"></i>` : kind === 'colours' ? `<i style="background:linear-gradient(115deg, ${t.win} 58%, ${t.accent} 58.5%)"></i>` : `<i class="d" style="--win:${t.win};--acc:${t.accent}"><span class="m-dock" data-dock="${id}">${'<b></b>'.repeat(3)}</span></i>`; };
    const el = put('.c-mix', `${mini(pick.wall, 'wall')}<div class="mix-set">${ROWS.map(([k, name, list]) => `<div class="mix-row" role="group" aria-label="${name}"><b>${name}</b><span>${list.map((id) => `<button type="button" data-k="${k}" data-id="${id}" aria-label="${THEMES[id].name}" title="${THEMES[id].name}">${face(k, id)}</button>`).join('')}</span></div>`).join('')}<button type="button" class="btn btn-ghost mix-any">${T('Surprise me')}</button><p class="mix-says" aria-live="polite"></p></div>`, T('Mix and match'));
    if (el) {
      const box = $('.mini', el), dock = $('.mini .m-dock', el), says = $('.mix-says', el);
      const paint = (say = true) => { wear(box, THEMES[pick.colours]); const d = THEMES[pick.dock]; dock.dataset.dock = pick.dock; dock.style.setProperty('--win', d.win); dock.style.setProperty('--acc', d.accent);
        $$('.mix-row button', el).forEach((b) => b.setAttribute('aria-pressed', String(pick[b.dataset.k] === b.dataset.id))); if (say) says.textContent = T('{wall} wallpaper, {colours} colours, {dock} dock', { wall: THEMES[pick.wall].name, colours: THEMES[pick.colours].name, dock: THEMES[pick.dock].name }); };
      const set = (k, id, x) => { if (pick[k] === id) return; pick[k] = id; if (k === 'wall') pour(box, id, 'wall', x); paint(); pop(k === 'dock' ? dock : k === 'colours' ? $('.m-win', box) : null); };
      el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.k) { set(b.dataset.k, b.dataset.id, 80); return; }
        ['wall', 'colours', 'dock'].forEach((k, i) => setTimeout(() => { const rest = ids.filter((id) => id !== pick[k] && !Object.values(pick).includes(id)); set(k, rest[Math.floor(Math.random() * rest.length)], 80); }, RM() ? 0 : i * 260)); });
      paint();
    }
  }

  { // readable: the clock is measured against what is under it, the way the app does it
    const el = put('.c-read', `<div class="mini read"><span class="m-wall" style="background-image:url(/assets/mid-cobalt-console.webp)"></span><button type="button" class="r-clock" aria-label="${T('Clock: move it with the arrow keys')}">${now()}</button></div><p class="t-note" aria-live="polite"></p>`, T('Keep everything readable'));
    if (el) {
      const box = $('.read', el), clock = $('.r-clock', el), note = $('.t-note', el), pos = { x: 0.74, y: 0.8 }; let px = null, dark = null, grab = null;
      let rows = 36; const img = new Image(), read = () => { if (!img.naturalWidth) return; const c = document.createElement('canvas'), k = box.clientHeight / box.clientWidth; c.width = 64; c.height = rows = Math.max(1, Math.round(64 * k)); // the part of the picture that shows, as background-size: cover cuts it
        const g = c.getContext('2d', { willReadFrequently: true }), s = Math.max(64 / img.naturalWidth, rows / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s; g.drawImage(img, (64 - w) / 2, (rows - h) / 2, w, h); px = g.getImageData(0, 0, 64, rows).data; place(); };
      img.onload = read; img.src = '/assets/mid-cobalt-console.webp';
      function place() {
        const w = clock.offsetWidth / box.clientWidth, h = clock.offsetHeight / box.clientHeight; pos.x = Math.min(1 - w / 2, Math.max(w / 2, pos.x)); pos.y = Math.min(1 - h / 2, Math.max(h / 2, pos.y)); clock.style.left = `${pos.x * 100}%`; clock.style.top = `${pos.y * 100}%`; if (!px) return;
        let sum = 0, n = 0; for (let y = Math.floor((pos.y - h / 2) * rows); y < (pos.y + h / 2) * rows; y++) for (let x = Math.floor((pos.x - w / 2) * 64); x < (pos.x + w / 2) * 64; x++) { const i = (Math.min(rows - 1, Math.max(0, y)) * 64 + Math.min(63, Math.max(0, x))) * 4; sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; n++; }
        const light = sum / n / 255, on = dark === null ? light > 0.5 : dark ? light > 0.42 : light > 0.55; if (on === dark) return; dark = on; clock.classList.toggle('is-dark', on); if (grab !== 'show') pop(clock); note.textContent = on ? T('It’s bright here, so the clock turned dark.') : T('It’s dark here, so the clock turned light.');
      }
      clock.addEventListener('pointerdown', (e) => { if (e.button) return; const b = clock.getBoundingClientRect(); grab = { x: e.clientX - b.left - b.width / 2, y: e.clientY - b.top - b.height / 2 }; clock.setPointerCapture(e.pointerId); clock.classList.add('is-held'); });
      clock.addEventListener('pointermove', (e) => { if (!grab?.x && grab?.x !== 0) return; const b = box.getBoundingClientRect(); pos.x = (e.clientX - grab.x - b.left) / b.width; pos.y = (e.clientY - grab.y - b.top) / b.height; place(); });
      for (const t of ['pointerup', 'pointercancel']) clock.addEventListener(t, () => { grab = null; clock.classList.remove('is-held'); });
      clock.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); grab = null; pos.x += d[0] * 0.06; pos.y += d[1] * 0.08; place(); });
      addEventListener('resize', () => (px ? read() : place())); place();
      // once, when it comes into view: the clock wanders onto the sun by itself, so you see what it does
      if (!RM()) new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); setTimeout(() => { if (grab || !px) return; grab = 'show'; const from = { ...pos }, t0 = performance.now(); const go = (t) => { if (grab !== 'show') return; const u = Math.min(1, (t - t0) / 1500), k = u * u * (3 - 2 * u); pos.x = from.x + (0.22 - from.x) * k; pos.y = from.y + (0.36 - from.y) * k; place(); if (u < 1) requestAnimationFrame(go); else grab = null; }; requestAnimationFrame(go); }, 500); }, { threshold: 0.6 }).observe(box);
    }
  }

  { // try it for 15 seconds: the real count
    const [old, next] = ['desk-grid', 'aero-dream'], el = put('.c-try', `${mini(old)}<div class="try-row"><button type="button" class="btn try-go">${T('Try it')}</button><button type="button" class="btn btn-ghost try-back" hidden>${T('Go back')}</button><span class="try-left" hidden><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" pathLength="1"/></svg><b></b></span></div><p class="t-note" aria-live="polite"></p>`, T('Try it for 15 seconds'));
    if (el) {
      const box = $('.mini', el), go = $('.try-go', el), back = $('.try-back', el), left = $('.try-left', el), note = $('.t-note', el), ring = $$('circle', left)[1]; let timer = 0, state = 'old', end = 0;
      const look = (id) => { wear(box, THEMES[id]); $('.m-dock', box).dataset.dock = id; pour(box, id, 'mid', 22, 100); };
      const show = (s, words = '') => { const had = el.contains(document.activeElement); state = s; clearInterval(timer); go.textContent = s === 'trying' ? T('Keep it') : T('Try it'); go.hidden = s === 'kept'; back.hidden = s === 'old'; left.hidden = s !== 'trying'; note.textContent = words; if (had && document.activeElement?.hidden !== false) (go.hidden ? back : go).focus({ preventScroll: true }); };
      const undo = (words) => { look(old); show('old', words); };
      go.addEventListener('click', () => {
        if (state === 'trying') { show('kept', T('It’s yours now. You can still go back.')); return; }
        look(next); show('trying'); end = Date.now() + 15000;
        const tick = () => { const ms = end - Date.now(); if (ms <= 0) { undo(T('Time’s up, so your old look came back.')); return; } $('b', left).textContent = String(Math.ceil(ms / 1000)); ring.style.strokeDashoffset = String(1 - ms / 15000); };
        tick(); timer = setInterval(tick, 250);
      });
      back.addEventListener('click', () => undo(''));
    }
  }

  { // desktops you loved: the one you press comes to the front
    const list = ['garden-day', 'pixel-night', 'pastel-pop'], el = put('.c-past', list.map((id) => `<button type="button" class="past" data-id="${id}">${mini(id)}<span><b>${THEMES[id].name}</b><small class="past-say"></small></span></button>`).join(''), T('Desktops you loved'));
    if (el) {
      const cards = $$('.past', el), paint = () => cards.forEach((c) => { const i = list.indexOf(c.dataset.id); c.dataset.at = i; c.setAttribute('aria-pressed', String(!i)); $('.past-say', c).textContent = i ? T('Switch back') : T('On your desktop now'); });
      el.addEventListener('click', (e) => { const c = e.target.closest('.past'); if (!c || c.dataset.at === '0') return; const id = c.dataset.id; list.splice(list.indexOf(id), 1); list.unshift(id); paint(); });
      paint();
    }
  }

  { // the taskbar: switch a reading on and it takes its place beside the clock
    const PARTS = [['date', T('Date'), () => new Date().toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })], ['battery', T('Battery'), () => '82%'], ['net', T('Network'), () => `${(1 + Math.random() * 8).toFixed(1)} MB/s`], ['cpu', T('Processor'), () => `${Math.round(6 + Math.random() * 22)}%`]], is = new Set(['date']);
    const el = put('.c-bar', `<div class="mini strip"><span class="m-wall" style="background-image:url(/assets/mid-attic-rain.webp)"></span><span class="s-bar">${'<i></i>'.repeat(4)}<span class="s-right">${PARTS.map(([k]) => `<span class="s-part" data-k="${k}"></span>`).join('')}<b>${now()}</b></span></span></div><div class="bar-set">${PARTS.map(([k, name]) => `<button type="button" role="switch" data-k="${k}" aria-checked="${is.has(k)}"><i></i>${name}</button>`).join('')}</div>`, T('Add to the taskbar'));
    if (el) {
      const fill = () => PARTS.forEach(([k, , v]) => { if (is.has(k)) $(`.s-part[data-k="${k}"]`, el).textContent = v(); });
      const paint = () => { PARTS.forEach(([k]) => { $(`.s-part[data-k="${k}"]`, el).classList.toggle('on', is.has(k)); $(`button[data-k="${k}"]`, el).setAttribute('aria-checked', String(is.has(k))); }); };
      el.addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.k; if (!k) return; if (!is.delete(k)) is.add(k); fill(); paint(); }); fill(); paint();
      let t = 0; new IntersectionObserver(([e]) => { clearInterval(t); let n = 3; if (e.isIntersecting && !RM()) t = setInterval(() => { fill(); if (!--n) clearInterval(t); }, 1600); }).observe(el); // example numbers: they move like real ones for a moment, then rest
    }
  }
})();

/* ---------- you can always go back: a small desktop whose button does what Put my old look back does in the app ---------- */
(() => {
  const box = $('.back-screen'), btn = $('.back-btn'), t = THEMES['attic-rain'];
  if (!box || !btn || !t) return;
  box.innerHTML = thumb(STOCK) + thumb(t, t.wall);
  btn.addEventListener('click', () => {
    const old = box.classList.toggle('is-old');
    btn.textContent = old ? T('Apply {name} again', { name: t.name }) : T('Put my old look back');
  });
})();

/* ---------- the cloud comes to what you read ----------
   While he sits in the corner, resting the pointer on any text makes him let go of a drop. It flies over, opens into a small cloud
   on top of that text's heading, and the heading gives a little under him. He says one thing about that part, then watches the
   pointer. Move on and he follows; leave the text alone and he is drunk back into the corner. A finger does it with a tap.
   Only a decoration: screen readers never meet it, and with reduced motion it stays away. */
(() => {
  const lil = $('.lil'), drop = $('.lil-drop'), body = $('.lil-cloud'), say = $('.lil-say'), dock = $('.agent-dock');
  if (!lil || !dock || RM()) return;
  const hour = new Date().getHours(), late = hour >= 20 || hour < 6, monday = (8 - new Date().getDay()) % 7; // days until the next set
  const own = { windows: 'Windows', macos: 'Mac' }[DEVICE];
  const SAYS = [ // the first match speaks; a heading without words just gets the visit
    ['#demo-h', T('Shh. The cat’s asleep.')],
    ['#how .story-title', T('Keep scrolling. The screen follows you.')],
    ['.step[data-step="stock"] h3', own ? T('Yours is {x}, right?', { x: own }) : ''],
    ['#templates h3', late ? T('It’s late. Try Blue Hour.') : T('Try Attic Rain. There’s a cat.')],
    ['#agent h3', T('That’s me in there. Say hi!')],
    ['#features > h2', T('Go on, they all work.')],
    ['.c-mix h3', T('Press Surprise me. I dare you.')],
    ['.c-read h3', T('Drag the clock onto the sun.')],
    ['.c-try h3', T('I’m counting too.')],
    ['.c-past h3', T('I never forget a desktop.')],
    ['.c-bar h3', T('Flip a switch.')],
    ['#inside h2', T('This is what opens when you start it.')],
    ['#safe h2', T('I keep your old look safe.')],
    ['#download h2', own ? T('You’re on {x}, so yours is on top.', { x: own }) : T('The web app works right here.')],
    ['#verse-h', T('Slide along my rainbow.')],
    ['#cursors h3', T('I have one that’s a koi pond.')],
    ['#premium-h', T('Tell me about yours.')],
    ['.week h3', monday === 1 ? T('The next one is tomorrow.') : monday ? T('The next one: in {n} days.', { n: monday }) : T('There’s a new one today!')],
    ['#faq h2', T('You can ask me too.')],
    ['summary', T('Good question.')],
  ];
  let on = null, wait = 0, off = 0, raf = 0, state = 'home', at = { x: 0, y: 0 }, px = 0, flight = null; // on: the heading he sits on; positions are on the page, so he scrolls along with the text
  const put = (x, y) => { at = { x, y }; lil.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
  const line = (h) => { const r = document.createRange(); r.selectNodeContents(h); return [...r.getClientRects()].find((b) => b.width > 4) ?? h.getBoundingClientRect(); };
  const seat = (h) => { const b = line(h), size = body.offsetWidth, fs = parseFloat(getComputedStyle(h).fontSize); // on the letters, near the pointer but never past the ends of the line
    return { x: scrollX + Math.max(b.left + size * 0.4, Math.min(b.right - size * 0.4, px)), y: scrollY + b.top + (b.height - fs * 0.74) / 2 + 3 }; };
  const corner = () => { const c = cloudFx?.home?.(); return c && { x: scrollX + c.x, y: scrollY + c.y }; };

  function fly(to, ms, done) { // a drop on its way: an arc, its tail behind it. to() is asked every frame, so the page may scroll under it
    const from = { ...at }, t0 = performance.now(); flight = { done }; const mine = flight; state = 'fly'; lil.dataset.state = 'fly'; say.classList.remove('is-on');
    const step = (now) => { if (flight !== mine) return; const end = to(); if (!end) { stop(); return; }
      const u = Math.min(1, (now - t0) / ms), e = u * u * (3 - 2 * u), lift = Math.min(150, Math.hypot(end.x - from.x, end.y - from.y) * 0.3), last = { ...at };
      put(from.x + (end.x - from.x) * e, from.y + (end.y - from.y) * e - Math.sin(Math.PI * e) * lift);
      const vx = at.x - last.x, vy = at.y - last.y, v = Math.hypot(vx, vy); if (v > 0.5) drop.style.transform = `rotate(${(Math.atan2(vy, vx) * 180 / Math.PI + 90).toFixed(1)}deg) scale(${(1 - Math.min(0.3, v * 0.01)).toFixed(2)}, ${(1 + Math.min(0.9, v * 0.03)).toFixed(2)})`;
      raf = u < 1 ? requestAnimationFrame(step) : 0; if (u === 1) { flight = null; done(); } };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  }
  function stop() { cancelAnimationFrame(raf); flight = null; on = null; state = 'home'; lil.dataset.state = 'home'; put(0, 0); say.classList.remove('is-on'); dock.classList.remove('has-given'); }
  function visit(h) {
    if (h === on) return; const home = corner(); if (!home || agentChat?.isOpen()) return;
    const near = state !== 'home'; if (!near) { put(home.x, home.y); cloudFx.give(); dock.classList.add('has-given'); }
    on = h; const end = seat(h), way = Math.hypot(end.x - at.x, end.y - at.y);
    fly(() => (on === h && h.isConnected ? seat(h) : null), Math.min(620, 260 + way * 0.32), () => {
      state = 'sit'; lil.dataset.state = 'sit';
      body.animate([{ transform: 'translate(-50%, -76%) scale(0.25, 0.1)' }, { transform: 'translate(-50%, -76%) scale(1.22, 0.78)', offset: 0.3 }, { transform: 'translate(-50%, -76%) scale(0.92, 1.1)', offset: 0.55 }, { transform: 'translate(-50%, -76%) scale(1.04, 0.97)', offset: 0.78 }, { transform: 'translate(-50%, -76%)' }], { duration: 560, easing: 'ease-out' });
      h.animate([{ transform: 'none' }, { transform: 'translateY(4px)', offset: 0.25 }, { transform: 'translateY(-1.5px)', offset: 0.6 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
      const words = SAYS.find(([q]) => h.matches(q))?.[1] ?? ''; if (!words) return;
      say.textContent = words; say.classList.toggle('to-left', at.x - scrollX > document.documentElement.clientWidth - say.offsetWidth - 60); say.classList.add('is-on');
    });
  }
  function leave() { clearTimeout(wait); wait = 0; if (state === 'home' || state === 'back') return; on = null; if (!corner()) { stop(); return; } fly(corner, 460, () => { stop(); cloudFx.gulp(); }); state = 'back'; }

  const TEXT = 'h2, h3, p, li, dt, dd, summary, figcaption, .fine', NOT = '.hero-pin, .chat, .preview, .wish, .t-demo, .join-stage, .demo-screen, .demo-parts, .build, .curs-pad, .curs-picks, .themes, .nav-wrap, .foot, .final, .agent-panel, .spectrum, .in-tabs, .stage-steps';
  function headingOf(t) { // the heading that belongs to a piece of text
    const el = t?.closest?.(TEXT); if (!el || el.closest(NOT) || !el.closest('main')) return null;
    if (el.matches('h2, h3, dt, summary')) return el;
    const h = el.closest('article, figure, details, dl > div, .week, section')?.querySelector('h2, h3, dt, summary'); if (!h) return null;
    const b = h.getBoundingClientRect(); return b.top > 100 && b.bottom < innerHeight - 10 ? h : null;
  }
  const later = () => { clearTimeout(off); off = setTimeout(leave, 750); };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return; px = e.clientX;
    const h = headingOf(e.target); if (!h) { clearTimeout(wait); wait = 0; if (state !== 'home' && !off) later(); return; }
    clearTimeout(off); off = 0; if (h === on || wait) return;
    wait = setTimeout(() => { wait = 0; const now = headingOf(document.elementFromPoint(px, e.clientY)); if (now) visit(now); }, 170); // passing over a line on the way somewhere calls nobody
  }, { passive: true });
  document.addEventListener('pointerout', (e) => { if (!e.relatedTarget) { off = 0; later(); } });
  document.addEventListener('click', (e) => { if (e.pointerType === 'touch' || e.pointerType === 'pen') { const h = headingOf(e.target); if (!h) return; px = e.clientX; visit(h); clearTimeout(off); off = setTimeout(() => { off = 0; leave(); }, 3200); } });
  addEventListener('scroll', () => { if (state === 'sit' && on) { const b = on.getBoundingClientRect(); if (b.bottom < 80 || b.top > innerHeight) leave(); } else if (state !== 'home' && !corner()) stop(); }, { passive: true });
  addEventListener('resize', () => { if (state !== 'home') stop(); });
  dock.addEventListener('click', stop);
})();

/* ---------- every press answers at once and springs back ---------- */
(() => {
  if (!RM()) { // glass buttons move in glass.js; everything else you can press gives a little
    const SOFT = '.theme, .demo-parts button, .curs-picks button, .in-tab, .nav-links a, .text-link, .t-demo button, .faq-list summary, .nav-menu, .ap-close';
    let held = null;
    const free = () => { if (!held) return; const el = held; held = null; el.getAnimations().forEach((a) => { if (a.id === 'press') a.cancel(); }); el.animate([{ scale: 0.95 }, { scale: 1 }], SPRING); };
    addEventListener('pointerdown', (e) => { if (e.button) return; free(); held = e.target.closest?.(SOFT) ?? null; if (held) held.animate([{ scale: 1 }, { scale: 0.95 }], { duration: 70, easing: 'ease-out', fill: 'forwards', id: 'press' }); }, { passive: true });
    for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, free, { passive: true });
    // a big button lets go of a few drops
    document.addEventListener('click', (e) => {
      const b = e.target.closest?.('.btn'); if (!b) return;
      const r = b.getBoundingClientRect(), key = !e.clientX && !e.clientY, x = key ? r.left + r.width / 2 : e.clientX, y = r.bottom - 2; // pressed with a key: from the middle
      for (let i = 0; i < 8; i++) {
        const d = document.createElement('i'); d.className = 'btn-drop'; d.setAttribute('aria-hidden', 'true'); document.body.append(d);
        const x0 = x + (i - 3.5) * Math.min(13, r.width / 12), out = (i - 3.5) * 9 + (Math.random() - 0.5) * 16, up = 20 + Math.random() * 26, s = 0.6 + Math.random() * 0.7;
        d.animate([{ transform: `translate(${x0}px, ${y}px) scale(${s})`, opacity: 1, easing: 'cubic-bezier(0.2, 0.7, 0.5, 1)' }, { transform: `translate(${x0 + out * 0.6}px, ${y - up}px) scale(${s})`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' }, { transform: `translate(${x0 + out}px, ${y + 34}px) scale(${s * 0.5})`, opacity: 0 }], { duration: 560 + Math.random() * 160 }).onfinish = () => d.remove();
      }
      if (!b.closest('.nav, .agent-panel')) cloudFx?.hop();
    });
  }
  // a download says that it has begun: the browser may only show a small arrow in a corner
  $$('a[href$=".exe"], a[href$=".dmg"]').forEach((a) => a.addEventListener('click', () => {
    if (a.classList.contains('is-off')) return; const was = a.textContent; a.style.minWidth = `${a.offsetWidth}px`; a.classList.add('is-off'); a.textContent = T('Your download is starting');
    setTimeout(() => { a.classList.remove('is-off'); a.textContent = was; a.style.minWidth = ''; }, 5000);
  }));
})();

/* ---------- cursor: the pointer itself is a small glass cloud ----------
   It sits centred on the pointer (the click lands where the cloud is); it leans and looks the way you move,
   grows a little and squints over anything clickable, squishes while pressed and puffs on click, and leaves a soft cloud trail.
   Mouse and trackpad only; touch, pens and reduced motion keep the system cursor. Text fields keep the I-beam. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || RM()) return;
  const HOT = 'a, button, summary, label, select, [role="radio"], .agent-dock', TEXT = 'input, textarea, [contenteditable="true"], .curs-pad, .curs-picks'; // over the desk and the tiles (#cursors) the pointer is one of our packs, so the cloud steps aside there too
  const MOVE = spring(0.22, 0.72), GROW = spring(0.3, 0.62);
  let cur, eyes, on = false, raf = 0, hot = false, text = false, down = false;
  const p = { x: 0, y: 0 }, r = { x: 0, y: 0, vx: 0, vy: 0, s: 1, vs: 0 }; // r only trails p to measure motion: the cloud itself sits on p
  function build() {
    cur = document.createElement('div'); cur.className = 'cur-cloud'; cur.setAttribute('aria-hidden', 'true');
    // the app icon's cloud, drawn small: a blue rim (the shapes stroked), glass on top, one highlight
    const S = '<rect x="4" y="13" width="30" height="13" rx="6.5"/><circle cx="11.5" cy="14" r="7.5"/><circle cx="19.5" cy="9" r="8.5"/><circle cx="27" cy="14.5" r="7"/>';
    cur.innerHTML = `<svg viewBox="0 0 38 28" aria-hidden="true" focusable="false"><defs><linearGradient id="curG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".97"/><stop offset="1" stop-color="#d4e7ff" stop-opacity=".88"/></linearGradient></defs>`
      + `<g fill="none" stroke="rgba(37,99,235,.55)" stroke-width="2.2" stroke-linejoin="round">${S}</g><g fill="url(#curG)">${S}</g>`
      + `<ellipse cx="16" cy="5.4" rx="4.2" ry="1.8" fill="#fff" transform="rotate(-18 16 5.4)"/></svg><span class="cur-eyes"><i></i><i></i></span>`;
    eyes = cur.lastElementChild;
    document.body.append(cur);
    Object.assign(r, p); document.documentElement.classList.add('has-cursor');
  }
  // the trail: soft puffs peel off behind the cloud as it moves, drift on with a little of its speed, rise like cloud in a
  // slow wind and dissolve. A pool of 24 reused divs, at most one every 45 ms, so each fades out fully before it is used again.
  const WISPS = 24, wisps = [], cl = (v, m) => Math.max(-m, Math.min(m, v));
  let wi = 0, lx = NaN, ly = 0, lt = 0, qx = 0, qy = 0, qt = 0; // l: the last puff; q: the pointer's previous move
  function wisp(now) {
    // the pointer's own speed over its last move (the cloud's spring lags, and would point puffs the wrong way on a turn)
    const dt = Math.max(1, now - qt) / 1000, vx = (p.x - qx) / dt, vy = (p.y - qy) / dt, sp = Math.hypot(vx, vy);
    if (sp < 120) return; // a slow nudge leaves no trail
    let d = wisps[wi];
    if (!d) { d = wisps[wi] = document.createElement('div'); d.className = 'cur-wisp'; d.setAttribute('aria-hidden', 'true'); document.body.append(d); }
    wi = (wi + 1) % WISPS;
    d.getAnimations().forEach((a) => a.cancel());
    const ux = vx / sp, uy = vy / sp, j = (Math.random() - 0.5) * 9, s = Math.min(1.25, 0.65 + sp / 3000), tilt = (Math.random() - 0.5) * 0.6;
    const x = p.x - ux * 13 - uy * j, y = p.y - uy * 13 + ux * j; // behind the tail, a little to either side
    d.animate([{ transform: `translate3d(${x}px, ${y}px, 0) rotate(${tilt}rad) scale(${s * 0.5})`, opacity: 0.9 },
      { transform: `translate3d(${x + cl(vx * 0.05, 36) + 5}px, ${y + cl(vy * 0.05, 36) - 14}px, 0) rotate(${tilt * 1.6}rad) scale(${s * 1.5})`, opacity: 0 }],
      { duration: 850 + Math.random() * 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }
  const paintVis = () => { cur.style.opacity = on && !text ? '' : '0'; };
  function show(v) { if (on === v) return; on = v; paintVis(); }
  function frame(now) {
    const dt = Math.min(0.032, (now - (frame.t || now)) / 1000) || 0.016; frame.t = now;
    const ts = (hot ? 1.16 : 1) * (down ? 0.86 : 1);
    r.vx += (MOVE.k * (p.x - r.x) - MOVE.c * r.vx) * dt; r.vy += (MOVE.k * (p.y - r.y) - MOVE.c * r.vy) * dt;
    r.vs += (GROW.k * (ts - r.s) - GROW.c * r.vs) * dt;
    r.x += r.vx * dt; r.y += r.vy * dt; r.s += r.vs * dt;
    const speed = Math.hypot(r.vx, r.vy), st = Math.min(speed / 5000, 0.14), lean = Math.max(-0.22, Math.min(0.22, r.vx / 3200));
    cur.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${lean}rad) scale(${r.s * (1 + st)}, ${r.s * (1 - st * 0.6)})`; // centred on the pointer
    eyes.style.transform = `translate(${cl(r.vx / 300, 3)}px, ${cl(r.vy / 300, 2.4)}px)`; // looking where it is going
    const still = speed < 2 && Math.abs(p.x - r.x) < 0.3 && Math.abs(p.y - r.y) < 0.3 && Math.abs(ts - r.s) < 0.002 && Math.abs(r.vs) < 0.01;
    raf = still ? 0 : requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) { frame.t = 0; raf = requestAnimationFrame(frame); } };
  function aim(t) {
    const h = !!t?.closest?.(HOT), x = !!t?.closest?.(TEXT);
    if (h !== hot || x !== text) { hot = h; text = x; cur.classList.toggle('is-hot', hot); paintVis(); kick(); }
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { if (cur) { show(false); document.documentElement.classList.remove('has-cursor'); } return; }
    p.x = e.clientX; p.y = e.clientY;
    if (!cur) build(); else document.documentElement.classList.add('has-cursor');
    show(true); aim(e.target); kick();
    if (Number.isNaN(lx)) { lx = qx = p.x; ly = qy = p.y; lt = qt = e.timeStamp; }
    else if (Math.hypot(p.x - lx, p.y - ly) > 18 && e.timeStamp - lt > 45) { if (!text && !RM()) wisp(e.timeStamp); lx = p.x; ly = p.y; lt = e.timeStamp; }
    qx = p.x; qy = p.y; qt = e.timeStamp;
  }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && cur) { down = true; kick(); } }, { passive: true });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse' || !cur) return;
    down = false; kick();
    if (text || e.target.closest?.('.btn')) return; // a button throws its own drops
    for (let i = 0; i < 5; i++) { // a little burst of cloud puffs where you clicked
      const d = document.createElement('div'); d.className = 'cur-puff'; d.setAttribute('aria-hidden', 'true'); document.body.append(d);
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2 + (Math.random() - 0.5) * 0.5, dist = 18 + Math.random() * 10, s = 0.7 + Math.random() * 0.5;
      d.animate([{ transform: `translate3d(${p.x}px, ${p.y}px, 0) scale(${s * 0.4})`, opacity: 0.95 },
        { transform: `translate3d(${p.x + Math.cos(a) * dist}px, ${p.y + Math.sin(a) * dist}px, 0) scale(${s})`, opacity: 0 }],
        { duration: 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }).onfinish = () => d.remove();
    }
  }, { passive: true });
  document.addEventListener('pointerout', (e) => { if (!e.relatedTarget) { lx = NaN; if (cur) show(false); } }); // back in, the trail starts afresh
  addEventListener('pointercancel', () => { down = false; if (cur) kick(); });
  addEventListener('blur', () => { down = false; if (cur) show(false); });
})();

/* ---------- count this visit for the day's total: no name, no cookie, nothing kept in the browser (desktop/supabase/README.md, "Website visitors") ---------- */
const COUNTER = { url: '', key: '' }; // scripts/build.mjs fills these in when the site is built; a copy without them counts nothing
if (COUNTER.url && /^(www\.)?qloudui\.com$/.test(location.hostname) && !navigator.webdriver) {
  const q = new URLSearchParams(location.search), came = { page: 'home', tag: q.get('from') || q.get('utm_source') || q.get('ref'), site: document.referrer.split('/')[2] || null }; // the word in our own link, and the name of the website before this one, never its full address
  fetch(`${COUNTER.url}/rest/v1/rpc/count_visit`, { method: 'POST', headers: { apikey: COUNTER.key, 'content-type': 'application/json' }, body: JSON.stringify(came), keepalive: true }).catch(() => {});
}

/* ---------- start ---------- */
$('.pv-clock').textContent = new Date().toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' });
$$('.pv-win').forEach((w) => w.setAttribute('aria-hidden', 'true')); // decorative mock; the caption names the theme
applyTheme(STOCK); syncRadios(null); placeWindows();

/* ---------- phones: the docked cloud tucks away while you read down, and comes back when you scroll up ---------- */
(() => {
  const dock = $('.agent-dock'), narrow = matchMedia('(max-width: 960px)');
  if (!dock) return;
  let lastY = scrollY, q = 0;
  narrow.addEventListener('change', () => dock.classList.remove('is-tucked'));
  addEventListener('scroll', () => {
    if (q) return;
    q = requestAnimationFrame(() => {
      q = 0;
      const y = scrollY, dy = y - lastY;
      if (Math.abs(dy) < 8) return; // ignore jitter
      lastY = y;
      const tuck = narrow.matches && dy > 0 && dock.classList.contains('is-docked') && !agentChat?.isOpen() && !dock.contains(document.activeElement);
      dock.classList.toggle('is-tucked', tuck);
      if (tuck) $('.dock-hint')?.classList.remove('is-on');
    });
  }, { passive: true });
})();

/* ---------- Qloudy Verse (#verse): a strip opens to its picture and name under the pointer, and on its own every few seconds while the band is in view ---------- */
(() => {
  const band = $('.spectrum');
  if (!band) return;
  const strips = [...band.children];
  let open = null, timer = 0, near = false;
  const show = (a) => {
    if (a === open) return;
    open?.classList.remove('open');
    open = a;
    if (a.dataset.pic) { a.style.setProperty('--pic', `url("${a.dataset.pic}")`); delete a.dataset.pic; } // loaded the first time it opens, then kept
    a.classList.add('open');
  };
  band.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse') { near = true; show(a); } });
  band.addEventListener('pointerleave', () => { near = false; });
  for (const t of ['contextmenu', 'dragstart']) band.addEventListener(t, (e) => e.preventDefault()); // no Save image here: the picture to keep is in Verse, a press away
  // a finger sliding across the band opens the strip under it: on a phone a strip is a pixel or two wide, too thin to tap
  band.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') return; const a = document.elementFromPoint(e.clientX, e.clientY)?.closest('.spectrum a'); if (a) { near = true; show(a); } });
  for (const t of ['pointerup', 'pointercancel']) band.addEventListener(t, (e) => { if (e.pointerType !== 'mouse') near = false; });
  band.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a !== open) { e.preventDefault(); show(a); } }); // on a touch screen the first tap opens a strip, the next one goes to it
  const tick = () => { if (!near) show(strips[(strips.indexOf(open) + 5) % strips.length]); };
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting && !RM()) timer = setInterval(tick, 2800); }, { threshold: 0.35 }).observe(band);
  show(strips[Math.floor(strips.length / 3)]);
})();

/* ---------- 1 January 2027 only: Qloudy says it, and fireworks rise over the first screen, once a visit. Can go after that day, with opening/light.js ---------- */
(() => {
  const today = new Date(), hint = $('.rain-hint'); let came = false, seen = false;
  try { came = !!sessionStorage.getItem('qloudui-midnight'); sessionStorage.removeItem('qloudui-midnight'); seen = !!sessionStorage.getItem('qloudui-greeted'); } catch { /* a private window: greeted on every page */ }
  if (!came && !(today.getFullYear() === 2027 && today.getMonth() === 0 && today.getDate() === 1)) return;
  if (hint) hint.textContent = `${T('Happy New Year!')} ${T('Pick a spot. I’ll make it rain.')}`;
  if (seen || RM() || scrollY > innerHeight / 2) return;
  try { sessionStorage.setItem('qloudui-greeted', '1'); } catch { /* as above */ }
  import('/opening/light.js').then(({ light }) => light($('.worlds'), { ms: 7600, veil: 0.6, first: came ? 200 : 900, over: 2 })).catch(() => { /* no fireworks, the page is the same */ });
})();
