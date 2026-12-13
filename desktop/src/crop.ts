import { headerSize, MAX_BYTES, MAX_PIXELS, MAX_SIDE, sniff } from "./pictures";

/** The biggest piece of an iw × ih picture with the shape of w × h, from its middle. */
export function middle(iw: number, ih: number, w: number, h: number) {
  const k = Math.min(iw / w, ih / h), sw = w * k, sh = h * k;
  return { x: (iw - sw) / 2, y: (ih - sh) / 2, w: sw, h: sh };
}

/**
 * A picked picture as a w × h JPEG, or in plain words why not. It's checked by its bytes, not its name, and drawn again, which
 * drops hidden details such as where a photo was taken.
 * shortcut: always cut from the middle; add a way to move it if people ask for one.
 */
export async function cropped(f: Blob, w: number, h: number): Promise<Blob | string> {
  if (f.size > MAX_BYTES) return `That picture is over ${MAX_BYTES / 1_000_000} MB. Pick a smaller one.`;
  const b = await f.arrayBuffer().then((x) => new Uint8Array(x), () => null);
  if (!b) return "That picture couldn't be read. It may have moved, or still be online only.";
  const kind = sniff(b);
  if (!kind) return "That isn't a JPEG, PNG or WebP picture.";
  const d = headerSize(b, kind); // read before decoding, so a picture that claims to be huge can't fill memory
  if (d && (d.width > MAX_SIDE || d.height > MAX_SIDE || d.width * d.height > MAX_PIXELS)) return `That picture is ${d.width} × ${d.height} pixels. Pictures can be up to ${MAX_SIDE} pixels on a side.`;
  try {
    if (!d?.width || !d.height) throw 0;
    const img = await createImageBitmap(f), m = middle(img.width, img.height, w, h), c = new OffscreenCanvas(w, h), g = c.getContext("2d")!;
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); // a see-through PNG would turn black as a JPEG
    g.imageSmoothingQuality = "high";
    g.drawImage(img, m.x, m.y, m.w, m.h, 0, 0, w, h); img.close();
    return await c.convertToBlob({ type: "image/jpeg", quality: 0.86 });
  } catch { return "That picture couldn't be opened. It may be damaged."; }
}
