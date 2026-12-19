import { TEMPLATES, type Asset, type Theme } from "./schema/theme";
import { checkImported } from "./import-words";
import { MAX_THEME_BYTES } from "./schema/raw";
import { IMAGE_MAX_BYTES } from "./limits";

/*
 * Reading and writing a `.crackedui` file (bundle.ts says what one is). Apart from the stores, because QloudUI's server opens what
 * people submit with this same code (schema/submission.ts): what the server lets through is exactly what the app would open.
 */
/** A picture, at most this big, and a cursor, sound or icon. */
export const MAX_BYTES = IMAGE_MAX_BYTES;
export const MAX = { cursor: 1_000_000, sound: 2_000_000, icon: 512_000 };
export const MAX_SETUP = 5_000_000; // what a browser keeps for one site
export const SETUP = "setup.json";
/** The pictures that ship with the app: each template's wallpaper. */
export const BUILT_IN = TEMPLATES.map((t) => ({ name: t.metadata.name, asset: t.assets.find((a) => a.id === t.displays[0].wallpaper.asset)! }));
export const MAX_BUNDLE = 64_000_000;
const MAX_ENTRIES = 66; // theme.json, 64 files, and a design file's setup.json
export const NAME = /^[a-z0-9-]+\.[a-z0-9]+$/; // no slashes or backslashes, so no folders and no way out of one
export const capFor = (a: Asset) => (a.kind === "image" ? MAX_BYTES : MAX[a.kind]);
const builtIn = new Set(BUILT_IN.map((p) => p.asset.sha256));
/** The files a theme uses that don't ship with the app: what a bundle has to carry. */
export const ownAssets = (t: Theme) => t.assets.filter((a) => !builtIn.has(a.sha256));
export type Bytes = Uint8Array<ArrayBuffer>;
export const isZip = (b: Bytes) => b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04;

/* ---------- zip, the small part of it a bundle needs ---------- */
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

type Entry = { name: string; method: number; crc: number; size: number; data: Bytes };
/** The entries of a zip, from its central directory, or why it can't be opened. */
function entries(b: Bytes): Entry[] | string {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let end = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 22 - 0xffff); i--) if (v.getUint32(i, true) === 0x06054b50) { end = i; break; }
  if (end < 0) return "damaged";
  const count = v.getUint16(end + 10, true), cdSize = v.getUint32(end + 12, true), cdAt = v.getUint32(end + 16, true);
  if (count > MAX_ENTRIES) return `has ${count} files inside. A theme carries at most ${MAX_ENTRIES - 2}`;
  if (cdAt + cdSize > end) return "damaged";
  const out: Entry[] = [], dec = new TextDecoder("utf-8", { fatal: true });
  for (let i = 0, p = cdAt; i < count; i++) {
    if (p + 46 > end || v.getUint32(p, true) !== 0x02014b50) return "damaged";
    const flags = v.getUint16(p + 8, true), method = v.getUint16(p + 10, true), crc = v.getUint32(p + 16, true);
    const csize = v.getUint32(p + 20, true), size = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), local = v.getUint32(p + 42, true);
    let name: string;
    try { name = dec.decode(b.subarray(p + 46, p + 46 + nl)); } catch { return "damaged"; }
    if (flags & 1) return `has a locked (encrypted) file inside, ${name}`;
    if (!NAME.test(name)) return `has a file named "${[...name].slice(0, 60).join("")}" inside. A theme's files have plain names and no folders`;
    if (method !== 0 && method !== 8) return `packs ${name} in a way this app can't read`;
    if (out.some((e) => e.name === name)) return `has ${name} inside twice`;
    if (local + 30 > b.length || v.getUint32(local, true) !== 0x04034b50) return "damaged";
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    if (start + csize > cdAt) return "damaged";
    out.push({ name, method, crc, size, data: b.subarray(start, start + csize) });
    p += 46 + nl + xl + cl;
  }
  return out;
}

