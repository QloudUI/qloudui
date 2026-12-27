// New Year's light: a word made of sparks that bursts into fireworks. For midnight on the countdown (opening.js) and for 1 January on the landing page (landing.js).
const HUES = [[255, 196, 92], [255, 120, 92], [118, 198, 255], [138, 238, 196], [255, 156, 206], [255, 250, 240]], LEVELS = 5;
const clamp = (x) => Math.min(1, Math.max(0, x)), ease = (x) => 1 - (1 - clamp(x)) ** 3, any = (a, b) => a + Math.random() * (b - a);

/** Draws over `host` for `ms`, then takes itself away. word: what the sparks write first; they come from `from` (x, y inside the host).
 *  veil: how dark the host gets while they write, 0 to 1. first: when the fireworks begin without a word. over: its z-index. room: how wide the word may be, from the left, when something stands at the right. Returns a way to end it early. */
export function light(host, { word = '', from, veil = 0, ms = 8000, first = 0, over = 1, room } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); if (!g) return () => {};
  const W = host.clientWidth, H = host.clientHeight, small = W < 700, dots = Math.min(small ? 2 : 1.5, devicePixelRatio || 1), WRITE = 1050, HOLD = 2150, begin = word ? HOLD : first;
  c.setAttribute('aria-hidden', 'true'); Object.assign(c.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: over, pointerEvents: 'none' }); c.width = Math.round(W * dots); c.height = Math.round(H * dots); g.scale(dots, dots); g.lineCap = 'round'; host.append(c);
  const start = from ?? { x: W / 2, y: H * 0.6 }, sparks = [], letters = word ? write(word, room ?? W, H, small ? 620 : 1250) : [];
  for (const p of letters) Object.assign(p, { x: start.x, y: start.y, wait: any(0, 0.34), turn: any(-1, 1) * (small ? 60 : 130), hue: Math.random() < 0.6 ? 0 : Math.floor(any(1, HUES.length)) });
  const rockets = []; for (let t = begin + (word ? 500 : 0), i = 0; t < ms - 1900; t += any(260, 620), i++) rockets.push({ t, x: W * (i % 2 ? any(0.54, 0.94) : any(0.06, 0.46)), y: H * any(0.12, 0.44), hue: i % HUES.length, big: any(0.75, 1.2) });
  const burst = (x, y, hue, big) => { const n = Math.round((small ? 46 : 84) * big * thin); for (let i = 0; i < n; i++) { const z = any(-1, 1), a = any(0, 6.2832), q = Math.sqrt(1 - z * z), v = (small ? 250 : 400) * big * any(0.86, 1.08); sparks.push({ x, y, vx: q * Math.cos(a) * v, vy: q * Math.sin(a) * v, hue: Math.random() < 0.14 ? 5 : hue, age: 0, life: any(1.1, 1.9) }); } };
  let t0 = 0, last = 0, raf = 0, thin = 1, slow = 0, out = false;
  const end = () => { cancelAnimationFrame(raf); c.remove(); };
  function frame(now) {
    t0 ||= now; const t = now - t0, gap = now - (last || now), dt = Math.min(0.034, gap / 1000); last = now; if (t > ms || !c.isConnected) { end(); return; }
    slow = slow * 0.94 + (gap > 26 && gap < 400 ? 0.06 : 0); if (slow > 0.5 && thin > 0.4) { thin *= 0.75; slow = 0; } // a slow computer gets fewer sparks, not fewer frames
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    const dark = veil * (word ? clamp(t / 260) * (t < HOLD ? 1 : 1 - 0.72 * ease((t - HOLD) / 900)) : clamp(t / 400)) * clamp((ms - t) / 1300); if (dark > 0.004) { g.fillStyle = `rgba(5, 14, 40, ${dark.toFixed(3)})`; g.fillRect(0, 0, W, H); }
    const wide = !out && letters.length ? 1.55 : 1, lines = Array.from({ length: HUES.length * LEVELS }, () => []), put = (x0, y0, x1, y1, hue, a) => { if (a > 0.03) lines[hue * LEVELS + Math.min(LEVELS - 1, Math.floor(clamp(a) * LEVELS))].push(x0, y0, x1, y1); };
    if (letters.length && t >= HOLD && !out) { out = true; for (const p of letters) { const dx = p.x - (room ?? W) / 2, dy = p.y - p.mid, d = Math.hypot(dx, dy) || 1, v = any(140, small ? 460 : 760); sparks.push({ x: p.x, y: p.y, vx: dx / d * v + any(-60, 60), vy: dy / d * v * 0.9 + any(-160, 20), hue: p.hue, age: 0, life: any(0.9, 2) }); } }
    if (!out) for (const p of letters) { const k = clamp((t / WRITE - p.wait) / (1 - p.wait)), e = ease(k), bow = Math.sin(e * Math.PI) * p.turn, x = start.x + (p.tx - start.x) * e + bow, y = start.y + (p.ty - start.y) * e - Math.abs(bow) * 0.5 + (k >= 1 ? Math.sin(now / 210 + p.tx) * 0.7 : 0); put(p.x, p.y, x + 0.01, y, p.hue, k <= 0 ? 0 : k < 1 ? 0.9 : 0.8 + 0.2 * Math.sin(now / 130 + p.ty * 3 + p.tx)); p.x = x; p.y = y; }
    for (const r of rockets) { const k = (t - r.t) / 620; if (k <= 0 || r.done) continue; const y = H + (r.y - H) * ease(k); if (k >= 1) { r.done = true; burst(r.x, r.y, r.hue, r.big); continue; } put(r.x, y + 26 * (1 - k) + 5, r.x, y, 0, 0.75); }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.age += dt; if (s.age >= s.life) { sparks[i] = sparks.at(-1); sparks.pop(); continue; } const drag = Math.exp(-2.5 * dt); s.vx *= drag; s.vy = s.vy * drag + 190 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const left = 1 - s.age / s.life; put(s.x - s.vx * 0.055, s.y - s.vy * 0.055, s.x, s.y + 0.01, s.hue, left ** 0.8 * (left < 0.4 && Math.random() < 0.3 ? 0.4 : 1)); }
    g.globalCompositeOperation = 'lighter';
    lines.forEach((q, i) => { if (!q.length) return; const [r, gr, b] = HUES[Math.floor(i / LEVELS)], a = (i % LEVELS + 0.8) / LEVELS; g.beginPath(); for (let k = 0; k < q.length; k += 4) { g.moveTo(q[k], q[k + 1]); g.lineTo(q[k + 2], q[k + 3]); } g.strokeStyle = `rgba(${r}, ${gr}, ${b}, ${(a * 0.26).toFixed(3)})`; g.lineWidth = (small ? 5 : 7) * wide; g.stroke(); g.strokeStyle = `rgba(${r}, ${gr}, ${b}, ${a.toFixed(3)})`; g.lineWidth = (small ? 1.7 : 2.3) * wide; g.stroke(); });
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame); return end;
}
/** Where the sparks stand to write a word: points spread evenly over its letters. */
function write(word, W, H, n) {
  const w = Math.round(Math.min(W * 0.86, 1080)), size = Math.round(w * 0.42), h = Math.round(size * 1.1), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `900 ${size}px Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, w / 2, h / 2, w); const d = g.getImageData(0, 0, w, h).data; let full = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) full++;
  const step = Math.max(3, Math.sqrt(full / n)), mid = H * (H > W ? 0.6 : 0.46), o = []; for (let y = step / 2, r = 0; y < h; y += step, r++) for (let x = step / 2 * (r % 2 ? 1 : 2); x < w; x += step) if (d[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) o.push({ tx: (W - w) / 2 + x + any(-1, 1), ty: mid - h / 2 + y + any(-1, 1), mid }); return o;
}
