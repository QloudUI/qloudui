import { describe, expect, it, vi } from "vitest";
import index from "../../../library/index.json";
import about from "../../../library/about.json";
import kept from "../../../verse/eye.json";
// @ts-ignore plain JavaScript: the website's build runs it as it is
import { across, COLOURS, coloursOf, FEELS, kindsOf, MOODS, PLACES, SCREENS, screensOf, sizesOf, slug, topicsOf, wrongWith } from "../../../scripts/verse.mjs";
import { acrossFor, gifSize, SHAPES } from "../wall-library";
import { videoSize } from "../wall-video";
import { nearest, paletteOf, readEye, sameColours } from "./look";
import type { Wall } from "../wall-library";
import { SHELVES } from "../shelf";
import { CURSOR_PACKS } from "../schema/catalogue";
import things from "../../../verse/things.json";
import { VERSE_AT } from "../verse-door";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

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

describe("the other sections", () => {
  const places = PLACES as { kind: string; at: string }[];
  it("every section of the Marketplace links to a page that is there", () => {
    expect(Object.keys(VERSE_AT).sort()).toEqual(SHELVES.map((s) => s.kind).sort());
    expect(VERSE_AT).toEqual({ ...Object.fromEntries(places.map((p) => [p.kind, p.at])), wallpaper: `${pages.find((p) => p.at === "4k-wallpapers")!.at}/` });
  });
  it("no picture can take a section's address", () => { for (const p of places) expect([...pages.map((x) => x.at), ...walls.map((w) => w.id)]).not.toContain(p.at.replace("/", "")); });
  it("every cursor pack is in one group", () => expect((FEELS as { packs: string[] }[]).flatMap((f) => f.packs).sort()).toEqual([...CURSOR_PACKS].sort()));
  it("every free template is in one mood, and every template has a name of its own and its pictures", () => {
    const { templates } = things as { templates: { id: string; name: string; premium?: boolean }[] };
    expect((MOODS as { ids: string[] }[]).flatMap((m) => m.ids).sort()).toEqual(templates.filter((t) => !t.premium).map((t) => t.id).sort());
    expect(new Set(templates.map((t) => slug(t.name))).size).toBe(templates.length); // its address
    const shots = Object.keys(import.meta.glob("../../../verse/templates/**/*.webp")).map((f) => f.split("/templates/")[1]);
    expect(shots.sort()).toEqual(templates.flatMap((t) => [`${t.id}.webp`, `small/${t.id}.webp`]).sort());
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
