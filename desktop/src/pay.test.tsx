import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter } from "react-router";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const s = vi.hoisted(() => ({ plan: null as object | null, page: {} as object, asked: [] as unknown[][], sub: null as object | null | false, reads: 0, onRead: () => {}, tauri: false, opened: [] as unknown[], used: null as object | null, did: [] as unknown[][], answer: { ok: true } as object, money: {} as object, took: [] as string[], own: { how: "premium" } as object, rows: [] as object[], prices: {} as Record<string, number>, after: null as (() => void) | null }));
vi.mock("./community", async (orig) => ({ ...(await orig<typeof import("./community")>()), connected: () => true, planNow: async () => s.plan, mySubscription: async () => s.sub, premiumUsed: async () => s.used,
  payPage: async (...a: unknown[]) => { s.asked.push(a); return s.page; }, ownItem: async (k: string) => { s.took.push(k); return s.own; }, changePremium: async (...a: unknown[]) => { s.did.push(a.filter((x) => x !== undefined)); s.after?.(); return s.answer; }, moneyBack: async () => s.money, myLibrary: async () => s.rows, pricesNow: async () => s.prices, readMe: async () => { s.reads++; s.onRead(); } }));
vi.mock("@tauri-apps/api/core", async (orig) => ({ ...(await orig<object>()), isTauri: () => s.tauri, invoke: async (_: string, a: unknown) => { s.opened.push(a); } }));
import { useCommunity } from "./community";
import { useGate } from "./me";
import { boughtOn, getPremium, premiumOn } from "./pay";
import { loadOwned, useOwned } from "./owned";
import { premiumAnswer, usePlan } from "./premium";
import { PremiumThemes } from "./premium-themes";
import { BoughtNote, CardNote, MyPremium, PaidNote, passOf, PassTab, PassUpClose, PayButton, renewsOn, Subscribe, useSub } from "./subscribe";
import { ThemeStage } from "./premium-stage";
import { PremiumSheet } from "./cloudy-premium";
import { useDraft } from "./theme-state";
import { PREMIUM_TEMPLATES } from "./schema/theme";

const PLAN = { cents: 699, currency: "usd", every: "month", vat: true, test: false }, STRIPE = "https://checkout.stripe.com/c/pay/cs_test_1";
const sam = (premium = false) => act(() => useCommunity.setState({ ready: true, me: { id: "sam", name: "Sam", email: "", premium } as never }));
const assign = vi.fn();
beforeEach(() => {
  Object.assign(s, { plan: null, page: { url: STRIPE }, asked: [], sub: null, reads: 0, onRead: () => {}, tauri: false, opened: [], used: null, did: [], answer: { ok: true }, money: { ok: true, paid: 699, currency: "usd", days: 2, cost: 0, items: [] }, took: [], own: { how: "premium" }, rows: [], prices: {}, after: null }); assign.mockReset(); sessionStorage.clear(); localStorage.removeItem("qloudy-withdrawn");
  usePlan.setState({ plan: null }); useOwned.setState({ kept: {}, prices: {}, state: "idle" }); useCommunity.setState({ me: null, ready: true }); useGate.setState({ what: "", done: null });
  const { href, origin, pathname, search, hash } = location; vi.stubGlobal("location", { href, origin, pathname, search, hash, assign });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });
const show = (x: React.ReactNode) => render(<MemoryRouter>{x}</MemoryRouter>);
const text = () => document.body.textContent, tick = () => fireEvent.click(screen.getByRole("checkbox", { hidden: true }));

describe("subscribing", () => {
  it("offers nothing to press while buying isn't open", async () => {
    sam(); show(<Subscribe />); expect(await screen.findByText("Subscriptions aren't open yet.")).toBeTruthy(); expect(screen.queryByRole("button")).toBeNull();
    expect(await getPremium("The gold")).toMatch(/^Payments are coming soon/); expect(s.asked).toEqual([]);
  });
  it("says the price, that it renews and how to stop, before the button that goes to Stripe", async () => {
    usePlan.setState({ plan: PLAN }); sam(); show(<Subscribe />);
    expect(text()).toContain("$6.99 a month, tax included. It renews by itself until you cancel"); expect(text()).not.toContain("test");
    const b = screen.getByRole("button", { name: "Subscribe" }); fireEvent.click(b); expect(await screen.findByText("Tick the box first.")).toBeTruthy(); expect(document.activeElement).toBe(screen.getByRole("checkbox")); expect(screen.getByRole<HTMLInputElement>("checkbox").checked).toBe(false); expect(s.asked).toEqual([]);
    tick(); fireEvent.click(b); fireEvent.click(b); // an impatient second press
    await waitFor(() => expect(assign).toHaveBeenCalledWith(STRIPE)); expect(s.asked).toEqual([["start", undefined, undefined]]);
  });
  it("says when it's only a test, and tells a visitor that an account comes first", () => {
    usePlan.setState({ plan: { ...PLAN, test: true, vat: false } }); show(<Subscribe />);
    expect(text()).toContain("$6.99 a month, plus tax"); expect(text()).toContain("no real money moves"); expect(text()).toContain("You make a free account first."); cleanup();
    sam(); show(<Subscribe />); expect(text()).not.toContain("free account first");
  });
  it("names the day it renews: the same day next month, or that month's last day", () => {
    const on = (every: string, d: string) => renewsOn(every, new Date(`${d}T12:00:00`)).toDateString();
    expect([on("month", "2026-12-26"), on("month", "2027-01-31"), on("year", "2028-02-29")]).toEqual(["Tue Jan 26 2027", "Sun Feb 28 2027", "Wed Feb 28 2029"]);
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-31T12:00:00") }); usePlan.setState({ plan: PLAN }); sam(); show(<Subscribe />); expect(text()).toContain("28 February 2027It renews at $6.99 a month.");
  });
  it("asks a visitor to sign in first, and stops when they don't", async () => {
    usePlan.setState({ plan: PLAN });
    const no = getPremium("The gold"); await waitFor(() => expect(useGate.getState().what).toBe("get Qloudy Premium")); useGate.getState().done!(false);
    expect(await no).toBe("Premium takes a free account first. Nothing was charged."); expect(s.asked).toEqual([]);
    const yes = getPremium("The gold", undefined, "/verse/gold/"); await waitFor(() => expect(useGate.getState().done).toBeTruthy()); sam(); useGate.getState().done!(true);
    await yes; expect(s.asked).toEqual([["start", "/verse/gold/", undefined]]);
  });
  it("never sells it to someone who has it", async () => {
    usePlan.setState({ plan: PLAN }); sam(true); expect(await getPremium("The gold")).toBe("You have Qloudy Premium already."); expect(s.asked).toEqual([]);
  });
  it("says what went wrong, and lets you try again", async () => {
    usePlan.setState({ plan: PLAN }); sam(); s.page = { say: "Stripe didn't answer. Nothing was charged." }; show(<Subscribe />);
    tick(); fireEvent.click(screen.getByRole("button", { name: "Subscribe" })); expect(await screen.findByText("Stripe didn't answer. Nothing was charged.")).toBeTruthy();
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
    expect(premiumAnswer("free")).toContain("$6.99 a month. You're signed in, so a subscription is the last step."); expect(premiumAnswer("guest")).toContain("It takes a free account, then a subscription.");
  });
});

