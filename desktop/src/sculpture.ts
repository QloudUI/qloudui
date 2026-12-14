/*
 * The QR code as a sculpture of glass drops hanging in the air. From the front they line up as the code; turned a quarter, the
 * same drops line up as a photo. Nothing moves between the two: each drop sits where a dark square of the code (x, y) and a dot
 * of the photo (z, y) meet, and is painted ink in front and the photo's colour on its sides. After Michael Murphy's hanging
 * balls ("Perceptual Shift", 2015), which make one picture from one spot.
 */
export type Drop = { x: number; y: number; z: number };

/** The fewest drops that cover every dark square from the front and every dot of the photo from the side. */
export function sculpt(dark: boolean[][]): Drop[] {
  let seed = 7;
  const roll = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
  const mixed = (list: number[]) => { for (let i = list.length - 1; i > 0; i--) { const j = roll(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  return dark.flatMap((row, y) => {
    const xs = mixed(row.flatMap((on, x) => (on ? x : []))), zs = mixed(row.map((_, z) => z));
    return xs.length ? zs.map((z, i) => ({ x: xs[i % xs.length], y, z })) : [];
  });
}

/** The angle to come to rest at: the code (0) or the photo from either side (90, -90), never the code from behind. */
export function rest(a: number) {
  const q = Math.round(a / 90);
  return (Math.abs(q % 4) === 2 ? (a < q * 90 ? q - 1 : q + 1) : q) * 90;
}

/** The nearest angle that shows the other side: the photo a quarter on, or the code facing you. */
export const other = (a: number) => (a % 360 ? Math.round(a / 360) * 360 : a + 90);

/** How close the code is to facing you, 0 to 1 over the last 20 degrees. The corner eyes are what a scanner looks for first, so there their drops give way to smooth rings. */
export const facing = (a: number) => Math.max(0, (Math.cos((a * Math.PI) / 180) - 0.94) / 0.06);

const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), srgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const bright = (l: number[]) => 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
/** The same hue as ink: richer, and always dark enough to read on a white cloud (at least 8:1). */
export function deep(c: number[]) {
  const l = c.map(lin), y = bright(l), rich = l.map((v) => Math.max(0, y + (v - y) * 2.1)), was = bright(rich) || 1, k = Math.min(0.07, Math.max(0.035, was)) / was;
  return rich.map((v) => srgb(Math.min(1, v * k)));
}

/** A picture as n × n dots, cut square from its middle. */
export async function dots(src: string, n: number) {
  const img = new Image(); img.crossOrigin = "anonymous"; img.src = src; await img.decode();
  const c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d", { willReadFrequently: true })!, s = Math.min(img.naturalWidth, img.naturalHeight);
  g.fillStyle = "#fff"; g.fillRect(0, 0, n, n); // white where the picture is see-through, like the cloud behind it
  g.imageSmoothingQuality = "high"; g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, n, n);
  return g.getImageData(0, 0, n, n).data;
}

const VERT = `#version 300 es
in vec2 q; in vec4 at; in vec3 ink, side; uniform float view; out vec2 p; flat out vec3 a, b; flat out vec2 hazeRing;
uniform vec2 wave;
void main() { p = q * 1.06; a = ink; b = side;
  float d = length(at.xy) / view, w = wave.y * exp(-pow((d - wave.x) * 9., 2.)); hazeRing = vec2(at.w, w);
  gl_Position = vec4((at.xy + p * at.z) / view * vec2(1, -1), 0, 1); }`;
// a glass bead: lit from where the pointer is, a bright curve on the far side where the light comes through, and paint that
// changes from the ink in front to the photo's colour on the sides. Once the drops are in line they swell into rounded tiles that
// close the gaps between them: a scanner reads that far better than separate dots, and the photo gets clearer
const FRAG = `#version 300 es
precision highp float; in vec2 p; flat in vec3 a, b; flat in vec2 hazeRing; uniform vec2 turn, light; uniform float lean; out vec4 o;
void main() { float k = 2. + mix(1.1, 3., step(lean, 0.)) * smoothstep(.9, 1., abs(lean)), r = pow(pow(abs(p.x), k) + pow(abs(p.y), k), 1. / k), e = fwidth(r); if (r > 1. + e) discard;
  vec3 n = vec3(vec2(p.x, -p.y) * r / max(length(p), 1e-4), sqrt(max(1. - r * r, 0.))), l = normalize(vec3(light, .9));
  float x = abs(n.x * turn.y - n.z * turn.x), z = n.x * turn.x + n.z * turn.y;
  float photo = smoothstep(-.14, .14, x - abs(z) - lean * 1.15);
  vec3 c = mix(a, b, photo);
  c *= mix(.8, .88, photo) + mix(.3, .16, photo) * max(dot(n, l), 0.);
  c += mix(a * 1.5, b * .3, photo) * smoothstep(.3, 1., dot(n.xy, -normalize(light))) * smoothstep(.5, .9, r);
  c = mix(c, vec3(.86, .92, 1.), hazeRing.x);
  c += pow(max(dot(n, l), 0.), 46.) * (.85 - (lean > 0. ? .5 : .72) * lean * lean) + hazeRing.y * (.2 + .6 * n.z) * vec3(.45, .72, 1.);
  float alpha = 1. - smoothstep(1. - e, 1. + e, r); o = vec4(c * alpha, alpha); }`;

const coarse = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

export const ROOM = 1.8; // the canvas is this much wider than the code, so the drops have air around them as they turn

/** Draws the sculpture at an angle. Null without WebGL 2 or a graphics chip to run it: the flat code under the canvas stays. */
export function stage(canvas: HTMLCanvasElement, dark: boolean[][], ink: ArrayLike<number>, photo: ArrayLike<number>) {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(kind)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const n = dark.length, mid = (n - 1) / 2, view = (n / 2) * ROOM, at = (name: string) => gl.getUniformLocation(prog, name);
  const u = { view: at("view"), turn: at("turn"), light: at("light"), lean: at("lean"), wave: at("wave") };
  const colour = (d: ArrayLike<number>, x: number, y: number) => [0, 1, 2].map((i) => d[(y * n + x) * 4 + i] / 255);
  const eye = (x: number, y: number) => (x < 7 || x >= n - 7) && y < 7 || x < 7 && y >= n - 7;
  const drops = sculpt(dark).map((d, i) => ({
    x: d.x - mid, y: d.y - mid, z: d.z - mid, eye: eye(d.x, d.y),
    ink: deep(colour(ink, d.x, d.y)), right: colour(photo, d.z, d.y), left: colour(photo, n - 1 - d.z, d.y), // turned the other way, the photo still reads the right way round
    off: [Math.sin(i * 12.9) * n * 0.1, Math.sin(i * 78.2) * n * 0.1, Math.sin(i * 37.7) * n * 0.1], sx: 0, sy: 0, sz: 0, k: 1,
  }));
  const data = new Float32Array(drops.length * 10);
  const buffer = (name: string, size: number, stride: number, offset: number, each: number) => { const i = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride, offset); gl.vertexAttribDivisor(i, each); };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); buffer("q", 2, 0, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); buffer("at", 4, 40, 0, 1); buffer("ink", 3, 40, 16, 1); buffer("side", 3, 40, 28, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    /** angle in degrees; light: where it comes from, -1 to 1 each way; wave: how far a ring of light has run (0 to 1), or null */
    draw(angle: number, light: [number, number], wave: number | null) {
      const near = facing(angle);
      const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, coarse() ? 1.5 : 2)); // a phone: fewer pixels a frame, the drops look the same
      if (canvas.width !== size) canvas.width = canvas.height = size;
      const t = (angle * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t), between = Math.sin(2 * t) ** 2; // 0 on the code and on the photo, 1 halfway
      const tip = 0.42 * between, st = Math.sin(tip), ct = Math.cos(tip);
      for (const d of drops) {
        const x = d.x + d.off[0] * between, y = d.y + d.off[1] * between, z = d.z + d.off[2] * between, depth = z * c - x * s;
        d.sz = y * st + depth * ct; d.k = (1 - 0.1 * between) / (1 - (0.42 * between * d.sz) / n); // it only has perspective on the way: straight on, every row of drops has to fall in line
        d.sx = (x * c + z * s) * d.k; d.sy = (y * ct - depth * st) * d.k;
      }
      drops.sort((a, b) => a.sz - b.sz).forEach((d, i) => data.set([d.sx, d.sy, (d.eye ? 0.54 * (1 - near) : 0.54) * d.k, between * 0.5 * Math.max(0, 0.5 - d.sz / n), ...d.ink, ...(s < 0 ? d.left : d.right)], i * 10));
      gl.viewport(0, 0, size, size); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.uniform1f(u.view, view); gl.uniform2f(u.turn, s, c); gl.uniform2f(u.light, ...light); gl.uniform1f(u.lean, Math.cos(2 * t));
      gl.uniform2f(u.wave, (wave ?? 0) * 1.1, wave === null ? 0 : 1 - wave);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, drops.length);
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
