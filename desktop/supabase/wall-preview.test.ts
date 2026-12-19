// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { MARK } from "./functions/_shared/mark";
import { previewSizes } from "./functions/_shared/wall-preview";

it("the server's mark is the app's own picture, byte for byte", () => {
  expect(Buffer.from(MARK, "base64").equals(readFileSync(new URL("../src/library-mark.png", import.meta.url)))).toBe(true);
});
it("previews are sized as the app sizes them: Full HD at most with the name across 90% of the widest 16:9 box, and 1280 clean", () => {
  expect(previewSizes(3840, 2160)).toEqual({ preview: { width: 1920, height: 1080 }, look: { width: 1280, height: 720 }, mark: { width: 1728, height: 972 } });
  expect(previewSizes(2160, 3840)).toEqual({ preview: { width: 1080, height: 1920 }, look: { width: 720, height: 1280 }, mark: { width: 972, height: 547 } });
  expect(previewSizes(1920, 1080).preview).toEqual({ width: 1920, height: 1080 }); // never made bigger
  expect(previewSizes(5120, 1440).preview).toEqual({ width: 1920, height: 540 }); // a wide one: the name fits the height
  expect(previewSizes(5120, 1440).mark).toEqual({ width: 864, height: 486 });
});
