import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";

// a window under 900 px wide, whose width can be changed by the test
let wide = false;
const listeners = new Set<(e: { matches: boolean }) => void>();
vi.hoisted(() => {
  window.matchMedia = ((q: string) => ({
    get matches() { return q === "(width < 900px)" ? !(globalThis as never as { __wide: boolean }).__wide : false; },
    media: q, addEventListener: (_: string, fn: never) => q === "(width < 900px)" && (globalThis as never as { __l: Set<unknown> }).__l.add(fn),
    removeEventListener: (_: string, fn: never) => (globalThis as never as { __l: Set<unknown> }).__l.delete(fn),
  })) as never;
});
Object.assign(globalThis, { __l: listeners, get __wide() { return wide; } });
afterEach(cleanup);

async function open() {
  const { createMemoryRouter, RouterProvider } = await import("react-router");
  const { routes } = await import("./App");
  return render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/settings"] })} />);
}

describe("the sidebar on a narrow window", () => {
  it("starts as icons under 900 px, opens when the window grows, and folds again when it shrinks", async () => {
    wide = false;
    await open();
    expect(await screen.findByRole("button", { name: "Menu, expand sidebar" })).toBeTruthy();
    expect(screen.queryByLabelText("Find a page")).toBeNull();
    expect(screen.getByRole("link", { name: "Studio" })).toBeTruthy(); // icons keep their names
    expect(screen.getByRole("button", { name: "Menu, expand sidebar" }).textContent).toBe("Menu"); // the one word you can see, at the start of its name

    wide = true; act(() => listeners.forEach((fn) => fn({ matches: false })));
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toBeTruthy();
    expect(screen.getByLabelText("Find a page")).toBeTruthy();

    wide = false; act(() => listeners.forEach((fn) => fn({ matches: true })));
    expect(screen.getByRole("button", { name: "Menu, expand sidebar" })).toBeTruthy();
    // a choice made by hand outlasts any resize
    fireEvent.click(screen.getByRole("button", { name: "Menu, expand sidebar" }));
    wide = true; act(() => listeners.forEach((fn) => fn({ matches: false })));
    wide = false; act(() => listeners.forEach((fn) => fn({ matches: true })));
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toBeTruthy();
  });
});

describe("the highlight under the open page", () => {
  it("slides to a page opened with the pointer and jumps to one opened from the keyboard", async () => {
    wide = true;
    await open();
    await screen.findByRole("heading", { level: 1, name: "Settings" });
    const pill = document.querySelector<HTMLElement>("[data-pill]")!;
    expect(pill.dataset.at).toBe("/settings");
    expect(pill.style.transition).toBe("none"); // already there when the app opens

    const studio = screen.getByRole("link", { name: "Studio" });
    fireEvent.pointerDown(studio); fireEvent.click(studio);
    await screen.findByRole("heading", { level: 1, name: "Studio" });
    expect(pill.dataset.at).toBe("/studio");
    expect(pill.style.transition).toMatch(/^transform 180ms/);

    const themes = screen.getByRole("link", { name: "Themes" });
    fireEvent.keyDown(themes, { key: "Enter" }); fireEvent.click(themes);
    await screen.findByRole("heading", { level: 1, name: "Themes" });
    expect(pill.dataset.at).toBe("/themes");
    expect(pill.style.transition).toBe("none");
  });

  it("keeps sliding when the size watcher reports in at the start, as browsers make it do", async () => {
    const was = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class { constructor(private f: () => void) {} observe() { this.f(); } disconnect() {} unobserve() {} } as never;
    try {
      wide = true;
      await open();
      await screen.findByRole("heading", { level: 1, name: "Settings" });
      const studio = screen.getByRole("link", { name: "Studio" });
      fireEvent.pointerDown(studio); fireEvent.pointerUp(studio); fireEvent.click(studio);
      await screen.findByRole("heading", { level: 1, name: "Studio" });
      expect(document.querySelector<HTMLElement>("[data-pill]")!.style.transition).toMatch(/^transform 180ms/);
    } finally { globalThis.ResizeObserver = was; }
  });
});

describe("the saved count", () => {
  it("shows on the Themes icon when the sidebar is folded, and is part of its name", async () => {
    const { useLibrary } = await import("./library");
    const { templateById } = await import("./theme-state");
    localStorage.clear();
    useLibrary.getState().save(templateById("arena"), "arena", "Mine");
    wide = false;
    await open();
    await screen.findByRole("button", { name: "Menu, expand sidebar" });
    expect(screen.getByRole("link", { name: "Themes, 1 saved" }).querySelector("[data-count]")?.textContent).toBe("1");
  });
});

