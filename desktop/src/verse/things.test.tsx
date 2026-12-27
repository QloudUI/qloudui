import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fetchItem, fixtureSource } from "../catalogue";
import { CursorBoard, CursorFace } from "../cursor-face";
import { plainWords } from "../plugins";
import { insideParts, PART_NAME } from "../inside";
import { isPremiumCursor, THEME_PARTS } from "../schema/catalogue";
import { PREMIUM_TEMPLATES, TEMPLATES } from "../schema/theme";
import { EXAMPLES } from "../sample-apps";
import { SHELVES } from "../shelf";
import { Thumb } from "../shelf-thumb";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

/** An example app's icon: on Verse it's the shared file (scripts/build.mjs puts them there), not the drawing itself each time. */
const ICON = /<img src="data:[^"]*"([^>]*data-sample-app="(\d+)")/g;

/* Qloudy Verse's words and pictures for everything that isn't a wallpaper (scripts/verse.mjs): the Marketplace's own sections and cards, as plain HTML, and the
 * templates: the app's, Qloudy Premium's and the Marketplace's themes (their pictures: scripts/template-pictures.mjs). The website's
 * pages are built without React, so they read verse/things.json, and this keeps it the same as the app. After a change to a look: npx vitest run src/verse/things --update */
it("Qloudy Verse shows every thing as the Marketplace draws it", async () => {
  const things: Record<string, object> = {}, templates: object[] = [TEMPLATES, PREMIUM_TEMPLATES].flatMap((all, premium) => all.map((t) => ({ id: t.metadata.id, name: t.metadata.name, line: t.metadata.description, ...(premium && { premium: true }),
    parts: insideParts(t).map((p) => PART_NAME[p]), colours: [...new Set(Object.values(t.designTokens.color).map((c) => c.toLowerCase()))] }))), html = (el: React.ReactElement, id: string) => renderToStaticMarkup(el, { identifierPrefix: id });
  for (const e of (await fixtureSource.list()).filter((x) => !x.disabled && x.kind !== "wallpaper").sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const v = await fetchItem(fixtureSource, e);
    if (!v.ok) throw new Error(`${e.id} doesn't open`);
    const { item } = v;
    if (item.kind === "theme") { // with the templates: a theme is one, for the people who look at it
      templates.push({ id: e.id, name: e.name, line: e.line, market: true, parts: [item.scenes ? `${item.scenes.length} wallpapers` : "", ...THEME_PARTS.filter((p) => item.parts[p]).map((p) => PART_NAME[p])].filter(Boolean), colours: Object.values(item.palette) });
      continue;
    }
    things[e.id] = item.kind === "plugin" ? { does: plainWords(item) }
      : item.kind === "cursor" ? { pack: item.pack, ...(isPremiumCursor(e.id) && { paid: true }), pic: html(<CursorFace pack={item.pack} />, e.id), board: html(<CursorBoard pack={item.pack} />, e.id) }
      : { pic: html(<Thumb entry={e} state={{ ref: { current: null }, seen: true, url: null, item }} />, e.id).replace(ICON, (_, rest, i) => `<img src="/assets/apps/${EXAMPLES[+i][0].toLowerCase()}.svg"${rest}`) };
  }
  const sections = Object.fromEntries(SHELVES.map((s) => [s.kind, { name: s.tab, about: s.about }]));
  await expect(`${JSON.stringify({ sections, things, templates }, null, 1)}\n`).toMatchFileSnapshot("../../../verse/things.json");
});
