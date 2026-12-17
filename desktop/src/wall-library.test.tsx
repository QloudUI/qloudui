import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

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
import { findWalls, groupsOf, takeWall, useWalls } from "./wall-library";
import { WallLibrary } from "./wall-library-ui";

/** The start of a lossy WebP of 1920 x 1080, told apart by its last bytes. */
const webp = (end: string) => new TextEncoder().encode(`RIFF\x00\x00\x00\x00WEBPVP8 \x00\x00\x00\x00\x00\x00\x00*${end}`).map((b, i) => [...Array(26), 0x80, 0x07, 0x38, 0x04][i] ?? ([23, 24, 25].includes(i) ? [0x9d, 0x01, 0x2a][i - 23] : b));
const files: Record<string, Uint8Array> = { train: webp("-----------train"), desk: webp("-----------desk") };
const hash = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as BufferSource))].map((x) => x.toString(16).padStart(2, "0")).join("");
const wall = async (id: string, words: string) => ({ id, name: `The ${id}`, words, about: `A ${id} at dusk`, colours: ["#102030"], sha256: await hash(files[id]), group: id === "train" ? "Anime" : "Cozy", live: id === "train" ? "stars:.4 water:.6" : "", wide: 1920 });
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
    fireEvent.click(await screen.findByRole("button", { name: /The train/ }));
    await screen.findByText(/The train is your wallpaper now/);
    expect(now()).toBe(list[0].sha256); expect(usePictures.getState().items.map((p) => p.name)).toEqual(["The train"]);
    expect(screen.getByRole("button", { name: /The train/ }).getAttribute("aria-pressed")).toBe("true");
    const n = fetched.length; await takeWall(list[0]); expect(fetched).toHaveLength(n);
    useDraft.getState().back(); expect(now()).not.toBe(list[0].sha256);
  });
  it("searches, filters, and says when nothing matches", async () => {
    render(<WallLibrary />);
    const box = await screen.findByRole("searchbox");
    fireEvent.change(box, { target: { value: "cozy dusk" } });
    expect(screen.queryByRole("button", { name: /The train/ })).toBeNull(); expect(screen.getByRole("button", { name: /The desk/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /The desk/ })); await screen.findByText(/is your wallpaper now/);
    fireEvent.change(box, { target: { value: "spaceship" } }); expect(screen.getByRole("status").textContent).toContain("Nothing matches");
    expect(groupsOf(list)).toEqual(["All", "Live", "Anime", "Cozy"]); expect(findWalls(list, "")).toHaveLength(2);
  });
  it("has a shelf for each kind, and Live for the ones that move", async () => {
    render(<WallLibrary />);
    fireEvent.click(await screen.findByRole("button", { name: /^Live \d/ }));
    expect(screen.getByRole("button", { name: /The train/ })).toBeTruthy(); expect(screen.queryByRole("button", { name: /The desk/ })).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "desk" } }); expect(screen.getByRole("status").textContent).toContain("No Live wallpaper matches “desk”. All has 1.");
  });
  it("a live picture moves once it's your wallpaper, also after a restart; a still one stays still", async () => {
    render(<WallLibrary />);
    fireEvent.click(await screen.findByRole("button", { name: /The train/ })); await screen.findByText(/The train is your wallpaper now/);
    expect(sceneOf(useDraft.getState().draft)).toBe("fx:stars:.4 water:.6"); expect(sceneWords(sceneOf(useDraft.getState().draft)!)).toBe("Stars twinkle and the water ripples.");
    fireEvent.click(screen.getByRole("button", { name: /The desk/ })); await screen.findByText(/The desk is your wallpaper now/); expect(sceneOf(useDraft.getState().draft)).toBeNull();
  });
  it("in the Marketplace a picture opens large first, and Use puts it on", async () => {
    render(<WallLibrary market="" />); const was = now();
    fireEvent.click(await screen.findByRole("button", { name: /The train/ })); expect(now()).toBe(was);
    expect(screen.getByRole("heading", { name: "The train", hidden: true })).toBeTruthy(); expect(screen.getByText("Anime. Stars twinkle and the water ripples.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Use as wallpaper", hidden: true })); await waitFor(() => expect(now()).toBe(list[0].sha256)); expect(screen.getByRole("button", { name: "In use", hidden: true })).toBeTruthy();
  });
  it("only words it knows become a scene", () => {
    for (const bad of ["", " rain", "rain ", "rain  snow", "lava", "rain;", "rain:2", "rain:.5:.5:.5", "rain snow mist stars dust", "rain }void main(){", undefined]) expect(fxOf(bad)).toBeNull();
    expect(wallsIn([{ ...list[0], live: "x", group: 3, wide: "big" }])).toMatchObject([{ live: "", group: "More", wide: 1920 }]);
    const { frag } = fxScene(fxOf("rain mist water:.6")!); expect(frag.indexOf("rain(2.6)") > frag.indexOf("texture2D(I,uv+vec2((r-.5)")).toBe(true); // ripples never cover the rain
    localStorage.setItem("qloudui.live-pictures", "[oops"); expect(liveOf(list[0].sha256)).toBeNull();
    for (const x of ["rain", "snow", "petals", "fireflies", "embers", "dust", "stars", "mist", "aurora", "water", "spin", "flow", "glow"]) expect(fxWords(fxOf(x)!)).toMatch(/^[A-Z].+\.$/);
  });
  it("a picture that arrives late never replaces a later choice", async () => {
    render(<WallLibrary />);
    const train = await screen.findByRole("button", { name: /The train/ }), desk = screen.getByRole("button", { name: /The desk/ });
    fireEvent.click(train); await screen.findByText(/The train is your wallpaper now/);
    fireEvent.click(desk); fireEvent.click(train); await new Promise((r) => setTimeout(r, 100)); expect(now()).toBe(list[0].sha256);
    fireEvent.click(screen.getByRole("button", { name: /The desk/ })); act(() => useDraft.getState().pick("arena")); act(() => useDraft.getState().back()); const then = now(); await new Promise((r) => setTimeout(r, 100)); expect(now()).toBe(then); // also after Undo
    useDraft.getState().pick("arena"); const was = now();
    fireEvent.click(screen.getByRole("button", { name: /The desk/ })); useDraft.getState().pick("study-os"); await new Promise((r) => setTimeout(r, 100));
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
    down = false; fireEvent.click(await screen.findByRole("button", { name: /The desk/ })); await screen.findByText(/The desk is your wallpaper now/);
  });
  it("turns away a file that isn't the one in the list, and shows nothing while the library is empty", async () => {
    expect(await takeWall({ ...list[0], sha256: "b".repeat(64) })).toContain("couldn't be loaded"); expect(usePictures.getState().items).toHaveLength(0);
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
