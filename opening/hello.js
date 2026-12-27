// The house where midnight comes window by window, and the social links as things you can throw.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], T = (en, v = {}) => (window.OPENING_WORDS?.[en] ?? en).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m), still = matchMedia('(prefers-reduced-motion: reduce)');
const LANG = document.documentElement.lang || 'en', told = (n) => $(`meta[name="opening-${n}"]`)?.content, skew = told('now') ? +told('now') - Date.now() : 0, mine = told('zone') || Intl.DateTimeFormat().resolvedOptions().timeZone;
const { opensAt } = await import('/opening/gate.js'), now = () => Date.now() + skew;

/* ---------- midnight, place by place: every place is a window, dark until its own midnight ---------- */
const PLACES = [['Pacific/Kiritimati', 'Kiritimati'], ['Pacific/Auckland', 'Auckland'], ['Australia/Sydney', 'Sydney'], ['Asia/Tokyo', 'Tokyo'], ['Asia/Dhaka', 'Dhaka'], ['Asia/Dubai', 'Dubai'], ['Europe/Rome', 'Rome'], ['Europe/London', 'London'], ['America/Sao_Paulo', 'São Paulo'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'Los Angeles'], ['Pacific/Honolulu', 'Honolulu']];
const LOOKS = ['attic-rain', 'garden-day', 'pixel-night', 'seaside-stop', 'blue-hour', 'lantern-ferry'], list = $('.places'), slide = $('#slide'), out = $('.slide output');
const all = PLACES.map(([z, name]) => ({ z, name: T(name), at: opensAt(z), you: z === mine })); if (!all.some((p) => p.you) && mine) all.push({ z: mine, name: T(mine.split('/').pop().replace(/_/g, ' ')), at: opensAt(mine), you: true });
all.sort((a, b) => a.at - b.at); if (all.length % 2) all.splice(all.findIndex((p) => !p.you && p.z === 'Asia/Dubai'), 1); // an even number fills the rows
list.replaceChildren(...all.map((p, i) => { const li = document.createElement('li'), b = document.createElement('button'), im = document.createElement('img'), n = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; b.className = 'window'; im.alt = ''; im.loading = 'lazy'; im.src = `/opening/gifts/small/${LOOKS[i % LOOKS.length]}.webp`; im.draggable = false; n.textContent = p.you ? `${p.name}, ${T('you')}` : p.name; b.append(im); b.setAttribute('aria-label', T('Look into {place}', { place: p.name })); li.classList.toggle('is-you', p.you); li.append(b, n, s); Object.assign(p, { li, s }); b.onclick = () => { li.classList.add('is-peek'); clearTimeout(p.t); p.t = setTimeout(() => li.classList.remove('is-peek'), 1600); }; return li; }));
const first = opensAt('Pacific/Kiritimati') - 30 * 60_000, clock = new Intl.DateTimeFormat(LANG, { timeZone: mine, day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); let held = null; // the moment the slider stands at, or null: now
function night() {
  const t = held ?? now();
  for (const p of all) { const m = Math.ceil((p.at - t) / 60_000), h = Math.floor(m / 60), open = m <= 0; p.li.classList.toggle('is-open', open); p.s.textContent = open ? T('Open') : h >= 48 ? T('in {d} days {h} h', { d: Math.floor(h / 24), h: h % 24 }) : T('in {h} h {m} min', { h, m: m % 60 }); }
  out.textContent = held === null ? T('Now') : clock.format(t); if (held === null) slide.value = Math.round((t - first) / 60_000); slide.setAttribute('aria-valuetext', out.textContent);
}
slide.addEventListener('input', () => { held = +slide.value ? first + +slide.value * 60_000 : null; night(); }); night(); setInterval(() => { if (held === null) night(); }, 30_000);

/* ---------- the balls: real links in a row; with motion they fall, roll and can be thrown ---------- */
const yard = $('.balls'), balls = $$('a', yard).map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, a: 0, r: 40, on: false })); let W = 0, H = 0, run = 0, last = 0, seen = false, rest = 0, wet = 0;
const size = () => { W = yard.clientWidth; H = yard.clientHeight; for (const b of balls) b.r = b.el.offsetWidth / 2; };
function step(t) {
  run = 0; const dt = Math.min(0.032, (t - last) / 1000 || 0.016) / 2; last = t; let busy = 0;
  for (let k = 0; k < 2; k++) {
    for (const b of balls) { if (b.on) continue; b.vy += 1900 * dt; b.vx *= 1 - 0.35 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.62; } else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.62; }
      if (b.y > H - b.r) { b.y = H - b.r; b.vy = Math.abs(b.vy) > 60 ? -Math.abs(b.vy) * 0.5 : 0; b.vx *= 1 - 1.6 * dt; } }
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, over = a.r + b.r - d; if (over <= 0) continue; const nx = dx / d, ny = dy / d, wa = a.on ? 0 : b.on ? 1 : 0.5, wb = 1 - wa; a.x -= nx * over * wa; a.y -= ny * over * wa; b.x += nx * over * wb; b.y += ny * over * wb; const hit = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (hit < 0) { const p = hit * (hit < -60 ? 1.45 : 1); a.vx += p * nx * wa; a.vy += p * ny * wa; b.vx -= p * nx * wb; b.vy -= p * ny * wb; } }
  }
  for (const b of balls) { b.x = Math.min(W - b.r, Math.max(b.r, b.x)); b.y = Math.min(H - b.r, b.y); b.a += (b.vx / b.r) * dt * 2; const up = Math.round(b.a / 6.2832) * 6.2832; if (Math.abs(b.vx) < 90) b.a += (up - b.a) * Math.min(1, dt * 9); // a logo comes to rest the right way up
    b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px)`; b.el.firstElementChild.style.transform = `rotate(${b.a}rad)`; busy = Math.max(busy, b.on ? 99 : Math.hypot(b.vx, b.vy)); }
  rest = busy < 14 ? rest + 1 : 0; if (seen && rest < 70) run = requestAnimationFrame(step); // lying still costs nothing
}
const wake = () => { rest = 0; if (!run && seen) { last = performance.now(); run = requestAnimationFrame(step); } };
function start() {
  yard.classList.add('is-loose'); size(); balls.forEach((b, i) => { b.x = b.r + ((i * 0.618) % 1) * (W - 2 * b.r); b.y = -b.r * (1.5 + i * 1.7); b.vx = (i % 2 ? 1 : -1) * 70; b.a = i; }); addEventListener('resize', () => { size(); wake(); });
  yard.addEventListener('pointermove', (e) => { for (const b of balls) { if (!b.on) continue; const r = yard.getBoundingClientRect(), x = Math.min(W - b.r, Math.max(b.r, e.clientX - r.left - b.gx)), y = Math.min(H - b.r, e.clientY - r.top - b.gy), dt = Math.max(8, e.timeStamp - b.t) / 1000; b.vx = b.vx * 0.5 + ((x - b.x) / dt) * 0.5; b.vy = b.vy * 0.5 + ((y - b.y) / dt) * 0.5; b.far += Math.hypot(x - b.x, y - b.y); b.x = x; b.y = y; b.t = e.timeStamp; } });
  for (const b of balls) { b.el.draggable = false;
    b.el.addEventListener('pointerdown', (e) => { if (e.button) return; const r = yard.getBoundingClientRect(); b.el.setPointerCapture(e.pointerId); Object.assign(b, { on: true, far: 0, t: e.timeStamp, gx: e.clientX - r.left - b.x, gy: e.clientY - r.top - b.y, vx: 0, vy: 0 }); b.el.style.zIndex = ++wet; wake(); });
    for (const end of ['pointerup', 'pointercancel']) b.el.addEventListener(end, (e) => { if (!b.on) return; b.on = false; if (e.timeStamp - b.t > 90) b.vx = b.vy = 0; const v = Math.hypot(b.vx, b.vy), top = 2600; if (v > top) { b.vx *= top / v; b.vy *= top / v; } wake(); });
    b.el.addEventListener('click', (e) => { if (b.far > 8) { e.preventDefault(); b.far = 0; } }); // thrown, not pressed
    b.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !b.on && rest) { b.vy = -330; b.vx += (Math.random() - 0.5) * 160; wake(); } }); }
}
if (!still.matches) { let begun = false; new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !begun) { begun = true; start(); } if (seen) wake(); }, { threshold: 0.25 }).observe(yard); }
