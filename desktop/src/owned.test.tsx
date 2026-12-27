import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  HTMLDialogElement.prototype.close ||= function (this: HTMLDialogElement) { this.dispatchEvent(new Event("close")); }; }); // jsdom has no close()
const s = vi.hoisted(() => ({ rows: [] as object[] | "off" | null, prices: {} as Record<string, number>, own: null as unknown, asked: [] as string[], saves: [] as [string, boolean][], saved: "", got: [] as string[], file: null as Blob | null, plan: null as object | null }));
vi.mock("./community", async (orig) => ({ ...(await orig<typeof import("./community")>()), connected: () => true, pricesNow: async () => s.prices, myLibrary: async () => s.rows, communityOf: async () => [],
  planNow: async () => s.plan, ownItem: async (k: string) => { s.asked.push(k); return s.own; }, saveItem: async (k: string, on: boolean) => { s.saves.push([k, on]); return s.saved; }, wallFile: async (id: string, of: string) => { s.got.push(`${of}/${id}`); return s.file; } }));
import { useCommunity } from "./community";
import { MarketBar } from "./market-bar";
import { MyLibrary } from "./my-library";
import { CANCELLED, keepItem, loadOwned, mayTake, offerOf, useGate, useOwned } from "./owned";
import { usePlan } from "./premium";
import { SignInGate } from "./signin-gate";
import { takeWall, useWalls, type Wall } from "./wall-library";
import { useNote } from "./things";
import { WallLibrary } from "./wall-library-ui";

