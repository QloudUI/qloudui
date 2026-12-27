import { expect, it } from "vitest";
// @ts-ignore plain JavaScript: the countdown page runs it as it is
import { CURSORS, THEMES } from "../../../opening/presents.js";
import { packOf } from "../cursor-packs";
import { PREMIUM_CURSORS } from "../schema/catalogue";
import { PREMIUM_TEMPLATES } from "../schema/theme";

it("the countdown offers the app's own Premium themes and cursors, with their names", () => {
  expect(CURSORS).toEqual(PREMIUM_CURSORS.map((id) => [id, packOf(id).name])); // in this order in opening/cursors.webp
  expect([...THEMES].sort()).toEqual(PREMIUM_TEMPLATES.map((t) => [t.metadata.id, t.metadata.name]).sort());
});
