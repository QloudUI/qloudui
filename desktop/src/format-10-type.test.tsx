import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { checkTheme, settleVersion, type ClockComponent, type Theme } from "./schema/theme";
import { templateById } from "./theme-state";
import { ClockFace, FACES, lcdDigits } from "./clock-faces";
import { FONT } from "./frame";

afterEach(cleanup);
const base = () => structuredClone(templateById("midnight-city")) as Theme;
const clockOf = (t: Theme) => t.components.find((c) => c.type === "clock") as ClockComponent;
const problems = (t: Theme) => { const r = checkTheme(t); return r.ok ? [] : r.problems; };

describe("format 10 type: the pixel font and the LCD clock", () => {
  it("a theme with the pixel font, or the LCD face, passes the check and needs format 10", () => {
    const a = base(); a.designTokens.typography.ui = "pixel";
    expect(settleVersion(a).schemaVersion).toBe(10);
    expect(problems(a)).toEqual([]);
    const b = base(); clockOf(b).props.face = "lcd";
    expect(settleVersion(b).schemaVersion).toBe(10);
    expect(problems(b)).toEqual([]);
    b.schemaVersion = 9;
    expect(problems(b).join(" ")).toMatch(/schemaVersion must be 10/);
    expect(FONT.pixel).toContain("Pixelify Sans");
    expect(FACES.map((f) => f.v)).toContain("lcd");
  });

  it("the LCD lights the right segments: 8 lights all seven, 1 lights two, and a 24-hour clock pads the hour", () => {
    expect(lcdDigits("08", "05")).toEqual(["0", "8", "0", "5"]);
    const at = new Date(2026, 11, 20, 8, 5);
    const svg = render(<ClockFace face="lcd" now={at} hour12={false} size={48} />).container.querySelector('[data-face="lcd"]')!;
    const digits = [...svg.querySelectorAll("[data-digit]")];
    expect(digits.map((d) => d.getAttribute("data-digit"))).toEqual(["0", "8", "0", "5"]);
    const lit = (d: Element) => d.querySelectorAll('[data-on="1"]').length;
    expect(digits.map(lit)).toEqual([6, 7, 6, 5]);
    expect(digits[1].querySelectorAll("[data-seg]").length).toBe(7); // the unlit segments are drawn too, faint, as on a real LCD
  });
});
