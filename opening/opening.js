// The New Year countdown (Shimul, 27 Dec 2026). One idea: a window at night. Your next desktop is on the other side of fogged glass, and you can
// wipe the glass. Every second Qloudy lets one drop fall; it runs down and leaves a clear line. Wipe too much and he breathes the fog back.
// The whole opening/ folder and netlify/edge-functions/opening.ts can be deleted after 1 January 2027, 12:00 UTC.
import { light } from './light.js';
await window.OPENING_READY; // opening/boot.js: this visitor's language, if it isn't English
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const told = (n) => $(`meta[name="opening-${n}"]`)?.content; // written by the server: the moment this place opens, its time zone, and the server's own clock
const skew = told('now') ? +told('now') - Date.now() : 0, now = () => Date.now() + skew;
const OPENS = +told('at') || new Date(2027, 0, 1).getTime(), ZONE = told('zone') || Intl.DateTimeFormat().resolvedOptions().timeZone || '';
const T = (en, v = {}) => (window.OPENING_WORDS?.[en] ?? en).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const city = (zone) => (/^Etc\//.test(zone) ? '' : zone.split('/').pop().replace(/_/g, ' '));

const WORDS = window.OPENING_WORDS; if (WORDS) { // a whole element first (it may hold a <b>), then what's left: words next to an icon, and labels
  $$('body :not(svg, svg *, script, style)').forEach((el) => { const k = el.innerHTML.trim(); if (Object.hasOwn(WORDS, k)) el.innerHTML = WORDS[k]; else el.childNodes.forEach((n) => { const t = n.nodeType === 3 && n.data.trim(); if (t && Object.hasOwn(WORDS, t)) n.data = n.data.replace(t, () => WORDS[t]); }); const l = el.getAttribute('aria-label'); if (l && Object.hasOwn(WORDS, l)) el.setAttribute('aria-label', WORDS[l]); });
}
document.documentElement.classList.remove('is-late');

/* ---------- the clock ---------- */
const units = Object.fromEntries($$('.unit').map((u) => [u.dataset.u, { el: u, digits: $$('i', u) }])), left = () => Math.max(0, OPENS - now());
const parts = (ms) => { const s = Math.ceil(ms / 1000); return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }; };
const pop = [{ transform: 'translateY(-16%) scale(0.94, 1.1)' }, { transform: 'translateY(3%) scale(1.07, 0.9)', offset: 0.3 }, { transform: 'translateY(-2%) scale(0.98, 1.04)', offset: 0.62 }, { transform: 'none' }];
const LANG = document.documentElement.lang || 'en', many = (n, unit, unitDisplay = 'long') => new Intl.NumberFormat(LANG, { style: 'unit', unit, unitDisplay }).format(n); // 1 day, 2 days, 3 дня
let spoken = '';
function show(first) {
  const p = parts(left());
  for (const [k, u] of Object.entries(units)) [...String(p[k]).padStart(2, '0')].slice(-2).forEach((c, i) => {
    const el = u.digits[i]; if (el.textContent === c) return; el.textContent = c;
    if (!first && !still.matches) el.animate(pop, { duration: 460, easing: 'ease-out' });
  });
  const say = T('Time left: {t}', { t: new Intl.ListFormat(LANG).format([many(p.d, 'day'), many(p.h, 'hour'), many(p.m, 'minute')]) }); if (say !== spoken) { spoken = say; $('#left').textContent = say; }
  document.title = p.d ? `${many(p.d, 'day')} ${many(p.h, 'hour', 'narrow')} · QloudUI` : `${[p.h, p.m, p.s].map((x) => String(x).padStart(2, '0')).join(':')} · QloudUI`;
}
show(true); if (city(ZONE)) $('#where').textContent = T(' in {city}', { city: T(city(ZONE)) });

