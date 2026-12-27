// Pre-registering: pick two presents, sign in, and get a number. The desk in the middle puts the theme on, and the cursor you picked lives on it.
// The account part is the app's own (desktop/src/verse/early.ts, built to /verse/app/early.js); it loads when someone wants it.
import { THEMES, CURSORS } from '/opening/presents.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], T = (en, v = {}) => (window.OPENING_WORDS?.[en] ?? en).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const still = matchMedia('(prefers-reduced-motion: reduce)'), box = $('#early'), desk = $('.desk'), join = $('.join'), said = $('.said', join), inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|Line\/|Snapchat/i.test(navigator.userAgent);
const read = (where, key) => { try { return JSON.parse(where[key] ?? 'null'); } catch { return null; } }, write = (where, key, v) => { try { where[key] = JSON.stringify(v); } catch { /* a private window */ } };
const KEEP = 'qloudui-early', q = new URLSearchParams(location.search), known = (l, id) => l.some((x) => x[0] === id), nameIn = (l, id) => l.find((x) => x[0] === id)[1];
const past = read(localStorage, KEEP), here = read(sessionStorage, KEEP) ?? past ?? {};
const pick = { theme: known(THEMES, here.theme) ? here.theme : 'attic-rain', cursor: known(CURSORS, here.cursor) ? here.cursor : 'liquid-chrome' };
let place = past?.number && known(THEMES, past.theme) && known(CURSORS, past.cursor) ? past : null; // the number you got, kept in this browser

/* ---------- the two trays ---------- */
const cell = (i) => `background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * (100 / 3)}%`, tray = (kind, list, face) => { $(`.tray-${kind}`).innerHTML = list.map(([id, name], i) => `<label class="tile"><input class="sr" type="radio" name="${kind}" value="${id}"${pick[kind] === id ? ' checked' : ''}>${face(id, i)}<span>${name}</span></label>`).join(''); };
tray('theme', THEMES, (id) => `<img src="/opening/gifts/small/${id}.webp" alt="" width="640" height="360" loading="lazy" decoding="async" draggable="false">`);
tray('cursor', CURSORS, (id, i) => `<i class="face" style="${cell(i)}"></i>`);
box.addEventListener('change', (e) => { const { name, value } = e.target; if (!(name in pick)) return; pick[name] = value; write(sessionStorage, KEEP, pick); name === 'theme' ? wear() : hold(); names(); });
const FEEL = { 'attic-rain': T('Rain on the roof, and nowhere you need to be.'), 'garden-day': T('A garden that’s already awake when you sit down.'), 'pixel-night': T('For everyone who’s still up.'), 'seaside-stop': T('The sea is one stop away, all year.'), 'blue-hour': T('That quiet hour before anyone writes to you.'), 'lantern-ferry': T('A small light for the evenings you work late.') };
const names = () => { $('.picked').textContent = T('{theme} and {cursor}', { theme: nameIn(THEMES, pick.theme), cursor: nameIn(CURSORS, pick.cursor) }); $('.feel').textContent = FEEL[pick.theme] ?? T('Waiting for you on the first morning of 2027.'); };

// a row you can throw: the mouse drags it, a finger scrolls it as any row
for (const row of $$('.tray')) {
  let x = 0, v = 0, moved = 0, on = false, glide = 0;
  row.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; cancelAnimationFrame(glide); on = true; x = e.clientX; v = moved = 0; });
  addEventListener('pointermove', (e) => { if (!on) return; const d = e.clientX - x; x = e.clientX; moved += Math.abs(d); v = v * 0.6 + d * 0.4; if (moved > 5) { row.classList.add('is-thrown'); row.scrollLeft -= d; } });
  addEventListener('pointerup', () => { if (!on) return; on = false; const go = () => { v *= 0.94; row.scrollLeft -= v; glide = Math.abs(v) > 0.4 ? requestAnimationFrame(go) : 0; }; if (moved > 5 && !still.matches) go(); setTimeout(() => row.classList.remove('is-thrown')); });
  row.addEventListener('click', (e) => { if (moved > 5) { e.preventDefault(); moved = 0; } }, true); // it was thrown, not pressed
  row.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) e.target.closest('.tile').scrollIntoView({ block: 'nearest', inline: 'center', behavior: still.matches ? 'auto' : 'smooth' }); });
}

