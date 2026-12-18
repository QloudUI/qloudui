// @vitest-environment node
import { describe, expect, it } from "vitest";
import index from "../resources/catalogue/index.json";
import { hex, openBundle, writeZip, type Bytes } from "./open-bundle";
import { plain, realFile } from "./real-file";
import { checkSubmission, wordsProblem } from "./submission-check";
import { checkItemBytes } from "./schema/catalogue";
import { settleVersion, TEMPLATES, type Theme } from "./schema/theme";

const enc = (s: string) => new TextEncoder().encode(s) as Bytes, latin = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0)) as Bytes;
const join = (...xs: Uint8Array[]) => { const out = new Uint8Array(xs.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of xs) { out.set(x, o); o += x.length; } return out as Bytes; };
const chunk = (kind: string, data: Uint8Array) => { const n = new Uint8Array(4); new DataView(n.buffer).setUint32(0, data.length); return join(n, enc(kind), data, new Uint8Array(4)); };
const png = (inside = new Uint8Array(0)) => join(latin("\x89PNG\r\n\x1a\n"), chunk("IHDR", new Uint8Array(13)), chunk("IDAT", join(new Uint8Array([0x78, 0x9c]), inside)), chunk("IEND", new Uint8Array(0)));
const JFIF = [0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], SIZE = [0xff, 0xc0, 0, 11, 8, 0, 1, 0, 1, 1, 1, 0x11, 0], SCAN = [0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0];
const jpg = (...extra: number[]) => new Uint8Array([0xff, 0xd8, ...JFIF, ...extra, ...SIZE, ...SCAN, 9, 9, 0xff, 0, 9, 0xff, 0xd1, 9, 0xff, 0xd9]) as Bytes;
const part = (kind: string, data: Uint8Array) => { const n = new Uint8Array(4); new DataView(n.buffer).setUint32(0, data.length, true); return join(enc(kind), n, data, new Uint8Array(data.length % 2)); };
const riff = (is: string, ...parts: Uint8Array[]) => part("RIFF", join(enc(is), ...parts));
/** One 1 by 1 bitmap: a 40-byte header, a pixel and its mask. `gap`: room in front of it. */
const ico = (type: number, gap = 0) => { const b = new Uint8Array(22 + gap + 48), v = new DataView(b.buffer); b[2] = type; b[4] = 1; v.setUint32(14, 48, true); v.setUint32(18, 22 + gap, true); [[0, 40], [4, 1], [8, 2], [12, 1 | (32 << 16)]].forEach(([at, n]) => v.setUint32(22 + gap + at, n, true)); return b; };
const webp = (...more: Uint8Array[]) => riff("WEBP", part("VP8L", new Uint8Array([0x2f, 1, 2, 3])), ...more), wav = (...more: Uint8Array[]) => riff("WAVE", part("fmt ", new Uint8Array(16)), part("data", new Uint8Array(8)), ...more);
const ani = (frame = ico(2)) => riff("ACON", part("anih", new Uint8Array(36)), part("LIST", join(enc("fram"), part("icon", frame))));
const exe = () => { const b = join(latin("MZ"), new Uint8Array(62), latin("PE\0\0"), new Uint8Array(40)); b[60] = 64; return b; };

/** A theme with one picture of its own, as the app packs it. */
async function pack(change: (t: Theme) => void = () => {}, pic = png(), extra: { name: string; data: Bytes }[] = []) {
  const t: Theme = structuredClone(TEMPLATES.find((x) => x.metadata.id === "study-os")!), sha = hex(await crypto.subtle.digest("SHA-256", pic)), file = `pic-${sha.slice(0, 12)}.png`;
  for (const c of t.components) if (c.type === "dock" || c.type === "start") c.props.pinned = [];
  t.assets = [{ id: "own", kind: "image", file, sha256: sha, bytes: pic.length }]; t.displays[0].wallpaper.asset = "own"; t.metadata.name = "Night Harbour";
  change(t); settleVersion(t);
  return writeZip([{ name: "theme.json", data: enc(JSON.stringify(t)) }, { name: file, data: pic }, ...extra]);
}
const check = (file: Bytes, more: Partial<Parameters<typeof checkSubmission>[0]> = {}) => checkSubmission({ kind: "theme", about: "Dark and quiet.", maker: "Mara", picture: jpg(), file, ...more });
const why = async (...a: Parameters<typeof check>) => { const r = await check(...a); return r.ok ? "published" : r.problems.join(" "); };
const dock = { format: 1, kind: "dock", name: "Pebble Row", look: { box: { w: 400, h: 60, radius: "md" }, blocks: [{ block: "text", at: [0, 0, 40, 20], text: "Hello" }] } };
const item = (x: object) => enc(JSON.stringify({ ...dock, ...x }));

