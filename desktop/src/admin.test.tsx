import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { Numbers } from "./admin-data";

const asked = vi.hoisted(() => { window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} })) as never; return vi.fn(); });
const took = vi.hoisted(() => vi.fn(async (_what: object) => "Taken down."));
vi.mock("./community", async (real) => ({ ...(await real<object>()), startCommunity: () => {}, adminNumbers: asked, adminTakeDown: took }));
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
const asset = (name: string, download_count: number) => ({ name, download_count });
const RELEASES = [
  { tag_name: "app-v0.1.3", published_at: "2026-12-16T18:18:43Z", assets: [asset("latest.json", 99), asset("QloudUI-Mac.app.tar.gz", 50), asset("QloudUI-Mac.dmg", 7), asset("QloudUI-Windows.exe", 8)] },
  { tag_name: "app-v0.1.2", published_at: "2026-12-15T13:50:28Z", assets: [asset("QloudUI-Mac.dmg", 5)] }, { tag_name: "something-else", published_at: "2026-12-01T00:00:00Z", assets: [asset("QloudUI-Mac.dmg", 1000)] },
];
const github = vi.fn();
beforeEach(() => { asked.mockReset().mockResolvedValue(N); github.mockReset().mockImplementation(async () => Response.json(RELEASES)); vi.stubGlobal("fetch", github); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); sessionStorage.clear(); useCommunity.setState({ me: null, ready: true }); });

