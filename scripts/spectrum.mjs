// Qloudy Verse's way in, shared by the landing page (scripts/build.mjs, through verse.mjs) and the Marketplace (desktop/src/verse-door.tsx):
// every wallpaper as one strip of its own colours, ordered as a rainbow, so the whole library reads as one spectrum. No Node here: the app bundles it.

/** A colour as hue (0 to 360), how colourful it looks (0 to 1) and lightness (0 to 1). */
export const hsl = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, c: d, l }; // c: how colourful it looks, which near black and near white is little
};
/** A picture's most colourful colour: most of ours are mostly dark, and this is the one you remember. */
export const accentOf = (w) => w.colours.reduce((a, b) => (hsl(b).c > hsl(a).c ? b : a));
/** The pictures as a rainbow from red, then the grey ones from light to dark. */
export const spectrumOf = (walls) => walls.map((w) => {
  const { h, c, l } = hsl(accentOf(w));
  return { w, k: c < 0.14 ? 400 + (1 - l) : (h + 20) % 360 };
}).sort((a, b) => a.k - b.k).map((x) => x.w);
/** One strip: that colour at the top, melting into the picture's main one, like a sky over the picture. */
export const stripOf = (w) => `linear-gradient(180deg,${accentOf(w)} 8%,${w.colours[0]} 92%)`;
/** All its colours, lightest to darkest: what an open strip shows on the landing page, where pictures with our name across them don't belong. */
export const paletteOf = (w) => `linear-gradient(160deg,${[...w.colours].sort((a, b) => hsl(b).l - hsl(a).l).join(',')})`;
