import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const s = vi.hoisted(() => ({ plan: null as object | null, page: {} as object, asked: [] as unknown[][], sub: null as object | null, reads: 0, onRead: () => {}, tauri: false, opened: [] as unknown[], used: null as object | null }));
vi.mock("./community", async (orig) => ({ ...(await orig<typeof import("./community")>()), connected: () => true, planNow: async () => s.plan, mySubscription: async () => s.sub, premiumUsed: async () => s.used,
  payPage: async (...a: unknown[]) => { s.asked.push(a); return s.page; }, readMe: async () => { s.reads++; s.onRead(); } }));
vi.mock("@tauri-apps/api/core", async (orig) => ({ ...(await orig<object>()), isTauri: () => s.tauri, invoke: async (_: string, a: unknown) => { s.opened.push(a); } }));
import { useCommunity } from "./community";
import { useGate } from "./me";
import { getPremium, premiumOn } from "./pay";
import { premiumAnswer, usePlan } from "./premium";
import { PremiumThemes } from "./premium-themes";
import { MyPremium, PaidNote, Subscribe } from "./subscribe";
import { useDraft } from "./theme-state";
import { PREMIUM_TEMPLATES } from "./schema/theme";

const PLAN = { cents: 699, currency: "eur", every: "month", vat: true, test: false }, STRIPE = "https://checkout.stripe.com/c/pay/cs_test_1";
const sam = (premium = false) => act(() => useCommunity.setState({ ready: true, me: { id: "sam", name: "Sam", email: "", premium } as never }));
const assign = vi.fn();
beforeEach(() => {
  Object.assign(s, { plan: null, page: { url: STRIPE }, asked: [], sub: null, reads: 0, onRead: () => {}, tauri: false, opened: [], used: null }); assign.mockReset();
  usePlan.setState({ plan: null }); useCommunity.setState({ me: null, ready: true }); useGate.setState({ what: "", done: null });
  const { href, origin, pathname, search, hash } = location; vi.stubGlobal("location", { href, origin, pathname, search, hash, assign });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });
const show = (x: React.ReactNode) => render(<MemoryRouter>{x}</MemoryRouter>);
const text = () => document.body.textContent;

