// Pre-registering: pick two presents, sign in, and get a number. The desk in the middle puts the theme on, and the cursor you picked lives on it.
// The account part is the app's own (desktop/src/verse/early.ts, built to /verse/app/early.js); it loads when someone wants it.
import { THEMES, CURSORS, BEST, CUT } from '/opening/presents.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], T = (en, v = {}) => (window.OPENING_WORDS?.[en] ?? en).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const still = matchMedia('(prefers-reduced-motion: reduce)'), box = $('#early'), desk = $('.desk'), join = $('.join'), said = $('.said', join), inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|Line\/|Snapchat/i.test(navigator.userAgent);
const read = (where, key) => { try { return JSON.parse(where[key] ?? 'null'); } catch { return null; } }, write = (where, key, v) => { try { where[key] = JSON.stringify(v); } catch { /* a private window */ } };
const KEEP = 'qloudui-early', q = new URLSearchParams(location.search), known = (l, id) => l.some((x) => x[0] === id), nameIn = (l, id) => l.find((x) => x[0] === id)[1];
const past = read(localStorage, KEEP), here = read(sessionStorage, KEEP) ?? past ?? {};
const pick = { theme: known(THEMES, here.theme) ? here.theme : 'attic-rain', cursor: known(CURSORS, here.cursor) ? here.cursor : 'liquid-chrome' };
let place = past?.number && known(THEMES, past.theme) && known(CURSORS, past.cursor) ? past : null; // the number you got, kept in this browser

