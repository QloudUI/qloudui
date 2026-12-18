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

describe("the first visit starts with the theme quiz", () => {
  it("shows the theme quiz above Which computer is this for?, so the way to a first theme is at the top", async () => {
    const { createMemoryRouter, RouterProvider } = await import("react-router");
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/dashboard"] })} />);
    const quiz = await screen.findByRole("button", { name: "Games" });
    const ask = screen.getByRole("heading", { name: "Which computer is this for?" });
    expect(quiz.compareDocumentPosition(ask) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