describe("subscribing", () => {
  it("offers nothing to press while buying isn't open", async () => {
    sam(); show(<Subscribe ready />); expect(await screen.findByText("Subscriptions aren't open yet.")).toBeTruthy(); expect(screen.queryByRole("button")).toBeNull();
    expect(await getPremium("The gold")).toMatch(/^Payments are coming soon/); expect(s.asked).toEqual([]);
  });
  it("says the price, that it renews and how to stop, before the button that goes to Stripe", async () => {
    usePlan.setState({ plan: PLAN }); sam(); show(<Subscribe ready />);
    expect(text()).toContain("€6.99 a month, VAT included. It renews by itself until you cancel"); expect(text()).not.toContain("test");
    const b = screen.getByRole("button", { name: "Subscribe" }); fireEvent.click(b); fireEvent.click(b); // an impatient second press
    await waitFor(() => expect(assign).toHaveBeenCalledWith(STRIPE)); expect(s.asked).toEqual([["start", undefined]]);
  });
  it("without an account it shows the price and no button, and says when it's only a test", () => {
    usePlan.setState({ plan: { ...PLAN, test: true, vat: false } }); show(<Subscribe ready={false} />);
    expect(text()).toContain("€6.99 a month, plus VAT"); expect(text()).toContain("no real money moves"); expect(screen.queryByRole("button")).toBeNull();
  });
  it("asks a visitor to sign in first, and stops when they don't", async () => {
    usePlan.setState({ plan: PLAN });
    const no = getPremium("The gold"); await waitFor(() => expect(useGate.getState().what).toBe("get Qloudy Premium")); useGate.getState().done!(false);
    expect(await no).toBe("Premium takes a free account first. Nothing was charged."); expect(s.asked).toEqual([]);
    const yes = getPremium("The gold", undefined, "/verse/gold/"); await waitFor(() => expect(useGate.getState().done).toBeTruthy()); sam(); useGate.getState().done!(true);
    await yes; expect(s.asked).toEqual([["start", "/verse/gold/"]]);
  });
  it("never sells it to someone who has it", async () => {
    usePlan.setState({ plan: PLAN }); sam(true); expect(await getPremium("The gold")).toBe("You have Qloudy Premium already."); expect(s.asked).toEqual([]);
  });
  it("says what went wrong, and lets you try again", async () => {
    usePlan.setState({ plan: PLAN }); sam(); s.page = { say: "Stripe didn't answer. Nothing was charged." }; show(<Subscribe ready />);
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" })); expect(await screen.findByText("Stripe didn't answer. Nothing was charged.")).toBeTruthy();
    expect(assign).not.toHaveBeenCalled(); expect(screen.getByRole("button", { name: "Subscribe" }).getAttribute("aria-disabled")).toBeNull();
  });
  it("the installed app opens the browser, then notices by itself that Premium is on", async () => {
    vi.useFakeTimers(); s.tauri = true; usePlan.setState({ plan: PLAN }); sam(); s.onRead = () => { if (s.reads === 2) useCommunity.setState((c) => ({ me: { ...c.me!, premium: true } })); };
    expect(await getPremium("The gold")).toMatch(/open in your browser/); expect(s.opened).toEqual([{ url: STRIPE }]); expect(assign).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(60_000); expect(s.reads).toBe(2); // and then it stops asking
  });
  it("gives up asking after a while", async () => {
    vi.useFakeTimers(); sam(); const on = premiumOn(2); await vi.advanceTimersByTimeAsync(130_000); expect(await on).toBe(false); expect(s.reads).toBeLessThanOrEqual(31);
  });
  it("the free chat names the price only once it's open", () => {
    expect(premiumAnswer("free")).toMatch(/isn't open yet/); usePlan.setState({ plan: PLAN });
    expect(premiumAnswer("free")).toContain("€6.99 a month. You're signed in, so a subscription is the last step."); expect(premiumAnswer("guest")).toContain("It takes a free account, then a subscription.");
  });
});

describe("your own subscription", () => {
  const mine = async (sub: object | null, premium = true) => { s.sub = sub; usePlan.setState({ plan: PLAN }); sam(premium); show(<MyPremium />); await act(async () => {}); };
  it("says when it renews, and opens Stripe's page to change or cancel", async () => {
    await mine({ status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true }); expect(text()).toContain("On. It renews on 24 January 2027.");
    fireEvent.click(screen.getByRole("button", { name: "Change or cancel" })); await waitFor(() => expect(assign).toHaveBeenCalled()); expect(s.asked).toEqual([["manage", undefined]]);
  });
  it("says when a cancelled one stops", async () => { await mine({ status: "active", paid_to: "2027-01-24T10:00:00Z", renews: false }); expect(text()).toContain("On until 24 January 2027. Then it stops, and nothing more is charged."); });
  it("asks for a new card when the last payment was refused", async () => { await mine({ status: "past_due", paid_to: "2027-01-24T10:00:00Z", renews: false }); expect(screen.getByRole("button", { name: "Update my card" })).toBeTruthy(); });
  it("shows a member how much of the month is used, and nobody else", async () => {
    s.used = { messages: 12, wallpapers: 30 }; await mine({ status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true }); expect(text()).toContain("Messages to Qloudy12 of 200"); expect(text()).toContain("Premium wallpapers30 of 30"); cleanup();
    await mine(null, false); expect(text()).not.toContain("of 200");
  });
  it("has nothing to manage for Premium given by hand, and offers it again once it ended", async () => {
    await mine(null); expect(text()).toBe("Yes, Qloudy Premium is on."); cleanup();
    await mine({ status: "canceled", paid_to: "2026-12-01T10:00:00Z", renews: false }, false); expect(screen.getByRole("button", { name: "Subscribe" })).toBeTruthy();
  });
});

describe("back from Stripe's page", () => {
  it("waits for the server's word before it says Premium is on", async () => {
    vi.useFakeTimers(); sam(); show(<PaidNote />); expect(text()).toContain("Stripe is confirming your payment"); expect(text()).not.toContain("Premium is on");
    s.onRead = () => useCommunity.setState((c) => ({ me: { ...c.me!, premium: true } })); await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(screen.getByRole("heading").textContent).toContain("Qloudy Premium is on"); expect(screen.getByRole("link", { name: "Open the Premium chat" })).toBeTruthy();
  });
  it("says so when no payment comes, and what to do", async () => {
    vi.useFakeTimers(); sam(); show(<PaidNote />); await act(() => vi.advanceTimersByTimeAsync(130_000)); expect(text()).toContain("Stripe hasn't confirmed a payment yet"); expect(screen.getByRole("link", { name: "Open the Discord" })).toBeTruthy();
  });
  it("in a browser that doesn't know you, it sends you back to the app", () => { show(<PaidNote />); expect(text()).toContain("go back to it. Premium switches on there by itself"); });
});

describe("Premium themes", () => {
  const first = PREMIUM_TEMPLATES[0];
  it("a member opens one as their theme, and Undo brings the last one back", async () => {
    usePlan.setState({ plan: PLAN }); sam(true); show(<PremiumThemes />); const before = useDraft.getState().draft.metadata.id;
    fireEvent.click(screen.getByRole("button", { name: `Use this: ${first.metadata.name}` })); expect(useDraft.getState().draft.metadata.id).toBe(first.metadata.id);
    act(() => useDraft.getState().back()); expect(useDraft.getState().draft.metadata.id).toBe(before);
    expect(screen.queryByRole("button", { name: /^(Get Premium|Payment required)/ })).toBeNull();
  });
  it("Get Premium says the price, that it renews and how to stop, before anything opens", async () => {
    usePlan.setState({ plan: PLAN }); sam(); show(<PremiumThemes />); fireEvent.click(screen.getByRole("button", { name: `Get Premium: ${first.metadata.name}` })); expect(s.asked).toEqual([]);
    const d = document.querySelector("dialog")!; expect(d.textContent).toContain(`${first.metadata.name} comes with Premium.`); expect(d.textContent).toContain("€6.99 a month, VAT included. It renews by itself until you cancel");
    fireEvent.click(screen.getByRole("button", { name: "Subscribe", hidden: true })); await waitFor(() => expect(assign).toHaveBeenCalledWith(STRIPE));
    fireEvent(d, new Event("close")); expect(document.querySelector("dialog")).toBeNull();
  });
  it("pressed before the price is there, it still shows the price first", async () => {
    const now = performance.now.bind(performance), later = vi.spyOn(performance, "now").mockImplementation(() => now() + 120_000); // the price is asked for once a minute at most (loadPlan)
    s.plan = PLAN; sam(); show(<PremiumThemes />); fireEvent.click(screen.getByRole("button", { name: new RegExp(`^(Payment required|Get Premium): ${first.metadata.name}$`) }));
    await waitFor(() => expect(document.querySelector("dialog")?.textContent).toContain("€6.99 a month, VAT included. It renews by itself until you cancel")); expect(assign).not.toHaveBeenCalled(); later.mockRestore();
  });
  it("everyone else gets the way to Premium, members too while buying isn't open", async () => {
    sam(true); show(<PremiumThemes />); expect(await screen.findByRole("button", { name: `Payment required: ${first.metadata.name}` })).toBeTruthy(); cleanup();
    usePlan.setState({ plan: PLAN }); sam(false); show(<PremiumThemes />); expect(text()).toContain("They come with Premium, €6.99 a month."); expect(screen.getByRole("button", { name: `Get Premium: ${first.metadata.name}` })).toBeTruthy(); expect(screen.queryByRole("button", { name: /^Use this/ })).toBeNull();
  });
});