/* ---------- the desk: your cursor wanders over your theme, and opens the next one where it points ---------- */
const spot = { x: 0.5, y: 0.5, vx: 0, vy: 0 }, arrow = $('.desk-cursor'); let aim = { x: 0.62, y: 0.4 }, until = 0, seen = false, frame = 0, before = 0, live = null, stop = () => {};
function wear(first) {
  const im = new Image(); im.alt = ''; im.src = `/opening/gifts/${pick.theme}.webp`; const from = `${spot.x * 100}% ${spot.y * 100}%`;
  im.decode().catch(() => {}).then(() => { if (!im.src.includes(pick.theme)) return; $('.desk-on').append(im); const old = $$('.desk-on img').slice(0, -1); if (!still.matches && !first) { im.animate([{ clipPath: `circle(0% at ${from})` }, { clipPath: `circle(8% at ${from})`, offset: 0.2, easing: 'cubic-bezier(.5,0,.3,1)' }, { clipPath: `circle(130% at ${from})` }], { duration: 900 }); arrow.firstElementChild?.animate([{ scale: 1 }, { scale: 0.8, offset: 0.2 }, { scale: 1 }], { duration: 420, easing: 'ease-out' }); } setTimeout(() => old.forEach((o) => o.remove()), first || still.matches ? 0 : 950); });
}
async function hold() { // the pack as it plays on Windows, drawn by the app's own code
  live ??= import('/verse/app/cursors.js').catch(() => null); const m = await live, id = pick.cursor; if (!m) return; stop();
  arrow.innerHTML = '<canvas data-shape="arrow"></canvas>'; const off = m.liven(arrow, id), mouse = m.liven(desk, id); stop = () => { off(); mouse(); desk.style.cursor = ''; };
  if (!still.matches) arrow.firstElementChild.animate([{ transform: 'scale(0.2) rotate(-40deg)' }, { transform: 'scale(1.16) rotate(8deg)', offset: 0.55 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
}
function walk(t) {
  frame = 0; const dt = Math.min(0.05, (t - before) / 1000 || 0.016); before = t;
  if (t > until) { aim = { x: 0.14 + Math.random() * 0.7, y: 0.16 + Math.random() * 0.58 }; until = t + 1500 + Math.random() * 1700; }
  for (const k of ['x', 'y']) { const w = `v${k}`; spot[w] += ((aim[k] - spot[k]) * 26 - spot[w] * 8.4) * dt; spot[k] += spot[w] * dt; }
  arrow.style.transform = `translate(${spot.x * desk.clientWidth}px, ${spot.y * desk.clientHeight}px)`; if (seen && !still.matches) frame = requestAnimationFrame(walk);
}
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !frame) frame = requestAnimationFrame(walk); }).observe(desk);
new IntersectionObserver(([e], me) => { if (e.isIntersecting) { me.disconnect(); wear(true); void hold(); } }, { rootMargin: '700px' }).observe(box);
desk.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') desk.classList.add('is-yours'); }); desk.addEventListener('pointerleave', () => desk.classList.remove('is-yours')); // your own mouse is the pack now, so the other one steps aside
desk.addEventListener('pointermove', (e) => { const b = desk.getBoundingClientRect(); aim = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }; until = performance.now() + 900; });
desk.addEventListener('click', () => { const all = THEMES.map((x) => x[0]), next = all[(all.indexOf(pick.theme) + 1) % all.length], r = $(`.tray-theme input[value="${next}"]`); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); r.closest('.tile').scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });

