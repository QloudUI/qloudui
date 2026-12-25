import { expect, it } from "vitest";
import { deflateRawSync } from "node:zlib";
import { forLink, isPremium, linkTo, readLink } from "./theme-link";
import { templateById } from "./theme-state";
import { checkTheme, PREMIUM_TEMPLATES, settleVersion, TEMPLATES, type Theme } from "./schema/theme";
import { setWallpaperTo } from "./pictures";
import type { Wall } from "./wall-library";

const WALLS = [{ id: "fox-moon", name: "Fox", sha256: "d5".repeat(32) }] as unknown as Wall[];
const code = (link: string) => link.split("?d=")[1];
const pack = (v: unknown) => deflateRawSync(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const mine = { id: "pic-1", kind: "image" as const, file: "pic-1.jpg", sha256: "ab".repeat(32), bytes: 9 };

it("carries every template there and back, unchanged but for what a link leaves out", async () => {
  for (const x of TEMPLATES) {
    const { t, swapped } = forLink(x, WALLS, x.metadata.id), link = await linkTo(t);
    expect(swapped, x.metadata.id).toBe(false);
    expect(link.length, `${x.metadata.id} fits one chat message`).toBeLessThan(2000);
    expect(link).toMatch(/^https:\/\/qloudui\.com\/app\/#\/look\?d=[\w-]+$/);
    const back = await readLink(code(link), WALLS);
    expect(back, x.metadata.id).toEqual({ t, swapped: false });
    expect(back!.t.designTokens).toEqual(x.designTokens);
  }
});

it("keeps a library wallpaper, and swaps a picture of your own for the template's", () => {
  const lib = structuredClone(templateById("arena")); setWallpaperTo(lib, { ...mine, sha256: WALLS[0].sha256 });
  expect(forLink(lib, WALLS, "arena")).toMatchObject({ swapped: false, t: { assets: [{ sha256: WALLS[0].sha256 }] } });
  const own = structuredClone(templateById("cumulus")); setWallpaperTo(own, mine);
  const got = forLink(own, WALLS, "cumulus");
  expect(got.swapped).toBe(true);
  expect(JSON.stringify(got.t)).not.toContain(mine.sha256);
  expect(checkTheme(got.t)).toMatchObject({ ok: true });
});

it("leaves out pinned apps, shortcuts out of the app, and files of your own, both when made and when opened", async () => {
  const bad = structuredClone(templateById("catppuccin-mocha")) as Theme;
  for (const c of bad.components) if (c.type === "dock") c.props.pinned = [{ name: "Tool", path: "C:\\Windows\\System32\\cmd.exe" }];
  bad.shortcuts = [{ id: "evil", label: "Free gift", target: { kind: "link", value: "https://example.com/" }, col: 0, row: 0, enabled: true }];
  expect(checkTheme(bad), "a theme a stranger could write").toMatchObject({ ok: true });
  for (const t of [forLink(bad, WALLS, "arena").t, (await readLink(pack(bad), WALLS))!.t]) {
    expect(JSON.stringify(t)).not.toMatch(/cmd\.exe|example\.com/);
    expect(checkTheme(t)).toMatchObject({ ok: true });
  }
});

it("carries no words anyone typed: not the sender's notes, and not a stranger's text or web address", async () => {
  const x = structuredClone(templateById("arena")), frame = { anchor: "top-left", x: 0, y: 0, width: 230, height: 86 }, style = { background: "#101010", text: "#ffffff", accent: "#5cd2ff", radius: 12, font: "system" };
  x.components.push(...[{ kind: "note", look: "small", text: "wifi password hunter2" }, { kind: "countdown", look: "small", label: "Surgery", date: "2027-03-04" }].map((props, i) => ({ id: `w-${i}`, type: "widget", display: x.displays[0].id, layer: "desktop", frame: { ...frame, y: i * 100 }, style, props })) as never[]);
  Object.assign(x.metadata, { description: "Call me on 555", author: "Sam Example" });
  x.shortcuts = [{ id: "s", label: "Sign in again", target: { kind: "page", value: "studio" }, col: 0, row: 0, enabled: true }];
  x.assets[0].credit = { creator: "QloudUI sign-in", source: "https://login.example/app" };
  settleVersion(x);
  expect(checkTheme(x)).toMatchObject({ ok: true });
  const sent = forLink(x, WALLS, "arena");
  expect(sent.left).toEqual(["what you wrote in notes and countdowns"]);
  for (const t of [sent.t, (await readLink(pack(x), WALLS))!.t]) {
    expect(JSON.stringify(t)).not.toMatch(/hunter2|Surgery|2027-03-04|555|Sam Example|Sign in again|login\.example/);
    expect(checkTheme(t)).toMatchObject({ ok: true });
    expect(t.components.filter((c) => c.type === "widget")).toHaveLength(2);
  }
});

it("says what stays behind, and when a link's wallpaper can't be had", async () => {
  const x = structuredClone(templateById("arena")); setWallpaperTo(x, { ...mine, sha256: WALLS[0].sha256 });
  for (const c of x.components) if (c.type === "dock") c.props.pinned = [{ name: "Tool", path: "C:\\Tools\\tool.exe" }];
  expect(forLink(x, WALLS, "arena").left).toEqual(["pinned apps"]);
  expect(await readLink(pack(x), []), "the list of wallpapers didn't load").toMatchObject({ swapped: true });
});

it("refuses anything that isn't a theme", async () => {
  const good = code(await linkTo(forLink(templateById("arena"), WALLS, "arena").t));
  for (const d of ["", "hello", "<script>", good.slice(0, 200), pack("not json"), pack({ format: "crackedui.theme" }), pack({ ...templateById("arena"), script: "alert(1)" }), pack(PREMIUM_TEMPLATES[0]), "a".repeat(30_000)]) expect(await readLink(d, WALLS), d.slice(0, 20)).toBeNull();
  const bomb = pack(" ".repeat(20_000_000)); // 20 MB of blanks packs into a few thousand characters
  expect(bomb.length).toBeLessThan(30_000);
  expect(await readLink(bomb, WALLS)).toBeNull();
});

it("knows a Premium theme", () => {
  expect(isPremium(PREMIUM_TEMPLATES[0])).toBe(true);
  expect(isPremium(templateById("arena"))).toBe(false);
});