describe("the Premium page", () => {
  const at = () => screen.getByRole("status").textContent, press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  it("starts on your own desktop, goes to the first Premium theme by itself once, and then only moves when you do", () => {
    vi.useFakeTimers(); show(<ThemeStage />); expect(at()).toContain("Your desktop now"); expect(document.querySelector(".cloud-trio")!.getAttribute("data-is")).toBe("alone");
    act(() => vi.advanceTimersByTime(1200)); expect(at()).toContain(`Premium theme 1 of ${PREMIUM_TEMPLATES.length}`); expect(document.querySelector(".cloud-trio")!.getAttribute("data-is")).toBe("together");
    act(() => vi.advanceTimersByTime(60_000)); expect(at()).toContain("Premium theme 1 of");
    press("Next theme"); expect(at()).toContain("Premium theme 2 of"); fireEvent.keyDown(screen.getByRole("button", { name: "Next theme" }), { key: "ArrowLeft" }); expect(at()).toContain("Premium theme 1 of");
    press("Previous theme"); expect(at()).toContain("Your desktop now"); press("Previous theme"); expect(at()).toContain(`Premium theme ${PREMIUM_TEMPLATES.length} of`); // round and round
  });
  it("stays where you are when you moved first", () => { vi.useFakeTimers(); show(<ThemeStage />); press("Previous theme"); const was = at(); act(() => vi.advanceTimersByTime(5000)); expect(at()).toBe(was); });
  it("has the price and one button in its bar, and Subscribe asks a visitor for an account first", async () => {
    usePlan.setState({ plan: PLAN }); show(<PremiumSheet />); expect(document.querySelector(".pay-bar")!.textContent).toContain("$6.99 a month, tax included. It renews by itself until you cancel.");
    tick(); fireEvent.click(screen.getByRole("button", { name: "Subscribe" })); await waitFor(() => expect(useGate.getState().what).toBe("get Qloudy Premium")); expect(s.asked).toEqual([]);
  });
  it("a drag to the side goes one on, and a press let go outside the row leaves nothing stuck to the mouse", () => {
    HTMLElement.prototype.setPointerCapture ??= () => {}; vi.useFakeTimers(); show(<ThemeStage />);
    const row = document.querySelector<HTMLElement>(".stage-row")!, ev = (type: "pointerDown" | "pointerMove" | "pointerUp", x: number, buttons: number) => fireEvent[type](row, { clientX: x, buttons, button: 0, pointerId: 1 });
    ev("pointerDown", 300, 1); ev("pointerMove", 100, 1); expect(row.dataset.drag).toBe(""); ev("pointerUp", 20, 0); expect(row.dataset.drag).toBeUndefined(); expect(at()).toContain("Premium theme 1 of");
    ev("pointerDown", 300, 1); ev("pointerMove", 200, 0); expect(row.dataset.drag).toBeUndefined(); ev("pointerMove", 20, 1); expect(row.dataset.drag).toBeUndefined(); expect(at()).toContain("Premium theme 1 of");
  });
  it("closing the question on a large wallpaper leaves the wallpaper open", () => {
    const around = vi.fn(); usePlan.setState({ plan: PLAN }); sam(); show(<dialog open onClose={around}><PayButton name="Sea" item="wall:gold" say={() => {}} /></dialog>);
    fireEvent.click(screen.getByRole("button", { name: "Get Premium: Sea" })); const ask = document.querySelector(".pay-dialog")!; expect(ask).toBeTruthy();
    fireEvent(ask, new Event("close")); expect(document.querySelector(".pay-dialog")).toBeNull(); expect(around).not.toHaveBeenCalled();
  });
  it("while buying isn't open it names no price or date, and gives you something to do", () => {
    show(<PremiumSheet />); expect(text()).not.toMatch(/\$|renews/); expect(screen.getByRole("link", { name: "Create an account or sign in" }).getAttribute("href")).toBe("/profile"); cleanup();
    sam(); show(<PremiumSheet />); expect(screen.getByRole("link", { name: "Get news on Discord" })).toBeTruthy();
  });
});

