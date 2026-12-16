import { beforeEach, expect, it, vi } from "vitest";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
// what a page opened before a release gets: the file that builds has a new name, and the old one is gone
vi.mock("./agent-build", () => { throw new Error("Failed to fetch dynamically imported module"); });
const sdk = vi.hoisted(() => ({ asked: 0 }));
vi.mock("@anthropic-ai/sdk", () => ({ default: class { beta = { messages: { create: async () => { sdk.asked++; throw new Error("x"); } } }; } }));
import { think, useAgent } from "./agent";
import * as server from "./community";
import { useDraft } from "./theme-state";

beforeEach(() => { vi.restoreAllMocks(); useAgent.setState({ key: null, history: [], by: "", hits: [] }); });

it("says to refresh before asking Claude, so no answer is paid for and thrown away", async () => {
  const ask = vi.spyOn(server, "askQloudy"), was = useDraft.getState().draft;
  const premium = (await think("like https://pin.it/abc", [], () => true, true))();
  expect(premium).toMatchObject({ say: expect.stringContaining("Refresh the page"), changed: false });
  expect(ask).not.toHaveBeenCalled();
  useAgent.setState({ key: "sk-ant-made-up" });
  expect((await think("pink"))().say).toContain("Refresh the page");
  expect(sdk.asked).toBe(0);
  expect(useDraft.getState().draft).toBe(was);
});
