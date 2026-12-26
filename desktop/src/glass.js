// How a liquid glass button behaves (glass.css is how it looks). Loaded once by the app, Qloudy Verse and the landing page.
// It swells under the finger the moment you press, leans after it while you hold, and wobbles like gel when you let go.
// Only `scale` and `transform` move with the finger, as browser animations, so a press stays smooth while the page is still busy with it.
const GLASS = '.btn, .glass', GROW = 5, still = matchMedia('(prefers-reduced-motion: reduce)');
let hot = null, box = null, held = null, x = 0, y = 0, frame = 0;

const find = (e) => { const b = e.target.closest?.(GLASS); return b && !b.matches(':disabled, [aria-disabled="true"]') ? b : null; };
const calm = () => still.matches;
const now = (b) => { const [sx = 1, sy = sx] = getComputedStyle(b).scale.split(' ').map(Number); return [sx || 1, sy || 1]; };
const move = (b, frames, options) => { const old = b.getAnimations?.().filter((a) => a.id === 'glass') ?? []; b.animate?.(frames, { ...options, id: 'glass' }); old.forEach((o) => o.cancel()); };
const lean = (d) => Math.sign(d) * 7 * (1 - 1 / (Math.abs(d) * 0.014 + 1)); // follows less and less: never more than 7 px
const enter = (b) => { if (hot && hot !== b) hot.style.removeProperty('--turn'); hot = b; box = b?.getBoundingClientRect(); };

function light() { // the light sits under the pointer, and the bright arc on the edge turns to face it, the short way round
  frame = 0; const b = held ?? hot; if (!b || !box) return;
  const dx = x - box.left - box.width / 2, dy = y - box.top - box.height / 2;
  b.style.setProperty('--lx', `${(x - box.left).toFixed(0)}px`); b.style.setProperty('--ly', `${(y - box.top).toFixed(0)}px`);
  if (calm()) return;
  const to = (Math.atan2(-dx / box.width, dy / box.height) * 180) / Math.PI, was = parseFloat(b.style.getPropertyValue('--turn')) || 118;
  b.style.setProperty('--turn', `${(was + ((((to - was) % 360) + 540) % 360) - 180).toFixed(0)}deg`);
  if (held) b.style.transform = `translate(${lean(dx).toFixed(2)}px, ${lean(dy).toFixed(2)}px)`;
}
function press(b) {
  if (calm()) return; const [sx, sy] = now(b);
  move(b, { scale: [`${sx} ${sy}`, `${1 + GROW / box.width} ${1 + GROW / box.height}`] }, { duration: 130, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)', fill: 'forwards' });
}
function release(b, kick = 1) { // width and height swing against each other, so the drop keeps its volume; gone in a little over half a second
  b.classList.remove('is-held'); b.style.transform = ''; if (calm()) return;
  const { offsetWidth: w, offsetHeight: h } = b, [sx, sy] = now(b), a = (sx - 1) * w, c = (sy - 1) * h, ms = 640;
  move(b, Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * (ms / 1000), d = i === 32 ? 0 : Math.exp(-7.2 * t), s = Math.sin(17 * t) * GROW * kick, k = Math.cos(17 * t);
    return { scale: `${1 + (d * (a * k + s)) / w} ${1 + (d * (c * k - s * 0.8)) / h}` }; }), { duration: ms });
}
const drop = (kick) => { const b = held; held = null; if (b) release(b, kick); };

addEventListener('pointerover', (e) => { if (!held) enter(find(e)); }, { passive: true });
const other = (e) => e.isPrimary === false; // a second finger never moves or ends the first one's press
addEventListener('pointermove', (e) => { if (other(e) || (!hot && !held)) return; x = e.clientX; y = e.clientY; frame ||= requestAnimationFrame(light); }, { passive: true });
addEventListener('pointerdown', (e) => { if (e.button || other(e)) return; drop(0); const b = find(e); if (!b) return; enter(b); held = b; x = e.clientX; y = e.clientY; b.classList.add('is-held'); press(b); light(); }, { passive: true });
addEventListener('pointerup', (e) => { if (!other(e)) drop(1); }, { passive: true });
addEventListener('pointercancel', (e) => { if (!other(e)) drop(0.3); }, { passive: true }); // the press became a scroll
addEventListener('blur', () => drop(0)); // another window came to the front in the middle of a press
addEventListener('click', (e) => { if (!e.detail) { const b = find(e); if (b) release(b); } }); // pressed with the keyboard

/* ---------- the lens: over a picture the edge bends what is behind it. Only Chromium can do that to a live page, and only a
   computer gets it; everywhere else the button keeps its soft blur. One small map per size, drawn once. ---------- */
const maps = new Map(), NS = 'http://www.w3.org/2000/svg';
function lens(w, h, edge = 15) {
  const id = `lens-${w}-${h}`; if (maps.has(id)) return id;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return '';
  const img = g.createImageData(w, h), r = h / 2;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = i + 0.5 - w / 2, py = j + 0.5 - h / 2, qx = Math.max(Math.abs(px) - (w / 2 - r), 0) * Math.sign(px), d = Math.hypot(qx, py), k = Math.max(0, 1 - (r - d) / edge) ** 2, at = (j * w + i) * 4; // k: 1 on the edge, 0 inside
    img.data[at] = 128 - (d ? qx / d : 0) * Math.min(1, k) * 127; img.data[at + 1] = 128 - (d ? py / d : 0) * Math.min(1, k) * 127; img.data[at + 2] = 128; img.data[at + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0';
  const f = document.createElementNS(NS, 'filter'); for (const [k, v] of Object.entries({ id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, v);
  const part = (name, o) => { const n = document.createElementNS(NS, name); for (const [k, v] of Object.entries(o)) n.setAttribute(k, v); f.append(n); };
  part('feImage', { href: c.toDataURL(), x: 0, y: 0, width: w, height: h, result: 'map', preserveAspectRatio: 'none' });
  part('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 1.6, result: 'soft' });
  part('feDisplacementMap', { in: 'soft', in2: 'map', scale: 46, xChannelSelector: 'R', yChannelSelector: 'G' });
  svg.append(f); document.body.append(svg); maps.set(id, svg); return id;
}
if (navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium') && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-transparency: reduce)').matches && !calm()) {
  const sizes = new ResizeObserver((list) => { for (const { target: b } of list) { const w = b.offsetWidth, h = b.offsetHeight, id = w > 20 && h > 20 ? lens(w, h) : ''; if (id) b.style.backdropFilter = `url(#${id}) saturate(1.35)`; } });
  document.querySelectorAll('.see-through').forEach((b) => sizes.observe(b));
}
