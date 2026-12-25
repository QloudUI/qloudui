import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { PhotoStart } from "./photo-start";
import { useLibrary } from "./library";
import { usePictures } from "./pictures";
import { useDraft } from "./theme-state";
import { useTrial } from "./trial";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
// jsdom can't draw a picture: its pixels are made up here, half night blue and half pink
const pixels = vi.hoisted(() => ({ ok: true }));
vi.mock("./dock-fit", async (real) => ({ ...(await real<object>()), screenPixels: async () => {
  if (!pixels.ok) return null;
  const data = new Uint8ClampedArray(128 * 72 * 4);
  for (let i = 0; i < 128 * 72; i++) data.set(i < 128 * 36 ? [14, 18, 48, 255] : [220, 60, 140, 255], i * 4);
  return { data, width: 128, height: 72, colorSpace: "srgb" };
} }));

const pic = { sha256: "cd".repeat(32), file: "pic-cdcdcdcdcdcd.png", name: "holiday.png", bytes: 10, type: "image/png", width: 1920, height: 1080, addedAt: 1 };
const add = vi.fn();
beforeEach(() => {
  pixels.ok = true; add.mockReset().mockImplementation(async () => { usePictures.setState({ items: [pic], urls: { [pic.sha256]: "blob:x" } }); return { lines: ["Added holiday.png."], added: [pic.sha256], already: [] }; });
  usePictures.setState({ add, items: [], urls: {} });
});
afterEach(cleanup);
const show = () => render(<MemoryRouter><PhotoStart /></MemoryRouter>);
const choose = async () => { await act(async () => { fireEvent.change(screen.getByLabelText("Photo to start from"), { target: { files: [new File(["x"], "holiday.png", { type: "image/png" })] } }); }); };
const looks = () => document.querySelectorAll<HTMLElement>("[data-photo-look]");

it("turns one photo into three desktops, and Use this wears one, with Undo", async () => {
  show();
  expect(looks()).toHaveLength(0);
  await choose();
  await waitFor(() => expect(looks()).toHaveLength(3));
  const before = useDraft.getState().draft;
  fireEvent.click(within(looks()[1]).getByRole("button", { name: "Use Full" }));
  const now = useDraft.getState().draft;
  expect(now.metadata.name).toBe("My photo, full");
  expect(JSON.stringify(now)).toContain(pic.sha256);
  expect(JSON.stringify(now), "the file's own name never goes into a theme").not.toContain("holiday");
  expect(screen.getByRole("status").textContent).toMatch(/is your theme now/);
  fireEvent.click(screen.getByRole("button", { name: "Undo" })); // on a phone there's no Ctrl+Z
  expect(useDraft.getState().draft).toEqual(before);
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
});

it("a desktop from another photo never takes the place of one you kept", async () => {
  show(); await choose(); await waitFor(() => expect(looks()).toHaveLength(3));
  fireEvent.click(within(looks()[0]).getByRole("button", { name: "Use Calm" }));
  const friend = structuredClone(useDraft.getState().draft); // the same kind of desktop, from a friend's file
  act(() => useDraft.getState().back());
  expect(useLibrary.getState().importBytes(new TextEncoder().encode(JSON.stringify(friend)), "friend").ok).toBe(true);
  fireEvent.click(within(looks()[0]).getByRole("button", { name: "Use Calm" }));
  expect(useLibrary.getState().items.map((s) => s.id)).toEqual(["my-photo-calm"]);
  expect(useDraft.getState().draft.metadata.id).toBe("my-photo-calm-2");
});

it("Try it starts the 15-second trial", async () => {
  show(); await choose();
  await waitFor(() => expect(looks()).toHaveLength(3));
  fireEvent.click(within(looks()[0]).getByRole("button", { name: "Try Calm full size" }));
  expect(useTrial.getState().open?.name).toBe("My photo, calm");
});

it("says so when a file isn't a picture or its colours can't be read", async () => {
  show();
  add.mockResolvedValueOnce({ lines: ["holiday.png isn't a JPEG, PNG or WebP picture."], added: [], already: [] });
  await choose();
  expect(screen.getByRole("status").textContent).toMatch(/isn't a JPEG/);
  pixels.ok = false;
  await choose();
  await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/couldn't be read/));
  expect(looks()).toHaveLength(0);
});
