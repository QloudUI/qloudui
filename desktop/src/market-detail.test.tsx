import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";

const ID = "11111111-1111-4111-8111-111111111111", OWNER = "22222222-2222-4222-8222-222222222222";
const listed = { id: ID, name: "Night Harbour", about: "Dark and quiet.", file: "x/y.crackedui", picture: null, bytes: 10, published_at: "2026-12-01T00:00:00Z", owner: OWNER, profiles: { name: "Mara", username: "mara" } };
const reported = vi.fn(async (_id: string, _reason: string, _note: string) => ({ ok: true, say: "Reported. Thanks." }));
const installed = vi.fn(async () => "Night Harbour is installed.");
vi.mock("./community", async (orig) => ({ ...(await orig<typeof import("./community")>()), connected: () => true, themeOf: async (id: string) => (id === ID ? { ...listed, ...extra } : null), install: installed, reportTheme: reported }));

let extra: object = {};
const signIn = async (me: object | null) => (await import("./community")).useCommunity.setState({ ready: true, me: me as never });
beforeAll(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
afterEach(async () => { cleanup(); extra = {}; reported.mockClear(); await signIn(null); });
const open = async (to: string) => { const { routes } = await import("./App"); render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [to] })} />); };

describe("theme detail page", () => {
  it("shows a community theme with its maker's profile link, Install, and a share link", async () => {
    await open(`/market/theme/${ID}`);
    expect((await screen.findByRole("heading", { level: 2, name: "Night Harbour" })).textContent).toBe("Night Harbour");
    expect(screen.getByRole("link", { name: "@mara" }).getAttribute("href")).toBe(`/profile?id=${OWNER}`);
    expect((screen.getByLabelText("Share this theme") as HTMLInputElement).value).toBe(`https://qloudui.com/app/#/market/theme/${ID}`);
    fireEvent.click(screen.getByRole("button", { name: "Install" }));
    expect(await screen.findByText("Night Harbour is installed.")).toBeTruthy();
    expect(installed).toHaveBeenCalledWith(listed);
  });

  it("puts the theme's name in the tab, and the Marketplace's when there's none", async () => {
    await open(`/market/theme/${ID}`);
    await waitFor(() => expect(document.title).toBe("Night Harbour · QloudUI"));
    cleanup(); await open("/market/theme/nothing-here");
    await screen.findByText("That theme isn't here");
    expect(document.title).toBe("Marketplace · QloudUI");
  });

  it("reports someone's theme, once a reason is chosen", async () => {
    await signIn({ id: "33333333-3333-4333-8333-333333333333", name: "Sam" });
    await open(`/market/theme/${ID}`);
    fireEvent.click(await screen.findByRole("button", { name: "Report this theme" }));
    const form = screen.getByRole("button", { name: "Send report" }).closest("form")!;
    fireEvent.submit(form);
    expect(reported).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("What's wrong with it?"), { target: { value: "copied" } });
    fireEvent.change(screen.getByLabelText(/Anything that helps us check/), { target: { value: "My picture" } });
    fireEvent.submit(form);
    expect(await screen.findByText("Reported. Thanks.")).toBeTruthy();
    expect(reported).toHaveBeenCalledWith(ID, "copied", "My picture");
    expect(screen.queryByRole("button", { name: "Report this theme" })).toBeNull();
  });

  it("asks you to sign in before reporting, and never offers it on your own theme", async () => {
    await open(`/market/theme/${ID}`);
    fireEvent.click(await screen.findByRole("button", { name: "Report this theme" }));
    expect(screen.getByRole("link", { name: "sign in on your Profile" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Send report" })).toBeNull();
    cleanup(); await signIn({ id: OWNER, name: "Mara" }); extra = { hidden: "It copies a game's artwork." };
    await open(`/market/theme/${ID}`);
    expect(await screen.findByText(/took this off the Marketplace.*copies a game's artwork/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Report this theme" })).toBeNull();
  });

  it("shows a catalogue theme with what it changes, Install and Try on", async () => {
    await open("/market/theme/theme-cocoa");
    expect(await screen.findByRole("heading", { level: 2, name: "Cocoa" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Install" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try on" })).toBeTruthy();
    expect(await screen.findByText("Changes")).toBeTruthy();
  });

  it("says so when the theme isn't there", async () => {
    await open("/market/theme/nothing-here");
    expect(await screen.findByText("That theme isn't here")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /Marketplace/ }).length).toBeGreaterThan(0);
  });
});
