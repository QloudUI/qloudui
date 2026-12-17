/*
 * What a picture, cursor, sound or icon really is, read the way its kind is written, and which parts of it aren't the picture or the
 * sound itself: notes, a camera's details, a colour profile, or anything someone tucked in there. The app takes those out before it
 * hands a theme in (bundle.ts), and QloudUI's server refuses a file that still has them (submission-check.ts).
 * What the pixels or the sound hold, or what follows the last pixel in their packed data, can't be judged here: that's what reports are for.
 */
type Is = "jpg" | "png" | "webp" | "wav" | "ani" | "ico" | "cur";
/** end: where the file ends. extra: the parts, from and to, that don't belong in it. */
export type Real = { is: Is; end: number; extra: [number, number][] };
// the parts that belong, and the most bytes each may have. Each comes once, but for PNG's IDAT
const PNG: Record<string, number> = { IHDR: 13, PLTE: 768, tRNS: 256, gAMA: 4, cHRM: 32, sRGB: 1, sBIT: 4, cICP: 4 };
const RIFF: Record<string, { is: Is; most: Record<string, number> } | undefined> = {
  WEBP: { is: "webp", most: { VP8X: 10, ALPH: Infinity, "VP8 ": Infinity, VP8L: Infinity } },
  WAVE: { is: "wav", most: { "fmt ": 40, fact: 4, data: Infinity } },
  ACON: { is: "ani", most: { anih: 36, rate: 4096, "seq ": 4096, LIST: Infinity } },
};
const JPG = [0xdb, 0xc0, 0xc1, 0xc2, 0xc4, 0xda, 0xdd];
const MAX_PARTS = 20_000; // a 20 MB PNG has a few thousand. Millions of empty ones would only cost the server time

