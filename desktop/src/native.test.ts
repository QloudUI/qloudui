import { expect, it } from "vitest";
import { keepsMenu } from "./native";

const on = (el: Element) => { const e = new MouseEvent("contextmenu", { bubbles: true }); el.dispatchEvent(e); return keepsMenu(e); };

it("keeps the browser's menu in text fields and over the words you selected, nowhere else", () => {
  document.body.innerHTML = '<nav>Home</nav><p>Some words</p><input id="t"><input id="c" type="checkbox"><textarea></textarea>';
  const q = (s: string) => document.querySelector(s)!;
  expect([on(q("#t")), on(q("textarea")), on(q("#c")), on(q("nav")), on(q("p"))]).toEqual([true, true, false, false, false]);
  getSelection()!.selectAllChildren(q("p"));
  expect([on(q("p")), on(q("nav"))]).toEqual([true, false]);
});
