import { describe, expect, it } from "vitest";
import { accentOf, paletteOf, spectrumOf, stripOf } from "../../../scripts/spectrum.mjs";

const w = (id: string, ...colours: string[]) => ({ id, colours });

describe("the Qloudy Verse colour band", () => {
  it("orders pictures as a rainbow from red, then the grey ones from light to dark", () => {
    const list = [w("blue", "#101018", "#2050e0"), w("dark", "#111111", "#222222"), w("red", "#0a0a0a", "#e02020"), w("light", "#eeeeee"), w("green", "#20c040")];
    expect(spectrumOf(list).map((x) => x.id)).toEqual(["red", "green", "blue", "light", "dark"]);
  });
  it("takes a picture's most colourful colour, not its main one", () => {
    expect(accentOf(w("x", "#101018", "#2050e0", "#888888"))).toBe("#2050e0");
  });
  it("paints a strip from that colour into the main one, and the open one in all its colours", () => {
    expect(stripOf(w("x", "#101018", "#2050e0"))).toBe("linear-gradient(180deg,#2050e0 8%,#101018 92%)");
    expect(paletteOf(w("x", "#101018", "#eeeeee", "#2050e0"))).toBe("linear-gradient(160deg,#eeeeee,#2050e0,#101018)");
  });
});
