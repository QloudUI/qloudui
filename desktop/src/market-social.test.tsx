import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import type { Listed, Review } from "./community";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const ID = "11111111-1111-4111-8111-111111111111", ADA = "22222222-2222-4222-8222-222222222222", BO = "33333333-3333-4333-8333-333333333333";
const theme = (more: Partial<Listed> = {}): Listed => ({ id: ID, name: "Night", about: "Dark.", file: "x/y.crackedui", picture: null, bytes: 10, published_at: "2026-12-01T12:00:00Z", owner: ADA, profiles: { name: "Ada", username: "ada" },
  parts: ["dock", "cursor", "future"], platforms: ["windows", "macos"], category: "calm", version: "1.2.0", format: 7, note: "A new dock.", release: 2, updated_at: "2026-12-10T12:00:00Z", saves: 3, installs: 1200, reviews: 1, stars: 4, ...more });
const review = (more: Partial<Review> = {}): Review => ({ id: "r1", stars: 4, words: "Quiet.", at: "2026-12-05T12:00:00Z", hidden: null, yours: false, by: { id: BO, name: "Bo", username: "bo" }, ...more });
// a stand-in for the server: what it holds, and what it was asked to do
const s = { theme: theme(), list: [] as Listed[], own: [] as Listed[], mine: { saved: false, installed: false } as { saved: boolean; installed: boolean } | null, reviews: [] as Review[] | null, no: "", down: false };
const did: unknown[][] = [];
vi.mock("./community", async (orig) => ({ ...(await orig<typeof import("./community")>()), connected: () => true, themeOf: async () => s.theme, mineWith: async () => s.mine, reviewsOf: async () => (s.down ? "The reviews couldn't be loaded." : s.reviews),
  versionsOf: async () => [{ release: 1, version: "1.0.0", note: "", made_at: "2026-12-01T12:00:00Z" }],
  listThemes: async (owner?: string, have: Listed[] = [], by?: object) => { if (!owner) did.push(["list", have.length, by]); return owner ? s.own : s.list; },
  submit: async (_t: unknown, about: string, more: object) => { did.push(["publish", about, more]); return { state: "published", say: "Harbour Desk passed the check.", problems: [] }; }, mySubmissions: async () => [], peopleOf: async () => null,
  install: async () => { // lands in your themes, as the real one does
    s.mine = { saved: false, installed: true };
    const [{ useLibrary }, { templateById }] = await Promise.all([import("./library"), import("./theme-state")]), t = structuredClone(templateById("study-os")); t.metadata.id = "night";
    useLibrary.getState().replaceAll([{ id: "night", baseId: "study-os", savedAt: 1, theme: t, versions: [], from: { id: s.theme.id, by: "@ada", owner: s.theme.owner } }]);
    return { ok: true, id: "x", say: "" }; },
  setSave: async (_id: string, on: boolean) => { did.push(["save", on]); return s.no; },
  saveReview: async (_id: string, stars: number, words: string) => { did.push(["review", stars, words]); if (!s.no) s.reviews = [review({ stars, words, yours: true })]; return s.no; },
  removeReview: async () => { did.push(["remove"]); s.reviews = []; return ""; }, reportReview: async (id: string) => { did.push(["report", id]); return "Reported. QloudUI will look at it."; } }));

beforeEach(() => { localStorage.setItem("crackedui.welcome", "done"); Object.assign(s, { theme: theme(), list: [theme()], own: [], mine: { saved: false, installed: false }, reviews: [], no: "", down: false }); did.length = 0; });
afterEach(async () => { cleanup(); (await import("./library")).useLibrary.getState().replaceAll([]); });
const as = async (id: string | null) => (await import("./community")).useCommunity.setState({ ready: true, me: id ? ({ id, name: "Me", email: "me@example.com", joined: "2026-12-01", discord: null, premium: false } as never) : null });
const open = async (to: string) => { const { routes } = await import("./App"); render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [to] })} />); };
const page = async () => { await open(`/market/theme/${ID}`); await screen.findByRole("heading", { level: 2, name: "Night" }); };

