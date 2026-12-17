import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
import { runCalls } from "./agent";
import * as kit from "./agent-build";
import { drawingOf } from "./drawings";
import { fxOf, fxScene, fxWords, liveOf } from "./live-fx";
import { sceneOf, sceneWords } from "./live-wall";
import { usePictures } from "./pictures";
import { wallsIn } from "../supabase/functions/_shared/library.ts";
import { wallOf } from "./preview";
import { templateById, useDraft } from "./theme-state";
import { MemoryRouter } from "react-router";
import * as bundle from "./bundle";
import { acrossFor, findWalls, groupsOf, saveWall, shapeIn, takeWall, useWalls } from "./wall-library";
import { WallLibrary } from "./wall-library-ui";

/** The start of a lossy WebP of 1920 x 1080, told apart by its last bytes. */
const webp = (end: string) => new TextEncoder().encode(`RIFF\x00\x00\x00\x00WEBPVP8 \x00\x00\x00\x00\x00\x00\x00*${end}`).map((b, i) => [...Array(26), 0x80, 0x07, 0x38, 0x04][i] ?? ([23, 24, 25].includes(i) ? [0x9d, 0x01, 0x2a][i - 23] : b));
const files: Record<string, Uint8Array> = { train: webp("-----------train"), desk: webp("-----------desk") };
const hash = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as BufferSource))].map((x) => x.toString(16).padStart(2, "0")).join("");
const wall = async (id: string, words: string) => ({ id, name: `The ${id}`, words, about: `A ${id} at dusk`, colours: ["#102030"], sha256: await hash(files[id]), group: id === "train" ? "Anime" : "Cozy", live: id === "train" ? "stars:.4 water:.6" : "", wide: 1920, focus: id === "train" ? .75 : .5 });
const list = [await wall("train", "anime sky"), await wall("desk", "anime cozy")];
it("the pretend pictures differ", () => expect(list[0].sha256).not.toBe(list[1].sha256));
let down = false, fetched: string[] = [];

beforeEach(() => {
  localStorage.clear(); down = false; fetched = [];
  useWalls.setState({ walls: null, failed: false });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    fetched.push(url);
    if (down) throw new Error("offline");
    const id = /\/(\w+)\.webp$/.exec(url)?.[1];
    return id ? new Response(files[id] as BodyInit) : Response.json(list);
  }));
});
afterEach(async () => { cleanup(); vi.unstubAllGlobals(); for (const p of usePictures.getState().items) await usePictures.getState().remove(p.sha256); });
const now = () => wallOf(useDraft.getState().draft).sha256;