/** Your pass as the profile has it: small in its strip, and up close once you press it. */
function Held() { const sub = useSub(!!useCommunity((c) => c.me?.premium)), [from, open] = useState<DOMRect | null>(null); return <><PassTab sub={sub} open={open} /><PassUpClose sub={sub} from={from} /></>; }
function Words() { return <MyPremium sub={useSub(!!useCommunity((c) => c.me?.premium))} />; }

describe("your own subscription", () => {
  const mine = async (sub: object | null, premium = true) => { s.sub = sub; usePlan.setState({ plan: PLAN }); sam(premium); show(<Words />); await act(async () => {}); };
  it("opens Stripe's page for the card and receipts", async () => {
    await mine({ status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true }); expect(screen.queryByText(/It renews on/)).toBeNull(); // the pass above says that
    fireEvent.click(screen.getByRole("button", { name: "Card and receipts" })); await waitFor(() => expect(assign).toHaveBeenCalled()); expect(s.asked).toEqual([["manage", undefined, undefined]]);
  });
  it("says when a cancelled one stops", async () => { await mine({ status: "active", paid_to: "2027-01-24T10:00:00Z", renews: false }); expect(text()).toContain("On until 24 January 2027. Then it stops, and nothing more is charged."); });
  it("asks for a new card when the last payment was refused", async () => { await mine({ status: "past_due", paid_to: "2027-01-24T10:00:00Z", renews: false }); expect(screen.getByRole("button", { name: "Update my card" })).toBeTruthy(); });
  it("has nothing to manage for Premium given by hand, and offers it again once it ended", async () => {
    await mine(null); expect(text()).toContain("Qloudy Premium is on."); act(() => useCommunity.setState((c) => ({ me: { ...c.me!, until: "2099-12-31T00:00:00Z" } }))); expect(text()).not.toContain("is on"); expect(screen.queryByRole("button")).toBeNull(); cleanup();
    await mine({ status: "canceled", paid_to: "2026-12-01T10:00:00Z", renews: false }, false); expect(screen.getByRole("button", { name: "Subscribe" })).toBeTruthy();
  });
});