const wall = (id: string, x: Partial<Wall> = {}): Wall => ({ id, name: `The ${id}`, words: "calm", about: "x", colours: ["#102030"], sha256: "a".repeat(64), group: "Nature", live: "", wide: 3840, focus: .5, ...x });
const PLAN = { cents: 699, currency: "eur", every: "month", vat: true, test: false };
const FOX = wall("fox"), GOLD = wall("gold", { paid: true, words: "shapes 3d", sha256: "b".repeat(64) });
const sam = (premium = false, id = "sam") => act(() => useCommunity.setState({ ready: true, me: { id, name: "Sam", email: "", premium } as never }));
let fetched: string[] = [];
beforeEach(() => {
  Object.assign(s, { rows: [], prices: { "wall:gold": 99 }, own: { how: "free" }, asked: [], saves: [], saved: "", got: [], file: null, plan: null }); fetched = []; usePlan.setState({ plan: null });
  useOwned.setState({ who: null, kept: {}, prices: {}, state: "idle" }); useGate.setState({ what: "", done: null });
  useCommunity.setState({ me: null, ready: true }); useWalls.setState({ walls: [FOX, GOLD], failed: false });
  vi.stubGlobal("fetch", vi.fn(async (u: string) => { fetched.push(u); return new Response("not a picture"); }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const open = async (name: RegExp) => { render(<MemoryRouter><WallLibrary market="" /></MemoryRouter>); fireEvent.click(await screen.findByRole("button", { name })); };

describe("looking and downloading", () => {
  it("a visitor who presses a picture is asked to sign in first, and nothing large is fetched", async () => {
    await open(/^The fox/); await waitFor(() => expect(useGate.getState().what).toBe("see The fox large")); expect(document.querySelector("dialog")).toBeNull(); expect(s.asked).toEqual([]); expect(s.got).toEqual([]);
    act(() => useGate.getState().done!(false)); await act(async () => {}); expect(document.querySelector("dialog")).toBeNull(); expect(fetched.join()).not.toMatch(/mid|\/(fox|gold)\.webp$/);
  });
  it("it opens by itself after signing in, with the large preview from the closed bucket and never the 4K file", async () => {
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:large", revokeObjectURL: () => {} })); s.file = new Blob(["a picture"]);
    await open(/^The gold/); await waitFor(() => expect(useGate.getState().done).toBeTruthy()); sam(); act(() => useGate.getState().done!(true));
    await waitFor(() => expect([...document.querySelectorAll("dialog img")].map((i) => i.getAttribute("src"))).toContain("blob:large")); expect([...s.got].sort()).toEqual(["mid/fox", "mid/gold"]); expect(fetched).toEqual([]); // the tiles show the 1280-wide copies too, each fetched once
  });
  it("Download on a card asks a visitor first too, and fetches from the closed bucket after", async () => {
    await open(/^Download: The fox/); await waitFor(() => expect(useGate.getState().what).toBe("download The fox")); expect(s.got).toEqual([]);
    sam(); act(() => useGate.getState().done!(true)); await waitFor(() => expect(s.got).toEqual(["free/fox"])); expect(s.asked).toEqual(["wall:fox"]);
    fireEvent.click(screen.getByRole("button", { name: "Payment required: The gold" })); await waitFor(() => expect(useNote.getState().title).toMatch(/so The gold can't be bought yet/)); /* in the bar at the bottom */ expect(s.got).toEqual(["free/fox"]); // it has a price, and buying isn't open
  });
  it("what was pressed goes on once someone signs in, and closing the question stops it", async () => {
    render(<SignInGate />); const a = mayTake("Fox", "wall:fox"); await waitFor(() => expect(useGate.getState().done).toBeTruthy()); sam(); expect(await a).toBe(""); expect(s.asked).toEqual(["wall:fox"]);
    expect(useOwned.getState().who).toBe("sam"); expect(sessionStorage.getItem("qd-wanted")).toBeNull();
    useCommunity.setState({ me: null }); const b = mayTake("Fox", "wall:fox"); await waitFor(() => expect(useGate.getState().done).toBeTruthy()); fireEvent.click(screen.getByRole("button", { name: "Close", hidden: true })); expect(await b).toBe(CANCELLED);
  });
  it("once buying is open, a member takes a paid one, and the server still decides", async () => {
    usePlan.setState({ plan: PLAN }); sam(true); s.own = { how: "premium" }; s.file = new Blob(["not it"]); await takeWall(GOLD); expect([s.asked, s.got]).toEqual([["wall:gold"], ["paid/gold"]]);
    s.own = { no: "price", say: "This one is paid." }; expect(await takeWall(GOLD)).toBe("This one is paid."); expect(s.got).toHaveLength(1);
  });
  it("a paid one the server refuses is never fetched", async () => {
    sam(true); expect(await takeWall(GOLD)).toMatch(/^Payments are coming soon/); expect(s.asked).toEqual([]); expect(fetched).toEqual([]); // not even Premium, until buying opens
    useOwned.setState({ kept: { "wall:gold": { item: "wall:gold", saved: false, got: "premium", got_at: "" } } }); s.own = { no: "price", say: "This one is paid." }; expect(await takeWall(GOLD)).toBe("This one is paid."); // one taken before still asks the server
    s.own = { no: "other", say: "The server didn't answer." }; expect(await mayTake("Fox", "wall:fox")).toBe("The server didn't answer."); expect(await mayTake("Glass", "look:glass")).toBe(""); // those files are open
    s.own = { how: "free" }; s.file = new Blob(["not it"]); await takeWall(FOX); expect(s.got).toEqual(["free/fox"]); expect(fetched).toEqual([]); // from the closed bucket, not the website
  });
});

describe("what it costs you", () => {
  const of = (got: string | null, premium: boolean, cents = 99, paid = true) => offerOf({ kept: got ? { k: { item: "k", saved: false, got, got_at: "" } as never } : {}, prices: cents ? { k: cents } : {} }, "k", premium, paid).is;
  it("a price, free with Premium while it lasts, and owned for good", () => {
    expect([of(null, false), of(null, true), of("premium", true), of("premium", false), of("bought", false)]).toEqual(["paid", "paid", "owned", "owned", "owned"]); // nobody is a member while buying isn't open
    usePlan.setState({ plan: PLAN }); expect([of(null, false), of(null, true), of("premium", false)]).toEqual(["paid", "member", "owned"]);
    expect([of(null, false, 0, false), of("free", false, 0, false), of("free", false), of(null, false, 0)]).toEqual(["free", "owned", "paid", "paid"]);
  });
  it("one price for every Premium theme, never for a free thing of that kind", () => {
    const is = (prices: Record<string, number>, paid: boolean) => offerOf({ kept: {}, prices }, "look:glass", false, paid);
    expect([is({ "look:*": 199 }, true), is({ "look:*": 199, "look:glass": 99 }, true), is({ "look:*": 199 }, false)]).toEqual([{ is: "paid", cents: 199 }, { is: "paid", cents: 99 }, { is: "free", cents: 0 }]);
  });
  it("shows its price on the picture, to a member too while buying isn't open, and Owned once taken", async () => {
    render(<MemoryRouter><WallLibrary market="" /></MemoryRouter>); expect(await screen.findByRole("button", { name: "The gold, 4K, $0.99" })).toBeTruthy();
    sam(true); expect(await screen.findByRole("button", { name: "The gold, 4K, $0.99" })).toBeTruthy();
    s.rows = [{ item: "wall:gold", saved: false, got: "premium", got_at: "2026-12-17" }]; await act(loadOwned); sam(false); await act(loadOwned); expect(await screen.findByRole("button", { name: "The gold, 4K, Owned" })).toBeTruthy();
  });
  it("a paid one says Payment required, can be saved for later, and can't be used or downloaded", async () => {
    sam(true); await open(/^The gold/); const d = within(await screen.findByRole("dialog", { hidden: true })), b = (name: string) => d.getByRole<HTMLButtonElement>("button", { name, hidden: true });
    expect(d.queryByRole("button", { name: /^(Use now|Download)/, hidden: true })).toBeNull();
    fireEvent.click(b("Payment required: The gold")); expect(await d.findByText(/so The gold can't be bought yet/)).toBeTruthy(); expect(s.asked).toEqual([]);
    fireEvent.click(b("Save to library")); expect(await screen.findAllByText("The gold is in your library, under Saved.")).toBeTruthy(); expect(s.saves).toEqual([["wall:gold", true]]);
  });
  it("has All, 4K, 3D and Premium, each with how many", async () => {
    render(<MemoryRouter><WallLibrary market="" /></MemoryRouter>); const sorts = (await screen.findAllByRole("radio")).map((r) => r.closest("label")?.textContent ?? ""); expect(sorts).toEqual(expect.arrayContaining(["All 2", "4K 2", "3D 1", "Premium 1"])); expect(sorts.join()).not.toContain("Live");
    fireEvent.click(screen.getByRole("radio", { name: "3D 1" })); expect(screen.queryByRole("button", { name: /^The fox/ })).toBeNull(); expect(screen.getByRole("button", { name: /^The gold/ })).toBeTruthy();
  });
  it("on a profile shows only the free or only the premium ones, with the day each went up", async () => {
    useWalls.setState({ walls: [{ ...FOX, added: "2026-12-17" }, { ...GOLD, added: "2026-12-18" }] });
    const { unmount } = render(<MemoryRouter><WallLibrary market="" paid dated /></MemoryRouter>);
    expect(await screen.findByRole("button", { name: /^The gold/ })).toBeTruthy(); expect(screen.queryByRole("button", { name: /^The fox/ })).toBeNull(); expect(screen.getByText("Posted 18 Dec 2026")).toBeTruthy(); unmount();
    render(<MemoryRouter><WallLibrary market="" paid={false} /></MemoryRouter>);
    expect(await screen.findByRole("button", { name: /^The fox/ })).toBeTruthy(); expect(screen.queryByRole("button", { name: /^The gold/ })).toBeNull(); expect(screen.queryByText(/^Posted/)).toBeNull();
  });
});

describe("coming back from Google's page", () => {
  it("says what you wanted, once", async () => {
    sessionStorage.setItem("qd-wanted", "download The fox"); render(<MemoryRouter><MarketBar /></MemoryRouter>); expect(screen.queryByText(/Press it again/)).toBeNull();
    sam(); expect((await screen.findAllByText(/Now you can download The fox\. Press it again\./)).length).toBeGreaterThan(0); expect(sessionStorage.getItem("qd-wanted")).toBeNull();
  });
});
describe("coming back from Google's page, on Files", () => {
  it("says it at the wallpapers, which have no bar there", async () => {
    sessionStorage.setItem("qd-wanted", "use The fox"); sam(); render(<MemoryRouter><WallLibrary /></MemoryRouter>);
    expect(await screen.findByText("You're signed in. Now you can use The fox. Press it again.")).toBeTruthy(); expect(sessionStorage.getItem("qd-wanted")).toBeNull();
  });
});

describe("a list that was asked for too early", () => {
  it("never takes away what was just downloaded", async () => {
    sam(); const early = loadOwned(); s.rows = [{ item: "wall:fox", saved: false, got: "free", got_at: "2026-12-17" }]; expect(await mayTake("Fox", "wall:fox")).toBe(""); await early;
    await waitFor(() => expect(useOwned.getState().state).toBe("ready")); expect(useOwned.getState().kept["wall:fox"]?.got).toBe("free");
  });
});

describe("your library", () => {
  it("has what you own, what you saved and what you uploaded, apart", async () => {
    sam(); s.rows = [{ item: "wall:fox", saved: false, got: "free", got_at: "2026-12-17" }, { item: "wall:gold", saved: true, got: null, got_at: null }];
    render(<MemoryRouter><MyLibrary n={0} uploaded={<p>my uploads</p>} /></MemoryRouter>);
    expect(await screen.findByRole("radio", { name: "Owned 1" })).toBeTruthy(); expect(screen.getByRole("heading", { name: "The fox" })).toBeTruthy(); expect(screen.queryByRole("heading", { name: "The gold" })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Saved 1" })); const card = screen.getByRole("heading", { name: "The gold" }).closest("li")!; expect(within(card).queryByRole("button", { name: /^(Use|Download) The gold/ })).toBeNull(); expect(within(card).getByRole("button", { name: "Payment required: The gold" })).toBeTruthy();
    fireEvent.click(within(card).getByRole("button", { name: "Take The gold off Saved" })); expect(await screen.findByText("Nothing saved yet")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Uploaded 0" })); expect(screen.getByText("my uploads")).toBeTruthy();
  });
  it("forgets a list that arrives after signing out", async () => {
    sam(); s.rows = [{ item: "wall:fox", saved: false, got: "free", got_at: "2026-12-17" }]; const late = loadOwned(); act(() => useCommunity.setState({ me: null })); await late; expect(useOwned.getState().kept).toEqual({});
  });
  it("goes back when saving fails, and never shows the last person's things", async () => {
    sam(); s.rows = [{ item: "wall:fox", saved: false, got: "free", got_at: "2026-12-17" }]; await loadOwned(); s.saved = "It couldn't be saved. Try again.";
    expect(await keepItem("Gold", "wall:gold", true)).toBe("It couldn't be saved. Try again."); expect(useOwned.getState().kept["wall:gold"]).toBeUndefined(); expect(useOwned.getState().kept["wall:fox"]).toBeTruthy();
    s.rows = null; sam(false, "bo"); expect(useOwned.getState().kept).toEqual({}); await loadOwned(); expect(useOwned.getState().state).toBe("failed");
  });
});
