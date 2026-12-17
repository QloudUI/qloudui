import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { routes } from "./App";
import { fixtureSource, getItem } from "./catalogue";
import { useCatalogue } from "./catalogue-store";
import { startCommunity, useCommunity } from "./community";
import { useLibrary } from "./library";
import { templateById, useDraft } from "./theme-state";
import { shared } from "./things";
import type { Listed } from "./community";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const ME = "11111111-1111-4111-8111-111111111111", THEM = "22222222-2222-4222-8222-222222222222", ID = "33333333-3333-4333-8333-333333333333";
beforeEach(() => {
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  useCatalogue.setState({ items: {}, on: {} }, true); useLibrary.setState({ items: [] });
  useDraft.setState({ baseId: "midnight-city", draft: templateById("midnight-city"), undo: null, parkedClock: null, past: [], future: [] });
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); act(() => useCommunity.setState({ me: null })); });
const open = async (to: string) => { render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [to] })} />); await screen.findByRole("heading", { level: 1, name: "Marketplace" }); };
const download = async (...names: string[]) => { const l = await fixtureSource.list(); for (const n of names) await getItem(l.find((e) => e.name === n)!); };
const section = (name: RegExp) => within(screen.getByRole("heading", { level: 3, name }).closest("section")!);
/** A theme someone else made, as it sits in your themes after Get. */
const theirs = () => { const t = structuredClone(templateById("study-os")); t.metadata.id = "theirs-1"; t.metadata.name = "Night Harbour"; return { id: "theirs-1", baseId: "study-os", savedAt: 1, theme: t, versions: [], from: { id: ID, by: "@mara", owner: THEM } }; };

describe("Downloaded", () => {
  it("is empty at first, and says where to start", async () => {
    await open("/market/downloaded");
    expect(await screen.findByText("Nothing downloaded yet")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Browse the Marketplace" }).getAttribute("href")).toBe("/market");
  });

  it("lists all you have, what's in use first, and switches between them", async () => {
    await download("Harbor", "Glass Rail", "Pulse"); useLibrary.setState({ items: [theirs()] });
    await open("/market/downloaded");
    expect(await screen.findByText(/4 saved, 0 in use/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /^Downloaded 4/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: /@mara/ }).getAttribute("href")).toBe(`/profile?id=${THEM}`);
    fireEvent.click(screen.getByRole("button", { name: "Use Harbor" }));
    await waitFor(() => expect(section(/^In use/).getByText("Harbor")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Use Glass Rail" }));
    await waitFor(() => expect(section(/^In use/).getByText("Glass Rail")).toBeTruthy());
    expect(section(/^Ready to use/).getByText("Harbor")).toBeTruthy(); // still there, for the next switch
    fireEvent.click(screen.getByRole("button", { name: "Use Night Harbour" }));
    await waitFor(() => expect(useDraft.getState().draft.metadata.name).toBe("Night Harbour"));
    fireEvent.click(screen.getByRole("radio", { name: "Docks 2" }));
    expect(screen.queryByText("Pulse")).toBeNull();
  });

  it("removes one from this computer, asking first for a theme", async () => {
    await download("Harbor"); useLibrary.setState({ items: [theirs()] });
    await open("/market/downloaded");
    fireEvent.click(await screen.findByRole("button", { name: "Remove Harbor" }));
    expect(useCatalogue.getState().items).toEqual({});
    const ask = vi.fn(() => false); vi.stubGlobal("confirm", ask);
    fireEvent.click(screen.getByRole("button", { name: "Remove Night Harbour" }));
    expect(ask).toHaveBeenCalled(); expect(useLibrary.getState().items).toHaveLength(1);
    ask.mockReturnValue(true); fireEvent.click(screen.getByRole("button", { name: "Remove Night Harbour" }));
    expect(useLibrary.getState().items).toHaveLength(0);
    expect(await screen.findByText("Nothing downloaded yet")).toBeTruthy();
  });

  it("asks before deleting what Qloudy made, as nobody else has a copy", async () => {
    await download("Harbor"); const { entry, item } = Object.values(useCatalogue.getState().items)[0];
    act(() => useCatalogue.setState({ items: { "made-dock-mine": { entry: { ...entry, id: "made-dock-mine", name: "My Dock" }, item } as never } }));
    await open("/market/downloaded");
    const ask = vi.fn(() => false); vi.stubGlobal("confirm", ask);
    fireEvent.click(await screen.findByRole("button", { name: "Delete My Dock" }));
    expect(ask).toHaveBeenCalled(); expect(Object.keys(useCatalogue.getState().items)).toEqual(["made-dock-mine"]);
    ask.mockReturnValue(true); fireEvent.click(screen.getByRole("button", { name: "Delete My Dock" }));
    expect(useCatalogue.getState().items).toEqual({});
  });

  it("keeps a shelf in the address, so going back lands on it", async () => {
    await open("/market?kind=dock&q=glass");
    expect((await screen.findByRole("tab", { name: /^Parts/ })).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: /^Docks/ }).checked).toBe(true);
    fireEvent.click((await screen.findAllByRole("link", { name: "Glass Rail" }))[0]);
    expect((await screen.findByRole("link", { name: "Back to Discover" })).getAttribute("href")).toBe("/market?kind=dock&q=glass");
  });
});

