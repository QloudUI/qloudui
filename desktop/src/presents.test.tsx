import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import type { EarlyBird } from "./community";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const s = vi.hoisted(() => ({ bird: null as object | null, rows: [] as object[], own: { how: "gift" } as object, asked: [] as string[] }));
vi.mock("./community", async (orig) => ({ ...(await orig<typeof import("./community")>()), connected: () => true, pricesNow: async () => ({}), myLibrary: async () => s.rows, planNow: async () => null, myEarlyBird: async () => s.bird, communityOf: async () => [], ownItem: async (k: string) => { s.asked.push(k); return s.own; } }));
import { badgesOf, EARLY_BIRD } from "./badges";
import { useCommunity } from "./community";
import { MyLibrary } from "./my-library";
import { mayTake, useOwned } from "./owned";
import { Presents } from "./presents";
import { isPremiumCursor, PREMIUM_CURSORS } from "./schema/catalogue";

const BIRD: EarlyBird = { number: 7, cursor: "cursor-koi-pond", theme: "attic-rain", opens_at: "2026-12-31T23:00:00Z", given_at: null };
const kept = (item: string, got: string) => ({ item, saved: false, got, got_at: "" });
beforeEach(() => { localStorage.clear(); Object.assign(s, { bird: null, rows: [], own: { how: "gift" }, asked: [] }); useOwned.setState({ who: null, kept: {}, prices: {}, state: "idle" }); useCommunity.setState({ ready: true, me: { id: "sam", name: "Sam", email: "", premium: false } as never }); });
afterEach(cleanup);
const show = async () => { render(<MemoryRouter><Presents /></MemoryRouter>); await act(async () => {}); };

describe("the two presents of someone who came early", () => {
  it("shows nothing to everyone else", async () => { await show(); expect(screen.queryByRole("heading")).toBeNull(); });
  it("lie under a cloud until midnight: what they are isn't said, and there's nothing to press", async () => {
    s.bird = BIRD; await show(); await screen.findByRole("heading", { name: "Your two presents" });
    expect(screen.queryByText("Koi Pond")).toBeNull(); expect(screen.queryByRole("button")).toBeNull(); expect(screen.getAllByText("Under its cloud until midnight")).toHaveLength(2);
  });
  it("open when you press, stay open, and can be used", async () => {
    s.bird = { ...BIRD, given_at: "2026-12-31T23:00:01Z" }; s.rows = [kept("look:cursor-koi-pond", "gift"), kept("theme:attic-rain", "gift")]; await show();
    fireEvent.click(await screen.findByRole("button", { name: "Open them" }));
    expect(screen.getByText("Koi Pond")).toBeTruthy(); expect(screen.getByRole("button", { name: "Use this: Attic Rain" })).toBeTruthy(); expect(screen.queryByRole("button", { name: "Open them" })).toBeNull();
    cleanup(); await show(); await screen.findByText("Koi Pond"); expect(screen.queryByRole("button", { name: "Open them" })).toBeNull();
  });
});

it("both presents are listed in your library", async () => {
  s.rows = [kept("look:cursor-koi-pond", "gift"), kept("theme:attic-rain", "gift")]; render(<MemoryRouter><MyLibrary uploaded={null} n={0} /></MemoryRouter>);
  await waitFor(() => expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Attic Rain", "Koi Pond"])); expect(screen.getByText("Owned 2")).toBeTruthy();
});

describe("a Premium cursor", () => {
  it("there are twenty, and Cat Paw stays free", () => { expect(new Set(PREMIUM_CURSORS).size).toBe(20); expect([isPremiumCursor("cursor-koi-pond"), isPremiumCursor("cursor-cat-paw"), isPremiumCursor("koi-pond")]).toEqual([true, false, false]); });
  it("waits for its price, but a present or one taken before can always be downloaded", async () => {
    expect(await mayTake("Koi Pond", "look:cursor-koi-pond", true)).toMatch(/Premium cursors/); expect(s.asked).toEqual([]);
    useOwned.setState({ kept: {}, state: "idle" }); s.rows = [kept("look:cursor-koi-pond", "gift")]; // the page hasn't read your library yet
    expect(await mayTake("Koi Pond", "look:cursor-koi-pond", true)).toBe(""); expect(s.asked).toEqual(["look:cursor-koi-pond"]);
  });
});

it("the Early bird reward is a badge of its own, not one from Discord", async () => {
  const all = badgesOf({ joined: "2026-12-28", profile: null, themes: [], discord: null, premium: false, rewards: [{ id: "r1", title: EARLY_BIRD, about: "Signed up before QloudUI opened", given_at: "2027-01-01" }] }, false);
  await waitFor(() => expect(all.find((b) => b.id === "early-bird")).toMatchObject({ title: "Early bird", earned: true, on: "2027-01-01" })); expect(all.find((b) => b.id === "early-bird")!.discord).toBeFalsy();
});
