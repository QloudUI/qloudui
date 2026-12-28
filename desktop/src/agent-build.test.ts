import { beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
import { runCalls, themeNow, useAgent } from "./agent";
import { build, prepare, watchMade, type Call } from "./agent-build";
import { cleanSvg } from "./drawn-svg";
import { describe as describeChange } from "./change-words";
import { takeBack, snapNow } from "./chat-parts";
import { clockOf, dockOf, wallOf } from "./preview";
import { partOf } from "./shell-draw";
import { keep, pluginsOn, useCatalogue } from "./catalogue-store";
import { fetchItem, fixtureSource } from "./catalogue";
import { setRasterizer } from "./wallpapers";
import { usePictures } from "./pictures";
import { useFiles } from "./files";
import { oneStep, templateById, useDraft } from "./theme-state";
import { checkTheme, LAYOUT_IDS, TaskbarItem, TrayToggle, UiFont } from "./schema/theme";
import { Entry } from "./schema/catalogue";
import { SYSTEM, TOOLS } from "../supabase/functions/_shared/qloudy-prompt";

const draft = () => useDraft.getState().draft;
/** A small real PNG header of this size, different for each drawing, so the same checks as a picture of yours pass. */
const png = (svg: string, w: number, h: number) => {
  const b = new Uint8Array(33 + svg.length);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, w >> 8, w & 255, 0, 0, h >> 8, h & 255]);
  b.set(new TextEncoder().encode(svg).slice(0, svg.length), 33);
  return new Blob([b], { type: "image/png" });
};
const run = async (calls: Call[], q = "") => { const ready = await prepare(calls, () => true), fold = oneStep(), made = watchMade(), r = runCalls(calls, [], (c) => build(c, ready, q)), also = made(); fold(also); return { ...r, changed: r.changed || !!also }; }; // as the chats do
const one = (name: string, input: Record<string, unknown>, q = "") => run([{ name, input }], q);

beforeEach(() => {
  localStorage.clear();
  useCatalogue.setState({ items: {}, on: {} }, true);
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
  setRasterizer(async (svg, w = 1, h = 1) => png(svg, w, h));
});

const ECLIPSE = `<svg viewBox="0 0 1920 1080"><defs><radialGradient id="r"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#b3001b"/></radialGradient></defs><rect width="1920" height="1080" fill="#050307"/><circle cx="960" cy="440" r="260" fill="url(#r)"/></svg>`;

