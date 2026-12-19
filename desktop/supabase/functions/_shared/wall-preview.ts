/*
 * The sizes of a posted wallpaper's two previews, drawn on the server from the checked original (check-submission/draw.ts), never
 * taken from the poster's browser: the marked one anyone can open, at most Full HD with QloudUI's name across it, and the clean one
 * for accounts, at most 1280 px. The same sums as the app's own preview (src/community.ts, wallFiles), so both look alike.
 */
export const JPEG_MOST = 1_000_000; // the check's limit for a preview (MAX_COVER)
export const QUALITIES = [85, 75, 60, 45];

type Size = { width: number; height: number };
const fit = (width: number, height: number, most: number): Size => { const k = Math.min(1, most / Math.max(width, height)); return { width: Math.round(width * k), height: Math.round(height * k) }; };

export function previewSizes(width: number, height: number): { preview: Size; look: Size; mark: Size } {
  const preview = fit(width, height, 1920), w = Math.min(preview.width, (preview.height * 16) / 9) * 0.9; // the name as wide as fits, standing or lying
  return { preview, look: fit(width, height, 1280), mark: { width: Math.round(w), height: Math.round((w * 9) / 16) } };
}
