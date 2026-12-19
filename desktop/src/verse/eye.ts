/* What the picture search's page (look.ts) and the script that prepares the library for it (scripts/verse-pictures.mjs) must do the same way. */
export const SIZE = 224;
const MEAN = [0.48145466, 0.4578275, 0.40821073], STD = [0.26862954, 0.26130258, 0.27577711]; // the model's own (TinyCLIP)
/** Pixels (red, green, blue, see-through) as the model wants them: one colour after the other. */
export function tensorOf(px: ArrayLike<number>) {
  const n = SIZE * SIZE, t = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) t[c * n + i] = (px[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  return t;
}
/** The same direction, one long: then multiplying two of them says how alike they are. */
export function unit(v: ArrayLike<number>) {
  const a = Float32Array.from(v), d = Math.hypot(...a) || 1;
  return a.map((x) => x / d);
}
