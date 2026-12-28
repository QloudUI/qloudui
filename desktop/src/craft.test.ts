import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
import { againFor, runCalls, think, useAgent } from "./agent";
import * as kit from "./agent-build";
import { useCatalogue } from "./catalogue-store";
import * as server from "./community";
import { cleanSvg } from "./drawn-svg";
import { drawingOf, keepDrawing, retouch } from "./drawings";
import { FILTERS, PAINTS } from "./paint-box";
import { isQuick } from "./quick";
import { usePictures } from "./pictures";
import { clockOf, dockAt, dockOf, wallOf } from "./preview";
import { checkTheme } from "./schema/theme";
import { parked } from "./shell-parts";
import { templateById, useDraft } from "./theme-state";
import { setRasterizer } from "./wallpapers";
import { OLD_TOOLS, SYSTEM } from "../supabase/functions/_shared/qloudy-prompt";

const svg = (inside: string) => `<svg viewBox="0 0 1920 1080">${inside}</svg>`;
const png = (text: string, w: number, h: number) => { const b = new Uint8Array(33 + text.length); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, w >> 8, w & 255, 0, 0, h >> 8, h & 255]); b.set(new TextEncoder().encode(text).slice(0, text.length), 33); return new Blob([b], { type: "image/png" }); };
const say = (message: string, ...calls: [string, object][]) => ({ stop_reason: "tool_use", content: [...calls, ["say", { message }] as const].map(([name, input], i) => ({ type: "tool_use", id: `${i}`, name, input })) }) as never;
const wall = () => drawingOf(wallOf(useDraft.getState().draft)?.sha256);

beforeEach(() => {
  localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true);
  useAgent.setState({ key: null, history: [], by: "", hits: [], doing: null, retry: null });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
  setRasterizer(async (s, w = 1, h = 1) => png(s, w, h));
});
afterEach(() => vi.restoreAllMocks());

