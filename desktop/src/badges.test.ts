import { describe, expect, it } from "vitest";
import { badgesOf, type Facts } from "./badges";

const base: Facts = { joined: "2026-12-10T09:00:00Z", profile: null, themes: [] };
const ids = (f: Facts, own = true) => badgesOf(f, own).map((b) => `${b.id}${b.earned ? "+" : "-"}`);
const themes = (k: number) => Array.from({ length: k }, (_, i) => ({ published_at: `2026-12-1${k - i}T10:00:00Z` })); // newest first, as listed

describe("badges", () => {
  it("gives a new account First light on the day it joined, and shows what's left to earn", () => {
    const b = badgesOf(base, true);
    expect(ids(base)).toEqual(["first-light+", "name-tag-", "first-drop-", "downpour-", "linked-up-", "silver-lining-"]);
    expect(b[0].on).toBe(base.joined);
    expect(b.find((x) => x.id === "downpour")).toMatchObject({ progress: [0, 5], hint: "Publish 5 themes", on: undefined });
  });

  it("dates First drop and Downpour by the first and fifth themes published, whatever order they're listed in", () => {
    const b = badgesOf({ ...base, profile: { bio: "", since: "2026-12-10T10:00:00Z", number: 300 }, themes: themes(6) }, true);
    expect(b.find((x) => x.id === "first-drop")).toMatchObject({ earned: true, on: "2026-12-11T10:00:00Z" });
    expect(b.find((x) => x.id === "downpour")).toMatchObject({ earned: true, on: "2026-12-15T10:00:00Z", progress: undefined, hint: undefined });
  });

  it("shows Early cloud only once earned, by one of the first 100 profiles", () => {
    expect(ids({ ...base, profile: { bio: "Ink.", since: "x", number: 101 } })).not.toContain("early-cloud-");
    expect(ids({ ...base, profile: { bio: "Ink.", since: "x", number: 100 } })).toContain("early-cloud+");
    expect(ids({ ...base, profile: { bio: "Ink.", since: "x", number: null } })).not.toContain("early-cloud+");
  });

  it("adds what the Discord gave, as earned badges, after the rest", () => {
    const b = badgesOf({ ...base, discord: { since: "2026-12-12" }, rewards: [{ id: "r1", title: "Contest winner", about: "", given_at: "2026-12-13" }] }, true);
    expect(b[b.length - 1]).toMatchObject({ id: "reward-r1", title: "Contest winner", about: "Given by the QloudUI Discord", earned: true, on: "2026-12-13", discord: true });
    expect(b.find((x) => x.id === "linked-up")).toMatchObject({ earned: true, on: "2026-12-12" });
  });

  it("gives Name tag for a bio, not just for having a profile", () => {
    expect(ids({ ...base, profile: { bio: "", since: "x", number: 300 } })).toContain("name-tag-");
    expect(ids({ ...base, profile: { bio: "Ink.", since: "x", number: 300 } })).toContain("name-tag+");
  });

  it("on someone else's profile shows only earned ones, from whatever the server handed out", () => {
    const f: Facts = { ...base, profile: { bio: "Ink.", since: "x", number: 7 }, themes: themes(1), premium: true, discord: { since: "y" }, rewards: [{ id: "r", title: "R", about: "", given_at: "z" }] };
    expect(ids(f, false)).toEqual(["first-light+", "name-tag+", "first-drop+", "early-cloud+", "linked-up+", "silver-lining+", "reward-r+"]);
    expect(ids({ joined: null, profile: f.profile, themes: f.themes }, false)).toEqual(["name-tag+", "first-drop+", "early-cloud+"]); // a server from before the badge switch
  });
});