/* ---------- the two rows: one tile of each is open, the one you point at or else the one you picked ---------- */
const cell = (i) => `background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * (100 / 3)}%`, HAND = ['link', 'busy', 'text', 'move'], rows = {};
function tray(kind, list, face) {
  const ids = [...BEST[kind]], row = $(`.tray-${kind}`), mine = [pick[kind], place?.[kind] ?? pick[kind]]; for (const id of mine) if (!ids.includes(id)) ids[ids.findLastIndex((x) => !mine.includes(x))] = id; // picked before there were six: yours stays in the row
  row.innerHTML = ids.map((id, n) => `${n === 3 ? '<i class="tray-break"></i>' : ''}<label class="tile" data-id="${id}"><input class="sr" type="radio" name="${kind}" value="${id}"${pick[kind] === id ? ' checked' : ''}><i class="pic">${face(list.find((x) => x[0] === id))}</i><span>${nameIn(list, id)}</span></label>`).join('');
  const tiles = $$('.tile', row), of = (id) => tiles.find((x) => x.dataset.id === id); let open = null, soon = 0;
  const show = (tile) => { clearTimeout(soon); if (tile === open) return; open?.classList.remove('is-open'); open?.dispatchEvent(new Event('shut')); open = tile; tile.classList.add('is-open'); tile.dispatchEvent(new Event('open')); }, home = () => { clearTimeout(soon); soon = setTimeout(() => show(of(pick[kind]) ?? open), 160); };
  row.addEventListener('pointerover', (e) => { const b = e.pointerType === 'mouse' && e.target.closest('.tile'); if (b) { clearTimeout(soon); soon = setTimeout(() => show(b), 60); } }); row.addEventListener('pointerleave', home); // a mouse on its way across opens nothing
  new IntersectionObserver(([e], me) => { if (!e.isIntersecting) return; me.disconnect(); if (!still.matches) tiles.forEach((x, n) => x.animate([{ transform: 'translateY(46px) rotate(3deg)', opacity: 0 }, { transform: 'translateY(-5px) rotate(-0.6deg)', opacity: 1, offset: 0.62 }, { transform: 'none' }], { duration: 620, delay: n * 55, easing: 'ease-out', fill: 'backwards' })); }).observe(row); // dealt out once, like cards
  rows[kind] = { row, tiles, of, show }; show(of(pick[kind]));
}
tray('theme', THEMES, ([id]) => `<img src="/opening/gifts/small/${id}.webp" alt="" width="640" height="360" loading="lazy" decoding="async" draggable="false" style="--at:${CUT[id] ?? 0.5}">`);
tray('cursor', CURSORS, ([, , a, b]) => `<i class="set" style="--a:${a};--b:${b}"><canvas data-shape="arrow"></canvas></i>`);
for (const tile of rows.theme.tiles) { // the open one is the whole desktop, and it leans away from your mouse a little
  const im = $('img', tile); tile.addEventListener('open', () => { new Image().src = `/opening/gifts/${tile.dataset.id}.webp`; }); // the big one is on its way before you press
  tile.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || still.matches) return; const b = tile.getBoundingClientRect(); im.style.transform = `scale(1.07) translate(${(0.5 - (e.clientX - b.left) / b.width) * 5}%, ${(0.5 - (e.clientY - b.top) / b.height) * 5}%)`; }); tile.addEventListener('pointerleave', () => { im.style.transform = ''; });
}
box.addEventListener('change', (e) => { const { name, value } = e.target; if (!(name in pick)) return; pick[name] = value; write(sessionStorage, KEEP, pick); const r = rows[name], tile = r.of(value); r.show(tile); name === 'theme' ? void wear(tile) : void hold(tile); names(); });
const FEEL = { 'attic-rain': T('Rain on the roof, and nowhere you need to be.'), 'garden-day': T('A garden that’s already awake when you sit down.'), 'pixel-night': T('For everyone who’s still up.'), 'seaside-stop': T('The sea is one stop away, all year.'), 'blue-hour': T('That quiet hour before anyone writes to you.'), 'lantern-ferry': T('A small light for the evenings you work late.') };
const say = (el, s) => { const was = el.textContent; if (was === s) return; el.textContent = s; if (was && !still.matches) el.animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
const names = () => { say($('.picked'), T('{theme} and {cursor}', { theme: nameIn(THEMES, pick.theme), cursor: nameIn(CURSORS, pick.cursor) })); say($('.feel'), FEEL[pick.theme] ?? T('Waiting for you on the first morning of 2027.')); };

/* ---------- the desk: what you pick flies up to it, and your cursor wanders over your theme ---------- */
const spot = { x: 0.5, y: 0.5, vx: 0, vy: 0 }, arrow = $('.desk-cursor'); let aim = { x: 0.62, y: 0.4 }, until = 0, seen = false, frame = 0, before = 0, live = null, stop = () => {}, flight = null, coming = 0;
function fly(tile) { // the tile's own picture grows into the screen
  const f = $('img', tile).cloneNode(), a = $('img', tile).getBoundingClientRect(), b = $('.pic', tile).getBoundingClientRect(), d = desk.getBoundingClientRect(), w = desk.clientWidth, side = (x) => `${Math.max(0, x / a.width) * 100}%`; f.className = 'flight'; f.loading = 'eager';
  f.style.cssText = `left:${desk.clientLeft}px;top:${desk.clientTop}px;width:${w}px;height:${desk.clientHeight}px`; $('.desk-hold').append(f);
  f.animate([{ transform: `translate(${a.left - d.left - desk.clientLeft}px, ${a.top - d.top - desk.clientTop}px) scale(${a.width / w})`, clipPath: `inset(0 ${side(a.right - b.right)} 0 ${side(b.left - a.left)} round 24px)` }, { transform: 'none', clipPath: 'inset(0 0% 0 0% round 13px)' }], { duration: 640, easing: 'cubic-bezier(.3,.9,.25,1)' }); return f;
}
async function wear(from) { // from a tile, from where your cursor points (you pressed the desk), or 'first'
  const id = pick.theme, im = new Image(), tile = from instanceof Element && !still.matches; im.alt = ''; im.src = `/opening/gifts/${id}.webp`; const ready = im.decode().catch(() => { im.src = $('img', rows.theme.of(id)).src; }); flight?.remove(); const f = flight = tile ? fly(from) : null;
  await Promise.all([ready, f?.getAnimations()[0].finished]); if (id !== pick.theme || f !== flight) return; const old = $$('.desk-on img'); $('.desk-on').append(im); f?.remove();
  if (from === 'first' || still.matches || tile) { old.forEach((o) => o.remove()); if (tile) $('.desk-hold').animate([{ transform: 'none' }, { transform: 'scale(1.014)', offset: 0.3 }, { transform: 'scale(0.997)', offset: 0.65 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); return; }
  const at = `${spot.x * 100}% ${spot.y * 100}%`; im.animate([{ clipPath: `circle(0% at ${at})` }, { clipPath: `circle(8% at ${at})`, offset: 0.2, easing: 'cubic-bezier(.5,0,.3,1)' }, { clipPath: `circle(130% at ${at})` }], { duration: 900 }); arrow.firstElementChild?.animate([{ scale: 1 }, { scale: 0.8, offset: 0.2 }, { scale: 1 }], { duration: 420, easing: 'ease-out' }); setTimeout(() => old.forEach((o) => o.remove()), 950);
}
const packs = () => (live ??= import('/verse/app/cursors.js').then((m) => { // the packs as they play on Windows, drawn by the app's own code
  const all = []; for (const x of rows.cursor.tiles) { const id = x.dataset.id, more = document.createElement('i'); m.liven(x, id); more.className = 'more'; more.innerHTML = HAND.map((s, n) => `<canvas data-shape="${s}" style="--i:${n}"></canvas>`).join(''); $('.set', x).append(more); all.push(m.liven(more, id)); let off = x.classList.contains('is-open') ? m.liven(more, id) : null; x.addEventListener('open', () => { off ??= m.liven(more, id); }); x.addEventListener('shut', () => { off?.(); off = null; }); } // the arrow plays all the time and over a tile your mouse is that pack; the other four play while it's open
  setTimeout(() => all.forEach((s) => s()), 900); return m; // one picture of each, so no tile opens empty
}).catch(() => { rows.cursor.tiles.forEach((x) => { $('.set', x).innerHTML = `<i class="face" style="${cell(CURSORS.findIndex((c) => c[0] === x.dataset.id))}"></i>`; }); return null; }));
async function hold(tile) {
  const m = await packs(), id = pick.cursor; if (!m) return; stop();
  arrow.innerHTML = '<canvas data-shape="arrow"></canvas>'; const off = [arrow, desk, rows.theme.row].map((el) => m.liven(el, id)); stop = () => { off.forEach((s) => s()); desk.style.cursor = rows.theme.row.style.cursor = ''; }; if (still.matches) return;
  if (!tile) return void arrow.firstElementChild.animate([{ transform: 'scale(0.2) rotate(-40deg)' }, { transform: 'scale(1.16) rotate(8deg)', offset: 0.55 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
  const c = $('canvas', tile), a = c.getBoundingClientRect(), d = desk.getBoundingClientRect(); Object.assign(spot, { x: (a.left - d.left) / desk.clientWidth, y: (a.top - d.top) / desk.clientHeight, vx: 0, vy: 0 }); aim = { x: 0.46, y: 0.36 }; coming = performance.now() + 900; until = coming + 700; frame ||= requestAnimationFrame(walk); // it jumps out of its tile, and its own spring brings it to the desk
  c.animate([{ scale: 0.2, opacity: 0 }, { scale: 0.2, opacity: 0, offset: 0.35 }, { scale: 1.14, opacity: 1, offset: 0.75 }, { scale: 1, opacity: 1 }], { duration: 760, easing: 'ease-out' }); // and a new one grows where it was
}
function walk(t) {
  frame = 0; const dt = Math.min(0.05, (t - before) / 1000 || 0.016); before = t;
  if (t > until) { aim = { x: 0.14 + Math.random() * 0.7, y: 0.16 + Math.random() * 0.58 }; until = t + 1500 + Math.random() * 1700; }
  const [pull, slow] = t < coming ? [64, 12.5] : [26, 8.4]; for (const k of ['x', 'y']) { const w = `v${k}`; spot[w] += ((aim[k] - spot[k]) * pull - spot[w] * slow) * dt; spot[k] += spot[w] * dt; }
  arrow.style.transform = `translate(${spot.x * desk.clientWidth}px, ${spot.y * desk.clientHeight}px) rotate(${Math.max(-16, Math.min(16, spot.vx * 15))}deg)`; // it leans the way it goes
  if ((seen || t < coming) && !still.matches) frame = requestAnimationFrame(walk);
}
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !frame) frame = requestAnimationFrame(walk); }).observe(desk);
new IntersectionObserver(([e], me) => { if (e.isIntersecting) { me.disconnect(); void wear('first'); void hold(); } }, { rootMargin: '700px' }).observe(box);
desk.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') desk.classList.add('is-yours'); }); desk.addEventListener('pointerleave', () => desk.classList.remove('is-yours')); // your own mouse is the pack now, so the other one steps aside
desk.addEventListener('pointermove', (e) => { const b = desk.getBoundingClientRect(); aim = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }; until = performance.now() + 900; });
desk.addEventListener('click', () => { const { tiles, of, show } = rows.theme, next = tiles[(tiles.indexOf(of(pick.theme)) + 1) % tiles.length]; $('input', next).checked = true; pick.theme = next.dataset.id; write(sessionStorage, KEEP, pick); show(next); void wear(); names(); });

/* ---------- signing in, and your place ---------- */
let acc = null; const account = async () => (acc ??= await import('/verse/app/early.js')), tell = (s) => { said.textContent = s; }, OOPS = T('That didn’t go through. Try again.');
const midnight = () => new Date(+$('meta[name="opening-at"]')?.content || new Date(2027, 0, 1)).toISOString();
async function finish() { // signed in: the two presents go to the account
  const got = await (await account()).join(`cursor-${pick.cursor}`, pick.theme, midnight()); if (typeof got === 'string') return tell(/over/.test(got) ? T('The countdown is over, so there’s nobody left to be earlier than.') : OOPS), false;
  place = { number: got.number, theme: got.theme, cursor: got.cursor.replace('cursor-', '') }; Object.assign(pick, { theme: place.theme, cursor: place.cursor }); write(localStorage, KEEP, place); try { sessionStorage.removeItem(KEEP); } catch { /* fine */ }
  if (!rows.theme.of(place.theme) || !rows.cursor.of(place.cursor)) return location.reload(), true; // your presents were given already, and they aren't the ones on this page: it opens again with yours
  if (join.open) join.close(); ticket(true); return true;
}
async function go(button) { // signed in already? then it's one press
  button.setAttribute('aria-busy', 'true'); tell(''); let on = false; try { on = await (await account()).inside(); if (on) on = await finish(); } catch { on = false; } button.removeAttribute('aria-busy');
  if (!on && !join.open) { write(sessionStorage, KEEP, pick); join.showModal(); }
}
$('.early-go').addEventListener('click', (e) => { const b = e.target.closest('.btn'); if (b && !b.getAttribute('aria-busy')) void go(b); });
if (inApp) $('.join-app').hidden = false;
if ($('footer a[href="/terms/"]')) $('.join-terms').hidden = false; // the pages exist once their owner's address does (scripts/legal.mjs)
else { box.hidden = true; $('.hero-early').hidden = true; } // no account is asked of anyone while there is no privacy policy to read
join.addEventListener('click', async (e) => {
  if (e.target === join || e.target.closest('.x, .join-later')) return join.close(); const b = e.target.closest('[data-by]'); if (!b) return;
  b.setAttribute('aria-busy', 'true'); tell(''); write(sessionStorage, KEEP, pick); try { const s = await (await account()).by(b.dataset.by); if (s === true) await finish(); else if (!/^Opening/.test(s)) tell(OOPS); } catch { tell(OOPS); } b.removeAttribute('aria-busy');
});
let mail = ''; const form = $('form', join), input = $('input', form), send = $('.btn', form), label = $('label', form);
form.addEventListener('submit', async (e) => {
  e.preventDefault(); if (send.getAttribute('aria-busy')) return; send.setAttribute('aria-busy', 'true'); tell('');
  try {
    const m = await account();
    if (mail) { if (!/^\d{6}$/.test(input.value.trim())) tell(T('The code is 6 digits.')); else if (await m.enter(mail, input.value)) await finish(); else tell(T('That code didn’t work. Ask for a new one.')); }
    else if (!/^\S+@\S+\.\S+$/.test(input.value.trim())) { tell(T('That doesn’t look like an email address.')); input.focus(); }
    else if (await m.code(input.value, form)) { mail = input.value.trim(); tell(T('A 6-digit code is on its way to {mail}.', { mail })); label.textContent = T('The 6-digit code'); Object.assign(input, { type: 'text', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, placeholder: '123456', value: '' }); send.textContent = T('Sign in'); input.focus(); }
    else tell(T('The code didn’t go out. Try again in a minute, or use Google or Discord.'));
  } catch { tell(OOPS); } send.removeAttribute('aria-busy');
});

/* ---------- the ticket ---------- */
function ticket(fresh) {
  box.classList.toggle('is-in', !!place); if (!place) return; const n = place.number.toLocaleString(document.documentElement.lang || 'en');
  $('.ticket-n').textContent = T('No. {n}', { n }); $('.ticket-h').textContent = T('They’re waiting for you.'); $('.ticket-no').textContent = T('You’re number {n}.', { n }); $('.ticket-bird').hidden = place.number > 1000; $$('.ticket-things').forEach((el) => { el.textContent = T('{theme} and {cursor}', { theme: nameIn(THEMES, place.theme), cursor: nameIn(CURSORS, place.cursor) }); });
  $('.ticket .face').style = cell(CURSORS.findIndex((x) => x[0] === place.cursor)); $('.ticket-pic').src = `/opening/gifts/small/${place.theme}.webp`; for (const k of ['theme', 'cursor']) { const x = rows[k].of(pick[k]); if (x) { $('input', x).checked = true; rows[k].show(x); } } names();
  if (!fresh) return; const h = $('.ticket-h'); h.tabIndex = -1; h.focus({ preventScroll: true }); $('.ticket').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); $('.hero-early')?.replaceChildren(T('See my presents'));
  if (!still.matches) { $('.ticket').animate([{ transform: 'perspective(1200px) translateY(60px) rotateX(-70deg)', opacity: 0 }, { transform: 'perspective(1200px) translateY(-10px) rotateX(9deg)', opacity: 1, offset: 0.6 }, { transform: 'perspective(1200px)', opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' }); $('.stamp').animate([{ transform: 'rotate(-24deg) scale(2.6)', opacity: 0 }, { transform: 'rotate(-11deg) scale(0.93)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-11deg)', opacity: 1 }], { duration: 420, delay: 620, easing: 'cubic-bezier(.4,0,.9,.5)', fill: 'backwards' }); }
}
const card = $('.ticket'); // it leans to the mouse, like a card in your hand
card.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || still.matches) return; const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; card.style.transform = `perspective(1200px) rotateY(${(x - 0.5) * 9}deg) rotateX(${(0.5 - y) * 9}deg)`; card.style.setProperty('--shine', `${x * 100}% ${y * 100}%`); }); card.addEventListener('pointerleave', () => { card.style.transform = ''; });
$('.again').addEventListener('click', () => { box.classList.remove('is-in'); void wear('first'); void hold(); $('.early-go .btn').textContent = T('Take these two instead'); $('.tray-theme input:checked').focus({ preventScroll: true }); $('.early-in').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); });

names(); if (place) { ticket(); $('.hero-early')?.replaceChildren(T('See my presents')); }
if (q.has('code') || q.has('error')) { // back from Google's or Discord's page
  box.scrollIntoView(); const ok = q.has('code') && (await account().then((m) => m.inside()).catch(() => false)); history.replaceState(null, '', location.pathname === '/verse/' ? '/' : location.pathname);
  if (!ok || !(await finish().catch(() => false))) { join.showModal(); tell(ok ? OOPS : T('The sign-in didn’t go through. Try again.')); }
}
