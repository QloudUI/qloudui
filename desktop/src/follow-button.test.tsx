import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { useCommunity } from "./me";

const THEM = "33333333-3333-4333-8333-333333333333";
const setFollow = vi.fn(async () => "");
vi.mock("./community", async (orig) => ({
  ...(await orig<typeof import("./community")>()), connected: () => true, setFollow,
  profileOf: async () => ({ name: "Mara", username: "mara", joined: "2026-01-01", since: "2026-01-01", number: 5, bio: "", avatar: null, cover: null, links: {}, open: true, badges: null, themes: true, discordName: null }),
  peopleOf: async () => ({ yours: false, followers: { n: 0, list: [] }, following: { n: 0, list: [] } }),
  listThemes: async () => [{ id: "44444444-4444-4444-8444-444444444444", name: "Dawn", about: "", file: "f", picture: null, bytes: 1, published_at: "2026-12-01T00:00:00Z", owner: THEM, profiles: { name: "Mara", username: "mara" } }],
}));

beforeAll(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
afterEach(() => { cleanup(); useCommunity.setState({ me: null }); });
const open = async () => { const { routes } = await import("./App"); render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [`/profile?id=${THEM}`] })} />); };

describe("someone else's profile", () => {
  it("lists their themes and Follow calls setFollow, then reads Following", async () => {
    act(() => useCommunity.setState({ me: { id: "me-1", email: "a@b.c", name: "Me", premium: false, joined: "2026-01-01", discord: null }, ready: true }));
    await open();
    expect(await screen.findByText("Dawn")).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "Follow Mara" }));
    expect(setFollow).toHaveBeenCalledWith(THEM, true);
    expect(await screen.findByRole("button", { name: /^Following Mara/ })).toBeTruthy();
  });

  it("asks a signed-out visitor to sign in instead of showing a dead button", async () => {
    act(() => useCommunity.setState({ me: null, ready: true }));
    await open();
    expect((await screen.findByRole("link", { name: "Sign in to follow" })).getAttribute("href")).toBe(`/profile?next=${THEM}`);
    expect(screen.queryByRole("button", { name: "Follow Mara" })).toBeNull();
  });
});
