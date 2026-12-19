import { describe, expect, it } from "vitest";
import { mp4Of } from "./mp4";

type Box = { name: string; at: number; size: number };
const boxes = (b: Uint8Array, from = 0, to = b.length): Box[] => {
  const v = new DataView(b.buffer, b.byteOffset), out: Box[] = [];
  for (let at = from; at < to;) { const size = v.getUint32(at); out.push({ name: String.fromCharCode(...b.subarray(at + 4, at + 8)), at, size }); if (size < 8) throw new Error("a broken box"); at += size; }
  return out;
};
const inside = (b: Uint8Array, path: string) => path.split("/").reduce<Box>((p, name) => { const f = boxes(b, p.size ? p.at + 8 : 0, p.size ? p.at + p.size : b.length).find((x) => x.name === name); if (!f) throw new Error(`no ${name}`); return f; }, { name: "", at: 0, size: 0 });

describe("the video file", () => {
  const pieces = [[1, 2, 3], [4, 5], [6]].map((d, i) => ({ data: Uint8Array.from(d), key: i !== 1 })), b = mp4Of(pieces, 998, 2160, 30, Uint8Array.from([1, 100, 0, 51])), v = new DataView(b.buffer);
  it("is whole boxes from start to end, the list before the pictures", () => expect(boxes(b).map((x) => x.name)).toEqual(["ftyp", "moov", "mdat"]));
  it("says where the pictures start, how large each is, and which stand on their own", () => {
    const stbl = "moov/trak/mdia/minf/stbl", first = v.getUint32(inside(b, `${stbl}/stco`).at + 16), sizes = inside(b, `${stbl}/stsz`).at, keys = inside(b, `${stbl}/stss`).at;
    expect([...b.subarray(first, first + 6)]).toEqual([1, 2, 3, 4, 5, 6]);
    expect([0, 1, 2].map((i) => v.getUint32(sizes + 20 + i * 4))).toEqual([3, 2, 1]);
    expect([v.getUint32(keys + 12), v.getUint32(keys + 16), v.getUint32(keys + 20)]).toEqual([2, 1, 3]);
  });
  it("lasts as long as its pictures", () => { const m = inside(b, "moov/mvhd").at; expect(v.getUint32(m + 24) / v.getUint32(m + 20)).toBeCloseTo(3 / 30); });
});
