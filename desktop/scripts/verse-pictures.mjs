// What Qloudy Verse needs for each library picture: a preview cut for a phone and one for a profile picture, with QloudUI's
// name whole on them (verse/phone, verse/profile), and how it looks to
// the model behind picture search (verse/eye.onnx, kept in verse/eye.json). Run it after new pictures came into the library:
// node scripts/verse-pictures.mjs (from desktop, needs ffmpeg and library-full, which only the computer that painted them has).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as ort from "onnxruntime-web/wasm";
import { across } from "../../scripts/verse.mjs";
import { fileURLToPath } from "node:url";
import { SIZE, tensorOf, unit } from "../src/verse/eye.ts";

ort.env.wasm.numThreads = 1;
const eye = await ort.InferenceSession.create(readFileSync("../verse/eye.onnx")), out = {};
// the whole picture, then its middle, left and right as squares: what someone looks for is often only a part
const VIEWS = ["", "crop=ih:ih:(iw-ih)/2:0,", "crop=ih:ih:0:0,", "crop=ih:ih:iw-ih:0,"];
const MARK = fileURLToPath(new URL("../src/library-mark.png", import.meta.url));
const FULL = process.env.FULL ?? "../library-full", ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1e7 });
const had = JSON.parse(readFileSync("../verse/eye.json", "utf8"));
const CUTS = { phone: ["ih*9/19.5", 360, 780], profile: ["ih", 360, 360] };
for (const v in CUTS) mkdirSync(`../verse/${v}`, { recursive: true });
for (const w of JSON.parse(readFileSync("../library/index.json", "utf8")).filter((w) => !w.paid)) { // paid ones are not on Qloudy Verse
  const { id } = w, file = `${FULL}/mid/${id}.webp`;
  if (!existsSync(`${FULL}/free/${id}.webp`)) { // painted on another day or computer: what was made for it then stays
    if (!had[id] || !Object.keys(CUTS).every((v) => existsSync(`../verse/${v}/${id}.webp`))) throw new Error(`${id}: no original in ${FULL}/free, and nothing made from it before`);
    out[id] = had[id]; continue;
  }
  for (const [v, [part, wide, high]] of Object.entries(CUTS)) ff("-i", `${FULL}/free/${id}.webp`, "-i", MARK, "-filter_complex", `[0]crop=${part}:ih:(iw-${part})*${across(w, v)}:0,scale=${wide}:${high}:flags=lanczos[a];[1]crop=300:360:170:0[m];[a][m]overlay=(W-w)/2:(H-h)/2`, "-quality", "76", `../verse/${v}/${id}.webp`);
  if (process.argv.includes("cuts")) continue;
  out[id] = [];
  for (const v of VIEWS) {
    const px = ff("-i", file, "-vf", `${v}scale=${SIZE}:${SIZE}:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgba", "-");
    const { image_embeds } = await eye.run({ pixel_values: new ort.Tensor("float32", tensorOf(px), [1, 3, SIZE, SIZE]) });
    out[id].push(Buffer.from(Int8Array.from(unit(image_embeds.data), (x) => Math.max(-127, Math.min(127, Math.round(x * 400)))).buffer).toString("base64")); // a byte per number
  }
  process.stdout.write(".");
}
if (!process.argv.includes("cuts")) writeFileSync("../verse/eye.json", `{\n${Object.entries(out).map(([id, v]) => `${JSON.stringify(id)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`);
console.log(` ${Object.keys(out).length} pictures`);