/** Null: none of these kinds, cut off, or without the picture or sound it should hold. */
export function realFile(b: Uint8Array): Real | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), ascii = (at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n)), extra: [number, number][] = [], has = new Set<string>();
  const belongs = (most: Record<string, number>, kind: string, n: number) => n <= (most[kind] ?? -1) && !has.has(kind) && !!has.add(kind);
  let parts = 0;
  try { // reading past the end throws: the file is cut off
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
      for (let i = 2; ;) {
        if (v.getUint8(i) !== 0xff || ++parts > MAX_PARTS) return null;
        const m = v.getUint8(i + 1);
        if (m === 0xff) { i++; continue; } // a fill byte
        if (m === 0xd9) return has.has("size") && has.has("scan") ? { is: "jpg", end: i + 2, extra } : null;
        if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) return null; // these have no place between the parts
        const n = 2 + v.getUint16(i + 2);
        if (m >= 0xc0 && m <= 0xc2) { if (n !== 10 + 3 * v.getUint8(i + 9) || has.has("size")) return null; has.add("size"); }
        // besides the picture's own parts only two plain headers stay: JFIF without its small picture, and Adobe's colour mark
        if (!JPG.includes(m) && !(m === 0xe0 && ascii(i + 4, 5) === "JFIF\0" && belongs({ JFIF: 18 }, "JFIF", n)) && !(m === 0xee && ascii(i + 4, 5) === "Adobe" && belongs({ Adobe: 16 }, "Adobe", n))) extra.push([i, i + n]);
        if (m === 0xda && n !== 8 + 2 * v.getUint8(i + 4)) return null;
        i += n;
        if (m === 0xda) { has.add("scan"); while (!(v.getUint8(i) === 0xff && v.getUint8(i + 1) !== 0 && !(v.getUint8(i + 1) >= 0xd0 && v.getUint8(i + 1) <= 0xd7))) i++; } // the picture itself, up to the next marker
      }
    }
    if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") {
      if (ascii(12, 4) !== "IHDR" || v.getUint32(8) !== 13) return null;
      for (let i = 8; ;) {
        const n = v.getUint32(i), kind = ascii(i + 4, 4), at = i;
        if (++parts > MAX_PARTS) return null;
        i += 12 + n; v.getUint8(i - 1);
        if (kind === "IEND") return has.has("IDAT") && n === 0 ? { is: "png", end: i, extra } : null;
        if (kind === "IDAT") { if (!has.has(kind) && ((b[at + 8] & 15) !== 8 || v.getUint16(at + 8) % 31)) return null; has.add(kind); } // how packed pixels start
        else if (!belongs(PNG, kind, n)) extra.push([at, i]);
      }
    }
    if (ascii(0, 4) === "RIFF") {
      const of = RIFF[ascii(8, 4)], n = v.getUint32(4, true), end = 8 + n + (n % 2 && b.length > 8 + n ? 1 : 0);
      if (!of || end > b.length) return null;
      for (let i = 12; i < 8 + n;) {
        const kind = ascii(i, 4), size = v.getUint32(i + 4, true), next = Math.min(i + 8 + size + (size % 2), end);
        if (i + 8 + size > end || ++parts > MAX_PARTS) return null;
        if ((kind === "LIST" && ascii(i + 8, 4) !== "fram") || !belongs(of.most, kind, size)) { extra.push([i, next]); i = next; continue; }
        if (kind === "LIST") for (let k = i + 12; k < i + 8 + size;) { // each frame is a cursor of its own
          const m = v.getUint32(k + 4, true), f = ascii(k, 4) === "icon" && k + 8 + m <= i + 8 + size ? realFile(b.subarray(k + 8, k + 8 + m)) : null;
          if (!f || (f.is !== "cur" && f.is !== "ico") || f.end !== m || f.extra.length) return null;
          k += 8 + m + (m % 2);
        }
        if (kind === "VP8L" && b[i + 8] !== 0x2f) return null;
        if (kind === "VP8 " && (b[i + 11] !== 0x9d || b[i + 12] !== 1 || b[i + 13] !== 0x2a)) return null;
        i = next;
      }
      return (of.is === "webp" ? has.has("VP8 ") !== has.has("VP8L") : of.is === "wav" ? has.has("fmt ") && has.has("data") : has.has("anih") && has.has("LIST")) ? { is: of.is, end, extra } : null;
    }
    const type = v.getUint16(2, true), count = v.getUint16(4, true);
    if (v.getUint16(0, true) === 0 && (type === 1 || type === 2) && count > 0) {
      const at = Array.from({ length: count }, (_, k) => [v.getUint32(6 + 16 * k + 12, true), v.getUint32(6 + 16 * k + 8, true)]).sort((x, y) => x[0] - y[0]);
      let end = 6 + 16 * count;
      for (const [from, size] of at) { // one right after the other: no room between them, and none named twice
        if (from !== end || (end += size) > b.length) return null;
        if (v.getUint32(from) === 0x89504e47) { const png = realFile(b.subarray(from, end)); if (!png || png.end !== size || png.extra.length) return null; }
        else if (v.getUint32(from, true) !== 40 || size < bitmap(v, from)) return null;
      }
      return { is: type === 1 ? "ico" : "cur", end, extra };
    }
  } catch { /* cut off */ }
  return null;
}
/** The least a Windows bitmap inside an icon takes, from its own header: the header and the pixels. */
function bitmap(v: DataView, at: number): number {
  const w = v.getInt32(at + 4, true), h = Math.abs(v.getInt32(at + 8, true)) / 2, bits = v.getUint16(at + 14, true); // the height counts the see-through mask too
  return w > 0 && h >= 1 && bits > 0 ? 40 + Math.ceil((w * bits) / 32) * 4 * h : Infinity;
}

/** The file with only what belongs in it. Null when it isn't a file of one of these kinds. */
export function plain(b: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> | null {
  const r = realFile(b);
  if (!r) return null;
  if (!r.extra.length && r.end === b.length) return b;
  const out = new Uint8Array(r.end - r.extra.reduce((n, [from, to]) => n + to - from, 0));
  let at = 0, o = 0;
  for (const [from, to] of [...r.extra, [r.end, r.end]]) { out.set(b.subarray(at, from), o); o += from - at; at = to; }
  if (r.is === "webp" || r.is === "wav" || r.is === "ani") new DataView(out.buffer).setUint32(4, out.length - 8, true); // it says its own length
  if (r.is === "webp" && out[12] === 0x56 && out[15] === 0x58) out[20] &= 0x10; // "VP8X" lists what's inside: only see-through parts can be left
  return out;
}
