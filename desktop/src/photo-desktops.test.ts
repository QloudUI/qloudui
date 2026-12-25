import { expect, it } from "vitest";
import { photoDesktops } from "./photo-desktops";
import { checkTheme, resolve } from "./schema/theme";
import { ratio } from "./dock-fit";
import { rgbOf } from "./wall-colours";
import { wallOf } from "./frame";

const photo = { id: "pic-abcdefabcdef", kind: "image" as const, file: "pic-abcdefabcdef.jpg", sha256: "ab".repeat(32), bytes: 1000 };
/** A made-up photo: rows of plain colours, small as screenPixels gives it. */
const picture = (rows: [number, number, number][], w = 128, h = 72) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set([...rows[Math.floor((y / h) * rows.length)], 255], (y * w + x) * 4);
  return { data, width: w, height: h, colorSpace: "srgb" } as ImageData;
};
const PHOTOS = {
  "a night city": picture([[12, 16, 40], [30, 20, 70], [230, 60, 140], [10, 12, 24]]),
  "a bright beach": picture([[150, 205, 245], [235, 240, 250], [240, 215, 170], [40, 160, 175]]),
  "a grey day": picture([[120, 120, 122], [90, 90, 92], [180, 180, 182]]),
  "plain white": picture([[255, 255, 255]]),
  "plain black": picture([[0, 0, 0]]),
};

for (const [name, px] of Object.entries(PHOTOS)) it(`makes three whole, readable desktops from ${name}`, () => {
  const got = photoDesktops(photo, px);
  expect(got).toHaveLength(3);
  expect(new Set(got.map((g) => g.theme.metadata.id)).size).toBe(3);
  for (const g of got) {
    expect(checkTheme(g.theme), `${name}, ${g.id}`).toMatchObject({ ok: true });
    expect(wallOf(g.theme)?.sha256).toBe(photo.sha256);
    expect(g.theme.assets.filter((a) => a.kind === "image").map((a) => a.sha256), "only the photo, also on the lock screen").toEqual([photo.sha256]);
    const c = g.theme.designTokens.color, surface = rgbOf(c.surface);
    expect(ratio(rgbOf(c.text), surface), `${g.id} text`).toBeGreaterThan(7);
    expect(ratio(rgbOf(c.accent), surface), `${g.id} accent`).toBeGreaterThanOrEqual(3);
    for (const [k, v] of Object.entries(c)) if (!["background", "surface", "text"].includes(k)) expect(ratio(rgbOf(resolve(g.theme, v)), surface), `${g.id} ${k}`).toBeGreaterThanOrEqual(3);
  }
  expect(got[2].dark).toBe(!got[0].dark);
});

it("takes its colours from the photo", () => {
  const [calm] = photoDesktops(photo, PHOTOS["a night city"]);
  const [r, g, b] = rgbOf(calm.theme.designTokens.color.accent);
  expect(r).toBeGreaterThan(g); expect(r).toBeGreaterThan(b); // the pink in the city lights
  expect(calm.dark).toBe(true);
  expect(photoDesktops(photo, PHOTOS["a bright beach"])[0].dark).toBe(false);
});