describe("the profile button", () => {
  it("sits beside the light and dark switch instead of in Community, and shows who is signed in", async () => {
    const { useCommunity } = await import("./me");
    localStorage.setItem("nav-folded", "[]"); // every section open, so a Profile link in one would show
    await open();
    await screen.findByRole("heading", { level: 1, name: "Settings" });
    expect(screen.getByRole("link", { name: "Profile, not signed in" })).toBeTruthy(); // this file's window starts narrow: icons only
    fireEvent.click(screen.getByRole("button", { name: "Menu, expand sidebar" }));
    expect(within(screen.getByRole("navigation", { name: "Pages" })).queryByRole("link", { name: /Profile/ })).toBeNull();
    const link = screen.getByRole("link", { name: "Profile Sign in" });
    expect(link.getAttribute("href")).toBe("/profile");
    expect(link.parentElement!.querySelector('[role="switch"]')).toBeTruthy();
    try {
      act(() => useCommunity.setState({ me: { id: "x", email: "sam@example.com", name: "Sam Lee", premium: true, joined: "2026-12-10T09:00:00Z", discord: null }, ready: true }));
      expect(screen.getByRole("link", { name: "Sam Lee Premium" }).getAttribute("href")).toBe("/profile");
      fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
      expect(screen.getByRole("link", { name: "Profile, Sam Lee" })).toBeTruthy(); // folded: no words, so the name is in its label
    } finally { act(() => useCommunity.setState({ me: null })); }
  });
});

describe("folding sections", () => {
  const nav = () => screen.getByRole("navigation", { name: "Pages" });
  const has = (name: string) => [...nav().querySelectorAll("a")].some((a) => a.textContent?.startsWith(name));
  const at = async (path: string) => {
    const { createMemoryRouter, RouterProvider } = await import("react-router");
    const { routes } = await import("./App");
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    render(<RouterProvider router={router} />);
    await screen.findByRole("heading", { level: 1 });
    const menu = screen.queryByRole("button", { name: "Menu, expand sidebar" });
    if (menu) fireEvent.click(menu); // this file's window starts narrow
    return router;
  };

  it("starts with Every part folded, showing its count, and opens it from its heading", async () => {
    localStorage.clear();
    await at("/settings");
    const head = screen.getByRole("button", { name: /^Every part/ });
    expect(head.getAttribute("aria-expanded")).toBe("false");
    expect(head.getAttribute("aria-label")).toBe("Every part, 17 pages"); // the parts, one page each
    expect(has("Dock")).toBe(false);
    expect(has("Marketplace")).toBe(true); // Discover starts open
    fireEvent.click(head);
    expect(head.getAttribute("aria-expanded")).toBe("true");
    expect(has("Dock")).toBe(true);
    expect(JSON.parse(localStorage.getItem("nav-folded")!)).toEqual([]);
  });

  it("leaves Windows-only pages out of a Mac's list until they are searched for", async () => {
    localStorage.setItem("nav-folded", JSON.stringify([]));
    const { useComputer } = await import("./computer");
    act(() => useComputer.setState({ os: "mac" }));
    await at("/settings");
    expect(screen.getByRole("button", { name: "Every part" })).toBeTruthy();
    for (const n of ["Start panel", "Quick settings", "Notification panel", "Windows look"]) expect(has(n), n).toBe(false);
    expect(has("Dock")).toBe(true);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a page" }), { target: { value: "start" } });
    expect(has("Start panel")).toBe(true);
    cleanup();
    await at("/start");
    expect(has("Start panel"), "the page you're on stays listed").toBe(true);
    act(() => useComputer.setState({ os: null }));
  });

  it("keeps the page you're on in view when its section is folded", async () => {
    localStorage.setItem("nav-folded", JSON.stringify(["Every part"]));
    await at("/dock");
    expect(has("Dock")).toBe(true);
    expect(has("Taskbar")).toBe(false);
  });

  it("shows every match while you search, folded or not", async () => {
    localStorage.setItem("nav-folded", JSON.stringify(["Customize", "You"]));
    await at("/settings");
    fireEvent.change(screen.getByRole("textbox", { name: "Find a page" }), { target: { value: "a" } });
    expect(has("Marketplace")).toBe(true);
    expect(has("Taskbar")).toBe(true);
    expect(screen.queryByRole("button", { name: /^Every part/ })).toBeNull();
  });

  it("opens the first match on Enter, and Enter with nothing typed goes nowhere", async () => {
    const router = await at("/settings");
    const box = screen.getByRole("textbox", { name: "Find a page" }), moving = () => router.state.navigation.state !== "idle" || router.state.location.pathname !== "/settings";
    fireEvent.keyDown(box, { key: "Enter" });
    expect(moving(), "Enter with nothing typed").toBe(false); // a started navigation shows here at once, before the next page loads
    fireEvent.change(box, { target: { value: "sound" } });
    fireEvent.keyDown(box, { key: "Enter", isComposing: true }); // Enter that ends typing a word in an input method only confirms the word
    expect(moving(), "Enter while composing").toBe(false);
    fireEvent.keyDown(box, { key: "Enter" });
    expect(await screen.findByRole("heading", { level: 1, name: "Sounds" })).toBeTruthy();
  });

  it("names the count, hides an empty folded list, and moves through headings with the arrow keys", async () => {
    localStorage.clear();
    await at("/settings");
    const head = screen.getByRole("button", { name: "Every part, 17 pages" });
    expect(document.getElementById(head.getAttribute("aria-controls")!)!.hidden).toBe(true);
    head.focus();
    const stops = [...nav().querySelectorAll<HTMLElement>("a, button[aria-controls]")], above = stops[stops.indexOf(head) - 1];
    expect(above.tagName).toBe("A");
    fireEvent.keyDown(head, { key: "ArrowUp" });
    expect(document.activeElement).toBe(above); // the link just above the heading, not the end of the list
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(head);
  });
});
