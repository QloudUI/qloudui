import { describe, expect, it, beforeAll } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { MODULES, SECTIONS } from "./modules";

beforeAll(() => {
  // jsdom has no matchMedia; prefs.ts reads it on import
  window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
});

describe("module registry", () => {
  it("has 31 modules with unique ids in known sections", () => {
    expect(MODULES).toHaveLength(31);
    expect(new Set(MODULES.map((m) => m.id)).size).toBe(31); // This PC, the island, the notification panel, Windows look, Apply to my PC, Desktops you loved each added one; Quick edit and Mix and match became modes of the Studio
    for (const m of MODULES) {
      expect(SECTIONS).toContain(m.section);
      expect(m.about.length).toBeGreaterThan(10);
    }
  });
});

describe("router", () => {
  it("opens a page for every module, with its name as the heading", async () => {
    const { routes } = await import("./App");
    for (const m of MODULES) {
      render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [`/${m.id}`] })} />);
      expect(await screen.findByRole("heading", { level: 1, name: m.name })).toBeTruthy();
      cleanup();
    }
  }, 40_000); // renders all 25 pages in turn; a busy machine running test files in parallel needs the room

  it("shows a not-found page for an unknown address, with the way back", async () => {
    const { routes } = await import("./App");
    for (const at of ["/nope", "/studio/extra"]) {
      render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [at] })} />);
      expect(await screen.findByRole("heading", { level: 1, name: "This page isn't here" })).toBeTruthy();
      expect(screen.getByRole("link", { name: "Go to the Dashboard" }).getAttribute("href")).toBe("/dashboard");
      expect(screen.getByRole("button", { name: "Find a page" })).toBeTruthy();
      cleanup();
    }
  });

  it("sends the names people guess to the right page", async () => {
    const { routes } = await import("./App");
    for (const [at, name] of [["/agent", "Qloudy Agent"], ["/files", "Files"]]) {
      render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [at] })} />);
      expect(await screen.findByRole("heading", { level: 1, name })).toBeTruthy();
      cleanup();
    }
  });

  it("has a skip link as the first control", async () => {
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/dashboard"] })} />);
    await screen.findByRole("heading", { level: 1, name: "Dashboard" });
    const skip = screen.getByRole("button", { name: "Skip to content" });
    skip.click();
    expect(document.activeElement).toBe(document.querySelector("main"));
    cleanup();
  });
});
