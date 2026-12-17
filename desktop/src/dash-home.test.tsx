import { afterEach, beforeEach, expect, it, vi, type MockInstance } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { useAgent } from "./agent";
import { useCatalogue } from "./catalogue-store";
import { useChats, wipeChats } from "./chats";
import * as server from "./community";
import { useLibrary } from "./library";
import { templateById, useDraft } from "./theme-state";

const { useCommunity } = server;
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const ring = ["make_look", { part: "widget", name: "Focus ring", behaves: "timer", width: 200, height: 200, blocks: [{ block: "ring", at: [10, 10, 180, 180], of: "timer" }] }] as [string, object];
const say = (message: string, ...calls: [string, object][]) => ({ stop_reason: "tool_use", content: [...calls, ["say", { message }] as const].map(([name, input], i) => ({ type: "tool_use", id: `${i}`, name, input })) });
const sam = { id: "sam", email: "sam@example.com", joined: "2026-12-10T09:00:00Z", discord: null, premium: true, name: "Sam", username: "sam", open: false };
let ask: MockInstance<typeof server.askQloudy>;

beforeEach(async () => {
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  await wipeChats(); useCatalogue.setState({ items: {}, on: {} }); useLibrary.setState({ items: [] });
  useAgent.setState({ history: [], by: "", hits: [], key: null });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
  ask = vi.spyOn(server, "askQloudy");
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); act(() => useCommunity.setState({ me: null })); });

const open = async (path = "/dashboard") => {
  const { routes } = await import("./App"), router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return router;
};
const member = () => act(() => useCommunity.setState({ ready: true, me: sam } as never));
const sendFrom = (label: string, text: string) => { fireEvent.change(screen.getByLabelText(label), { target: { value: text } }); fireEvent.click(screen.getByRole("button", { name: "Ask Qloudy" })); };

it("a line to Qloudy on the Dashboard is asked once, on its own page", async () => {
  const router = await open();
  sendFrom("Tell Qloudy what to change", "Dock on the left");
  await waitFor(() => expect(router.state.location.pathname).toBe("/ai"));
  await waitFor(() => expect(useDraft.getState().past).toHaveLength(1));
  expect(router.state.location.state).toBeNull(); // a reload doesn't ask again
  expect(within(screen.getByRole("list", { name: "Chat with the cloud" })).getAllByText("Dock on the left")).toHaveLength(1);
  expect(ask).not.toHaveBeenCalled();
});

it("with Premium it goes to Claude, the build keeps the idea, and the note about each change stays away", async () => {
  ask.mockImplementation(async (_, on) => { on?.({ doing: "design", design: { idea: "A race at dawn", feels: "Fast.", colours: ["#ff0000", "#00ff00"] } }); return say("Built it.", ["set_style", { name: "Dawn Race" }], ["move_dock", { side: "left" }]) as never; });
  member(); await open();
  sendFrom("Describe a desktop to Qloudy Premium", "a kart race");
  await screen.findAllByText("Built it.");
  expect(ask).toHaveBeenCalledTimes(1);
  expect(screen.getByText("A race at dawn")).toBeTruthy();
  expect(useChats.getState().chats[0].lines[1].build?.idea).toBe("A race at dawn");
  expect(document.querySelector<HTMLElement>("[data-change-toast]")!.style.visibility).toBe("hidden");
  expect(screen.getAllByRole("link", { name: /^Apply to my/ }).length).toBeGreaterThan(1); // the page's own, and the build's
});

it("what Qloudy made for another theme is named on a plain template, comes off in one step and comes back with Undo; the theme it belongs to is offered again", async () => {
  ask.mockResolvedValueOnce(say("A ring.", ring, ["set_style", { name: "Focus Room" }]) as never);
  member(); localStorage.setItem("qloudy-side", "premium");
  const router = await open("/ai");
  fireEvent.change(screen.getByLabelText("Describe your desktop"), { target: { value: "a focus ring" } }); fireEvent.click(screen.getByRole("button", { name: "Send" }));
  await screen.findAllByText("A ring.");
  await act(() => router.navigate("/dashboard"));
  await screen.findByRole("heading", { level: 2, name: "Focus Room" });
  expect(screen.queryByText(/^On top of it/)).toBeNull(); // its own theme
  act(() => useDraft.getState().pick("arena"));
  expect(screen.getByText("On top of it: Focus ring that Qloudy made.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Take it off" }));
  expect(Object.keys(useCatalogue.getState().items)).toEqual([]);
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Arena" })); // the button is gone, the keyboard keeps its place
  fireEvent.click(within(screen.getByText("Took off Focus ring.").parentElement!).getByRole("button", { name: "Undo" }));
  expect(Object.keys(useCatalogue.getState().items)).toHaveLength(1);
  const mine = within(screen.getByRole("region", { name: "Carry on with one of yours" }));
  fireEvent.click(mine.getByRole("button", { name: "Open Focus Room" }));
  expect(useDraft.getState().draft.metadata.name).toBe("Focus Room");
  expect(screen.queryByRole("region", { name: "Carry on with one of yours" })).toBeNull(); // the only one is open now: no empty box
});

it("an idea only Premium can build goes in the box, and nothing is sent until you send it", async () => {
  member(); localStorage.setItem("qloudy-side", "premium");
  await open("/ai");
  const ideas = within(screen.getByRole("group", { name: "Ideas only Premium can build" })).getAllByRole("button");
  fireEvent.click(ideas[0]);
  expect(screen.getByLabelText<HTMLTextAreaElement>("Describe your desktop").value).toBe(ideas[0].textContent);
  expect(ask).not.toHaveBeenCalled();
});
