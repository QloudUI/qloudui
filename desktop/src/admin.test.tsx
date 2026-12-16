import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { Numbers } from "./admin-data";

const asked = vi.hoisted(() => { window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} })) as never; return vi.fn(); });
vi.mock("./community", async (real) => ({ ...(await real<object>()), startCommunity: () => {}, adminNumbers: asked }));
import { createMemoryRouter, RouterProvider } from "react-router";
import { routes } from "./App";
import { byId, MODULES } from "./modules";
import { useCommunity, type Me } from "./me";

const ME: Me = { id: "u1", email: "sam@example.com", name: "Sam", premium: false, joined: "2026-12-10T09:00:00Z", discord: null };
const N: Numbers = {
  today: "2026-12-16", accounts: 5, joined: { "2026-11-20": 1, "2026-12-11": 3, "2026-12-13": 1 }, themes: 1, premium: [{ name: "ada", until: "2099-01-01T09:00:00Z" }, { name: null, until: "2026-12-01T09:00:00Z" }],
  readings: [
    { day: "2026-11-30", name: "discord", people: 3, posts: null, typed: false }, { day: "2026-12-16", name: "discord", people: 5, posts: null, typed: false },
    { day: "2026-12-16", name: "active", people: 4, posts: null, typed: false }, { day: "2026-12-16", name: "premium", people: 1, posts: null, typed: false }, { day: "2026-12-16", name: "bluesky", people: 0, posts: 0, typed: false },
  ],
  live: ["bluesky", "discord"], silent: [],
};
const open = (at: string, me: Me | null, ready = true) => {
  useCommunity.setState({ me, ready });
  const router = createMemoryRouter(routes, { initialEntries: [at] });
  return { router, ...render(<RouterProvider router={router} />) };
};
beforeEach(() => { asked.mockReset().mockResolvedValue(N); });
afterEach(() => { cleanup(); sessionStorage.clear(); useCommunity.setState({ me: null, ready: true }); });