describe("what a theme's page says about it", () => {
  it("names each part it changes with how, who it's for, its version and what's new, and leaves out a part it doesn't know", async () => {
    await as(null); await page();
    const box = screen.getByRole("heading", { name: "What it changes" }).closest("section")!;
    expect(within(box).getAllByRole("listitem").slice(0, 2).map((x) => x.textContent)).toEqual([expect.stringMatching(/^Dock.+/), expect.stringMatching(/^Cursor.+/)]);
    for (const x of ["Windows and Mac", "Calm", "1.2.0", "1,200 accounts", "3 accounts"]) expect(within(box).getByText(x)).toBeTruthy();
    expect(box.textContent).toContain("New in this version: A new dock.");
    expect(box.textContent).not.toContain("future");
    expect(await within(box).findByText("Earlier versions")).toBeTruthy();
  });

  it("says only what it knows about a theme from before", async () => {
    s.theme = { id: ID, name: "Night", about: "", file: "x", picture: null, bytes: 1, published_at: "2026-12-01T12:00:00Z", owner: ADA, profiles: { name: "Ada" } }; s.mine = null; s.reviews = null;
    await as(BO); await page();
    expect(screen.queryByText(/part by part/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Reviews" })).toBeNull();
    expect(screen.getByRole("button", { name: "Get Night" })).toBeTruthy();
  });

  it("doesn't offer a theme made with a newer app", async () => {
    s.theme = theme({ format: 99 }); await as(null); await page();
    expect((screen.getByRole("button", { name: "Get Night" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/Update QloudUI, then get it/)).toBeTruthy();
  });
});

describe("saving a theme", () => {
  it("saves and unsaves at once, and goes back when the server says no", async () => {
    await as(BO); await page();
    fireEvent.click(await screen.findByRole("button", { name: "Save" }));
    expect((await screen.findByRole("button", { name: "Saved" })).getAttribute("aria-pressed")).toBe("true");
    expect(await screen.findAllByText(/^Night is in your library, under Saved/)).toHaveLength(2); // on screen, and said to a screen reader
    s.no = "It couldn't be saved. Try again.";
    fireEvent.click(screen.getByRole("button", { name: "Saved" }));
    expect(await screen.findAllByText(s.no)).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Saved" })).toBeTruthy();
    expect(did).toEqual([["save", true], ["save", false]]);
  });

  it("asks to sign in when you're signed out, then saves it by itself, and isn't there on your own theme", async () => {
    await as(null); await page();
    fireEvent.click(screen.getByRole("button", { name: "Save" })); expect(await screen.findByText(/^Anyone can look around\. To save Night, sign in/, undefined, { timeout: 8000 })).toBeTruthy(); expect(did).toEqual([]);
    await as(BO); await waitFor(() => expect(did).toEqual([["save", true]]));
    cleanup(); await as(ADA); await page();
    expect(screen.queryByRole("button", { name: /^Saved?$/ })).toBeNull();
    expect(screen.getByRole("link", { name: "publish an update" }).getAttribute("href")).toBe(`/market/publish?over=${ID}`);
  });
});

describe("reviews", () => {
  it("opens the form once you've installed it, needs stars, and shows your review", async () => {
    await as(BO); await page();
    expect(await screen.findByText("Get it to write a review.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Get Night" }));
    const post = await screen.findByRole("button", { name: "Post review" });
    fireEvent.submit(post.closest("form")!);
    expect(did).toEqual([]);
    fireEvent.click(screen.getByRole("radio", { name: "3 stars" }));
    fireEvent.change(screen.getByLabelText(/What should others know/), { target: { value: "Fine." } });
    fireEvent.submit(post.closest("form")!);
    expect(await screen.findByText("Your review is up.")).toBeTruthy();
    expect(did).toEqual([["review", 3, "Fine."]]);
    expect(await screen.findByText(/3 out of 5, from 1 review$/)).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "Remove" }));
    expect(await screen.findByText("No one has reviewed it yet.")).toBeTruthy();
  });

  it("keeps what you wrote when it can't be saved", async () => {
    s.mine = { saved: false, installed: true }; s.no = "You've written 20 reviews today. Try again tomorrow.";
    await as(BO); await page();
    fireEvent.click(await screen.findByRole("radio", { name: "5 stars" }));
    fireEvent.change(screen.getByLabelText(/What should others know/), { target: { value: "Long thought." } });
    fireEvent.submit(screen.getByRole("button", { name: "Post review" }).closest("form")!);
    expect(await screen.findByText(s.no)).toBeTruthy();
    expect((screen.getByLabelText(/What should others know/) as HTMLTextAreaElement).value).toBe("Long thought.");
  });

  it("keeps what you wrote when the connection is gone altogether", async () => {
    s.mine = { saved: false, installed: true }; s.no = "You're offline.";
    await as(BO); await page();
    fireEvent.click(await screen.findByRole("radio", { name: "5 stars" }));
    fireEvent.change(screen.getByLabelText(/What should others know/), { target: { value: "Long thought." } });
    s.down = true;
    fireEvent.submit(screen.getByRole("button", { name: "Post review" }).closest("form")!);
    expect(await screen.findByText("You're offline.")).toBeTruthy();
    expect((screen.getByLabelText(/What should others know/) as HTMLTextAreaElement).value).toBe("Long thought.");
  });

  it("names people who can be found, and reports someone else's review", async () => {
    s.reviews = [review(), review({ id: "r2", by: null, stars: 1, words: "No." })];
    await as(ADA); await page();
    expect((await screen.findByRole("link", { name: "@bo" })).getAttribute("href")).toBe(`/profile?id=${BO}`);
    expect(screen.getByText("Someone with a hidden profile")).toBeTruthy();
    expect(screen.getByText(/2.5 out of 5, from 2 reviews/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Post review" })).toBeNull(); // not on your own theme
    fireEvent.click(screen.getByRole("button", { name: "Report the review by @bo" }));
    expect(await screen.findByText("Reported. QloudUI will look at it.")).toBeTruthy();
    expect(did).toEqual([["report", "r1"]]);
  });

  it("tells you why yours was taken off, and doesn't count it", async () => {
    s.mine = { saved: false, installed: true }; s.reviews = [review({ yours: true, hidden: "It insults someone." })];
    await as(BO); await page();
    expect(await screen.findByText(/took your review off.*It insults someone/)).toBeTruthy();
    expect(screen.getByText("No one has reviewed it yet.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
  });
});

describe("the Marketplace's filters and updates", () => {
  const lists = () => did.filter((x) => x[0] === "list").map((x) => x[2]);
  it("asks the server again for what you pick, and clears", async () => {
    await as(BO); await open("/market?kind=community");
    fireEvent.change(await screen.findByLabelText("Made for"), { target: { value: "mac" } });
    await waitFor(() => expect(lists().pop()).toMatchObject({ os: "mac", sort: "newest" }));
    s.list = [];
    fireEvent.change(screen.getByLabelText("Changes the"), { target: { value: "dock" } });
    expect(await screen.findByText("Nothing matches these filters")).toBeTruthy();
    expect(lists().pop()).toMatchObject({ os: "mac", part: "dock" });
    fireEvent.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);
    await waitFor(() => expect(screen.queryByText("Nothing matches these filters")).toBeNull());
    fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "saved" } });
    expect(await screen.findByText("Nothing saved yet")).toBeTruthy();
  });

  it("offers Saved by you only when you're signed in, and no filters on a server that can't do them", async () => {
    await as(null); await open("/market?kind=community");
    expect(within(await screen.findByLabelText("Sort by")).queryByRole("option", { name: "Saved by you" })).toBeNull();
    cleanup(); s.list = [{ ...theme(), release: undefined }]; await open("/market?kind=community");
    await screen.findByRole("button", { name: "Get Night" });
    expect(screen.queryByLabelText("Sort by")).toBeNull();
  });

  it("updates something of yours in its place, starting from what its page says now", async () => {
    const [{ useLibrary }, { templateById }] = await Promise.all([import("./library"), import("./theme-state")]), t = structuredClone(templateById("study-os")); t.metadata.id = "mine"; t.metadata.name = "Night";
    useLibrary.getState().replaceAll([{ id: "mine", baseId: "study-os", savedAt: 1, theme: t, versions: [] }]);
    s.own = [theme({ owner: ADA })]; await as(ADA); await open(`/market/publish?over=${ID}`);
    expect((await screen.findByLabelText("Publish it as") as HTMLSelectElement).value).toBe(ID);
    await waitFor(() => expect((screen.getByLabelText(/One line about it/) as HTMLTextAreaElement).value).toBe("Dark."));
    expect(screen.getByText(/page, link, reviews and numbers stay/)).toBeTruthy();
    expect((screen.getByRole("radio", { checked: true }) as HTMLInputElement).value).toBe("mine"); // yours of the same name, not the theme that happens to be open
    fireEvent.change(screen.getByLabelText(/What's new in it/), { target: { value: "Bigger dock." } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Submit for the check" }));
    await waitFor(() => expect(did.find((x) => x[0] === "publish")).toEqual(["publish", "Dark.", { category: "calm", note: "Bigger dock.", over: s.own[0] }]));
  });
});

describe("a maker's numbers", () => {
  it("adds up what the server counted, and says nothing on a server that doesn't count", async () => {
    const { MyNumbers } = await import("./reviews"), { MemoryRouter } = await import("react-router");
    const at = (list: Listed[]) => render(<MemoryRouter><MyNumbers list={list} /></MemoryRouter>);
    at([theme(), theme({ id: BO, name: "Dawn", installs: 8, saves: 0, reviews: 0, stars: 0, release: 1 })]);
    expect(screen.getAllByRole("row").map((r) => [...r.children].map((c) => c.textContent))).toEqual([["Name", "Downloads", "Saves", "Rating", "Updates"], ["Night", "1200", "3", "4 (1)", "1"], ["Dawn", "8", "0", "None yet", "0"], ["All of them", "1208", "3", "4 (1)", "1"]]);
    cleanup(); at([theme({ release: undefined })]);
    expect(screen.queryByRole("table")).toBeNull();
  });
});