describe("something from the community", () => {
  const row = (x: Partial<Listed>): Listed => ({ id: ID, owner: THEM, kind: "dock", name: "Salt Lamp", about: "", file: `${THEM}/${ID}.json`, picture: null, bytes: 10, sha256: "a".repeat(64), published_at: "2026-12-16T10:00:00Z", profiles: { name: "Mara", username: "mara" }, ...x }) as Listed;
  it("a dock can be got, and it must match the size and fingerprint the server wrote down", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co"); vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const e = (await fixtureSource.list()).find((x) => x.name === "Harbor")!, bytes = await fixtureSource.file(e);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(bytes as BodyInit)));
    useCommunity.setState({ ready: false }); startCommunity(); await waitFor(() => expect(useCommunity.getState().ready).toBe(true)); // the client first says nobody is signed in, once
    act(() => useCommunity.setState({ ready: true, me: { id: ME, name: "Sam" } as never }));
    const { get } = await import("./things"), good = shared(row({ bytes: bytes.length, sha256: e.sha256 }));
    expect((await get(good)).ok).toBe(true);
    expect(useCatalogue.getState().items[ID].by).toEqual({ id: THEM, name: "@mara" });
    useCatalogue.setState({ items: {}, on: {} }, true);
    const bad = await get(shared(row({ bytes: bytes.length })));
    expect(bad.ok).toBe(false); expect(useCatalogue.getState().items).toEqual({});
  });
});

describe("Publish", () => {
  const signIn = async (x: object = {}) => { useCommunity.setState({ ready: false }); startCommunity(); await waitFor(() => expect(useCommunity.getState().ready).toBe(true), { timeout: 400 }).catch(() => {}); /* the client first says nobody is signed in, once */ act(() => useCommunity.setState({ ready: true, me: { id: ME, email: "sam@example.com", joined: "2026-12-10T09:00:00Z", discord: null, premium: false, name: "Sam", username: "sam", open: true, ...x } as never })); };
  const server = (subs: unknown[] = []) => { vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co"); vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test"); vi.stubGlobal("fetch", vi.fn(async (u: RequestInfo | URL) => new Response(JSON.stringify(String(u).includes("/rest/v1/submissions") ? subs : []), { headers: { "content-type": "application/json" } }))); };

  it("offers your own work, never what someone else made, and asks you to accept the rules", async () => {
    server(); useLibrary.setState({ items: [theirs(), { ...theirs(), id: "mine-1", from: undefined, theme: { ...theirs().theme, metadata: { ...theirs().theme.metadata, id: "mine-1", name: "My Desk" } } }] });
    await open("/market/publish"); await signIn();
    expect(await screen.findByRole("radio", { name: /My Desk/ })).toBeTruthy();
    expect(screen.queryByRole("radio", { name: /Night Harbour/ })).toBeNull();
    const send = screen.getByRole("button", { name: "Submit for the check" });
    expect(send.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(screen.getByRole("checkbox", { name: /follows the rules/ }));
    expect(send.getAttribute("aria-disabled")).toBe("false");
  });

  it("lists what wasn't published, with the reasons", async () => {
    const no = (id: string, name: string, problem: string, at: string) => ({ id, kind: "theme", name, state: "refused", problems: [problem], created_at: at });
    server([no("s1", "Shop Window", "The description has a price in it.", "2026-12-17T10:00:00Z"), no("s0", "Shop Window", "It has a link.", "2026-12-17T09:00:00Z")]);
    await open("/market/publish"); await signIn();
    const list = (await screen.findByRole("heading", { name: "Not published" })).closest("section")!;
    expect(list.textContent).toContain("The description has a price in it.");
    expect(list.textContent).not.toContain("It has a link."); // an earlier try of the same thing
  });
});
