import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
// @ts-expect-error a plain script of the website build
import { owner, page, PAGES } from "../../scripts/legal.mjs";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const words = import.meta.glob<string>("../../legal/*.html", { query: "?raw", import: "default", eager: true });
const SET = { VITE_LEGAL_DATE: "2027-01-31", LEGAL_NAME: "Test & Sons", LEGAL_ADDRESS: "1 Example Street, Exampletown", LEGAL_EMAIL: "help@example.com" };
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.resetModules(); });

describe("the privacy policy and the terms", () => {
  it("wait for the owners' date, and stop the build when the rest is missing or wrong", () => {
    expect(owner({ ...SET, VITE_LEGAL_DATE: " " })).toBeNull();
    for (const bad of [{ LEGAL_NAME: "" }, { LEGAL_EMAIL: "help" }, { LEGAL_EMAIL: 'a@b.c"><script>' }, { VITE_LEGAL_DATE: "31/01/2027" }, { VITE_LEGAL_DATE: "2027-02-30" }]) expect(() => owner({ ...SET, ...bad }), JSON.stringify(bad)).toThrow(/LEGAL_/);
  });

  it("are written with who runs QloudUI, as text, and leave no gap", () => {
    for (const p of PAGES) {
      const html: string = page(p, words[`../../legal/${p.file}.html`], owner({ ...SET, LEGAL_VAT: "IT00000000000" }));
      expect(html).toContain("Test &amp; Sons, 1 Example Street, Exampletown, VAT number IT00000000000");
      expect(html).toContain('href="mailto:help@example.com"');
      expect(html).toContain("Last changed on 31 January 2027");
      expect(html).not.toMatch(/\{\{|TO DECIDE|undefined|<script/);
    }
    expect(() => page(PAGES[0], "{{phone}}", owner(SET))).toThrow(/phone/);
    for (const p of PAGES) expect(page(p, words[`../../legal/${p.file}.html`], owner({ ...SET, LEGAL_NAME: "QloudUI", LEGAL_ADDRESS: undefined }))).toMatch(/<p>QloudUI\. (For|Write)/); // without an address
  });

  it("are linked from Settings and the sign-in only once they exist", async () => {
    for (const day of ["", "2027-01-31"]) {
      vi.resetModules(); vi.stubEnv("VITE_LEGAL_DATE", day);
      const { SettingsPage } = await import("./settings"), { SignIn } = await import("./profile");
      render(<MemoryRouter><SettingsPage /><SignIn /></MemoryRouter>);
      expect(screen.queryAllByRole("link", { name: "privacy policy" }).map((a) => a.getAttribute("href"))).toEqual(day ? Array(2).fill("https://qloudui.com/privacy/") : []);
      expect(screen.queryAllByRole("link", { name: "terms of use" })).toHaveLength(day ? 2 : 0);
      cleanup();
    }
  });
});
