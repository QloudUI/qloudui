import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { HOW, SAMPLE_CHAT } from "./guide";
import { templateById, useDraft } from "./theme-state";
import { MODULES } from "./modules";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

async function open() {
  const { createMemoryRouter, RouterProvider } = await import("react-router");
  const { routes } = await import("./App");
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/guide"] })} />);
  await screen.findByRole("heading", { level: 1, name: "How to use" });
  return routes;
}

describe("How to use", () => {
  it("has a line for every page that is built, and none for pages that don't exist", async () => {
    const routes = await open();
    const built = routes[0].children!.filter((c) => "lazy" in c).map((c) => c.path).filter((p): p is string => !!p && !p.includes("/") && p !== "*" && p !== "guide" && p !== "look"); // look opens only from a link someone sent
    expect(built.filter((p) => !HOW[p])).toEqual([]); // a new page needs its line in HOW (src/guide.tsx)
    // and only built pages have one: the guide shows a page without a line as "Coming soon", with no link
    expect(Object.keys(HOW).filter((id) => !built.includes(id))).toEqual([]);
  });

  it("starts with Qloudy's tour, then keeps everything else closed until someone looks it up", async () => {
    const { useTour } = await import("./tour-state");
    await open();
    expect(document.querySelectorAll("details.guide-row").length).toBe(5);
    expect(document.querySelectorAll("details.guide-row[open]").length).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Show me around" }));
    expect(useTour.getState().on).toBe(true);
    act(() => useTour.setState({ on: false }));
  });

  it("links every page from its list, and marks pages that aren't built", async () => {
    await open();
    const community = screen.getByRole("heading", { name: "Discover" }).closest("section")!;
    expect(within(community).queryAllByText("Coming soon")).toHaveLength(0); // Plugins, Marketplace and Profile are all built
    expect(within(community).getAllByRole("link", { name: "Marketplace" }).length).toBeGreaterThan(0);
    const parts = screen.getByRole("heading", { name: "Every part" }).closest("section")!;
    expect(within(parts).getByRole("link", { name: "Desktop shortcuts" }).getAttribute("href")).toBe("/shortcuts");
  });

  it("the first warning can be practised, on Windows and on a Mac, and the download follows the computer picked", async () => {
    await open();
    const card = within(screen.getByRole("heading", { name: "Put it on your computer" }).closest("section")!);
    expect(card.queryByRole("button", { name: "Run anyway" })).toBeNull(); // it hides behind More info, as in Windows
    fireEvent.click(card.getByRole("button", { name: "More info" }));
    expect(document.activeElement).toBe(card.getByRole("button", { name: "Run anyway" })); // the pressed button is gone: focus goes on
    fireEvent.click(card.getByRole("button", { name: "Run anyway" }));
    expect(card.getByText("That's all. QloudUI opens.")).toBeTruthy();
    fireEvent.click(card.getByRole("radio", { name: "Mac" }));
    expect(card.getByRole("link", { name: "Download for Mac" }).getAttribute("href")).toContain("QloudUI-Mac.dmg");
    fireEvent.click(card.getByRole("button", { name: "Done" })); fireEvent.click(card.getByRole("button", { name: "Open Anyway" }));
    expect(card.getByText("That's all. QloudUI opens.")).toBeTruthy();
    expect(card.getByText(/from our own download button/)).toBeTruthy(); // never teach anyone to run just any file
  });

  it("opens the search and the shortcut list from its buttons", async () => {
    await open();
    const heard: string[] = [];
    const on = (e: Event) => heard.push(e.type);
    addEventListener("open-palette", on); addEventListener("open-shortcuts", on);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.click(screen.getByRole("button", { name: "All shortcuts" }));
    removeEventListener("open-palette", on); removeEventListener("open-shortcuts", on);
    expect(heard).toEqual(["open-palette", "open-shortcuts"]);
  });

  it("its sample chat is what the cloud really answers, word for word", async () => {
    const { answer } = await import("./answer");
    for (const [you, cloud] of SAMPLE_CHAT) {
      useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), past: [], future: [] });
      expect(answer(you).say).toBe(cloud);
    }
  });

  it("Open the chat opens the cloud's chat, ready to type in", async () => {
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Open the chat" }));
    const box = await screen.findByRole("textbox", { name: "Message Qloudy Agent" });
    await vi.waitFor(() => expect(document.activeElement).toBe(box));
    const said = screen.getByRole("dialog", { name: "Qloudy Agent" }).textContent;
    fireEvent.click(screen.getByRole("button", { name: "Open the chat" })); // already open: it stays open, as it was
    await act(() => new Promise((r) => setTimeout(r, 100)));
    expect(screen.getByRole("textbox", { name: "Message Qloudy Agent" })).toBe(box);
    expect(screen.getByRole("dialog", { name: "Qloudy Agent" }).textContent).toBe(said);
  });

  it("says what needs an account, and marks where you are once accounts are open", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    await open();
    let card = screen.getByRole("heading", { name: "What needs an account" }).closest("details")!;
    expect(within(card).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(["No account", "Free account", "Qloudy Premium"]);
    expect(card.textContent).toContain("Accounts, the Marketplace and Profile open when the QloudUI server is switched on");
    expect(within(card).queryByText("You")).toBeNull(); // no server: no one is anywhere yet
    expect(within(card).getByText(/It isn't open yet/)).toBeTruthy(); // Premium never sounds open
    cleanup();
    vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    (await import("./community")).useCommunity.setState({ ready: true, me: { id: "u1", email: "sam@example.com", name: "Sam", premium: false, joined: "2026-12-10T09:00:00Z", discord: null } });
    await open();
    card = screen.getByRole("heading", { name: "What needs an account" }).closest("details")!;
    const { useCommunity } = await import("./community");
    const marked = () => within(screen.getByRole("heading", { name: "What needs an account" }).closest("details")!).getByText(/^You/).closest("li")!.querySelector("h4")!.textContent;
    expect(marked()).toBe("Free account");
    expect(within(card).getByText(/^You/).textContent).toBe("You, where your account is now");
    act(() => useCommunity.setState({ me: null }));
    expect(marked()).toBe("No account");
    act(() => useCommunity.setState({ me: { id: "u1", email: "sam@example.com", name: "Sam", premium: true, joined: "2026-12-10T09:00:00Z", discord: null } }));
    expect(marked()).toBe("Qloudy Premium");
    act(() => useCommunity.setState({ me: null }));
  });

  it("comes first in the sidebar", () => {
    expect(MODULES[0]).toMatchObject({ id: "guide", name: "How to use", section: "Home" });
  });
});
