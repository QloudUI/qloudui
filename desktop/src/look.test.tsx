import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { LookPage, ShareLook } from "./look";
import { forLink, linkTo } from "./theme-link";
import { setWallpaperTo, usePictures } from "./pictures";
import { useLibrary } from "./library";
import { templateById, useDraft } from "./theme-state";
import { useWalls, type Wall } from "./wall-library";
import { PREMIUM_TEMPLATES } from "./schema/theme";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const take = vi.hoisted(() => vi.fn());
vi.mock("./wall-library", async (real) => ({ ...(await real<object>()), takeWall: take }));

const FOX = { id: "fox-moon", name: "Fox girl", sha256: "d5".repeat(32) } as unknown as Wall, WALLS = [FOX];
const copied = vi.fn(async (_: string) => {});
beforeEach(() => {
  localStorage.clear(); take.mockReset(); copied.mockClear();
  useWalls.setState({ walls: WALLS }); useLibrary.setState({ items: [] });
  Object.defineProperty(navigator, "clipboard", { value: { writeText: copied }, configurable: true });
});
afterEach(cleanup);
const open = (d: string) => render(<MemoryRouter initialEntries={[`/look?d=${d}`]}><Routes><Route path="/look" element={<LookPage />} /><Route path="/studio" element={<p>The Studio</p>} /></Routes></MemoryRouter>);
const code = async (id = "arena", wall?: string) => { const t = structuredClone(templateById(id)); if (wall) setWallpaperTo(t, { id: "pic-1", kind: "image", file: "pic-1.jpg", sha256: wall, bytes: 9 }); return (await linkTo(forLink(t, WALLS, id).t)).split("?d=")[1]; };

it("Share a link copies a link that opens the same desktop", async () => {
  render(<ShareLook t={templateById("arena")} base="arena" />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Share a link" })); });
  await waitFor(() => expect(copied).toHaveBeenCalledOnce());
  expect(copied.mock.calls[0][0]).toBe(`https://qloudui.com/app/#/look?d=${await code()}`);
  expect(screen.getByRole("status").textContent).toMatch(/^Link copied/);
});

it("says that a picture of your own stays here, and keeps Premium themes out of links", async () => {
  const own = structuredClone(templateById("arena")); setWallpaperTo(own, { id: "pic-1", kind: "image", file: "pic-1.jpg", sha256: "ab".repeat(32), bytes: 9 });
  const { rerender } = render(<ShareLook t={own} base="arena" />), press = () => act(async () => { fireEvent.click(screen.getByRole("button", { name: "Share a link" })); });
  await press();
  await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Your own picture stays on this computer/));
  copied.mockClear(); rerender(<ShareLook t={PREMIUM_TEMPLATES[0]} base="arena" />);
  await press();
  expect(screen.getByRole("status").textContent).toMatch(/Premium themes stay with their owner/);
  expect(copied).not.toHaveBeenCalled();
});

it("opens a link, keeps nothing until asked, then takes it to the Studio with Undo", async () => {
  const before = useDraft.getState().draft;
  open(await code("cumulus"));
  await screen.findByRole("heading", { level: 1, name: "Cumulus" });
  expect(useLibrary.getState().items).toHaveLength(0);
  expect(useDraft.getState().draft).toBe(before);
  fireEvent.click(screen.getByRole("button", { name: "Make it mine" }));
  await screen.findByText("The Studio");
  expect(useLibrary.getState().items[0].id, "never the id of a template or of a theme you have").not.toBe("cumulus");
  expect(useDraft.getState().draft.metadata.name).toBe("Cumulus");
  act(() => useDraft.getState().back());
  expect(useDraft.getState().draft).toEqual(before);
});

it("shows a library wallpaper to anyone; without an account you can still take the desktop without it", async () => {
  open(await code("arena", FOX.sha256));
  await screen.findByRole("button", { name: "Make it mine" });
  expect(usePictures.getState().urls[FOX.sha256]).toMatch(/small\/fox-moon\.webp$/);
  take.mockResolvedValue("Sign in to download Fox girl.");
  fireEvent.click(screen.getByRole("button", { name: "Make it mine" }));
  await screen.findByText("Sign in to download Fox girl.");
  expect(useLibrary.getState().items).toHaveLength(0);
  fireEvent.click(screen.getByRole("button", { name: "Without its wallpaper" }));
  await screen.findByText("The Studio");
  expect(JSON.stringify(useDraft.getState().draft)).not.toContain(FOX.sha256);
  expect(usePictures.getState().urls[FOX.sha256], "the lent picture goes when the page does").toBeUndefined();
});

it("without the wallpaper list there's no wrong picture: it says so, for who shares and for who opens, and tries again", async () => {
  const load = vi.spyOn(useWalls.getState(), "load").mockResolvedValue([]);
  const lib = structuredClone(templateById("arena")); setWallpaperTo(lib, { id: "pic-1", kind: "image", file: "pic-1.jpg", sha256: FOX.sha256, bytes: 9 });
  render(<ShareLook t={lib} base="arena" />);
  fireEvent.click(screen.getByRole("button", { name: "Share a link" }));
  await screen.findByText(/^The wallpaper list couldn't be loaded/);
  expect(copied).not.toHaveBeenCalled();
  cleanup(); open(await code("arena", FOX.sha256));
  await screen.findByText(/The wallpaper in this link couldn't be loaded/);
  load.mockResolvedValue(WALLS);
  fireEvent.click(screen.getByRole("button", { name: /try again/i }));
  await screen.findByRole("button", { name: "Make it mine" });
  load.mockRestore();
});

it("leaving while it downloads opens nothing later and leaves no lent picture behind", async () => {
  open(await code("arena", FOX.sha256));
  await screen.findByRole("button", { name: "Make it mine" });
  let done = (_: unknown) => {}; take.mockReturnValue(new Promise((r) => { done = r; }));
  const before = useDraft.getState().draft;
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Make it mine" })); });
  cleanup();
  await act(async () => { done("Couldn't be loaded."); });
  expect(usePictures.getState().urls[FOX.sha256]).toBeUndefined();
  expect(useDraft.getState().draft).toBe(before);
});

it("says so when the desktop you were working on isn't saved", async () => {
  useDraft.getState().open("arena", structuredClone(templateById("arena")));
  open(await code("cumulus")); await screen.findByRole("button", { name: "Make it mine" });
  expect(screen.queryByText(/isn't saved, and this one takes its place/)).toBeNull();
  act(() => useDraft.getState().edit((d) => { d.designTokens.color.accent = "#123456"; }));
  expect(screen.getByText(/isn't saved, and this one takes its place/)).toBeTruthy();
});

it("a broken link says so and offers a way on", async () => {
  open((await code()).slice(0, 80));
  await screen.findByText("This link doesn't open");
  expect(screen.getByRole("link", { name: "Make your own desktop" })).toBeTruthy();
});
