// @vitest-environment node
import { describe, expect, it } from "vitest";

// The landing page in other languages (scripts/lang.mjs, landing-lang/*.json). The app has no Node types, so fs and the script come in untyped.
const { readFileSync, readdirSync } = await import(/* @vite-ignore */ ["node", "fs"].join(":"));
const { LANGS, url, page } = await import(/* @vite-ignore */ new URL("../../scripts/lang.mjs", import.meta.url).href);
const read = (f: string) => (readFileSync(new URL(`../../${f}`, import.meta.url), "utf8") as string).replace(/\r\n/g, "\n");
type Lang = { id: string; code: string };
const others = (LANGS as Lang[]).filter((l) => l.id !== "en");
const words = (id: string): Record<string, string> => JSON.parse(read(`landing-lang/${id}.json`));
const it_ = words("it"), html = read("landing.html"), script = read("landing.js") + read("landing-hear.js");
// what must come through a translation unchanged: {{verse-all}}, {name} and tags
const holes = (s: string) => (s.match(/\{\{[\w-]+\}\}|\{\w+\}|<[^>]+>/g) ?? []).sort();
// every string of the page: text between tags, and the attributes that are read or seen
const inPage = [...html.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, "").split(/<[^>]*>/), ...[...html.matchAll(/(?:aria-label|placeholder|alt|content)="([^"]*)"/g)].map((m) => m[1])].map((s) => s.trim());

describe("the landing page's languages", () => {
  it("has one dictionary per language, listed the same way everywhere", () => {
    expect((readdirSync(new URL("../../landing-lang", import.meta.url)) as string[]).sort()).toEqual(others.map((l) => `${l.id}.json`).sort());
    expect(read("landing-boot.js")).toContain(`const IDS = [${(LANGS as Lang[]).map((l) => `'${l.id}'`).join(", ")}];`);
    const netlify = read("netlify.toml");
    for (const l of others) { expect(netlify).toContain(`for = "/${l.id}/*"`); expect(netlify).toContain(`from = "/${l.id}"`); }
  });

  it.each(others.map((l) => l.id))("%s has Italian's keys, no empty value and the same placeholders", (id) => {
    const d = words(id);
    expect(Object.keys(d).sort()).toEqual(Object.keys(it_).sort());
    for (const [en, value] of Object.entries(d)) { expect(value, en).not.toBe(""); expect(holes(value), en).toEqual(holes(en)); expect(value.split("|").length, en).toBe(en.split("|").length); } // a wish or a message is cut at its |, one part per close-up or change
  });

  it.each(others.map((l) => l.id))("%s translates every text of the page and the script that Italian does", (id) => {
    const d = words(id);
    const used = [...inPage.filter((s) => s in it_), ...[...script.matchAll(/\bT\((['"])((?:(?!\1).)+)\1/g)].map((m) => m[2])];
    expect(used.length).toBeGreaterThan(150);
    expect(used.filter((s) => !d[s])).toEqual([]);
  });

  it("links every version to every version, itself included, with x-default on English", () => {
    const want = [...(LANGS as Lang[]).map((l) => [l.code, url(l)]), ["x-default", "https://qloudui.com/"]];
    const alternates = (s: string) => [...s.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]);
    expect(alternates(html)).toEqual(want);
    expect(html).toContain('<link rel="canonical" href="https://qloudui.com/">');
    for (const l of others) {
      const d = words(l.id), out = page(html, l, d) as string;
      expect(alternates(out)).toEqual(want);
      expect(out).toContain(`<html lang="${l.code}">`);
      expect(out).toContain(`<link rel="canonical" href="${url(l)}">`);
      expect(out).toContain(`<meta property="og:url" content="${url(l)}">`);
      for (const en of ["QloudUI: free themes, docks and widgets for Windows 11", "Make it beautiful."]) { expect(html).toContain(`>${en}<`); expect(out).not.toContain(`>${en}<`); }
      expect(out.match(/aria-current="page"/g)).toHaveLength(1);
      expect(JSON.parse(/<script type="application\/json" id="lang-dict">(.*?)<\/script>/.exec(out)![1])).toEqual(d);
    }
    const map = read("sitemap.xml");
    for (const l of LANGS as Lang[]) expect(map).toContain(`<loc>${url(l)}</loc>`);
    for (const [code, href] of want) expect(map.split(`<xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`)).toHaveLength(LANGS.length + 1);
  });
});

it.each(["landing.css", "verse/verse.css"])("%s has no stray bracket (a browser drops the rule after one without a word)", (f) => {
  let depth = 0;
  for (const ch of read(f).replace(/\/\*[\s\S]*?\*\/|"[^"\n]*"/g, "")) { if (ch === "{") depth++; else if (ch === "}") depth--; if (depth < 0) break; }
  expect(depth).toBe(0);
});
