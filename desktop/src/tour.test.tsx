import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { templateById, useDraft } from "./theme-state";
import { startTour, useTour } from "./tour-state";

// reduced motion: he simply appears where he's going, so a stop takes a moment instead of seconds
vi.hoisted(() => { window.matchMedia = ((q: string) => ({ matches: q.includes("reduced-motion"), media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const mine = () => { const d = structuredClone(templateById("midnight-city")); d.metadata.name = "Sam's desk"; d.designTokens.color.accent = "#123456"; return d; };
let was: ReturnType<typeof mine>;
beforeAll(async () => { await Promise.all([import("./App"), import("./guide"), import("./dashboard"), import("./studio"), import("./customize"), import("./tour")]); }); // compiled first, so the clock below only times the tour
beforeEach(() => { localStorage.clear(); was = mine(); useDraft.setState({ baseId: "midnight-city", draft: was, undo: null, parkedClock: null, past: [], future: [] }); });
afterEach(() => { act(() => useTour.setState({ on: false })); cleanup(); });

let go: ReturnType<typeof import("react-router").createMemoryRouter>;
async function open(at = "/guide") {
  const { createMemoryRouter, RouterProvider } = await import("react-router"), { routes } = await import("./App");
  render(<RouterProvider router={(go = createMemoryRouter(routes, { initialEntries: [at] }))} />);
  await screen.findByRole("heading", { level: 1 });
  act(startTour);
  return within(await screen.findByRole("dialog", { name: "Qloudy shows you around" }));
}
const says = (card: ReturnType<typeof within>, words: RegExp) => card.findByText(words, undefined, { timeout: 12000 });
const keepIt = async (card: ReturnType<typeof within>) => { await waitFor(() => { expect(card.getByRole("button", { name: "Yes, keep it" }).closest("[data-here]")).toBeTruthy(); }, { timeout: 12000 }); fireEvent.click(card.getByRole("button", { name: "Yes, keep it" })); }; // it counts once he has arrived
const next = (card: ReturnType<typeof within>, name = "Next") => fireEvent.click(card.getByRole("button", { name }));

describe("Qloudy's tour", () => {
  it("goes to the real buttons and presses them, and your own desktop comes back at the end", async () => {
    const card = await open(), draft = () => useDraft.getState().draft;
    await says(card, /^Start here/); expect(go.state.location.pathname).toBe("/dashboard");
    await waitFor(() => expect(draft().metadata.name).toBe("Cloud Nine"));
    next(card); await says(card, /one press changes the colour/i); expect(go.state.location.pathname + go.state.location.search).toBe("/studio?mode=simple");
    await waitFor(() => expect(draft().designTokens.color.accent).not.toBe(templateById("cloud-nine").designTokens.color.accent));
    next(card); await says(card, /row of icons is the dock/);
    await waitFor(() => expect((screen.getByRole("radio", { name: "Left" }) as HTMLInputElement).checked).toBe(true));
    next(card); await says(card, /just tell me/);
    await says(card, /The dock is on the right now/); expect((screen.getByRole("radio", { name: "Right" }) as HTMLInputElement).checked).toBe(true);
    next(card); await says(card, /gives you the QloudUI app/); expect(document.querySelector('[aria-modal="true"]')).toBeNull(); // he shows Apply, he never presses it
    next(card); await says(card, /Undo takes back every step/);
    await waitFor(() => expect(draft()).toBe(was));
    next(card, "Finish"); await says(card, /Shall we keep the desktop we made/);
    fireEvent.click(card.getByRole("button", { name: "No, go back to mine" }));
    await waitFor(() => expect(useTour.getState().on).toBe(false));
    expect(useDraft.getState()).toMatchObject({ baseId: "midnight-city", draft: was, past: [], future: [] }); // nothing of theirs is lost, their undo history included
  }, 60000);

  it("Yes, keep it leaves the new desktop, one undo away from your own", async () => {
    const card = await open(); await says(card, /^Start here/);
    await waitFor(() => expect(useDraft.getState().baseId).toBe("cloud-nine"));
    fireEvent.click(card.getByRole("button", { name: "Stop the tour" }));
    await keepIt(card);
    await waitFor(() => expect(useTour.getState().on).toBe(false));
    expect(useDraft.getState().draft.metadata.name).toBe("Cloud Nine");
    act(() => useDraft.getState().back()); expect(useDraft.getState().draft).toBe(was);
  });

  it("Escape stops: once to ask what to keep, twice to go back to yours", async () => {
    const card = await open(); await says(card, /^Start here/);
    await waitFor(() => expect(useDraft.getState().baseId).toBe("cloud-nine"));
    fireEvent.keyDown(document.body, { key: "Escape" }); await card.findByRole("button", { name: "Yes, keep it" });
    fireEvent.keyDown(document.body, { key: "Escape" });
    await waitFor(() => expect(useTour.getState().on).toBe(false)); expect(useDraft.getState().draft).toBe(was);
  });

  it("cheers when you try it yourself, and does what you tell him", async () => {
    const card = await open(); await says(card, /^Start here/);
    await waitFor(() => expect(useDraft.getState().baseId).toBe("cloud-nine"));
    act(() => useDraft.getState().pick("arena")); await says(card, /^Good pick!/);
    for (let i = 0; i < 3; i++) { next(card); await says(card, [/changes the colour/, /is the dock/, /just tell me/][i]); }
    fireEvent.click(card.getByRole("button", { name: "Make it blue" })); await says(card, /set to blue/i);
    await waitFor(() => expect(useDraft.getState().past.length).toBeGreaterThan(0));
  }, 60000);

  it("a crash in the middle can't cost you your own desktop: only what you keep is saved", async () => {
    act(() => useDraft.setState({ draft: (was = mine()) })); const kept = () => JSON.parse(localStorage.getItem("draft-theme")!).draft.metadata.name; expect(kept()).toBe("Sam's desk");
    const card = await open(); await says(card, /^Start here/);
    await waitFor(() => expect(useDraft.getState().baseId).toBe("cloud-nine"));
    expect(kept()).toBe("Sam's desk");
    fireEvent.click(card.getByRole("button", { name: "Stop the tour" })); await keepIt(card);
    await waitFor(() => expect(useTour.getState().on).toBe(false)); expect(kept()).toBe("Cloud Nine");
  });

  it("leaves Match the wallpaper the way you had it, though he picks a colour", async () => {
    const { useMatchWall } = await import("./match-wall"); act(() => useMatchWall.getState().set(true));
    const card = await open(); await says(card, /^Start here/); next(card); await says(card, /changes the colour/);
    await waitFor(() => expect(useDraft.getState().draft.designTokens.color.accent).not.toBe(templateById(useDraft.getState().baseId).designTokens.color.accent));
    fireEvent.click(card.getByRole("button", { name: "Stop the tour" })); fireEvent.click(await card.findByRole("button", { name: "No, go back to mine" }));
    await waitFor(() => expect(useTour.getState().on).toBe(false)); expect(useMatchWall.getState().on).toBe(true); expect(localStorage.getItem("crackedui.match-wall")).toBe("on");
    act(() => useMatchWall.getState().set(false));
  }, 60000);

  it("a held Enter doesn't run through the stops, and your own words are never typed over", async () => {
    const card = await open(); await says(card, /^Start here/);
    expect(fireEvent.keyDown(card.getByRole("button", { name: "Next" }), { key: "Enter", repeat: true })).toBe(false); // stopped before it presses
    for (let i = 0; i < 3; i++) { next(card); await says(card, [/changes the colour/, /is the dock/, /just tell me/][i]); }
    const box = card.getByRole("textbox", { name: "Tell Qloudy what you want" }) as HTMLInputElement; fireEvent.change(box, { target: { value: "Something of mine" } });
    await act(() => new Promise((r) => setTimeout(r, 1500))); expect(box.value).toBe("Something of mine");
  });

  it("asks nothing when nothing changed, and goes home", async () => {
    const card = await open("/dashboard"); fireEvent.click(card.getByRole("button", { name: "Stop the tour" }));
    await waitFor(() => expect(useTour.getState().on).toBe(false)); expect(useDraft.getState().draft).toBe(was);
  });
});
