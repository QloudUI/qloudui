import { describe, expect, it } from "vitest";
// @ts-expect-error no @types/node in this project; vitest runs in Node, so fs is there
import { readFileSync } from "node:fs";
import { checkItemBytes, Entry, EntryList, MAX_BLOCKS, MAX_ITEM_BYTES } from "./catalogue";
import index from "../../resources/catalogue/index.json";

const bytes = (x: unknown) => new TextEncoder().encode(typeof x === "string" ? x : JSON.stringify(x));
const harbor = () => JSON.parse(readFileSync("resources/catalogue/dock/dock-harbor/1.0.0/item.json", "utf8"));
const problems = (x: unknown) => { const r = checkItemBytes(bytes(x)); return r.ok ? [] : r.problems; };
const withBlock = (b: object) => { const i = harbor(); i.look.blocks.push(b); return i; };

describe("an item file", () => {
  it("accepts the three first docks exactly as they are committed", () => {
    for (const id of ["dock-harbor", "dock-pebble", "dock-ribbon"]) {
      const r = checkItemBytes(new Uint8Array(readFileSync(`resources/catalogue/dock/${id}/1.0.0/item.json`)));
      expect(r.ok, id).toBe(true);
    }
  });

  it("accepts every block kind and every reading it can bind", () => {
    const blocks = [
      { block: "text", reading: "time", at: [0, 0, 60, 10] }, { block: "text", text: "Hi", size: "lg", at: [0, 0, 60, 10] }, { block: "icon", icon: "bolt", at: [0, 0, 10, 10] },
      { block: "ring", reading: "cpu", at: [0, 0, 10, 10] }, { block: "bar", reading: "memory", at: [0, 0, 50, 4] }, { block: "graph", reading: "network", at: [0, 0, 50, 20] },
      { block: "waveform", reading: "volume", at: [0, 0, 50, 20] }, { block: "picture", art: "dots", at: [0, 0, 50, 20] }, { block: "list", rows: ["cpu", "disk", "date"], at: [0, 0, 50, 20] },
      { block: "button", label: "Open", at: [0, 0, 50, 20], motion: "pulse", opacity: 50, color: "#112233" },
    ];
    const i = harbor(); i.look.blocks = blocks;
    expect(problems(i)).toEqual([]);
  });

  it("is data only: no unknown key, no code, address or path in a text", () => {
    expect(problems({ ...harbor(), script: "x" })).not.toEqual([]);
    expect(problems(withBlock({ block: "text", text: "see https://x.example", at: [0, 0, 10, 10] }))).toContain("look.blocks.2.text: no web addresses or paths");
    expect(problems(withBlock({ block: "text", text: "C:\\Windows", at: [0, 0, 10, 10] }))).not.toEqual([]);
    expect(problems(withBlock({ block: "picture", art: "dots", src: "https://x.example/a.png", at: [0, 0, 10, 10] }))).not.toEqual([]);
    expect(problems(withBlock({ block: "script", at: [0, 0, 10, 10] }))).not.toEqual([]);
  });

  it("refuses hidden text, a reading that isn't on the app's list, and a block that binds the wrong kind of reading", () => {
    expect(problems(withBlock({ block: "text", text: "a\u202eb", at: [0, 0, 10, 10] }))).not.toEqual([]);
    expect(problems(withBlock({ block: "text", reading: "gps", at: [0, 0, 10, 10] }))).not.toEqual([]);
    expect(problems(withBlock({ block: "ring", reading: "time", at: [0, 0, 10, 10] }))).not.toEqual([]); // a ring needs a number
    expect(problems(withBlock({ block: "graph", at: [0, 0, 10, 10] }))).not.toEqual([]);
    expect(problems(withBlock({ block: "text", reading: "time", text: "x", at: [0, 0, 10, 10] }))).not.toEqual([]); // one or the other
    expect(problems(withBlock({ block: "text", at: [0, 0, 10, 10] }))).not.toEqual([]);
  });

  it("keeps every block inside the box and the block count at 24", () => {
    expect(problems(withBlock({ block: "icon", icon: "dot", at: [395, 0, 10, 10] }))).toContain("look.blocks.2.at: this block reaches outside the box");
    const i = harbor(); i.look.blocks = Array.from({ length: MAX_BLOCKS + 1 }, () => ({ block: "icon", icon: "dot", at: [0, 0, 5, 5] }));
    expect(problems(i)).not.toEqual([]);
    i.look.blocks.pop(); expect(problems(i)).toEqual([]);
  });

  it("goes through the same raw checks as a stranger's file: size, UTF-8, a key twice, depth, broken Unicode", () => {
    expect(problems("x".repeat(MAX_ITEM_BYTES + 1))).toEqual(["file: larger than 20 KB"]);
    expect(checkItemBytes(new Uint8Array([0xff, 0xfe, 0x00])).ok).toBe(false);
    expect(problems('{"format":1,"format":1}')[0]).toMatch(/appears twice/);
    expect(problems("[".repeat(40) + "]".repeat(40))[0]).toMatch(/nested/);
    expect(problems('{"format":1,"name":"\\ud800"}')[0]).toMatch(/invalid Unicode/);
    expect(problems("not json")[0]).toMatch(/not valid JSON/);
  });

  it("needs format 1, a kind from the list, and a name", () => {
    expect(problems({ ...harbor(), format: 2 })).not.toEqual([]);
    expect(problems({ ...harbor(), kind: "toaster" })).not.toEqual([]);
    expect(problems({ ...harbor(), name: "" })).not.toEqual([]);
    expect(problems({ ...harbor(), kind: "taskbar" })).toEqual([]); // every kind has a place in the format; the shelf opens them one by one
  });
});

describe("a catalogue entry", () => {
  const entry = () => structuredClone(index.find((e) => e.id === "dock-harbor")) as Record<string, unknown>;
  it("accepts the committed list", () => expect(EntryList.safeParse(index).success).toBe(true));
  it("keeps the file where the kind, the id and the version say", () => {
    expect(Entry.safeParse({ ...entry(), file: "dock/other/1.0.0/item.json" }).success).toBe(false);
    expect(Entry.safeParse({ ...entry(), version: "1.0.1" }).success).toBe(false);
    expect(Entry.safeParse({ ...entry(), preview: "dock/dock-harbor/1.0.0/preview.webp" }).success).toBe(true);
    expect(Entry.safeParse({ ...entry(), preview: "dock/dock-harbor/1.0.0/evil.exe" }).success).toBe(false);
  });
  it("needs a real fingerprint, a size inside 5 MB, a real day and no unknown column", () => {
    expect(Entry.safeParse({ ...entry(), sha256: "xyz" }).success).toBe(false);
    expect(Entry.safeParse({ ...entry(), bytes: 0 }).success).toBe(false);
    expect(Entry.safeParse({ ...entry(), bytes: 5 * 1024 * 1024 + 1 }).success).toBe(false);
    expect(Entry.safeParse({ ...entry(), added: "2026-02-31" }).success).toBe(false);
    expect(Entry.safeParse({ ...entry(), owner: "me" }).success).toBe(false);
    expect(Entry.safeParse({ ...entry(), systems: [] }).success).toBe(false);
  });
});
