import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { templateById, useDraft } from "./theme-state";
import { useTrial } from "./trial";
import { useComputer } from "./computer";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => {
  useTrial.setState({ open: null });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
  useComputer.setState({ os: null } as never);
  localStorage.clear(); // after the store resets, which save: this is a first visit
});
afterEach(cleanup);

describe("the first visit", () => {
  it("opens on the theme quiz, with no question about the computer before it: the app knows which one it runs on", async () => {
    const { createMemoryRouter, RouterProvider } = await import("react-router");
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/dashboard"] })} />);
    const quiz = await screen.findByRole("button", { name: "Games" });
    expect(screen.queryByRole("heading", { name: "Which computer is this for?" })).toBeNull();
    const own = screen.getByRole("region", { name: "Midnight City" });
    expect(quiz.compareDocumentPosition(own) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
