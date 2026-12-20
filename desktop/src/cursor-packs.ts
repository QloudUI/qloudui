/*
 * QloudUI's cursor packs (docs/cursor-packs.md): all 17 Windows pointer shapes in eight looks, drawn in code (cursor-art.ts) and turned into
 * real .cur and .ani files on the visitor's own computer. No React and no stores, so the app, the Marketplace's cards and Qloudy Verse share it.
 */
import { drawCursor, hotOf, loopOf, moves, SHAPES, type CursorShape, type PackId } from "./cursor-art";
import { writeZip } from "./zip";

export { drawCursor, formOf, hotOf, loopOf, moves, SHAPES, type CursorShape, type PackId } from "./cursor-art";
export type Pack = { id: PackId; name: string; line: string; tags: string[]; /** behind its picture, light to dark, so a pack shows on both */ back: [string, string] };
export const PACKS: Pack[] = [
  { id: "modern-black", name: "Modern Black", line: "Round and black with a white edge. Light glides over it, and its arrows spring apart.", tags: ["black", "minimal", "round"], back: ["#dfe8f7", "#5f7fb8"] },
  { id: "soft-white", name: "Soft White", line: "A white paper kite with a soft shadow. It breathes slowly and turns a little blue.", tags: ["white", "minimal", "soft"], back: ["#8fb4e8", "#2b4778"] },
  { id: "studio-black", name: "Studio Black", line: "The classic black arrow, and its tail wags. A flower of colours turns while you wait.", tags: ["black", "classic", "tail"], back: ["#f1e7dc", "#b98f78"] },
  { id: "rgb-flow", name: "RGB Flow", line: "Two black blades that open and close, with every colour running around the edge.", tags: ["rgb", "gaming", "animated"], back: ["#2b2f3d", "#0b0d14"] },
  { id: "neon-glow", name: "Neon Glow", line: "A neon sign for a pointer, pink to ice blue. It hums, and flickers now and then.", tags: ["neon", "glow", "night"], back: ["#2a1a4a", "#0a0716"] },
  { id: "pixel-3d", name: "3D Pixel", line: "Chunky pixel art with a thick purple side. The hand goes down like an arcade button.", tags: ["pixel", "retro", "3d"], back: ["#ffe3f4", "#9a6bd6"] },
  { id: "galaxy", name: "Galaxy", line: "A small ship with stars inside. Sparks fly off it, and a moon circles while you wait.", tags: ["space", "purple", "stars"], back: ["#3a2a78", "#0c0a24"] },
  { id: "cat-paw", name: "Cat Paw", line: "A cat peeks out from behind the arrow and blinks. Links are its paw, and tails sway.", tags: ["cute", "cat", "pink"], back: ["#ffe9ef", "#f3a9bd"] },
];
export const packOf = (id: PackId) => PACKS.find((p) => p.id === id)!;

/* ---------- files ---------- */
/** The sizes Windows asks for (docs/cursor-packs.md). A moving cursor carries fewer: each size is drawn again for every frame. */
export const STILL = [32, 48, 64, 72, 80, 96, 120, 128, 144, 192, 256], MOVING = [32, 48, 64, 72, 96, 128], FRAMES = 24;
type Bytes = Uint8Array<ArrayBuffer>;
type Pic = { px: number; hot: [number, number]; png: Bytes };
/** A .cur file: one PNG per size, each with the point that clicks. */
export function curFile(pics: Pic[]): Bytes {
  const start = 6 + 16 * pics.length, out = new Uint8Array(start + pics.reduce((n, p) => n + p.png.length, 0)), v = new DataView(out.buffer);
  v.setUint16(2, 2, true); v.setUint16(4, pics.length, true);
  let at = start;
  pics.forEach(({ px, hot, png }, i) => {
    const e = 6 + 16 * i, spot = (n: number) => Math.min(px - 1, Math.floor((n * px) / 32));
    out[e] = out[e + 1] = px % 256; // 0 says 256
    v.setUint16(e + 4, spot(hot[0]), true); v.setUint16(e + 6, spot(hot[1]), true); v.setUint32(e + 8, png.length, true); v.setUint32(e + 12, at, true);
    out.set(png, at); at += png.length;
  });
  return out;
}
/** An .ani file: the frames, each a whole .cur, shown `rate` sixtieths of a second each. Windows refuses a frame with an image past byte 65,535. */
export function aniFile(frames: Bytes[], rate: number): Bytes {
  for (const f of frames) { const v = new DataView(f.buffer), n = v.getUint16(4, true); if (v.getUint32(6 + 16 * (n - 1) + 12, true) > 65_535) throw new Error("a frame is too heavy for Windows"); }
  const even = (n: number) => n + (n % 2), list = 4 + frames.reduce((n, f) => n + 8 + even(f.length), 0), out = new Uint8Array(12 + 44 + 8 + list), v = new DataView(out.buffer);
  const word = (at: number, s: string) => out.set([...s].map((c) => c.charCodeAt(0)), at);
  word(0, "RIFF"); v.setUint32(4, out.length - 8, true); word(8, "ACON"); word(12, "anih"); v.setUint32(16, 36, true);
  [36, frames.length, frames.length, 0, 0, 0, 0, rate, 1].forEach((n, i) => v.setUint32(20 + 4 * i, n, true));
  word(56, "LIST"); v.setUint32(60, list, true); word(64, "fram");
  let at = 68;
  for (const f of frames) { word(at, "icon"); v.setUint32(at + 4, f.length, true); out.set(f, at + 8); at += 8 + even(f.length); }
  return out;
}

