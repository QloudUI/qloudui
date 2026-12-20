/*
 * QloudUI's cursor packs (docs/cursor-packs.md): all 17 Windows pointer shapes in 51 looks, drawn in code (cursor-art.ts) and turned into
 * real .cur and .ani files on the visitor's own computer. No React and no stores, so the app, the Marketplace's cards and Qloudy Verse share it.
 */
import { drawCursor, framesOf, hotOf, loopOf, moves, SHAPES, type CursorShape, type PackId } from "./cursor-art";
import { MEMORY } from "./cursor-kit";
import { writeZip } from "./zip";

export { drawCursor, formOf, framesOf, hotOf, loopOf, moves, SHAPES, type CursorShape, type PackId } from "./cursor-art";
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
  { id: "liquid-chrome", name: "Liquid Chrome", line: "Molten metal that mirrors a moving sky. Drops pull off it, hang there and melt back in.", tags: ["chrome", "y2k", "metal"], back: ["#e9e6f5", "#6f6a94"] },
  { id: "koi-pond", name: "Koi Pond", line: "An arrow of clear water with a koi swimming round it. Two more circle while you wait.", tags: ["koi", "water", "calm"], back: ["#d8f0ea", "#1d5c6e"] },
  { id: "sakura", name: "Sakura", line: "The arrow is one big cherry petal, and small ones blow off it. A blossom opens while you wait.", tags: ["sakura", "pink", "flowers"], back: ["#fdeef3", "#8f5f86"] },
  { id: "wildfire", name: "Wildfire", line: "Black stone, cracked and burning. Flames climb off the edge and sparks fly up.", tags: ["fire", "dark", "gaming"], back: ["#4a3230", "#120a0c"] },
  { id: "diamond", name: "Diamond", line: "Cut like a real gem. The light goes round, and every facet flashes its own colours.", tags: ["diamond", "crystal", "luxury"], back: ["#d9e6fb", "#1c2a5e"] },
  { id: "sumi-ink", name: "Sumi Ink", line: "Brush strokes with a red seal. A drop falls from the tip, and a circle paints itself.", tags: ["ink", "japanese", "minimal"], back: ["#f3ecdd", "#a39a86"] },
  { id: "liquid-glass", name: "Liquid Glass", line: "Thick clear glass with light going round its rim. Lenses slide over each other while you wait.", tags: ["glass", "clear", "modern"], back: ["#ffbfdc", "#4f63ee"] },
  { id: "northern-lights", name: "Northern Lights", line: "A window on a winter night. Green and violet curtains wave across it and spill out.", tags: ["aurora", "night", "nature"], back: ["#2c4a6e", "#071326"] },
  { id: "thunder", name: "Thunder", line: "A storm cloud with lightning crawling over it. It strikes twice a loop, and waiting is a plasma ball.", tags: ["lightning", "storm", "gaming"], back: ["#3c3a63", "#0d0b1e"] },
  { id: "glitch", name: "Glitch", line: "Code runs down it, its colours slip apart, and now and then the whole signal breaks.", tags: ["glitch", "hacker", "cyberpunk"], back: ["#23303a", "#07090d"] },
  { id: "synthwave", name: "Synthwave", line: "The sun goes down behind a grid that never ends. All of it fits inside your pointer.", tags: ["retro", "80s", "neon"], back: ["#4a1f6e", "#12062e"] },
  { id: "firefly-forest", name: "Firefly Forest", line: "Moss and leaves around a glowing mushroom. Fireflies go round, each at its own pace.", tags: ["forest", "nature", "cozy"], back: ["#3a5a44", "#0c1f18"] },
  { id: "paint-splash", name: "Paint Splash", line: "Wet, shiny paint in five colours that flow round each other. It drips off your pointer.", tags: ["paint", "colourful", "artist"], back: ["#f4efe6", "#b9a9d6"] },
  { id: "stained-glass", name: "Stained Glass", line: "Coloured panes set in lead, with the sun walking past behind them. Waiting is a rose window.", tags: ["glass", "gothic", "colourful"], back: ["#e8dcc6", "#5a4668"] },
  { id: "embroidery", name: "Embroidery", line: "Satin stitch on felt. A needle sews the edge, then a daisy in a wooden hoop.", tags: ["craft", "cozy", "thread"], back: ["#cfe0dc", "#3f6f70"] },
  { id: "clockwork", name: "Clockwork", line: "Brass plates and gears that mesh. Everything moves one tooth at a time.", tags: ["steampunk", "gold", "gears"], back: ["#d9c6a5", "#4a3524"] },
  { id: "holo-sticker", name: "Holo Sticker", line: "Rainbow foil with a white cut edge. It tilts in the light, and a disc spins while you wait.", tags: ["holographic", "y2k", "cute"], back: ["#d8d4f2", "#6f66a8"] },
  { id: "pop-art", name: "Pop Art", line: "Thick ink, dots and flat colour, drawn again and again so the lines never sit still.", tags: ["comic", "retro", "bold"], back: ["#ffd6dc", "#3c6fd1"] },
  { id: "balloon", name: "Balloon", line: "Blown up tight and shiny, on a string. It wobbles, and others float up and pop.", tags: ["balloon", "3d", "fun"], back: ["#d4efff", "#5aa2dc"] },
  { id: "disco", name: "Disco", line: "Hundreds of little mirrors, each with its own flash. The ball turns and lights cross the room.", tags: ["disco", "party", "silver"], back: ["#4b2a6e", "#140a26"] },
  { id: "jellyfish", name: "Jellyfish", line: "See-through and lit from inside. Light runs through it and its arms trail behind.", tags: ["ocean", "glow", "dreamy"], back: ["#2a6aa8", "#071634"] },
  { id: "butterfly", name: "Butterfly", line: "Your pointer is a blue wing that changes colour as it turns. Small ones come to land on it.", tags: ["butterfly", "nature", "blue"], back: ["#e9f0d8", "#7fa98a"] },
  { id: "day-and-night", name: "Day and Night", line: "A soft cloud that goes from noon to dusk to midnight, with the sun and the moon going round it.", tags: ["sky", "cloud", "cozy"], back: ["#bfe0ff", "#3b4a8c"] },
  { id: "boba", name: "Boba", line: "Milk tea that jiggles, with brown sugar and pearls inside. The cup fills up, then someone drinks it.", tags: ["boba", "cute", "food"], back: ["#ffe9d6", "#e0a9a0"] },
  { id: "snow-globe", name: "Snow Globe", line: "Clear ice with fresh snow on top. While you wait, a cabin sits in the falling snow.", tags: ["snow", "winter", "cozy"], back: ["#d9ecfb", "#3f6ea8"] },
  { id: "final-punch", name: "Final Punch", line: "It winds up, then one hit turns the whole picture inside out. The air cracks like glass.", tags: ["anime", "fight", "punch"], back: ["#f6d9a8", "#c2472f"] },
  { id: "void-burst", name: "Void Burst", line: "Red and blue energy circle each other until they crash into a violet hole.", tags: ["anime", "fight", "energy"], back: ["#4b3a8a", "#100824"] },
  { id: "giant-hunter", name: "Giant Hunter", line: "A steel hook on a wire. While you wait, a giant looks over the wall and a hunter swings past.", tags: ["anime", "fight", "giant"], back: ["#f0d9b0", "#8a6248"] },
  { id: "shadow-king", name: "Shadow King", line: "Dark smoke with eyes that watch you. Its knights climb out of the ground.", tags: ["anime", "fight", "shadow"], back: ["#3a3478", "#0a0818"] },
  { id: "power-up", name: "Power Up", line: "A golden aura builds, stones lift off the ground, and it bursts.", tags: ["anime", "fight", "aura"], back: ["#5a86c8", "#1c2a58"] },
  { id: "moon-blade", name: "Moon Blade", line: "A sword that catches the moonlight and cuts the air. When it's busy, it cuts the moon in two.", tags: ["anime", "sword", "moon"], back: ["#7a6ab8", "#1a1440"] },
  { id: "shadow-ninja", name: "Shadow Ninja", line: "A throwing knife with a red scarf. It splits into five, then goes up in smoke.", tags: ["anime", "ninja", "fight"], back: ["#c9d2ea", "#5a6590"] },
  { id: "jade-dragon", name: "Jade Dragon", line: "Scales of green stone with a long dragon winding round them. While it loads, it chases a pearl round and round.", tags: ["anime", "dragon", "green"], back: ["#f3e6c0", "#7fae94"] },
  { id: "mecha", name: "Mecha", line: "White armour plates slide open, and the engines fire.", tags: ["anime", "robot", "scifi"], back: ["#c6d0e4", "#44506e"] },
  { id: "magical-girl", name: "Magical Girl", line: "A heart cut like a gem, with a gold rim and pink ribbons. While it loads, it flies on white wings.", tags: ["anime", "cute", "pink"], back: ["#ffe6f3", "#c49be0"] },
  { id: "spirit-fox", name: "Spirit Fox", line: "A white tail with a red tip, and blue fox fire that follows it. When it's busy, a fox mask opens nine tails.", tags: ["anime", "fox", "spirit"], back: ["#d8d6f4", "#4a4590"] },
  { id: "spell-circle", name: "Spell Circle", line: "Signs light up one by one while rings of magic turn behind your pointer.", tags: ["anime", "magic", "fantasy"], back: ["#8fb8d8", "#1f2c62"] },
  { id: "great-wave", name: "Great Wave", line: "Flat blues in bands, like an old woodblock print, with claws of foam. It chases itself round a red sun.", tags: ["japanese", "wave", "blue"], back: ["#f5e6c8", "#c98a6a"] },
  { id: "sky-whale", name: "Sky Whale", line: "A whale with the night sky on its back. It swims through clouds and round the moon.", tags: ["anime", "whale", "dreamy"], back: ["#c9d6fa", "#4c4a9e"] },
  { id: "star-train", name: "Star Train", line: "A night train with lit windows runs along the edge of your pointer. Waiting, it circles a planet.", tags: ["anime", "train", "stars"], back: ["#a9b8ec", "#2a2c6e"] },
  { id: "midnight-witch", name: "Midnight Witch", line: "A velvet hat full of stars, and a broom that flies round it. Its potion changes colour while you wait.", tags: ["anime", "witch", "magic"], back: ["#f0d5ea", "#6a4a9c"] },
  { id: "lantern-night", name: "Lantern Night", line: "Paper lit from inside. Small lanterns float away, and fireworks go off when it's busy.", tags: ["anime", "festival", "warm"], back: ["#3c3470", "#120c28"] },
  { id: "shimul", name: "Shimul Flower", line: "A red silk-cotton flower with a green cup at its tip. White cotton floats off it, and a flower opens while it loads.", tags: ["flower", "red", "spring"], back: ["#ffe4d2", "#8a2234"] },
];
export const packOf = (id: PackId) => PACKS.find((p) => p.id === id)!;

