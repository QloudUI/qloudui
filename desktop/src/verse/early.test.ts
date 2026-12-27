import { expect, it } from "vitest";
// @ts-ignore plain JavaScript: the countdown page runs it as it is
import { BEST, CURSORS, CUT, THEMES } from "../../../opening/presents.js";
import { packOf } from "../cursor-packs";
import { PREMIUM_CURSORS } from "../schema/catalogue";
import { PREMIUM_TEMPLATES } from "../schema/theme";

it("the countdown offers the app's own Premium themes and cursors, with their names", () => {
  expect(CURSORS).toEqual(PREMIUM_CURSORS.map((id) => [id, packOf(id).name, ...packOf(id).back])); // in this order in opening/cursors.webp
  expect([...THEMES].sort()).toEqual(PREMIUM_TEMPLATES.map((t) => [t.metadata.id, t.metadata.name]).sort());
  for (const [six, all] of [[BEST.theme, THEMES], [BEST.cursor, CURSORS]]) { expect(new Set(six).size).toBe(6); for (const id of six) expect(all.map((x: string[]) => x[0])).toContain(id); }
  expect(Object.keys(CUT)).toEqual(BEST.theme);
});
