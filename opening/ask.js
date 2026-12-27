// The three questions and the calendar sheet. Every answer goes off by itself, with nothing that says who gave it.
const $ = (s, r = document) => r.querySelector(s), T = (en, v = {}) => (window.OPENING_WORDS?.[en] ?? en).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m), esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const SAY = { url: '', key: '' }; // the server's address and public key: scripts/build.mjs fills them in
const KEEP = 'qloudui-opening', mem = (() => { try { return JSON.parse(localStorage[KEEP] ?? '{}'); } catch { return {}; } })(), keep = () => { try { localStorage[KEEP] = JSON.stringify(mem); } catch { /* a private window */ } };
const send = async (question, answer) => {
  const r = await fetch(SAY.url ? `${SAY.url}/rest/v1/rpc/opening_say` : '/opening/say', { method: 'POST', headers: { 'content-type': 'application/json', ...(SAY.key ? { apikey: SAY.key } : {}) }, body: JSON.stringify({ question, answer }), keepalive: true });
  if (!r.ok) throw new Error(String(r.status));
};

// the visit is counted like one of the landing page's (landing.js), which this page stands in for
if (SAY.url && /^(www\.)?qloudui\.com$/.test(location.hostname) && !navigator.webdriver) {
  const q = new URLSearchParams(location.search), came = { page: 'home', tag: q.get('from') || q.get('utm_source') || q.get('ref'), site: document.referrer.split('/')[2] || null };
  fetch(`${SAY.url}/rest/v1/rpc/count_visit`, { method: 'POST', headers: { apikey: SAY.key, 'content-type': 'application/json' }, body: JSON.stringify(came), keepalive: true }).catch(() => {});
}

/* the calendar: every person's own midnight, so the times carry no time zone */
const phone = /iPhone|iPad|iPod/.test(navigator.userAgent), mac = /Macintosh/.test(navigator.userAgent), droid = /Android/.test(navigator.userAgent), inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|Line\/|Snapchat/i.test(navigator.userAgent);
const q = (o) => new URLSearchParams(o).toString().replace(/\+/g, '%20'), title = T('QloudUI opens'), more = T('Come in: {url}', { url: 'https://qloudui.com' });
const WAYS = [
  ['google', 'Google Calendar', `https://calendar.google.com/calendar/render?${q({ action: 'TEMPLATE', text: title, dates: '20270101T000000/20270101T003000', details: more, location: 'https://qloudui.com' })}`],
  ['apple', 'Apple Calendar', '/opening/qloudui-new-year.ics'],
  ['outlook', 'Outlook', `https://outlook.live.com/calendar/0/deeplink/compose?${q({ path: '/calendar/action/compose', rru: 'addevent', subject: title, startdt: '2027-01-01T00:00:00', enddt: '2027-01-01T00:30:00', body: more, location: 'https://qloudui.com' })}`],
  ['file', T('Another calendar (.ics file)'), '/opening/qloudui-new-year.ics'],
], first = phone || mac ? 'apple' : droid ? 'google' : '';
const cal = $('#cal'); $('.cal-ways').innerHTML = [...WAYS].sort((a, b) => (b[0] === first) - (a[0] === first)).map(([id, name, href], i) => `<a class="btn ${i ? 'btn-ghost' : ''}" href="${esc(href)}" ${id === 'google' || id === 'outlook' ? 'target="_blank" rel="noopener"' : id === 'file' ? 'download="qloudui-new-year.ics"' : ''}>${name}</a>`).join('');
if (inApp) $('.cal-note').textContent = T('Nothing happening? This app’s own browser blocks calendars. Open qloudui.com in Safari or Chrome and try again.');
cal.addEventListener('click', (e) => { if (e.target.closest('a')) setTimeout(() => cal.hidePopover?.(), 400); });
let opener = null; document.addEventListener('click', (e) => { const b = e.target.closest('[popovertarget="cal"]'); if (b) opener = b; }, true);
cal.addEventListener('toggle', (e) => { if (e.newState !== 'open') return; const top = cal.offsetTop, fits = Math.max(16, Math.min(top, innerHeight - cal.offsetHeight - 16)); if (fits !== top) { cal.style.top = `${fits}px`; cal.style.bottom = 'auto'; } // never past an edge
  $('a', cal).focus({ preventScroll: true }); });
cal.addEventListener('beforetoggle', (e) => { if (e.newState !== 'open' || !opener) return; // it grows out of the button that opened it
  const b = opener.getBoundingClientRect(), w = Math.min(400, innerWidth - 32), x = Math.min(innerWidth - w - 16, Math.max(16, b.left + b.width / 2 - w / 2)), up = b.top > innerHeight / 2; cal.style.left = `${x}px`; cal.style[up ? 'bottom' : 'top'] = `${up ? innerHeight - b.top + 12 : b.bottom + 12}px`; cal.style[up ? 'top' : 'bottom'] = 'auto'; cal.style.setProperty('--from', `${b.left + b.width / 2 - x}px ${up ? '100%' : '0'}`); });

