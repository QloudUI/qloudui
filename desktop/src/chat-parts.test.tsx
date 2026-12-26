import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer } from "./answer";
import { nextIdeas } from "./chat-parts";
import { TEMPLATES } from "./schema/theme";
import { templateById, useDraft } from "./theme-state";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const fresh = (id: string) => useDraft.setState({ baseId: id, draft: templateById(id), undo: null, parkedClock: null, past: [], future: [] });
beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("what the chat offers to say", () => {
  it("every idea changes the theme it was offered for, on every template, and again after it was taken", () => {
    for (const { metadata: { id } } of TEMPLATES) for (const turn of [0, 1]) for (const i of [0, 1, 2]) {
      fresh(id);
      for (let again = 0; again < 2; again++) { // the second time the list has moved on: "Make it mint", not pink twice
        const idea = nextIdeas(useDraft.getState().draft, turn)[i];
        expect(answer(idea).changed, `${id}: ${idea}`).toBe(true);
      }
    }
  });

  it("the next reply offers three other ideas", () => {
    const t = TEMPLATES[0];
    expect(new Set([...nextIdeas(t, 0), ...nextIdeas(t, 1)]).size).toBe(6);
  });

  it("a template's own name switches to it, so a picture always does what it shows", () => {
    for (const t of TEMPLATES) {
      fresh(TEMPLATES.find((x) => x !== t)!.metadata.id);
      answer(t.metadata.name);
      expect(useDraft.getState().baseId).toBe(t.metadata.id);
    }
  });
});

describe("the chat on its page", () => {
  const open = async () => {
    fresh("midnight-city");
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/ai"] })} />);
    await screen.findByRole("heading", { level: 1, name: "Qloudy Agent" });
    return screen.getByLabelText("Describe your desktop") as HTMLTextAreaElement;
  };
  const type = (box: HTMLTextAreaElement, value: string) => fireEvent.change(box, { target: { value } });
  const said = () => screen.getByRole("list", { name: "Chat with the cloud" }).textContent;

  it("Enter sends; Shift+Enter, an empty box and a word still being composed don't", async () => {
    const box = await open();
    fireEvent.keyDown(box, { key: "Enter" });
    type(box, "dock on the left");
    fireEvent.keyDown(box, { key: "Enter", shiftKey: true });
    fireEvent.keyDown(box, { key: "Enter", isComposing: true });
    expect(box.value).toBe("dock on the left");
    expect(useDraft.getState().past.length).toBe(0);
    fireEvent.keyDown(box, { key: "Enter" });
    expect(box.value).toBe("");
    expect(said()).toContain("The dock is on the left now.");
  });

  it("Undo under a reply takes that message back, and only the newest change offers it", async () => {
    const box = await open(), before = useDraft.getState().draft;
    type(box, "dock on the left and pink"); fireEvent.keyDown(box, { key: "Enter" });
    const after = useDraft.getState().draft;
    type(box, "serif font"); fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getAllByRole("button", { name: "Undo this change" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Undo this change" }));
    expect(useDraft.getState().draft).toEqual(after);
    fireEvent.click(screen.getByRole("button", { name: "Undo this change" })); // the message before it is the newest change now
    expect(useDraft.getState().draft).toEqual(before);
    expect(screen.queryByRole("button", { name: "Undo this change" })).toBeNull();
    expect(screen.getAllByText("Undone.")).toHaveLength(2);
  });

  it("Undo takes the whole message back even when the history is full", async () => {
    const box = await open(), { baseId, draft } = useDraft.getState();
    useDraft.setState({ past: Array.from({ length: 100 }, () => ({ baseId, draft: templateById("arena"), parkedClock: null, off: [] })) as never });
    type(box, "dock on the left and pink"); fireEvent.keyDown(box, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Undo this change" }));
    expect(useDraft.getState().draft).toEqual(draft);
  });

  it("looking at Premium keeps what you typed and what was said; a phrase pressed there answers in the chat", async () => {
    const box = await open();
    type(box, "make it pink"); fireEvent.keyDown(box, { key: "Enter" });
    type(box, "half a thought");
    fireEvent.click(screen.getByRole("radio", { name: "Premium" }));
    expect(screen.getByRole("region", { name: "Describe a desktop, and Qloudy builds it" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Serif font" }));
    expect(screen.queryByRole("region", { name: "Describe a desktop, and Qloudy builds it" })).toBeNull();
    expect(said()).toContain("Accent set to pink.");
    expect((screen.getByLabelText("Describe your desktop") as HTMLTextAreaElement).value).toBe("half a thought");
  });
});
