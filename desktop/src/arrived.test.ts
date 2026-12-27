import { beforeEach, expect, it } from "vitest";
import { arrived, looked, reopen } from "./arrived";

beforeEach(() => { localStorage.clear(); reopen(); });
it("shows what came since the last visit, keeps it for that visit, and shows nothing on the first one", () => {
  expect(arrived(["a", "b"]).size).toBe(0);
  looked(["a", "b"]);
  reopen();
  expect([...arrived(["a", "b", "c"])]).toEqual(["c"]);
  looked(["a", "b", "c"]);
  expect([...arrived(["a", "b", "c"])]).toEqual(["c"]); // still there when you come back to the page
  reopen();
  expect(arrived(["a", "b", "c"]).size).toBe(0);
});
it("an offline visit, with the shorter list the app was built with, doesn't make old things new again", () => {
  looked(["a", "b", "site-only"]); reopen();
  looked(["a", "b"]); reopen();
  expect(arrived(["a", "b", "site-only"]).size).toBe(0);
});
it("a list that couldn't load, or a damaged note, doesn't make everything new", () => {
  looked([]); reopen();
  expect(arrived(["a"]).size).toBe(0);
  localStorage.setItem("market-seen", "{oops"); reopen();
  expect(arrived(["a"]).size).toBe(0);
});
