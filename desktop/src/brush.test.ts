// @vitest-environment node
import { expect, it } from "vitest";
import { brush, painted } from "./brush";

const W = 192, H = 108;
/** Night sky, a bright lamp on the right, and a left edge that is not bright enough to glow. */
const picture = (edge = 0) => { const p = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) { const x = i % W, lamp = x > 140 && x < 150; p.set(lamp ? [255, 230, 150, 255] : [40, 40, 90, 255], i * 4); if (!x) p.set([40 + edge, 40 + edge, 90 + edge, 255], i * 4); } return p; };
const mean = (p: Uint8ClampedArray, from: number, to: number, c: number) => { let s = 0, n = 0; for (let y = 0; y < H; y++) for (let x = from; x < to; x++) { s += p[(y * W + x) * 4 + c]; n++; } return s / n; };

it("paints: the surface varies, the colours and the shapes stay, and the same drawing gives the same picture", async () => {
  const a = picture(), b = picture(); await brush(a, W, H); await brush(b, W, H);
  expect(a).toEqual(b);
  expect(new Set(Array.from({ length: 80 }, (_, x) => a[(50 * W + 20 + x) * 4 + 2])).size).toBeGreaterThan(5);
  expect(Math.abs(mean(a, 20, 100, 2) - 90)).toBeLessThan(12);
  expect(mean(a, 142, 148, 0)).toBeGreaterThan(220);
  expect(a.filter((_, i) => i % 4 === 3).every((v) => v === 255)).toBe(true);
});
it("the left edge of the picture changes nothing far from it", async () => {
  const a = picture(), b = picture(50); await brush(a, W, H); await brush(b, W, H);
  expect(Math.abs(mean(a, 60, 130, 0) - mean(b, 60, 130, 0))).toBeLessThan(0.5);
});
it("hands the drawing back as it came when this window can't read pixels", async () => {
  const png = new Blob(["x"], { type: "image/png" }); expect(await painted(png)).toBe(png);
});
