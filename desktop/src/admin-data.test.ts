import { describe, expect, it } from "vitest";
import { barsOf, countIn, daysUntil, IDS, lastBy, monthBack, seriesOf, signed, sumBy, sumOf, ticksFor, type Numbers } from "./admin-data";
import { SOCIALS } from "../supabase/functions/_shared/admin";

const N = { readings: [
  { day: "2026-11-28", name: "x", people: 10, posts: 2, typed: false }, { day: "2026-12-14", name: "x", people: 14, posts: null, typed: false }, { day: "2026-12-16", name: "x", people: 15, posts: 5, typed: false },
  { day: "2026-12-15", name: "reddit", people: 3, posts: 1, typed: true },
] } as unknown as Numbers;

describe("the admin page's sums", () => {
  it("lists the same accounts as the server", () => expect([...IDS].sort()).toEqual([...SOCIALS].sort()));

  it("goes back over New Year", () => {
    expect([monthBack("2026-12-16", 1), monthBack("2027-01-31", 1), monthBack("2027-01-31", 12)]).toEqual(["2026-11", "2026-12", "2026-01"]);
  });

  it("a day nobody looked keeps the last count, and there is nothing before the first one", () => {
    const b = barsOf(seriesOf(N, "x"), "2026-12-16", "month", false);
    expect(b).toHaveLength(31);
    expect([b[12].now, b[13].now, b[14].now, b[15].now, b[16].now]).toEqual([10, 14, 14, 15, null]); // tomorrow hasn't been counted
    expect([b[26].before, b[27].before, b[29].before, b[27].beforeWhen, b[30].before, b[30].beforeWhen]).toEqual([null, 10, 10, "28 November", null, ""]); // November has no 31st
    const joined = barsOf({ "2026-12-10": 2 }, "2026-12-16", "month", true);
    expect([joined[9].now, joined[10].now, joined[16].now, joined[0].before]).toEqual([2, 0, null, 0]); // tomorrow isn't 0
  });

  it("a year is 12 months: sums for things that happen, the last reading for a level", () => {
    const b = barsOf(seriesOf(N, "x"), "2026-12-16", "year", false);
    expect(b.map((x) => x.now)).toEqual([...Array(10).fill(null), 10, 15]);
    expect(b[11]).toMatchObject({ tick: "Dec", when: "December 2026 so far", current: true });
    expect(barsOf({ "2026-12-10": 2, "2026-12-11": 1, "2026-11-30": 4 }, "2026-12-16", "year", true).slice(-2).map((x) => x.now)).toEqual([4, 3]);
  });

  it("compares the same days of two months", () => {
    const s = { "2026-11-03": 2, "2026-11-20": 9, "2026-12-03": 5 };
    expect([countIn(s, "2026-12", 16), countIn(s, "2026-11", 16), countIn(s, "2026-11")]).toEqual([5, 2, 11]);
    const x = seriesOf(N, "x");
    expect([lastBy(x, "2026-11"), lastBy(x, "2026-10"), lastBy(x, "2026-12-15"), lastBy(x), lastBy({}, "2026-11")]).toEqual([10, null, 14, 15, null]);
  });

  it("an account that wasn't read keeps its last number in the total", () => {
    expect(sumOf([seriesOf(N, "x"), seriesOf(N, "reddit")])).toEqual({ "2026-11-28": 10, "2026-12-14": 14, "2026-12-15": 17, "2026-12-16": 18 });
  });

  it("an account counted for the first time doesn't count as growth", () => {
    const x = seriesOf(N, "x"), reddit = seriesOf(N, "reddit");
    expect(18 - sumBy([x, reddit], "2026-11")!).toBe(5); // X went from 10 to 15; Reddit's 3 were only counted in December
    expect(sumBy([reddit], "2026-11")).toBeNull();
  });

  it("the side of a chart has round whole numbers that reach the highest bar", () => {
    for (const max of [0, 1, 3, 4, 5, 7, 12, 37, 99, 100, 101, 2499, 1_000_000]) {
      const t = ticksFor(max);
      expect(t[0]).toBe(0);
      expect(t[t.length - 1]).toBeGreaterThanOrEqual(Math.max(max, 1));
      expect(t.length).toBeLessThanOrEqual(5);
      expect(t.every(Number.isInteger)).toBe(true);
    }
    expect(ticksFor(7)).toEqual([0, 2, 4, 6, 8]);
  });

  it("counts days left on the Italian calendar", () => {
    expect([daysUntil("2026-12-16", "2026-12-16T22:00:00Z"), daysUntil("2026-12-16", "2026-12-16T23:30:00Z"), daysUntil("2026-12-16", "2027-01-15T09:00:00Z"), daysUntil("2026-12-16", "2026-12-10T09:00:00Z")]).toEqual([0, 1, 30, -6]);
    expect([signed(3), signed(-2), signed(0)]).toEqual(["+3", "−2", "No change"]);
  });
});
