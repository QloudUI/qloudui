/*
 * A posted wallpaper's previews, drawn here from the checked original (audit B-01): the marked one goes to the public bucket, so it is
 * always the same picture as the original and always carries QloudUI's name, whatever the poster's browser sent.
 * Deno only (an npm: import), so the tests don't run it: try it with `supabase functions serve` and one real wallpaper before deploying.
 * Supabase warns that large pictures can pass a function's memory or time limit; then this throws or answers null and the
 * submission is refused, never published with the poster's own preview.
 */
import { CompositeOperator, Gravity, ImageMagick, initializeImageMagick, MagickFormat, type IMagickImage } from "npm:@imagemagick/magick-wasm@0.0.47";
import { MARK } from "../_shared/mark.ts";
import { JPEG_MOST, previewSizes, QUALITIES } from "../_shared/wall-preview.ts";
import type { Draw } from "../_shared/submission.ts";

const PKG = "npm:@imagemagick/magick-wasm@0.0.47";
let ready: Promise<void> | null = null;
// once per instance, and only when a wallpaper comes: themes never wait for it. A failed start is tried again next time
const start = () => ready ??= (async () => {
  const wasm = await Deno.readFile(new URL(import.meta.resolve(`${PKG}/magick.wasm`))).catch(() => Deno.readFile(new URL("magick.wasm", import.meta.resolve(PKG)))); // the package's export, or Supabase's example
  await initializeImageMagick(wasm);
})().catch((e) => { ready = null; throw e; });
const mark = Uint8Array.from(atob(MARK), (c) => c.charCodeAt(0));

/** A JPEG with no notes in it, under the preview limit, or null. */
const jpeg = (img: IMagickImage) => {
  img.strip();
  for (const q of QUALITIES) { img.quality = q; const out = img.write(MagickFormat.Jpeg, (d) => d.slice()); if (out.length <= JPEG_MOST) return out; }
  return null;
};

export const draw: Draw = async (original) => {
  await start();
  return ImageMagick.read(original, (img) => {
    const width = img.width, height = img.height, s = previewSizes(width, height);
    const look = img.clone((l) => { l.resize(s.look.width, s.look.height); return jpeg(l); });
    img.resize(s.preview.width, s.preview.height);
    ImageMagick.read(mark, (m) => { m.resize(s.mark.width, s.mark.height); img.compositeGravity(m, Gravity.Center, CompositeOperator.Over); });
    const preview = jpeg(img);
    return preview && look ? { preview, look, width, height } : null;
  });
};
