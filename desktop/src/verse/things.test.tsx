import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fetchItem, fixtureSource } from "../catalogue";
import { CursorBoard, CursorFace } from "../cursor-face";
import { plainWords } from "../plugins";
import { SHELVES } from "../shelf";
import { Thumb } from "../shelf-thumb";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

/* Qloudy Verse's words and pictures for everything that isn't a wallpaper (scripts/verse.mjs): the Marketplace's own sections and cards, as plain HTML. The website's
 * pages are built without React, so they read verse/things.json, and this keeps it the same as the app. After a change to a look: npx vitest run src/verse/things --update */
it("Qloudy Verse shows every thing as the Marketplace draws it", async () => {
  const things: Record<string, object> = {}, html = (el: React.ReactElement, id: string) => renderToStaticMarkup(el, { identifierPrefix: id });
  for (const e of (await fixtureSource.list()).filter((x) => !x.disabled && x.kind !== "wallpaper").sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const v = await fetchItem(fixtureSource, e);
    if (!v.ok) throw new Error(`${e.id} doesn't open`);
    const { item } = v;
    things[e.id] = item.kind === "plugin" ? { does: plainWords(item) }
      : item.kind === "cursor" ? { pack: item.pack, pic: html(<CursorFace pack={item.pack} />, e.id), board: html(<CursorBoard pack={item.pack} />, e.id) }
      : { pic: html(<Thumb entry={e} state={{ ref: { current: null }, seen: true, url: null, item }} />, e.id) };
  }
  const sections = Object.fromEntries(SHELVES.map((s) => [s.kind, { name: s.tab, about: s.about }]));
  await expect(`${JSON.stringify({ sections, things }, null, 1)}\n`).toMatchFileSnapshot("../../../verse/things.json");
});
