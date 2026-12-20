/* Writing a zip, the small part of it QloudUI needs. On its own, so Qloudy Verse can make one without the app's theme checks. */
type Bytes = Uint8Array<ArrayBuffer>;
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
export function crc32(b: Bytes) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; } // an index, not for-of: ten times faster, and the server counts
const DOS_DATE = (0 << 9) | (1 << 5) | 1; // 1 Jan 1980: no clock in the file, so the same theme always makes the same bytes

/** Write a zip with every entry stored as it is (pictures are already compressed). */
export function writeZip(entries: { name: string; data: Bytes }[]): Bytes {
  const enc = new TextEncoder(), parts: Bytes[] = [], central: Bytes[] = [];
  let at = 0;
  for (const e of entries) {
    const name = enc.encode(e.name), crc = crc32(e.data);
    const local = new Uint8Array(30 + name.length), l = new DataView(local.buffer);
    l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(12, DOS_DATE, true); l.setUint32(14, crc, true);
    l.setUint32(18, e.data.length, true); l.setUint32(22, e.data.length, true); l.setUint16(26, name.length, true); local.set(name, 30);
    const cd = new Uint8Array(46 + name.length), c = new DataView(cd.buffer);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, DOS_DATE, true); c.setUint32(16, crc, true);
    c.setUint32(20, e.data.length, true); c.setUint32(24, e.data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, at, true); cd.set(name, 46);
    parts.push(local, e.data); central.push(cd); at += local.length + e.data.length;
  }
  const cdSize = central.reduce((n, x) => n + x.length, 0), end = new Uint8Array(22), d = new DataView(end.buffer);
  d.setUint32(0, 0x06054b50, true); d.setUint16(8, entries.length, true); d.setUint16(10, entries.length, true); d.setUint32(12, cdSize, true); d.setUint32(16, at, true);
  const out = new Uint8Array(at + cdSize + 22);
  let o = 0; for (const p of [...parts, ...central, end]) { out.set(p, o); o += p.length; }
  return out;
}