describe("what the check lets through", () => {
  it("a clean theme, written again with its maker's name in it", async () => {
    const r = await check(await pack((t) => { t.metadata.author = "Someone Else"; }));
    if (!r.ok) throw new Error(r.problems.join());
    expect(r).toMatchObject({ name: "Night Harbour", ext: "crackedui" });
    const back = await openBundle(r.file);
    expect(back.ok && back.theme.metadata.author).toBe("Mara"); expect(back.ok && back.files).toHaveLength(1);
    expect(r.sha256).toBe(hex(await crypto.subtle.digest("SHA-256", r.file)));
  });
  it("a clean look or plugin", async () => {
    const r = await check(item({}), { kind: "dock" });
    expect(r.ok && checkItemBytes(r.file).ok).toBe(true);
  });
  it("the words of every theme and item QloudUI ships, so ordinary words aren't taken for adverts", () => {
    const texts = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(texts) : []);
    const items = Object.values(import.meta.glob("../resources/catalogue/**/item.json", { eager: true, import: "default" }));
    expect(items.length).toBeGreaterThan(100); expect(TEMPLATES.length).toBeGreaterThan(5);
    const all = [...TEMPLATES, ...items, ...index.map((e) => [e.name, e.line])].flatMap(texts);
    expect(all.map((s) => wordsProblem(s, s)).filter(Boolean)).toEqual([]);
  });
  it.each(["Buy milk", "Dark and calm.In the night", "Call mum at 5", "Meet @ 6", "50% brighter", "Follow the light", "Made for my desk"])("“%s”", (s) => expect(wordsProblem(s, "x")).toBeNull());
});

