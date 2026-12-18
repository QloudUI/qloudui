import { hex, openBundle, ownAssets, writeZip, type Bytes } from "./open-bundle";
import { factsOf } from "./inside";
import { realFile } from "./real-file";
import { checkItemBytes } from "./schema/catalogue";
import { shown } from "./schema/text";
import { headerSize, sniff, MAX_PIXELS, MAX_SIDE } from "./picture-size";
import { checkTheme, TEMPLATES, type Theme } from "./schema/theme";

/*
 * The safety check every submission goes through before it's on the Marketplace. QloudUI's server runs it (supabase/functions/
 * check-submission, as a build of this file: npm run checker), so nobody can skip it; the app runs the same one first, so you hear
 * what to change before anything is uploaded.
 *  1. The file is opened by the same strict reader the app uses. Themes and plugins are lists of settings: one with a field of its own
 *     making, or anything that isn't a setting, is refused.
 *  2. Nothing in it may open something on your computer: no pinned apps, no shortcuts to an app, a folder or a web page.
 *  3. Each picture, cursor, sound and icon is really that kind of file, with nothing else tucked in or stuck on, and no program or script in it.
 *  4. Its words follow the rules: no links, prices, adverts, or names that pass for QloudUI.
 * What's published is then written again from the parts that were checked, so nothing that came along unseen goes out.
 * This isn't an antivirus, and a machine can't judge a picture. What keeps people safe is 1 to 3; reports cover the rest.
 */
export const KINDS = ["theme", "dock", "taskbar", "widget", "island", "start", "launcher", "plugin", "wallpaper"] as const;
export type SubmitKind = (typeof KINDS)[number];
/** MAX_HELD: what a theme and its files may come to. */
export const MAX_COVER = 1_000_000, MAX_ABOUT = 300, MAX_HELD = 21_000_000;
export type Verdict = { ok: true; name: string; file: Bytes; ext: "crackedui" | "json" | "jpg" | "png" | "webp"; sha256: string; /** what the Marketplace says about it, read from the file itself */ facts: { parts: string[]; platforms: string[]; version: string | null; format: number | null } } | { ok: false; problems: string[] };

/* ---------- words ---------- */
// "me", "it", "in" and "to" are words too ("calm.In the"), so any ending that isn't listed counts only with a path after it
const TLD = "com|net|org|info|biz|io|gg|shop|store|xyz|site|online|app|dev|link|live|club|top|art|design|studio|tv|co|uk|de|fr|es|eu|ru|cn|bd|ly|ee|ai|cc|gl|page|website|tech|su|vip";
const WORDS: [RegExp, (found: string) => string][] = [
  [/[^\s@]{1,64}@[^\s@.]{1,63}\.[^\s@]{1,63}|(?:^|[\s(:])@[a-z0-9_.]{3,}/i, (m) => `“${m}” is a contact or an account name. Your own name is shown next to it already.`],
  [new RegExp(`\\b(?:https?|ftp):\\S*|\\bwww\\.\\S+|\\b[a-z0-9-]{2,}(?:\\.[a-z0-9-]{2,})*\\.(?:${TLD})\\b(?:/\\S*)?|\\b[a-z0-9-]+\\.[a-z]{2,}/\\S+`, "i"), (m) => `“${m}” is a web address. Links aren't allowed.`],
  [/\+\d[\d\s().-]{7,}\d|\b(?:insta(?:gram)?|snap(?:chat)?|tik ?tok|discord|twitter|e-?mail|phone)\s*[:=]\s*\S+|\b[a-z][\w.]+#\d{4}\b/i, (m) => `“${m}” is a way to reach someone. Your own name is shown next to it already.`],
  [/\b(?:us\$|usd|eur|gbp|btc)\s?\d[\d.,]*|[$€£¥₹₿]\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:[$€£¥₹₿]|(?:usd|eur|euros?|dollars?|gbp|btc)\b)/i, (m) => `“${m}” is a price. Everything on the Marketplace is free.`],
  [/\b(?:for sale|buy (?:now|it|my|me|this|the)|shop now|order now|purchase|discount|coupon|promo(?: ?code)?|\d+ ?% off|paid version|full version|pro version|premium version|unlock(?:s)? (?:the )?(?:full|pro|premium)|subscription|affiliate)\b/i, (m) => `“${m}” sounds like something for sale. Everything on the Marketplace is free.`],
  [/\b(?:donat(?:e|ions?)|patreon|ko-?fi|buymeacoffee|paypal|cash ?app|venmo|onlyfans|telegram|whatsapp|subscribe|sponsor(?:ed)?|giveaway|advert(?:isement)?|follow (?:me|us)|dm (?:me|us)|check out my|join (?:my|our)|visit (?:my|our))\b/i, (m) => `“${m}” sounds like an advert. Nothing on the Marketplace may promote something else.`],
];
const CODE = /<\s*script|<\?php|javascript:|\bpowershell\b|\bcmd(?:\.exe)?\s*\/c|\bwscript\b|\bcreateobject\s*\(|\binvoke-(?:expression|webrequest)\b|\brundll32\b|\bmshta\b|#!\s*\/(?:usr\/)?bin\/|eicar-standard-antivirus-test-file/i;
/** Words the way a reader sees them: without invisible characters, accents or extra spaces, any of which would hide a word from the rules. */
const bare = (s: string) => s.normalize("NFKD").replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{Cf}]|(?!\s)\p{Cc}/gu, "").replace(/\s+/g, " ");
/** Letters of other alphabets that look like the ones in QloudUI. */
const LIKE: Record<string, string> = { ԛ: "q", ӏ: "l", і: "i", ι: "i", о: "o", ο: "o", ս: "u", υ: "u", ԁ: "d", с: "c", а: "a", α: "a", е: "e", к: "k", κ: "k" };
/** A name that passes for QloudUI's own, also with a look-alike letter or a space in it. */
const ours = (name: string) => { const t = [...bare(name).toLowerCase()].map((c) => LIKE[c] ?? c).join(""); return /\bofficial\b/.test(t) || /q[li1][o0]ud|cloudui|crackedui/.test(t.replace(/[^a-z0-9]/g, "")); };

