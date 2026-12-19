/* What kind of picture a file is and how big, read from its first bytes. Apart from pictures.ts, so the server's check (npm run checker) carries none of the app's storage. */
export type Kind = "image/jpeg" | "image/png" | "image/webp";
export function sniff(b: Uint8Array): Kind | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}
/** Width and height read from the file's header, before anything is decoded, so a huge picture is refused without filling memory. */
export function headerSize(b: Uint8Array, kind: Kind): { width: number; height: number } | null {
  const at = (i: number) => b[i] ?? 0, be = (i: number) => (at(i) << 8) | at(i + 1);
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (kind === "image/png") return ascii(12, 16) === "IHDR" ? { width: ((be(16) << 16) | be(18)) >>> 0, height: ((be(20) << 16) | be(22)) >>> 0 } : null;
  if (kind === "image/webp") {
    const chunk = ascii(12, 16);
    if (chunk === "VP8 ") return { width: (at(26) | (at(27) << 8)) & 0x3fff, height: (at(28) | (at(29) << 8)) & 0x3fff };
    if (chunk === "VP8L") return { width: 1 + (((at(22) & 0x3f) << 8) | at(21)), height: 1 + (((at(24) & 0xf) << 10) | (at(23) << 2) | ((at(22) & 0xc0) >> 6)) };
    if (chunk === "VP8X") return { width: 1 + (at(24) | (at(25) << 8) | (at(26) << 16)), height: 1 + (at(27) | (at(28) << 8) | (at(29) << 16)) };
    return null;
  }
  for (let i = 2; i + 9 < b.length;) { // JPEG: walk the markers to the first frame header
    if (at(i) !== 0xff) return null;
    const m = at(i + 1);
    if (m === 0xff) { i++; continue; } // fill byte
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: be(i + 7), height: be(i + 5) };
    i += 2 + be(i + 2);
  }
  return null;
}
export const MAX_SIDE = 16384, MAX_PIXELS = 100_000_000; // also checked when a shared theme is looked over (import-review.ts)
