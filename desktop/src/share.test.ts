import { describe, expect, it } from "vitest";
import { drops, profileUrl, shareUrl } from "./share";

describe("the QR code", () => {
  const id = "33333333-3333-4333-8333-333333333333";
  it("always opens the public website, never this computer", () => {
    expect(profileUrl(id)).toBe(`https://qloudui.com/app/#/profile?id=${id}`);
    expect(shareUrl(id)).toBe(`https://qloudui.com/t/${id}`);
    expect(shareUrl("theme-cocoa")).toBe("https://qloudui.com/app/#/market/theme/theme-cocoa"); // one of the app's own: there's no row on the server to read its name from
  });

  it("leaves a gap for the cloud well inside what the code can lose and still be read", () => {
    for (const url of [profileUrl(id), shareUrl(id)]) {
      const { size, gap } = drops(url);
      expect((gap * gap) / (size * size)).toBeLessThan(0.04); // level M rebuilds up to about 0.15
    }
  });
});