/** What in these words breaks the rules, said so its maker can fix it. `where` starts the sentence: "Its name". */
export function wordsProblem(s: string, where: string): string | null {
  if (!shown(s)) return `${where} has hidden characters in it. Type it again.`; // or they'd break up a word the rules look for
  const t = bare(s);
  if (CODE.test(t)) return `${where} has text that looks like code (“${t.match(CODE)![0].trim().slice(0, 40)}”). Take it out.`;
  for (const [re, say] of WORDS) { const m = t.match(re); if (m) return `${where}: ${say(m[0].trim().slice(0, 40))}`; }
  return null;
}
/** Every piece of text in a checked file, but for where someone else's picture came from: many licences ask for that link. */
const credited = (v: object) => "licence" in v && v.licence !== "own-work";
const textsIn = (v: unknown, key = ""): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => (key === "credit" && k === "source" && credited(v) ? [] : textsIn(x, k))) : []);
function words(name: string, about: string, note: string, inside: unknown): string[] {
  const found = [wordsProblem(name, "Its name"), ours(name) ? "Its name sounds like it's from QloudUI. Give it a name of its own." : null, wordsProblem(about, "The line about it"), wordsProblem(note, "What's new")];
  const seen = new Set([name]);
  for (const s of textsIn(inside)) if (!seen.has(s)) { seen.add(s); const p = wordsProblem(s, "A text inside it"); if (p) found.push(p); }
  return found.filter((x) => x !== null);
}

