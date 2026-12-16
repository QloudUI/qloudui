import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { MODULES } from "./modules";
import { isPart } from "./pages";

beforeAll(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
afterEach(cleanup);

describe("Studio is the one place to edit", () => {
  it("a part's page links into Studio, and Studio opens on that part", async () => {
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/taskbar"] })} />);
    const link = await screen.findByRole("link", { name: "Edit in Studio" });
    expect(link.getAttribute("href")).toBe("/studio?part=taskbar");
    fireEvent.click(link);
    expect((await screen.findByRole("radio", { name: /Taskbar/ })).getAttribute("aria-checked")).toBe("true");
  });

  it("pages that aren't a part have no Studio link, and an unknown ?part= opens on the Dock", async () => {
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/market"] })} />);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("link", { name: "Edit in Studio" })).toBeNull();
    cleanup();
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/studio?part=nope"] })} />);
    expect((await screen.findByRole("radio", { name: /^Dock/ })).getAttribute("aria-checked")).toBe("true");
  });

  it("every part page in the sidebar is a part Studio can open", () => {
    for (const id of ["wallpaper", "dock", "taskbar", "launcher", "start", "tray", "notifications", "island", "widgets", "desktop", "shortcuts", "windows", "layouts", "cursor", "sounds", "system"])
      expect(MODULES.some((m) => m.id === id) && isPart(id), id).toBe(true);
  });
});
