import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { checkTheme, TEMPLATES, type Asset, type Theme } from "./schema/theme";
import { templateById, useDraft } from "./theme-state";
import { setLockTo, setWallpaperTo } from "./pictures";
import { mix, startPicks } from "./mix";
import { runCalls } from "./agent";
import { build, prepare } from "./agent-build";
import { describe as describeChange } from "./change-words";
import { WhatsInside } from "./whats-inside";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const photo: Asset = { id: "pic-1", kind: "image", file: "harbour.jpg", sha256: "a".repeat(64), bytes: 1000 }, other: Asset = { ...photo, id: "pic-2", file: "field.jpg", sha256: "b".repeat(64) };
const credit = { creator: "Ada Example", licence: "cc-by-4.0" as const };
const draft = () => useDraft.getState().draft, pic = (t: Theme = draft()) => t.assets.find((a) => a.sha256 === photo.sha256);
beforeEach(() => {
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
});
afterEach(cleanup);
async function files() {
  const { routes } = await import("./App");
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/assets"] })} />);
  return within(await screen.findByRole("region", { name: /^Credits in/ }));
}

describe("credits on the Files page", () => {
  it("the app's own pictures need none", async () => {
    expect((await files()).getByText(/only pictures that come with the app/)).toBeTruthy();
  });

  it("saves a credit as one undo step, tidies the address, and takes it out when all three are empty", async () => {
    useDraft.getState().edit((d) => setWallpaperTo(d, photo));
    const was = draft().schemaVersion, p = await files();
    fireEvent.click(p.getByRole("button", { name: "Add credit for harbour.jpg" }));
    expect(document.activeElement).toBe(p.getByLabelText("Made by"));
    fireEvent.change(p.getByLabelText("Made by"), { target: { value: " Ada Example " } });
    fireEvent.change(p.getByLabelText("Licence"), { target: { value: "cc-by-4.0" } });
    fireEvent.change(p.getByLabelText("Source"), { target: { value: "https://example.com?photo=1" } });
    fireEvent.click(p.getByRole("button", { name: "Save credit" }));
    expect(pic()!.credit).toEqual({ ...credit, source: "https://example.com/?photo=1" });
    expect(checkTheme(draft())).toMatchObject({ ok: true, theme: { schemaVersion: 8 } });
    expect(useDraft.getState().past).toHaveLength(2);
    const edit = p.getByRole("button", { name: "Edit credit for harbour.jpg" });
    expect(document.activeElement).toBe(edit);

    fireEvent.click(edit);
    for (const l of ["Made by", "Licence", "Source"]) fireEvent.change(p.getByLabelText(l), { target: { value: "" } });
    fireEvent.click(p.getByRole("button", { name: "Save credit" }));
    expect("credit" in pic()!).toBe(false);
    expect(draft().schemaVersion).toBe(was);
    act(() => useDraft.getState().back());
    expect(pic()!.credit).toMatchObject(credit);
  });

  it.each(["example.com/photo", "http://example.com/", "https://ada:word@example.com/", "javascript:alert(1)"])("refuses %s as a source, says why beside it, and leaves the theme alone", async (bad) => {
    useDraft.getState().edit((d) => setWallpaperTo(d, photo));
    const before = draft(), p = await files();
    fireEvent.click(p.getByRole("button", { name: "Add credit for harbour.jpg" }));
    fireEvent.change(p.getByLabelText("Source"), { target: { value: bad } });
    fireEvent.click(p.getByRole("button", { name: "Save credit" }));
    expect(p.getByRole("alert").textContent).toMatch(/starts with https:\/\//);
    expect(p.getByLabelText("Source").getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(p.getByLabelText("Source"));
    expect(draft()).toBe(before);
  });
});

describe("a credit stays with its picture", () => {
  const credited = { ...photo, credit };
  it("when the picture is picked again, or moves between the wallpaper and the lock screen", () => {
    const d = structuredClone(templateById("midnight-city"));
    setWallpaperTo(d, credited); setWallpaperTo(d, photo); // the pickers hand over a plain asset
    expect(pic(d)!.credit).toEqual(credit);
    setLockTo(d, photo); setWallpaperTo(d, other);
    expect(pic(d)!.credit).toEqual(credit);
    setLockTo(d, photo); // the lock screen's own picture again
    expect(pic(d)!.credit).toEqual(credit);
    setWallpaperTo(d, photo);
    expect(pic(d)!.credit).toEqual(credit);
    expect(d.assets.filter((a) => a.credit)).toHaveLength(1);
  });

  it("through Qloudy's edits, undo and redo", async () => {
    useDraft.getState().edit((d) => setWallpaperTo(d, credited));
    const calls = [{ name: "set_accent", input: { color: "#d4142a" } }, { name: "style_dock", input: { magnify: 140 } }], ready = await prepare(calls, () => true);
    runCalls(calls, [], (c) => build(c, ready, ""));
    expect(draft().designTokens.color.accent).toBe("#d4142a");
    expect(pic()!.credit).toEqual(credit);
    useDraft.getState().back(); useDraft.getState().forward();
    expect(pic()!.credit).toEqual(credit);
  });

  it("in a mix, which takes the wallpaper's files as they are", () => {
    const from = TEMPLATES[0];
    from.assets[0].credit = credit; // no shipped template carries one yet
    try { expect(mix(startPicks(from.metadata.id))).toMatchObject({ schemaVersion: 8, assets: [{ credit }] }); } finally { delete from.assets[0].credit; }
  });
});

it("What's inside lists credits, with files that share one on a single line", () => {
  const t = structuredClone(templateById("midnight-city"));
  setWallpaperTo(t, { ...photo, credit }); t.assets.push({ ...other, credit });
  render(<WhatsInside t={t} id="x" />);
  expect(screen.getAllByText(/By Ada Example, CC BY 4\.0/).filter((e) => e.tagName === "LI").map((e) => e.textContent)).toEqual(["harbour.jpg, field.jpg: By Ada Example, CC BY 4.0"]);
});

it("saving the same credit again doesn't lend its name to the next save of the theme", async () => {
  const d = structuredClone(templateById("midnight-city")), { nameChange } = await import("./change-words");
  nameChange(d, structuredClone(d), "Picture credit saved");
  expect(describeChange(d, { ...d, metadata: { ...d.metadata, name: "Renamed" } })).toBeNull();
});
