/*
 * A GIF from drawn frames, in the browser: 255 colours picked from the frames themselves and one for "same as before", so the parts that
 * stay still are stored once. Every frame has w x h pixels as RGBA, the way getImageData gives them.
 */
const STILL = 255; // the colour number that means: leave this pixel as it was

/** Up to 255 colours that fit these pixels: the widest box of colours is cut in half until there are enough (median cut). */
export function coloursOf(frames: Uint8ClampedArray[], most = STILL): number[][] {
  // each frame starts somewhere else: a step that divides the width would look at the same few columns every time
  const all: number[][] = [], step = Math.max(1, Math.floor(frames.reduce((n, f) => n + f.length / 4, 0) / 60_000));
  for (const [n, f] of frames.entries()) for (let i = ((n * 7919) % step) * 4; i < f.length; i += 4 * step) all.push([f[i], f[i + 1], f[i + 2]]);
  const boxed = (px: number[][]) => { const span = [0, 1, 2].map((c) => { let lo = 255, hi = 0; for (const p of px) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; } return hi - lo; }), c = span.indexOf(Math.max(...span)); return { px, c, size: span[c] * Math.sqrt(px.length) }; };
  const boxes = [boxed(all)];
  while (boxes.length < most) {
    const i = boxes.reduce((m, b, j) => (b.size > boxes[m].size ? j : m), 0), b = boxes[i];
    if (!b.size) break; // every box holds one colour
    b.px.sort((x, y) => x[b.c] - y[b.c]);
    const same = (i: number) => b.px[i][b.c] === b.px[i - 1][b.c]; // the same shade stays in one box: the nearest place where it changes
    let half = b.px.length >> 1, down = half;
    while (half < b.px.length && same(half)) half++;
    if (half === b.px.length) { while (same(down)) down--; half = down; }
    boxes.splice(i, 1, boxed(b.px.slice(0, half)), boxed(b.px.slice(half)));
  }
  return boxes.map(({ px }) => [0, 1, 2].map((c) => Math.round(px.reduce((n, p) => n + p[c], 0) / px.length)));
}

// a fixed pattern of small offsets, so a soft sky has no bands and a still pixel gets the same colour in every frame
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x - 7.5) * .8);

/** GIF's own compression (LZW): pixels become codes of 9 to 12 bits. */
function squeeze(px: Uint8Array, out: number[]) {
  const next = new Uint16Array(4096 * 256);
  let bits = 9, code = 258, hold = 0, held = 0, block: number[] = [];
  const put = (c: number) => {
    hold |= c << held; held += bits;
    while (held >= 8) { block.push(hold & 255); hold >>>= 8; held -= 8; if (block.length === 255) { out.push(255, ...block); block = []; } }
  };
  out.push(8); put(256);
  let at = px[0];
  for (let i = 1; i < px.length; i++) {
    const k = at * 256 + px[i], seen = next[k];
    if (seen) { at = seen; continue; }
    put(at); at = px[i];
    if (code < 4096) { if (code === 1 << bits) bits++; next[k] = code++; }
    else { put(256); next.fill(0); bits = 9; code = 258; }
  }
  put(at);
  if (code === 1 << bits && bits < 12) bits++;
  put(257);
  if (held) block.push(hold & 255);
  if (block.length) out.push(block.length, ...block);
  out.push(0);
}

/** The file. `delay` is in hundredths of a second. It loops for good. `rest` lets the page breathe between frames. */
export async function gifOf(frames: Uint8ClampedArray[], w: number, h: number, delay: number, rest = async () => {}): Promise<Uint8Array> {
  const colours = coloursOf(frames), near = new Int16Array(1 << 18).fill(-1), two = (n: number) => [n & 255, n >> 8];
  const nearest = (r: number, g: number, b: number) => {
    const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    if (near[k] >= 0) return near[k];
    let best = 0, far = Infinity;
    for (let i = 0; i < colours.length; i++) { const c = colours[i], d = 3 * (c[0] - r) ** 2 + 6 * (c[1] - g) ** 2 + (c[2] - b) ** 2; if (d < far) { far = d; best = i; } }
    return (near[k] = best);
  };
  const to = (x: number) => (x < 0 ? 0 : x > 255 ? 255 : x), parts: Uint8Array[] = [], head: number[] = [];
  head.push(...new TextEncoder().encode("GIF89a"), ...two(w), ...two(h), 0xf7, 0, 0);
  for (let i = 0; i < 256; i++) head.push(...(colours[i] ?? [0, 0, 0]));
  head.push(0x21, 0xff, 11, ...new TextEncoder().encode("NETSCAPE2.0"), 3, 1, 0, 0, 0);
  parts.push(new Uint8Array(head));
  const before = new Uint8Array(w * h).fill(STILL);
  for (const f of frames) {
    const px = new Uint8Array(w * h), out: number[] = [0x21, 0xf9, 4, 0x05, ...two(delay), STILL, 0, 0x2c, 0, 0, 0, 0, ...two(w), ...two(h), 0];
    for (let i = 0; i < px.length; i++) {
      const d = BAYER[((((i / w) | 0) & 3) << 2) | (i % w & 3)], j = i * 4, c = nearest(to(f[j] + d), to(f[j + 1] + d), to(f[j + 2] + d));
      px[i] = c === before[i] ? STILL : (before[i] = c);
    }
    squeeze(px, out); parts.push(Uint8Array.from(out));
    await rest();
  }
  parts.push(new Uint8Array([0x3b]));
  const file = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { file.set(p, at); at += p.length; }
  return file;
}
