/*
 * Paints the wallpaper library (../library), which every user picks from for free: src/wall-library.ts reads it from qloudui.com/library.
 *   node --env-file=.env.local scripts/paint-library.mjs        paints the next 30 ideas, about a free day at Cloudflare, into library-new
 *   node scripts/paint-library.mjs keep fox-moon sky-train      puts the good ones in the library ("keep all" takes every one)
 * The 4K files and the large previews go to library-full, which git ignores: the repo is public, and those take an account. Upload them as supabase/README.md, Library, says.
 * PAID=1 before both keeps them as paid. Their prompts may not be in ideas.json, which is public, so those ideas come from library-full/ideas.json.
 * For 4K, put ESRGAN=<path to realesrgan-ncnn-vulkan.exe> before the second one (github.com/xinntao/Real-ESRGAN, release v0.2.5.0).
 * Look at library-new/board.html in between. Delete a picture there to have it painted again. Needs ffmpeg, and for painting the same
 * CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN as the server.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { canPaint, paint } from "../supabase/functions/_shared/painter.ts";

const DIR = process.env.LIBRARY_DIR ?? fileURLToPath(new URL("../../library", import.meta.url)), NEW = `${DIR}-new`;
const MARK = fileURLToPath(new URL("../src/library-mark.png", import.meta.url)), FULL = `${DIR}-full`, PAID = !!process.env.PAID;
// a paid picture's prompt is never public: with PAID, an idea whose id is also in the public ideas.json is neither painted nor kept
const open = new Set(PAID ? JSON.parse(readFileSync(`${DIR}/ideas.json`, "utf8")).map(([id]) => id) : []);
const ideas = JSON.parse(readFileSync(`${PAID ? FULL : DIR}/ideas.json`, "utf8")).map(([id, name, words, prompt, group, live, focus]) => ({ id, name, words, prompt, group, live, focus })) // focus, last: where the subject is, 0 left to 1 right, set by eye
  .filter((i) => !open.has(i.id) || console.log(`${i.id} left out: its prompt is in the public ideas.json, so it can't be paid`));
const index = existsSync(`${DIR}/index.json`) ? JSON.parse(readFileSync(`${DIR}/index.json`, "utf8")) : [];
const ffmpeg = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1e8 });
const fresh = () => readdirSync(NEW).filter((f) => /^[a-z0-9-]+\.(png|jpeg|webp)$/.test(f)).map((f) => ({ id: f.replace(/\.\w+$/, ""), file: `${NEW}/${f}` }));
mkdirSync(`${DIR}/small`, { recursive: true }); mkdirSync(`${DIR}/preview`, { recursive: true }); mkdirSync(`${DIR}/strip`, { recursive: true }); mkdirSync(`${FULL}/mid`, { recursive: true }); mkdirSync(NEW, { recursive: true }); mkdirSync(`${FULL}/free`, { recursive: true }); mkdirSync(`${FULL}/paid`, { recursive: true });

const widthOf = (f) => +String(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width", "-of", "csv=p=0", f])).trim();

/** Twice as large with the detail drawn in, for 4K: Cloudflare paints 1920 wide at most. Without ESRGAN the picture stays as it is. */
function sharpen(file, { words, prompt }) {
  const exe = process.env.ESRGAN, png = `${file}.big.png`, from = `${file}.in.png`;
  if (!exe) return file;
  if (words.includes("pixel art")) ffmpeg("-i", file, "-vf", "scale=iw*4:ih*4:flags=neighbor", png); // its squares stay square
  else {
    ffmpeg("-i", file, from);
    const photo = /^(?:\S+ ){0,3}(?:photograph|photoreal|render|space render)/i.test(prompt), times = widthOf(file) < 1920 ? "3" : "2";
    execFileSync(exe, ["-i", from, "-o", png, "-n", "realesr-animevideov3", "-s", times, "-t", "128", "-j", "1:1:1"], { stdio: "ignore" }); // small pieces, one at a time: the screen stays smooth
    if (photo) { // half of the plain picture back in, or stone and skin look drawn
      ffmpeg("-i", from, "-i", png, "-filter_complex", `[0]scale=iw*${times}:ih*${times}:flags=lanczos,format=gbrp[a];[1]format=gbrp[b];[a][b]blend=all_mode=average`, `${file}.mix.png`);
      renameSync(`${file}.mix.png`, png);
    }
    rmSync(from);
  }
  return png;
}

