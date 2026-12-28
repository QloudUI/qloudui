import { beforeAll, describe, expect, it, vi } from "vitest";
import { isPremiumCursor } from "../schema/catalogue";
import index from "../../../library/index.json";
import about from "../../../library/about.json";
import kept from "../../../verse/eye.json";
// @ts-ignore plain JavaScript: the website's build runs it as it is
import { across, COLOURS, coloursOf, FEELS, kindsOf, MOODS, PLACES, premiumAbout, SCREENS, screensOf, say, sitemap, sizesOf, slug, topicsOf, verse, wrongWith } from "../../../scripts/verse.mjs";
// @ts-ignore the same
import { daily, randomOf, START, today } from "../../../verse/daily.js";
// @ts-ignore the same
import { SETS, visit, weekly } from "../../../verse/weekly.js";
// @ts-ignore the same
import { CURSOR_KINDS, GUIDES, SUBJECTS } from "../../../verse/topics.mjs";
// @ts-ignore no @types/node here
import { mkdtemp, readFile, rm } from "node:fs/promises";
// @ts-ignore
import { tmpdir } from "node:os";
// @ts-ignore
import process from "node:process";
import { acrossFor, gifSize, SHAPES } from "../wall-library";
import { videoSize } from "../wall-video";
import { nearest, paletteOf, readEye, sameColours } from "./look";
import type { Wall } from "../wall-library";
import { SHELVES } from "../shelf";
import { CURSOR_PACKS } from "../schema/catalogue";
import { MOVING, STILL } from "../cursor-packs";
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