/* ---------- files ---------- */
/** The sizes Windows asks for (docs/cursor-packs.md). A moving cursor carries fewer: each size is drawn again for every frame. */
export const STILL = [32, 48, 64, 72, 80, 96, 120, 128, 144, 192, 256], MOVING = [32, 48, 64, 72, 96, 128];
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
    const c = document.createElement("canvas"); c.width = c.height = px; drawCursor(c.getContext("2d", MEMORY) as CanvasRenderingContext2D, id, shape, px, t);
    const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
    if (!b) throw new Error("the cursor couldn't be drawn");
    return { px, hot: hotOf(id, shape), png: new Uint8Array(await b.arrayBuffer()) };
  };
  const N = framesOf(id), out: CursorFile[] = [], work = SHAPES.map(([s]) => (moves(s) ? N * MOVING.length : STILL.length)), all = work.reduce((a, b) => a + b, 0);
  let done = 0;
  for (const [shape] of SHAPES) {
    const one = async (sizes: number[], t: number) => { const pics = await Promise.all(sizes.map((px) => png(shape, px, t))); tell?.((done += sizes.length) / all); return curFile(pics); };
    if (!moves(shape)) { out.push({ shape, name: `${shape}.cur`, bytes: await one(STILL, 0) }); continue; }
    const frames: Bytes[] = [];
    for (let i = 0; i < N; i += 4) frames.push(...(await Promise.all([0, 1, 2, 3].map((n) => one(MOVING, (i + n) / N)))));
    out.push({ shape, name: `${shape}.ani`, bytes: aniFile(frames, Math.max(1, Math.round((loopOf(id) * 60) / N))) });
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
