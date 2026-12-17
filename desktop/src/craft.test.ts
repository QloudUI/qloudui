import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
import { runCalls, think, useAgent } from "./agent";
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
import { templateById, useDraft } from "./theme-state";
import { setRasterizer } from "./wallpapers";
import { OLD_TOOLS, SYSTEM } from "../supabase/functions/_shared/qloudy-prompt";

const svg = (inside: string) => `<svg viewBox="0 0 1920 1080">${inside}</svg>`;
const png = (text: string, w: number, h: number) => { const b = new Uint8Array(33 + text.length); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, w >> 8, w & 255, 0, 0, h >> 8, h & 255]); b.set(new TextEncoder().encode(text).slice(0, text.length), 33); return new Blob([b], { type: "image/png" }); };
const say = (message: string, ...calls: [string, object][]) => ({ stop_reason: "tool_use", content: [...calls, ["say", { message }] as const].map(([name, input], i) => ({ type: "tool_use", id: `${i}`, name, input })) }) as never;
const wall = () => drawingOf(wallOf(useDraft.getState().draft)?.sha256);

beforeEach(() => {
  localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true);
  useAgent.setState({ key: null, history: [], by: "", hits: [], doing: null });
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
    vi.spyOn(kit, "sketch").mockResolvedValue("aGk=");
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build).mockResolvedValueOnce(say("A bigger moon now.", ["retouch_wallpaper", { changes: [{ find: `r="40"`, put: `r="160"` }] }], ["set_accent", { color: "#ffcc00" }]));
    const r = await go(); off();
    expect(r).toMatchObject({ say: "A bigger moon now.", changed: true });
    expect(wall()).toContain(`r="160"`);
    expect(dockAt(dockOf(useDraft.getState().draft).frame)).toBe("left");
    const look = ask.mock.calls[1][0];
    expect(look.picture).toEqual({ media_type: "image/jpeg", data: "aGk=" });
    expect(look.text).toMatch(/^<look>/); expect(look.text).toContain(`<drawing>${first}</drawing>`); expect(look.text).not.toContain("xmlns");
    expect(steps).toContain("look");
  });
  it("keeps the first version when looking again goes wrong", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue("aGk=");
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(build).mockResolvedValueOnce("No answer.");
    expect(await go()).toMatchObject({ say: "First.", changed: true });
    expect(wall()).toContain(`r="40"`);
    ask.mockResolvedValueOnce(build).mockRejectedValueOnce(new Error("down"));
    expect(await go("again")).toMatchObject({ say: "First." });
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
it("a clock put at the top sits below a top taskbar", () => {
  const run = (...calls: { name: string; input: Record<string, unknown> }[]) => runCalls(calls, [], (c) => kit.build(c, new Map(), ""));
  run({ name: "set_taskbar", input: { show: true, position: "top", height: 40 } }, { name: "place_clock", input: { where: "top-left" } });
  expect(clockOf(useDraft.getState().draft)!.frame.y).toBe(56);
  useDraft.getState().pick("cumulus");
  const rest = () => JSON.stringify(useDraft.getState().draft.components.filter((c) => c.type !== "clock")), was = rest();
  run({ name: "place_clock", input: { where: "bottom-right" } }); expect(rest()).toBe(was); // Start stays where it was
});
