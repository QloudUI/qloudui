import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { templateById, useDraft } from "./theme-state";
import { BUILT_IN } from "./pictures";
import { useDeskLive, useLive } from "./live-wall";
import { parsePicks, useScreenPicks, type Other } from "./wall-screens";
import { DesktopSection } from "./wall-desktop";
import { applyHere } from "./apply-here";

const tauri = vi.hoisted(() => ({ app: true, calls: [] as [string, unknown, unknown][], screens: [] as unknown[], icons: true, fail: {} as Record<string, string> }));
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => tauri.app,
  invoke: vi.fn(async (cmd: string, args?: { show?: boolean }, opts?: unknown) => {
    tauri.calls.push([cmd, args, opts]);
    if (tauri.fail[cmd]) throw tauri.fail[cmd];
    if (cmd === "other_screens") return tauri.screens;
    if (cmd === "desktop_state") return { files: 3, shown: tauri.icons };
    if (cmd === "show_desktop_icons") tauri.icons = !!args?.show;
    if (cmd === "work_area") return { w: 1280, h: 672 };
    return null;
  }),
}));
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });

const LEFT: Other = { id: "\\\\?\\DISPLAY#AAA#1", w: 1080, h: 1920, side: "left" }, RIGHT: Other = { id: "\\\\?\\DISPLAY#BBB#2", w: 1920, h: 1080, side: "right" };
const sky = BUILT_IN[1], theme = () => structuredClone(templateById("midnight-city"));
const still = () => { const t = theme(); t.displays[0].wallpaper.fit = "contain"; return t; };
const called = (cmd: string) => tauri.calls.filter(([c]) => c === cmd);
beforeEach(() => {
  Object.assign(tauri, { app: true, calls: [], screens: [], icons: true, fail: {} });
  localStorage.clear(); useScreenPicks.setState({ picks: {} }); useDeskLive.setState({ on: false }); useLive.setState({ on: true });
  useDraft.setState({ baseId: "midnight-city", draft: theme(), undo: null, parkedClock: null, past: [], future: [] });
  vi.stubGlobal("fetch", vi.fn(async () => new Response(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("a picture for each screen", () => {
  it("shows nothing with one screen, on the website and on a Mac", async () => {
    const { container } = render(<DesktopSection t={still()} />);
    await waitFor(() => expect(called("other_screens")).toHaveLength(1));
    expect(container.innerHTML).toBe("");
    cleanup(); tauri.calls = []; tauri.screens = [RIGHT]; tauri.app = false;
    expect(render(<DesktopSection t={theme()} />).container.innerHTML).toBe("");
    cleanup(); tauri.app = true;
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Macintosh"); vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    expect(render(<DesktopSection t={theme()} />).container.innerHTML).toBe("");
    expect(tauri.calls).toEqual([]);
  });

  it("lists the other screens, and keeps a pick on this PC without touching the theme", async () => {
    tauri.screens = [LEFT, RIGHT];
    render(<DesktopSection t={still()} />);
    const pick = await screen.findByRole("combobox", { name: "Screen 3, 1920 by 1080: picture" }) as HTMLSelectElement;
    expect(screen.getByText("Screen 2, 1080 by 1920")).toBeTruthy();
    expect(screen.getByText("Left of your main screen")).toBeTruthy();
    expect(pick.selectedOptions[0].textContent).toBe("Same as the main screen");
    const before = JSON.stringify(useDraft.getState().draft);
    fireEvent.change(pick, { target: { value: sky.asset.sha256 } });
    expect(parsePicks(localStorage.getItem("qloudui.screens"))).toEqual({ [RIGHT.id]: sky.asset.sha256 });
    expect(JSON.stringify(useDraft.getState().draft)).toBe(before);
    fireEvent.change(pick, { target: { value: "" } });
    expect(parsePicks(localStorage.getItem("qloudui.screens"))).toEqual({});
  });

  it("reads back only picks that can be pictures", () => {
    const sha = "a".repeat(64);
    expect(parsePicks(JSON.stringify({ a: sha, b: "C:\\x.png", c: 4 }))).toEqual({ a: sha });
    for (const bad of [null, "{", "4", "null"]) expect(parsePicks(bad)).toEqual({});
  });

  it("applies the theme first, then each pick to its own screen; one that's unplugged waits", async () => {
    tauri.screens = [LEFT, RIGHT];
    useScreenPicks.setState({ picks: { [RIGHT.id]: sky.asset.sha256, "not connected": sky.asset.sha256 } });
    expect(await applyHere(theme())).toMatch(/^Applied Midnight City to Windows/);
    expect(tauri.calls.map(([c]) => c).filter((c) => c.startsWith("apply_"))).toEqual(["apply_look", "apply_screen"]);
    expect(called("apply_screen")[0][2]).toEqual({ headers: { "x-screen": RIGHT.id } });
  });

  it("without a pick, applies exactly as before", async () => {
    tauri.screens = [RIGHT];
    await applyHere(theme());
    expect([called("other_screens"), called("apply_screen")]).toEqual([[], []]);
  });

  it("says which screen didn't get its picture, and the rest still counts as applied", async () => {
    tauri.screens = [LEFT, RIGHT]; tauri.fail = { apply_screen: "that screen isn't connected any more" };
    useScreenPicks.setState({ picks: { [LEFT.id]: "b".repeat(64), [RIGHT.id]: sky.asset.sha256 } });
    const say = await applyHere(theme());
    expect(say).toMatch(/^Applied Midnight City/);
    expect(say).toContain("Screen 2 shows the main picture: its own isn't on this computer.");
    expect(say).toContain("Screen 3 didn't get its own picture: that screen isn't connected any more.");
  });
});

describe("the live wallpaper on the real desktop", () => {
  const sw = () => screen.getByRole("switch", { name: "Live wallpaper on my desktop" }) as HTMLInputElement;

  it("is off until you turn it on, says it needs the icons hidden, and hides them only when you press", async () => {
    render(<DesktopSection t={theme()} />);
    expect(sw().checked).toBe(false);
    expect(document.getElementById(sw().getAttribute("aria-describedby")!)!.textContent).toContain("only while your desktop icons are hidden");
    await act(async () => { fireEvent.click(sw()); });
    expect(localStorage.getItem("qloudui.desk.live")).toBe("on");
    expect(called("show_part")).toEqual([]); // nothing was applied yet, so nothing goes up
    const hide = await screen.findByRole("button", { name: "Hide my desktop icons" });
    expect(called("show_desktop_icons")).toEqual([]);
    fireEvent.click(hide);
    await screen.findByText(/It rests on battery/);
    expect(called("show_desktop_icons").map(([, a]) => a)).toEqual([{ show: false }]);
    expect(localStorage.getItem("crackedui.icons.hidden")).toBe("1"); // so Put my old look back shows them again
  });

  it("isn't offered for a picture that stays still", async () => {
    tauri.screens = [RIGHT];
    render(<DesktopSection t={still()} />);
    await screen.findByText("Screen 2, 1920 by 1080");
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
