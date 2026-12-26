// @vitest-environment jsdom
import { beforeAll, beforeEach, expect, it } from "vitest";

const point = (type: string, on: EventTarget, at: MouseEventInit = {}) => on.dispatchEvent(new MouseEvent(type, { bubbles: true, ...at }));
const held = () => document.querySelectorAll(".is-held").length;

beforeAll(async () => {
  window.matchMedia ??= ((media: string) => ({ media, matches: false, addEventListener() {}, removeEventListener() {} })) as never;
  await import("./glass.js" as string);
});
beforeEach(() => { document.body.innerHTML = '<button class="btn" id="a"><span>Go</span></button><button class="glass" id="b">Mac</button><button class="btn" id="off" disabled>No</button><p id="p">text</p>'; });
const el = (id: string) => document.getElementById(id)!;

it("answers when the finger goes down, also on the words inside, and lets go", () => {
  point("pointerdown", el("a").firstElementChild!); expect(el("a").classList.contains("is-held")).toBe(true);
  point("pointerup", document.body); expect(held()).toBe(0); expect(el("a").style.transform).toBe("");
});
it("never stays pressed: a scroll, another window or the next press ends it", () => {
  point("pointerdown", el("a")); point("pointercancel", document.body); expect(held()).toBe(0);
  point("pointerdown", el("a")); window.dispatchEvent(new Event("blur")); expect(held()).toBe(0);
  point("pointerdown", el("a")); point("pointerdown", el("b")); expect(held()).toBe(1); expect(el("b").classList.contains("is-held")).toBe(true); point("pointerup", document.body);
});
it("a second finger neither moves nor ends the first one's press", () => {
  const second = (type: string, on: EventTarget) => { const e = new MouseEvent(type, { bubbles: true }); Object.defineProperty(e, "isPrimary", { value: false }); on.dispatchEvent(e); };
  point("pointerdown", el("a")); second("pointerdown", el("b")); second("pointerup", el("b")); expect(held()).toBe(1); expect(el("a").classList.contains("is-held")).toBe(true); point("pointerup", document.body); expect(held()).toBe(0);
});
it("leaves a right click, a button that is off and plain text alone", () => {
  point("pointerdown", el("a"), { button: 2 }); point("pointerdown", el("off")); point("pointerdown", el("p")); expect(held()).toBe(0);
});