/** An entry's bytes, unpacked with a hard cap so a file that claims to be small can't grow without end. */
async function unpack(e: Entry): Promise<Bytes | null> {
  if (e.method === 0) return e.data.length === e.size && crc32(e.data) === e.crc ? e.data : null;
  let at = 0; // a little at a time: handed over whole, all of it can be unpacked before the cap below is looked at
  const stream = new ReadableStream<BufferSource>({ pull(c) { if (at >= e.data.length) c.close(); else c.enqueue(e.data.subarray(at, (at += 16_384))); } }).pipeThrough(new DecompressionStream("deflate-raw"));
  const reader = stream.getReader(), parts: Bytes[] = [];
  let n = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      n += value.length;
      if (n > e.size) { await reader.cancel().catch(() => {}); return null; } // bigger than it said: stop now
      parts.push(value);
    }
  } catch { return null; }
  if (n !== e.size) return null;
  const out = new Uint8Array(n);
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return crc32(out) === e.crc ? out : null;
}

export const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const mb = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);

export type Read<S = never> = { ok: true; theme: Theme; themeBytes: Bytes; files: { asset: Asset; bytes: Bytes }[]; notes: string[]; /** only in a design file from the website's Apply to my PC */ setup?: S } | { ok: false; say: string };
/**
 * Open a bundle and check all of it. Nothing is kept here: the caller keeps the files only once this says ok.
 * `say` finishes the sentence "<file name> wasn't opened: it ...". Without `readSetup`, a setup.json inside is a file that doesn't belong.
 */
export async function openBundle<S = never>(b: Bytes, readSetup?: (b: Bytes) => S | null, /** on the server: the most it may hold. Nothing in it may be packed, as the app never packs: a small file that grows could use up the server */ handedIn?: number): Promise<Read<S>> {
  if (b.length > MAX_BUNDLE) return { ok: false, say: `is ${mb(b.length)}. A theme with its files can be up to ${mb(MAX_BUNDLE)}` };
  const all = entries(b);
  if (typeof all === "string") return { ok: false, say: all === "damaged" ? "is damaged, or isn't a QloudUI theme" : all };
  // each entry is held to the size it claims, so capping the claims caps what unpacking can take in memory
  const unpacked = all.reduce((n, e) => n + e.size, 0), max = handedIn ?? MAX_BUNDLE;
  if (handedIn && all.some((e) => e.method !== 0)) return { ok: false, say: "was packed by another program. Submit it from the app" };
  if (unpacked > max) return { ok: false, say: `would unpack to ${mb(unpacked)}. A theme with its files can be up to ${mb(max)}` };
  const json = all.find((e) => e.name === "theme.json");
  if (!json) return { ok: false, say: "has no theme.json inside, so it isn't a QloudUI theme" };
  if (json.size > MAX_THEME_BYTES) return { ok: false, say: "has a theme.json larger than 256 KB" };
  const themeBytes = await unpack(json);
  if (!themeBytes) return { ok: false, say: "has a damaged theme.json" };
  const checked = checkImported(themeBytes);
  if (!checked.ok) return { ok: false, say: `has a theme inside with a problem. ${checked.say.replace(/\.$/, "")}` }; // the caller adds the full stop
  const named = new Map(ownAssets(checked.theme).map((a) => [a.file, a]));
  const files: { asset: Asset; bytes: Bytes }[] = [];
  let setup: S | undefined;
  for (const e of all) {
    if (e === json) continue;
    if (readSetup && e.name === SETUP) {
      const b = e.size <= MAX_SETUP ? await unpack(e) : null, s = b && readSetup(b);
      if (!s) return { ok: false, say: `has a damaged ${SETUP} inside` };
      setup = s; continue;
    }
    const asset = named.get(e.name);
    if (!asset) return { ok: false, say: `has ${e.name} inside, which the theme doesn't use` };
    if (e.size > capFor(asset)) return { ok: false, say: `has ${e.name} inside at ${mb(e.size)}. ${{ image: "Pictures", cursor: "Cursors", sound: "Sounds", icon: "Icons" }[asset.kind]} can be up to ${mb(capFor(asset))}` };
    const bytes = await unpack(e);
    const changed = { ok: false as const, say: `has ${e.name} inside, which was changed after the theme was made, so nothing was added` };
    if (!bytes || bytes.length !== asset.bytes) return bytes ? changed : { ok: false, say: `has a damaged ${e.name} inside` };
    if (hex(await crypto.subtle.digest("SHA-256", bytes)) !== asset.sha256) return changed;
    files.push({ asset, bytes });
  }
  return { ok: true, theme: checked.theme, themeBytes, files, notes: checked.notes, ...(setup && { setup }) };
}
