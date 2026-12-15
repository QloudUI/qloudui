import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAgent } from "./agent";
import { answered, asked, buildsIn, changesIn, dayGroup, markUndone, newChat, openChat, putBack, readChat, removeChat, renameChat, themeOf, titleFrom, useChats, wipeChats } from "./chats";
import { useCommunity } from "./community";
import { templateById } from "./theme-state";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const me = (id: string) => ({ id, email: `${id}@example.com`, joined: "2026-12-10T09:00:00Z", discord: null, premium: true, name: id, username: id, open: false });
const signIn = async (id: string | null) => { useCommunity.setState({ ready: true, me: id ? me(id) : null } as never); await expect.poll(() => useChats.getState().ready).toBe(true); };
const build = (did: string, id = "arena") => ({ baseId: id, theme: templateById(id), did });
const all = () => useChats.getState().chats;

beforeEach(async () => { await wipeChats(); await signIn(null); useAgent.setState({ history: [], by: "" }); });

describe("saved Premium chats", () => {
  it("keeps a chat, its builds and what Claude remembers, and carries on from them after a restart", async () => {
    await signIn("sam");
    const id = asked("A calm study desk");
    useAgent.setState({ by: "premium sam", history: [{ role: "user", content: "A calm study desk" }, { role: "assistant", content: "Done." }] });
    answered(id, { text: "Done.", build: build("Switched to Arena") });
    expect(asked("darker")).toBe(id); // the same chat goes on
    answered(id, { text: "Darker now." });
    await signIn(null); // signed out: nothing on screen
    expect(all()).toEqual([]);
    useAgent.setState({ history: [], by: "" });
    await signIn("sam");
    expect(all()).toHaveLength(1);
    expect(all()[0]).toMatchObject({ title: "A calm study desk", lines: [{ text: "A calm study desk" }, { text: "Done.", build: { did: "Switched to Arena" } }, { text: "darker" }, { text: "Darker now." }] });
    expect(useChats.getState().current).toBeNull(); // opens on a new chat
    openChat(id);
    expect(useAgent.getState()).toMatchObject({ by: "premium sam", history: [{ content: "A calm study desk" }, { content: "Done." }] });
    newChat();
    expect(useAgent.getState().history).toEqual([]);
  });

  it("one person's chats never show for another", async () => {
    await signIn("sam"); asked("mine");
    await signIn("alex");
    expect(all()).toEqual([]);
    asked("theirs");
    expect(all().map((c) => c.title)).toEqual(["theirs"]);
    await signIn("sam");
    expect(all().map((c) => c.title)).toEqual(["mine"]);
  });

  it("deletes with a way back, renames, and deletes everything of one account", async () => {
    await signIn("sam");
    const id = asked("one"); renameChat(id, "  Study   night "); renameChat(id, "   ");
    expect(all()[0].title).toBe("Study night");
    const gone = await removeChat(id);
    expect([all(), useChats.getState().current]).toEqual([[], null]);
    expect(await putBack(gone!)).toBe(true);
    expect(all()).toHaveLength(1);
    await signIn("alex"); asked("other");
    expect(await wipeChats("sam")).toHaveLength(1);
    expect(all().map((c) => c.title)).toEqual(["other"]);
    await signIn("sam");
    expect(all()).toEqual([]);
  });

  it("lists one build per chat and every change, without the ones taken back", async () => {
    await signIn("sam");
    const id = asked("x");
    answered(id, { text: "a", build: build("Switched to Arena") });
    answered(id, { text: "b", build: build("Dock moved to the left", "ink-paper") });
    const last = answered(id, { text: "c", build: build("Accent changed") });
    newChat(); asked("only words");
    expect(changesIn(all())).toHaveLength(3);
    markUndone(id, last);
    expect(changesIn(all())).toHaveLength(2);
    expect(buildsIn(all()).map((b) => [b.line.build.did, b.steps])).toEqual([["Dock moved to the left", 2]]);
  });

  it("drops what it can't read, and a theme that no longer passes the check can't be opened", () => {
    const ok = { id: "a", owner: "o", title: "t", started: 1, at: 1, lines: [{ id: "1", who: "me", text: "hi", at: 1, files: [{ name: "x", url: "https://evil.example/x.png" }] }, null, { id: 2 }], history: [{ role: "system", content: "no" }, { role: "user", content: "hi" }] };
    expect(readChat(ok)).toMatchObject({ lines: [{ text: "hi", files: [{ name: "x", url: undefined }] }], history: [{ role: "user", content: "hi" }] });
    for (const bad of [null, "x", {}, { ...ok, lines: [] }, { ...ok, at: "now" }]) expect(readChat(bad)).toBeNull();
    expect(themeOf(build("ok"))).toBeTruthy();
    expect(themeOf({ ...build("bad"), theme: { nope: 1 } as never })).toBeNull();
  });

  it("names a chat after how it begins, and groups by day", () => {
    expect(titleFrom("  make\n it   pink ")).toBe("make it pink");
    expect(titleFrom("", [{ name: "desk.png" }])).toBe("desk.png");
    expect(titleFrom("recreate this whole desktop with calm paper colours and a tall clock")).toBe("recreate this whole desktop with calm paper…");
    const now = new Date(2026, 11, 16, 9).getTime(), back = (d: number, h = 9) => new Date(2026, 11, 16 - d, h).getTime();
    expect([back(0, 0), back(1, 23), back(7), back(8), back(40)].map((t) => dayGroup(t, now))).toEqual(["Today", "Yesterday", "Last 7 days", "December 2026", "November 2026"]);
  });
});
