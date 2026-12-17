import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { clearPhotos, EVERY_MS, getPhoto, keepPhotos, MAX_PHOTOS, usePhotoCount } from "./photo-frame";
import { CatalogueWidgets } from "./catalogue-widgets";
import { ToolsPanel } from "./tools-panel";
import { fixtureSource, installItem } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { templateById } from "./theme-state";
import { PartItem } from "./schema/catalogue";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
let urls = 0;
URL.createObjectURL = (() => `blob:photo-${++urls}`) as never; URL.revokeObjectURL = (() => {}) as never;
beforeEach(async () => { localStorage.clear(); useCatalogue.setState({ items: {}, on: {} }, true); await clearPhotos(); });
afterEach(() => { vi.useRealTimers(); cleanup(); });
const img = (name: string, type = "image/png", size = 10) => new File([new Uint8Array(size)], name, { type });
const frame = async (name: string) => (await fixtureSource.list()).find((e) => e.kind === "widget" && e.name === name)!;

describe("keeping the pictures a person picked", () => {
  it("keeps up to 24 pictures in name order, and leaves out what isn't a picture or is too big", async () => {
    const files = [...Array.from({ length: 30 }, (_, i) => img(`p${String(i).padStart(2, "0")}.png`)), img("notes.txt", "text/plain"), img("huge.jpg", "image/jpeg", 12_000_001)];
    const said = await keepPhotos(files);
    expect(usePhotoCount.getState().count).toBe(MAX_PHOTOS);
    expect(said).toContain("24 pictures are in your frame"); expect(said).toContain("out of 32 files");
    expect(await getPhoto(0)).toBeTruthy(); expect(await getPhoto(23)).toBeTruthy(); expect(await getPhoto(24)).toBeNull();
  });
  it("says so when there are no pictures, and Remove takes them all away", async () => {
    expect(await keepPhotos([img("a.txt", "text/plain")])).toContain("No pictures there");
    await keepPhotos([img("a.png"), img("b.png")]);
    expect(usePhotoCount.getState().count).toBe(2);
    await clearPhotos();
    expect(usePhotoCount.getState().count).toBe(0); expect(await getPhoto(0)).toBeNull();
  });
  it("a frame item holds no folder, path or name, and only a widget can be one", () => {
    const base = { format: 1, name: "F", look: { box: { w: 200, h: 100, radius: "lg" }, blocks: [] } };
    expect(PartItem.safeParse({ ...base, kind: "widget", app: "photos" }).success).toBe(true);
    for (const extra of [{ path: "C:\\Pictures" }, { folder: "x" }, { src: "http://x/y.png" }]) expect(PartItem.safeParse({ ...base, kind: "widget", app: "photos", ...extra }).success).toBe(false);
    expect(PartItem.safeParse({ ...base, kind: "island", app: "photos" }).success).toBe(false);
  });
});

describe("the frame on the desk", () => {
  it("is empty and says how to fill it, then shows a picture, and changes it every 12 seconds only while it is on screen", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    render(<CatalogueWidgets t={templateById("midnight-city")} />);
    await act(async () => { await installItem(await frame("Photo Frame")); });
    expect(screen.getByText(/Pick a folder of pictures in the Marketplace, under Downloaded, Tools/)).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0); // nothing to slide: no timer
    await act(async () => { await keepPhotos([img("a.png"), img("b.png"), img("c.png")]); });
    const first = await waitFor(() => { const i = document.querySelector<HTMLImageElement>("[data-widget-look='Photo Frame'] img"); if (!i) throw new Error("no picture"); return i.src; });
    expect(vi.getTimerCount()).toBe(1);
    await act(async () => { vi.advanceTimersByTime(EVERY_MS + 10); });
    await waitFor(() => expect(document.querySelector<HTMLImageElement>("[data-widget-look='Photo Frame'] img")!.src).not.toBe(first));
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    const shown = document.querySelector<HTMLImageElement>("img")!.src;
    await act(async () => { vi.advanceTimersByTime(EVERY_MS * 3); });
    expect(document.querySelector<HTMLImageElement>("img")!.src).toBe(shown); // a hidden page doesn't move on
    Object.defineProperty(document, "hidden", { value: false, configurable: true });
  });
  it("one picture needs no timer", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    render(<CatalogueWidgets t={templateById("midnight-city")} />);
    await act(async () => { await installItem(await frame("Round Frame")); await keepPhotos([img("only.png")]); });
    await waitFor(() => expect(document.querySelector("[data-widget-look='Round Frame'] img")).toBeTruthy());
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("Tools: choosing a folder", () => {
  it("takes the pictures from the folder dialog, says how many, and can remove them", async () => {
    render(<ToolsPanel />);
    const input = screen.getByLabelText("Choose a folder of pictures") as HTMLInputElement;
    expect(input.hasAttribute("webkitdirectory")).toBe(true);
    await act(async () => { fireEvent.change(input, { target: { files: [img("a.png"), img("b.jpg", "image/jpeg")] } }); });
    expect((await screen.findByText(/2 pictures are in your frame/)).textContent).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Remove the 2 pictures" })); });
    expect(usePhotoCount.getState().count).toBe(0);
  });
});