describe("who gets to the admin page", () => {
  it("for everyone else its address goes to the Dashboard, a made-up one says it isn't here, and neither asks the server", async () => {
    for (const [me, ready] of [[null, true], [ME, true], [null, false]] as const) for (const at of ["/admin", "/no-such-page"]) { // the last: the sign-in isn't known yet
      const { router } = open(at, me, ready);
      if (at === "/admin") { // sent to the Dashboard, so nothing says the page exists
        expect(await screen.findByRole("heading", { level: 1, name: "Dashboard" })).toBeTruthy();
        expect(router.state.location.pathname).toBe("/dashboard");
      } else expect(await screen.findByRole("heading", { level: 1, name: "This page isn't here" })).toBeTruthy(); // the same words a made-up address gets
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

  it("shows where visitors came from, on what, and counts opening the app only from the day that was counted", async () => {
    asked.mockResolvedValue({ ...N, site: { "2026-12-15": [10, 0, 1, null], "2026-12-16": [60, 6, 3, 30] }, split: [
      ["2026-12", "source", "reddit", 20, 5], ["2026-12", "source", "tiktok", 35, 1], ["2026-12", "source", "direct", 4, 0], ["2026-12", "source", "reddit", 1, 0], ["2026-11", "source", "github", 9, 0],
      ["2026-12", "device", "windows", 40, 0], ["2026-12", "device", "iphone", 20, 0], ["2026-12", "country", "IT", 59, 0], ["2026-12", "country", "XX", 1, 0], ["2026-12", "hour", "18", 50, 0], ["2026-12", "hour", "9", 10, 0]] });
    await admin();
    const web = within(screen.getByRole("region", { name: "Website" })), rows = (name: string) => within(web.getByRole("region", { name })).getAllByRole("row").slice(1).map((r) => r.textContent);
    expect(web.getByRole("tab", { name: /Opened the app ?30 ?Counted since 16 Dec/ })).toBeTruthy();
    expect(rows("Where they come from")).toEqual(["TikTok351", "Reddit215", "Direct or unknown40"]);
    expect([rows("Devices"), rows("Countries")]).toEqual([["Windows4067%", "iPhone2033%"], ["Italy5998%", "Unknown12%"]]);
    expect(within(web.getByRole("region", { name: "What stands out" })).getAllByRole("listitem").map((x) => x.textContent)).toEqual([
      "Of every 100 visitors, 50 opened the app and 10 made an account.", "Of the channels with a name, Reddit brought the most accounts: 5 from 21 visitors. TikTok sent more people, 35, and 1 of them made one.",
      "The busiest three hours were 17:00 to 20:00, with 83% of visitors.", "At least 33% came on a phone or tablet, where the desktop app can't be installed."]);
    const hours = web.getByRole("group", { name: /^Bar chart\. Visitors by hour of the day, December 2026/ });
    fireEvent.keyDown(hours, { key: "End" });
    expect(within(hours).getByRole("status").textContent).toBe("23:00 to 00:00: 0 visitors");
    fireEvent.click(screen.getByRole("radio", { name: "12 months" }));
    expect(rows("Where they come from")[2]).toBe("GitHub90");
  });

  it("makes a link for each place, and says it when the browser won't copy", async () => {
    asked.mockResolvedValue({ ...N, site: { "2026-12-16": [1, 0, 0, 0] }, split: [] });
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValue(new Error("no"));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    await admin();
    expect(screen.getByText(/^Too few visitors in this time to say anything fair/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Links to share"), { target: { value: "tiktok" } });
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(await screen.findByText("Link copied.")).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith("https://qloudui.com/?from=tiktok");
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(await screen.findByText("Couldn't copy it. Select the link and copy it yourself.")).toBeTruthy();
  });

  it("shows the app's downloads by version, without the updater's files, and says it when GitHub doesn't answer", async () => {
    await admin();
    const panel = within(screen.getByRole("region", { name: "Desktop app downloads" }));
    expect(await panel.findByText("20 since 15 December 2026: 8 for Windows and 12 for Mac.")).toBeTruthy();
    expect(panel.getAllByRole("row").slice(1).map((r) => r.textContent)).toEqual(["0.1.316 December 202687", "0.1.215 December 202605"]);
    cleanup();
    for (const odd of [new Response("", { status: 403 }), Response.json({ message: "not a list" })]) {
      github.mockResolvedValue(odd);
      await admin();
      expect(await screen.findByText("GitHub didn't give the download counts just now. Refresh to try again.")).toBeTruthy();
      cleanup();
    }
  });

  it("links every social account it knows, and says what each needs to update by itself", async () => {
    await admin();
    fireEvent.click(screen.getByRole("button", { name: "Pinterest" }));
    const one = within(screen.getByRole("region", { name: "Pinterest" }));
    expect(one.getByRole("link", { name: /qloudui/ }).getAttribute("href")).toBe("https://pinterest.com/qloudui");
    expect(one.getByText("Pinterest can't be read automatically yet, so type today's numbers here.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "YouTube" }));
    expect(screen.getByText("YouTube can update by itself with a free YouTube key. Until then, type today's numbers.")).toBeTruthy();
  });

  it("shows who has Premium and until when, and says it when someone's ended", async () => {
    await admin();
    const rows = within(screen.getByRole("region", { name: "Premium members" })).getAllByRole("row").map((r) => r.textContent);
    expect(rows[1]).toMatch(/^ada1 January 2099[\d,]+ days$/);
    expect(rows[2]).toBe("No profile yet1 December 2026Ended");
  });

  it("shows what Premium cost against the cap and the reports still open, with a link to each theme, and says so when the migration hasn't run", async () => {
    asked.mockResolvedValue({ ...N, ai: { today: 1.5, messages_today: 3, month: 9.25, top: [{ name: "ada", usd: 4.1, messages: 40 }], cap: { day: 10, memberDay: 60, memberMonth: 15 } }, reports: [{ theme: "t-1", name: "Sunset", reports: 2, reasons: ["copied", "harmful"], last: "2026-12-16T09:00:00Z", note: "looks stolen" }] });
    await admin();
    expect(within(screen.getByRole("region", { name: "Premium chat cost" })).getByText(/\$1\.50 today of the \$10\.00 cap, 3 answers\. \$9\.25 in the last 31 days\./)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Set or check the limit" }).parentElement!.textContent).toContain("$50.00"); // the second stop, in the account that owns the key
    const row = within(screen.getByRole("region", { name: "Open reports" })).getAllByRole("row")[1];
    expect(row.textContent).toMatch(/^Sunsetcopies someone's work, harmful2/);
    expect(within(row).getByRole("link", { name: "Sunset" }).getAttribute("href")).toMatch(/\/market\/theme\/t-1$/);
    cleanup(); asked.mockResolvedValue(N);
    await admin();
    expect(screen.getByText(/Not counted yet: run the Premium ledger migration/)).toBeTruthy();
  });

  it("takes a reported theme down with the reason its maker reads, then reads the numbers again", async () => {
    took.mockClear();
    asked.mockResolvedValue({ ...N, reports: [{ theme: "t-1", name: "Sunset", reports: 1, reasons: ["copied"], last: "2026-12-16T09:00:00Z", note: null }] });
    await admin();
    const panel = within(screen.getByRole("region", { name: "Open reports" }));
    fireEvent.click(panel.getByRole("button", { name: "Take down Sunset" }));
    const go = panel.getByRole("button", { name: "Take it down" });
    fireEvent.change(panel.getByLabelText("Why, in words its maker reads"), { target: { value: "  It copies a game's artwork. " } });
    const before = asked.mock.calls.length;
    await act(async () => { fireEvent.submit(go.closest("form")!); });
    expect(took.mock.calls).toEqual([[{ takeDown: { theme: "t-1", why: "It copies a game's artwork." } }]]);
    expect(panel.getByText("Taken down.")).toBeTruthy();
    expect(asked.mock.calls.length).toBe(before + 1);
  });

  it("shows reported people, reviews and answers as text, and removes a photo only after a yes", async () => {
    took.mockClear();
    const flag = { at: null, reports: 1, reasons: ["harmful"], last: "2026-12-16T09:00:00Z", note: null };
    asked.mockResolvedValue({ ...N, flags: [{ ...flag, kind: "answer", id: "a", title: "Make it <b>red</b>", text: "Something nasty." }, { ...flag, kind: "person", id: "p", at: "p", title: "Mara", text: "Hi", note: "Not Mara" }, { ...flag, kind: "review", id: "r", at: "t-1", title: "Sunset", text: "Rude words." }] });
    await admin();
    const panel = within(screen.getByRole("region", { name: "Reported people, reviews and answers" }));
    expect(panel.getByText("Asked: Make it <b>red</b>")).toBeTruthy(); // what people typed is never read as a page
    expect(panel.getByRole("link", { name: "Mara" }).getAttribute("href")).toMatch(/\/profile\?id=p$/);
    expect(panel.getByRole("link", { name: "Sunset" }).getAttribute("href")).toMatch(/\/market\/theme\/t-1$/);
    const yes = vi.fn(() => false); vi.stubGlobal("confirm", yes);
    fireEvent.click(panel.getByRole("button", { name: "Remove photo of Mara" }));
    expect(took).not.toHaveBeenCalled();
    yes.mockReturnValue(true);
    await act(async () => { fireEvent.click(panel.getByRole("button", { name: "Remove photo of Mara" })); });
    expect(took).toHaveBeenCalledWith({ clearPicture: { who: "p", part: "avatar" } });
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
