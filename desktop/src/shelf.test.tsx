import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { templateById, useDraft } from "./theme-state";
import { useTrial } from "./trial";
import { activeDock, useCatalogue } from "./catalogue-store";
import { fixtureSource, type Source } from "./catalogue";
import { Catalogue } from "./shelf";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => {
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  useCatalogue.setState({ items: {}, on: {} }, true); useTrial.setState({ open: null });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); act(() => useTrial.getState().open && useTrial.getState().close()); cleanup(); });

const names = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
/** The Catalogue, open on one tab. */
async function open(tab = "Docks", src?: Source) {
  const r = render(<Catalogue src={src} />);
  fireEvent.click(await screen.findByRole("tab", { name: new RegExp(`^${tab}`) }));
  return r;
}

describe("the Docks shelf", () => {
  it("lists what you have though the Catalogue doesn't, so it can be taken off", async () => {
    const e = (await fixtureSource.list()).find((x) => x.name === "Harbor")!, item = JSON.parse(new TextDecoder().decode(await fixtureSource.file(e)));
    useCatalogue.setState({ items: { "dock-gone": { entry: { ...e, id: "dock-gone", name: "Gone", file: "dock/dock-gone/1.0.0/item.json", preview: null }, item } }, on: { dock: ["dock-gone"] } });
    await open();
    fireEvent.click(await screen.findByRole("button", { name: "Remove Gone" }));
    expect(useCatalogue.getState().items).toEqual({});
  });

  it("lists the catalogue's docks, Popular first, and re-orders by New", async () => {
    await open();
    await screen.findByText("Harbor");
    expect(names()[0]).toBe("Harbor");
    expect(names()).toHaveLength(12); // a page of twelve, the thirteenth behind Show more
    fireEvent.click(screen.getByRole("button", { name: /Show 1 more docks/ }));
    expect(names()).toHaveLength(13);
    expect(names()[12]).toBe("Ribbon");
    const list = (await fixtureSource.list()).map((e) => (e.name === "Ribbon" ? { ...e, added: "2026-12-20" } : e));
    cleanup(); await open("Docks", { ...fixtureSource, list: async () => list });
    await screen.findByText("Harbor");
    fireEvent.click(screen.getByLabelText("New"));
    expect(names()[0]).toBe("Ribbon");
  });

  it("searches by name, line and tags, and says when nothing matches", async () => {
    await open();
    await screen.findByText("Harbor");
    fireEvent.change(screen.getByLabelText("Search the Catalogue"), { target: { value: "battery" } });
    expect(names()).toEqual(["Pebble"]);
    fireEvent.change(screen.getByLabelText("Search the Catalogue"), { target: { value: "zzz" } });
    expect(screen.getByText("No dock matches")).toBeTruthy();
  });

  it("is open from the Marketplace page, with no server set up, and the page loads only when it is opened", async () => {
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/market"] })} />);
    await screen.findByRole("heading", { level: 2, name: "Catalogue" });
    fireEvent.click(await screen.findByRole("tab", { name: /^Docks/ }));
    expect(await screen.findByText("Pebble")).toBeTruthy();
    expect(screen.getByText(/isn't reachable from this copy/)).toBeTruthy(); // the themes part says so, the shelf still works
  });

  it("draws a thumbnail only once it scrolls into view", async () => {
    let seen: ((hits: { isIntersecting: boolean }[]) => void) | undefined;
    vi.stubGlobal("IntersectionObserver", class { constructor(cb: typeof seen) { if (typeof cb === "function") seen = cb; } observe() {} disconnect() {} });
    const file = vi.fn(fixtureSource.file);
    const src: Source = { ...fixtureSource, file };
    const { container } = await open("Docks", src);
    await screen.findByText("Harbor");
    await waitFor(() => expect(seen).toBeTypeOf("function")); // the cards start watching just after they are drawn
    expect(file).not.toHaveBeenCalled();
    expect(container.querySelector("[data-dock-look]")).toBeNull();
    act(() => seen!([{ isIntersecting: true }])); // the last card's observer is the one that heard; each card has its own in a browser
    await waitFor(() => expect(file).toHaveBeenCalled());
    expect(file.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it("uses the entry's preview picture when it has one, and fetches no file for it", async () => {
    const src: Source = { ...fixtureSource, previewUrl: () => "https://x.supabase.co/p.webp", file: vi.fn(fixtureSource.file) };
    const { container } = await open("Docks", src);
    await screen.findByText("Harbor");
    expect(container.querySelectorAll('img[loading="lazy"]').length).toBe(12);
    expect(src.file).not.toHaveBeenCalled();
  });

  it("says so when the list can't be loaded, and loads again on Try again", async () => {
    let fail = true;
    const src: Source = { ...fixtureSource, list: () => (fail ? Promise.reject(new Error("offline")) : fixtureSource.list()) };
    await open("Docks", src);
    expect((await screen.findByRole("alert")).textContent).toContain("couldn't be loaded");
    fail = false; fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.click(await screen.findByRole("tab", { name: /^Docks/ }));
    expect(await screen.findByText("Harbor")).toBeTruthy();
  });
});

describe("Try on, Install and Remove", () => {
  it("Try on shows the dock over your current theme and saves nothing", async () => {
    await open();
    await screen.findByText("Harbor");
    const before = JSON.stringify(useDraft.getState().draft);
    expect(document.querySelector('[data-part="dock"] [data-dock-look]')).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try on Glass Rail" }));
    const stage = await waitFor(() => { const s = document.querySelector<HTMLElement>("[data-trying-dock]"); if (!s) throw new Error("no stage"); return s; });
    expect(stage.textContent).toContain("Not on your theme yet. This is how it would look.");
    expect(stage.querySelector('figure[aria-label="Preview of Midnight City"] [data-part="dock"] [data-dock-look="Glass Rail"]')).toBeTruthy();
    expect(JSON.stringify(useDraft.getState().draft)).toBe(before); // the theme is as it was
    expect((useCatalogue.getState().on.dock ?? [])).toEqual([]); // and nothing is installed
    fireEvent.click(within(stage.parentElement!).getByRole("button", { name: "Stop trying" }));
    expect(document.querySelector("[data-trying-dock]")).toBeNull();
  });

  it("Install from the stage puts the dock on the desktop and closes the try-on", async () => {
    await open();
    await screen.findByText("Harbor");
    fireEvent.click(screen.getByRole("button", { name: "Try on Pebble" }));
    const stage = await waitFor(() => { const x = document.querySelector<HTMLElement>("[data-trying-dock]"); if (!x) throw new Error("no stage"); return x; });
    fireEvent.click(within(stage).getByRole("button", { name: /Install Pebble/ })); // the stage's own button, not the card's
    await waitFor(() => expect(activeDock(useCatalogue.getState())?.item.name).toBe("Pebble"));
    await waitFor(() => expect(document.querySelector("[data-trying-dock]")).toBeNull());
    expect(screen.getByRole("status").textContent).toContain("Pebble is your dock now");
  });

  it("Install replaces only the dock; Remove puts the previous one back", async () => {
    await open();
    await screen.findByText("Harbor");
    const theme = JSON.stringify(useDraft.getState().draft);
    fireEvent.click(screen.getByRole("button", { name: "Install Harbor" }));
    await screen.findByRole("button", { name: "Remove Harbor" });
    fireEvent.click(screen.getByRole("button", { name: "Install Glass Rail" }));
    await screen.findByRole("button", { name: "Remove Glass Rail" });
    expect(activeDock(useCatalogue.getState())?.item.name).toBe("Glass Rail");
    expect(JSON.stringify(useDraft.getState().draft)).toBe(theme);
    fireEvent.click(screen.getByRole("button", { name: "Remove Glass Rail" }));
    expect(activeDock(useCatalogue.getState())?.item.name).toBe("Harbor");
    expect(screen.getByRole("status").textContent).toContain("Your previous dock is back");
    fireEvent.click(screen.getByRole("button", { name: "Remove Harbor" }));
    expect(activeDock(useCatalogue.getState())).toBeNull(); // the theme's own dock
    expect(screen.getByRole("button", { name: "Install Harbor" })).toBeTruthy();
  });

  it("a file that fails its checks says so and installs nothing", async () => {
    const src: Source = { ...fixtureSource, file: async (e) => { const b = await fixtureSource.file(e); return new Uint8Array(b.map((x, i) => (i === 5 ? x ^ 1 : x))); } };
    await open("Docks", src);
    await screen.findByText("Harbor");
    fireEvent.click(screen.getByRole("button", { name: "Install Harbor" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("doesn't match its fingerprint"));
    expect((useCatalogue.getState().on.dock ?? [])).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Try on Harbor" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("doesn't match its fingerprint"));
    expect(document.querySelector("[data-trying-dock]")).toBeNull();
  });
});