export type CursorFile = { shape: CursorShape; name: string; bytes: Bytes };
/** Make all 17 files of a pack. `tell` hears how far it is, 0 to 1. Null when this window can't draw. */
export async function makePack(id: PackId, tell?: (part: number) => void): Promise<CursorFile[] | null> {
  if (!document.createElement("canvas").getContext("2d")) return null;
  const png = async (shape: CursorShape, px: number, t: number): Promise<Pic> => { // a canvas each, so the browser packs several pictures at once
    const c = document.createElement("canvas"); c.width = c.height = px; drawCursor(c.getContext("2d")!, id, shape, px, t);
    const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
    if (!b) throw new Error("the cursor couldn't be drawn");
    return { px, hot: hotOf(id, shape), png: new Uint8Array(await b.arrayBuffer()) };
  };
  const out: CursorFile[] = [], work = SHAPES.map(([s]) => (moves(s) ? FRAMES * MOVING.length : STILL.length)), all = work.reduce((a, b) => a + b, 0);
  let done = 0;
  for (const [shape] of SHAPES) {
    const one = async (sizes: number[], t: number) => { const pics = await Promise.all(sizes.map((px) => png(shape, px, t))); tell?.((done += sizes.length) / all); return curFile(pics); };
    if (!moves(shape)) { out.push({ shape, name: `${shape}.cur`, bytes: await one(STILL, 0) }); continue; }
    const frames: Bytes[] = [];
    for (let i = 0; i < FRAMES; i += 4) frames.push(...(await Promise.all([0, 1, 2, 3].map((n) => one(MOVING, (i + n) / FRAMES)))));
    out.push({ shape, name: `${shape}.ani`, bytes: aniFile(frames, Math.max(1, Math.round((loopOf(id) * 60) / FRAMES))) });
  }
  return out;
}

/** Windows' own installer file for a pack: right-click, Install. It copies the files, lists the pack under Mouse, Pointers, and puts it on. */
export function installInf(name: string, files: Pick<CursorFile, "shape" | "name">[]): string {
  const dir = `Cursors\\QloudUI ${name}`, of = (s: string) => `%10%\\${dir}\\${files.find((f) => f.shape === s)!.name}`;
  return ["; QloudUI cursor pack. Right-click this file and choose Install.", "[Version]", 'signature="$CHICAGO$"', "", "[DefaultInstall]", "CopyFiles = Pack.Files", "AddReg = Pack.Scheme, Pack.Use", "",
    "[DestinationDirs]", `Pack.Files = 10,"${dir}"`, "", "[SourceDisksNames]", `1 = "QloudUI ${name}",,,`, "", "[SourceDisksFiles]", ...files.map((f) => `${f.name} = 1`), "",
    "[Pack.Files]", ...files.map((f) => f.name), "", "[Pack.Scheme]", `HKCU,"Control Panel\\Cursors\\Schemes","QloudUI ${name}",0x00020000,"${SHAPES.map(([s]) => of(s)).join(",")}"`, "",
    "[Pack.Use]", `HKCU,"Control Panel\\Cursors",,0x00020000,"QloudUI ${name}"`, ...SHAPES.map(([s, key]) => `HKCU,"Control Panel\\Cursors",${key},0x00020000,"${of(s)}"`), ""].join("\r\n");
}
export const howTo = (name: string) => [`${name}, a cursor pack by QloudUI`, "For Windows 10 and 11. https://qloudui.com", "", "1. Unzip this folder first (right-click the zip, Extract all).",
  "2. Right-click install.inf and choose Install. On Windows 11 it is under Show more options. Windows asks for your permission.", "3. Open Settings, Bluetooth & devices, Mouse, Additional mouse settings, Pointers.",
  `4. Pick "QloudUI ${name}" under Scheme and press OK.`, "", "To go back: pick Windows Default in the same list and press OK.", ""].join("\r\n");

/** The pack as a zip for Windows: the 17 files, Windows' own installer file and how to use them. */
export async function packZip(id: PackId, tell?: (part: number) => void) {
  const { name } = packOf(id), files = await makePack(id, tell), enc = (s: string) => new TextEncoder().encode(s) as Uint8Array<ArrayBuffer>;
  if (!files) throw new Error("This browser can't draw the cursors.");
  return new Blob([writeZip([...files.map((f) => ({ name: f.name, data: f.bytes })), { name: "install.inf", data: enc(installInf(name, files)) }, { name: "How to install.txt", data: enc(howTo(name)) }])], { type: "application/zip" });
}
export const zipName = (id: PackId) => `qloudui-cursors-${id}.zip`;