describe("the free wallpaper library", () => {
  it("puts a picture on the theme with one click, keeps it, and doesn't fetch it twice", async () => {
    render(<WallLibrary />);
    fireEvent.click(await screen.findByRole("button", { name: /^The train/ }));
    await screen.findByText(/The train is your wallpaper now/);
    expect(now()).toBe(list[0].sha256); expect(usePictures.getState().items.map((p) => p.name)).toEqual(["The train"]);
    expect(screen.getByRole("button", { name: /^The train/ }).getAttribute("aria-pressed")).toBe("true");
    const n = fetched.length; await takeWall(list[0]); expect(fetched).toHaveLength(n);
    useDraft.getState().back(); expect(now()).not.toBe(list[0].sha256);
  });
  it("searches, filters, and says when nothing matches", async () => {
    render(<WallLibrary />);
    const box = await screen.findByRole("searchbox");
    fireEvent.change(box, { target: { value: "cozy desk" } });
    expect(screen.queryByRole("button", { name: /^The train/ })).toBeNull(); expect(screen.getByRole("button", { name: /^The desk/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^The desk/ })); await screen.findByText(/is your wallpaper now/);
    fireEvent.change(box, { target: { value: "spaceship" } }); expect(screen.getByRole("status").textContent).toContain("Nothing matches");
    expect(groupsOf(list)).toEqual(["Anime", "Cozy"]); expect(findWalls(list, "")).toHaveLength(2);
  });
  it("images and GIFs are their own sections, and each kind its own shelf inside one", async () => {
    render(<WallLibrary />);
    expect((await screen.findAllByRole("heading", { level: 3 })).map((h) => h.textContent)).toEqual(["Images 1", "GIFs 1"]);
    fireEvent.click(screen.getByRole("radio", { name: "GIFs 1" }));
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Anime: GIFs 1"]); expect(screen.queryByRole("button", { name: /^The desk/ })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "All 2" })); fireEvent.click(screen.getByRole("button", { name: /^Anime \d/ }));
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Anime: GIFs 1"]);
    expect(screen.queryByRole("button", { name: /^The desk/ })).toBeNull();
  });
  it("a search for a kind finds only that kind, whole words first", () => {
    const w = (name: string, group: string, words: string, live = "") => ({ ...list[0], id: name, name, group, words, live });
    const all = [w("Fox", "Anime", "fox girl", "snow"), w("Shrine", "Anime", "pink"), w("Cafe", "Cozy", "anime rain", "rain"), w("Sleeper", "Animals", "cat sun"), w("Nave", "Dark", "cathedral stone"), w("Coupe", "Cars", "city night"), w("Pane", "City", "window rain")];
    const names = (q: string) => findWalls(all, q).map((x) => x.name);
    expect(names("anime")).toEqual(["Fox", "Shrine"]); expect(names("Anime wallpapers for Mac")).toEqual(["Fox", "Shrine"]);
    expect(names("live anime")).toEqual(["Fox"]); expect(names("normal anime wallpaper")).toEqual(["Shrine"]); expect(names("anime fox")).toEqual(["Fox"]);
    expect(names("cat")).toEqual(["Sleeper"]); expect(names("cats")).toEqual(["Sleeper"]); expect(names("cathed")).toEqual(["Nave"]);
    expect(names("cars")).toEqual(["Coupe"]); expect(findWalls([w("Coupe in the dark", "Cars", "black")], "coupe in the dark")).toHaveLength(1); expect(findWalls([w("Ship", "Sci-fi", "steel")], "sci fi")).toHaveLength(1); expect(names("city")).toEqual(["Pane"]); expect(names("window")).toEqual(["Pane"]); expect(names("flowers")).toEqual([]);
    expect(names("anime gifs for my phone")).toEqual(["Fox"]); expect(names("profile picture anime")).toEqual(["Fox", "Shrine"]);
    expect([shapeIn("mac anime"), shapeIn("windows"), shapeIn("window"), shapeIn("iphone fox"), shapeIn("anime pfp")]).toEqual(["mac", "windows", null, "phone", "profile"]);
  });
  it("the Marketplace has a side for each shape, and every picture names its creator", async () => {
    render(<MemoryRouter><WallLibrary market="" /></MemoryRouter>);
    await screen.findByRole("button", { name: /^The train/ });
    expect(screen.getAllByRole("link", { name: "QloudUI" }).every((a) => a.getAttribute("href")!.startsWith("/profile?id="))).toBe(true);
    cleanup(); render(<MemoryRouter><WallLibrary market="anime for mac" /></MemoryRouter>); await screen.findByRole("button", { name: /^The train/ });
    expect((screen.getByRole("radio", { name: "Mac" }) as HTMLInputElement).checked).toBe(true); fireEvent.click(screen.getByRole("radio", { name: "Windows" })); expect((screen.getByRole("radio", { name: "Windows" }) as HTMLInputElement).checked).toBe(true);
    expect(screen.getAllByRole("radio", { name: /^(Windows|Mac|Phone|Profile)$/ })).toHaveLength(4);
  });
  it("every wallpaper has Use now and Download, and a download is the shape you chose", async () => {
    const saved: [string, string][] = [], cut: number[][] = []; vi.spyOn(bundle, "download").mockImplementation((b, n) => { saved.push([n, b.type]); });
    vi.stubGlobal("createImageBitmap", async () => ({ width: 3840, height: 2160, close() {} }));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) { return { drawImage: (_: unknown, x: number) => { cut.push([this.width, this.height, x]); } } as never; });
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((ok, type) => ok(new Blob(["x"], { type })));
    render(<MemoryRouter><WallLibrary market="" /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: "Download: The desk" })); await waitFor(() => expect(saved).toEqual([["desk.jpg", "image/jpeg"]])); expect(cut[cut.length - 1]).toEqual([3840, 2160, -0]);
    fireEvent.click(screen.getByRole("radio", { name: "Phone" })); fireEvent.click(screen.getByRole("button", { name: "Download: The desk" }));
    await waitFor(() => expect(saved[saved.length - 1]).toEqual(["desk-phone.jpg", "image/jpeg"])); expect(cut[cut.length - 1]).toEqual([997, 2160, -1422]);
    await saveWall(list[0], "profile", 1, true); expect(saved[saved.length - 1]).toEqual(["train-profile.jpg", "image/jpeg"]); expect(cut[cut.length - 1]).toEqual([2160, 2160, -1680]); // a GIF's still picture, moved to the right edge
    down = true; expect(await saveWall(list[1], "windows")).toContain("comes from QloudUI's server"); down = false;
    fireEvent.click(screen.getByRole("button", { name: "Use now: The desk" })); await waitFor(() => expect(now()).toBe(list[1].sha256)); expect(screen.getByRole("button", { name: "In use: The desk" })).toBeTruthy();
    vi.restoreAllMocks();
  });
  it("a narrow crop keeps the subject in the middle, as far as the edges allow", () => {
    const at = (focus: number) => acrossFor({ ...list[0], focus }, "phone"); // the middle of the crop, in parts of the picture
    const part = (9 / 19.5) / (16 / 9), middle = (focus: number) => at(focus) * (1 - part) + part / 2;
    expect(middle(.75)).toBeCloseTo(.75); expect(at(.02)).toBe(0); expect(at(.99)).toBe(1); expect(acrossFor(list[0], "windows")).toBe(.5);
  });
  it("a live picture moves once it's your wallpaper, also after a restart; a still one stays still", async () => {
    render(<WallLibrary />);
    fireEvent.click(await screen.findByRole("button", { name: /^The train/ })); await screen.findByText(/The train is your wallpaper now/);
    expect(sceneOf(useDraft.getState().draft)).toBe("fx:stars:.4 water:.6"); expect(sceneWords(sceneOf(useDraft.getState().draft)!)).toBe("Stars twinkle and the water ripples.");
    fireEvent.click(screen.getByRole("button", { name: /^The desk/ })); await screen.findByText(/The desk is your wallpaper now/); expect(sceneOf(useDraft.getState().draft)).toBeNull();
  });
  it("in the Marketplace a picture opens large first, and Use puts it on", async () => {
    render(<MemoryRouter><WallLibrary market="" /></MemoryRouter>); const was = now();
    fireEvent.click(await screen.findByRole("button", { name: /^The train/ })); expect(now()).toBe(was);
    expect(await screen.findByRole("heading", { name: "The train", hidden: true })).toBeTruthy(); expect(screen.getByText("Anime. Stars twinkle and the water ripples.")).toBeTruthy(); expect(screen.getByText("The GIF is 1280 × 720 pixels and loops.")).toBeTruthy();
    const large = within(screen.getByRole("dialog", { hidden: true })); fireEvent.click(large.getByRole("button", { name: "Use now: The train", hidden: true })); await waitFor(() => expect(now()).toBe(list[0].sha256)); expect(large.getByRole("button", { name: "In use: The train", hidden: true })).toBeTruthy();
  });
  it("only words it knows become a scene", () => {
    for (const bad of ["", " rain", "rain ", "rain  snow", "lava", "rain;", "rain:2", "rain:.5:.5:.5", "rain snow mist stars dust", "rain }void main(){", undefined]) expect(fxOf(bad)).toBeNull();
    expect(wallsIn([{ ...list[0], live: "x", group: 3, wide: "big", focus: 7 }])).toMatchObject([{ live: "", group: "More", wide: 1920, focus: .5 }]);
    const { frag } = fxScene(fxOf("rain mist water:.6")!); expect(frag.indexOf("rain(2.6)") > frag.indexOf("texture2D(I,uv+vec2((r-.5)")).toBe(true); // ripples never cover the rain
    localStorage.setItem("qloudui.live-pictures", "[oops"); expect(liveOf(list[0].sha256)).toBeNull();
    for (const x of ["rain", "snow", "petals", "fireflies", "embers", "dust", "stars", "mist", "aurora", "water", "spin", "flow", "glow"]) expect(fxWords(fxOf(x)!)).toMatch(/^[A-Z].+\.$/);
  });
  it("a picture that arrives late never replaces a later choice", async () => {
    render(<WallLibrary />);
    const train = await screen.findByRole("button", { name: /^The train/ }), desk = screen.getByRole("button", { name: /^The desk/ });
    fireEvent.click(train); await screen.findByText(/The train is your wallpaper now/);
    fireEvent.click(desk); fireEvent.click(train); await new Promise((r) => setTimeout(r, 100)); expect(now()).toBe(list[0].sha256);
    fireEvent.click(screen.getByRole("button", { name: /^The desk/ })); act(() => useDraft.getState().pick("arena")); act(() => useDraft.getState().back()); const then = now(); await new Promise((r) => setTimeout(r, 100)); expect(now()).toBe(then); // also after Undo
    useDraft.getState().pick("arena"); const was = now();
    fireEvent.click(screen.getByRole("button", { name: /^The desk/ })); useDraft.getState().pick("study-os"); await new Promise((r) => setTimeout(r, 100));
    expect(now()).not.toBe(was); expect(now()).not.toBe(list[1].sha256);
  });
  it("says what to do when your pictures are full, and keeps a picture's words for later changes", async () => {
    const a = await takeWall(list[0]); expect(typeof a).toBe("object"); expect(drawingOf(list[0].sha256)).toBe("ordered: A train at dusk");
    const items = usePictures.getState().items.filter((p) => p.sha256 === list[0].sha256); // a late one from the test before may be here too
    usePictures.setState({ items: Array(100).fill(items[0]) }); const full = await takeWall(list[1]); expect(full).toContain("Remove some under Your pictures"); usePictures.setState({ items });
  });
  it("offline: says so, and Try again brings it", async () => {
    down = true; render(<WallLibrary />);
    const again = await screen.findByRole("button", { name: "Try again" }); down = false; fireEvent.click(again);
    down = false; fireEvent.click(await screen.findByRole("button", { name: /^The desk/ })); await screen.findByText(/The desk is your wallpaper now/);
  });
  it("turns away a file that isn't the one in the list, and shows nothing while the library is empty", async () => {
    expect(await takeWall({ ...list[0], sha256: "b".repeat(64) })).toContain("comes from QloudUI's server"); expect(usePictures.getState().items).toHaveLength(0);
    useWalls.setState({ walls: [] }); expect(render(<WallLibrary />).container.textContent).toBe("");
  });
});

