import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
import { think, useAgent } from "./agent";
import * as kit from "./agent-build";
import * as server from "./community";
import { usePictures } from "./pictures";
import { wallOf } from "./preview";
import { templateById, useDraft } from "./theme-state";
import { setRasterizer } from "./wallpapers";

const say = (message: string, ...calls: [string, object][]) => ({ stop_reason: "tool_use", content: [...calls, ["say", { message }] as const].map(([name, input], i) => ({ type: "tool_use", id: `${i}`, name, input })) }) as never;
/** A JPEG's start, with its size in the header and something of its own in it. */
const jpeg = (mark: number, w = 2560, h = 1440) => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xc0, 0, 17, 8, h >> 8, h & 255, w >> 8, w & 255, 3, mark])], "Forest (AI).jpg", { type: "image/jpeg" });
const now = () => wallOf(useDraft.getState().draft)?.sha256;
const PROMPT = "A photograph of a misty pine forest at dawn.", made = ["make_picture", { name: "Forest", prompt: PROMPT }] as [string, object];
const go = async (text = "a misty forest", live = () => true) => (await think(text, [], live, true))();

beforeEach(() => {
  setRasterizer(async () => null); localStorage.clear(); useAgent.setState({ key: null, history: [], by: "", hits: [], doing: null });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
});
afterEach(() => vi.restoreAllMocks());

describe("a picture from the image model", () => {
  it("becomes the wallpaper, is kept with the pictures as AI-made, and goes along when it should change", async () => {
    const steps: unknown[] = [], off = useAgent.subscribe((s) => steps.push(s.doing?.step)), was = now();
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(say("A misty forest.", made)), get = vi.spyOn(server, "askPicture").mockResolvedValue({ file: jpeg(1), left: 24, spent: { read: 1, wrote: 2, searches: 0, usd: 0.07 } });
    const r = await go(); off();
    expect(r).toMatchObject({ say: "A misty forest.", changed: true, spent: { usd: 0.07 } });
    expect(now()).not.toBe(was); expect(steps).toContain("picture");
    expect(get.mock.calls[0][0]).toEqual({ prompt: PROMPT, big: false });
    expect(usePictures.getState().items.find((p) => p.sha256 === now())?.name).toBe("Forest (AI)");
    ask.mockResolvedValueOnce(say("Night now."));
    await go("the same forest but with a river and a small cabin by it, at night");
    expect(ask.mock.calls[1][0].text).toContain(`<made_picture>${PROMPT}</made_picture>`);
  });
  it("keeps the rest of the build and says why when there's no picture", async () => {
    const was = now();
    vi.spyOn(server, "askQloudy").mockResolvedValueOnce(say("Done.", made, ["set_accent", { color: "#336633" }])); vi.spyOn(server, "askPicture").mockResolvedValue("You've used your 25 pictures.");
    const r = await go();
    expect(r.say).toBe("You've used your 25 pictures. The rest is in place, without the new wallpaper."); expect(now()).toBe(was); expect(useDraft.getState().draft.designTokens.color.accent).toBe("#336633");
  });
  it("makes one for each reply, warns when few are left, and none once the chat is stopped", async () => {
    const ask = vi.spyOn(server, "askQloudy").mockResolvedValueOnce(say("Two.", made, made)), get = vi.spyOn(server, "askPicture").mockResolvedValue({ file: jpeg(2), left: 1 });
    expect((await go()).say).toBe("Two. You have 1 picture left for now."); expect(get).toHaveBeenCalledTimes(1);
    let on = true; ask.mockImplementationOnce(async () => { on = false; return say("Late.", made); });
    await think("another forest", [], () => on, true); expect(get).toHaveBeenCalledTimes(1);
  });
  it("keeps one that was already paid for when the chat is left, without touching the theme", async () => {
    let on = true; const was = now(), had = usePictures.getState().items.length;
    vi.spyOn(server, "askQloudy").mockResolvedValueOnce(say("Forest.", made)); vi.spyOn(server, "askPicture").mockImplementation(async () => { on = false; return { file: jpeg(3), left: 9 }; });
    await think("a misty forest", [], () => on, true);
    expect(usePictures.getState().items.length).toBe(had + 1); expect(now()).toBe(was);
  });
  it("is never bought by the second look at a drawing", async () => {
    vi.spyOn(kit, "sketch").mockResolvedValue("aGk="); const get = vi.spyOn(server, "askPicture");
    vi.spyOn(server, "askQloudy").mockResolvedValueOnce(say("Drawn.", ["draw_wallpaper", { name: "Poster", svg: `<svg viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="#101010"/></svg>` }])).mockResolvedValueOnce(say("Better.", made));
    await go("a flat poster"); expect(get).not.toHaveBeenCalled();
  });
});
