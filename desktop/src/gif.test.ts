import { expect, it } from "vitest";
import { coloursOf, gifOf } from "./gif";

/** Reads a GIF back the way a viewer does, written apart from the maker so a shared mistake shows. */
function read(b: Uint8Array) {
  const u16 = (i: number) => b[i] | (b[i + 1] << 8), w = u16(6), h = u16(8), table = [...Array(256)].map((_, i) => [...b.slice(13 + i * 3, 16 + i * 3)]);
  const screen: number[][] = Array(w * h).fill([-1, -1, -1]), frames: number[][][] = []; let i = 13 + 768, clear = -1, delay = 0, loops = false;
  while (b[i] !== 0x3b) {
    if (b[i] === 0x21) { if (b[i + 1] === 0xf9) { clear = b[i + 3] & 1 ? b[i + 6] : -1; delay = u16(i + 4); } else loops = true; i += 2; while (b[i]) i += b[i] + 1; i++; continue; }
    expect(b[i]).toBe(0x2c); i += 10; const min = b[i++], data: number[] = [];
    while (b[i]) { data.push(...b.slice(i + 1, i + 1 + b[i])); i += b[i] + 1; } i++;
    const CLEAR = 1 << min, px: number[] = []; let bits = min + 1, pos = 0, dict: number[][] = [], prev: number[] | null = null;
    const start = () => { dict = [...Array(CLEAR + 2)].map((_, k) => [k]); bits = min + 1; prev = null; };
    for (start(); ;) {
      let c = 0; for (let k = 0; k < bits; k++, pos++) c |= ((data[pos >> 3] >> (pos & 7)) & 1) << k;
      if (c === CLEAR) { start(); continue; } if (c === CLEAR + 1) break;
      const now: number[] = dict[c] ?? [...prev!, prev![0]]; px.push(...now);
      if (prev && dict.length < 4096) dict.push([...prev, now[0]]);
      if (dict.length === 1 << bits && bits < 12) bits++;
      prev = now;
    }
    expect(px).toHaveLength(w * h); px.forEach((c, k) => { if (c !== clear) screen[k] = table[c]; }); frames.push([...screen]);
  }
  return { w, h, frames, delay, loops };
}
const frame = (w: number, h: number, at: (x: number, y: number) => number[]) => Uint8ClampedArray.from(Array.from({ length: w * h }, (_, i) => [...at(i % w, (i / w) | 0), 255]).flat());
const worst = (f: Uint8ClampedArray, got: number[][]) => Math.max(...got.map((p, i) => Math.max(...p.map((v, c) => Math.abs(v - f[i * 4 + c])))));

it("a viewer gets the same pictures back, looping", async () => {
  const at = (n: number) => frame(40, 30, (x, y) => (x === n * 4 && y > 10 ? [250, 60, 40] : y < 15 ? [20, 30, 90] : [10, 90, 30])), fs = [at(0), at(1), at(2)];
  const got = read(await gifOf(fs, 40, 30, 8));
  expect([got.w, got.h, got.delay, got.loops, got.frames.length]).toEqual([40, 30, 8, true, 3]);
  got.frames.forEach((g, i) => expect(worst(fs[i], g)).toBeLessThanOrEqual(1));
});
it("stays right through every code length and a full table, on noisy pictures", async () => {
  let s = 7; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) >> 16;
  const shades = [...Array(60)].map((_, i) => [(i & 3) * 80 + 8, ((i >> 2) & 3) * 80 + 8, (i >> 4) * 80 + 8]); // far apart, so a wrong one shows
  for (const [w, h] of [[150, 100], [7, 3], [1, 1], [64, 4], [17, 15]]) {
    const fs = [0, 1].map(() => frame(w, h, () => shades[rnd() % 60])), got = read(await gifOf(fs, w, h, 8));
    got.frames.forEach((g, i) => expect(worst(fs[i], g)).toBeLessThanOrEqual(1));
  }
});
it("a subject in a narrow column keeps its own colour, whatever the size", () => {
  for (const [w, h, n] of [[60, 1000, 60], [480, 480, 10]]) { // 60 x 60 x 1000 looks at every 60th pixel: without a new start in each frame that is one column
    const red = frame(w, h, (x) => (x > w * .88 && x < w * .9 ? [250, 20, 20] : [x % 256, x % 256, 120])), near = coloursOf(Array(n).fill(red)).some(([r, g]) => r > 200 && g < 60);
    expect(near).toBe(true);
  }
});
it("what stays still costs almost nothing", async () => {
  const f = frame(200, 100, (x, y) => [x, y * 2, 120]), one = (await gifOf([f], 200, 100, 8)).length, ten = (await gifOf(Array(10).fill(f), 200, 100, 8)).length;
  expect(ten - one).toBeLessThan(one);
  expect(coloursOf([f])).toHaveLength(255);
});
