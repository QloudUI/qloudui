import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";

const ID = "11111111-1111-4111-8111-111111111111", OWNER = "22222222-2222-4222-8222-222222222222";
const listed = { id: ID, name: "Night Harbour", about: "Dark and quiet.", file: "x/y.crackedui", picture: null, bytes: 10, published_at: "2026-12-01T00:00:00Z", owner: OWNER, profiles: { name: "Mara", username: "mara" } };
const reported = vi.fn(async (_id: string, _reason: string, _note: string) => ({ ok: true, say: "Reported. Thanks." }));
const installed = vi.fn(async () => ({ ok: true, id: "x", say: "" }));
let people: object | null = null;
const followed = vi.fn(async () => "");
vi.mock("./community", async (orig) => ({ ...(await orig<typeof import("./community")>()), connected: () => true, themeOf: async (id: string) => (id === ID ? { ...listed, ...extra } : null), install: installed, reportTheme: reported, peopleOf: async () => people, setFollow: followed, listThemes: async () => [] }));

let extra: object = {};
const signIn = async (me: object | null) => (await import("./community")).useCommunity.setState({ ready: true, me: me as never });
beforeAll(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
afterEach(async () => { cleanup(); extra = {}; people = null; reported.mockClear(); await signIn(null); });
const open = async (to: string) => { const { routes } = await import("./App"); render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [to] })} />); };

