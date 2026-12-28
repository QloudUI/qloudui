import { afterEach, beforeEach, expect, it, vi, type MockInstance } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { useAgent } from "./agent";
import { useCatalogue } from "./catalogue-store";
import { readChat, useChats, wipeChats } from "./chats";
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
  await wipeChats(); useCatalogue.setState({ items: {}, on: {} });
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
  await waitFor(() => expect(ask).toHaveBeenCalledTimes(2));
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

it("a build keeps the widget Qloudy made with it: an older build opens without it, Undo and the newer one bring it back, and what you installed stays", async () => {
  const widget = { part: "widget", name: "Focus ring", width: 240, height: 120, palette: { accent: "#d4142a", text: "#ffffff", surface: "#0d090c" }, blocks: [{ block: "ring", at: [10, 10, 100, 100], reading: "cpu" }, { block: "text", at: [120, 20, 110, 40], reading: "time", size: "lg" }] };
  const have = () => Object.keys(useCatalogue.getState().items).sort(), on = () => useCatalogue.getState().on.widget;
  ask.mockResolvedValueOnce(say("Left.", ["move_dock", { side: "left" }]) as never);
  await open();
  send("dock left please");
  await screen.findAllByText("Left.");
  ask.mockResolvedValueOnce(say("Made it.", ["make_look", widget]) as never);
  send("a focus widget");
  await screen.findAllByText("Made it.");
  expect(have()).toEqual(["made-widget-focus-ring"]);
  expect(screen.getAllByText("Added Focus ring").length).toBeGreaterThan(0); // in the chat's card
  const made = useCatalogue.getState().items["made-widget-focus-ring"], mine = { entry: { ...made.entry, id: "widget-mine", name: "Mine" }, item: made.item };
  act(() => useCatalogue.setState((s) => ({ items: { ...s.items, "widget-mine": mine }, on: { widget: ["made-widget-focus-ring", "widget-mine"] } })));
  const worn = () => [...document.querySelectorAll(".build-card")].map((c) => !!c.querySelector("[data-widget-look='Focus ring']"));
  expect(worn()).toEqual([false, true]); // each card's picture shows the widgets of its own time
  fireEvent.click(screen.getByRole("button", { name: "Open this version" })); // only the first reply's: the second is on now
  expect([have(), side()]).toEqual([["widget-mine"], "left"]);
  expect(worn()).toEqual([false, true]);
  act(() => useDraft.getState().back());
  expect([have(), on()]).toEqual([["made-widget-focus-ring", "widget-mine"], ["made-widget-focus-ring", "widget-mine"]]);
  act(() => useDraft.getState().forward());
  expect(have()).toEqual(["widget-mine"]);
  // after a restart, read back from storage
  act(() => useCommunity.setState({ me: null })); act(() => useCommunity.setState({ me: sam() } as never));
  fireEvent.click(await past().findByRole("button", { name: "dock left please" }));
  fireEvent.click(screen.getByRole("button", { name: "Open this chat's build" }));
  expect(have()).toEqual(["made-widget-focus-ring", "widget-mine"]);
});

it("offers Claude's own next steps under its answer, asks Claude when one is pressed, and keeps them with the chat", async () => {
  ask.mockResolvedValueOnce({ stop_reason: "tool_use", content: [{ type: "tool_use", id: "1", name: "move_dock", input: { side: "left" } }, { type: "tool_use", id: "2", name: "say", input: { message: "A dark studio.", next: ["Add a focus timer", " ", 7, "x".repeat(200), "Add a focus timer", "Warmer light", "Bigger clock", "One too many"] } }] } as never);
  await open();
  send("a website brief");
  await screen.findAllByText("A dark studio.");
  const ideas = () => within(screen.getByRole("list", { name: "Chat with the cloud" }).parentElement!).getByRole("group", { name: "Ideas to try" });
  const words = () => within(ideas()).getAllByRole("button").map((b) => b.textContent);
  expect(words()).toEqual(["Add a focus timer", "Warmer light", "Bigger clock"]);
  expect(readChat(JSON.parse(JSON.stringify(useChats.getState().chats[0])))!.lines[1].next).toEqual(words());
  const odd = JSON.parse(JSON.stringify(useChats.getState().chats[0])); odd.lines[1].next = ["", 5, "x".repeat(61), "Fine"]; expect(readChat(odd)!.lines[1].next).toEqual(["Fine"]);
  ask.mockResolvedValueOnce(say("Timer added.") as never);
  fireEvent.click(within(ideas()).getByRole("button", { name: "Add a focus timer" }));
  await screen.findAllByText("Timer added.");
  expect(ask.mock.calls[1][0].text).toMatch(/Add a focus timer$/);
  expect(words()).not.toContain("Warmer light"); // none came with this answer, so the usual ones are back
});

it("shows what each Premium answer used and what the chat adds up to, and still does after it's reopened", async () => {
  const spent = (usd: number) => ({ read: 9000, wrote: 2000, searches: usd > 0.05 ? 1 : 0, usd });
  ask.mockResolvedValueOnce({ ...say("One."), spent: spent(0.04) } as never).mockResolvedValueOnce({ ...say("Two."), spent: spent(0.06) } as never).mockResolvedValueOnce({ ...say("Three."), spent: { usd: "free" } } as never);
  await open();
  send("first"); await screen.findAllByText("One.");
  expect(screen.getByText("Used 11,000 tokens (9,000 read, 2,000 written): $0.040")).toBeTruthy();
  send("second"); await screen.findAllByText("Two.");
  expect(screen.getByText("Used 11,000 tokens (9,000 read, 2,000 written) and 1 web search: $0.060")).toBeTruthy();
  send("third"); await screen.findAllByText("Three."); // a number that isn't one is left out
  expect(screen.getByText("This chat so far: 22,000 tokens, $0.100")).toBeTruthy();
  const saved = JSON.parse(JSON.stringify(useChats.getState().chats[0]));
  expect(readChat(saved)!.lines.map((l) => l.spent?.usd)).toEqual([undefined, 0.04, undefined, 0.06, undefined, undefined]);
});

it("the free second try stays free in the floating chat", async () => {
  ask.mockResolvedValueOnce(say("Built.", ["design", { idea: "Moon", whole_theme: true }], ["move_dock", { side: "left" }]) as never).mockResolvedValueOnce(say("Richer.") as never);
  const { routes } = await import("./App");
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/dashboard"] })} />);
  fireEvent.click(await screen.findByRole("button", { name: "Qloudy Agent chat" }));
  fireEvent.click(screen.getByRole("radio", { name: /Premium/ }));
  fireEvent.change(screen.getByRole("textbox", { name: "Message Qloudy Agent" }), { target: { value: "a moon theme" } });
  fireEvent.submit(document.querySelector("#cloud-chat form")!);
  await vi.waitFor(() => expect(ask).toHaveBeenCalledTimes(1), { timeout: 5000 });
  fireEvent.click(await screen.findByRole("button", { name: "Too plain" }, { timeout: 5000 }));
  await vi.waitFor(() => expect(ask).toHaveBeenCalledTimes(2), { timeout: 5000 });
  expect(ask.mock.calls[1][0]).toMatchObject({ again: true });
});