/* ---------- files ---------- */
const FITS: Record<string, readonly string[]> = { image: ["jpg", "png", "webp"], cursor: ["cur", "ani"], sound: ["wav"], icon: ["png", "webp", "ico"] };
const CALLED: Record<string, string> = { image: "a picture", cursor: "a cursor", sound: "a sound", icon: "an icon" };
/** How a Linux or Mac program, another zip, or a script starts. Lower case, and long enough that a picture's own bytes don't match by chance. */
const PROGRAMS = ["\x7felf\x01\x01\x01", "\x7felf\x02\x01\x01", "\xcf\xfa\xed\xfe\x07\0\0\x01", "\xcf\xfa\xed\xfe\x0c\0\0\x01", "pk\x03\x04\x0a\0", "pk\x03\x04\x14\0", "pk\x03\x04\x2d\0", "this program cannot be run", "this program must be run"];
const SCRIPTS = ["<script", "<?php", "javascript:", "powershell", "cmd.exe", "cmd /c", "wscript.", "createobject(", "invoke-expression", "invoke-webrequest", "rundll32", "#!/bin/", "#!/usr/bin/", "eicar-standard-antivirus-test-file"];
const STARTS: ({ bytes: number[]; is: "program" | "script" }[] | undefined)[] = [];
for (const [is, list] of [["program", PROGRAMS], ["script", SCRIPTS]] as const) for (const text of list) {
  const bytes = [...text].map((c) => c.charCodeAt(0)), first = bytes[0];
  for (const k of new Set([first, first >= 97 && first <= 122 ? first - 32 : first])) (STARTS[k] ??= []).push({ bytes, is });
}
const low = (x: number) => (x >= 65 && x <= 90 ? x + 32 : x);
/** A program or a script inside a file's bytes. Read byte by byte: as text, a big picture takes more time than the server gives. */
function hidden(b: Uint8Array): "program" | "script" | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  for (let i = 0; i < b.length; i++) {
    const x = b[i], maybe = STARTS[x];
    if (maybe) for (const { bytes, is } of maybe) { let k = 1; while (k < bytes.length && low(b[i + k]) === bytes[k]) k++; if (k === bytes.length) return is; }
    if (x === 0x4d && b[i + 1] === 0x5a && i + 64 <= b.length) { // "MZ": a Windows program says 60 bytes on where its "PE" is
      const at = i + v.getUint32(i + 60, true);
      if (at + 4 <= b.length && v.getUint32(at) === 0x50450000) return "program";
    }
  }
  return null;
}
function fileProblem(name: string, kind: string, b: Uint8Array): string | null {
  const real = realFile(b);
  if (!real || !FITS[kind].includes(real.is)) return `${name} isn't really ${CALLED[kind]}.`;
  if (real.end !== b.length) return `${name} has something hidden after its end. Save it again in any picture or sound editor.`;
  if (real.extra.length) return `${name} carries something besides ${CALLED[kind]}. Submit it from the app, which takes that out.`;
  const found = hidden(b);
  return found && `${name} has a ${found} hidden inside.`;
}

/* ---------- the check ---------- */
/** What a published theme leaves behind: the app takes these out before it sends one (bundle.ts, packTheme). */
function opensThings(t: Theme): string[] {
  const pins = t.components.reduce((n, c) => n + (c.type === "dock" || c.type === "start" ? c.props.pinned.length : 0), 0), cuts = (t.shortcuts ?? []).filter((s) => s.target.kind !== "page").length;
  return [pins && "It pins apps. A shared theme can't start programs on someone's computer.", cuts && "It has shortcuts to an app, a folder or a web page. A shared theme can't open those on someone's computer."].filter((x) => typeof x === "string");
}
const sha = async (b: Bytes) => hex(await crypto.subtle.digest("SHA-256", b));
const enc = new TextEncoder();

/** A wallpaper's preview is the picture made smaller, never something else: at most Full HD, and the same shape. Its mark is put on by the poster's browser (community.ts, wallFiles). */
function previewProblem(b: Bytes, of: { width: number; height: number } | null): string | null {
  const p = headerSize(b, "image/jpeg");
  if (!p || !of) return "Its preview picture can't be read.";
  if (Math.max(p.width, p.height) > 1920) return "Its preview picture is bigger than Full HD.";
  return Math.abs(p.width / p.height - of.width / of.height) > 0.01 * (of.width / of.height) ? "Its preview picture isn't the same shape as the picture." : null;
}

