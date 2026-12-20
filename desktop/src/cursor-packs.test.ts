import { describe, expect, it } from "vitest";
// @ts-ignore no @types/node in this project; vitest runs in Node, so fs is there
import { readFileSync } from "node:fs";
import { aniFile, curFile, formOf, framesOf, hotOf, installInf, loopOf, MOVING, moves, PACKS, SHAPES, STILL } from "./cursor-packs";
import { CURSOR_PACKS } from "./schema/catalogue";
import { crc32, writeZip } from "./zip";
import { isZip } from "./open-bundle";

const png = (n: number) => new Uint8Array(n).fill(7) as Uint8Array<ArrayBuffer>;
const view = (b: Uint8Array) => new DataView(b.buffer), word = (b: Uint8Array, at: number) => String.fromCharCode(...b.slice(at, at + 4));

describe("the packs", () => {
  it("are the ones an item may name, each with its own words", () => {
    expect(PACKS.map((p) => p.id)).toEqual([...CURSOR_PACKS]);
    for (const k of ["name", "line"] as const) expect(new Set(PACKS.map((p) => p[k])).size).toBe(PACKS.length);
  });
  it("have all 17 of Windows' shapes, with the point that clicks inside the picture", () => {
    expect(new Set(SHAPES.map(([, key]) => key)).size).toBe(17);
    for (const p of PACKS) for (const [s] of SHAPES) for (const n of hotOf(p.id, s)) { expect(n, `${p.id} ${s}`).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(32); }
  });
  it("never share an outline: each pack draws every shape its own way", () => { // the pack made of blocks has no outline to compare, and waiting is drawn apart
    const drawn = PACKS.filter((p) => formOf(p.id, "arrow"));
    expect(drawn).toHaveLength(PACKS.length - 1);
    for (const [s] of SHAPES) if (s !== "busy") for (const t of [0, 0.3]) expect(new Set(drawn.map((p) => JSON.stringify(formOf(p.id, s, t)))).size, s).toBe(drawn.length);
  });
  it("move, but hold still where you aim, write or pick a place", () => {
    expect(SHAPES.map(([s]) => s).filter((s) => !moves(s))).toEqual(["precision", "pen", "up", "pin", "person"]);
    for (const p of PACKS) { expect(loopOf(p.id)).toBeGreaterThan(0.5); const rate = (loopOf(p.id) * 60) / framesOf(p.id); expect(rate, `${p.id}: a file counts in whole sixtieths of a second, so it would play at another speed than the page`).toBeCloseTo(Math.round(rate), 6); }
  });
  it("use the same shapes and Windows names as the app's native side", () => {
    const rust = [...(readFileSync("src-tauri/src/cursors.rs", "utf8") as string).matchAll(/\("([a-z0-9-]+)", "([A-Za-z]+)"\)/g)].slice(0, 17).map((m) => [m[1], m[2]]);
    expect(rust).toEqual(SHAPES.map(([s, key]) => [s, key]));
  });
});

describe("a .cur file", () => {
  it("lists each size with its own click point, where its picture starts and how long it is", () => {
    const b = curFile([{ px: 32, hot: [6, 4], png: png(10) }, { px: 256, hot: [16, 31.9], png: png(5) }]), v = view(b);
    expect([v.getUint16(0, true), v.getUint16(2, true), v.getUint16(4, true)]).toEqual([0, 2, 2]);
    expect([b[6], v.getUint16(10, true), v.getUint16(12, true), v.getUint32(14, true), v.getUint32(18, true)]).toEqual([32, 6, 4, 10, 38]);
    expect([b[22], v.getUint16(26, true), v.getUint16(28, true), v.getUint32(30, true), v.getUint32(34, true)]).toEqual([0, 128, 255, 5, 48]);
    expect(b.length).toBe(53);
  });
  it("has the sizes Windows asks for at 100% and 150%", () => { expect(STILL).toEqual(expect.arrayContaining([32, 48, 64, 72, 80, 96, 120, 144])); expect(MOVING).toEqual(expect.arrayContaining([32, 48, 64, 72, 96])); });
});

describe("an .ani file", () => {
  const frame = curFile([{ px: 32, hot: [0, 0], png: png(9) }]); // 31 bytes: odd, so it's padded
  it("is a RIFF of whole .cur frames, each shown as long as it says", () => {
    const b = aniFile(Array.from({ length: 24 }, () => frame), 4), v = view(b);
    expect([word(b, 0), word(b, 8), word(b, 12), word(b, 56), word(b, 64), word(b, 68)]).toEqual(["RIFF", "ACON", "anih", "LIST", "fram", "icon"]);
    expect([v.getUint32(4, true), v.getUint32(16, true), v.getUint32(20, true), v.getUint32(24, true), v.getUint32(48, true), v.getUint32(52, true)]).toEqual([b.length - 8, 36, 36, 24, 4, 1]);
    expect(b.length).toBe(68 + 24 * (8 + 32));
    expect([...b.slice(76, 76 + frame.length)]).toEqual([...frame]);
  });
  it("says no to a frame Windows would refuse", () => {
    expect(() => aniFile([curFile([{ px: 32, hot: [0, 0], png: png(66_000) }, { px: 48, hot: [0, 0], png: png(4) }])], 4)).toThrow(/too heavy/);
  });
});

describe("what you download", () => {
  const files = SHAPES.map(([shape]) => ({ shape, name: `${shape}.${shape === "busy" ? "ani" : "cur"}` })), inf = installInf("Galaxy", files);
  it("has an installer file with all 17 files, in Windows' own order", () => {
    for (const f of files) expect(inf.split("\r\n").filter((l) => l === f.name)).toHaveLength(1);
    const scheme = inf.split("\r\n").find((l) => l.includes("Schemes"))!;
    expect([...scheme.matchAll(/\\([a-z0-9-]+)\.(?:cur|ani)/g)].map((m) => m[1])).toEqual(SHAPES.map(([s]) => s));
  });
  it("only writes to this person's own cursor settings", () => { for (const l of inf.split("\r\n").filter((x) => /^HK/.test(x))) expect(l).toMatch(/^HKCU,"Control Panel\\Cursors/); });
  it("is a real zip", () => { const z = writeZip([{ name: "a.txt", data: png(3) }]); expect(isZip(z)).toBe(true); expect(view(z).getUint32(14, true)).toBe(crc32(png(3))); });
});