describe("stopping, staying and taking the money back", () => {
  const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString(), paid = { status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true, every: "month", created_at: day(-2) };
  const tap = async (name: string | RegExp) => { await act(async () => { fireEvent.click(screen.getByRole("button", { name })); }); await act(async () => {}); };
  const mine = async (sub: object = paid) => { s.sub = sub; usePlan.setState({ plan: PLAN }); sam(true); show(<Words />); await act(async () => {}); };
  const buttons = () => screen.getAllByRole("button").map((b) => b.textContent);
  it("cancels in two presses, says until when it stays, and asks why only afterwards", async () => {
    await mine(); s.after = () => { s.sub = { ...paid, renews: false }; };
    await tap("Cancel Premium"); expect(s.did).toEqual([]); expect(document.activeElement!.textContent).toBe("Cancel Premium?"); expect(text()).toContain("Until 24 January 2027Premium stays on."); expect(text()).toContain("nothing more is charged"); expect(text()).not.toContain("What made you stop");
    await tap("Cancel Premium"); expect(s.did).toEqual([["cancel"]]); expect(document.activeElement!.textContent).toBe("Cancelled"); expect(text()).toContain("Premium stays on until 24 January 2027, and nothing more is charged.");
    s.after = null; await tap("I don't use it enough"); expect(s.did[1]).toEqual(["why", "unused"]); expect(document.activeElement!.textContent).toContain("Thank you. That helps us"); expect(text()).not.toContain("It costs too much");
  });
  it("changing your mind on the way changes nothing", async () => { await mine(); await tap("Cancel Premium"); await tap("Keep Premium"); expect(s.did).toEqual([]); expect(document.activeElement!.textContent).toBe("Cancel Premium"); });
  it("starts again before the last day, and says what that costs and when", async () => {
    await mine({ ...paid, renews: false }); expect(buttons()).not.toContain("Cancel Premium"); s.after = () => { s.sub = paid; };
    await tap("Keep Premium"); expect(s.did).toEqual([["keep"]]); expect(text()).toContain("renews on 24 January 2027. Nothing was charged today."); expect(buttons()).toContain("Cancel Premium"); cleanup();
    await mine({ ...paid, every: "year", renews: false }); s.after = () => { s.sub = { ...paid, every: "year" }; }; await tap("Keep Premium"); expect(text()).toContain("renews on 24 January 2027. Nothing"); expect(text()).not.toContain("$6.99"); // the price on sale isn't always theirs: another currency, or the other plan
  });
  it("when it doesn't work, says so and leaves the step open", async () => {
    await mine(); s.answer = { say: "Stripe didn't answer. Nothing was charged. Try again in a moment." }; await tap("Cancel Premium"); await tap("Cancel Premium");
    expect(text()).toContain("Stripe didn't answer."); expect(text()).not.toContain("Cancelled"); s.answer = { ok: true }; await tap("Cancel Premium"); expect(text()).toContain("Cancelled");
  });
  it("says how it stands after a cancel, not how it stood when the page was read", async () => {
    await mine(); s.answer = { ok: true, on: false, paid_to: "2027-02-24T10:00:00Z" }; await tap("Cancel Premium"); await tap("Cancel Premium"); expect(text()).toContain("Premium has ended"); expect(text()).not.toContain("stays on until"); cleanup(); // renewed an hour ago, not charged yet
    await mine({ ...paid, status: "past_due" }); s.answer = { ok: true, on: true, paid_to: "2027-02-24T10:00:00Z" }; await tap("Cancel Premium"); await tap("Cancel Premium"); expect(text()).toContain("Premium stays on until 24 February 2027"); // the card worked meanwhile
  });
  it("reads the words under a new heading out with it", async () => {
    await mine(); for (const step of ["Cancel Premium", "Withdraw from contract here"]) { await tap(step); const at = document.activeElement!; expect(at.tagName).toBe("H3"); expect(document.getElementById(at.getAttribute("aria-describedby")!)!.textContent).toMatch(/Premium stays on|Premium ends right away/); await tap(/^(Keep Premium|Back)$/); }
  });
  it("lets you finish a withdrawal that stopped halfway, though Premium is off already", async () => {
    await mine(); s.after = () => { s.sub = { ...paid, status: "canceled", renews: false }; }; s.onRead = () => useCommunity.setState((c) => ({ me: { ...c.me!, premium: false } })); s.answer = { say: "Stripe didn't answer, so this isn't confirmed." };
    await tap("Withdraw from contract here"); await tap("Confirm withdrawal"); expect(s.reads).toBe(1); expect(text()).toContain("isn't confirmed");
    s.answer = { ok: true, at: "2026-12-27T13:03:00.000Z", back: true }; await tap("Confirm withdrawal"); expect(text()).toContain("Your withdrawal is in");
  });
  it("offers the confirmation when the answer to a withdrawal got lost and Stripe finished it later", async () => {
    const ended = (days: number) => { s.sub = { ...paid, status: "canceled", renews: false, created_at: day(-days) }; usePlan.setState({ plan: PLAN }); sam(false); show(<Words />); return act(async () => {}); };
    await ended(3); s.answer = { ok: true, at: "2026-12-27T13:03:00.000Z", back: true, cents: 354, currency: "usd", keep: [] }; await tap("Get the confirmation"); expect(s.did).toEqual([["withdraw"]]); expect(text()).toContain("Your withdrawal is in"); expect(text()).toContain("$3.54 is on its way"); // what went back, though this page never saw the sum expect(buttons()).toContain("Save the confirmation"); cleanup(); localStorage.removeItem("qloudy-withdrawn");
    await ended(3); s.answer = { say: "This subscription has ended, and there was no withdrawal." }; await tap("Get the confirmation"); expect(text()).toContain("there was no withdrawal"); cleanup();
    await ended(40); expect(text()).toContain("Your Premium has ended"); expect(buttons()).not.toContain("Get the confirmation");
  });
  it("keeps the way to withdraw open when the 14th day falls on a weekend, and closes it after that", async () => {
    const since = async (days: number) => { cleanup(); await mine({ ...paid, created_at: day(-days) }); };
    await since(15); expect(text()).toContain("Your 14 days to change your mind are ending."); expect(buttons()).toContain("Withdraw from contract here"); await since(21); expect(buttons()).not.toContain("Withdraw from contract here");
  });
  it("in the hour a renewal is still being charged, says both things that can happen", async () => {
    const next = new Date(); next.setMonth(next.getMonth() + 1); await mine({ ...paid, paid_to: next.toISOString(), created_at: day(-90) }); await tap("Cancel Premium"); expect(text()).toContain("If it isn't charged yet, it ends now and you don't pay."); cleanup();
    await mine({ ...paid, paid_to: next.toISOString(), created_at: day(0) }); await tap("Cancel Premium"); expect(text()).toContain("Premium stays on. You paid for it."); // the first month
  });
  it("still has the confirmation after the window is closed, for that account and that subscription only, without a name or address in it", async () => {
    await mine(); act(() => useCommunity.setState((c) => ({ me: { ...c.me!, email: "sam@example.com" } }))); s.answer = { ok: true, at: "2026-12-27T13:03:00.000Z", back: true }; await tap("Withdraw from contract here"); await tap("Confirm withdrawal"); cleanup(); expect(localStorage.getItem("qloudy-withdrawn")).not.toMatch(/sam@|Sam/);
    const later = async (sub: object) => { cleanup(); s.sub = sub; sam(); show(<Words />); await act(async () => {}); }, over = { ...paid, status: "canceled", renews: false };
    await later(over); expect(text()).toContain("You withdrew from Premium on 27 December 2026"); expect(buttons()).toContain("Save the confirmation");
    await later({ ...over, created_at: day(-1) }); expect(buttons()).not.toContain("Save the confirmation"); act(() => useCommunity.setState((c) => ({ me: { ...c.me!, id: "bo" } }))); await later(over); act(() => useCommunity.setState((c) => ({ me: { ...c.me!, id: "bo" } }))); expect(buttons()).not.toContain("Save the confirmation");
  });
  it("gives the money back in the first 14 days: what you withdraw from, one more press, and a confirmation to save", async () => {
    await mine(); act(() => useCommunity.setState((c) => ({ me: { ...c.me!, email: "sam@example.com", username: "sam" } }))); s.answer = { ok: true, at: "2026-12-27T13:03:00.000Z", back: true };
    s.after = () => { s.sub = { ...paid, status: "canceled", renews: false }; }; s.onRead = () => useCommunity.setState((c) => ({ me: { ...c.me!, premium: false } }));
    await tap("Withdraw from contract here"); for (const x of ["Qloudy Premium, monthly subscription", "Sam", "@sam, sam@example.com"]) expect(text()).toContain(x); expect(text()).toContain("You get back$6.99"); expect(screen.queryByRole("checkbox")).toBeNull(); expect(s.did).toEqual([]);
    await tap("Confirm withdrawal"); expect(s.did).toEqual([["withdraw", { keep: [], cents: 699 }]]); expect(text()).toContain("on its way back to you"); // though Premium is off by now
    const files: Blob[] = [], make = URL.createObjectURL; URL.createObjectURL = ((b: Blob) => { files.push(b); return "blob:x"; }) as never; URL.revokeObjectURL ||= (() => {}) as never; await tap("Save the confirmation"); URL.createObjectURL = make;
    const words = await new Promise<string>((ok) => { const f = new FileReader(); f.onload = () => ok(String(f.result)); f.readAsText(files[0]); }); for (const x of ["I withdraw from this contract", "Name: Sam", "Account: @sam, sam@example.com", "2026-12-27T13:03:00.000Z"]) expect(words).toContain(x);
  });
  it("used Premium: shows the days and each thing with its price, and what they keep comes off what goes back", async () => {
    await mine(); s.money = { ok: true, paid: 699, currency: "usd", days: 2, cost: 46, items: [{ item: "look:cursor-sakura", cents: 199 }, { item: "theme:hi-fi-hour", cents: 299 }, { item: "theme:tea-room", cents: 299 }, { item: "wall:old", cents: null }] };
    await tap("Withdraw from contract here"); expect(text()).toContain("2 days of Premium-$0.46"); expect(text()).toContain("You get back$6.53"); const box = (name: RegExp) => screen.getByRole<HTMLInputElement>("checkbox", { name });
    expect(screen.getAllByRole<HTMLInputElement>("checkbox").map((b) => b.checked)).toEqual([false, false, false, false]); expect(box(/Old wallpaper/).disabled).toBe(true);
    fireEvent.click(box(/Tea Room theme/)); fireEvent.click(box(/Hi Fi Hour theme/)); expect(text()).toContain("You get back$0.55"); expect(box(/Sakura cursors/).disabled).toBe(true); fireEvent.click(box(/Hi Fi Hour theme/)); expect(text()).toContain("What you keep-$2.99You get back$3.54");
    s.answer = { ok: true, at: "2026-12-27T13:03:00.000Z", back: true, cents: 354, currency: "usd", keep: ["theme:tea-room"] }; await tap("Confirm withdrawal"); expect(s.did).toEqual([["withdraw", { keep: ["theme:tea-room"], cents: 354 }]]); expect(text()).toContain("$3.54 is on its way back to you");
    expect(JSON.parse(localStorage.getItem("qloudy-withdrawn")!)).toMatchObject({ sum: "$3.54", kept: ["Tea Room theme"] });
  });
  it("says so when there's no such right or no answer, with nothing to confirm", async () => {
    await mine(); s.money = { say: "Where you live, payments aren't refunded." }; await tap("Withdraw from contract here"); expect(text()).toContain("aren't refunded."); expect(buttons()).toEqual(["Try again", "Back"]); expect(s.did).toEqual([]);
  });
  it("one that was written down already goes on without asking again", async () => {
    await mine(); s.money = { ok: true, done: true }; s.answer = { ok: true, at: "2026-12-27T13:03:00.000Z", back: true }; await tap("Withdraw from contract here"); expect(s.did).toEqual([["withdraw"]]); expect(text()).toContain("Your withdrawal is in");
  });
  it("keeps that confirmation in front of you on the real Profile page, though Premium ends in it", async () => {
    const { ProfilePage } = await import("./profile"); s.sub = paid; usePlan.setState({ plan: PLAN }); sam(true); show(<ProfilePage />); await act(async () => {});
    s.after = () => { s.sub = { ...paid, status: "canceled", renews: false }; }; s.onRead = () => useCommunity.setState((c) => ({ me: { ...c.me!, premium: false } })); s.answer = { ok: true, at: day(0), back: true };
    await tap(/^Monthly pass/); const near = document.querySelector<HTMLElement>(".pass-near")!, press = async (words: string) => { await act(async () => { fireEvent.click([...near.querySelectorAll("button")].find((b) => b.textContent === words)!); }); await act(async () => {}); };
    await press("Withdraw from contract here"); await press("Confirm withdrawal"); expect(near.isConnected).toBe(true); expect(near.textContent).toContain("Your withdrawal is in"); expect(near.textContent).toContain("Save the confirmation");
  });
  it("doesn't promise the money is on its way when Stripe refused to send it", async () => { await mine(); s.answer = { ok: true, at: day(0), back: false }; await tap("Withdraw from contract here"); await tap("Confirm withdrawal"); expect(text()).toContain("by hand, within 14 days"); expect(text()).not.toContain("on its way"); });
  it("offers that for 14 days only, and always while it can't tell since when you subscribed", async () => {
    await mine({ ...paid, created_at: day(-21) }); expect(buttons()).not.toContain("Withdraw from contract here"); cleanup();
    await mine({ ...paid, created_at: undefined }); expect(buttons()).toContain("Withdraw from contract here");
  });
  it("after a refused payment: until when it stays, the card first, and stopping ends it at once", async () => {
    await mine({ ...paid, status: "past_due", renews: false }); act(() => useCommunity.setState((c) => ({ me: { ...c.me!, until: day(2) } }))); expect(text()).toMatch(/didn't go through\. Premium stays on until \d+ \w+ 20\d\d\. Update your card/); expect(buttons()).toEqual(["Update my card", "Cancel Premium"]);
    await tap("Cancel Premium"); expect(text()).toContain("isn't tried again"); s.after = () => { s.sub = { ...paid, status: "canceled", renews: false }; }; s.onRead = () => useCommunity.setState((c) => ({ me: { ...c.me!, premium: false } })); await tap("Cancel Premium"); expect(text()).toContain("Premium has endedYou aren't charged");
  });
  it("thanks you once the new card works, and only then", async () => {
    const Card = () => <CardNote sub={useSub(true)} />, due = { ...paid, status: "past_due", renews: false };
    await mine(due); await tap("Update my card"); expect(s.asked).toEqual([["manage", undefined, undefined]]); cleanup();
    show(<Card />); await act(async () => {}); expect(text()).toBe(""); s.sub = paid; await act(async () => { window.dispatchEvent(new Event("focus")); }); expect(text()).toContain("Your card works again"); cleanup();
    show(<Card />); await act(async () => {}); expect(text()).toBe("");
  });
  it("says what stays yours once it ended, and welcomes you back when you return", async () => {
    s.sub = { ...paid, status: "canceled", renews: false }; usePlan.setState({ plan: PLAN }); sam(false); show(<Words />); await act(async () => {}); expect(text()).toContain("Your Premium has ended. What you made with it is still yours, and so is what you took, unless you got your money back."); expect(buttons()).toContain("Subscribe"); cleanup();
    s.sub = { ...paid, before: true }; sam(true); show(<PaidNote />); await act(async () => {}); expect(text()).toContain("Welcome back");
  });
});

describe("the Premium pass", () => {
  const NOW = Date.parse("2026-12-26T10:00:00Z"), paid = { status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true, created_at: "2026-12-24T10:00:00Z" };
  it("differs with the subscription, and says until when", () => {
    expect(passOf({ ...paid, every: "month" }, null, NOW)).toEqual({ kind: "month", line: "Renews 24 Jan 2027", since: "Since 24 Dec 2026" });
    expect(passOf({ ...paid, every: "year", renews: false }, null, NOW)).toMatchObject({ kind: "year", line: "Ends 24 Jan 2027" });
    expect(passOf({ ...paid, status: "past_due", renews: false }, null, NOW)).toMatchObject({ kind: "month", line: "Payment due" });
    expect(passOf(null, "2027-01-15T10:00:00Z", NOW)).toEqual({ kind: "gift", line: "Until 15 Jan 2027" });
    expect(passOf(null, "2099-12-31T00:00:00Z", NOW)).toEqual({ kind: "life", line: "Never ends" });
    expect(passOf({ ...paid, status: "canceled" }, "2027-01-15T10:00:00Z", NOW).kind).toBe("gift"); // an old subscription isn't what you hold now
  });
  it("doesn't guess which one when the server can't be reached: a paying member never sees a gift", async () => {
    expect(passOf(false, "2027-01-15T10:00:00Z", NOW)).toEqual({ kind: null }); expect(passOf(null, null, NOW)).toEqual({ kind: null });
    s.sub = false; sam(true); show(<Held />); expect(document.querySelector(".pass-wait")).toBeTruthy(); expect(text()).not.toContain("pass"); // nor before it's read
    await act(async () => {}); fireEvent.click(screen.getByRole("button", { name: "Your pass" })); await act(async () => {}); expect(text()).toContain("Certified member"); expect(text()).not.toMatch(/(Monthly|Gift) pass/); expect(text()).toContain("your subscription couldn't be loaded");
  });
  it("keeps the pass it showed when a later read fails", async () => {
    s.sub = { ...paid, every: "year" }; sam(true); show(<Held />); await act(async () => {}); expect(text()).toContain("Yearly pass");
    s.sub = false; await act(async () => { window.dispatchEvent(new Event("focus")); }); expect(text()).toContain("Yearly passRenews 24 Jan 2027");
  });
  it("is small until you press it, then has everything that goes with it", async () => {
    s.sub = paid; s.used = { messages: 12, wallpapers: 3 }; sam(true); show(<Held />); await act(async () => {}); expect(document.querySelector(".member-card")).toBeNull(); expect(text()).not.toContain("of 200");
    fireEvent.click(screen.getByRole("button", { name: /^Monthly pass/ })); await act(async () => {}); const near = document.querySelector<HTMLElement>(".pass-near")!;
    expect(near.querySelector(".member-card")).toBeTruthy(); expect(near.querySelector("h2")!.textContent).toBe("Your pass"); expect(near.textContent).toContain("Renews 24 Jan 2027"); expect(near.textContent).toContain("12 of 200"); expect([...near.querySelectorAll("button")].map((b) => b.textContent!.trim() || b.getAttribute("aria-label"))).toEqual(["Close", "See what you used", "Card and receipts", "Cancel Premium", "Withdraw from contract here"]);
  });
  const opened = async () => { s.sub = paid; sam(true); show(<Held />); await act(async () => {}); fireEvent.click(screen.getByRole("button", { name: /^Monthly pass/ })); await act(async () => {}); const card = document.querySelector<HTMLElement>(".pass-body")!, [front, back] = [...card.children] as HTMLElement[]; return { card, back, up: () => { const [f, b] = [front, back].map((x) => x.hasAttribute("inert")); return f === b ? "both or none" : f ? "back" : "front"; } }; };
  it("turns over to what you used this month, from the button too", async () => {
    s.used = { messages: 12, wallpapers: 30 }; const { card, back, up } = await opened(); expect(up()).toBe("front"); expect(back.textContent).toContain("Messages to Qloudy12 of 200"); expect(back.textContent).toContain("Premium wallpapers30 of 30");
    fireEvent.click(screen.getByRole("button", { name: "See what you used", hidden: true })); expect(up()).toBe("back"); await vi.waitFor(() => expect(card.style.transform).toContain("rotateY(180deg)"), 4000);
    fireEvent.click(screen.getByRole("button", { name: "Back to the front", hidden: true })); expect(up()).toBe("front"); fireEvent.click(card); expect(up()).toBe("back");
    fireEvent.click(screen.getByRole("button", { name: /^Monthly pass/, hidden: true })); expect(up()).toBe("front"); // opened again, it starts at the front
  });
  it("turns by hand with a fling, once, and a poke of the cloud doesn't turn it", async () => {
    const { card, up } = await opened(); const at = (type: string, x: number, t: number) => { const e = new MouseEvent(type, { bubbles: true, clientX: x, button: 0, detail: 1 }); Object.defineProperty(e, "timeStamp", { value: t }); fireEvent(card, e); };
    at("pointerdown", 0, 0); at("pointermove", 30, 20); at("pointermove", 70, 40); at("pointerup", 70, 45); expect(up()).toBe("back"); at("click", 70, 46); expect(up()).toBe("back"); at("click", 70, 900); expect(up()).toBe("front");
    at("pointerdown", 0, 1000); at("pointermove", 6, 1100); at("pointerup", 6, 1300); at("click", 6, 1301); expect(up()).toBe("back"); fireEvent.click(card); // a press that slipped a little still counts
    fireEvent.pointerDown(document.querySelector(".member-cloud")!); fireEvent.click(document.querySelector(".member-cloud")!); expect(up()).toBe("front");
  });
  it("says so on its back when what you used can't be read", async () => { const { back } = await opened(); expect(back.textContent).toContain("This couldn't be loaded."); });
  it("has the weather of your subscription, and stays in your hand when it ends there", async () => {
    const at = async (sub: object, premium = true) => { s.sub = sub; await act(async () => { window.dispatchEvent(new Event("focus")); }); if (!premium) sam(false); await act(async () => {}); return document.querySelector(".member-card")!; };
    await opened(); expect(document.querySelector(".is-dusk, .is-rain")).toBeNull(); expect((await at({ ...paid, renews: false })).className).toContain("is-dusk");
    const wet = await at({ ...paid, status: "past_due", renews: false }); expect(wet.className).toContain("is-rain"); expect(wet.querySelector(".member-rain")).toBeTruthy(); expect((await at(paid)).className).not.toMatch(/is-(dusk|rain)/);
    const over = await at({ ...paid, status: "canceled", renews: false }, false); expect(over.className).toContain("pass-month"); expect(over.className).toContain("is-dusk"); expect(over.textContent).toContain("Ended"); expect(over.textContent).not.toContain("Certified");
  });
  it("says on the small one when a payment is due", async () => { s.sub = { ...paid, status: "past_due", renews: false }; sam(true); show(<Held />); await act(async () => {}); expect(screen.getByRole("button", { name: /Payment due/ })).toBeTruthy(); });
});

describe("back from Stripe's page", () => {
  it("waits for the server's word before it says Premium is on", async () => {
    vi.useFakeTimers(); sam(); show(<PaidNote />); expect(text()).toContain("Stripe is confirming your payment"); expect(text()).not.toContain("Premium is on");
    s.onRead = () => useCommunity.setState((c) => ({ me: { ...c.me!, premium: true } })); await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(screen.getByRole("heading").textContent).toContain("Qloudy Premium is on"); expect(screen.getByRole("link", { name: "Open the Premium chat" })).toBeTruthy();
  });
  it("never calls what you just paid for a gift, while your subscription is being read again", async () => {
    vi.useFakeTimers(); sam(); show(<PaidNote />); await act(() => vi.advanceTimersByTimeAsync(100)); // read once, before Stripe's message: no subscription yet
    act(() => useCommunity.setState((c) => ({ me: { ...c.me!, premium: true, until: "2027-01-25T10:00:00Z" } }))); expect(text()).not.toContain("Gift pass"); expect(document.querySelector(".member-wait")).toBeTruthy();
    s.sub = { status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true }; await act(() => vi.advanceTimersByTimeAsync(5100)); expect(text()).toContain("Monthly pass");
  });
  it("still thanks you with your pass when Premium comes on after it gave up waiting", async () => {
    vi.useFakeTimers(); sam(); show(<PaidNote />); await act(() => vi.advanceTimersByTimeAsync(130_000)); expect(text()).toContain("hasn't confirmed");
    s.sub = { status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true }; act(() => useCommunity.setState((c) => ({ me: { ...c.me!, premium: true } }))); await act(() => vi.advanceTimersByTimeAsync(100));
    expect(screen.getByRole("heading").textContent).toBe("Qloudy Premium is on"); expect(text()).not.toContain("hasn't confirmed"); expect(text()).toContain("Certified member");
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
    const press = () => act(async () => { fireEvent.click(screen.getByRole("button", { name: `Use this: ${first.metadata.name}` })); });
    s.own = { no: "other", say: "The server didn't answer." }; await press(); expect(text()).toContain("The server didn't answer."); expect(useDraft.getState().draft.metadata.id).toBe(before);
    s.own = { how: "premium" }; await press(); expect(s.took).toEqual([`theme:${first.metadata.id}`, `theme:${first.metadata.id}`]); expect(text()).toContain("yours to keep"); expect(useDraft.getState().draft.metadata.id).toBe(first.metadata.id);
    act(() => useDraft.getState().back()); expect(useDraft.getState().draft.metadata.id).toBe(before);
    expect(screen.queryByRole("button", { name: /^(Get Premium|Payment required)/ })).toBeNull();
  });
  it("Get Premium says the price, that it renews and how to stop, before anything opens", async () => {
    usePlan.setState({ plan: PLAN }); sam(); show(<PremiumThemes />); fireEvent.click(screen.getByRole("button", { name: `Get Premium: ${first.metadata.name}` })); expect(s.asked).toEqual([]);
    const d = document.querySelector("dialog")!; expect(d.textContent).toContain(`${first.metadata.name} comes with Premium`); expect(d.textContent).not.toContain("Only this one"); // no price of its own, no such choice
    tick(); expect(d.textContent).toContain("$6.99 a month, tax included. It renews by itself until you cancel");
    fireEvent.click(screen.getByRole("button", { name: "Subscribe", hidden: true })); await waitFor(() => expect(assign).toHaveBeenCalledWith(STRIPE));
    fireEvent(d, new Event("close")); expect(document.querySelector("dialog")).toBeNull();
  });
  it("sells this one on its own too, for its price, after a tick of its own", async () => {
    const key = `theme:${first.metadata.id}`, name = first.metadata.name; s.prices = { "theme:*": 349, [key]: 299 }; usePlan.setState({ plan: PLAN }); sam(); show(<PremiumThemes />); expect(await screen.findByText(/or one at a time from \$2\.99/)).toBeTruthy();
    expect(document.querySelector(`[data-premium="${first.metadata.id}"]`)!.textContent).toContain("$2.99"); expect(document.querySelector(`[data-premium]:not([data-premium="${first.metadata.id}"])`)!.textContent).toContain("$3.49"); // each its own
    fireEvent.click(screen.getByRole("button", { name: `Get it: ${name}` })); const d = document.querySelector("dialog")!; tick(); fireEvent.click(screen.getByRole("radio", { name: "Only this one, $2.99", hidden: true }));
    expect(d.textContent).toContain(`${name}, yours for good`); expect(d.textContent).toContain("$2.99 once, tax included."); expect(d.textContent).not.toContain("renews"); expect(screen.getByRole<HTMLInputElement>("checkbox", { hidden: true }).checked).toBe(false);
    const buy = screen.getByRole("button", { name: "Buy it", hidden: true }); fireEvent.click(buy); expect(await screen.findByText("Tick the box first.")).toBeTruthy(); expect(s.asked).toEqual([]);
    tick(); fireEvent.click(buy); await waitFor(() => expect(s.asked).toEqual([["buy", undefined, key]])); await waitFor(() => expect(assign).toHaveBeenCalledWith(STRIPE)); cleanup();
    show(<BoughtNote />); expect(text()).toContain("Stripe is confirming your payment"); s.rows = [{ item: key, saved: false, got: "bought", got_at: "2027-01-01" }]; await act(loadOwned); expect(await boughtOn(key, 1)).toBe(true); cleanup();
    show(<PremiumThemes />); expect(screen.getByRole("button", { name: `Use this: ${name}` })).toBeTruthy(); cleanup(); await act(async () => { show(<BoughtNote />); }); expect(text()).toContain(`${name} is yours`); expect(screen.getByRole("link", { name: "Open it" }).getAttribute("href")).toContain(first.metadata.id);
  });
  it("pressed before the price is there, it still shows the price first", async () => {
    const now = performance.now.bind(performance), later = vi.spyOn(performance, "now").mockImplementation(() => now() + 120_000); // the price is asked for once a minute at most (loadPlan)
    s.plan = PLAN; sam(); show(<PremiumThemes />); fireEvent.click(screen.getByRole("button", { name: new RegExp(`^(Payment required|Get Premium): ${first.metadata.name}$`) }));
    await waitFor(() => expect(document.querySelector("dialog")?.textContent).toContain("$6.99 a month, tax included. It renews by itself until you cancel")); expect(assign).not.toHaveBeenCalled(); later.mockRestore();
  });
  it("everyone else gets the way to Premium, members too while buying isn't open", async () => {
    sam(true); show(<PremiumThemes />); expect(await screen.findByRole("button", { name: `Payment required: ${first.metadata.name}` })).toBeTruthy(); cleanup();
    usePlan.setState({ plan: PLAN }); sam(false); show(<PremiumThemes />); expect(text()).toContain("They come with Premium, $6.99 a month."); expect(screen.getByRole("button", { name: `Get Premium: ${first.metadata.name}` })).toBeTruthy(); expect(screen.queryByRole("button", { name: /^Use this/ })).toBeNull();
  });
});