describe("who gets to the admin page", () => {
  it("for everyone else its address does what a made-up one does, and asks the server nothing", async () => {
    for (const [me, ready] of [[null, true], [ME, true], [null, false]] as const) for (const at of ["/admin", "/no-such-page"]) { // the last: the sign-in isn't known yet
      const { router } = open(at, me, ready);
      expect(await screen.findByRole("heading", { level: 1, name: "Dashboard" })).toBeTruthy();
      expect(router.state.location.pathname).toBe("/dashboard");
      expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
      cleanup();
    }
    expect(asked).not.toHaveBeenCalled();
    expect([byId("admin"), MODULES.some((m) => m.name === "Admin")]).toEqual([undefined, false]); // so search, the guide and the chat can't name it
  });

  it("an admin who reloads the page stays on it while the sign-in is read", async () => {
    open("/admin", { ...ME, admin: true });
    await screen.findByRole("heading", { level: 1, name: "Admin" });
    cleanup();
    const { router } = open("/admin", null, false);
    expect(router.state.location.pathname).toBe("/admin");
    act(() => useCommunity.setState({ me: { ...ME, admin: true }, ready: true }));
    expect(await screen.findByRole("heading", { level: 1, name: "Admin" })).toBeTruthy();
  });

  it("an admin has it in the sidebar, and signing out leaves it at once", async () => {
    const { router } = open("/admin", { ...ME, admin: true });
    expect(await screen.findByRole("heading", { level: 1, name: "Admin" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Admin" }).getAttribute("href")).toBe("/admin");
    expect(await screen.findByText(/^5 accounts on 16 December 2026/)).toBeTruthy();
    act(() => useCommunity.setState({ me: null }));
    expect(await screen.findByRole("heading", { level: 1, name: "Dashboard" })).toBeTruthy();
    expect([router.state.location.pathname, screen.queryByRole("link", { name: "Admin" })]).toEqual(["/dashboard", null]);
  });
});

describe("the admin page", () => {
  const admin = async () => { open("/admin", { ...ME, admin: true }); await screen.findByRole("tablist", { name: "Numbers" }); };

  it("compares with last month, and each number opens its own chart", async () => {
    await admin();
    expect(screen.getByRole("tab", { name: /New accounts ?4 ?\+4 ?vs 1–16 November/ })).toBeTruthy(); // the one from 20 November came later in the month
    const discord = screen.getByRole("tab", { name: /Discord ?5 ?\+2 ?since 30 Nov/ });
    fireEvent.click(discord);
    const chart = screen.getByRole("group", { name: /^Bar chart\. Discord, each day of December 2026/ });
    fireEvent.keyDown(chart, { key: "Home" });
    expect(within(chart).getByRole("status").textContent).toBe("1 December: 3 members. 1 November: not counted");
    fireEvent.click(screen.getByRole("radio", { name: "12 months" }));
    fireEvent.keyDown(screen.getByRole("group", { name: /^Bar chart\. Discord, the last 12 months/ }), { key: "End" });
    expect(within(screen.getByRole("group", { name: /^Bar chart\. Discord, the last/ })).getByRole("status").textContent).toBe("December 2026 so far: 5 members");
  });

  it("shows the website's visitors, and compares only with days that were counted", async () => {
    asked.mockResolvedValue({ ...N, site: { "2026-12-15": [10, 0, 1], "2026-12-16": [12, 1, 3] } });
    await admin();
    const web = within(screen.getByRole("region", { name: "Website" }));
    expect(web.getByText("12 people on qloudui.com today: 1 made an account, 3 signed in to one they had and 8 left without one.")).toBeTruthy();
    expect(web.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Visitors22Counted since 15 Dec", "Made an account1Counted since 15 Dec", "Signed in4Counted since 15 Dec", "No account17Counted since 15 Dec"]);
    const chart = web.getByRole("group", { name: /^Bar chart\. Visitors, each day of December 2026/ });
    fireEvent.keyDown(chart, { key: "Home" });
    expect(within(chart).getByRole("status").textContent).toBe("1 December: not counted. 1 November: not counted");
  });

  it("says there are no visits yet, and compares with last month once all of it was counted", async () => {
    await admin();
    expect(within(screen.getByRole("region", { name: "Website" })).getByText("No visits to qloudui.com counted yet.")).toBeTruthy();
    cleanup();
    asked.mockResolvedValue({ ...N, site: { "2026-10-30": [1, 0, 0], "2026-11-03": [5, 0, 0], "2026-11-20": [9, 0, 0], "2026-12-03": [7, 0, 0] } });
    await admin();
    expect(screen.getByRole("tab", { name: /Visitors ?7 ?\+2 ?vs 1–16 November/ })).toBeTruthy();
    expect(screen.getByText("No one on qloudui.com yet today.")).toBeTruthy();
  });

  it("shows who has Premium and until when, and says it when someone's ended", async () => {
    await admin();
    const rows = within(screen.getByRole("region", { name: "Premium members" })).getAllByRole("row").map((r) => r.textContent);
    expect(rows[1]).toMatch(/^ada1 January 2099[\d,]+ days$/);
    expect(rows[2]).toBe("No profile yet1 December 2026Ended");
  });

  it("takes typed numbers for an account that can't be read, and only whole ones", async () => {
    await admin();
    fireEvent.click(screen.getByRole("button", { name: "Reddit" }));
    const reddit = within(screen.getByRole("region", { name: "Reddit" })), save = () => fireEvent.click(reddit.getByRole("button", { name: "Save" }));
    save();
    expect(reddit.getByText("Type at least one number.")).toBeTruthy();
    fireEvent.change(reddit.getByLabelText("Followers"), { target: { value: "1e3" } });
    save();
    expect(reddit.getByText("Use whole numbers, 0 or more.")).toBeTruthy();
    expect(asked).toHaveBeenCalledTimes(1);
    asked.mockResolvedValue({ ...N, readings: [...N.readings, { day: "2026-12-16", name: "reddit", people: 12, posts: null, typed: true }] });
    fireEvent.change(reddit.getByLabelText("Followers"), { target: { value: "12" } });
    save();
    expect(await reddit.findByText("Typed today.")).toBeTruthy();
    expect(asked).toHaveBeenLastCalledWith({ name: "reddit", people: 12, posts: null });
    expect(reddit.getByText("Saved for today.")).toBeTruthy();
  });

  it("says what went wrong, and a failed refresh keeps the numbers on screen", async () => {
    asked.mockResolvedValue("The numbers couldn't be read. Try again in a minute.");
    open("/admin", { ...ME, admin: true });
    expect(await screen.findByText("The numbers couldn't be read. Try again in a minute.")).toBeTruthy();
    asked.mockResolvedValue(N);
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    await screen.findByRole("tablist", { name: "Numbers" });
    asked.mockResolvedValue("You're offline.");
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(await screen.findByText("You're offline.")).toBeTruthy();
    expect(screen.getByRole("tablist", { name: "Numbers" })).toBeTruthy();
  });
});