describe("theme detail page", () => {
  it("shows a community theme with its maker, Get, and a share link", async () => {
    await signIn(null); await open(`/market/theme/${ID}`);
    expect((await screen.findByRole("heading", { level: 2, name: "Night Harbour" })).textContent).toBe("Night Harbour");
    const maker = screen.getByRole("heading", { name: "Made by" }).closest("section")!;
    expect(maker.textContent).toContain("@mara");
    expect(maker.querySelector("a")!.getAttribute("href")).toBe(`/profile?id=${OWNER}`);
    expect((screen.getByLabelText("Share it") as HTMLInputElement).value).toBe(`https://qloudui.com/t/${ID}`);
    fireEvent.click(screen.getByRole("button", { name: "Get Night Harbour" })); // looking is for everyone; downloading asks for a free account first
    expect(await screen.findByText(/^Anyone can look around\. To download Night Harbour, sign in/, undefined, { timeout: 8000 })).toBeTruthy(); expect(installed).not.toHaveBeenCalled();
    await signIn({ id: "33333333-3333-4333-8333-333333333333", name: "Sam" }); // and then goes on by itself
    expect(await screen.findByText("Night Harbour is downloaded")).toBeTruthy();
    expect(installed).toHaveBeenCalledWith(listed);
  });

  it("says that nothing in it can run a program, and what a plugin can do instead", async () => {
    await open(`/market/theme/${ID}`);
    expect((await screen.findByText("No program inside")).closest("details")!.textContent).toMatch(/refuses a file with a program or a script in it, and a shortcut to an app, a folder or a website stays off .* checked again when it reaches your computer\.$/);
    cleanup(); await open("/market/theme/plugin-app-one-key");
    expect((await screen.findByText("No program inside")).closest("details")!.textContent).toMatch(/The only apps it can open are ones you pinned yourself\.$/);
  });

  it("lets you follow who made it, or sends you to sign in first", async () => {
    people = { yours: false, followers: { n: 12, list: [] }, following: { n: 0, list: [] } };
    await open(`/market/theme/${ID}`);
    expect((await screen.findByRole("link", { name: "Sign in to follow" })).getAttribute("href")).toBe(`/profile?next=${OWNER}`);
    expect(screen.getByText(/12 followers/)).toBeTruthy();
    cleanup(); await signIn({ id: "33333333-3333-4333-8333-333333333333", name: "Sam" });
    await open(`/market/theme/${ID}`);
    fireEvent.click(await screen.findByRole("button", { name: "Follow Mara" }));
    await waitFor(() => expect(followed).toHaveBeenCalled());
  });

  it("puts the theme's name in the tab, and the Marketplace's when there's none", async () => {
    await open(`/market/theme/${ID}`);
    await waitFor(() => expect(document.title).toBe("Night Harbour · QloudUI"));
    cleanup(); await open("/market/theme/nothing-here");
    await screen.findByText("That isn't here any more");
    expect(document.title).toBe("Marketplace · QloudUI");
  });

  it("a widget taken off the shelf is gone for new people, and still opens for whoever has it", async () => {
    await open("/market/theme/widget-pulse");
    await screen.findByText("That isn't here any more");
    cleanup();
    const { useCatalogue } = await import("./catalogue-store"), { fixtureSource } = await import("./catalogue");
    const entry = (await fixtureSource.list()).find((e) => e.id === "widget-pulse")!;
    expect(entry.disabled).toBe(true);
    const item = JSON.parse(new TextDecoder().decode(await fixtureSource.file(entry)));
    useCatalogue.setState((x) => ({ items: { ...x.items, [entry.id]: { entry, item } } }));
    try {
      await open("/market/theme/widget-pulse");
      expect(await screen.findByRole("heading", { level: 2, name: "Pulse" })).toBeTruthy();
      cleanup(); // the same for one the list doesn't have at all: it came from our site, and now you're offline
      const newer = { ...entry, id: "widget-from-the-site", name: "Site Pulse", file: "widget/widget-from-the-site/1.0.0/item.json" };
      useCatalogue.setState((x) => ({ items: { ...x.items, [newer.id]: { entry: newer, item } } }));
      await open("/market/theme/widget-from-the-site");
      expect(await screen.findByRole("heading", { level: 2, name: "Site Pulse" })).toBeTruthy();
    } finally { useCatalogue.setState((x) => { const items = { ...x.items }; delete items[entry.id]; delete items["widget-from-the-site"]; return { items }; }); }
  });

  it("reports someone's theme, once a reason is chosen", async () => {
    await signIn({ id: "33333333-3333-4333-8333-333333333333", name: "Sam" });
    await open(`/market/theme/${ID}`);
    fireEvent.click(await screen.findByRole("button", { name: "Report it" }));
    const form = screen.getByRole("button", { name: "Send report" }).closest("form")!;
    fireEvent.submit(form);
    expect(reported).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("What's wrong with it?"), { target: { value: "copied" } });
    fireEvent.change(screen.getByLabelText(/Anything that helps us check/), { target: { value: "My picture" } });
    fireEvent.submit(form);
    expect(await screen.findByText("Reported. Thanks.")).toBeTruthy();
    expect(reported).toHaveBeenCalledWith(ID, "copied", "My picture");
    expect(screen.queryByRole("button", { name: "Report it" })).toBeNull();
  });

  it("asks you to sign in before reporting, and never offers it on your own theme", async () => {
    await open(`/market/theme/${ID}`);
    fireEvent.click(await screen.findByRole("button", { name: "Report it" }));
    expect(screen.getByRole("link", { name: "sign in on your Profile" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Send report" })).toBeNull();
    cleanup(); await signIn({ id: OWNER, name: "Mara" }); extra = { hidden: "It copies a game's artwork." };
    await open(`/market/theme/${ID}`);
    expect(await screen.findByText(/took this off the Marketplace.*copies a game's artwork/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Report it" })).toBeNull();
  });

  it("shows a catalogue theme with what it changes, Get and Try on", async () => {
    await open("/market/theme/theme-cocoa");
    expect(await screen.findByRole("heading", { level: 2, name: "Cocoa" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Get Cocoa" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try on" })).toBeTruthy();
    expect(await screen.findByText("Changes")).toBeTruthy();
  });

  it("says so when the theme isn't there", async () => {
    await open("/market/theme/nothing-here");
    expect(await screen.findByText("That isn't here any more")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /Marketplace/ }).length).toBeGreaterThan(0);
  });
});
