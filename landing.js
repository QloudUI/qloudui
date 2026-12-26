'use strict';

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

/* ---------- themes (free templates) ---------- */
// The real templates: names, wallpapers and colours come from the same theme files the desktop app applies
// (templates.js, generated by scripts/sync-templates.mjs). STAGE only says how this page's demo preview dresses each one
// (its use, bar, widget, window layout and app order), which a theme file doesn't describe. Its order is the display order.
const STAGE = {
  'midnight-city': { use: T('For coding'), bar: 'pill', widget: 'stats', layout: 'code', order: ['terminal', 'notes', 'music'] },
  'cloud-nine': { use: T('For writing'), bar: 'pill', widget: 'clock', layout: 'center', order: ['notes', 'music', 'terminal'] },
  'lofi-room': { use: T('For music and chill'), bar: 'full', widget: 'music', layout: 'float', order: ['music', 'notes', 'terminal'] },
  'ink-paper': { use: T('For deep focus'), bar: 'minimal', widget: 'thin', layout: 'half', order: ['notes', 'terminal', 'music'] },
  'study-os': { use: T('For studying'), bar: 'pill', widget: 'clock', layout: 'columns', order: ['notes', 'terminal', 'music'] },
  arena: { use: T('For gaming'), bar: 'full', widget: 'stats', layout: 'monocle', order: ['terminal', 'music', 'notes'] },
  // the palette many code editors already use, so the app suggests it for coding in the dark; its bar is separate pills, as in the theme
  'catppuccin-mocha': { use: T('For coding after dark'), bar: 'pill', widget: 'stats', layout: 'dwindle', order: ['terminal', 'notes', 'music'] },
  cumulus: { use: T('For slow mornings'), bar: 'full', widget: 'clock', layout: 'center', order: ['notes', 'music', 'terminal'] },
};
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// a template with no STAGE entry is left out (a warning, not a broken page); so is everything if templates.js failed to load
const THEMES = Object.fromEntries((window.CRACKEDUI_TEMPLATES || []).filter((t) => STAGE[t.metadata.id] || console.warn(`landing: no STAGE entry for template "${t.metadata.id}"`)).map((t) => {
  const c = t.designTokens.color, wall = t.assets.find((a) => a.id === t.displays[0].wallpaper.asset);
  return [t.metadata.id, { ...STAGE[t.metadata.id], name: t.metadata.name, wall: `/assets/wall-${wall.file.replace(/\.jpg$/, '')}.webp`, mid: `/assets/mid-${wall.file.replace(/\.jpg$/, '')}.webp`, accent: c.accent,
    on: lum(c.accent) > 0.45 ? '#0b0d10' : '#ffffff', g: [c.surface, c.background, c.surface], base: c.background, win: c.surface, text: c.text, light: lum(c.background) > 0.5 }];
}).sort(([a], [b]) => Object.keys(STAGE).indexOf(a) - Object.keys(STAGE).indexOf(b)));
const PAPER = { name: T('Paper'), accent: '#2f6bff', on: '#ffffff', g: ['#ffffff', '#dde5f0', '#d6e0ee'], base: '#e9ecef', win: '#fbfbfc', text: '#14171c', light: true };
const STOCK = { name: T('Stock'), accent: '#8a93a6', on: '#0b0d10', g: ['#262a33', '#24282f', '#1b1f26'], base: '#0b0c0f', win: '#14161b', text: '#e6e8ec' };
// a mini desktop that draws the template's own setup: wallpaper art, layout, apps
const THUMB_RECTS = { // x, y, w, h in percent of the thumbnail, in the template's app order
  dwindle: [[4, 15, 54, 64], [60, 15, 36, 31], [60, 48, 36, 31]],
  monocle: [[16, 15, 68, 64]],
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
let current = 'midnight-city';
let themed = false;
function fadeWall() { // freeze the current wallpaper in a copy above the live one and fade the copy out: one cheap opacity animation
  const wall = $('.pv-wall', preview); if (!wall || RM()) return;
  const copy = wall.cloneNode(true); copy.classList.add('pv-wall-old');
  [[wall, copy], [$('.art', wall), $('.art', copy)]].forEach(([from, to]) => { if (!from || !to) return; const cs = getComputedStyle(from);
    for (const k of ['background-image', 'background-color', 'background-size', 'background-position', 'opacity']) to.style.setProperty(k, cs.getPropertyValue(k)); to.style.transition = 'none'; });
  wall.after(copy);
  copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }).onfinish = () => copy.remove();
}
function applyTheme(t, label) { // theme colours live on the preview only; the page keeps its own palette
  if (themed) fadeWall(); themed = true;
  const s = preview.style;
  s.setProperty('--accent', t.accent); s.setProperty('--on-accent', t.on);
  ['--g1', '--g2', '--g3'].forEach((k, i) => s.setProperty(k, t.g[i]));
  s.setProperty('--base', t.base); s.setProperty('--pv-win', t.win); s.setProperty('--pv-text', t.text);
  preview.classList.toggle('light', !!t.light);
  preview.dataset.art = t.art || '';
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
themesEl.addEventListener('click', (e) => { const b = e.target.closest('.theme'); if (b) { pickTheme(b.dataset.id); story.touched.template = true; } });
themesEl.addEventListener('keydown', (e) => {
  const ids = Object.keys(THEMES), i = ids.indexOf(current);
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d && e.key !== 'Home' && e.key !== 'End') return;
  e.preventDefault();
  const next = e.key === 'Home' ? ids[0] : e.key === 'End' ? ids.at(-1) : ids[(i + d + ids.length) % ids.length];
  pickTheme(next); story.touched.template = true;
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
  monocle: (o) => Object.fromEntries(o.map((id) => [id, [A.x, A.y, A.w, A.h]])),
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
    Object.assign(el.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, zIndex: ['monocle', 'center', 'half'].includes(layout) ? (i === 0 ? 3 : 1) : 2 + i });
    el.classList.toggle('focused', i === 0);
    el.style.opacity = ((layout === 'monocle' || layout === 'center' || layout === 'half') && i !== 0) || (layout === 'code' && i === 2) ? '0' : '1';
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

/* ---------- AI agent chat demo (scripted) ---------- */
const W = (words) => new RegExp(`\\b(?:${words})(?:s|es|y)?\\b`); // whole words: “lighthouse” is not “light”
const PALETTES = [
  [W('rain|storm|fog|mist|grey|gray|pioggia|temporale|nebbia|grigio'), { name: T('Rainy Night'), accent: '#8fb8ff', on: '#0b1630', g: ['#1c2a44', '#2b3c5a', '#3a4a66'], base: '#05080d', win: '#0b0f15', text: '#eef1f6' }],
  [W('ocean|sea|wave|beach|blue|oceano|mare|onda|onde|spiaggia|blu'), { name: T('Deep Ocean'), accent: '#4cc9f0', on: '#04202b', g: ['#0b4f7a', '#1d7fa8', '#13a3a0'], base: '#03101c', win: '#0a1420', text: '#eef1f6' }],
  [W('sunset|warm|orange|golden|autumn|tramonto|caldo|arancione|dorato|autunno'), { name: T('Golden Hour'), accent: '#ffb347', on: '#2b1700', g: ['#c2541f', '#8f2d56', '#e07a24'], base: '#170b07', win: '#140c09', text: '#eef1f6' }],
  [W('forest|green|nature|moss|jungle|foresta|bosco|verde|natura|muschio|giungla'), { name: T('Forest'), accent: '#b2e872', on: '#142106', g: ['#1f5634', '#5e7f22', '#0f4241'], base: '#060d09', win: '#0c120e', text: '#eef1f6' }],
  [W('neon|cyber|city|synth|night club|sintetico|discoteca'), { name: T('Neon Grid'), accent: '#ff2bd6', on: '#2a0022', g: ['#5b12c9', '#c3179f', '#0089a8'], base: '#07020f', win: '#0a0612', text: '#eef1f6' }],
  [W('minimal|clean|white|bright|light|paper|minimale|minimalista|pulito|bianco|chiaro|luminoso|carta'), PAPER],
  [W('pink|rose|blossom|pastel|candy|rosa|fiori|pastello|caramella'), THEMES['cloud-nine']],
  [W('coffee|cozy|cosy|cafe|wood|accogliente|legno'), { name: T('Late Café'), accent: '#e0a96d', on: '#2a1606', g: ['#5a3420', '#8a5a36', '#a8743f'], base: '#140c07', win: '#140d08', text: '#eef1f6' }],
  [W('space|galaxy|star|nebula|dark|midnight|spazio|galassia|stella|stelle|nebulosa|scuro|buio|mezzanotte'), { name: T('Nebula'), accent: '#b49cff', on: '#1a1040', g: ['#2a1a5e', '#5b2a86', '#7a3fa0'], base: '#04030b', win: '#09080f', text: '#eef1f6' }],
];
function hueTheme(text) {
  let h = 0; for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const hue = h % 360, hsl = (dh, s, l) => `hsl(${(hue + dh + 360) % 360} ${s}% ${l}%)`;
  const name = text.replace(/[^\p{L} ]/gu, '').split(/\s+/).filter((w) => w.length > 3 && !/^(make|feel|like|with|that|this|want|look|style|theme|desktop|please|give|some|more|focus|notes|music|quiet)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') || 'Custom';
  return { name, accent: hsl(0, 85, 66), on: '#0b0d10', g: [hsl(0, 60, 28), hsl(40, 55, 32), hsl(-50, 50, 22)], base: hsl(0, 40, 5), win: hsl(0, 22, 7), text: '#eef1f6' };
}
let agentLook = null; // what the agent last built, restored when the reader scrolls back to step 3
function plan(text) {
  const p = text.toLowerCase(), done = [];
  const pal = PALETTES.find(([re]) => re.test(p));
  const asksLayoutOrApp = /column|colonn|side by side|affiancat|focus|monocle|concentrazione|\bzen\b|one window|una finestra|full ?screen|schermo intero|\bfloat|fluttuant|\bfreeform\b|\btil(e|ed|ing)\b|mosaico|spiral|music|musica|\bsong|canzone|lofi|\bnotes?\b|appunti|\bwrit(e|ing)\b|scrivere|scrittura|\bcod(e|ing)\b|codice|programmare|terminal|\bdev\b/.test(p);
  const wantsTheme = pal || /theme|tema|look|aspetto|style|stile|colou?r|colore|vibe|feel|mood|atmosfera|aesthetic/.test(p) || !asksLayoutOrApp;
  let theme = agentLook ? agentLook.theme : THEMES[current] || STOCK;
  if (wantsTheme) {
    theme = pal ? pal[1] : hueTheme(text);
    applyTheme(theme);
    syncRadios(Object.keys(THEMES).find((k) => THEMES[k] === theme) || null);
    done.push(T('theme “{name}”', { name: theme.name }));
  }
  const next = /column|colonn|side by side|affiancat/.test(p) ? 'columns' : /focus|monocle|concentrazione|zen|one window|una finestra|full ?screen|schermo intero/.test(p) ? 'monocle' : /\bfloat|fluttuant|\bfreeform\b/.test(p) ? 'float' : /\btil(e|ed|ing)\b|mosaico|spiral/.test(p) ? 'dwindle' : null;
  if (next) { layout = next; done.push(T('{x} layout', { x: T(next) })); }
  const app = /music|musica|\bsong|canzone|lofi/.test(p) ? 'music' : /\bnotes?\b|appunti|\bwrit(e|ing)\b|scrivere|scrittura/.test(p) ? 'notes' : /\bcod(e|ing)\b|codice|programmare|terminal|\bdev\b/.test(p) ? 'terminal' : null;
  if (app) { order = [app, ...order.filter((a) => a !== app)]; done.push(T('{x} in front', { x: T(app) })); }
  placeWindows();
  if (done.length) agentLook = { theme, layout, order: [...order] };
  if (!done.length) return { text: T('I can change the look, the layout or which app is in front. Try “warm sunset, columns”.'), done };
  const list = done.length > 1 ? `${done.slice(0, -1).join(', ')}${T(' and ')}${done.at(-1)}` : done[0];
  return { text: T('Done: {list}. Look at the preview.', { list }), done };
}
const log = $('#chat-log');
function addMsg(role, html) {
  const li = document.createElement('li');
  li.className = `msg ${role}`; li.innerHTML = html;
  log.append(li); log.scrollTop = log.scrollHeight;
  return li;
}
const TYPING = `<i></i><i></i><i></i><span class="sr">${T('Typing…')}</span>`;
let busy = false;
function send(text, meant = text) { // meant: the English behind a translated suggestion, which the word lists below know
  text = text.trim().slice(0, 200);
  if (!text || busy) return;
  busy = true;
  addMsg('user', esc(text));
  const typing = addMsg('ai typing', TYPING);
  setTimeout(() => {
    typing.remove();
    const r = plan(meant === text ? text : meant);
    addMsg('ai', `${esc(r.text)}${r.done.length ? `<small>${T('Demo reply, scripted')}</small>` : ''}`);
    busy = false;
    if (story.step && story.step !== 'agent') { const s = story.step; story.step = null; showStep(s); } // reader moved on: keep the preview on their step
  }, RM() ? 150 : 750);
}
addMsg('ai', T('Hi. Describe the desktop you want and I will build it in the preview.'));
const CHIPS = ['Cozy rainy night', 'Bright and minimal', 'Neon city in columns', 'Forest, focus on music'];
$('#chips').innerHTML = CHIPS.map((c) => `<button type="button" data-say="${c}">${T(c)}</button>`).join('');
$('#chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { story.touched.agent = true; send(b.textContent, b.dataset.say); } });
$('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#chat-input'); story.touched.agent = true; send(i.value); i.value = ''; });

/* ---------- story: each step sets the pinned preview (stock, template, agent) ---------- */
const story = { touched: { template: false, agent: false }, step: null };
const STEPS = ['stock', 'template', 'agent'];
function showStep(name) {
  if (story.step === name) return;
  story.step = name;
  $$('.step').forEach((s) => s.classList.toggle('active', s.dataset.step === name));
  $$('.stage-steps li').forEach((li) => li.classList.toggle('on', li.dataset.for === name));
  $('.stage-progress i').style.setProperty('--p', String((STEPS.indexOf(name) + 1) / STEPS.length));
  if (name === 'stock') { applyTheme(STOCK); syncRadios(null); layout = 'float'; order = ['terminal', 'notes', 'music']; placeWindows(); }
  if (name === 'template' && THEMES[current]) { pickTheme(current); }
  if (name === 'agent') {
    if (agentLook) { applyTheme(agentLook.theme); layout = agentLook.layout; order = [...agentLook.order]; placeWindows(); syncRadios(Object.keys(THEMES).find((k) => THEMES[k] === agentLook.theme) || null); }
    else if (!story.touched.agent) { // first visit: show the agent at work once, if the reader stays on this step
      setTimeout(() => { if (story.step === 'agent' && !story.touched.agent && !agentLook) { story.touched.agent = true; send(T('Warm sunset in columns, music in front'), 'Warm sunset in columns, music in front'); } }, 600);
    }
  }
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
  const add = (role, html) => { const li = document.createElement('li'); li.className = `msg ${role}`; li.innerHTML = html; alog.append(li); alog.scrollTop = alog.scrollHeight; return li; };
  const STOP = new Set('the and you your are for with can how what does this that have about from will just its into there them they who why when which che come cosa con dei del della delle gli per sono una uno non più sul sulla nel nella tuo tuoi tua mio miei mia alla dal dalla'.split(' '));
  const keys = (s) => (s.toLowerCase().match(/\p{L}{3,}/gu) || []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 5)); // 5-letter stems: "templates" meets "template"
  const faq = $$('.faq-list details').map((d) => { const q = $('summary', d).textContent, a = $('p', d).textContent; return { q, a, kq: new Set(keys(q)), ka: new Set(keys(a)) }; });
  const faqA = (i) => esc((faq[i]?.a || '').replace(/^(Yes|Sì)\.\s*/, '')); // answers that open with "Yes." read oddly out of their question
  const names = Object.values(THEMES).map((t) => t.name);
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
    return top >= 2 ? esc(best.a) : T("I don't know that one yet. Try asking about templates, the agent, your data or the price. For anything else, the team answers in the Discord.");
  }
  let busy = false;
  function send(text) {
    text = text.trim().slice(0, 200);
    if (!text || busy) return false;
    busy = true; add('user', esc(text));
    const typing = add('ai typing', TYPING);
    setTimeout(() => { typing.remove(); add('ai', answer(text)); busy = false; cloudFx?.nod(); }, RM() ? 120 : 450);
    return true;
  }
  $('#ap-chips').innerHTML = ['Are the templates free?', 'Is the agent real?', 'Where is my data?'].map((c) => `<button type="button">${T(c)}</button>`).join('');
  $('#ap-chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) send(b.textContent); });
  $('#ap-form').addEventListener('submit', (e) => { e.preventDefault(); if (send(input.value)) input.value = ''; }); // keep the text if a reply is still coming

  const api = { onChange: null, isOpen: () => panel.classList.contains('is-open') };
  api.toggle = (open = !api.isOpen()) => {
    if (open === api.isOpen()) return;
    panel.classList.toggle('is-open', open); dock.setAttribute('aria-expanded', String(open));
    if (open) dock.classList.remove('is-tucked');
    if (open) { cloudFx?.hop(); if (!alog.children.length) add('ai', T("Hi, I'm the {brand} cloud. Ask me anything about the app.", { brand: esc(BRAND) })); setTimeout(() => input.focus({ preventScroll: true }), 80); }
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
   click, and at the end the page shrinks into a screen you can dress yourself.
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
    float a = atan(q.y, q.x), n = float(i), w = min(c.z * .05, 13.) * (1. - c.w) * smoothstep(20., 110., c.z); // small ones are round
    float e = length(q) - c.z - w * (sin(a * 3. + T * 1.7 + n) + .7 * sin(a * 5. - T * 2.3 + n * 2.) + .3 * sin(a * 9. + T * 1.3));
    float k = min(46., c.z * .7), h = max(k - abs(d - e), 0.) / k; d = min(d, e) - h * h * k * .25;
  }
  return d;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, S.y * R - gl_FragCoord.y) / R, off = vec2(0.); float lit = 0.;
  for (int i = 0; i < 6; i++) { // rings behind the pointer
    if (P[i].z <= 0.) continue;
    vec2 q = p - P[i].xy; float l = length(q), d = l - (1. - P[i].z) * 170.; if (abs(d) > 70.) continue;
    float w = sin(d * .15) * exp(-d * d / 700.) * P[i].z * P[i].z * P[i].w; off += q / max(l, 1.) * w * 9.; lit += w * .07;
  }
  if (M < .5) { o = vec4(texture(A, (p + off) / S).rgb + lit, 1.); return; }
  float d = drops(p); vec2 n = vec2(dFdx(d), -dFdy(d)); n /= max(length(n), 1e-4);
  vec3 a = texture(A, (p + off + n * 10. * exp(-max(d, 0.) / 16.)) / S).rgb + lit;
  a *= 1. - .34 * exp(-max(d, 0.) / 20.) * (.55 + .45 * dot(n, vec2(.45, .89))); // its shadow on the old desktop
  float w = min(max(D[0].z * .62, 10.), 44.), e = 1. - clamp(-d / w, 0., 1.), wave = sin(d * .085) * exp(d / 130.) * smoothstep(0., -w, d);
  vec2 whole = S * .5 + (p - D[0].xy) / D[0].z * S.y * .62; // the whole desktop, seen inside the drop
  vec2 at = mix(p, whole, K) - n * e * e * w * 1.1 + n * wave * 9. * M + off;
  vec3 b = texture(B, clamp(at / S, .002, .998)).rgb + lit + wave * .05 * M;
  float l = dot(n, normalize(vec2(-.5, -.86))), rim = e * e * M;
  b += rim * (pow(max(l, 0.), 3.) * .75 + max(-l, 0.) * .22) - rim * (1. - abs(l)) * .1;
  if (K > .01) { vec2 g = (p - D[0].xy) / D[0].z - vec2(-.34, -.36); b += K * .85 * smoothstep(.2, .1, length(g * vec2(1., 1.5))); } // the window's reflection
  o = vec4(mix(a, b, smoothstep(.8, -.8, d * R)), 1.);
}`;
(() => {
  const run = $('.hero-run'), pin = $('.hero-pin'), desk = $('.desk'), worlds = $('.worlds'), copy = $('.desk-copy'), acts = $('.desk-acts'), rider = $('.hero-cloud'), tryOn = $('.hero-try'), picker = $('.hs-picker'), nav = $('.nav');
  if (!run || !desk || !THEMES.cumulus) return;
  const TOUR = ['cumulus', 'midnight-city', 'lofi-room', 'ink-paper'].filter((id) => THEMES[id]), SHARP = new Set(TOUR); // SHARP: those with a picture for a whole screen (assets/big-*.webp)
  const first = $('.say', copy), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const canvas = document.createElement('canvas');
  let gl = RM() || innerHeight < 480 ? null : canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  let calm = !gl; // less motion asked for, a phone held sideways (too low for the show), or no graphics: the finished desktop, and nothing moves
  const time = () => new Date().toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  const src = (id) => (SHARP.has(id) && desk.clientWidth * devicePixelRatio > 1280 ? `/assets/big-${id}.webp` : THEMES[id].wall);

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
    const bg = document.createElement('div'), t = THEMES[id]; bg.className = 'world'; bg.dataset.look = id || 'stock';
    bg.innerHTML = `${t && calm ? '<img alt="" decoding="async">' : ''}<span class="w-time bit">${time()}<small>${TODAY}</small></span><span class="w-dock bit">${'<i class="bit"></i>'.repeat(5)}</span>`;
    if (t) { bg.style.setProperty('--win', t.win); bg.style.setProperty('--acc', t.accent); bg.style.setProperty('--txt', t.text); }
    const say = first.cloneNode(true), p = document.createElement('p'), h = $('h1', say); p.className = 'big'; p.innerHTML = h.innerHTML; h.replaceWith(p); say.className = 'say'; say.setAttribute('aria-hidden', 'true'); // a picture of the words; the real ones stay for screen readers (.sr)
    say.dataset.look = id || 'stock'; split(p, true); split($('.lede', say), false);
    worlds.append(bg); copy.append(say);
    const w = { id, bg, say, bits: [...$$('.bit', bg), ...$$('.bit', say)].map((el) => ({ el, x: 0, y: 0, on: false })), on: true, im: calm ? $('img', bg) : t ? new Image() : null,
      load() { if (w.im && !w.im.src) w.im.src = src(id); return w.im ? w.im.decode().catch(() => { w.lost = true; }).then(() => paint(w)) : Promise.resolve(paint(w)); }, drop() { w.dead = true; bg.remove(); say.remove(); if (w.tex) gl?.deleteTexture(w.tex); } };
    return w;
  }
  const seen = (w, on) => { if (w.on !== on) { w.on = on; w.bg.style.visibility = w.say.style.visibility = on ? 'visible' : 'hidden'; } };
  const lift = (w, test) => { for (const b of w.bits) { const on = test(b); if (b.on !== on) { b.on = on; b.el.classList.toggle('on', on); } } };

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
    c.fillStyle = w.id ? THEMES[w.id].win : '#5f6e84'; c.fillRect(0, 0, cw, ch); // a picture that never came leaves the template's own colour, so its words stay readable
    if (w.im && !w.lost) { const s = Math.max(cw / w.im.naturalWidth, ch / w.im.naturalHeight), iw = w.im.naturalWidth * s, ih = w.im.naturalHeight * s; c.drawImage(w.im, (cw - iw) * (parseFloat(cs.getPropertyValue('--focus')) || 50) / 100, (ch - ih) / 2, iw, ih); }

    const shade = cs.getPropertyValue('--shade'), deg = shade.match(/([\d.]+)deg/); // the same gradient the calm version gets from the stylesheet
    if (deg) { const a = deg[1] * Math.PI / 180, l = (Math.abs(cw * Math.sin(a)) + Math.abs(ch * Math.cos(a))) / 2, g = c.createLinearGradient(cw / 2 - Math.sin(a) * l, ch / 2 + Math.cos(a) * l, cw / 2 + Math.sin(a) * l, ch / 2 - Math.cos(a) * l);
      for (const [, colour, from, to] of shade.matchAll(/(rgba?\([^)]+\))\s*([\d.]+)%?(?:\s+([\d.]+)%)?/g)) { g.addColorStop(from / 100, colour); if (to) g.addColorStop(to / 100, colour); } c.fillStyle = g; c.fillRect(0, 0, cw, ch); }
    w.tex ??= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, w.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); kick();
  }
  const D = new Float32Array(28), P = new Float32Array(24); // drops: x, y, radius, tail; pointer rings: x, y, life, strength

  const cumulus = world('cumulus'), stock = world(null), stack = [stock, cumulus, ...(calm ? [] : TOUR.slice(1).map(world))];
  for (const b of stock.bits) { b.on = true; b.el.classList.add('on', 'now'); } // already there: nothing to animate
  first.className = 'sr'; desk.classList.add('is-live');

  // the bar on top wears the template too, until the page turns white again
  let worn = null;
  const wear = (id) => { if (worn === id) return; worn = id; const t = THEMES[id]; nav.classList.toggle('is-worn', !!t);
    for (const [k, v] of [['--nav-bg', t?.win], ['--nav-ink', t?.text]]) t ? nav.style.setProperty(k, v) : nav.style.removeProperty(k); };

  /* pills: eight templates to try on */
  let shown = 'cumulus', over = null, next = null; // someone asked for a template. over: on its way down; next: waiting for its picture or its turn
  const pills = Object.keys(THEMES).map((id) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hs-pick'; b.dataset.id = id;
    b.innerHTML = `<i style="background-image:url(${THEMES[id].wall.replace('/wall-', '/thumb-')})"></i>`; b.append(THEMES[id].name);
    b.addEventListener('click', () => pick(id)); picker.append(b); return b;
  });
  const mark = (id) => { if (shown === id && pills[0].hasAttribute('aria-pressed')) return; shown = id; pills.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); };

  /* geometry, measured once per size */
  const fromTop = 92; let seg = 1, small = 0.7, wide = true, cloud = 200, rest = { x: 0, y: 0 }, start = 0, tall = 0;
  const locate = (ws) => { const box = desk.getBoundingClientRect(), s = box.width / W; desk.classList.add('is-measured'); // where each bit is, without its bobbing
    for (const w of ws) for (const b of w.bits) { const r = b.el.getBoundingClientRect(); b.x = (r.left + r.width / 2 - box.left) / s; b.y = (r.top + r.height / 2 - box.top) / s; } desk.classList.remove('is-measured'); };
  const all = () => [...stack, over?.w, next?.w].filter(Boolean);
  function measure(again) {
    const same = W === desk.clientWidth && H === desk.clientHeight; if (same && !again) return; // a phone's address bar sliding away is no new size
    W = desk.clientWidth; H = desk.clientHeight; wide = W > 820; cloud = rider.offsetWidth; seg = pin.clientHeight * 0.75; start = run.getBoundingClientRect().top + scrollY; tall = run.offsetHeight;
    small = Math.min(0.86, (H - fromTop - tryOn.offsetHeight - 52) / H);
    rest = wide ? { x: Math.min(W - cloud * 0.62, W * 0.79), y: Math.max(fromTop + cloud * 0.42, H * 0.36) } : { x: W - cloud * 0.52, y: Math.min(H - cloud * 0.9, Math.max(H * 0.68, copy.offsetTop + copy.offsetHeight + cloud * 0.42)) };
    locate(all()); if (same) return;
    res = Math.min(devicePixelRatio, 2, Math.sqrt(2.2e6 / (W * H))); // never more than about 2 million dots, so a small laptop keeps up
    for (const w of all()) if (w.tex || !w.id) paint(w);
  }

  /* one drop's life, f 0..1: it grows under him, falls, hits, and floods the screen; what splashes off lands further out */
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
  const wet = (x, y) => { for (let i = 0; i < 28; i += 4) if (D[i + 2] > 30 && Math.hypot(x - D[i], y - D[i + 1]) < D[i + 2] - 6) return true; return false; };
  // where the drops land: beside the words, or under them on a phone, so you see them hit
  const spot = (i) => { const [x, y] = (wide ? [[0.57, 0.6], [0.6, 0.42], [0.62, 0.74], [0.55, 0.52]] : [[0.36, 0.8], [0.5, 0.86], [0.3, 0.76], [0.44, 0.82]])[i % 4]; return { x: x * W, y: y * H }; };

  function draw(a, b, f, to, q, now) { // a is being covered by b. q: how far the page has shrunk into a screen
    const moving = f > 0 && f < 1, top = f >= 1 ? b : a, K = moving ? water(f, to) : 0;
    for (const w of [...stack, over?.w]) if (w) seen(w, moving ? w === a || w === b : w === top);
    if (moving) { const flood = f > HIT; lift(a, (t) => !flood || !wet(t.x, t.y)); lift(b, (t) => flood && wet(t.x, t.y)); } else lift(top, () => true);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.tex ?? null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, (moving ? a : top).tex ?? null);
    const dots = res * (moving ? thrift : 1), cw = Math.round(W * dots), ch = Math.round(H * dots); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    gl.viewport(0, 0, cw, ch); gl.uniform2f(U.S, W, H); gl.uniform1f(U.R, dots); gl.uniform1f(U.T, now / 1000); gl.uniform1f(U.K, K); gl.uniform1f(U.M, moving ? 1 : 0); gl.uniform4fv(U.D, D); gl.uniform4fv(U.P, P); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the bar changes when the water reaches its middle
    const on = moving ? (f > HIT && wet(W / 2, 44) ? b : a) : top; wear(q > 0.35 ? null : on.id); if (on.id) mark(on.id); run.style.background = q ? '' : THEMES[on.id]?.win ?? ''; // what shows under the screen when a phone's address bar slides away
    // the page turns out to be a desktop on a screen
    const e = ease(q), s = 1 - (1 - small) * e;
    desk.style.transform = q ? `translateY(${fromTop * e}px) scale(${s})` : ''; desk.style.setProperty('--q', e.toFixed(3));
    tryOn.style.transform = `translateY(${((1 - e) * 60).toFixed(1)}%)`; tryOn.style.opacity = clamp(q * 2 - 0.6, 0.001); /* never quite 0: the pills get drawn while nobody waits for them */ tryOn.style.pointerEvents = q > 0.7 ? 'auto' : 'none';
    const gone = q > 0.25; acts.style.opacity = clamp(1 - q * 4); if (acts.inert !== gone) acts.inert = gone;
    // the cloud: he draws himself together, lets go, and springs back
    const p = moving ? f : 0, sq = p < GROW ? ease(p / GROW) * 0.13 : Math.exp(-(p - GROW) * 9) * Math.cos((p - GROW) * 34) * 0.13 * (p > 0 ? 1 : 0), hop = p > GROW ? Math.exp(-(p - GROW) * 7) * Math.sin(Math.min(Math.PI, (p - GROW) * 12)) * cloud * 0.16 : 0;
    const c = 1 - (wide ? 0.25 : 0.4) * e; rider.style.transform = `translate3d(${(W / 2 + (rest.x - W / 2) * s - cloud / 2).toFixed(1)}px, ${(fromTop * e + rest.y * s - cloud / 2 - hop).toFixed(1)}px, 0) scale(${((1 + sq) * c).toFixed(3)}, ${((1 - sq) * c).toFixed(3)})`;
  }

  /* where we are: 0 is the plain desktop, 1 the first template, and scrolling asks for the ones after it. A drop always finishes its fall */
  const N = stack.length - 2; let started = false, pos = 0, v = 0, raf = 0, before = 0;
  const goal = () => clamp((scrollY - start) / seg, 0, N + 1);
  const due = () => { const n = started ? 1 + Math.floor(Math.min(N, goal() + 0.72)) : 0, dry = stack.findIndex((w, i) => i <= n && !w.tex); return dry > 0 ? Math.max(dry - 1, Math.floor(pos)) : n; }; // never onto a template whose picture is still on its way
  function frame(now) {
    raf = 0; if (calm) return; const gap = now - before, dt = Math.min(50, gap || 16); before = now; let busy = false;
    if (over || pos % 1) { late = late * 0.9 + (gap > 24 && gap < 400 ? 0.1 : 0); if (late > 0.6 && thrift > 0.45) { thrift *= 0.75; late = 0; } }
    const to = goal(), want = due(); v += (to - v) * (1 - Math.exp(-dt / 75)); if (Math.abs(to - v) < 0.0008) v = to; else busy = true;
    const q = clamp((v - N) / 0.85);
    for (let i = 2; i < 24; i += 4) if (P[i] > 0) { P[i] = Math.max(0, P[i] - dt / 1100); busy = true; }
    if (over) {
      const i = over.i; over.t = Math.min(1, over.t + dt / (want === over.want ? 1500 : 500)); draw(stack[i], over.w, over.t, over.to, q, now); busy = true;
      if (over.t >= 1) { const w = over.w; stack[i].drop(); stack[i] = w; over = null; }
    } else if (started && pos === want && next?.ready) { // one that was asked for while something else was falling goes as soon as that is done
      const { w, to: at } = next; next = null; busy = true; if (w.id === stack[pos].id) w.drop(); else { locate([w]); over = { w, t: 0, i: pos, want, to: at ?? spot(Math.floor(Math.random() * 4)) }; }
    } else {
      if (pos !== want) { const left = Math.abs(want - pos), step = dt / 1700 * Math.max(1, left * 1.6); pos = pos < want ? Math.min(want, pos + step) : Math.max(want, pos - step); busy = true; }
      if (pos !== 1 || to > 0.25) tell(false); else if (!hint.dataset.said) { hint.dataset.said = 1; setTimeout(() => tell(pos === 1 && !over), 1100); }
      const k = Math.min(N, Math.floor(pos)); draw(stack[k], stack[k + 1], pos - k, spot(k), q, now);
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

  mark('cumulus');
  if (calm) { still(); return; }
  run.classList.add('is-run'); worlds.prepend(canvas); rider.append(hint); if (!wake()) { still(); return; } measure(); paint(stock); dispatchEvent(new Event('resize')); // the opening is tall now: the cloud's script looks again where he belongs
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); prog = null; setTimeout(() => { if (!prog && !calm) still(); }, 2000); });
  canvas.addEventListener('webglcontextrestored', () => { if (calm) return; if (!wake()) { still(); return; } for (const w of all()) { w.tex = null; paint(w); } });
  addEventListener('resize', () => { if (calm) return; if (innerHeight < 480 && screen.orientation?.type.startsWith('landscape')) { still(); return; } measure(); kick(); }); document.fonts?.ready.then(() => { if (!calm) { measure(true); kick(); } });
  addEventListener('scroll', () => { if (scrollY < start + tall || v < N + 1) kick(); }, { passive: true }); // further down the page there is nothing to draw
  // the desktop is water: moving over it leaves rings, and a click makes a drop fall right there
  let last = { x: 0, y: 0 }, slot = 0; const point = (e) => { const b = desk.getBoundingClientRect(), s = b.width / W; return { x: (e.clientX - b.left) / s, y: (e.clientY - b.top) / s }; };
  const ring = (p, power) => { P.set([p.x, p.y, 1, power], slot * 4); slot = (slot + 1) % 6; kick(); };
  desk.addEventListener('pointermove', (e) => { if (calm) return; const p = point(e); if (Math.hypot(p.x - last.x, p.y - last.y) > 90) { last = p; ring(p, 0.55); } }, { passive: true });
  desk.addEventListener('click', (e) => {
    if (calm || e.target.closest('a, button, .os-line')) return;
    const p = point(e), here = new Set([...stack, over?.w].map((w) => w?.id)), ids = Object.keys(THEMES), at = ids.indexOf(over?.w.id ?? shown), order = [...ids.slice(at + 1), ...ids.slice(0, at)]; ring(p, 1.4); tell(false); hint.dataset.said = 1; pick(order.find((id) => !here.has(id)) ?? order[0], p);
  });
  // someone tabbing to the pills gets taken to where they show
  picker.addEventListener('focusin', () => { if (!calm && goal() < N + 0.9) scrollTo({ top: start + seg * (N + 1), behavior: 'instant' }); });
  const others = () => Promise.all(stack.slice(2).map((w) => w.load()));
  if (goal() > 0) { v = goal(); Promise.all([cumulus.load(), others()]).then(() => { started = true; pos = due(); kick(); }); kick(); return; } // a reload further down: no show, just the right desktop
  kick();
  // the plain desktop stands for a moment, so you see what changes
  Promise.all([cumulus.load(), new Promise((r) => setTimeout(r, 650))]).then(() => { started = true; for (const b of stock.bits) b.el.classList.remove('now'); kick(); });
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

/* ---------- you can always go back: a small desktop whose button does what Put my old look back does in the app ---------- */
(() => {
  const box = $('.back-screen'), btn = $('.back-btn'), t = THEMES['midnight-city'];
  if (!box || !btn || !t) return;
  box.innerHTML = thumb(STOCK) + thumb(t, t.wall);
  btn.addEventListener('click', () => {
    const old = box.classList.toggle('is-old');
    btn.textContent = old ? T('Apply {name} again', { name: t.name }) : T('Put my old look back');
  });
})();

/* ---------- cursor: the pointer itself is a small glass cloud ----------
   It sits centred on the pointer (the click lands where the cloud is); it leans and looks the way you move,
   grows a little and squints over anything clickable, squishes while pressed and puffs on click, and leaves a soft cloud trail.
   Mouse and trackpad only; touch, pens and reduced motion keep the system cursor. Text fields keep the I-beam. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || RM()) return;
  const HOT = 'a, button, summary, label, select, [role="radio"], .agent-dock', TEXT = 'input, textarea, [contenteditable="true"]';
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
    if (text) return;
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
