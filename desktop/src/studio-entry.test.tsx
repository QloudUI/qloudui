import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { MODULES } from "./modules";
import { isPart } from "./pages";

beforeAll(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
// the whole route tree loads once, here, with room to spare, so no single test pays for it (it timed out at 15 s in a busy batch)
beforeAll(async () => { await import("./App"); }, 120_000);
afterEach(() => { cleanup(); localStorage.clear(); });
const SLOW = 60_000;

describe("Studio is the one place to edit", () => {
  it("a part's page links into Studio, and Studio opens on that part", async () => {
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/taskbar"] })} />);
    const link = await screen.findByRole("link", { name: "Edit in Studio" });
    expect(link.getAttribute("href")).toBe("/studio?part=taskbar");
    fireEvent.click(link);
    expect((await screen.findByRole("radio", { name: /Taskbar/ })).getAttribute("aria-checked")).toBe("true");
  }, SLOW);

  it("pages that aren't a part have no Studio link, and an unknown ?part= opens on the Dock", async () => {
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/market"] })} />);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("link", { name: "Edit in Studio" })).toBeNull();
    cleanup();
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/studio?part=nope"] })} />);
    expect((await screen.findByRole("radio", { name: /^Dock/ })).getAttribute("aria-checked")).toBe("true");
  }, SLOW);

  it("every part page in the sidebar is a part Studio can open", () => {
    for (const id of ["wallpaper", "dock", "taskbar", "launcher", "start", "tray", "notifications", "island", "widgets", "desktop", "shortcuts", "windows", "layouts", "cursor", "sounds", "system"])
      expect(MODULES.some((m) => m.id === id) && isPart(id), id).toBe(true);
  });

  it("one h1, a Simple / Full / Mix switch, and the old Quick edit and Mix addresses land on their modes", async () => {
    const { routes } = await import("./App");
    const router = createMemoryRouter(routes, { initialEntries: ["/customize?x=1"] });
    render(<RouterProvider router={router} />);
    await screen.findByLabelText("Accent colour picker"); // Simple: the old Quick edit
    expect(router.state.location.pathname + router.state.location.search).toBe("/studio?x=1&mode=simple");
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Studio"]);
    expect((screen.getByRole("radio", { name: "Simple" }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Mix" }));
    await screen.findByRole("button", { name: /Use this mix/ });
    expect(router.state.location.search).toBe("?mode=mix");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    fireEvent.click(screen.getByRole("radio", { name: "Full" }));
    expect((await screen.findByRole("radio", { name: /^Dock/ })).getAttribute("aria-checked")).toBe("true"); // Full has no mode in the address
    expect(router.state.location.search).toBe("?mode=full");
    cleanup();
    const mix = createMemoryRouter(routes, { initialEntries: ["/mix"] });
    render(<RouterProvider router={mix} />);
    await screen.findByRole("button", { name: /Use this mix/ });
    expect(mix.state.location.pathname + mix.state.location.search).toBe("/studio?mode=mix");
  }, SLOW);

  it("a plain /studio opens in the mode used last, and a part address still opens Full", async () => {
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/studio?mode=simple"] })} />);
    fireEvent.click(await screen.findByRole("radio", { name: "Mix" }));
    cleanup();
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/studio"] })} />);
    await screen.findByRole("button", { name: /Use this mix/ });
    cleanup();
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/studio?part=dock"] })} />);
    expect((await screen.findByRole("radio", { name: /^Dock/ })).getAttribute("aria-checked")).toBe("true");
  }, SLOW);
});
