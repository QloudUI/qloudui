import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkTheme, PREMIUM_TEMPLATES, TEMPLATES } from "./schema/theme";
import { BUILT_IN } from "./open-bundle";
import { knownPicture, pictureUrl } from "./pictures";
import { fitProblems, isMacShape, SCALES, screenOf, SHAPES, type Shape } from "./screen-fit";

const pub = (f: string) => `public/wallpapers/${f}`; // tests run from desktop/

describe("Qloudy Premium themes", () => {
  it("load, pass the theme check and never share an id with a template", () => {
    expect(PREMIUM_TEMPLATES.length).toBeGreaterThanOrEqual(9);
    const ids = [...TEMPLATES, ...PREMIUM_TEMPLATES].map((t) => t.metadata.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of PREMIUM_TEMPLATES) expect(checkTheme(t).ok).toBe(true);
  });
  it("ship a 1280 px preview that matches its sha256, and a 480 px copy", () => {
    for (const t of PREMIUM_TEMPLATES) {
      const a = t.assets.find((x) => x.id === t.displays[0].wallpaper.asset)!, b = readFileSync(pub(a.file));
      expect(createHash("sha256").update(b).digest("hex"), a.file).toBe(a.sha256);
      expect(b.length).toBe(a.bytes);
      expect(existsSync(pub(`small/${a.file.replace(/\.jpg$/, ".webp")}`)), a.file).toBe(true);
    }
  });
  it("ship every picture their frames and stickers show, matching its sha256, and each theme brings at least two", () => {
    for (const t of PREMIUM_TEMPLATES) {
      const art = t.assets.filter((a) => a.kind === "image" && a.id !== t.displays[0].wallpaper.asset);
      expect(art.length, t.metadata.id).toBeGreaterThanOrEqual(2);
      for (const a of art) {
        const b = readFileSync(pub(a.file));
        expect(createHash("sha256").update(b).digest("hex"), a.file).toBe(a.sha256);
        expect(b.length, a.file).toBe(a.bytes);
        expect(pictureUrl(a, {})).toMatch(new RegExp(`wallpapers/${a.file}$`));
      }
      expect(t.motion, t.metadata.id).toBeDefined(); // one motion idea each
    }
  });
  it("fit every screen the app offers, Windows and Mac: nothing overlaps, and no part or picture leaves the screen", () => {
    for (const t of PREMIUM_TEMPLATES) for (const shape of Object.keys(SHAPES) as Exclude<Shape, "yours">[]) for (const scale of isMacShape(shape) ? [2] : SCALES) {
      const s = screenOf(shape, scale), at = `${t.metadata.id} on ${SHAPES[shape].label} at ${scale}`;
      expect(fitProblems(t, s).map((p) => p.say), at).toEqual([]);
      for (const c of t.components) if (c.type === "widget" && c.props.kind === "picture") { // the fit check leaves pictures out, as stickers may overlap on purpose: here they still have to be on the screen
        const f = c.frame, w = Number(f.width), h = Number(f.height), [v, side] = f.anchor === "center" ? ["center", "center"] : f.anchor.split("-");
        const x = side === "left" ? f.x : side === "right" ? s.w + f.x - w : s.w / 2 + f.x - w / 2, y = v === "top" ? f.y : v === "bottom" ? s.h + f.y - h : s.h / 2 + f.y - h / 2;
        expect(x >= 0 && y >= 0 && x + w <= s.w && y + h <= s.h, `${at}: picture ${c.id}`).toBe(true);
      }
    }
  });

  it("draw on their tiles but are never offered as a picture of yours", () => {
    for (const t of PREMIUM_TEMPLATES) {
      const a = t.assets.find((x) => x.id === t.displays[0].wallpaper.asset)!;
      expect(BUILT_IN.some((p) => p.asset.sha256 === a.sha256), a.file).toBe(false);
      expect(knownPicture(a.sha256), a.file).toBe(false);
      expect(pictureUrl(a, {}, true)).toMatch(/wallpapers\/small\/.+\.webp$/);
    }
  });
});
