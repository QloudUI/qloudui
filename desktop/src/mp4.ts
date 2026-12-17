/*
 * An MP4 file around video a browser already encoded (H.264, one picture after the other, no sound): the smallest set of boxes every
 * player asks for. wall-video.ts makes its 4K loops with it, so no video library has to be downloaded with the page.
 */
export type Piece = { data: Uint8Array; key: boolean };
const text = (s: string) => [...s].map((c) => c.charCodeAt(0));
const u16 = (n: number) => [(n >> 8) & 255, n & 255], u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const zeros = (n: number) => new Array<number>(n).fill(0);
const box = (name: string, ...parts: ArrayLike<number>[]) => {
  const size = parts.reduce((n, p) => n + p.length, 8), b = new Uint8Array(size);
  b.set([...u32(size), ...text(name)]);
  let at = 8;
  for (const p of parts) { b.set(p, at); at += p.length; }
  return b;
};
const AS_IS = [u32(65536), zeros(12), u32(65536), zeros(12), u32(1 << 30)].flat(); // neither turned nor stretched
/** fps pictures a second. avcC: the decoder's settings, as the browser's encoder hands them over. */
export function mp4Of(pieces: Piece[], wide: number, high: number, fps: number, avcC: Uint8Array): Uint8Array<ArrayBuffer> {
  const n = pieces.length, SCALE = fps * 512, long = n * 512, keys = pieces.flatMap((p, i) => (p.key ? [i + 1] : []));
  const ftyp = box("ftyp", text("isom"), u32(512), text("isomiso2avc1mp41"));
  const avc1 = box("avc1", zeros(6), u16(1), zeros(16), u16(wide), u16(high), u32(72 << 16), u32(72 << 16), u32(0), u16(1), zeros(32), u16(24), u16(65535), box("avcC", avcC),
    box("colr", text("nclx"), u16(1), u16(1), u16(1), [0])); // the colours of HD video, the same ones the encoder is told
  const moov = (first: number) => box("moov",
    box("mvhd", u32(0), u32(0), u32(0), u32(SCALE), u32(long), u32(65536), u16(256), zeros(10), AS_IS, zeros(24), u32(2)),
    box("trak", box("tkhd", u32(3), u32(0), u32(0), u32(1), u32(0), u32(long), zeros(16), AS_IS, u32(wide << 16), u32(high << 16)),
      box("mdia", box("mdhd", u32(0), u32(0), u32(0), u32(SCALE), u32(long), u16(0x55c4), u16(0)), box("hdlr", u32(0), u32(0), text("vide"), zeros(12), text("Video\0")),
        box("minf", box("vmhd", u32(1), zeros(8)), box("dinf", box("dref", u32(0), u32(1), box("url ", u32(1)))),
          box("stbl", box("stsd", u32(0), u32(1), avc1), box("stts", u32(0), u32(1), u32(n), u32(512)), box("stss", u32(0), u32(keys.length), keys.flatMap(u32)),
            box("stsc", u32(0), u32(1), u32(1), u32(n), u32(1)), box("stsz", u32(0), u32(0), u32(n), pieces.flatMap((p) => u32(p.data.length))), box("stco", u32(0), u32(1), u32(first)))))));
  const head = ftyp.length + moov(0).length, size = pieces.reduce((s, p) => s + p.data.length, 8), out = new Uint8Array(head + size);
  out.set(ftyp); out.set(moov(head + 8), ftyp.length); out.set([...u32(size), ...text("mdat")], head); // the list of pictures first, so it plays at once
  let at = head + 8;
  for (const p of pieces) { out.set(p.data, at); at += p.data.length; }
  return out;
}
