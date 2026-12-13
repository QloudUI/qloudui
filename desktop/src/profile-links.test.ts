import { describe, expect, it } from "vitest";
import { linksOf, readLink } from "./profile-links";

describe("profile links", () => {
  it("keeps just the name, however it was typed or pasted", () => {
    for (const s of ["sam.desk", "@sam.desk", "instagram.com/sam.desk", "https://www.instagram.com/sam.desk/?igsh=1"]) expect(readLink("instagram", s)).toBe("sam.desk");
    expect(readLink("x", "https://twitter.com/sam")).toBe("sam");
    expect(readLink("youtube", "https://m.youtube.com/@sam-desk/videos")).toBe("sam-desk");
    expect(readLink("reddit", "reddit.com/u/sam")).toBe("sam");
    for (const s of ["m.sam", "@m.sam", "instagram.com/m.sam"]) expect(readLink("instagram", s)).toBe("m.sam"); // not a phone address
  });

  it("turns down what isn't a name on that site", () => {
    expect(readLink("instagram", "https://evil.com/instagram.com/sam")).toBeNull();
    expect(readLink("youtube", "https://youtube.com/channel/UC123")).toBeNull(); // that link has no @name in it
    expect(readLink("github", "")).toBeNull();
    expect(readLink("github", "sam smith")).toBeNull();
  });

  it("takes a website with or without https://, and nothing that isn't one", () => {
    expect(readLink("website", "sam.dev")).toBe("https://sam.dev");
    expect(readLink("website", "https://Sam.dev/desks?x=1")).toBe("https://sam.dev/desks?x=1");
    for (const bad of ["http://sam.dev", "javascript:alert(1)", "https://sam.dev@evil.com", "https://127.0.0.1", "sam", "https://sam.dev:8080"]) expect(readLink("website", bad)).toBeNull();
  });

  it("shows only good links, the website by its real host, whatever the server sent", () => {
    expect(linksOf({ website: "https://www.sam.dev/a", tiktok: "sam", github: "a/b", bank: "x", x: 7 }).map((l) => [l.id, l.text, l.href])).toEqual([
      ["website", "sam.dev", "https://www.sam.dev/a"], ["tiktok", "@sam", "https://tiktok.com/@sam"],
    ]);
    expect(linksOf({ website: "https://a.com]/", github: "sam" }).map((l) => l.id)).toEqual(["github"]); // one bad address doesn't take the page down
    expect(linksOf({ website: "https://xn--a.com", github: "sam" }).map((l) => l.id)).toContain("github");
    expect(linksOf(null)).toEqual([]);
    expect(linksOf("x")).toEqual([]);
  });
});
