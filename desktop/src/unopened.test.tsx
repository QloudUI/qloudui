import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { templateById, useDraft, loadDraft } from "./theme-state";
import { loadLibrary, useLibrary } from "./library";
import { savedDock } from "./my-apps";
import { savedBar } from "./taskbar-window";
import { removeAside, useUnopened } from "./unopened";
import { UnopenedNote } from "./unopened-note";
import { exportLibrary, importLibrary } from "./backup";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const L = () => useLibrary.getState();
const saved = (id: string, name: string, base = "arena") => { const t = structuredClone(templateById(base)); t.metadata = { ...t.metadata, id, name }; return { id, baseId: base, savedAt: 1, theme: t, versions: [] }; };
beforeEach(() => { localStorage.clear(); useUnopened.setState({ items: [] }); useLibrary.setState({ items: [] }); useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] }); });
afterEach(cleanup);

describe("a saved theme that fails the check is kept apart, not lost", () => {
  it("survives load and a later save, is listed, and can be exported or removed", () => {
    const bad = { ...saved("old-one", "Old one"), theme: { ...saved("old-one", "Old one").theme, surprise: 1 } };
    localStorage.setItem("theme-library", JSON.stringify([saved("keep-me", "Keep me"), bad]));
    expect(loadLibrary().map((s) => s.id)).toEqual(["keep-me"]);
    useLibrary.setState({ items: loadLibrary() });
    expect(L().save(templateById("midnight-city"), "midnight-city", "Another").ok).toBe(true); // writes the library back
    expect(localStorage.getItem("theme-library")).not.toMatch(/old-one/);
    expect(useUnopened.getState().items).toHaveLength(1);
    expect(JSON.parse(useUnopened.getState().items[0].raw).id).toBe("old-one"); // the raw text is whole
    loadLibrary(); // loading again doesn't list it twice
    expect(useUnopened.getState().items).toHaveLength(1);
    render(<UnopenedNote />);
    expect(screen.getByRole("heading", { name: "1 saved theme couldn't be opened" })).toBeTruthy();
    expect(screen.getByText(/Old one/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Export the file" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Remove Old one/ }));
    expect(useUnopened.getState().items).toHaveLength(0);
  });

  it("loses none when many fail at once, and keeps the whole library as it was before the next save", () => {
    const bad = Array.from({ length: 35 }, (_, i) => ({ ...saved(`old-${i}`, `Old ${i}`), theme: { ...saved(`old-${i}`, `Old ${i}`).theme, surprise: i } }));
    const whole = JSON.stringify([saved("keep-me", "Keep me"), ...bad]);
    localStorage.setItem("theme-library", whole);
    useLibrary.setState({ items: loadLibrary() });
    expect(useUnopened.getState().items).toHaveLength(35); // none pushed out
    expect(L().save(templateById("midnight-city"), "midnight-city", "Another").ok).toBe(true);
    expect(localStorage.getItem("theme-library.before-check")).toBe(whole); // the original text survives the save
  });

  it("keeps a user theme whose id a template now uses, under a new id", () => {
    localStorage.setItem("theme-library", JSON.stringify([saved("arena", "My arena")]));
    const items = loadLibrary();
    expect(items).toHaveLength(1);
    expect(items[0].id).not.toBe("arena");
    expect(items[0].theme.metadata).toMatchObject({ id: items[0].id, name: "My arena" });
    expect(useUnopened.getState().items).toHaveLength(0);
  });

  it("keeps a bad draft, a bad dock and a bad taskbar copy, and unreadable library text", () => {
    localStorage.setItem("draft-theme", JSON.stringify({ baseId: "arena", draft: { format: "nope", metadata: { name: "Draft x" } } }));
    localStorage.setItem("crackedui.dock", JSON.stringify({ format: "nope" }));
    localStorage.setItem("crackedui.taskbar", JSON.stringify({ format: "nope2" }));
    localStorage.setItem("theme-library", "{ not json");
    expect(loadDraft().baseId).toBe("midnight-city");
    expect(savedDock()).toBeNull();
    expect(savedBar()).toBeNull();
    expect(loadLibrary()).toEqual([]);
    expect(useUnopened.getState().items.map((x) => x.from).sort()).toEqual(["the dock on your screen", "the taskbar on your screen", "the theme you were editing", "your theme library"]);
    for (const x of useUnopened.getState().items) removeAside(x.id);
    expect(useUnopened.getState().items).toEqual([]);
  });
});

describe("the whole-library backup", () => {
  it("round trips: export all, start over, import all", async () => {
    L().save(templateById("arena"), "arena", "Alpha"); L().save(templateById("midnight-city"), "midnight-city", "Beta");
    let blob: Blob | undefined;
    const make = URL.createObjectURL;
    URL.createObjectURL = (b: Blob | MediaSource) => { blob = b as Blob; return "blob:x"; };
    HTMLAnchorElement.prototype.click = () => {};
    const said = exportLibrary();
    URL.createObjectURL = make;
    expect(said).toMatch(/Backed up 3 themes/); // two saved, and the draft that isn't saved
    const before = L().items.map((s) => s.theme);
    L().replaceAll([]);
    const bytes = new Uint8Array(await blob!.arrayBuffer());
    expect(importLibrary(bytes, "b.json")).toMatch(/Added 3 themes/);
    expect(L().items.map((s) => s.theme.metadata.name).sort()).toEqual(["Alpha", "Beta", "Midnight City"].sort());
    for (const t of before) expect(L().items.some((s) => s.id === t.metadata.id)).toBe(true); // the same ids
    expect(importLibrary(bytes, "b.json")).toMatch(/Added 0 themes.*3 were already here/); // a second import adds nothing new
    expect(importLibrary(new TextEncoder().encode("{}"), "c.json")).toMatch(/isn't a QloudUI library backup/);
  });
});