/** Five colours that tell the picture apart, the biggest area first. Claude builds the theme from them. */
function coloursOf(file) {
  const px = ffmpeg("-i", file, "-vf", "scale=64:36", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"), seen = new Map();
  for (let i = 0; i < px.length; i += 3) {
    const k = `${px[i] >> 5},${px[i + 1] >> 5},${px[i + 2] >> 5}`, s = seen.get(k) ?? [0, 0, 0, 0];
    seen.set(k, [s[0] + 1, s[1] + px[i], s[2] + px[i + 1], s[3] + px[i + 2]]);
  }
  const all = [...seen.values()].map(([n, ...c]) => ({ c: c.map((x) => Math.round(x / n)), n: n * (1 + (Math.max(...c) - Math.min(...c)) / n / 40) })).sort((a, b) => b.n - a.n), out = []; // a small vivid spot counts for more than its size
  for (const far of [70, 40, 0]) for (const { c } of all) if (out.length < 5 && !out.some((o) => o === c || Math.hypot(...o.map((x, i) => x - c[i])) < far)) out.push(c);
  return out.map((c) => `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`);
}

const [what = "30", ...ids] = process.argv.slice(2);
if (what === "keep") {
  for (const { id, file } of fresh().filter((f) => ids.includes(f.id) || ids[0] === "all")) {
    const idea = ideas.find((i) => i.id === id);
    if (!idea) continue;
    const big = sharpen(file, idea), [w, h] = String(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", big])).split(",").map(Number), wide = Math.min(w, (h * 16) / 9) >= 3840 ? 3840 : 1920; // only a picture that has the detail is called 4K
    const crop = `scale=${wide}:${(wide * 9) / 16}:force_original_aspect_ratio=increase:flags=lanczos,crop=${wide}:${(wide * 9) / 16}`;
    ffmpeg("-i", big, "-vf", crop, "-quality", "84", `${NEW}/${id}.done.webp`);
    ffmpeg("-i", file, "-i", MARK, "-filter_complex", `[0]${crop},scale=640:360:flags=lanczos[a];[a][1]overlay`, "-quality", "78", `${DIR}/small/${id}.webp`); // the only one a visitor sees, so it has our name on it
    if (!PAID) ffmpeg("-i", file, "-i", MARK, "-filter_complex", `[0]${crop},scale=1920:1080:flags=lanczos[a];[1]scale=1920:1080:flags=lanczos[m];[a][m]overlay`, "-q:v", "4", `${DIR}/preview/${id}.jpg`); // Qloudy Verse's "Download preview": Full HD, with our name, no account; never for a paid one (crackedui-paid-wallpapers)
    if (!PAID) ffmpeg("-i", `${NEW}/${id}.done.webp`, "-vf", `crop=ih*3/4:ih:${Math.round(Math.min(Math.max((idea.focus ?? index.find((x) => x.id === id)?.focus ?? .5) * wide - wide * 81 / 384, 0), wide * 37 / 64))}:0,scale=600:800:flags=lanczos`, "-quality", "76", `${DIR}/strip/${id}.webp`); // the landing band's: 3:4 around the subject, no name on it, too small and the wrong shape to be a wallpaper
    ffmpeg("-i", big, "-vf", `${crop},scale=1280:720:flags=lanczos`, "-quality", "74", `${FULL}/mid/${id}.webp`); // what it looks like opened large, for who is signed in
    const at = index.findIndex((x) => x.id === id);
    index.splice(at < 0 ? index.length : at, 1, { id, name: idea.name, words: idea.words, about: PAID ? idea.name : idea.prompt.slice(0, 220).replace(/\s\S*$/, ""), colours: coloursOf(file), sha256: createHash("sha256").update(readFileSync(`${NEW}/${id}.done.webp`)).digest("hex"), group: idea.group, live: idea.live, wide, focus: idea.focus ?? index[at]?.focus ?? .5, added: index[at]?.added ?? new Date().toISOString().slice(0, 10), ...(PAID && { paid: true }) });
    writeFileSync(`${DIR}-new/index.json`, `[\n${index.map((x) => JSON.stringify(x)).join(",\n")}\n]\n`); // after each one, whole before it takes the old one's place, and only then is the original gone
    renameSync(`${NEW}/${id}.done.webp`, `${FULL}/${PAID ? "paid" : "free"}/${id}.webp`);
    renameSync(`${DIR}-new/index.json`, `${DIR}/index.json`);
    rmSync(file); if (big !== file) rmSync(big);
    console.log(`kept ${id}`);
  }
  console.log(`${index.length} pictures in the library`);
} else {
  const env = (k) => process.env[k];
  if (!canPaint(env)) { console.error("Put CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN in desktop/.env.local first."); process.exit(1); }
  const have = new Set([...index, ...fresh()].map((x) => x.id));
  for (const i of (ids.length ? ids.map((id) => ideas.find((x) => x.id === id)).filter(Boolean) : ideas).filter((x) => !have.has(x.id)).slice(0, Number(what) || 30)) {
    const p = await paint(i.prompt, undefined, env, fetch, new AbortController().signal);
    if (p) { writeFileSync(`${NEW}/${i.id}.${p.media_type.slice(6)}`, Buffer.from(p.data, "base64")); console.log(`painted ${i.id}`); }
    else if (!canPaint(env)) { console.log("Cloudflare said no: today's free amount is used up, or the key is wrong. Run this again after midnight UTC."); break; }
  }
  const list = fresh();
  writeFileSync(`${NEW}/board.html`, `<!doctype html><meta charset=utf-8><title>New pictures</title><style>body{font:16px system-ui;margin:24px;display:grid;gap:20px;grid-template-columns:repeat(auto-fill,minmax(420px,1fr))}img{width:100%;border-radius:8px}</style>${list.map((f) => `<figure style="margin:0"><img src="${f.file.split("/").pop()}"><figcaption>${f.id}</figcaption></figure>`).join("")}`);
  console.log(`${list.length} waiting in ${NEW}/board.html`);
}