describe("Qloudy and the library", () => {
  const run = async (name: string, input: object) => {
    const calls = [{ name, input: input as Record<string, unknown> }], ready = await kit.prepare(calls, () => true);
    return runCalls(calls, [], (c) => kit.build(c, ready, ""));
  };
  it("uses the picture Claude picked, and keeps its words so it can be changed later", async () => {
    await run("use_library_picture", { id: "train" });
    expect(now()).toBe(list[0].sha256); expect(drawingOf(now())).toBe("ordered: A train at dusk");
  });
  it("uses the nearest one when nothing could be painted, and says so", async () => {
    expect((await run("paint_wallpaper", { name: "Bay", prompt: "A bay", instead: "desk" })).said).toContain("the wallpaper is The desk from our library"); expect(now()).toBe(list[1].sha256);
  });
  it("finds a picture that joined the library after the app opened", async () => {
    useWalls.setState({ walls: [list[0]] }); await run("use_library_picture", { id: "desk" }); expect(now()).toBe(list[1].sha256);
  });
  it("never swaps the picture someone asked to change, and an unknown id changes nothing", async () => {
    const was = now();
    expect((await run("paint_wallpaper", { name: "Night", prompt: "Make it night", change_current: true, instead: "desk" })).said).toContain("No new picture could be painted");
    expect((await run("use_library_picture", { id: "../x" })).said).toContain("couldn't be found"); expect(now()).toBe(was);
  });
});
