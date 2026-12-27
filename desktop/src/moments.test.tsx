import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { useCommunity, type Me } from "./me";

/** A fresh copy each time: what was already celebrated is also remembered while the app is open. */
const fresh = async () => { vi.resetModules(); const [m, l, c, p] = await Promise.all([import("./moments"), import("./moment-layer"), import("./me"), import("./pages")]); return { ...m, ...l, ...p, useCommunity: c.useCommunity }; };
const me = (more: Partial<Me> = {}) => ({ id: "u1", name: "Mira", email: "x@example.com", joined: "2026-01-05T10:00:00Z", ...more }) as Me;
const net = (on: boolean) => { vi.spyOn(navigator, "onLine", "get").mockReturnValue(on); act(() => { dispatchEvent(new Event(on ? "online" : "offline")); }); };
const card = () => document.querySelector<HTMLElement>("[data-moment]");
const badge = (id: string, title = id) => ({ id, title, about: "Published a first theme", tone: "rain" });
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); useCommunity.setState({ me: null }); });
const up = async () => { const m = await fresh(); render(<MemoryRouter><m.MomentLayer /></MemoryRouter>); return m; };

describe("first times", () => {
  it("shows one once, reads it out, and lets it leave by itself", async () => {
    const m = await up();
    act(() => m.first("ask"));
    expect(card()!.textContent).toContain("You said it, and it happened");
    expect(screen.getByRole("status").textContent).toContain("Undo takes it back");
    act(() => { vi.advanceTimersByTime(7300); });
    expect(card()).toBeNull();
    act(() => m.first("ask"));
    expect(card()).toBeNull();
    const later = await up(); // the app opened again
    act(() => later.first("ask"));
    expect(card()).toBeNull();
  });
  it("shows one celebration at a time, and the other keeps its turn", async () => {
    const m = await up();
    act(() => { m.first("wallpaper"); m.first("ask"); });
    expect(m.useMoments.getState().list).toHaveLength(1);
    act(() => { vi.advanceTimersByTime(7300); });
    act(() => m.first("ask"));
    expect(card()!.textContent).toContain("You said it");
  });
  it("waits while Qloudy shows someone around, and comes after", async () => {
    const m = await up(), { useTour } = await import("./tour-state");
    act(() => { useTour.setState({ on: true }); m.first("ask"); }); expect(card()).toBeNull(); act(() => { vi.advanceTimersByTime(20000); });
    act(() => useTour.setState({ on: false })); expect(card()!.textContent).toContain("You said it, and it happened");
  });
  it("spends nothing where nobody can see it, as on Qloudy Verse", async () => {
    const m = await fresh();
    m.first("download");
    expect(localStorage.getItem("qd-moments")).toBeNull();
  });
  it("stays while you point at it, closes on the cross, and works with storage blocked", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    const m = await up();
    act(() => m.first("publish"));
    fireEvent.pointerEnter(card()!);
    act(() => { vi.advanceTimersByTime(20000); });
    expect(card()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    act(() => { vi.advanceTimersByTime(300); });
    expect(card()).toBeNull();
    act(() => m.first("publish"));
    expect(card()).toBeNull();
  });
});

describe("signing in", () => {
  it("greets whoever signs in, not whoever was signed in already", async () => {
    const m = await up();
    act(() => m.useCommunity.setState({ me: me(), ready: true })); // the app opened with the session it had
    expect(card()).toBeNull();
    act(() => m.useCommunity.setState({ me: null }));
    act(() => m.useCommunity.setState({ me: me() }));
    expect(card()!.textContent).toContain("Welcome back, Mira");
  });
  it("greets a new account differently, and one that comes back from Google's page", async () => {
    sessionStorage.setItem("qd-signing-in", "1");
    const m = await up();
    act(() => m.useCommunity.setState({ me: me({ joined: new Date().toISOString() }), ready: true }));
    expect(card()!.textContent).toContain("Hello, Mira");
    expect(sessionStorage.getItem("qd-signing-in")).toBeNull();
  });
});

describe("badges", () => {
  it("celebrates one earned since the last time, never the ones you had, and never twice", async () => {
    const m = await up(), icon = () => null;
    act(() => m.badgesNow(me(), [badge("first-light")], icon));
    expect(card()).toBeNull(); // an old account on a computer that sees it for the first time
    act(() => m.badgesNow(me(), [badge("first-light"), badge("first-drop", "First drop")], icon));
    expect(card()!.textContent).toContain("New badge: First drop");
    act(() => { vi.advanceTimersByTime(7300); });
    act(() => m.badgesNow(me(), [badge("first-light"), badge("first-drop")], icon));
    expect(card()).toBeNull();
  });
  it("lets the connection go first, and closes on Escape", async () => {
    const m = await up();
    act(() => { m.first("ask"); m.show({ key: "net", is: "off", title: "You're offline", words: "x" }); });
    expect(m.useMoments.getState().list.map((x) => x.key)).toEqual(["net", "ask"]);
    fireEvent.keyDown(screen.getByRole("button", { name: "Close" }), { key: "Escape" });
    await act(() => vi.advanceTimersByTimeAsync(300));
    expect(m.useMoments.getState().list.map((x) => x.key)).toEqual(["ask"]);
  });
  it("forgets an account that was deleted, and only that one", async () => {
    const m = await up();
    act(() => { m.badgesNow(me(), [badge("a")], () => null); m.badgesNow(me({ id: "u2" }), [badge("a")], () => null); });
    m.forget("u1");
    expect(localStorage.getItem("qd-moments")).toBe('["badge:u2:a"]');
    m.forget("u2");
    expect(localStorage.getItem("qd-moments")).toBeNull();
  });
  it("celebrates a new account's first one", async () => {
    const m = await up();
    act(() => m.badgesNow(me({ joined: new Date().toISOString() }), [badge("first-light", "First light")], () => null));
    expect(card()!.textContent).toContain("New badge: First light");
  });
});

describe("the connection", () => {
  it("says it's gone, after a moment, and says it's back", async () => {
    await up();
    net(false);
    expect(card()).toBeNull();
    act(() => { vi.advanceTimersByTime(1600); });
    expect(card()!.textContent).toContain("You're offline");
    net(true);
    expect(card()!.textContent).toContain("You're back online");
  });
  it("says nothing about a blink of it", async () => {
    await up();
    net(false); net(true);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(card()).toBeNull();
  });
  it("something that failed to load tries again by itself when the connection is back", async () => {
    const m = await fresh(), retry = vi.fn();
    net(false);
    render(<m.LoadFailed retry={retry}>Your badges couldn't be loaded.</m.LoadFailed>);
    expect(screen.getByRole("alert").textContent).toContain("You're offline. This comes back by itself");
    net(true);
    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert").textContent).toContain("Your badges couldn't be loaded.");
  });
  it("a slow load says it's slow, and only then", async () => {
    const m = await fresh();
    render(<m.Loading what="your themes" />);
    expect(screen.getByRole("status").textContent).toBe("Loading your themes…");
    act(() => { vi.advanceTimersByTime(8100); });
    expect(screen.getByRole("status").textContent).toContain("still coming");
  });
});