describe("a whole theme from one message", () => {
  it("builds every part for real, in a theme that passes the file check", async () => {
    const r = await run([
      { name: "set_accent", input: { color: "#d4142a" } },
      { name: "set_colours", input: { background: "#050307", surface: "#0d090c", text: "#f3e9ea" } },
      { name: "set_style", input: { font: "condensed", corners: 4, name: "Crimson Eclipse", description: "A black sun over a dark red sky." } },
      { name: "draw_wallpaper", input: { name: "Crimson eclipse", svg: ECLIPSE, lock_screen: true } },
      { name: "style_dock", input: { magnify: 140 } }, { name: "style_clock", input: { face: "stacked", colour: "accent" } },
      { name: "set_taskbar", input: { position: "top", height: 40, look: "pills", items: ["start", "apps", "tray", "clock"], accent: "accent" } },
      { name: "set_launcher", input: { width: 700, results: 6 } }, { name: "set_start", input: { columns: 5 } }, { name: "set_quick_settings", input: { buttons: ["wifi", "volume", "power"] } },
      { name: "set_notifications", input: { show_calendar: true } }, { name: "set_island", input: { shows: ["media"] } }, { name: "set_edge_shell", input: { frame: 6, side: "left", dashboard_from: "right" } },
      { name: "set_motion", input: { panels: "glide", speed: "calm" } },
      { name: "set_widgets", input: { widgets: [{ kind: "weather", look: "small", at: "top-right" }, { kind: "countdown", look: "bold", at: "top-right", label: "Exam", date: "2027-06-30" }, { kind: "note", look: "detailed", at: "bottom-left", text: "Breathe" }] } },
      { name: "set_desktop_icons", input: { size: 56, tint: "accent", tint_strength: 20 } }, { name: "set_window_layout", input: { layout: "three", gap: 16 } }, { name: "set_windows_look", input: { mode: "dark", accent: "accent" } },
      { name: "say", input: { message: "Your eclipse desktop is ready." } },
    ]);
    const t = draft();
    expect(r).toMatchObject({ said: "Your eclipse desktop is ready.", changed: true });
    expect(checkTheme(t)).toMatchObject({ ok: true });
    expect(t.metadata.name).toBe("Crimson Eclipse");
    expect(t.designTokens).toMatchObject({ color: { accent: "#d4142a", surface: "#0d090c" }, typography: { ui: "condensed" }, radius: { md: 4 } });
    expect(usePictures.getState().items[0]).toMatchObject({ sha256: wallOf(t).sha256, name: "Crimson eclipse", width: 1920, height: 1080 });
    expect(t.system).toMatchObject({ lockScreen: t.displays[0].wallpaper.asset, appearance: { windows: "dark" }, accent: "{color.accent}" });
    expect(dockOf(t).props.magnify).toBe(140);
    expect(clockOf(t)).toMatchObject({ props: { face: "stacked" }, style: { color: "{color.accent}" } });
    expect(partOf(t, "taskbar")).toMatchObject({ frame: { anchor: "top-center", height: 40 }, props: { position: "top", look: "pills", items: ["start", "apps", "tray", "clock"] } });
    expect(partOf(t, "start")!.frame.anchor).toBe("top-center"); // it follows the taskbar
    expect([partOf(t, "launcher")!.props.width, partOf(t, "start")!.props.columns, partOf(t, "dashboard")!.frame.anchor]).toEqual([700, 5, "center-right"]);
    expect(t).toMatchObject({ motion: { panels: "glide", speed: "calm" }, layout: { id: "three", gap: 16 }, edge: { thickness: 6 }, desktop: { iconSize: 56, tintStrength: 20 } });
    const [a, b] = t.components.filter((c) => c.type === "widget");
    const [fa, fb] = [a.frame, b.frame] as { x: number; y: number; width: number; height: number }[]; // stacked or side by side, never on top of each other
    expect(Math.abs(fb.y) >= Math.abs(fa.y) + fa.height || Math.abs(fb.x) >= Math.abs(fa.x) + fa.width).toBe(true);
    expect(JSON.stringify(themeNow())).toContain("Crimson Eclipse");
  });

  it("changes only what was asked", async () => {
    const was = draft();
    await one("set_taskbar", { show: true }); await one("set_taskbar", { show: false });
    expect(draft()).toEqual(was);
    await one("style_dock", { corners: 20 });
    expect(draft().components.filter((c) => c.type !== "dock")).toEqual(was.components.filter((c) => c.type !== "dock"));
  });

  it("runs a template first, so it can't wipe what was built on top of it", async () => {
    await run([{ name: "set_colours", input: { surface: "#112233" } }, { name: "apply_template", input: { template: "arena" } }]);
    expect(useDraft.getState().baseId).toBe("arena");
    expect(draft().designTokens.color.surface).toBe("#112233");
  });

  it("puts shortcuts in a corner of their own, whatever order the calls come in, and names the whole reply once", async () => {
    const before = draft();
    await run([{ name: "add_shortcuts", input: { shortcuts: [{ label: "Themes", page: "themes" }] } }, { name: "set_widgets", input: { widgets: [{ kind: "note", look: "small", at: "bottom-left", text: "Hi" }] } }, { name: "place_clock", input: { where: "top-left" } }, { name: "set_style", input: { name: "Red" } }]);
    expect(draft().desktop!.corner).toBe("bottom-right");
    expect(describeChange(before, draft())).toBe("Built Red");
    await one("set_desktop_icons", { size: 64 });
    expect(draft().desktop!.corner).toBe("bottom-right"); // not moved again by another change
  });

  it("keeps words readable on the surface", async () => {
    await one("set_colours", { surface: "#101010", text: "#202020" });
    expect(draft().designTokens.color.text).toBe("#ffffff");
  });

  it("changes one widget and keeps the rest of it", async () => {
    await one("set_widgets", { widgets: [{ kind: "note", look: "small", at: "bottom-right", text: "Hi", accent: "#ff0000" }] });
    const was = draft().components.find((c) => c.type === "widget")!;
    await one("set_widgets", { widgets: [{ kind: "note", look: "small", text: "Bye" }] });
    expect(draft().components.find((c) => c.type === "widget")).toEqual({ ...was, props: { ...was.props, text: "Bye" } });
    await one("set_widgets", { widgets: [] });
    expect(draft().components.some((c) => c.type === "widget")).toBe(false);
  });

  it("places a widget where it is told, at the size, font and face it is told, and keeps it on the screen", async () => {
    await one("set_widgets", { widgets: [{ kind: "calendar", look: "small", x: 50, y: 50, size: 80, font: "pixel", face: "pop" }, { kind: "worldclock", look: "detailed", x: 100, y: 0 }] });
    const [cal, world] = ["calendar", "worldclock"].map((k) => draft().components.filter((c) => c.type === "widget").find((c) => c.props.kind === k)!);
    expect(cal.frame).toEqual({ anchor: "top-left", x: 640 - 68, y: 360 - 68, width: 136, height: 136 }); // 170 at 80 percent, its centre in the middle of the 1280 by 720 desktop
    expect(cal.style).toMatchObject({ font: "pixel", face: "pop" });
    expect(world.props.kind).toBe("worldclock");
    expect(world.frame).toMatchObject({ x: 1280 - 364 - 8, y: 136 }); // asked for the far corner, where the clock is: pulled back inside the screen and set just under the clock
    expect(checkTheme(draft())).toMatchObject({ ok: true });
  });

  it("gives a new widget the theme's own colours and font, and moves one asked for on top of another to the nearest free place", async () => {
    await one("set_widgets", { widgets: [{ kind: "note", look: "small", x: 50, y: 40, text: "One" }, { kind: "calendar", look: "small", x: 50, y: 45 }, { kind: "countdown", look: "small", x: 97, y: 3, label: "New Year", date: "2027-01-01" }] });
    const [note, cal, count] = ["note", "calendar", "countdown"].map((k) => draft().components.filter((c) => c.type === "widget").find((c) => c.props.kind === k)!);
    expect(note.style).toMatchObject({ background: "{color.surface}", text: "{color.text}", accent: "{color.accent}", font: "{typography.ui}" }); // not Apple's yellow on a theme of another colour
    const apart = (a: typeof note, b: typeof note) => a.frame.x + Number(a.frame.width) <= b.frame.x || b.frame.x + Number(b.frame.width) <= a.frame.x || a.frame.y + Number(a.frame.height) <= b.frame.y || b.frame.y + Number(b.frame.height) <= a.frame.y;
    expect(note.frame).toMatchObject({ x: 640 - 85, y: 288 - 85 }); // the first one is where it was asked for
    expect(apart(note, cal)).toBe(true); // 36 px lower was asked: it would have covered the note
    expect(Math.hypot(cal.frame.x - note.frame.x, cal.frame.y - note.frame.y)).toBeLessThan(260); // and it stays next to it
    expect(count.frame.x + 170 <= 1008 || count.frame.y >= 128).toBe(true); // asked for the clock's corner (the clock is 240 by 96, 32 in from the top right): it sits beside or under it
    expect(checkTheme(draft())).toMatchObject({ ok: true });
  });

  it("leaves the theme's own pictures alone when it sets the widgets", async () => {
    useDraft.getState().edit((d) => {
      d.assets.push({ id: "art", kind: "image", file: "art.webp", sha256: "a".repeat(64), bytes: 10 });
      d.components.push({ id: "sticker", type: "widget", display: "main", layer: "desktop", frame: { anchor: "top-left", x: 10, y: 10, width: 80, height: 80 }, style: { background: "#000000", text: "#ffffff", accent: "#ffffff", radius: 8, font: "system" }, props: { kind: "picture", look: "small", asset: "art", shape: "sticker" } });
    });
    await one("set_widgets", { widgets: [{ kind: "note", look: "small", text: "Hi" }] });
    await one("set_widgets", { widgets: [] });
    expect(draft().components.filter((c) => c.type === "widget").map((c) => c.id)).toEqual(["sticker"]);
  });
});