describe("the pages for what people search for", () => {
  const subjects = SUBJECTS as { at: string; ids: string[]; pick: string[] }[], kinds = CURSOR_KINDS as { at: string; packs: string[]; pick: string[] }[], guides = GUIDES as { at: string; lead: string; parts: { text?: string[] }[] }[];
  it("have addresses of their own, and name each picture and pack once", () => {
    const at = [...pages.map((p) => p.at), ...walls.map((w) => w.id), ...(PLACES as { at: string }[]).map((p) => slug(p.at)), ...subjects.map((s) => s.at), ...guides.map((g) => g.at)];
    expect(new Set(at).size).toBe(at.length);
    for (const own of [...subjects.map((s) => s.ids), ...kinds.map((k) => k.packs)]) expect(new Set(own).size).toBe(own.length);
    for (const k of kinds) expect(CURSOR_PACKS as readonly string[]).not.toContain(k.at); // both live in /verse/cursors/
  });
  it("only recommend what is on the page", () => {
    for (const { at, own, pick } of [...subjects.map((s) => ({ ...s, own: s.ids })), ...kinds.map((k) => ({ ...k, own: k.packs.map((p) => `cursors/${p}`) }))])
      for (const [, to] of pick.join(" ").matchAll(/\]\(([^)]+)\/\)/g)) expect(own, at).toContain(to);
  });
  it("say the true sizes of a pack's pointers", () => {
    const words = guides.flatMap((g) => g.parts.flatMap((p) => p.text ?? [])).join(" ");
    expect(words).toContain(`${STILL.length} sizes from ${STILL[0]} to ${STILL[STILL.length - 1]} pixels`);
    expect(words).toContain(`${MOVING.length} sizes up to ${MOVING[MOVING.length - 1]}`);
  });
  it("turn only their own marks into links and bold, and nothing else into HTML", () => {
    expect(say("[Cat <Paw>](cursors/cat-paw/) and **OK**")).toBe('<a href="/verse/cursors/cat-paw/">Cat &#60;Paw&#62;</a> and <b>OK</b>');
    expect(say("[a](/#download) [b](https://github.com/x)")).toBe('<a href="/#download">a</a> <a href="https://github.com/x">b</a>');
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

describe("the picture of the day", () => {
  const library = walls.map((w) => [w.id, w.added] as [string, string | undefined]), later = (n: number) => today(new Date(Date.parse(`${START}T12:00:00Z`) + n * 864e5));
  type Days = [string, string][];
  it("is the same for the same UTC day, and in any order of the list", () => {
    expect(today(new Date("2027-01-02T23:59:59-03:00"))).toBe("2027-01-03");
    expect(daily(library, later(40))).toEqual(daily([...library].reverse(), later(40)));
    expect((daily(library, later(3)) as Days).map(([d]) => d)).toEqual([later(3), later(2), later(1), START]);
    expect(daily(library, "2020-01-01")).toHaveLength(1); // a clock that's behind still gets a picture
  });
  it("shows every picture once before any comes back", () => {
    const ids = (daily(library, later(2 * library.length - 1)) as Days).map(([, id]) => id).reverse();
    for (const round of [ids.slice(0, library.length), ids.slice(library.length)]) expect(new Set(round).size).toBe(library.length);
  });
  it("adding a picture changes no day that has passed, nor today, and it gets its turn", () => {
    for (let n = 0; n < 100; n++) {
      const more = [...library, [`${n}-new`, later(10)] as [string, string]];
      expect(daily(more, later(10))).toEqual(daily(library, later(10)));
      expect((daily(more, later(library.length + 1)) as Days).map(([, id]) => id)).toContain(`${n}-new`);
    }
  });
});

describe("the weekly set", () => {
  type Set = { from: string; name: string; template: string; walls: string[]; pack: string };
  const sets = SETS as Set[], at = (d: string) => { const w = weekly(d) as { now: Set; out: Set[]; next: string }; return [w.now.from, w.out.length, w.next]; };
  it("changes on its Monday, keeps the earlier ones, and promises a next one only when there is one", () => {
    expect(at("2020-01-01")).toEqual([sets[0].from, 1, sets[1].from]); // a clock that's behind still gets a set
    expect(at("2027-01-03")).toEqual([sets[0].from, 1, "2027-01-04"]);
    expect(at("2027-01-04")).toEqual(["2027-01-04", 2, "2027-01-11"]);
    expect(at("2099-01-01")).toEqual([sets[sets.length - 1].from, sets.length, ""]);
  });
  it("uses each Premium template, wallpaper and cursor pack once", () => { for (const all of [sets.map((s) => s.template), sets.flatMap((s) => s.walls), sets.map((s) => s.pack)]) expect(new Set(all).size).toBe(all.length); });
  it("has a cursor pack that is free, as its texts say", () => expect(sets.filter((s) => isPremiumCursor(`cursor-${s.pack}`))).toEqual([]));
  it("knows your last visit, from whatever was kept on the computer", () => {
    expect(visit(null, "2027-01-05")).toEqual(["", "2027-01-05"]);
    expect(visit(["", "2027-01-02"], "2027-01-05")).toEqual(["2027-01-02", "2027-01-05"]);
    expect(visit(["2027-01-02", "2027-01-05"], "2027-01-05")).toEqual(["2027-01-02", "2027-01-05"]); // the same day again: the same news
    for (const junk of ["x", 7, {}, [null, 3], ["2099-01-01", "2099-01-01"]]) expect(visit(junk, "2027-01-05")).toEqual(["", "2027-01-05"]);
  });
});

describe("Random", () => {
  const ids = ["a", "b", "c", "d"];
  it("gives none again until all were seen, and never the one you're on", () => {
    let seen: string[] = [], here = "a"; const got: string[] = [];
    for (let i = 0; i < 4; i++) ({ id: here, seen } = randomOf(ids, seen, here, 0)), got.push(here);
    expect([...got].sort()).toEqual(ids);
    const next = randomOf(ids, seen, here, 0.99);
    expect(next.seen).toEqual([next.id]); expect(next.id).not.toBe(here);
  });
  it("takes whatever was kept on the computer", () => {
    for (const kept of [null, "junk", 7, { a: 1 }, ["gone"]]) expect(randomOf(ids, kept, "", 0)).toEqual({ id: "a", seen: ["a"] });
    expect(randomOf([], null, "", 0).id).toBeUndefined();
  });
});

describe("what a search engine is told", () => {
  let out = "", pages: { loc: string; image?: string }[] = [];
  const all = index as (Wall & { words: string })[], html = (at: string) => readFile(`${out}/verse/${at}index.html`, "utf8") as Promise<string>;
  // as if they had just been uploaded: taken out of the lists chosen by hand while the pages are written, so only their own words can put them there
  const NEW: [string[], string, string, string][] = [[SUBJECTS[0].ids, "boy-and-whale", "cloud-wallpapers", "boy-and-whale"], [CURSOR_KINDS[0].packs, "power-up", "cursors/anime", "cursors/power-up"]];
  beforeAll(async () => {
    const back = process.cwd(); out = await mkdtemp(`${tmpdir()}/verse-`);
    const before = NEW.map(([list]) => [...list]);
    for (const [list, id] of NEW) list.splice(list.indexOf(id), 1);
    process.chdir(".."); try { pages = await verse(out); } finally { process.chdir(back); NEW.forEach(([list], i) => list.splice(0, list.length, ...before[i])); }
    return () => rm(out, { recursive: true, force: true });
  }, 60000);
  const big = (w: Wall) => `https://qloudui.com/library/${w.paid ? `small/${w.id}.webp` : `preview/${w.id}.jpg`}`; // a Premium picture has only its small one here
  it("a new wallpaper and a new cursor pack are on the page their words fit", async () => {
    for (const [, , page, to] of NEW) expect(await readFile(`${out}/verse/${page}/index.html`, "utf8"), page).toContain(`href="/verse/${to}/"`);
  });
  it("the sitemap names the picture of each wallpaper, cursor pack and guide, and no other page's", () => {
    expect(pages.filter((p) => p.image)).toHaveLength(all.length + CURSOR_PACKS.length + GUIDES.length);
    const xml = sitemap('<?xml version="1.0"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n', pages);
    const doc = new DOMParser().parseFromString(xml, "application/xml"), IMAGE = "http://www.google.com/schemas/sitemap-image/1.1";
    expect(doc.querySelector("parsererror")).toBeNull();
    expect(doc.getElementsByTagName("url")).toHaveLength(pages.length);
    const shown = [...doc.getElementsByTagNameNS(IMAGE, "loc")].map((l) => [l.closest("url")!.querySelector("loc")!.textContent, l.textContent]);
    expect(shown).toEqual(expect.arrayContaining([...all.map((w) => [`https://qloudui.com/verse/${w.id}/`, big(w)]), ...CURSOR_PACKS.map((p) => [`https://qloudui.com/verse/cursors/${p}/`, `https://qloudui.com/verse/cursors/${p}-cursor.jpg`])]));
  });
  it("every wallpaper page, Premium too, says whose picture it is and where its licence is", async () => {
    const licence = "https://qloudui.com/verse/licence/";
    expect(pages.map((p) => p.loc)).toEqual(expect.arrayContaining([licence, "https://qloudui.com/verse/daily/"]));
    for (const w of all) {
      const page = await html(`${w.id}/`), data = [...page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "ImageObject");
      expect(data, w.id).toMatchObject({ contentUrl: big(w), license: licence, acquireLicensePage: licence, creditText: "QloudUI", creator: { "@type": "Organization", name: "QloudUI" } });
      expect(page, w.id).toContain('<meta property="og:image:width"'); expect(page, w.id).toContain('<meta property="og:image:alt"'); expect(page, w.id).toContain('href="/verse/licence/"');
    }
  }, 60000);
  it("no two pages have the same title or description, and no link inside Verse goes nowhere", async () => {
    const at = pages.map((p) => p.loc.split("/verse/")[1]), said = { title: new Map<string, string>(), about: new Map<string, string>() }, there = new Set([...at, "you/", "you/edit/", "post/", "w/"]);
    for (const a of at) {
      const page = await html(a);
      for (const [k, v] of [["title", /<title>(.*?)<\/title>/.exec(page)![1]], ["about", /<meta name="description" content="([^"]*)"/.exec(page)![1]]] as const) { expect(said[k].get(v), `${a}: ${v}`).toBeUndefined(); said[k].set(v, a); }
      for (const [, to] of page.matchAll(/<a [^>]*href="\/verse\/([^"?#.]*)["?#]/g)) if (!there.has(to)) throw new Error(`${a} links to ${to}`);
    }
  }, 60000);
  it("a Premium page's description is made from what the library knows", () => {
    expect(premiumAbout({ name: "Obsidian glass", words: "dark glass dark", colours: ["#040303", "#1550cc"], live: "glow:.3" })).toBe("Obsidian glass: a moving Premium wallpaper in 4K, with blue in it. Tags: dark, glass.");
  });
});
