import { describe, expect, it } from "vitest";
import { drops, profileUrl } from "./share";
import { deep, other, rest, sculpt } from "./sculpture";

const { size, dark } = drops(profileUrl("33333333-3333-4333-8333-333333333333"));
const light = ([r, g, b]: number[]) => { const l = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * l(r) + 0.7152 * l(g) + 0.0722 * l(b); };

describe("the drops", () => {
  const all = sculpt(dark);

  it("line up as exactly the QR code from the front: every dark square has a drop, no light square has one", () => {
    const front = dark.map((row) => row.map(() => false));
    for (const d of all) front[d.y][d.x] = true;
    expect(front).toEqual(dark);
  });

  it("fill the whole picture from the side, so the photo has no holes", () => {
    expect(new Set(all.map((d) => `${d.z} ${d.y}`)).size).toBe(size * size);
    expect(all.every((d) => d.z >= 0 && d.z < size)).toBe(true);
  });

  it("are the same drops every time for the same link", () => expect(sculpt(dark)).toEqual(all));
});

describe("where the sculpture stops", () => {
  it("stops on the code or on the photo, whichever is nearer", () => {
    expect([0, 40, 50, 90, -50, 350, 400, 410].map(rest)).toEqual([0, 0, 90, 90, -90, 360, 360, 450]);
  });
  it("never stops behind the code, where it would be mirrored and no phone could read it", () => {
    for (let a = -800; a <= 800; a += 7) expect(Math.abs(rest(a) % 360)).not.toBe(180);
    expect([170, 190, -170].map(rest)).toEqual([90, 270, -90]);
  });
});

it("turns from the code to the photo and back to the code, from whichever side the photo is seen", () => {
  expect([0, 360, -360].map(other)).toEqual([90, 450, -270]);
  expect([90, -90, 270, 450].map((a) => other(a) + 0)).toEqual([0, 0, 360, 360]);
});

it("makes any colour dark enough for a scanner, even white and yellow, and keeps its hue", () => {
  for (const c of [[1, 1, 1], [1, 0.9, 0.1], [0.4, 0.9, 1], [0.1, 0.2, 0.9], [0, 0, 0]]) expect(light(deep(c))).toBeLessThan(0.075);
  const [r, g, b] = deep([0.2, 0.5, 1]);
  expect(b).toBeGreaterThan(g); expect(g).toBeGreaterThan(r);
});