/* ---------- Qloudy, the same drawing as on the landing page ---------- */
const PUFFS = '<rect x="262" y="520" width="500" height="250" rx="125"/><circle cx="382" cy="530" r="132"/><circle cx="522" cy="452" r="170"/><circle cx="664" cy="530" r="134"/><circle cx="304" cy="640" r="112"/><circle cx="728" cy="644" r="108"/>';
const body = `<svg viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><defs><linearGradient id="qb" x1=".2" y1=".1" x2=".85" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe0ff"/></linearGradient>
<filter id="qf" x="-20%" y="-20%" width="140%" height="140%"><feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer><feGaussianBlur in="inv" stdDeviation="20" result="invb"/><feOffset in="invb" dx="-16" dy="-22" result="sh"/><feComposite in="sh" in2="SourceAlpha" operator="in" result="shIn"/><feFlood flood-color="#1c46c9" flood-opacity=".42"/><feComposite in2="shIn" operator="in" result="shade"/><feOffset in="invb" dx="12" dy="16" result="hl"/><feComposite in="hl" in2="SourceAlpha" operator="in" result="hlIn"/><feFlood flood-color="#fff" flood-opacity=".95"/><feComposite in2="hlIn" operator="in" result="hilite"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="hilite"/></feMerge></filter></defs>
<g filter="url(#qf)" fill="url(#qb)">${PUFFS}</g></svg>`;
const hero = $('.hero'), rider = $('.qloudy'), cloud = $('.cloud', rider), says = $('.says');
cloud.innerHTML = `${body}<svg class="cloud-eyes" viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><defs><linearGradient id="qe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0ff"/><stop offset="1" stop-color="#3a7bff"/></linearGradient></defs><g class="eyes" fill="url(#qe)"><rect x="432" y="510" width="48" height="112" rx="24"/><rect x="546" y="510" width="48" height="112" rx="24"/></g></svg>`;
(async () => { // drawn once into a picture, so moving him costs nothing; a browser that refuses keeps the drawing
  try {
    const svg = $('svg', cloud), src = new Image(), c = document.createElement('canvas'), px = c.width = c.height = 900;
    src.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg).replace('<svg ', `<svg width="${px}" height="${px}" `))}`; await src.decode();
    c.getContext('2d').drawImage(src, 0, 0, px, px); const img = new Image(); img.alt = ''; img.src = URL.createObjectURL(await new Promise((r, j) => c.toBlob((b) => (b ? r(b) : j()), 'image/png'))); await img.decode(); svg.replaceWith(img);
  } catch { /* the drawing stays */ }
})();
const eyes = { g: $('.eyes', cloud), x: 0, y: 10, tx: 0, ty: 10, s: 1, blink: performance.now() + 2500 };
const look = (x, y) => { const r = rider.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height * 0.55, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / Math.max(120, r.width)); eyes.tx = dx / d * 36 * k; eyes.ty = dy / d * 28 * k; };
let hush = 0; const talk = (text, ms = 2600) => { says.textContent = text; says.classList.add('is-on'); clearTimeout(hush); hush = setTimeout(() => says.classList.remove('is-on'), ms); };

/* ---------- the glass ----------
   A: the desktop behind it, G: the same one as fog blurs it, F: where the glass has been wiped (1) or is fogged (0). B: the desktop that slipped out.
   D: the big drop and its splashes. Q: the words, where a clear pane stays dark enough to read. H: a breath, x, y, how far, how thick. */
const FULL = '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }';
const GLASS = `#version 300 es
precision highp float;
uniform sampler2D A, B, G, F; uniform vec2 S; uniform float R, T, K, M, C, E; uniform vec4 FA, FB, SB, D[7], Q[3], H; out vec4 o;
float drops(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < 7; i++) {
    vec4 c = D[i]; if (c.z <= 0.) continue;
    vec2 q = p - c.xy; float up = smoothstep(0., 1.8, -q.y / c.z) * c.w;
    q *= vec2(1. + up * 1.3, 1. / (1. + up * 1.05));
    float a = atan(q.y, q.x), n = float(i), w = min(c.z * .05, 13.) * max(1. - c.w, 0.) * smoothstep(20., 110., c.z);
    float e = length(q) - c.z - w * (sin(a * 3. + T * 1.7 + n) + .7 * sin(a * 5. - T * 2.3 + n * 2.) + .3 * sin(a * 9. + T * 1.3));
    float k = min(46., c.z * .7), h = max(k - abs(d - e), 0.) / k; d = min(d, e) - h * h * k * .25;
  }
  return d;
}
vec3 veil(vec3 c, vec2 p, float k) { float at = SB.a > 0. ? smoothstep(.34, .86, p.y / S.y) : smoothstep(.95, .1, length(p / S * vec2(1.05, 1.15))); return mix(c, SB.rgb, abs(SB.a) * at * k); }
float rnd(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(rnd(i), rnd(i + vec2(1., 0.)), f.x), mix(rnd(i + vec2(0., 1.)), rnd(i + 1.), f.x), f.y); }
vec3 behind(vec2 p, float blur) { return textureLod(A, clamp(p / S, .002, .998) * FA.xy + FA.zw, blur).rgb; }
vec3 bead(vec3 b, vec2 p, float s, float much, float dry) { // the fog itself: at most one tiny drop in every square, each with the desktop upside down in it
  vec2 i = floor(p / s); if (rnd(i) > much) return b;
  vec2 q = (fract(p / s) - mix(vec2(.4), vec2(.6), vec2(rnd(i + 5.), rnd(i + 11.)))) / max(mix(.12, .34, rnd(i + 19.) * rnd(i + 23.)) * dry, .001); float d = length(q); if (d > 1.) return b;
  vec3 c = behind(p - q * 70., 3.) * E * (.8 + .55 * q.y) + .3 * smoothstep(.5, .1, length(q - vec2(-.3, -.4)));
  return mix(b, c, smoothstep(1., .6, d) * .7);
}
float calm(vec2 p) { float k = 1.; for (int i = 0; i < 3; i++) { vec2 e = abs(p - Q[i].xy) - Q[i].zw; k = min(k, smoothstep(-10., 90., length(max(e, 0.)) + min(max(e.x, e.y), 0.))); } return k; }
vec3 night(vec3 c) { // fog in the dark: the shadows turn blue, the lights keep their colour
  float l = dot(c, vec3(.3, .59, .11)); c = max(mix(vec3(l), c, 1.45), 0.); return mix(vec3(.030, .085, .215) * (.7 + l * 1.5), c * E, smoothstep(.10, .62, l * (.55 + .45 * E)));
}
vec3 glass(vec2 p, vec2 off) {
  if (C > 0.) return veil(behind(p + off, 0.), p, 1.); // midnight: the one before is awake already
  vec2 uv = p / S, px = 2.5 / S; float f = textureLod(F, uv, 0.).r, n = soft(p * .075), k = smoothstep(.36, .52, f + (n - .5) * .16);
  vec2 g = vec2(textureLod(F, uv + vec2(px.x, 0.), 0.).r - textureLod(F, uv - vec2(px.x, 0.), 0.).r, textureLod(F, uv + vec2(0., px.y), 0.).r - textureLod(F, uv - vec2(0., px.y), 0.).r);
  vec3 b = night(textureLod(G, (p + off * 3.) / S * FA.xy + FA.zw, 0.).rgb); float free = calm(p); b *= .86 + .5 * free;
  b += (soft(p * .8) - .5) * .02 + (n - .5) * .03; b = bead(b, p, 31., .3, 1. - k); b = bead(b, p + 9., 13., .42, 1. - k);
  float far = length(p - H.xy); b += H.w * vec3(.34, .39, .46) * smoothstep(H.z, H.z * .25, far) * (.75 + .5 * soft(p * .012 - T * .6));
  vec2 dir = g / max(length(g), 1e-4); float e = 4. * k * (1. - k); // the water the finger pushed aside
  vec3 c = behind(p + off + dir * e * 9., 0.); c = mix(night(c) * 1.05, c * 1.08, free); // behind the words a clear pane is no brighter than the fog
  return mix(b, c, k) * (1. - e * .2) + e * pow(max(dot(dir, vec2(.5, .86)), 0.), 2.) * .3;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, S.y * R - gl_FragCoord.y) / R;
  if (M == 0.) { o = vec4(glass(p, vec2(0.)), 1.); return; }
  float d = drops(p), sip = step(M, -.5); vec2 n = vec2(dFdx(d), -dFdy(d)); n /= max(length(n), 1e-4);
  vec3 a = glass(p, n * 10. * exp(-max(d, 0.) / 16.));
  a *= 1. - .4 * exp(-max(d, 0.) / 20.) * (.55 + .45 * dot(n, vec2(.45, .89)));
  float w = min(max(D[0].z * .62, 10.), 44.), e = 1. - clamp(-d / w, 0., 1.), wave = sin(d * .085 - sip * T * 11.) * exp(d / 130.) * smoothstep(0., -w, d);
  vec2 whole = S * .5 + (p - D[0].xy) / D[0].z * S.y * .62, at = mix(p, whole, K) - n * e * e * w * 1.1 + n * wave * (9. + sip * 9.);
  vec3 b = textureLod(B, clamp(at / S, .002, .998) * FB.xy + FB.zw, 0.).rgb + wave * .05;
  b = veil(b, p, 1. - K);
  float l = dot(n, normalize(vec2(-.5, -.86))), rim = e * e;
  b += rim * (pow(max(l, 0.), 3.) * .75 + max(-l, 0.) * .22) - rim * (1. - abs(l)) * .1;
  if (K > .01) { vec2 g = (p - D[0].xy) / D[0].z - vec2(-.34, -.36); b += K * .85 * smoothstep(.2, .1, length(g * vec2(1., 1.5))) * smoothstep(300., 130., D[0].z); }
  o = vec4(mix(a, b, smoothstep(.8, -.8, d * R)), 1.);
}`;
const POINT = (size, up) => `#version 300 es
layout(location = 0) in vec4 a; uniform vec2 S; uniform float R; out vec4 v; void main() { v = a; vec2 q = a.xy / S * 2. - 1.; gl_Position = vec4(q.x, q.y * ${up}., 0., 1.); gl_PointSize = a.z * ${size} * R; }`;
const SPOT = `#version 300 es
precision highp float; in vec4 v; out vec4 o; void main() { o = vec4(v.w * smoothstep(1., .5, length(gl_PointCoord * 2. - 1.))); }`; // a fingertip, or a drop on its way down
const MIST = `#version 300 es
precision highp float; uniform vec2 S; uniform float R; uniform vec4 H; uniform float I; out vec4 o; void main() { o = vec4(I + H.w * smoothstep(H.z, H.z * .7, length(gl_FragCoord.xy / R - H.xy))); }`; // fog comes back: a little everywhere, and a lot where he breathes
const DROP = `#version 300 es
precision highp float; uniform sampler2D A; uniform vec2 S; uniform vec4 FA; uniform float W; in vec4 v; out vec4 o; void main() {
  vec2 q = (gl_PointCoord * 2. - 1.) * 1.8; float up = smoothstep(0., 1.7, -q.y) * v.w; vec2 n = q * vec2(1. + up * 1.6, 1. / (1. + up * .85)); float d = length(n); if (d > 1.) discard;
  vec3 c = textureLod(A, clamp((v.xy - n * vec2(190., 150.)) / S, .002, .998) * FA.xy + FA.zw, 2.2).rgb * 1.1; // the whole desktop, upside down
  c *= mix(1., .34 + .3 * n.y, smoothstep(.45, 1., d)); c += .8 * smoothstep(.34, .14, length((n - vec2(-.32, -.42)) * vec2(1., 1.35))) + .18 * smoothstep(.55, .9, d) * max(n.y, 0.);
  o = vec4(c, 1.) * smoothstep(1., .82, d) * W;
}`;
// the desktops that can slip out: name, the colour the clock takes, the shade under it
const PEEKS = [
  ['lofi-room', 'Lo-fi Room', '#fff3e2', [52, 22, 10, 0.76]], ['seaside-stop', 'Seaside Stop', '#fff', [14, 70, 128, 0.72]], ['attic-rain', 'Attic Rain', '#fff1e2', [38, 16, 14, 0.8]], ['garden-day', 'Garden Day', '#1b3517', [243, 249, 228, 0.86]], ['lantern-ferry', 'Lantern Ferry', '#f3ead2', [8, 16, 46, 0.7]],
  ['pixel-night', 'Pixel Night', '#fff', [12, 18, 44, 0.74]], ['corner-shop', 'Corner Shop', '#f7ecd8', [8, 26, 34, 0.76]], ['blue-hour', 'Blue Hour', '#e8edfa', [14, 14, 32, 0.6]], ['pilot-seat', 'Pilot Seat', '#fff', [10, 26, 32, 0.74]],
].map(([id, name, ink, shade]) => ({ id, name, ink, shade }));
let turn = new Date().getDate() % PEEKS.length; const at = (i) => PEEKS[(turn + i) % PEEKS.length]; // another one sleeps there every day
const OOPS = [T('Oops. You didn’t see that.'), T('Not yet!'), T('That one’s for midnight.'), T('Hey, no pushing.')]; let oops = 0;

const D = new Float32Array(28), Q = new Float32Array(12), air = new Float32Array(4);
let gl = still.matches ? null : $('.glass-pane').getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }), prog = null, W = 0, H = 0, res = 1, thrift = 1, size = 200, wide = true, rest = { x: 0, y: 0 }, home = rest, hit = { x: 0, y: 0 };
const pics = new Map(); // id -> { tex, w, h }
function fogged(im) { // the same picture as fog shows it: made tiny, then big again in small steps. bright: how much to take away so white words stay readable
  const steps = [480, 160, 64, 30, 44, 72, 128, 256]; let from = im, seen = 0;
  for (const w of steps) { const n = document.createElement('canvas'); n.width = w; n.height = Math.round(w * 9 / 16); const y = n.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(from, 0, 0, w, n.height); from = n; if (w === 30) { const d = y.getImageData(0, 0, w, n.height).data; for (let i = 0; i < d.length; i += 4) seen += (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255 / (d.length / 4); } }
  const fog = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, fog); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, from);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return { fog, bright: Math.min(1.15, 0.25 / seen) };
}
function fetchPic(id) {
  if (!pics.has(id)) pics.set(id, (async () => {
    const im = new Image(); im.src = `/assets/big-${id}.webp`; await im.decode(); if (!gl) return { im };
    const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { tex, ...fogged(im), w: im.naturalWidth, h: im.naturalHeight };
  })().catch(() => { pics.delete(id); return null; }));
  return pics.get(id);
}
let spots, mist, beads, pane, buf; // the wiped places live in a small picture of their own, half the size of the screen
function wake() {
  const make = (vert, frag) => {
    const p = gl.createProgram(), part = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s); return s; }, v = part(gl.VERTEX_SHADER, vert), f = part(gl.FRAGMENT_SHADER, frag); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error('glass', gl.getShaderInfoLog(v), gl.getShaderInfoLog(f)); throw new Error('glass'); }
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } gl.useProgram(p); 'ABGF'.split('').forEach((n, i) => { if (u[n]) gl.uniform1i(u[n], [0, 1, 3, 4][i]); }); return { p, u };
  };
  try { prog = make(FULL, GLASS); spots = make(POINT('2.', '1'), SPOT); mist = make(FULL, MIST); beads = make(POINT('3.6', '-1'), DROP); } catch { prog = null; return false; }
  buf = gl.createVertexArray(); gl.bindVertexArray(buf); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, 16 * MANY, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  pane = { tex: gl.createTexture(), box: gl.createFramebuffer(), w: 0, h: 0 }; return true;
}
const fit = (p) => { const s = Math.max(W / p.w, H / p.h), x = W / (p.w * s), y = H / (p.h * s); return [x, y, (1 - x) / 2, (1 - y) / 2]; };
function measure() {
  W = hero.clientWidth; H = hero.clientHeight; wide = W > 820; size = rider.offsetWidth; const b = hero.getBoundingClientRect(), box = (el, pad) => { const r = el.getBoundingClientRect(); return [(r.left + r.right) / 2 - b.left, (r.top + r.bottom) / 2 - b.top, r.width / 2 + pad, r.height / 2 + pad]; };
  const s = box(units.s.el, 0), n = box($('.num', units.s.el), 0), top = $('.top').offsetHeight + $('.top').offsetTop;
  rider.style.left = `${wide ? Math.min(W - size * 0.94, s[0] - size / 2) : W - size * 0.98}px`; rider.style.top = wide ? `${Math.max(top - size * 0.16, (top + n[1] - n[3]) / 2 - size * 0.62)}px` : `${box($('.lede'), 0)[1] - size * 0.55}px`; // over the seconds, so that his drops land on them. On a phone he stands beside the words and is the button himself
  home = { x: rider.offsetLeft + size / 2, y: rider.offsetTop + size * 0.55 }; rest = { ...home }; hit = { x: n[0], y: n[1] - n[3] * 0.42, w: n[2] * 0.5 };
  for (const k of bits) { const r = box(k.el, 0); k.x = r[0]; k.y = r[1]; }
  says.style.right = `${W - rider.offsetLeft - size * (wide ? 0.26 : 0.92)}px`; says.style.top = `${rider.offsetTop + size * (wide ? 0.12 : 0.8)}px`; Q.set([...box($('.words'), 0), ...box($('.clock'), -6), ...box($('.acts'), 0)]); res = Math.min(devicePixelRatio, 1.5, Math.sqrt(1.7e6 / (W * H)));
}

/* wiping it, the drops that run down it, and the fog that comes back */
const MANY = 600, marks = new Float32Array(MANY * 4), rain = []; let stamped = 0, thaw = 0, damp = 1;
const wipe = (x, y, r, power = 1) => { if (stamped < MANY) marks.set([x, y, r, power], 4 * stamped++); kick(); };
const drop = (x, y, r, go = 0) => { if (rain.length < 260) rain.push({ x, y, r, v: go, wait: 0, left: 0 }); kick(); };
const splash = (x, y, much = 1) => { wipe(x, y, 17 * much, 0.95); drop(x, y + 4, 6 + 3 * much, 60); for (let i = 0; i < 6 * much; i++) { const a = Math.random() * 6.283, d = (14 + Math.random() * 34) * much; drop(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 1.4 + Math.random() * 2.4); } };
const mistOver = () => { for (let i = 0; i < Math.min(90, W * H / 11000); i++) drop(Math.random() * W, Math.random() * H, 1.4 + Math.random() ** 3 * 4.2); };
let next = 0;
function run(dt) {
  rest.x = home.x + cloudy.x; rest.y = home.y + cloudy.y; // heavy ones slide, stick, slide again, eat the small ones in their way and leave a clear line behind them
  const s = dt / 1000; next -= s; if (next < 0 && act === 'sleep') { next = 1.1 + Math.random() * 1.9; drop(Math.random() * W, Math.random() * H * 0.35, 5.4 + Math.random() * 3); }
  for (const d of rain) {
    if (d.r < 4.8 && !d.v) { d.r -= s * 0.05; continue; }
    d.wait -= s; if (d.wait < 0) { d.wait = 0.12 + Math.random() * 0.5; d.to = Math.random() < 0.22 ? 6 : (d.r - 3) * (26 + Math.random() * 40); d.lean = (Math.random() - 0.5) * 16; }
    d.v += (d.to - d.v) * Math.min(1, s * 7); const y = d.y; d.y += d.v * s; d.x += d.lean * s * Math.min(1, d.v / 90); d.left += d.y - y; d.r -= (d.y - y) * 0.0042; wipe(d.x, d.y - d.r * 0.3, d.r * 1.05, 0.62);
    if (d.left > 34) { d.left = -Math.random() * 60; drop(d.x + (Math.random() - 0.5) * 2, d.y - d.r * 2.2, d.r * (0.2 + Math.random() * 0.16)); }
    for (const o of rain) if (o !== d && o.r < d.r && Math.abs(o.x - d.x) < d.r + o.r * 0.6 && Math.abs(o.y - d.y - d.r * 0.3) < d.r + o.r) { d.r = Math.min(12, Math.cbrt(d.r ** 3 + o.r ** 3)); o.r = 0; }
    if (d.r < 3.6) d.v = 0;
  }
  for (let i = rain.length; i--;) if (rain[i].r < 0.9 || rain[i].y > H + 20) rain.splice(i, 1);
}
function points(which, data, n) { gl.useProgram(which.p); gl.uniform2f(which.u.S, W, H); gl.bindVertexArray(buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 4); gl.drawArrays(gl.POINTS, 0, n); gl.bindVertexArray(null); }
function settle(dt) { // into the small picture: first the fog that returned, then everything that wiped since the last frame
  const w = Math.ceil(W / 2), h = Math.ceil(H / 2); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, pane.tex); gl.bindFramebuffer(gl.FRAMEBUFFER, pane.box);
  if (pane.w !== w || pane.h !== h) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pane.tex, 0); pane.w = w; pane.h = h; }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, asleep.tex); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); thaw += dt / 1000 * 10.5; const n = Math.floor(thaw); thaw -= n;
  if (n || air[3]) { gl.useProgram(mist.p); gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT); gl.uniform1f(mist.u.R, 0.5); gl.uniform1f(mist.u.I, n / 255); gl.uniform4f(mist.u.H, air[0], air[1], air[2], air[3] * 0.09); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  if (stamped) { gl.blendEquation(gl.MAX); gl.useProgram(spots.p); gl.uniform1f(spots.u.R, 0.5); points(spots, marks, stamped); stamped = 0; }
  gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

/* one drop's life and the way back: the landing page's own two movements */
const GROW = 0.17, HIT = 0.38, SPLASH = [[-0.34, -0.2, 0.6, 11], [0.3, -0.26, 0.52, 13], [-0.2, 0.27, 0.5, 9], [0.36, 0.2, 0.62, 12], [-0.46, 0.12, 0.7, 14], [0.08, -0.42, 0.66, 8]];
function water(f, to) {
  const r0 = clamp(Math.min(W, H) * 0.1, 40, 78), far = Math.hypot(Math.max(to.x, W - to.x), Math.max(to.y, H - to.y)) + 90, y0 = rest.y + size * 0.3; D.fill(0);
  if (f < GROW) { const g = ease(f / GROW); D.set([rest.x, y0 + r0 * g * 0.9, r0 * (0.2 + 0.8 * g), 0.5 * g]); return 1; }
  if (f < HIT) { const u = (f - GROW) / (HIT - GROW); D.set([mix(rest.x, to.x, u), mix(y0 + r0 * 0.9, to.y, u * u * 0.8 + u * 0.2), r0, 0.5 + 0.5 * u]); return 1; }
  const s = (f - HIT) / (1 - HIT); D.set([to.x, to.y, r0 + (far - r0) * s ** 1.3, clamp(1 - s * 14)]);
  SPLASH.forEach(([dx, dy, land, r], i) => { const u = (f - HIT) / (land - HIT), x = to.x + dx * W, y = to.y + dy * H;
    D.set(u < 1 ? [mix(to.x, x, u), mix(to.y, y, u) - Math.sin(Math.PI * u) * H * 0.16, r * (1 + Math.sin(Math.PI * u)), 0] : [x, y, r + far * 0.5 * ((f - land) / (1 - land)) ** 0.8, 0], (i + 1) * 4); });
  return 1 - ease(clamp(s / 0.5));
}
const LEFT = [[0.06, 0.9], [0.2, 0.16], [0.34, 0.94], [0.62, 0.96], [0.96, 0.92], [0.04, 0.46]];
function sip(g) {
  const m = { x: rest.x, y: rest.y + size * 0.2 }, far = Math.hypot(Math.max(m.x, W - m.x), Math.max(m.y, H - m.y)) + 90, r1 = clamp(Math.min(W, H) * 0.14, 52, 116), hang = r1 * 2.3; D.fill(0);
  if (g < 0.66) { const u = g / 0.66; D.set([m.x, m.y + hang * u * u, Math.sqrt(mix(far * far, r1 * r1, u ** 0.85)), 2.1 * u ** 1.6]); }
  else { const u = (g - 0.66) / 0.34, e = u * u; D.set([m.x, m.y + hang * (1 - e), r1 * (1 - e) ** 0.7, 2.1 + e]); }
  LEFT.forEach(([lx, ly], i) => { const x0 = lx * W, y0 = ly * H, d = Math.hypot(x0 - m.x, y0 - m.y), g0 = 0.66 * clamp((far * far - d * d) / (far * far - r1 * r1)) ** (1 / 0.85), v = clamp((g - g0) / Math.min(0.42, 0.96 - g0)); if (v <= 0 || v >= 1) return;
    const t = v * v; D.set([mix(x0, m.x, t), mix(y0, m.y, t) + Math.sin(Math.PI * t) * H * 0.07, (11 + i * 1.7) * Math.min(1, v * 7) * (1 - 0.55 * t), 0.7 * t], (i + 1) * 4); });
  return ease(clamp((g - 0.08) / 0.5));
}

/* ---------- what happens: asleep, a drop falls, the desktop stands, he drinks it ---------- */
let asleep = null, out = null, huff = null, act = 'sleep', t = 0, last = 0, raf = 0, late = 0, belly = 0, bellyV = 0, ended = false, seen = true, land = { x: 0, y: 0 };
const picked = () => { try { return JSON.parse(localStorage.getItem('qloudui-opening'))?.look; } catch { return null; } };
let queue = [], poured = 0; const SPOTS = [[0.52, 0.5], [0.34, 0.62], [0.68, 0.6], [0.5, 0.54]];
const feast = () => { const last = PEEKS.find((p) => p.id === picked()) ?? PEEKS[0]; return [...['seaside-stop', 'garden-day', 'lantern-ferry', 'attic-rain'].map((id) => PEEKS.find((p) => p.id === id)).filter((p) => p !== last).slice(0, 3), last]; }; // the desktop you asked for comes last, and stays
async function pour() { // midnight: one desktop after another, each from a drop of its own
  const p = queue.shift(), got = await fetchPic(p.id); if (!got) { if (queue.length) pour(); return; }
  if (out) { asleep = out.pic; poured++; } out = { ...p, shade: [8, 26, 62, -0.7], pic: got }; t = 0; act = 'home'; land = { x: W * SPOTS[poured % 4][0], y: H * SPOTS[poured % 4][1] }; kick();
}
async function peek() {
  if (act !== 'sleep') return; const p = at(0);
  if (!prog) { flat(p); return; }
  act = 'wait'; const got = await fetchPic(p.id); if (!got) { act = 'sleep'; return; }
  out = { ...p, pic: got }; t = 0; act = 'fall'; land = { x: wide ? W * 0.52 : W * 0.42, y: H * (wide ? 0.5 : 0.62) }; kick();
}
function flat(p, home) { // without moving water: the picture simply comes, and goes
  const im = $('.flat') ?? hero.insertBefore(Object.assign(new Image(), { className: 'flat', alt: '' }), $('.top')); im.src = `/assets/big-${p.id}.webp`; im.decode().catch(() => {}).then(() => { im.classList.add('is-on'); wear(p); if (!home) setTimeout(() => { im.classList.remove('is-on'); wear(null); turn++; }, 3200); });
}
function wear(p) { hero.classList.toggle('is-out', !!p); if (!prog) for (const b of bits) dye(b, !!p); if (p) hero.style.setProperty('--ink-on', p.ink); }
const bits = $$('.num i, .unit small').map((el) => ({ el, x: 0, y: 0, on: false })), dye = (b, on) => { if (b.on !== on) { b.on = on; b.el.classList.toggle('on', on); } }; // a digit takes the desktop's colour when the water reaches it
const wet = (x, y) => { for (let i = 0; i < 28; i += 4) { const r = D[i + 2]; if (r <= 30) continue; const dy = y - D[i + 1], up = ease(clamp(-dy / r / 1.8)) * D[i + 3]; if (Math.hypot((x - D[i]) * (1 + up * 1.3), dy / (1 + up * 1.05)) < r - 6) return true; } return false; };
function frame(at_) {
  raf = 0; if (!prog || !asleep) return; const gap = at_ - last, dt = Math.min(50, gap || 16); last = at_;
  late = late * 0.95 + (gap > 26 && gap < 400 ? 0.05 : 0); if (late > 0.55 && thrift > 0.4) { thrift *= 0.8; late = 0; } // a slow computer gets fewer dots, not fewer frames
  let K = 0, M = 0, gulp = 0, squash = 0, hop = 0, puff = 0;
  if (act === 'fall' || act === 'home') {
    const was = t; t = Math.min(1, t + dt / (poured ? 1150 : 1700)); K = water(t, land); M = 1; if (was < HIT && t >= HIT) rain.length = 0;
    if (t > HIT - 0.06 && !hero.classList.contains('is-out')) wear(out);
    squash = t < GROW ? ease(t / GROW) * 0.13 : Math.exp(-(t - GROW) * 9) * Math.cos((t - GROW) * 34) * 0.13; hop = t > GROW ? Math.exp(-(t - GROW) * 7) * Math.sin(Math.min(Math.PI, (t - GROW) * 12)) * size * 0.16 : 0;
    if (t >= 1) { if (act === 'fall') { act = 'stand'; t = 0; turn++; fetchPic(at(0).id).then((p) => { if (p && act === 'stand') asleep = p; }); talk(OOPS[oops++ % OOPS.length], 2400); } else { act = 'end'; if (queue.length) pour(); } }
  } else if (act === 'stand') { t += dt; if (t > 2700) { act = 'sip'; t = 0; } }
  else if (act === 'sip') {
    t = Math.min(1, t + dt / 1750); K = sip(t); M = -1; if (t > 0.5 && hero.classList.contains('is-out')) wear(null); gulp = t < 0.97 ? Math.sin(t * 44) * 0.03 * ease(clamp(t * 5)) : 0;
    if (t >= 1) { act = 'sleep'; out = null; mistOver(); if (oops === 1) talk(T('Can’t wait? Press me.'), 3600); }
  }
  if (huff) { // he breathes in, then fogs the glass from where he is to the far corner
    huff.t += dt; const u = clamp((huff.t - 520) / 1300), far = Math.hypot(Math.max(rest.x, W - rest.x), Math.max(rest.y, H - rest.y)) + 80; puff = huff.t < 520 ? 0.13 * ease(huff.t / 520) : 0.13 - 0.2 * ease(clamp((huff.t - 520) / 260)) + 0.07 * ease(clamp((huff.t - 1500) / 500));
    air.set([rest.x, rest.y + size * 0.1, far * 1.45 * (0.08 + 0.92 * u ** 0.8), huff.t < 520 ? 0 : 1 - ease(clamp((huff.t - 1500) / 900))]); if (huff.t > 2400) { huff = null; air.fill(0); }
  }
  rider.classList.toggle('is-sipping', act === 'sip' && t > 0.02 && t < 0.97 || !!huff && huff.t > 380 && huff.t < 1750);
  const full = act === 'sip' ? 0.2 * ease(clamp(t / 0.75)) : 0, s = Math.min(0.032, dt / 1000); bellyV += ((2 * Math.PI / 0.5) ** 2 * (full - belly) - 4 * Math.PI * 0.32 / 0.5 * bellyV) * s; belly += bellyV * s;
  const fat = 1 + belly + puff, sq = squash + gulp + drip; drip *= Math.exp(-dt / 110); cloud.style.transform = `translateY(${-hop.toFixed(1)}px) scale(${((1 + sq) * fat).toFixed(4)}, ${((1 - sq) * fat).toFixed(4)})`;
  eyes.x += (eyes.tx - eyes.x) * 0.16; eyes.y += (eyes.ty - eyes.y) * 0.16; const b = (at_ - eyes.blink) / 180; eyes.s = b >= 0 && b <= 1 ? 1 - 0.9 * Math.sin(Math.PI * b) : 1; if (b > 1) eyes.blink = at_ + 2600 + Math.random() * 3900;
  eyes.g.setAttribute('transform', `translate(${eyes.x.toFixed(1)} ${eyes.y.toFixed(1)}) translate(513 566) scale(1 ${eyes.s.toFixed(3)}) translate(-513 -566)`);
  run(dt); damp += ((act === 'sleep' || act === 'wait' || act === 'fall' && t < HIT ? 1 : 0) - damp) * Math.min(1, dt / 130);
  const covered = act === 'stand' || act === 'end', dots = res * thrift, cw = Math.round(W * dots), ch = Math.round(H * dots), c = gl.canvas; if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  if (covered) { D.fill(0); D.set([W / 2, H / 2, Math.hypot(W, H) * 2, 0]); M = 1; K = 0; }
  const dry = act === 'fall' && t <= HIT || act === 'wait' || act === 'sleep'; for (const k of bits) dye(k, !dry && !!out && wet(k.x, k.y));
  settle(dt); const U = prog.u; gl.useProgram(prog.p); gl.viewport(0, 0, cw, ch); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, out?.pic.tex ?? asleep.tex); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, asleep.fog);
  gl.uniform2f(U.S, W, H); gl.uniform1f(U.R, dots); gl.uniform1f(U.T, at_ / 1000 % 3600); gl.uniform1f(U.K, K); gl.uniform1f(U.M, M); gl.uniform1f(U.C, poured ? 1 : 0); gl.uniform1f(U.E, asleep.bright); gl.uniform4fv(U.FA, fit(asleep)); if (out) { gl.uniform4fv(U.FB, fit(out.pic)); const [r, g, bl, a] = out.shade; gl.uniform4f(U.SB, r / 255, g / 255, bl / 255, a); }
  gl.uniform4fv(U.D, D); gl.uniform4fv(U.Q, Q); gl.uniform4fv(U.H, air); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (damp > 0.02 && rain.length) { rain.forEach((d, i) => marks.set([d.x, d.y, d.r, Math.min(1, d.v / 150)], i * 4)); gl.useProgram(beads.p); gl.uniform1f(beads.u.R, dots); gl.uniform1f(beads.u.W, damp); gl.uniform4fv(beads.u.FA, fit(asleep)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); points(beads, marks, rain.length); gl.disable(gl.BLEND); }
  kick();
}
function kick() { if (!raf && prog && seen && !document.hidden) raf = requestAnimationFrame(frame); }

/* every second one drop leaves him and lands on the seconds, exactly when they change */
let drip = 0; const FALL = 560, bead = document.createElement('i'); bead.className = 'bead'; hero.append(bead);
function tick() {
  const ms = left(), next = ms % 1000 || 1000; if (ended) return;
  if (ms <= 0) { finish(); return; }
  if (!still.matches && seen && !document.hidden && (act === 'sleep' || act === 'wait')) {
    const from = rest.y + size * 0.2, wait = Math.max(0, next - FALL), big = ms < 11000 ? 1.9 : 1;
    if (next > FALL) { drip = 0.028 * big; bead.animate([{ transform: `translate3d(${rest.x}px, ${from}px, 0) scale(0)`, easing: 'ease-out' }, { transform: `translate3d(${rest.x}px, ${from + size * 0.06}px, 0) scale(${big}, ${big * 1.1})`, offset: 0.3, easing: 'cubic-bezier(.55,0,.95,.55)' }, { transform: `translate3d(${hit.x}px, ${hit.y}px, 0) scale(${big * 0.86}, ${big * 1.34})` }], { duration: FALL + 160, delay: Math.max(0, wait - 160), fill: 'none' }); }
    setTimeout(() => { if (act !== 'sleep' && act !== 'wait') return; splash(hit.x + (Math.random() - 0.5) * hit.w, hit.y, 0.8 * big); }, next);
  }
  setTimeout(() => { show(); tick(); }, next + 4);
  if (ms < 60_000 && !queue.length) { queue = feast(); queue.forEach((p) => fetchPic(p.id)); ['/landing.css', '/landing.js', '/templates.js', '/landing-hear.js'].forEach((href) => document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href }))); } // the site is here already when it opens
  document.body.classList.toggle('is-last', ms <= 10500);
}
function finish() { // the real thing: sparks write the year and burst into fireworks, it rains, the site opens by itself, and nobody has to press anything
  ended = true; show(); document.body.classList.remove('is-last'); document.body.classList.add('is-open'); $('h1').textContent = T('Happy New Year. Come in.'); things.length = 0; held = null; $('.lede').textContent = T('Your desktop doesn’t have to look the same any more.'); says.classList.remove('is-on');
  const go = () => { document.title = 'QloudUI'; if (/^\/opening\/?/.test(location.pathname)) location.replace('/'); else { const u = new URL(location.href); u.hash = ''; u.searchParams.delete('left'); location.replace(u.href); } }; // with a #part in the address the browser would only scroll
  try { sessionStorage.setItem('qloudui-midnight', '1'); } catch { /* a private window: the site opens without the last bit of the show */ }
  const show2027 = !still.matches, wait = show2027 ? 2150 : 0, long = prog ? 9000 : 6400; if (show2027) light(hero, { word: '2027', from: { x: hit.x, y: hit.y }, veil: 0.82, ms: long + 1600, room: wide ? rider.offsetLeft + size * 0.06 : W }); setTimeout(() => document.body.classList.add('is-lit'), wait);
  if (!queue.length) queue = feast(); const start = () => { if (!prog) flat(queue.pop(), true); else if (act === 'sleep' || act === 'stand') { out = null; pour(); } else setTimeout(start, 120); }; setTimeout(start, Math.max(0, wait - 350));
  const auto = () => { if ($('.card textarea')?.value.trim()) setTimeout(auto, 2000); else go(); }; setTimeout(auto, show2027 ? long + Math.random() * 900 : 3600); // not under someone who is still writing
   setTimeout(() => hero.addEventListener('click', go), 700); // or sooner, with a click anywhere
}

/* ---------- start ---------- */
const poke = () => { if (act !== 'sleep' || ended) { if (act === 'stand') talk(T('Shh. Watching.')); return; } peek(); };
rider.addEventListener('click', poke);
/* everything here can be touched: the glass, the numbers, the words and Qloudy himself */
let was = null, far = 0, wiped = new Float64Array(24 * 14), told_ = 0; const at2 = (e) => { const b = hero.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
function rub(p, r) { // a finger is a line, not a row of dots; the water it pushes aside runs down after it
  const from = was ?? p, d = Math.hypot(p.x - from.x, p.y - from.y), n = Math.max(1, Math.ceil(d / (r * 0.3))), t = performance.now(); for (let i = 1; i <= n; i++) { const x = mix(from.x, p.x, i / n), y = mix(from.y, p.y, i / n); wipe(x, y, r); const c = Math.floor(clamp(y / H, 0, 0.999) * 14) * 24 + Math.floor(clamp(x / W, 0, 0.999) * 24); wiped[c] = t; }
  for (const o of rain) if (o.r < 4.8 && Math.hypot(o.x - p.x, o.y - p.y) < r * 0.8) o.r = 0;
  far += d; if (far > 170) { far = Math.random() * 60; drop(p.x + (Math.random() - 0.5) * r, p.y + r * 0.8, 5 + Math.random() * 3.4, 20); }
  was = p; if (act !== 'sleep' || huff || !told_ && far < 60 && n < 3) return;
  const clean = wiped.reduce((k, w) => k + (t - w < 11000), 0) / wiped.length; if (clean > 0.045 && !told_) { told_ = 1; talk(T('There’s something behind it.'), 2600); }
  if (clean > 0.34) { wiped.fill(0); huff = { t: 0 }; talk([T('Hey. I just fogged that.'), T('Clean windows are for midnight.')][(told_++ - 1) % 2], 2800); }
}
hero.addEventListener('pointermove', (e) => { look(e.clientX, e.clientY); if (ended) return; const p = at2(e); shove(e); rub(p, held ? 20 : e.pointerType === 'mouse' && !e.buttons ? 30 : e.pointerType === 'mouse' ? 52 : 34); }, { passive: true });
hero.addEventListener('pointerdown', (e) => { look(e.clientX, e.clientY); if (ended) return; const p = at2(e); was = p; if (!e.target.closest('a, .btn')) splash(p.x, p.y, 1.2); }, { passive: true });
for (const n of ['pointerleave', 'pointerup', 'pointercancel']) hero.addEventListener(n, (e) => { if (n === 'pointerleave' || e.pointerType !== 'mouse') was = null; });

const things = []; let held = null, busy = 0, clock2 = 0; // a thing on a spring: x, y and turn, with their speeds
const thing = (el, stiff = 190, damp = 13) => { const o = { el, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, stiff, damp }; things.push(o); return o; };
function stir() { if (!busy) { clock2 = performance.now(); busy = requestAnimationFrame(spring); } }
function spring(now_) {
  const s = Math.min(0.032, Math.max(0.001, (now_ - clock2) / 1000)); clock2 = now_; busy = 0; let any = !!held;
  for (const o of things) {
    if (o !== held) { o.vx += (-o.stiff * o.x - o.damp * o.vx) * s; o.vy += (-o.stiff * o.y - o.damp * o.vy) * s; o.x += o.vx * s; o.y += o.vy * s; } else { o.x += (held.tx - o.x) * Math.min(1, s * 26); o.y += (held.ty - o.y) * Math.min(1, s * 26); }
    o.va += (-o.stiff * (o.a - (o === held ? clamp((held.tx - o.x) * 0.25, -14, 14) : 0)) - o.damp * o.va) * s; o.a += o.va * s;
    if (o !== held && Math.abs(o.x) + Math.abs(o.y) + Math.abs(o.a) < 0.05 && Math.abs(o.vx) + Math.abs(o.vy) + Math.abs(o.va) < 1) { if (o.on) { o.el.style.translate = o.el.style.rotate = ''; Object.assign(o, { x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, on: false }); } continue; }
    any = o.on = true; o.el.style.translate = `${o.x.toFixed(1)}px ${o.y.toFixed(1)}px`; o.el.style.rotate = `${o.a.toFixed(2)}deg`;
  }
  if (any) stir();
}
const swipe = { x: 0, y: 0, t: 0, vx: 0, vy: 0 };
function shove(e) { // passing by is enough to make them wobble
  const t = performance.now(), dt = Math.max(8, t - swipe.t) / 1000, vx = clamp((e.clientX - swipe.x) / dt, -2600, 2600), vy = clamp((e.clientY - swipe.y) / dt, -2600, 2600), fresh = t - swipe.t < 120; Object.assign(swipe, { x: e.clientX, y: e.clientY, t, vx, vy });
  if (held) { held.tx = e.clientX - held.fx; held.ty = e.clientY - held.fy; if (held === cloudy) shake(Math.hypot(vx, vy) * dt); stir(); return; }
  if (!fresh || Math.hypot(vx, vy) < 260) return;
  for (const o of things) { if (o === cloudy) continue; const r = o.el.getBoundingClientRect(); if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) continue; o.vx = clamp(o.vx + vx * 0.09, -420, 420); o.vy = clamp(o.vy + vy * 0.09, -420, 420); o.va = clamp(o.va + vx * 0.06, -240, 240); stir(); }
}
const grab = (o) => { let from = null; o.el.classList.add('can-hold');
  o.el.addEventListener('pointerdown', (e) => { if (ended || e.button) return; try { o.el.setPointerCapture(e.pointerId); } catch { /* it still works without */ } from = { x: e.clientX, y: e.clientY }; held = o; o.fx = e.clientX - o.x; o.fy = e.clientY - o.y; o.tx = o.x; o.ty = o.y; o.el.classList.add('is-held'); stir(); });
  const drop_ = (e) => { if (held !== o) return; held = null; o.el.classList.remove('is-held'); const fast = performance.now() - swipe.t < 90; o.vx = fast ? swipe.vx * 0.7 : 0; o.vy = fast ? swipe.vy * 0.7 : 0; o.moved = from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8; if (!o.moved && o !== cloudy) { o.vy = -520; o.va = (Math.random() - 0.5) * 420; } stir(); };
  o.el.addEventListener('pointerup', drop_); o.el.addEventListener('pointercancel', drop_); o.el.addEventListener('lostpointercapture', drop_); return o; };
$$('.num i').forEach((el) => grab(thing(el)));
function words() { // every word of the headline by itself; read aloud it stays one sentence
  const h = $('h1'), text = h.textContent, cuts = window.Intl?.Segmenter ? [...new Intl.Segmenter(LANG, { granularity: 'word' }).segment(text)].map((x) => x.segment) : text.split(/(\s+)/); h.textContent = '';
  let last_ = null; for (const w of cuts) { if (/^\s+$/.test(w)) { h.append(w); last_ = null; } else if (last_ && !/^[\p{L}\p{N}]/u.test(w)) last_.textContent += w; else { last_ = document.createElement('span'); last_.className = 'w'; last_.textContent = w; h.append(last_); } }
  $$('.w', h).forEach((el) => grab(thing(el, 230, 12)));
}
words();
const cloudy = grab(thing(rider, 120, 9)); let shaken = 0;
function shake(d) { // a cloud that is shaken rains
  shaken += d; if (shaken < 60 || act !== 'sleep') return; shaken = 0; for (let i = 0; i < 2; i++) drop(rest.x + (Math.random() - 0.5) * size * 0.7, rest.y + size * 0.3, 5 + Math.random() * 4.5, 160); if (++shakes === 9) talk(T('That tickles.'), 2200);
}
let shakes = 0;
rider.addEventListener('click', (e) => { if (cloudy.moved) { cloudy.moved = false; e.stopImmediatePropagation(); } }, true);

/* somebody was here before you: a finger writes the year in the fog */
const YEAR = ['M6 30C8 2 60-2 60 32C60 58 22 74 5 98C24 92 46 95 66 95', 'M116 5C82 5 82 97 116 97C152 97 152 5 116 5', 'M176 30C178 2 230-2 230 32C230 58 192 74 175 98C194 92 216 95 236 95', 'M254 7C276 9 294 8 312 5C296 36 284 66 278 99'];
const WAVE = 'M-20 70C60 10 120 20 160 60S280 110 345 30C330 90 250 150 160 150S20 160-10 210';
async function write() {
  const w = $('.words').getBoundingClientRect(), b = hero.getBoundingClientRect(), text = Math.max(...$$('.w, .lede').map((e) => e.getBoundingClientRect().right)) - b.left, low = $('.clock').getBoundingClientRect().top - b.top, high = $('.top').getBoundingClientRect().bottom - b.top;
  const x0 = wide ? text + 36 : W * 0.1, x1 = wide ? rest.x - size * 0.5 - 24 : W * 0.9, y0 = wide ? high : w.bottom - b.top, y1 = low, fits = Math.min((x1 - x0) / 318, (y1 - y0) * 0.66 / 100), k = fits < 0.55 ? W / 318 : fits; const year = fits >= 0.55; if (!year && wide) return; const ox = (x0 + x1) / 2 - 159 * k, c = $('.clock').offsetHeight, ky = year ? k : Math.min(k, c / 190), oy = year ? (y0 + y1) / 2 - 50 * k : low + c / 2 - 110 * ky, r = year ? Math.max(9, 8.6 * k) : 26; // a phone has no room for the year: there the finger just wipes
  for (const d of year ? YEAR : [WAVE]) { const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); line.setAttribute('d', d); const all = line.getTotalLength(); let done = 0; const start = performance.now(), ms = all * 2.1;
    while (done < all) { await new Promise(requestAnimationFrame); if (act !== 'sleep' || ended) return; const to = all * ease(clamp((performance.now() - start) / ms)); while (done < to) { done = Math.min(to, done + r * 0.3 / k); const q = line.getPointAtLength(done); wipe(ox + q.x * k, oy + q.y * ky, r); } if (to >= all) break; }
    const end = line.getPointAtLength(all); drop(ox + end.x * k, oy + end.y * ky + r, 5.4 + Math.random() * 2.4, 10); await new Promise((n) => setTimeout(n, 130)); }
  talk(T('Go on. Wipe the glass.'), 4200);
}
new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); }).observe(hero);
document.addEventListener('visibilitychange', () => { last = performance.now(); show(true); kick(); });
addEventListener('resize', () => { measure(); kick(); });
if (left() <= 0 && !told('at')) location.replace('/'); else tick();
measure(); document.fonts?.ready.then(measure);
if (gl && wake()) {
  gl.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); prog = null; hero.classList.add('is-flat'); });
  fetchPic(at(0).id).then((p) => { if (!p) return; asleep = p; hero.classList.add('is-awake'); last = performance.now(); mistOver(); kick(); setTimeout(() => { if (act === 'sleep' && left() > 60_000 && scrollY < 80) write(); }, 900); });
} else hero.classList.add('is-flat');
hero.classList.add('is-ready');
for (const f of ['early', 'ask', 'hello']) void import(`/opening/${f}.js`);