describe("what doesn't pass is left out, and said", () => {
  it("drops a broken part and keeps the good ones", async () => {
    const r = await run([{ name: "set_window_layout", input: { layout: "spiral" } }, { name: "draw_wallpaper", input: { name: "x", svg: "<svg><rect" } }, { name: "set_motion", input: { panels: "still" } }, { name: "say", input: { message: "Done." } }]);
    expect(r.said).toBe("Done. I couldn't do this part: window layout, wallpaper.");
    expect(draft().motion?.panels).toBe("still");
  });
  it("takes odd values without breaking the theme", async () => {
    const junk = [null, "x", -5, 1e9, [], {}, [null], "{color.constructor}", "constructor"];
    for (const t of TOOLS) for (const j of junk) {
      const keys = Object.keys(t.input_schema.properties);
      await one(t.name, Object.fromEntries(keys.map((k) => [k, j])));
      expect([t.name, j, checkTheme(draft()).ok]).toEqual([t.name, j, true]);
    }
    expect((await one("constructor", {})).changed).toBe(false);
  });
});

describe("small requests stay small", () => {
  const all = () => draft().components.filter((c) => c.type === "widget");
  it("a bolder widget stays in its corner, and the right one of two notes stays", async () => {
    await one("set_widgets", { widgets: [{ kind: "note", look: "small", at: "top-left", text: "Pink", accent: "#ff5fa2" }, { kind: "note", look: "small", at: "bottom-right", text: "Blue", accent: "#3366ff" }] });
    await one("set_widgets", { widgets: [{ kind: "note", look: "bold", text: "Blue" }] });
    expect(all()).toHaveLength(1);
    expect(all()[0]).toMatchObject({ frame: { anchor: "bottom-right" }, style: { accent: "#3366ff" }, props: { look: "bold" } });
  });
  it("a widget that grows moves off its neighbour, and a new note doesn't take an old one's colours or place", async () => {
    await one("set_widgets", { widgets: [{ kind: "media", look: "small", at: "bottom-right" }, { kind: "battery", look: "small", at: "bottom-right" }] });
    await one("set_widgets", { widgets: [{ kind: "media", look: "detailed" }, { kind: "battery", look: "small" }] });
    const [p, q] = all().map((c) => [Math.abs(c.frame.y), Math.abs(c.frame.y) + (c.frame.height as number)]);
    expect(p[1] <= q[0] || q[1] <= p[0]).toBe(true);
    await one("set_widgets", { widgets: [{ kind: "note", look: "small", at: "top-left", text: "Buy milk", accent: "#ff5fa2" }] });
    const milk = all()[0];
    await one("set_widgets", { widgets: [{ kind: "note", look: "small", at: "top-left", text: "Call mum" }, { kind: "note", look: "small", at: "top-left", text: "Buy milk" }] });
    expect(all().find((c) => (c.props as { text?: string }).text === "Buy milk")).toEqual(milk);
    expect(all().find((c) => (c.props as { text?: string }).text === "Call mum")!.style.accent).not.toBe("#ff5fa2");
  });
  it("reads short colours, and says so when it can't read one", async () => {
    await one("set_colours", { surface: "#fff", text: "#000" });
    expect(draft().designTokens.color.surface).toBe("#ffffff");
    expect((await one("style_dock", { accent: "crimson" })).said).toMatch(/skipped a colour/);
    expect((await one("set_accent", { color: "crimson" })).said).toMatch(/couldn't do this part: accent/);
  });
  it("a new background leaves the text colour alone", async () => {
    useDraft.getState().edit((d) => { d.designTokens.color.surface = "#777777"; d.designTokens.color.text = "#ffffff"; });
    await one("set_colours", { background: "#000000" });
    expect(draft().designTokens.color.text).toBe("#ffffff");
  });
  it("says when the corner asked for is taken", async () => {
    const r = await run([{ name: "place_clock", input: { where: "top-left" } }, { name: "set_desktop_icons", input: { corner: "top-left" } }]);
    expect(r.said).toMatch(/top left corner already holds .* in the bottom left/);
  });
});

describe("drawings", () => {
  it("keeps quoted and spaced links to its own gradients", () => {
    const out = cleanSvg(`<svg viewBox="0 0 9 9"><rect width="9" height="9" fill="url('#sky')"/><path d="M0 0" fill='url( "#b" )'/><path d="M1 1" style="fill:url('#c')"/><path d="M2 2" style="fill:image-set('//x' 1x)"/></svg>`, 9, 9)!;
    expect(out).toContain("#sky"); expect(out).toContain("#b"); expect(out).toContain("#c");
    expect(out).not.toContain("image-set");
  });
  it("keeps shapes and drops anything that could run, load or point outside", () => {
    const out = cleanSvg(`<svg viewBox="0 0 10 10" onload="alert(1)"><script>alert(1)</script><style>@import "https://x"</style><image href="https://x/a.png"/><foreignObject><p>hi</p></foreignObject><use href="#a"/><animate attributeName="x"/>
      <rect id="a" width="5" height="5" fill="url(https://x/#a)" onclick="x()"/><path d="M0 0H5" filter="url(#b)" style="fill:url('//x')"/></svg>`, 1920, 1080)!;
    expect(out).not.toMatch(/script|style|image|foreign|use |animate|on(load|click)|https?:\/\/x|\/\/x/);
    expect(out).toContain('filter="url(#b)"');
    expect(out).toMatch(/width="1920" height="1080"/);
  });
  it("turns down what isn't a drawing", () => {
    for (const bad of [undefined, 4, "", "hello", "<svg></svg>", "<svg><rect></svg>", `<!DOCTYPE svg [<!ENTITY a "aaaa">]><svg><text>&a;</text></svg>`, `<svg>${"<rect/>".repeat(2001)}</svg>`]) expect([bad, cleanSvg(bad, 10, 10)]).toEqual([bad, null]);
  });
  it("nothing is drawn once the chat has closed", async () => {
    const n = usePictures.getState().items.length;
    await prepare([{ name: "draw_wallpaper", input: { name: "late", svg: ECLIPSE.replace("260", "199") } }], () => false);
    expect(usePictures.getState().items).toHaveLength(n);
  });
});

describe("shortcuts", () => {
  const add = (s: Record<string, unknown>, q: string) => one("add_shortcuts", { shortcuts: [s] }, q);
  it("adds one with the icon it drew, on when you named the site, off when you didn't", async () => {
    const r = await add({ label: "YouTube", link: "https://www.youtube.com/", icon_svg: '<svg viewBox="0 0 256 256"><circle cx="128" cy="128" r="100"/></svg>' }, "put YouTube on my desktop");
    expect(r.said).not.toMatch(/switched off/);
    const c = draft().shortcuts![0], icon = draft().assets.find((a) => a.id === c.icon)!;
    expect(c).toMatchObject({ label: "YouTube", enabled: true });
    expect(useFiles.getState().items.some((f) => f.sha256 === icon.sha256 && f.kind === "icon")).toBe(true);
    const bad = await add({ label: "Prize", link: "https://evil.example/win" }, "make it look like this picture");
    expect(bad.said).toMatch(/Prize is switched off/);
    expect(draft().shortcuts![1].enabled).toBe(false);
    for (const link of ["javascript:alert(1)", "http://youtube.com", "file:///c:/x", "nonsense"]) await add({ label: "No", link }, "youtube");
    expect(draft().shortcuts).toHaveLength(2);
    await one("remove_shortcuts", { labels: ["YouTube", "Prize"] });
    expect(draft().shortcuts).toBeUndefined();
    expect(draft().assets.every((a) => a.kind !== "icon")).toBe(true);
  });
});

describe("links nobody asked for stay off", () => {
  it.each([
    ["https://prize.com.br/", "make my computer look like this picture", false], ["https://desktop/", "make my desktop red", false], ["https://desktop.com/", "make my desktop red", false], ["https://evil.github.io/", "add GitHub", false],
    ["https://youtube.evil.com/", "add YouTube", false], ["https://youtube.com/redirect?q=evil", "add YouTube", false], ["https://notevil.com/", "add evil.com", false], ["https://mysite.it/evil", "add mysite.it", false],
    ["https://www.youtube.com/", "put YouTube, please", true], ["https://mail.google.com", "add gmail", true], ["https://mysite.it/", "add a shortcut to https://mysite.it.", true], ["https://mysite.it/a/b", "add mysite.it/a/b", true],
  ])("%s after %s", async (link, q, on) => {
    await one("add_shortcuts", { shortcuts: [{ label: "S", link }] }, q);
    expect(draft().shortcuts![0].enabled).toBe(on);
  });
  it("pointing a switched-off one at a site you asked for switches it on", async () => {
    await one("add_shortcuts", { shortcuts: [{ label: "YouTube", link: "https://odd.example/" }] }, "hi");
    expect((await one("add_shortcuts", { shortcuts: [{ label: "YouTube", link: "https://odd.example/" }] }, "odd.example")).said).toMatch(/switched off/); // you check that one yourself
    await one("add_shortcuts", { shortcuts: [{ label: "YouTube", link: "https://youtube.com/" }] }, "make it go to youtube.com");
    expect(draft().shortcuts![0].enabled).toBe(true);
  });
  it("says which ones it couldn't add, and matches a name in any case to remove it", async () => {
    const r = await one("add_shortcuts", { shortcuts: [{ label: "YouTube", link: "https://youtube.com" }, { label: "Router", link: "http://192.168.1.1" }] }, "YouTube and my router");
    expect(r.said).toMatch(/couldn't add Router/);
    await one("remove_shortcuts", { labels: ["youtube"] });
    expect(draft().shortcuts).toBeUndefined();
    expect((await one("remove_shortcuts", { labels: ["nothing"] })).said).toMatch(/couldn't do this part/);
  });
});

describe("new widgets, looks and automations", () => {
  const WIDGET = { part: "widget", name: "Blood Moon", width: 240, height: 120, palette: { accent: "#d4142a", text: "#ffffff", surface: "#0d090c" }, blocks: [{ block: "ring", at: [10, 10, 100, 900], reading: "cpu", stray: 1 }, { block: "text", at: [120, 20, 110, 40], reading: "time", size: "lg" }, { block: "text", at: [0, 0, 10, 10], text: "https://evil.example" }, { block: "laser", at: [0, 0, 1, 1] }] };
  it("puts a working widget on the desktop, fits it in its box, and Undo takes it away", async () => {
    const before = snapNow(), r = await one("make_look", WIDGET), id = "made-widget-blood-moon", got = useCatalogue.getState();
    expect(got.on.widget).toEqual([id]);
    expect(got.items[id].item).toMatchObject({ kind: "widget", look: { blocks: [{ block: "ring", at: [10, 10, 100, 110], reading: "cpu" }, { block: "text", reading: "time" }] } });
    expect(await fetchItem(fixtureSource, got.items[id].entry)).toMatchObject({ ok: true }); // the Marketplace can show it and take it off
    expect(JSON.parse(localStorage.getItem("qloudui.catalogue")!).items[id]).toBeTruthy(); // still there tomorrow
    expect(JSON.stringify(themeNow())).toContain(id);
    expect(r.changed).toBe(true);
    expect(useDraft.getState().past).toHaveLength(1); // a step of its own, so Ctrl+Z takes it back too
    takeBack(before);
    expect(useDraft.getState().draft).toBe(before.draft);
    expect(useCatalogue.getState().items).toEqual({});
    useDraft.getState().forward();
    expect(useCatalogue.getState().on.widget).toEqual([id]); // and Redo brings it again
  });
  it("remaking one replaces it, and Undo brings the first back", async () => {
    await one("make_look", WIDGET);
    const first = useCatalogue.getState().items, _ = await one("make_look", { ...WIDGET, behaves: "timer", focus_minutes: 50 });
    expect(Object.values(useCatalogue.getState().items)[0].item).toMatchObject({ app: "timer", minutes: [50, 5] });
    expect(_.changed).toBe(true);
    useDraft.getState().back();
    expect(useCatalogue.getState().items).toEqual(first);
  });
  it("builds an automation that is on, turns down one that can't work, and removes it", async () => {
    const made = await one("make_automation", { name: "Dark after eight", when: { type: "time", from: "20:00", to: "07:00", below: 5 }, actions: [{ do: "scheme", then: "dark", otherwise: "light" }] });
    expect(made.said).toMatch(/"Dark after eight" is on: .*QloudUI is dark/); // the app says it, even when Claude doesn't
    expect(pluginsOn(useCatalogue.getState())).toEqual([{ format: 1, kind: "plugin", name: "Dark after eight", when: { type: "time", from: "20:00", to: "07:00" }, do: [{ do: "scheme", then: "dark", otherwise: "light" }] }]);
    expect((await one("make_automation", { name: "Run", when: { type: "time", from: "20:00", to: "07:00" }, actions: [{ do: "run-program", then: "cmd.exe" }] })).said).toMatch(/couldn't do this part: automation/);
    expect((await one("remove_added", { ids: ["made-plugin-dark-after-eight", "nope"] })).said).toMatch(/Removed: Dark after eight\./);
    expect(pluginsOn(useCatalogue.getState())).toEqual([]);
  });
  it("gives names in other alphabets, and long ones, ids of their own", async () => {
    for (const name of ["ঘড়ি ১", "ঘড়ি 1", "আবহাওয়া 1", "The quiet morning clock for work", "The quiet morning clock for home"]) await one("make_look", { ...WIDGET, name });
    const { on, items } = useCatalogue.getState();
    expect(on.widget).toHaveLength(5);
    for (const x of Object.values(items)) expect(Entry.safeParse(x.entry).success).toBe(true); // or it would be gone at the next start
  });
  it("Undo puts a removed look back in its place, and leaves alone what you installed since", async () => {
    const dock = (name: string) => one("make_look", { ...WIDGET, part: "dock", name });
    await dock("First"); await dock("Second");
    await one("remove_added", { ids: ["made-dock-first"] });
    useDraft.getState().back();
    expect(useCatalogue.getState().on.dock).toEqual(["made-dock-first", "made-dock-second"]); // the one on show is still the one on show
    await one("remove_added", { ids: ["made-dock-first"] });
    const entry = useCatalogue.getState().items["made-dock-second"].entry;
    keep({ ...entry, id: "mine", kind: "dock" }, useCatalogue.getState().items["made-dock-second"].item);
    useDraft.getState().back();
    expect(useCatalogue.getState().on.dock).toEqual(["made-dock-first", "made-dock-second", "mine"]);
  });
  it("Undo still finds them after Save, and picking templates by hand never touches them", async () => {
    const moon = () => !!useCatalogue.getState().items["made-widget-blood-moon"], S = useDraft.getState;
    await run([{ name: "apply_template", input: { template: "arena" } }, { name: "make_look", input: WIDGET }]);
    S().pick("midnight-city"); S().pick("arena"); S().pick("midnight-city");
    expect(moon()).toBe(true);
    S().back(); S().back(); S().back();
    expect(moon()).toBe(true);
    S().relabel("arena", "Mine"); // Save renames the theme, which replaces the object
    S().back();
    expect([S().baseId, moon()]).toEqual(["midnight-city", false]);
    S().forward();
    expect([S().baseId, moon()]).toEqual(["arena", true]);
  });
  it("a message that changes nothing keeps every undo step, also on a full history", async () => {
    const S = useDraft.getState;
    S().pick("arena"); for (let n = 1; n < 5; n++) S().edit((d) => { d.metadata.name = `n${n}`; }); S().pick("arena");
    const n = S().past.length;
    await one("say", { message: "Hi" });
    expect(S().past).toHaveLength(n);
    for (let k = 0; k < 120; k++) S().edit((d) => { d.metadata.name = `k${k}`; });
    const was = S().draft;
    await run([{ name: "set_accent", input: { color: "#123" } }, { name: "set_motion", input: { panels: "still" } }, { name: "set_style", input: { corners: 3 } }]);
    expect(S().draft.designTokens.color.accent).toBe("#112233");
    S().back();
    expect(S().draft).toBe(was);
  });
  it("a look for a part that is off switches the part on, and Undo takes back both", async () => {
    for (const part of ["taskbar", "start", "launcher", "island"] as const) {
      useDraft.getState().edit((d) => { d.components = d.components.filter((c) => c.type !== part); });
      const was = draft();
      await one("make_look", { ...WIDGET, part, name: "Ember" });
      expect([part, !!partOf(draft(), part), checkTheme(draft()).ok]).toEqual([part, true, true]);
      useDraft.getState().back();
      expect(draft()).toBe(was);
      expect(useCatalogue.getState().items).toEqual({});
    }
  });
  it("leaves wallpaper packs to the Marketplace, as their pictures can't come back", async () => {
    const entry = { id: "pack", kind: "wallpaper", name: "Dunes" } as never;
    keep(entry, { format: 1, kind: "wallpaper", name: "Dunes", scenes: [] } as never);
    expect((await one("remove_added", { ids: ["pack"] })).said).toMatch(/Dunes can be removed in the Marketplace/);
    expect(useCatalogue.getState().items.pack).toBeTruthy();
  });
  it("a working timer or to-do draws its own words and buttons, so Claude's don't land on top of them", async () => {
    for (const behaves of ["timer", "todo"]) {
      const r = await one("make_look", { ...WIDGET, behaves, blocks: [{ block: "text", at: [0, 0, 100, 20], text: "25:00" }, { block: "button", at: [0, 30, 80, 20], label: "Start" }, { block: "shape", at: [0, 0, 20, 20], shape: "ring" }] });
      expect(r.said).not.toMatch(/left .* out/);
      const kinds = () => (Object.values(useCatalogue.getState().items)[0].item as { look: { blocks: { block: string }[] } }).look.blocks.map((b) => b.block);
      expect(kinds()).toEqual(["shape"]);
      await one("make_look", { ...WIDGET, behaves, blocks: [{ block: "text", at: [0, 0, 100, 20], text: "25:00" }] }); // only words: still a timer
      expect(Object.values(useCatalogue.getState().items)).toHaveLength(1); expect(kinds()).toEqual([]);
    }
  });
  it("says when pieces of a look were left out, and shortens long words instead", async () => {
    const r = await one("make_look", { ...WIDGET, blocks: [{ block: "text", at: [0, 0, 100, 20], text: "A line that is far too long for it" }, { block: "laser", at: [0, 0, 9, 9] }] });
    expect(r.said).toMatch(/left 1 piece out of Blood Moon/);
    expect((Object.values(useCatalogue.getState().items)[0].item as { look: { blocks: unknown[] } }).look.blocks).toHaveLength(1);
  });
});

it("puts a ready-made widget for the top right beside the ones it made, not under them", async () => {
  const made = { name: "make_look", input: { part: "widget", name: "Tachometer", width: 200, height: 200, blocks: [{ block: "ring", at: [18, 18, 164, 164], color: "accent", reading: "cpu" }] } }, media = { name: "set_widgets", input: { widgets: [{ kind: "media", look: "bold", at: "top-right" }] } };
  const x = () => draft().components.find((c) => c.type === "widget")!.frame.x;
  await run([media]); expect(x()).toBe(-32);
  await run([{ name: "set_widgets", input: { widgets: [] } }, made, media]); expect(x()).toBe(-240);
  await run([{ name: "set_widgets", input: { widgets: [] } }]); useCatalogue.setState({ on: {} }); await run([media]); expect(x()).toBe(-32);
  await run([made, media]); expect(x()).toBe(-240); // one that was there already makes room too
});

describe("what Claude is told", () => {
  const props = (name: string) => (TOOLS.find((t) => t.name === name)!.input_schema.properties as Record<string, { enum?: string[]; items?: { enum?: string[] } }>);
  it("offers the app's own choices, and no others", () => {
    expect(props("set_style").font.enum).toEqual(UiFont.options);
    expect(props("set_quick_settings").buttons.items!.enum).toEqual(TrayToggle.options);
    expect(props("set_taskbar").items.items!.enum).toEqual(TaskbarItem.options);
    expect(props("set_window_layout").layout.enum).toEqual([...LAYOUT_IDS]);
  });
  it("has a working hand for every tool", async () => {
    const own = ["design", "apply_template", "move_dock", "set_dock_icons", "set_dock_hiding", "set_clock", "place_clock", "set_clock_hours", "set_accent", "use_picture_as_wallpaper", "say"];
    for (const t of TOOLS) if (!own.includes(t.name)) expect([t.name, build({ name: t.name, input: {} }, new Map(), "")]).not.toEqual([t.name, null]);
  });
  it("builds from any brief, stays on the platform and carries the community rules", () => {
    expect(SYSTEM).toMatch(/Whatever they bring, build the desktop version of it/);
    expect(SYSTEM).not.toMatch(/you only build desktops|suggest something you could build/); // a website brief was turned away with this
    expect(SYSTEM).toMatch(/Everything you build lives in QloudUI/); expect(SYSTEM).toMatch(/Community rules/);
    expect(useAgent.getState().key).toBeNull();
  });
});
