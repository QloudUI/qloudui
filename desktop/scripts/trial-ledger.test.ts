// @vitest-environment node
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { ledger, Stop } from "./trial-ledger.mjs";

const file = () => join(mkdtempSync(join(tmpdir(), "trial-")), "results.json");

it("counts the real cost, and the highest one when a call may have been billed", async () => {
  const l = ledger(file(), { OpenAI: 1 });
  await l.pay("OpenAI", 0.3, async () => ({ cost: 0.1 }));
  expect(l.book.spent.OpenAI).toBeCloseTo(0.1);
  await expect(l.pay("OpenAI", 0.3, async () => { throw new Error("timed out"); })).rejects.toThrow("timed out");
  expect(l.book.spent.OpenAI).toBeCloseTo(0.4);
  await expect(l.pay("OpenAI", 0.3, async () => { throw Object.assign(new Error("refused"), { free: true }); })).rejects.toThrow("refused");
  expect((await l.pay("OpenAI", 0.3, async () => ({ cost: NaN }))).cost).toBe(0.3);
  expect(l.book.spent.OpenAI).toBeCloseTo(0.7);
});

it("stops before the limit, also after a restart, and doesn't repeat finished work", async () => {
  const f = file(), first = ledger(f, { Claude: 0.5 });
  await first.pay("Claude", 0.4, async () => ({ cost: 0.4 }));
  first.keep("a", { state: "ok" }); first.keep("b", { state: "failed" });
  const second = ledger(f, { Claude: 0.5 });
  let called = false;
  await expect(second.pay("Claude", 0.2, async () => { called = true; return { cost: 0 }; })).rejects.toBeInstanceOf(Stop);
  expect(called).toBe(false);
  expect([second.done("a"), second.done("b"), second.done("c")]).toEqual([true, false, false]);
});
