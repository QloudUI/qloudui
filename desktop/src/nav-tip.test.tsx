import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { templateById, useDraft } from "./theme-state";
import { MODULES } from "./modules";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); localStorage.setItem("nav-folded", "[]"); /* every section open: these tests are about the tips */ useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

async function open() {
  const { createMemoryRouter, RouterProvider } = await import("react-router");
  const { routes } = await import("./App");
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/dashboard"] })} />);
  await screen.findByRole("heading", { level: 1 });
}
const tip = () => document.querySelector<HTMLElement>("[data-tip-box]")!;
const link = (name: string) => within(screen.getByRole("navigation", { name: "Pages" })).getByRole("link", { name: new RegExp(`^${name}`) });
const hover = (el: Element) => fireEvent(el, Object.assign(new MouseEvent("pointerover", { bubbles: true }), { pointerType: "mouse" }));

describe("sidebar tooltips", () => {
  it("every page in the sidebar, built or not, has a description screen readers hear", async () => {
    await open();
    // Desktops you loved shows up once a theme is applied (past.test.tsx); Profile is the button at the sidebar's foot;
    // Developer tools shows once it's switched on in Settings (settings.test.tsx)
    for (const m of MODULES.filter((x) => x.id !== "past" && x.id !== "profile" && x.id !== "devtools")) {
      const a = document.querySelector(`a[data-module="${m.id}"]`)!;
      const said = document.getElementById(a.getAttribute("aria-describedby")!)!.textContent!;
      expect(said).toContain(m.about);
    }
    // every page is built now, so none says "Coming soon"
    expect(document.getElementById(link("Plugins").getAttribute("aria-describedby")!)!.textContent).not.toMatch(/Coming soon/);
    expect(tip().getAttribute("aria-hidden")).toBe("true"); // the drawn one is for eyes only
  });

  it("opens after a pause on hover, at once on the next link, and Escape closes it", async () => {
    await open();
    vi.useFakeTimers();
    hover(link("Studio"));
    expect(tip().dataset.navTip).toBeUndefined();
    act(() => { vi.advanceTimersByTime(500); });
    expect(tip().dataset.navTip).toBe("studio");
    expect(tip().textContent).toContain(MODULES.find((m) => m.id === "studio")!.about);
    hover(link("Plugins"));
    expect(tip().dataset.navTip).toBe("plugins");
    expect(tip().textContent).toContain(MODULES.find((m) => m.id === "plugins")!.about);
    act(() => { fireEvent.keyDown(window, { key: "Escape" }); });
    expect(tip().dataset.navTip).toBeUndefined();
  });

  it("a part's tooltip says how it reaches Windows; a touch doesn't open one", async () => {
    await open();
    vi.useFakeTimers();
    hover(link("Wallpaper"));
    act(() => { vi.advanceTimersByTime(500); });
    expect(tip().textContent).toMatch(/Native: Changes the Windows setting itself/);
    act(() => { fireEvent.click(link("Wallpaper")); });
    expect(tip().dataset.navTip).toBeUndefined();
    fireEvent(link("Dock"), Object.assign(new MouseEvent("pointerover", { bubbles: true }), { pointerType: "touch" }));
    act(() => { vi.advanceTimersByTime(1000); });
    expect(tip().dataset.navTip).toBeUndefined();
  });

  it("Escape reaches open dialogs too, and stays closed while the pointer moves inside the link", async () => {
    await open();
    vi.useFakeTimers();
    const heard = vi.fn();
    window.addEventListener("keydown", heard);
    hover(link("Studio"));
    act(() => { vi.advanceTimersByTime(500); });
    act(() => { fireEvent.keyDown(window, { key: "Escape" }); });
    expect(heard).toHaveBeenCalledTimes(1);
    hover(link("Studio").querySelector("svg")!); // from the icon to the label
    act(() => { vi.advanceTimersByTime(1000); });
    expect(tip().dataset.navTip).toBeUndefined();
    window.removeEventListener("keydown", heard);
  });

  it("stays open when the pointer goes onto the tooltip and back, and closes when its link disappears", async () => {
    await open();
    vi.useFakeTimers();
    hover(link("Studio"));
    act(() => { vi.advanceTimersByTime(500); });
    fireEvent(link("Studio"), Object.assign(new MouseEvent("pointerout", { bubbles: true, relatedTarget: tip() }), { pointerType: "mouse" }));
    fireEvent(tip(), new MouseEvent("pointerenter"));
    fireEvent(tip(), Object.assign(new MouseEvent("pointerleave", { relatedTarget: link("Studio") }), { pointerType: "mouse" }));
    hover(link("Studio"));
    act(() => { vi.advanceTimersByTime(500); });
    expect(tip().dataset.navTip).toBe("studio");
    act(() => { fireEvent.change(screen.getByRole("textbox", { name: "Find a page" }), { target: { value: "dock" } }); });
    await act(async () => { await Promise.resolve(); });
    expect(tip().dataset.navTip).toBeUndefined();
  });
});
