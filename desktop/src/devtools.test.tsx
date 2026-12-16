import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MAX_THEME_BYTES } from "./schema/raw";
import type { Theme } from "./schema/theme";
import { templateById, useDraft } from "./theme-state";
import { useLibrary } from "./library";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
beforeEach(() => { localStorage.clear(); useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), past: [], future: [] }); useLibrary.setState({ items: [] }); });
afterEach(cleanup);

describe("Developer tools", () => {
  it("checks pasted files like an import, names the field, and changes nothing", async () => {
    const { createMemoryRouter, RouterProvider } = await import("react-router");
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/devtools"] })} />);
    await screen.findByRole("heading", { level: 1, name: "Developer tools" });
    expect(screen.getByLabelText("Theme file JSON, read only").textContent).toContain('"midnight-city"');

    const box = screen.getByLabelText("Theme file to check");
    fireEvent.change(box, { target: { value: JSON.stringify(templateById("arena")) } });
    expect(screen.getByText(/It will import without problems/)).toBeTruthy();

    const bad = structuredClone(templateById("arena")) as unknown as { components: { props: { iconSize: number } }[] };
    bad.components[0].props.iconSize = 500;
    fireEvent.change(box, { target: { value: JSON.stringify(bad) } });
    expect(screen.getByText(/components\.\d\.props\.iconSize/)).toBeTruthy();
    fireEvent.change(box, { target: { value: "{" } });
    expect(screen.getByText(/not valid JSON/)).toBeTruthy();

    expect(useLibrary.getState().items).toHaveLength(0);
    expect(useDraft.getState().past).toHaveLength(0);
  });
});

describe("editing the theme file", () => {
  const draft = () => useDraft.getState().draft, box = () => screen.getByLabelText<HTMLTextAreaElement>("Theme file JSON, editing"), use = () => screen.getByRole<HTMLButtonElement>("button", { name: "Use this theme" });
  const edited = (fn: (t: Theme) => void, t = structuredClone(draft())) => { fn(t); return JSON.stringify(t); };
  const type = (value: string) => fireEvent.change(box(), { target: { value } });
  async function open() {
    const { createMemoryRouter, RouterProvider } = await import("react-router");
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/devtools"] })} />);
    fireEvent.click(await screen.findByRole("button", { name: "Edit" }));
    expect(document.activeElement).toBe(box());
  }

  it("checks as you type, names the field, and puts a passing text in the theme as one undo step", async () => {
    await open();
    const before = draft();
    type(edited((t) => { (t.components.find((c) => c.type === "dock")!.props as { iconSize: number }).iconSize = 500; }));
    expect(use().disabled).toBe(true); // at once, before the check has run
    expect(await screen.findByText(/components\.\d\.props\.iconSize/)).toBeTruthy();
    expect(use().disabled).toBe(true);
    type(" ".repeat(MAX_THEME_BYTES + 1));
    expect(await screen.findByText(/larger than 256 KB/)).toBeTruthy();
    expect(draft()).toBe(before);

    type(edited((t) => { t.designTokens.color.accent = "#ff7a59"; t.metadata.name = "By hand"; }));
    await waitFor(() => expect(use().disabled).toBe(false));
    fireEvent.click(use());
    expect([draft().designTokens.color.accent, draft().metadata.name]).toEqual(["#ff7a59", "By hand"]);
    expect(useDraft.getState().past).toHaveLength(1);
    expect(screen.getByLabelText("Theme file JSON, read only")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByText(/By hand uses your text now/)).toBeTruthy();
    act(() => useDraft.getState().back());
    expect(draft()).toEqual(before);
  });

  it("Cancel leaves the theme as it was", async () => {
    await open();
    const before = draft();
    type(edited((t) => { t.metadata.name = "Never"; }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(draft()).toBe(before);
    expect(useDraft.getState().past).toHaveLength(0);
  });

  it("says when the theme changed elsewhere, and waits for you to pick which one counts", async () => {
    await open();
    type(edited((t) => { t.metadata.name = "Mine"; }));
    await waitFor(() => expect(use().disabled).toBe(false));
    act(() => useDraft.getState().edit((d) => { d.designTokens.color.accent = "#112233"; }));
    expect(screen.getByText(/The theme changed somewhere else while you were editing/)).toBeTruthy();
    expect(use().disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Go on with my text" }));
    expect(box().value).toContain("Mine");
    expect(use().disabled).toBe(false);
    act(() => useDraft.getState().edit((d) => { d.designTokens.color.accent = "#445566"; }));
    fireEvent.click(screen.getByRole("button", { name: "Load the theme as it is now" }));
    expect(box().value).toBe(JSON.stringify(draft(), null, 2));
    expect(screen.queryByText(/The theme changed somewhere else/)).toBeNull();
  });

  it("pasted text can't switch on a shortcut or pin an app, as an import can't, but what you had already stays", async () => {
    const mine = { name: "Notes", path: "C:\\Apps\\notes.exe" }, theirs = { name: "Theirs", path: "C:\\Apps\\theirs.exe" };
    const cut = (n: number, value: string) => ({ id: `shortcut-${n}`, label: `Link ${n}`, target: { kind: "link" as const, value }, col: n, row: 0, enabled: true });
    const pin = (t: Theme, apps: (typeof mine)[]) => { for (const c of t.components) if (c.type === "dock") c.props.pinned = apps; };
    useDraft.getState().edit((d) => { pin(d, [mine]); d.shortcuts = [cut(1, "https://example.com/mine")]; });
    await open();
    type(edited((t) => { pin(t, [mine, theirs]); t.shortcuts!.push(cut(2, "https://example.com/theirs")); }));
    expect(await screen.findByText(/1 new pinned app is left out/)).toBeTruthy(); // said before it's used
    expect(screen.getByText(/1 shortcut is switched off/)).toBeTruthy();
    fireEvent.click(use());
    expect(draft().shortcuts!.map((s) => s.enabled)).toEqual([true, false]);
    expect(draft().components.flatMap((c) => (c.type === "dock" ? c.props.pinned : []))).toEqual([mine]);
  });

  it("text with another saved theme's id gets its own, so the next Save can't go over that theme", async () => {
    const other = structuredClone(templateById("arena")); other.metadata.id = "my-arena";
    useLibrary.setState({ items: [{ id: "my-arena", baseId: "arena", savedAt: 1, theme: other, versions: [] }] });
    await open();
    type(JSON.stringify(other));
    await waitFor(() => expect(use().disabled).toBe(false));
    fireEvent.click(use());
    expect(draft().metadata.id).not.toBe("my-arena");
    expect(draft().designTokens).toEqual(other.designTokens);
  });
});

describe("Typography", () => {
  it("puts the font where the clock reads it, by click and by arrow key", async () => {
    const { createMemoryRouter, RouterProvider } = await import("react-router");
    const { routes } = await import("./App");
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/typography"] })} />);
    await screen.findByRole("heading", { level: 1, name: "Typography" });
    const ui = () => useDraft.getState().draft.designTokens.typography.ui;
    fireEvent.click(screen.getByRole("radio", { name: /Serif/ }));
    expect(ui()).toBe("serif");
    fireEvent.keyDown(screen.getByRole("radiogroup", { name: "Font" }), { key: "ArrowRight" });
    expect(ui()).toBe("mono");
    expect(useDraft.getState().past).toHaveLength(2); // each pick can be undone
  });
});
