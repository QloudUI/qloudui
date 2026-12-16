// @vitest-environment node
import { describe, expect, it } from "vitest";
import { add, costOf, spentOf } from "./functions/_shared/price";

const usage = (input_tokens: number, output_tokens: number, more = {}) => ({ input_tokens, output_tokens, ...more });
describe("what an answer cost", () => {
  it("counts what was read, written, cached and searched, each at its own price", () => {
    expect(costOf({ model: "claude-sonnet-5-5", usage: usage(1000, 2000, { cache_read_input_tokens: 10_000, cache_creation_input_tokens: 4000, server_tool_use: { web_search_requests: 2, web_fetch_requests: 1 } }) }))
      .toEqual({ read: 15_000, wrote: 2000, searches: 2, usd: expect.closeTo(0.002 + 0.02 + 0.001 + 0.01 + 0.02, 9) });
  });
  it("counts keeping the instructions for an hour at double", () => {
    expect(costOf({ model: "claude-sonnet-5-5", usage: usage(0, 100, { cache_creation_input_tokens: 3000, cache_creation: { ephemeral_1h_input_tokens: 2000, ephemeral_5m_input_tokens: 1000 } }) })!.usd).toBeCloseTo(0.008 + 0.0025 + 0.001, 9);
  });
  it("prices each try at the model that made it, and leaves out one declined before it wrote anything", () => {
    const tries = [{ type: "message", model: "claude-sonnet-5-5", ...usage(1000, 0) }, { type: "fallback_message", model: "claude-opus-4-8", ...usage(1000, 1000) }];
    expect(costOf({ model: "claude-opus-4-8", usage: usage(1000, 1000, { iterations: tries }) })).toEqual({ read: 1000, wrote: 1000, searches: 0, usd: expect.closeTo(0.03, 9) });
  });
  it("says nothing when there is nothing to go on, and adds up several", () => {
    expect(costOf({ model: "claude-sonnet-5-5" })).toBeUndefined();
    expect(costOf({ model: "claude-from-the-future", usage: usage(1, 1) })).toBeUndefined(); // no made-up price
    expect(add([undefined, undefined])).toBeUndefined();
    expect(add([{ read: 1, wrote: 2, searches: 0, usd: 0.5 }, undefined, { read: 3, wrote: 4, searches: 1, usd: 0.25 }])).toEqual({ read: 4, wrote: 6, searches: 1, usd: 0.75 });
  });
  it("takes back only real numbers", () => {
    const ok = { read: 1, wrote: 2, searches: 0, usd: 0.1 };
    expect(spentOf({ ...ok, extra: "x" })).toEqual(ok);
    for (const bad of [null, "x", {}, { ...ok, usd: "1" }, { ...ok, read: -1 }, { ...ok, wrote: Infinity }]) expect(spentOf(bad)).toBeUndefined();
  });
});