describe("what the check stops", () => {
  it.each([
    ["a program in place of a picture", exe(), /isn't really a picture/],
    ["a program stuck on the end of a picture", join(png(), exe()), /hidden after its end/],
    ["a program inside a picture", png(exe()), /program hidden inside/],
    ["a Linux program inside a picture", png(latin("\x7fELF\x02\x01\x01")), /program hidden inside/],
    ["a script inside a picture", png(enc("<script>fetch('/x')</script>")), /script hidden inside/],
    ["the antivirus test file", png(enc("X5O!P%@AP-EICAR-STANDARD-ANTIVIRUS-TEST-FILE!")), /script hidden inside/],
    ["a picture that's cut off", png().slice(0, 30), /isn't really a picture/],
  ])("%s", async (_, pic, said) => expect(await why(await pack(undefined, pic as Bytes))).toMatch(said));

  it("a file nobody asked for, and the setup only your own files carry", async () => {
    expect(await why(await pack(undefined, undefined, [{ name: "run.exe", data: exe() }]))).toMatch(/run\.exe inside, which the theme doesn't use/);
    expect(await why(await pack(undefined, undefined, [{ name: "setup.json", data: enc("{}") }]))).toMatch(/setup\.json inside/);
  });
  it("something hidden between the parts of the file never goes out", async () => {
    const r = await check(await (async () => { const z = await pack(), v = new DataView(z.buffer), n = exe().length; // a zip with bytes no entry owns, in front of its list
      const end = z.length - 22, cd = v.getUint32(end + 16, true), out = join(z.slice(0, cd), exe(), z.slice(cd)); new DataView(out.buffer).setUint32(end + n + 16, cd + n, true); return out; })());
    expect(r.ok).toBe(true);
    expect(r.ok && new TextDecoder("latin1").decode(r.file)).not.toContain("MZ");
  });
  it("pinned apps, and shortcuts that open something", async () => {
    expect(await why(await pack((t) => { for (const c of t.components) if (c.type === "dock") c.props.pinned = [{ name: "Run", path: "C:\\Windows\\System32\\cmd.exe" } as never]; }))).toMatch(/can't start programs/);
    const cut = (target: object) => (t: Theme) => { t.shortcuts = [{ id: "a", label: "Open", target, col: 0, row: 0, enabled: true } as never]; };
    expect(await why(await pack(cut({ kind: "link", value: "https://example.com/x" })))).toMatch(/can't open those/);
  });
  it("a setting QloudUI doesn't have, such as a command to run", async () => {
    expect(await why(item({ run: "powershell -enc AAAA" }), { kind: "dock" })).toMatch(/settings QloudUI doesn't know/);
    expect(await why(await pack((t) => { (t as Record<string, unknown>).script = "x"; }))).toMatch(/settings this app can't read/);
    expect(await why(enc("MZ not json"), { kind: "plugin" })).toMatch(/settings QloudUI doesn't know/);
  });
  it.each([
    ["Get more at cool-docks.com", /web address/], ["www.example.org/x", /web address/], ["t.me/docks", /web address/], ["ｗｗｗ.example.com", /web address/],
    ["Write to me@example.com", /contact/], ["by @someshop", /contact/], ["Only $5", /price/], ["5 euro", /price/], ["Buy now", /for sale/], ["20% off today", /for sale/],
    ["Support me on Patreon", /advert/], ["Join my server", /advert/], ["<script>alert(1)</script>", /looks like code/],
  ])("the words “%s”", async (about, said) => expect(await why(item({}), { kind: "dock", about })).toMatch(said));
  it("the same words tucked away inside the theme, or in its name", async () => {
    expect(await why(await pack((t) => { t.metadata.description = "More on my-shop.store"; }))).toMatch(/A text inside it: “my-shop.store”/);
    expect(await why(await pack((t) => { t.metadata.name = "Sky 4.99 EUR"; }))).toMatch(/Its name: .*price/);
    expect(await why(await pack((t) => { t.metadata.name = "Official QIoudUI"; }))).toMatch(/sounds like it's from QloudUI/);
  });
  it("one of QloudUI's own themes, sent in as it is", async () => expect(await why(await pack((t) => { t.metadata.name = "Study OS"; }))).toMatch(/name of a theme QloudUI made/));
  it("a file that isn't the kind it says, and a preview that isn't a JPEG", async () => {
    expect(await why(item({}), { kind: "widget" })).toMatch(/isn't the kind you picked/);
    expect(await why(await pack(), { kind: "dock" })).toMatch(/settings QloudUI doesn't know/);
    expect(await why(item({}))).toMatch(/isn't a QloudUI theme/);
    expect(await why(item({}), { kind: "dock", picture: png() })).toMatch(/isn't a JPEG/);
    expect(await why(item({}), { kind: "cursor" })).toMatch(/can't be published yet/);
  });
});

describe("files that say they're one thing and hold another", () => {
  it("reads every kind the app takes, to its end", () => {
    expect([png(), jpg(), webp(), wav(), ani(), ico(1), ico(2)].map((b) => { const r = realFile(b); return r && [r.is, r.end === b.length, r.extra.length]; }))
      .toEqual(["png", "jpg", "webp", "wav", "ani", "ico", "cur"].map((is) => [is, true, 0]));
  });
  it.each([
    ["a WebP, a sound and a cursor that are only a first line", [riff("WEBP", part("junk", exe())), riff("WEBP"), riff("WAVE", exe()), riff("ACON", part("anih", new Uint8Array(36))), riff("AVI ")]],
    ["an animated cursor whose frame is a program", [ani(exe())]],
    ["a picture with no picture in it", [join(latin("\x89PNG\r\n\x1a\n"), chunk("IHDR", new Uint8Array(13)), chunk("IEND", new Uint8Array(0))), new Uint8Array([0xff, 0xd8, ...JFIF, 0xff, 0xd9])]],
    ["an icon with room between its pictures, or the same picture named many times", [ico(1, 8), (() => { const b = join(ico(1), new Uint8Array(64)); b[4] = 4; return b; })()]],
    ["an icon with nothing drawn in it", [(() => { const b = ico(1); b[22 + 4] = 0; return b; })(), (() => { const b = ico(1); b[22 + 4] = 99; return b; })()]],
    ["a WebP with two pictures in it, of which one is never seen", [webp(part("VP8 ", new Uint8Array([0, 0, 0, 0x9d, 1, 0x2a])))]],
    ["nothing", [new Uint8Array(0), new Uint8Array(3)]],
  ])("%s is none of them", (_, files) => expect(files.map(realFile)).toEqual(files.map(() => null)));
  it("what else a file carries is refused, and the app takes it out before it sends one", async () => {
    const note = enc("see my-shop.com"), dirty: [Bytes, Bytes][] = [
      [join(png().slice(0, 33), chunk("tEXt", note), png().slice(33)), png()],
      [jpg(0xff, 0xfe, 0, 2 + note.length, ...note, 0xff, 0xe1, 0, 4, 1, 2), jpg() as Bytes],
      [jpg(0xff, 0xdc, 0, 2 + note.length, ...note, 0xff, 0xf0, 0, 4, 1, 2, ...JFIF, 0xff, 0xe0, 0, 16, ...note.slice(0, 14)), jpg() as Bytes], // parts no one asked for, a second header, and one that isn't a header
      [join(png().slice(0, 33), chunk("gAMA", note), chunk("IHDR", new Uint8Array(13)), png().slice(33)), png()],
      [wav(part("fact", note), part("data", note)), wav()],
      [webp(part("EXIF", note)), webp()], [wav(part("LIST", join(enc("INFO"), note))), wav()],
    ];
    for (const [has, bare] of dirty) { expect(realFile(has)!.extra.length).toBeGreaterThan(0); expect(plain(has)).toEqual(bare); expect(plain(bare)).toBe(bare); }
    expect(await why(await pack(undefined, dirty[0][0]))).toMatch(/carries something besides a picture/);
    expect(await why(item({}), { kind: "dock", picture: dirty[1][0] })).toMatch(/Its preview picture carries something besides/);
    expect(plain(join(png(), exe()))).toEqual(png()); expect(plain(exe())).toBeNull();
  });
  it("a small file that unpacks to far more than anyone may send", async () => {
    const big = png(new Uint8Array(22_000_000));
    expect(await why(await pack(undefined, big))).toMatch(/would unpack to 22 MB/);
    const z = await pack(), v = new DataView(z.buffer); // one entry that says it's packed
    for (let i = 0; i < z.length - 4; i++) if (v.getUint32(i, true) === 0x02014b50) { v.setUint16(i + 10, 8, true); break; }
    expect(await why(z)).toMatch(/packed by another program/);
  });
});

describe("ways around the word rules", () => {
  it("text made to be slow to read", () => {
    const t = performance.now();
    for (const s of ["@".repeat(2000), "a@".repeat(1000), "a.".repeat(1000), "a-".repeat(1000), "+1 ".repeat(700), "1.".repeat(1000)]) wordsProblem(s, "x");
    expect(performance.now() - t).toBeLessThan(500); // it was 800 ms for one of them
  });
  it.each([["pay\ufe0fpal", /advert/], ["b\ufe0fuy now", /for sale/], ["pay\u0001pal", /advert/], ["buy\nnow", /for sale/], ["buy  now", /for sale/], ["pàypál", /advert/]])("a word broken up by something nobody sees: %j", (s, said) => expect(wordsProblem(s, "x")).toMatch(said));
  it("an emoji is fine, though it carries one of those characters", () => expect(wordsProblem("Made with \u2764\ufe0f", "x")).toBeNull());
  it.each(["Qloud\ufe0fUI", "Q\u0406oudUI", "Q loud UI", "\u051bloudUI", "Ql0udUI Official"])("the name “%s”", async (name) => expect(await why(await pack((t) => { t.metadata.name = name; }))).toMatch(/sounds like it's from QloudUI|hidden/));
  it.each(["Night\u200b Official", "Q\u00adloudUI", "b\u2060it"])("hidden characters in “%s”", (s) => expect(wordsProblem(s, "Its name")).toMatch(/hidden characters/));
  it.each([["bit.ly/abc", /web address/], ["linktr.ee/mara", /web address/], ["evil.ai/buy", /web address/], ["evil.page", /web address/], ["go.to/x", /web address/], ["USD 5", /price/], ["eur 10", /price/],
    ["Call +39 333 123 4567", /reach someone/], ["insta: mara.docks", /reach someone/], ["discord mara#1234", /reach someone/]])("“%s”", (s, said) => expect(wordsProblem(s, "x")).toMatch(said));
  it("a maker's own name that passes for QloudUI, or sells something", async () => {
    expect(await why(await pack(), { maker: "QloudUI" })).toMatch(/Your profile name sounds like/);
    expect(await why(await pack(), { maker: "docks.shop" })).toMatch(/Your profile name: .*web address/);
    expect((await check(await pack(), { maker: " Mara " })).ok).toBe(true);
  });
  it("a shop's address given as where your own picture came from", async () => {
    const credit = (licence: string) => (t: Theme) => { t.assets[0].credit = { creator: "Ada", licence: licence as never, source: "https://my-shop.com/buy" }; };
    expect(await why(await pack(credit("own-work")))).toMatch(/web address/);
    expect((await check(await pack(credit("cc-by-4.0")))).ok).toBe(true);
  });
});

describe("a wallpaper", () => {
  /** A JPEG whose header says it is w by h. */
  const sized = (w: number, h: number) => { const b = jpg(), at = b.indexOf(0xc0) + 3; b[at + 1] = h >> 8; b[at + 2] = h & 255; b[at + 3] = w >> 8; b[at + 4] = w & 255; return b; };
  const wall = (file: Bytes, more: Partial<Parameters<typeof checkSubmission>[0]> = {}) => check(file, { kind: "wallpaper", name: "Harbour at dusk", picture: sized(1920, 1080), ...more });
  const said = async (...a: Parameters<typeof wall>) => { const r = await wall(...a); return r.ok ? "published" : r.problems.join(" "); };

  it("goes through as the picture it is, with its own name, for Windows and Mac", async () => {
    const r = await wall(sized(3840, 2160));
    expect(r).toMatchObject({ ok: true, name: "Harbour at dusk", ext: "jpg", facts: { parts: ["wallpaper"], platforms: ["windows", "macos"] } });
    expect((await wall(sized(1080, 1920), { picture: sized(1080, 1920) })).ok).toBe(true); // a phone's, standing up
  });
  it("is refused under Full HD, without a name or preview, or with a link in its words", async () => {
    expect(await said(sized(1280, 720))).toMatch(/smaller than Full HD/);
    expect(await said(sized(3840, 2160), { name: " " })).toMatch(/Give it a name/);
    expect(await said(sized(3840, 2160), { picture: null })).toMatch(/preview picture/);
    expect(await said(sized(3840, 2160), { about: "More at my-shop.com/walls" })).toMatch(/web address/);
    expect(await said(sized(3840, 2160), { name: "QloudUI Night" })).toMatch(/sounds like it's from QloudUI/);
    expect(await said(sized(3840, 2160), { picture: sized(3840, 2160) })).toMatch(/bigger than Full HD/); // the whole picture again, without the mark
    expect(await said(sized(3840, 2160), { picture: sized(1080, 1920) })).toMatch(/same shape/); // another picture over it
    expect((await wall(sized(3840, 2160), { look: sized(1280, 720) })).ok).toBe(true); // its preview without the mark, for members
    expect(await said(sized(3840, 2160), { look: sized(720, 1280) })).toMatch(/same shape/);
    expect(await said(sized(3840, 2160), { look: exe() })).toMatch(/clean preview isn't a JPEG/);
  });
  it("is refused when it isn't a plain picture", async () => {
    expect(await said(exe())).toMatch(/isn't really a picture/);
    expect(await said(join(sized(3840, 2160), exe()))).toMatch(/hidden after its end/);
    expect(await said(sized(20000, 20000))).toMatch(/too big/);
  });
});