/** Check a submission. `maker`: whose name goes into the theme as its author. Never throws for a bad file. */
export async function checkSubmission(s: { kind: string; about: string; /** what's new, with an update */ note?: string; maker: string; file: Bytes; picture: Bytes | null; /** a wallpaper's, which has no name inside */ name?: string; /** a wallpaper's preview without the mark, for signed-in members */ look?: Bytes | null }): Promise<Verdict> {
  const no = (...problems: string[]): Verdict => ({ ok: false, problems: [...new Set(problems)].slice(0, 8) });
  if (!(KINDS as readonly string[]).includes(s.kind)) return no("This kind of thing can't be published yet.");
  if ([...s.about].length > MAX_ABOUT || !shown(s.about)) return no(`The line about it can be up to ${MAX_ABOUT} characters, with no hidden ones.`);
  const note = s.note ?? "";
  if ([...note].length > MAX_ABOUT || !shown(note)) return no(`What's new can be up to ${MAX_ABOUT} characters, with no hidden ones.`);
  const maker = s.maker.trim(), who = wordsProblem(maker, "Your profile name") ?? (ours(maker) ? "Your profile name sounds like it's from QloudUI. Change it on your Profile first." : null); // it goes into the theme, and next to it
  if (who) return no(who);
  const cover = s.picture && (s.picture.length > MAX_COVER ? "Its preview picture is too big." : fileProblem("Its preview picture", "image", s.picture) ?? (realFile(s.picture)!.is === "jpg" ? null : "Its preview picture isn't a JPEG."));

  if (s.kind === "wallpaper") { // one picture: the original, for accounts, and its preview with QloudUI's name across it, for everyone
    const kind = sniff(s.file), size = kind && headerSize(s.file, kind), name = (s.name ?? "").trim(), pic = fileProblem("The picture", "image", s.file);
    const wrong = [pic, !pic && (!size || Math.min(size.width, size.height) < 1080 || Math.max(size.width, size.height) < 1920) ? "The picture is smaller than Full HD (1920 x 1080). A wallpaper needs at least that." : null,
      size && (size.width > MAX_SIDE || size.height > MAX_SIDE || size.width * size.height > MAX_PIXELS) ? "The picture is too big to open on most computers." : null,
      name ? null : "Give it a name.", ...words(name, s.about, note, null), s.picture ? cover ?? previewProblem(s.picture, size) : "It needs its preview picture.",
      s.look ? (s.look.length > MAX_COVER || realFile(s.look)?.is !== "jpg" ? "Its clean preview isn't a JPEG of 1 MB or less." : fileProblem("Its clean preview", "image", s.look) ?? previewProblem(s.look, size)) : null].filter((x) => typeof x === "string");
    if (wrong.length) return no(...wrong);
    return { ok: true, name, file: s.file, ext: realFile(s.file)!.is as "jpg" | "png" | "webp", sha256: await sha(s.file), facts: { parts: ["wallpaper"], platforms: ["windows", "macos"], version: null, format: null } };
  }
  if (s.kind !== "theme") { // a look, a widget or a plugin: one file of settings
    const c = checkItemBytes(s.file);
    if (!c.ok) return no("The file has settings QloudUI doesn't know, so it can't be published. Make it again with Qloudy or in the app.");
    if (c.item.kind !== s.kind) return no("The file isn't the kind you picked.");
    const wrong = [...words(c.item.name, s.about, note, c.item), cover].filter((x) => typeof x === "string");
    if (wrong.length) return no(...wrong);
    const file = enc.encode(JSON.stringify(c.item));
    return { ok: true, name: c.item.name, file, ext: "json", sha256: await sha(file), facts: { parts: c.item.kind === "plugin" ? [] : [c.item.kind], platforms: ["windows"], version: null, format: null } };
  }
  const r = await openBundle(s.file, undefined, MAX_HELD);
  if (!r.ok) return no(`The theme ${r.say}.`);
  const t = r.theme, here = new Set(r.files.map((f) => f.asset)), gone = ownAssets(t).filter((a) => !here.has(a)).map((a) => `It uses ${a.file}, which isn't in the file.`);
  const taken = TEMPLATES.some((x) => x.metadata.name.toLowerCase() === bare(t.metadata.name).trim().toLowerCase()) ? `${t.metadata.name} is the name of a theme QloudUI made. Save yours under a name of its own first.` : null;
  const opens = [...gone, ...opensThings(t)];
  if (opens.length) return no(...opens); // said before the slower steps: the app never sends one like this
  const wrong = [taken, ...words(t.metadata.name, s.about, note, t), ...r.files.map((f) => fileProblem(f.asset.file, f.asset.kind, f.bytes)), cover].filter((x) => typeof x === "string");
  if (wrong.length) return no(...wrong);
  const signed = checkTheme({ ...t, metadata: { ...t.metadata, author: maker } });
  if (!signed.ok) return no("Your profile name can't go into the theme. Change it on your Profile first.");
  const done = signed.theme;
  const file = writeZip([{ name: "theme.json", data: enc.encode(JSON.stringify(done)) }, ...r.files.map((f) => ({ name: f.asset.file, data: f.bytes }))]);
  return { ok: true, name: t.metadata.name, file, ext: "crackedui", sha256: await sha(file), facts: factsOf(done) };
}
