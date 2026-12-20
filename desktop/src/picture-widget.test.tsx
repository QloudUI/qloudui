import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { checkTheme, settleVersion, type Theme, type WidgetComponent } from "./schema/theme";
import { templateById } from "./theme-state";
import { WidgetView } from "./widgets-draw";
import { setWallpaperTo } from "./pictures";
import { inside } from "./inside";

afterEach(cleanup);

const SHA = "a".repeat(64);
/** A template with one more picture file and a picture widget pointing at it. */
function withPicture(props: Record<string, unknown> = {}, asset: Record<string, unknown> = {}): Theme {
  const t = structuredClone(templateById("midnight-city")) as Theme;
  t.assets.push({ id: "art", kind: "image", file: "art.webp", sha256: SHA, bytes: 1000, ...asset } as Theme["assets"][number]);
  t.components.push({
    id: "frame-1", type: "widget", display: "main", layer: "desktop",
    frame: { anchor: "top-left", x: 40, y: 40, width: 200, height: 260 },
    style: { background: "#101010", text: "#ffffff", accent: "#5cd2ff", radius: 12, font: "system" },
    props: { kind: "picture", look: "small", asset: "art", shape: "frame", ...props },
  } as unknown as Theme["components"][number]);
  return t;
}
const problems = (t: Theme) => { const r = checkTheme(t); return r.ok ? [] : r.problems; };

describe("the picture widget (theme format 10)", () => {
  it("passes the theme check as a frame, a round portrait and a tilted sticker, and needs format 10", () => {
    for (const p of [{}, { shape: "round" }, { shape: "sticker", tilt: -8 }]) {
      const t = settleVersion(withPicture(p));
      expect(t.schemaVersion).toBe(10);
      expect(problems(t), JSON.stringify(p)).toEqual([]);
    }
    const old = withPicture(); old.schemaVersion = 9;
    expect(problems(old).join(" ")).toMatch(/schemaVersion must be 10/);
  });

  it("refuses a picture that names no file of the theme, a file that isn't a picture, an unknown shape or too much tilt", () => {
    expect(problems(settleVersion(withPicture({ asset: "nope" }))).join(" ")).toMatch(/no asset called "nope"/);
    expect(problems(settleVersion(withPicture({}, { kind: "sound", file: "art.wav" }))).join(" ")).toMatch(/not a picture/);
    expect(problems(settleVersion(withPicture({ shape: "blob" })))).not.toEqual([]);
    expect(problems(settleVersion(withPicture({ shape: "sticker", tilt: 45 })))).not.toEqual([]);
  });

  it("counts pictures apart from widgets: twelve at most, and they take none of the eight widget places", () => {
    const t = withPicture(), pic = t.components[t.components.length - 1];
    const more = (n: number) => Array.from({ length: n }, (_, i) => ({ ...structuredClone(pic), id: `frame-x${i}` }));
    const twelve = settleVersion({ ...t, components: [...t.components, ...more(11)] } as Theme);
    expect(problems(twelve)).toEqual([]);
    expect(problems(settleVersion({ ...t, components: [...t.components, ...more(12)] } as Theme))).toContain("components: at most 12 pictures");
  });

  it("keeps its file when the wallpaper changes, and the summary of the theme counts it as used", () => {
    const t = settleVersion(withPicture());
    setWallpaperTo(t, { id: "wall", kind: "image", file: "new.jpg", sha256: "c".repeat(64), bytes: 5 });
    expect(t.assets.map((a) => a.id).sort()).toEqual(["art", "wall"]);
    expect(problems(t)).toEqual([]);
    expect(inside(t).unused).toBe(0);
    setWallpaperTo(t, { id: "art", kind: "image", file: "other.jpg", sha256: "d".repeat(64), bytes: 5 }); // a new wallpaper never takes the frame's name
    expect(t.assets.find((a) => a.id === "art")!.sha256).toBe(SHA);
    expect(problems(t)).toEqual([]);
  });

  it("draws at the size its frame says, whatever the shape of the picture, and a sticker has no card behind it", () => {
    const t = settleVersion(withPicture());
    const w = t.components[t.components.length - 1] as WidgetComponent;
    const box = render(<WidgetView t={t} w={w} now={new Date()} />).container.querySelector<HTMLElement>('[data-part="widget"]')!;
    expect(box.dataset.widget).toBe("picture");
    expect(box.style.width).toContain("200");
    expect(box.style.height).toContain("260");
    expect(box.querySelector("[data-picture]")!.getAttribute("data-picture")).toBe("frame");
    cleanup();
    const s = settleVersion(withPicture({ shape: "sticker", tilt: 6 })), sw = s.components[s.components.length - 1] as WidgetComponent;
    const st = render(<WidgetView t={s} w={sw} now={new Date()} />).container.querySelector<HTMLElement>("[data-picture]")!;
    expect(st.getAttribute("data-picture")).toBe("sticker");
    expect(st.style.background).toBe("");
    expect(st.style.transform).toContain("rotate(6deg)");
  });
});
