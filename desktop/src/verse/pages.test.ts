import { describe, expect, it } from "vitest";
import index from "../../../library/index.json";
import about from "../../../library/about.json";
import kept from "../../../verse/eye.json";
// @ts-ignore plain JavaScript: the website's build runs it as it is
import { across, COLOURS, coloursOf, kindsOf, SCREENS, screensOf, sizesOf, topicsOf, wrongWith } from "../../../scripts/verse.mjs";
import { acrossFor, gifSize, SHAPES } from "../wall-library";
import { videoSize } from "../wall-video";
import { nearest, paletteOf, readEye, sameColours } from "./look";
import type { Wall } from "../wall-library";

type Page = { at: string; own: Wall[] };
const walls = (index as Wall[]).filter((w) => !w.paid), pages: Page[] = [...screensOf(walls), ...kindsOf(walls), ...topicsOf(walls)], texts = about as Record<string, string>;

describe("the pages of Qloudy Verse", () => {
  it("no two share an address, and every picture has a category", () => {
    const at = [...pages.map((p) => p.at), ...walls.map((w) => w.id)];
    expect(new Set(at).size).toBe(at.length);
    expect(new Set((topicsOf(walls) as Page[]).flatMap((t) => t.own.map((w) => w.id))).size).toBe(walls.length);
  });
  it("every picture is what the pages say: free, in 4K, described", () => {
    for (const w of walls) expect(`${w.id}${wrongWith(w, texts[w.id], [])}`).toBe(w.id);
    expect(wrongWith({ ...walls[0], paid: true }, "A picture.", [])).toMatch(/free/);
    expect(wrongWith(walls[0], "A picture.", [walls[0].id])).toMatch(/address/);
  });
  it("no description calls a made picture a photograph", () => { for (const t of Object.values(texts)) expect(t).not.toMatch(/photo|shutter|\blens\b|camera/i); });
  it("cuts and sizes are the ones the download makes", () => {
    expect(SCREENS.map((s: { v: string; ratio: number; gif: number }) => [s.v, s.ratio, s.gif])).toEqual(SHAPES.map((s) => [s.v, s.ratio, s.gif]));
    for (const { v } of SHAPES) {
      const made = sizesOf(walls[0])[v];
      expect([made.gif, made.video]).toEqual([gifSize(v), videoSize(v)]);
      for (const w of walls) expect(across(w, v)).toBeCloseTo(acrossFor(w, v));
    }
  });
  it("names colours the way people do, and dark or light only for the whole picture", () => {
    expect(coloursOf({ colours: ["#040404", "#f3f3f3"] })).toEqual(["dark"]);
    expect(coloursOf({ colours: ["#2563eb", "#040404", "#e0403a", "#5a3a20"] })).toEqual(["blue", "red", "brown"]);
    for (const w of walls) for (const c of coloursOf(w)) expect(COLOURS).toContain(c);
  });
});

describe("searching with a picture", () => {
  const views = readEye(kept);
  it("knows every picture in the library", () => expect(Object.keys(views).sort()).toEqual(walls.map((w) => w.id).sort()));
  it("finds what looks alike", () => {
    const like = (id: string, n = 4) => nearest(views, views[id][0]).slice(0, n);
    expect(like("red-fox-snow")).toContain("wolf-snow");
    expect(like("aurora-fjord")).toContain("aurora-jetty");
    expect(like("big-wave", 1)).toEqual(["big-wave"]);
  });
  it("finds the same colours", () => {
    const red = new Uint8Array([...Array(64)].flatMap((_, i) => (i < 48 ? [200, 40, 40, 255] : [250, 250, 250, 255])));
    expect(paletteOf(red)).toEqual([[200, 40, 40], [250, 250, 250]]);
    expect(sameColours([{ id: "sea", colours: ["#1040a0", "#80c0e0"] }, { id: "rose", colours: ["#c03030", "#ffffff"] }], paletteOf(red))[0]).toBe("rose");
  });
});