/* ---------- signing in, and your place ---------- */
let acc = null; const account = async () => (acc ??= await import('/verse/app/early.js')), tell = (s) => { said.textContent = s; }, OOPS = T('That didn’t go through. Try again.');
const midnight = () => new Date(+$('meta[name="opening-at"]')?.content || new Date(2027, 0, 1)).toISOString();
async function finish() { // signed in: the two presents go to the account
  const got = await (await account()).join(`cursor-${pick.cursor}`, pick.theme, midnight()); if (typeof got === 'string') return tell(/over/.test(got) ? T('The countdown is over, so there’s nobody left to be earlier than.') : OOPS), false;
  place = { number: got.number, theme: got.theme, cursor: got.cursor.replace('cursor-', '') }; Object.assign(pick, { theme: place.theme, cursor: place.cursor }); write(localStorage, KEEP, place); try { sessionStorage.removeItem(KEEP); } catch { /* fine */ }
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
    else if (await m.code(input.value)) { mail = input.value.trim(); tell(T('A 6-digit code is on its way to {mail}.', { mail })); label.textContent = T('The 6-digit code'); Object.assign(input, { type: 'text', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, placeholder: '123456', value: '' }); send.textContent = T('Sign in'); input.focus(); }
    else tell(T('The code didn’t go out. Try again in a minute, or use Google or Discord.'));
  } catch { tell(OOPS); } send.removeAttribute('aria-busy');
});

/* ---------- the ticket ---------- */
function ticket(fresh) {
  box.classList.toggle('is-in', !!place); if (!place) return; const n = place.number.toLocaleString(document.documentElement.lang || 'en');
  $('.ticket-n').textContent = T('No. {n}', { n }); $('.ticket-h').textContent = T('They’re waiting for you.'); $('.ticket-no').textContent = T('You’re number {n}.', { n }); $('.ticket-bird').hidden = place.number > 1000; $$('.ticket-things').forEach((el) => { el.textContent = T('{theme} and {cursor}', { theme: nameIn(THEMES, place.theme), cursor: nameIn(CURSORS, place.cursor) }); });
  $('.ticket .face').style = cell(CURSORS.findIndex((x) => x[0] === place.cursor)); $('.ticket-pic').src = `/opening/gifts/small/${place.theme}.webp`; for (const k of ['theme', 'cursor']) { const r = $(`.tray-${k} input[value="${pick[k]}"]`); if (r) r.checked = true; } names();
  if (!fresh) return; const h = $('.ticket-h'); h.tabIndex = -1; h.focus({ preventScroll: true }); $('.ticket').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); $('.hero-early')?.replaceChildren(T('See my presents'));
  if (!still.matches) { $('.ticket').animate([{ transform: 'perspective(1200px) translateY(60px) rotateX(-70deg)', opacity: 0 }, { transform: 'perspective(1200px) translateY(-10px) rotateX(9deg)', opacity: 1, offset: 0.6 }, { transform: 'perspective(1200px)', opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' }); $('.stamp').animate([{ transform: 'rotate(-24deg) scale(2.6)', opacity: 0 }, { transform: 'rotate(-11deg) scale(0.93)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-11deg)', opacity: 1 }], { duration: 420, delay: 620, easing: 'cubic-bezier(.4,0,.9,.5)', fill: 'backwards' }); }
}
const card = $('.ticket'); // it leans to the mouse, like a card in your hand
card.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || still.matches) return; const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; card.style.transform = `perspective(1200px) rotateY(${(x - 0.5) * 9}deg) rotateX(${(0.5 - y) * 9}deg)`; card.style.setProperty('--shine', `${x * 100}% ${y * 100}%`); }); card.addEventListener('pointerleave', () => { card.style.transform = ''; });
$('.again').addEventListener('click', () => { box.classList.remove('is-in'); $('.early-go .btn').textContent = T('Take these two instead'); $('.tray-theme input:checked').focus({ preventScroll: true }); $('.early-in').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); });

names(); if (place) { ticket(); $('.hero-early')?.replaceChildren(T('See my presents')); }
if (q.has('code') || q.has('error')) { // back from Google's or Discord's page
  box.scrollIntoView(); const ok = q.has('code') && (await account().then((m) => m.inside()).catch(() => false)); history.replaceState(null, '', location.pathname === '/verse/' ? '/' : location.pathname);
  if (!ok || !(await finish().catch(() => false))) { join.showModal(); tell(ok ? OOPS : T('The sign-in didn’t go through. Try again.')); }
}
