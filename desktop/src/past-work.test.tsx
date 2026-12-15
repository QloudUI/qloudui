import { afterEach, beforeEach, expect, it, vi, type MockInstance } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { useAgent } from "./agent";
import { useChats, wipeChats } from "./chats";
import * as server from "./community";
import { dockAt, dockOf } from "./preview";
import { templateById, useDraft } from "./theme-state";

const { useCommunity } = server;
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const say = (message: string, ...calls: [string, object][]) => ({ stop_reason: "tool_use", content: [...calls, ["say", { message }] as const].map(([name, input], i) => ({ type: "tool_use", id: `${i}`, name, input })) });
const sam = (id = "sam") => ({ id, email: "sam@example.com", joined: "2026-12-10T09:00:00Z", discord: null, premium: true, name: "Sam", username: "sam", open: false });
let ask: MockInstance<typeof server.askQloudy>;

beforeEach(async () => {
  localStorage.clear(); localStorage.setItem("qloudy-side", "premium");
  await wipeChats();
  useAgent.setState({ history: [], by: "", hits: [], key: null });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
  act(() => useCommunity.setState({ ready: true, me: sam() } as never));
  ask = vi.spyOn(server, "askQloudy");
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); act(() => useCommunity.setState({ me: null })); });

const open = async () => {
  const { routes } = await import("./App");
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/ai"] })} />);
  await screen.findByRole("heading", { level: 1, name: "Qloudy Agent" });
};
const send = (text: string) => { fireEvent.change(screen.getByLabelText("Describe your desktop"), { target: { value: text } }); fireEvent.click(screen.getByRole("button", { name: "Send" })); };
const past = () => within(screen.getByRole("region", { name: "Past work" }));
const talk = () => screen.getByRole("list", { name: "Chat with the cloud" }).textContent;
const side = () => dockAt(dockOf(useDraft.getState().draft).frame);

it("keeps a Premium chat, lists what it built and changed, and goes back to both", async () => {
  ask.mockResolvedValueOnce(say("Dock on the left.", ["move_dock", { side: "left" }]) as never);
  await open();
  send("A calm study desk");
  await screen.findAllByText("Dock on the left.");
  fireEvent.click(past().getByRole("button", { name: "New chat" }));
  expect(screen.getByRole("heading", { name: "What should we build?" })).toBeTruthy();
  act(() => useDraft.getState().pick("arena"));
  fireEvent.click(past().getByRole("radio", { name: "Changes" }));
  expect(past().getByText("Dock moved to the left")).toBeTruthy();
  fireEvent.click(past().getByRole("radio", { name: "Builds" }));
  fireEvent.click(past().getByRole("button", { name: "A calm study desk" }));
  expect(talk()).toContain("Dock on the left.");
  expect(useDraft.getState().baseId).toBe("arena"); // reading an old chat changes nothing by itself
  fireEvent.click(screen.getByRole("button", { name: "Open this chat's build" }));
  expect([useDraft.getState().baseId, side()]).toEqual(["midnight-city", "left"]);
  ask.mockResolvedValueOnce(say("Darker.") as never);
  send("darker");
  await screen.findAllByText("Darker.");
  expect(ask.mock.calls[1][0].history).toEqual([{ role: "user", content: "A calm study desk" }, { role: "assistant", content: "Dock on the left." }]);
  expect(useChats.getState().chats).toHaveLength(1);
});

it("Stop and moving to another chat drop the answer: it changes nothing, and the question can be sent again", async () => {
  let reply!: (x: unknown) => void;
  ask.mockImplementationOnce(() => new Promise((ok) => { reply = ok as never; }));
  await open();
  const was = useDraft.getState().draft;
  send("dock left please");
  fireEvent.click(await screen.findByRole("button", { name: "Stop" }));
  await act(async () => { reply(say("Too late.", ["move_dock", { side: "left" }])); await Promise.resolve(); });
  expect(useDraft.getState().draft).toBe(was);
  expect(talk()).not.toContain("Too late.");
  expect(useAgent.getState().history).toEqual([]);
  ask.mockResolvedValueOnce(say("Here it is.", ["move_dock", { side: "left" }]) as never);
  fireEvent.click(screen.getByRole("button", { name: "Send it again" }));
  await screen.findAllByText("Here it is.");
  expect(useChats.getState().chats[0].lines.map((l) => l.text)).toEqual(["dock left please", "Here it is."]);
});

it("a change taken back leaves the lists, a deleted chat can come back, and signing out clears the screen", async () => {
  ask.mockResolvedValueOnce(say("Done.", ["move_dock", { side: "left" }]) as never);
  await open();
  send("left");
  await screen.findAllByText("Done.");
  fireEvent.click(screen.getByRole("button", { name: "Undo this change" }));
  expect(side()).not.toBe("left");
  fireEvent.click(past().getByRole("radio", { name: "Builds" }));
  expect(past().getByText(/What a chat makes shows up here/)).toBeTruthy();
  fireEvent.click(past().getByRole("radio", { name: "Chats" }));
  fireEvent.click(past().getByRole("button", { name: "Delete left" }));
  await waitFor(() => expect(past().queryByRole("button", { name: "left" })).toBeNull());
  await waitFor(() => expect(document.activeElement?.textContent?.trim()).toBe("Undo")); // the row is gone: focus is on the way back
  fireEvent.click(document.activeElement!);
  expect(await past().findByRole("button", { name: "left" })).toBeTruthy();
  act(() => useCommunity.setState({ me: null }));
  expect(screen.queryByRole("region", { name: "Past work" })).toBeNull();
  expect(useChats.getState().chats).toEqual([]);
});

it("an answer that comes after signing out changes nothing, and the next chat starts without the last one's words", async () => {
  ask.mockResolvedValueOnce(say("One.") as never);
  await open();
  send("first");
  await screen.findAllByText("One.");
  let reply!: (x: unknown) => void;
  ask.mockImplementationOnce(() => new Promise((ok) => { reply = ok as never; }));
  const was = useDraft.getState().draft;
  send("second");
  act(() => useCommunity.setState({ me: null }));
  await act(async () => { reply(say("Late.", ["move_dock", { side: "left" }])); await Promise.resolve(); });
  expect(useDraft.getState().draft).toBe(was);
  act(() => useCommunity.setState({ me: sam() } as never));
  expect(useAgent.getState().history).toEqual([]);
  await past().findByRole("button", { name: "first" });
  expect(screen.queryByRole("button", { name: "Stop" })).toBeNull();
});

it("several deleted in a row come back together", async () => {
  await open();
  for (const x of ["one", "two"]) { ask.mockResolvedValueOnce(say(`Reply ${x}.`) as never); send(x); await screen.findAllByText(`Reply ${x}.`); fireEvent.click(past().getByRole("button", { name: "New chat" })); }
  for (const x of ["one", "two"]) { fireEvent.click(past().getByRole("button", { name: `Delete ${x}` })); await waitFor(() => expect(past().queryByRole("button", { name: x })).toBeNull()); }
  await waitFor(() => expect(document.activeElement?.textContent?.trim()).toBe("Undo"));
  fireEvent.click(document.activeElement!);
  await past().findByRole("button", { name: "one" }); await past().findByRole("button", { name: "two" });
});

it("the free side keeps nothing", async () => {
  await open();
  fireEvent.click(screen.getAllByRole("radio", { name: "Chat" })[0]);
  send("dock on the left");
  expect(talk()).toContain("The dock is on the left now.");
  expect([useChats.getState().chats, ask.mock.calls]).toEqual([[], []]);
});