describe("the paint box", () => {
  it("draws every kind Claude is told about, and Claude is told about every kind", () => {
    const told = SYSTEM.slice(SYSTEM.indexOf("The paint box"), SYSTEM.indexOf("Filters ready"));
    for (const kind of PAINTS) {
      expect([kind, new RegExp(`(^|[ ,.-])${kind}\\b`, "m").test(told)]).toEqual([kind, true]);
      const out = cleanSvg(svg(`<paint kind="${kind}" y="400" color="#112233"/>`), 1920, 1080)!;
      expect([kind, /NaN|undefined|Infinity/.test(out), out.length > 200, new DOMParser().parseFromString(out, "image/svg+xml").querySelector("parsererror")]).toEqual([kind, false, true, null]);
    }
    for (const id of Object.keys(FILTERS)) expect(SYSTEM).toContain(`url(#${id})`);
  });
  it("lets no text of Claude's through, whatever is written in it", () => {
    const bad = `"><script>alert(1)</script>`.replace(/</g, "&lt;").replace(/"/g, "&quot;");
    for (const kind of [...PAINTS, "constructor", "__proto__", bad]) {
      const out = cleanSvg(svg(`<rect width="9" height="9"/><paint kind="${kind}" color="${bad}" haze="url(http://x.example)" x="1e999" size="${bad}" amount="-4" onload="${bad}"/>`), 1920, 1080) ?? "";
      expect([kind, /script|alert|onload|x\.example|NaN|Infinity/.test(out)]).toEqual([kind, false]);
    }
  });
  it("the same seed gives the same picture, so a retouch leaves the rest as it was", () => {
    const at = (seed: number) => cleanSvg(svg(`<paint kind="skyline" y="300" seed="${seed}"/>`), 1920, 1080);
    expect(at(3)).toBe(at(3)); expect(at(3)).not.toBe(at(4));
  });
  it("adds its filters only when a shape uses them", () => {
    expect(cleanSvg(svg(`<rect width="9" height="9" filter="url(#q-soft)"/>`), 1920, 1080)).toContain(`id="q-soft"`);
    expect(cleanSvg(svg(`<rect width="9" height="9"/>`), 1920, 1080)).not.toContain("q-soft");
  });
});

it("a body takes an exact outline and a skin, and nothing but path letters and numbers get through", () => {
  const body = (more: string) => cleanSvg(svg(`<paint kind="form" color="#aa0000" color2="#000044" ${more}/>`), 1920, 1080)!, ring = "M100 300A100 100 0 1 1 300 300a100 100 0 0 1 -200 0z";
  const plain = body(`d="${ring}"`); expect(plain).toContain(`d="${ring}"`);
  const [, x, y, w, h] = plain.match(/<image x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/)!.map(Number); // the light covers the whole circle, so the arcs were followed
  expect(x).toBeLessThan(100); expect(x).toBeGreaterThan(60); expect(y).toBeLessThan(200); expect(x + w).toBeGreaterThan(300); expect(y + h).toBeGreaterThan(400);
  for (const skin of ["fur", "scales", "feathers", "cloth", "stone", "bark", "metal"]) { const out = body(`d="${ring}" skin="${skin}"`); expect([skin, out !== plain, /NaN|Infinity|undefined/.test(out), out.length < 600_000]).toEqual([skin, true, false, true]); }
  for (const odd of ['d="M0 0L9 9url(http://a.example)"', 'd="M0 0&quot; onload=&quot;x"', 'd="M"', 'd="M0 0L1e9 1e9L0 1e9z"', 'd="M5 5L5 5L5 5z" skin="fur"', 'd="M0 0H1V1z" skin="scales" size="2"', 'skin="constructor"', 'size="NaN" flow="x" skin="stone"']) expect([odd, /NaN|Infinity|undefined|url\(http|onload|a\.example/.test(body(odd))]).toEqual([odd, false]);
  const light = (d: string) => body(`d="${d}"`).match(/<image x="[-\d.]+" y="[-\d.]+" width="[-\d.]+" height="[-\d.]+"/)?.[0];
  expect(light("M100 300a100 100 0 01200 0 100 100 0 01-200 0z")).toBe(light("M100 300a100 100 0 0 1 200 0a100 100 0 0 1 -200 0z")); expect(light("M0 0L99999 0L9 9z")).toBeUndefined();
  const many = cleanSvg(svg(`${'<paint kind="stars"/>'.repeat(3)}<paint kind="bokeh"/>${'<paint kind="stars"/>'.repeat(26)}<paint kind="vignette"/>`), 1920, 1080)!, ids = [...many.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); expect(new Set(ids).size).toBe(ids.length); // no two share a gradient
  for (const kind of ["hair", "eye", "hand"]) expect([kind, /NaN|Infinity|undefined/.test(cleanSvg(svg(`<paint kind="${kind}" points="5,5 5,5 5,5" size="0" side="x" look="&lt;b&gt;"/>`), 1920, 1080)!)]).toEqual([kind, false]);
});
it("a form keeps its outline and its light, and takes only numbers as points", () => {
  const form = (points: string) => cleanSvg(svg(`<paint kind="form" points="${points}" color="#aa0000" color2="#000044" rim="#ffffff"/>`), 1920, 1080)!;
  expect(form("100,100 300,100 200,300")).toMatch(/M100 100C[^"]*300 100[^"]*200 300/);
  for (const odd of ["", "1,2", "x,y url(http://a.example)", "9e999 ".repeat(9)]) expect([odd, /NaN|Infinity|url\(http|undefined/.test(form(odd))]).toEqual([odd, false]);
});

it("stops filling a drawing in once it holds nine million characters", () => {
    expect(cleanSvg(svg('<paint kind="bushes" amount="100" size="200" w="5760"/>'.repeat(80)), 1920, 1080)!.length).toBeLessThan(11_000_000);
});
it("scenery stays whole at its extremes, and a pink tree shines pink", () => {
  for (const at of ['size="1"', 'size="99999" amount="100" w="5760" h="4000"', 'x="-9999" y="-9999" w="1" h="1" amount="0" angle="NaN"']) for (const kind of ["ridge", "pines", "tree", "bushes", "grass", "town"]) {
    const s = cleanSvg(svg(`<paint kind="${kind}" ${at}/>`), 1920, 1080)!; expect([kind, at, /NaN|undefined|Infinity/.test(s), s.length < 1_500_000, /<path/.test(s)]).toEqual([kind, at, false, true, true]);
  }
  const fills = [...cleanSvg(svg('<paint kind="tree" color="#803060" color2="#f090b0" bark="#803060"/>'), 1920, 1080)!.matchAll(/fill="#(..)(..)(..)"/g)].map((m) => m.slice(1).map((v) => parseInt(v, 16)));
  expect(fills.length).toBeGreaterThan(8); expect(fills.every(([r, g]) => r > g)).toBe(true);
});
it("a strip of town or bushes low in the picture still has depth, and a mountain that ends inside it fades out", () => {
  for (const kind of ["town", "bushes"]) expect(cleanSvg(svg(`<paint kind="${kind}" y="1000"/>`), 1920, 1080)).toBe(cleanSvg(svg(`<paint kind="${kind}" y="1000" h="60"/>`), 1920, 1080));
  expect(cleanSvg(svg('<paint kind="ridge" x="500" w="600"/>'), 1920, 1080)).toContain("<mask"); expect(cleanSvg(svg('<paint kind="ridge"/>'), 1920, 1080)).not.toContain("<mask");
});
it("paints at most eight of the slow kinds, so a drawing can't freeze the app", () => {
  const n = (kind: string) => cleanSvg(svg(`<paint kind="${kind}"/>`.repeat(12)), 1920, 1080)!.split("data:image").length - 1;
  expect(n("grain")).toBe(8); expect(n("stars")).toBe(0);
});

describe("retouching a drawing", () => {
  it("keeps a drawing whole when its addresses go", () => {
    const shared = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1920 1080"><defs><linearGradient id="a"><stop stop-color="#112233"/></linearGradient><linearGradient id="b" xlink:href="#a"/></defs><rect width="1920" height="1080" fill="url(#b)"/></svg>`;
    expect(kit.bare(shared)).not.toMatch(/http|xlink/);
    expect(cleanSvg(kit.bare(shared), 1920, 1080)).toContain("#112233");
  });
  it("two retouches in one answer both land", async () => {
    const run = async (...calls: { name: string; input: Record<string, unknown> }[]) => { const ready = await kit.prepare(calls, () => true); for (const c of calls) kit.build(c, ready, ""); };
    await run({ name: "draw_wallpaper", input: { name: "Moon", svg: svg(`<rect width="1920" height="1080" fill="#000011"/><circle cx="900" cy="300" r="40" fill="#ffffff"/>`) } });
    await run({ name: "retouch_wallpaper", input: { changes: [{ find: `r="40"`, put: `r="160"` }] } }, { name: "retouch_wallpaper", input: { changes: [{ find: "#000011", put: "#550011" }] } });
    expect(wall()).toContain(`r="160"`); expect(wall()).toContain("#550011");
  });
  it("changes only a piece that is there exactly once", () => {
    expect(retouch("a b c", [{ find: "b", put: "B" }])).toBe("a B c");
    expect(retouch("a b b", [{ find: "b", put: "B" }, { find: "a", put: "A" }])).toBe("A b b");
    for (const none of [undefined, "x", [], [null], [{ find: "", put: "x" }], [{ find: "z", put: "x" }], [{ find: "a", put: 3 }]]) expect(retouch("a b", none)).toBeNull();
  });
  it("keeps the last few drawings, and survives a broken store", () => {
    for (let i = 0; i < 34; i++) keepDrawing(`s${i}`, `<svg>${i}</svg>`);
    expect([drawingOf("s33"), drawingOf("s4"), drawingOf("s3"), drawingOf(undefined)]).toEqual(["<svg>33</svg>", "<svg>4</svg>", "", ""]);
    localStorage.setItem("qloudui.drawings", "{oops"); expect(drawingOf("s33")).toBe("");
  });
});

it("sends only plain small changes to the small model", () => {
  for (const yes of ["move the dock to the left", "Make the clock bigger", "hide the taskbar", "dark blue accent please", "corners rounder", "turn the island off"]) expect([yes, isQuick(yes)]).toEqual([yes, true]);
  for (const no of ["pink", "make it darker", "a clock like a cockpit dial", "build me a theme according to the Spider-Man", "dock with my games", "make the dock cozy", "ডক বামে", "", "undo the dock"]) expect([no, isQuick(no)]).toEqual([no, false]);
});

describe("Qloudy looks at its own picture before handing it over", () => {
  const first = svg(`<rect width="1920" height="1080" fill="#101010"/><circle cx="900" cy="500" r="40" fill="#ffffff"/>`);
  const build = say("First.", ["design", { idea: "Moon over a quiet sea", feels: "Calm.", colours: ["#101010", "#ffffff", "url(x)"] }], ["draw_wallpaper", { name: "Moon", svg: first.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`) }], ["move_dock", { side: "left" }]);
  const go = async (text = "moon") => (await think(text, [], () => true, true))();

  it("shows Claude the painted picture, makes its corrections and lands it all once, with the last word", async () => {
    const steps: unknown[] = [], off = useAgent.subscribe((s) => steps.push(s.doing?.step));
    const sketch = vi.spyOn(kit, "sketch").mockResolvedValue("aGk="), before = JSON.stringify(useDraft.getState().draft);
    const painted = svg(`<rect width="1920" height="1080" fill="#101010"/><circle cx="900" cy="500" r="40" fill="#ffffff"/><circle cx="880" cy="490" r="8" fill="#cccccc"/>`);
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build)
      .mockImplementationOnce(async () => { expect(JSON.stringify(useDraft.getState().draft)).toBe(before); return say("Painted.", ["draw_wallpaper", { name: "Moon", svg: painted }], ["set_widgets", { widgets: [{ kind: "note", look: "small", x: 20, y: 60, text: "Hi", background: "#222222", text_colour: "#2a2a2a" }] }]); }) // nothing in the app moves while it works
      .mockResolvedValueOnce(say("A bigger moon now.", ["retouch_wallpaper", { changes: [{ find: `r="40"`, put: `r="160"` }] }], ["set_accent", { color: "#ffcc00" }]));
    const r = await go(); off();
    expect(r).toMatchObject({ say: "A bigger moon now.", changed: true });
    expect(ask).toHaveBeenCalledTimes(3); expect(wall()).toContain(`r="160"`); expect(wall()).toContain("#cccccc"); // its finished picture, with the last correction in it
    expect(dockAt(dockOf(useDraft.getState().draft).frame)).toBe("left");
    const look = ask.mock.calls[1][0];
    expect(look.picture).toEqual({ media_type: "image/jpeg", data: "aGk=" });
    expect(look.text).toMatch(/^<look>Your sketch/); expect(ask.mock.calls[2][0].text).toMatch(/^<look>The finished picture/); expect(ask.mock.calls[2][0].text).toContain("#cccccc"); expect(ask.mock.calls[2][0].text).toMatch(/Hard to read[^<]*note widget: Hi/);
    expect(sketch.mock.calls.some(([, parts]) => parts?.some((p) => p.name === "dock"))).toBe(true); // the plan of the desktop is on the picture Claude gets
    expect(look.text).toContain(`<drawing>${first}</drawing>`); expect(look.text).not.toContain("xmlns");
    expect(steps).toContain("paint"); expect(steps).toContain("look");
  });
  it("tries the whole thing on a copy: every part in its place, text that can't be read named, nothing in the app changed", () => {
    const before = JSON.stringify(useDraft.getState().draft);
    const parts = kit.rehearse([{ name: "design", input: { whole_theme: true } }, { name: "move_dock", input: { side: "left" } }, { name: "place_clock", input: { where: "top-right" } }, { name: "set_widgets", input: { widgets: [{ kind: "note", look: "detailed", x: 60, y: 50, text: "Hello", background: "#222222", text_colour: "#2a2a2a" }] } }]);
    const at = (n: string) => parts.find((p) => p.name.startsWith(n))!;
    expect(at("dock").x).toBeLessThan(200); expect(at("clock").x).toBeGreaterThan(960); expect(at("note")).toMatchObject({ hard: true });
    expect(JSON.stringify(useDraft.getState().draft)).toBe(before);
    const kept = [...parked.keys()]; kit.rehearse([{ name: "set_taskbar", input: { show: true } }, { name: "set_taskbar", input: { show: false } }, { name: "set_island", input: { show: true } }, { name: "set_island", input: { show: false } }]);
    expect([...parked.keys()]).toEqual(kept); // a taskbar switched off in a trial isn't the one that comes back later
    const odd = kit.rehearse([{ name: "make_look", input: { part: "widget", name: "Odd", width: 200, height: 100, blocks: [{ block: "constructor", at: [0, 0, 9, 9] }, { block: "shape", shape: "circle", color: "#ffffff", at: [0, 0, 9, 9] }] } }]);
    expect(odd.length).toBeGreaterThan(0);
  });
  it("made widgets that need a second column sit where the desktop puts them: the first column moves left", () => {
    const tall = (name: string) => ({ name: "make_look", input: { part: "widget", name, width: 200, height: 300, blocks: [{ block: "shape", shape: "circle", color: "#ffffff", at: [0, 0, 90, 90] }] } });
    const parts = kit.rehearse(["One", "Two"].map(tall)), at = (n: string) => parts.find((p) => p.name === n)!;
    expect([at("Two").x, at("One").x, at("One").y, at("Two").y]).toEqual([1056, 844, 72, 72]);
  });
  it("one second try is free after a whole theme, and stays when it brought no answer", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue("");
    const whole = say("Built.", ["design", { idea: "Moon", whole_theme: true }], ["move_dock", { side: "left" }]);
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(whole);
    await go("a moon theme"); expect(useAgent.getState().retry).toBe("a moon theme");
    ask.mockResolvedValueOnce("No answer.");
    const again = againFor("Too plain", "a moon theme");
    await go(again); expect(ask.mock.calls[1][0]).toMatchObject({ again: true }); expect(useAgent.getState().retry).toBe("a moon theme");
    ask.mockResolvedValueOnce(whole);
    await go(again); expect(ask.mock.calls[2][0]).toMatchObject({ again: true }); expect(useAgent.getState().retry).toBeNull();
    ask.mockResolvedValueOnce(whole);
    await go(again); expect(ask.mock.calls[3][0]).not.toHaveProperty("again"); // the same words once more are a message like any other
  });
  it("stops after the finished picture when nothing is wrong with it, and tries once more when none came", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue("aGk=");
    const drawn = say("Painted.", ["draw_wallpaper", { name: "Moon", svg: first.replace(`r="40"`, `r="90"`) }]);
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build).mockResolvedValueOnce(drawn);
    await go(); expect(ask).toHaveBeenCalledTimes(2); expect(wall()).toContain(`r="90"`);
    ask.mockResolvedValueOnce(build).mockResolvedValueOnce(say("Moved.", ["move_dock", { side: "right" }])).mockResolvedValueOnce(drawn);
    await go("a moon again"); expect(ask).toHaveBeenCalledTimes(5); expect(ask.mock.calls[4][0].text).toMatch(/^<look>Your sketch/);
  });
  it("keeps the first version when looking again goes wrong", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue("aGk=");
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build).mockResolvedValueOnce("No answer.");
    const r = await go(); expect(r).toMatchObject({ changed: true }); expect(r.say).toMatch(/^First\. The wallpaper is still my sketch.*"finish the picture"/); // it says so, instead of passing a sketch off as the finished picture
    expect(wall()).toContain(`r="40"`);
    ask.mockResolvedValueOnce(build).mockRejectedValueOnce(new Error("down"));
    expect((await go("again")).say).toMatch(/^First\. The wallpaper is still my sketch/);
    vi.spyOn(kit, "rehearse").mockImplementation(() => { throw new Error("odd call"); }); ask.mockResolvedValueOnce(build);
    expect(await go("once more")).toMatchObject({ say: expect.stringMatching(/^First\. The wallpaper is still my sketch/) }); // an answer that was paid for is never thrown away
    expect(isQuick("finish the picture")).toBe(false); // the small model can't draw
  });
  it("never passes a sketch off as finished: not when it was only retouched, nor when the answer was cut off; and a finished first drawing gets no apology", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue("aGk=");
    const touched = say("Bigger.", ["retouch_wallpaper", { changes: [{ find: `r="40"`, put: `r="60"` }] }]);
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build).mockResolvedValueOnce(touched).mockResolvedValueOnce("No answer.");
    expect((await go()).say).toMatch(/still my sketch/); expect(ask).toHaveBeenCalledTimes(3); expect(wall()).toContain(`r="60"`);
    ask.mockResolvedValueOnce({ ...(build as object), stop_reason: "max_tokens" } as never); expect((await go("cut")).say).toMatch(/still my sketch/);
    const full = svg(`<circle cx="9" cy="9" r="40" fill="#ffffff"/>${`<rect x="1" y="1" width="9" height="9" fill="#101010"/>`.repeat(110)}`), n = ask.mock.calls.length;
    ask.mockResolvedValueOnce(say("Whole.", ["draw_wallpaper", { name: "Moon", svg: full }])).mockResolvedValueOnce(say("Good already."));
    expect((await go("from an older server")).say).toBe("Good already."); expect(ask).toHaveBeenCalledTimes(n + 2);
  });
  it("doesn't promise to finish a drawing that isn't there, finishes the wallpaper of two, and finishing it leaves the second try", async () => {
    const seen = vi.spyOn(kit, "sketch").mockResolvedValue(null);
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build).mockResolvedValueOnce("No answer.");
    expect((await go()).say).not.toMatch(/still my sketch/);
    seen.mockResolvedValue("aGk="); const other = first.replace(`r="40"`, `r="77"`), n = ask.mock.calls.length;
    ask.mockResolvedValueOnce(say("Two.", ["design", { idea: "Moon", whole_theme: true }], ["draw_wallpaper", { name: "One", svg: first }], ["draw_wallpaper", { name: "Two", svg: other }])).mockResolvedValueOnce("No answer.");
    await go("two moons"); expect(ask.mock.calls[n + 1][0].text).toContain(`r="77"`); expect(useAgent.getState().retry).toBe("two moons");
    ask.mockResolvedValueOnce(say("Done.", ["move_dock", { side: "left" }])); await go("finish the picture"); expect(useAgent.getState().retry).toBe("two moons");
  });
  it("shows the drawing again only for a second try about its colours", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue("");
    const whole = say("Built.", ["design", { idea: "Moon", whole_theme: true }], ["draw_wallpaper", { name: "Moon", svg: first }]), ask = vi.spyOn(server, "askQloudy").mockResolvedValue(whole);
    await go("a moon theme"); await go(againFor("Wrong colours", "a moon theme")); expect(ask.mock.calls[1][0]).toMatchObject({ again: true, text: expect.stringContaining("<drawing>") });
    await go("a moon theme"); await go(againFor("Wrong idea", "a moon theme")); expect(ask.mock.calls[3][0]).toMatchObject({ again: true, text: expect.not.stringContaining("<drawing>") });
  });
  it("asks nothing more when it was stopped while the picture was being painted", async () => {
    let on = true;
    vi.spyOn(kit, "sketch").mockImplementation(async () => { on = false; return "aGk="; });
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build);
    await think("moon", [], () => on, true);
    expect(ask).toHaveBeenCalledTimes(1); expect(useAgent.getState().doing?.picture).toBeUndefined();
  });
  it("gives the drawing back with the next message, so a change to it is a retouch", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue(""); // nothing to show: no second message is spent
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build);
    await go();
    expect(ask).toHaveBeenCalledTimes(1);
    ask.mockResolvedValueOnce(say("Red moon.", ["retouch_wallpaper", { changes: [{ find: `fill="#ffffff"`, put: `fill="#ff0000"` }] }]));
    expect(await go("a red moon")).toMatchObject({ say: "Red moon.", changed: true });
    expect(ask.mock.calls[1][0].text).toContain(`<drawing>${first}</drawing>`);
    expect(wall()).toContain("#ff0000");
    ask.mockResolvedValueOnce(say("Left.", ["move_dock", { side: "right" }]));
    await go("move the dock to the right");
    expect(ask.mock.calls[2][0]).toMatchObject({ quick: true }); expect(ask.mock.calls[2][0].text).not.toContain("<drawing>");
  });
  it("a free answer after it shows none of it", async () => {
    useAgent.setState({ doing: { step: "look", idea: "Old" } });
    think("pink"); expect(useAgent.getState().doing).toBeNull();
  });
});

it("an older app is never told about the paint box it doesn't have", () => expect(JSON.stringify(OLD_TOOLS)).not.toMatch(/paint box|<paint|retouch_wallpaper/));

describe("a wallpaper from the image model", () => {
  const photo = btoa("\xff\xd8\xff\xe0 a made-up picture");
  const order = (extra: object = {}) => say("Built.", ["paint_wallpaper", { name: "Bay", prompt: "A bay at dusk", picture: { media_type: "image/jpeg", data: photo }, ...extra }]);
  it("after a whole theme Claude sees the painting with its parts on it, and moves them; the painting stays", async () => {
    vi.spyOn(usePictures.getState(), "add").mockResolvedValue({ lines: ["full"], added: [], already: [] });
    const shown = vi.spyOn(kit, "shown").mockResolvedValue("aGk="), note = (x: number) => ["set_widgets", { widgets: [{ kind: "note", look: "small", x, y: 50, text: "Hi", background: "#222222", text_colour: "#ffffff" }] }] as [string, object];
    const paint: [string, object] = ["paint_wallpaper", { name: "Bay", prompt: "A bay at dusk", picture: { media_type: "image/jpeg", data: photo } }];
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(say("Built.", paint, note(80))).mockResolvedValueOnce(say("A calm bay.", note(15), ["draw_wallpaper", { name: "No", svg: svg("<rect/>") }], ["use_picture_as_wallpaper", { picture: 1 }]));
    expect((await (await think("a bay theme", [], () => true, true))()).say).toMatch(/^A calm bay\.(?!.*picture as wallpaper)/);
    expect(ask).toHaveBeenCalledTimes(2);
    const look = ask.mock.calls[1][0];
    expect(look.text).toMatch(/^<look>The finished picture, made by an image model/); expect(look.text).not.toContain(photo); expect(look.picture).toEqual({ media_type: "image/jpeg", data: "aGk=" });
    expect(shown.mock.calls.some(([, parts]) => parts?.some((p) => p.name.startsWith("note")))).toBe(true);
    const notes = useDraft.getState().draft.components.filter((c) => c.type === "widget"); expect(notes).toHaveLength(1); expect(notes[0].frame.anchor + JSON.stringify(notes[0].frame)).not.toMatch(/right/);
    expect(wall()).not.toContain("<rect/>");
    expect(ask.mock.calls[1][0].history).toEqual([]);
    ask.mockResolvedValueOnce(say("Built.", paint, note(80))).mockResolvedValueOnce("No answer.");
    expect((await (await think("a bay theme again", [], () => true, true))()).say).toMatch(/^Built\./); // the build stands when the look doesn't come
  });
  it("joins your pictures, becomes the wallpaper in one message, and can be changed later", async () => {
    vi.spyOn(usePictures.getState(), "add").mockImplementation(async ([f]) => {
      expect(f).toMatchObject({ type: "image/jpeg", name: "Bay.jpeg" });
      usePictures.setState({ items: [{ sha256: "a".repeat(64), file: "pic-aaaaaaaaaaaa.jpg", name: "Bay", bytes: f.size, type: f.type, width: 1920, height: 1088, addedAt: 1 }] });
      return { lines: [], added: ["a".repeat(64)], already: [] };
    });
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(order());
    expect(await (await think("a bay", [], () => true, true))()).toMatchObject({ say: "Built.", changed: true });
    expect(ask).toHaveBeenCalledTimes(1); // no second message to look at it
    expect(wallOf(useDraft.getState().draft).sha256).toBe("a".repeat(64));
    vi.spyOn(kit, "paintedNow").mockResolvedValue("aGk=");
    ask.mockResolvedValueOnce(say("Ok."));
    await (await think("make it night", [], () => true, true))();
    expect(ask.mock.calls[1][0]).toMatchObject({ painted: "aGk=" }); expect(ask.mock.calls[1][0].text).toContain("<painted>A bay at dusk</painted>");
  });
  it("says so when there is no picture in the order, and the rest still lands", async () => {
    for (const picture of [undefined, "x", { media_type: "image/svg+xml", data: "aGk=" }, { media_type: "image/png", data: "<svg>" }]) {
      vi.spyOn(server, "askQloudy").mockResolvedValueOnce(order({ picture }));
      expect((await (await think("a bay", [], () => true, true))()).say).toContain("I couldn't do this part: wallpaper.");
    }
  });
});

it("a whole new theme leaves no colours of the last one behind, and keeps the ones it asks for", () => {
  const dock = () => dockOf(useDraft.getState().draft).style;
  useDraft.getState().edit((d) => { Object.assign(dockOf(d).style, { background: "#3a1633", accent: "#ff4d8d" }); });
  const colours = { name: "set_colours", input: { background: "#0a0a0b", surface: "#161617", text: "#e6dcc8" } }, run = (...calls: { name: string; input: Record<string, unknown> }[]) => runCalls(calls, [], (c) => kit.build(c, new Map(), ""));
  run(colours); expect(dock().background).toBe("#3a1633"); // a small change leaves the rest alone
  run(colours, { name: "design", input: { whole_theme: false } }); expect(dock().background).toBe("#3a1633"); // nor does a new wallpaper
  run(colours, { name: "design", input: { whole_theme: true } }); expect(dock()).toMatchObject({ background: "{color.surface}", accent: "{color.accent}" });
  run({ name: "design", input: { whole_theme: true } }, { name: "style_dock", input: { background: "#112233" } }, colours); expect(dock().background).toBe("#112233");
  expect(checkTheme(useDraft.getState().draft).ok).toBe(true);
});
it("widgets asked for in a tight column stay a column, whatever order they come in", () => {
  const w = (kind: string, y: number) => ({ kind, look: "small", size: 80, x: 11, y, text: "Hi", label: "Day", date: "2027-01-01" });
  runCalls([{ name: "set_widgets", input: { widgets: [w("note", 36), w("calendar", 73), w("countdown", 55)] } }], [], (c) => kit.build(c, new Map(), ""));
  const frames = useDraft.getState().draft.components.flatMap((c) => (c.type === "widget" && c.props.kind !== "picture" ? [c.frame] : []));
  expect(frames).toHaveLength(3); expect(new Set(frames.map((f) => f.x)).size).toBe(1);
});
it("a clock put at the top sits below a top taskbar", () => {
  const run = (...calls: { name: string; input: Record<string, unknown> }[]) => runCalls(calls, [], (c) => kit.build(c, new Map(), ""));
  run({ name: "set_taskbar", input: { show: true, position: "top", height: 40 } }, { name: "place_clock", input: { where: "top-left" } });
  expect(clockOf(useDraft.getState().draft)!.frame.y).toBe(56);
  useDraft.getState().pick("cumulus");
  const rest = () => JSON.stringify(useDraft.getState().draft.components.filter((c) => c.type !== "clock")), was = rest();
  run({ name: "place_clock", input: { where: "bottom-right" } }); expect(rest()).toBe(was); // Start stays where it was
});