/* the questions */
const LOOKS = [['attic-rain', T('Rain on the roof')], ['garden-day', T('A slow garden')], ['pixel-night', T('Pixel city')], ['seaside-stop', T('The last train to the sea')], ['blue-hour', T('Blue hour')], ['lantern-ferry', T('Lanterns on the river')]];
const card = $('.card'), dots = [...document.querySelectorAll('.dots li')], glass = $('.glassy'), still = matchMedia('(prefers-reduced-motion: reduce)');
const SAVE = `<button class="btn" type="button" popovertarget="cal">${$('.save').innerHTML}</button>`;
function put(id) { // the desktop on the right puts the look on: one drop of it, from the middle
  const im = new Image(); im.alt = ''; im.src = `/opening/look-${id}.webp`; im.decode().catch(() => {}).then(() => { glass.append(im); if (!still.matches) im.animate([{ clipPath: 'circle(0% at 50% 42%)' }, { clipPath: 'circle(9% at 50% 42%)', offset: 0.22, easing: 'cubic-bezier(.5,0,.3,1)' }, { clipPath: 'circle(76% at 50% 42%)' }], { duration: 900 }); const old = [...glass.children].slice(0, -1); setTimeout(() => old.forEach((o) => o.remove()), 950); });
}
function step(n, focus = true) {
  mem.at = n; keep(); dots.forEach((d, i) => d.classList.toggle('is-done', i < n)); card.classList.remove('is-new'); void card.offsetWidth; card.classList.add('is-new'); [one, two, three, thanks][n](); if (focus) { const h = $('h3', card); h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const trouble = T('That didn’t send. Press it again, or skip it.');
async function answer(button, question, text, next) { // on to the next one only when it has really arrived
  if (card.dataset.busy) return; card.dataset.busy = 1; button.setAttribute('aria-busy', 'true');
  try { await send(question, text); next(); } catch { $('.err', card).textContent = trouble; } finally { delete card.dataset.busy; button.removeAttribute('aria-busy'); }
}
const early = () => LOOKS.forEach(([id]) => { new Image().src = `/opening/look-${id}.webp`; }); // on their way before the question comes
new IntersectionObserver(([e], me) => { if (e.isIntersecting) { me.disconnect(); early(); } }, { rootMargin: '500px' }).observe(card);
function one() {
  card.innerHTML = `<h3>${T('Are you really waiting?')}</h3><div class="picks">${[['yes', T('Yes. My desktop needs this.')], ['curious', T('I’m just curious.')], ['friend', T('A friend sent me.')]].map(([id, t]) => `<button class="btn btn-ghost glass" type="button" data-a="${id}">${t}</button>`).join('')}</div><div class="sends"><button class="quiet" type="button" data-skip>${T('Skip this one')}</button></div><p class="err" role="alert"></p>`;
  card.onclick = (e) => { if (e.target.closest('[data-skip]')) return step(1); const b = e.target.closest('[data-a]'); if (b) answer(b, 'waiting', b.dataset.a, () => { mem.waiting = b.dataset.a; step(1); }); };
}
function two() {
  card.innerHTML = `<h3>${T('Which desktop should wake up with you?')}</h3><div class="looks">${LOOKS.map(([id, t]) => `<button class="look-pick" type="button" data-a="${id}" aria-pressed="false"><img src="/opening/look-${id}.webp" alt="" width="1280" height="720" decoding="async">${t}</button>`).join('')}</div><div class="sends"><button class="quiet" type="button" data-skip>${T('Skip this one')}</button></div><p class="err" role="alert"></p>`;
  card.onclick = (e) => { if (e.target.closest('[data-skip]')) return step(2); const b = e.target.closest('[data-a]'); if (!b || card.dataset.busy) return; card.querySelectorAll('[data-a]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); put(b.dataset.a); answer(b, 'look', b.dataset.a, () => { mem.look = b.dataset.a; keep(); setTimeout(() => step(2), still.matches ? 0 : 1100); }); };
}
function three() {
  card.innerHTML = `<h3>${T('What should your desktop do that it can’t today?')}</h3><textarea maxlength="280" aria-label="${T('Your answer')}" placeholder="${T('Change with the weather. Hide on Mondays. Anything.')}"></textarea><div class="sends"><button class="btn" type="button" data-send>${T('Send it')}</button><button class="quiet" type="button" data-skip>${T('Skip this one')}</button><small>280</small></div><p class="err" role="alert"></p>`;
  const box = $('textarea', card), count = $('small', card); box.oninput = () => { count.textContent = 280 - box.value.length; };
  card.onclick = (e) => { if (e.target.closest('[data-skip]')) step(3); const b = e.target.closest('[data-send]'); if (!b) return; const text = box.value.trim(); if (!text) { $('.err', card).textContent = T('Write a few words first, or skip it.'); box.focus(); return; } answer(b, 'wish', text, () => { mem.wish = 1; step(3); }); };
}
function thanks() {
  card.innerHTML = `<h3>${mem.waiting === 'yes' ? T('Then we’ll see you at midnight.') : T('Thank you. See you at midnight.')}</h3><p>${T('Put it in your calendar, so a good party doesn’t make you forget.')}</p><div class="picks">${SAVE}</div>`; card.onclick = null;
}
if (mem.look && LOOKS.some(([id]) => id === mem.look)) put(mem.look);
step(Math.min(3, Math.max(0, +mem.at || 0)), false); card.classList.remove('is-new');
