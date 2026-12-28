import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { proof } from "./captcha";

let form: HTMLFormElement;
const frame = () => document.querySelector("iframe");
const say = (data: object, from: { origin?: string; source?: Window | null } = {}) => dispatchEvent(new MessageEvent("message", { data, origin: "https://qloudui.com", source: frame()?.contentWindow, ...from }));
beforeEach(() => { vi.useFakeTimers(); form = document.body.appendChild(document.createElement("form")); });
afterEach(() => { vi.useRealTimers(); document.body.replaceChildren(); });

it("asks our own page, out of sight, and hands on its proof", async () => {
  const got = proof(form);
  expect([frame()!.src, frame()!.previousSibling === form, frame()!.style.opacity]).toEqual(["https://qloudui.com/check/#", true, "0"]);
  say({ check: "wait" }); say({ check: "done", token: "t-1" });
  expect([await got, frame()]).toEqual(["t-1", null]);
});

it("shows itself when the person has to click, and waits two minutes for them", async () => {
  const input = form.appendChild(document.createElement("input")); input.focus();
  const got = proof(form), done = vi.fn(); void got.then(done);
  say({ check: "click" }); expect([frame()!.style.opacity, frame()!.style.display, document.activeElement === frame()]).toEqual(["", "block", true]); // a screen reader reads its title
  await vi.advanceTimersByTimeAsync(119_000); expect(done).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(2_000); expect([await got, frame(), document.activeElement === input]).toEqual([undefined, null, true]);
});

it("believes only that page: another origin or window can't slip in a proof", async () => {
  const got = proof(form);
  say({ check: "done", token: "evil" }, { origin: "https://qloudui.com.example.com" }); say({ check: "done", token: "evil" }, { source: window });
  expect(frame()).not.toBeNull();
  say({ check: "done" }); expect(await got).toBeUndefined(); // no key on the page: nothing to prove
});

it("goes on without one when the page doesn't come, and soon when an error page came instead", async () => {
  const slow = proof(form); await vi.advanceTimersByTimeAsync(6_000); expect(await slow).toBeUndefined();
  const got = proof(form), done = vi.fn(); void got.then(done); frame()!.dispatchEvent(new Event("load"));
  await vi.advanceTimersByTimeAsync(1_000); expect(done).toHaveBeenCalledWith(undefined);
});
