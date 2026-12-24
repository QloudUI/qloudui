import { afterEach, expect, it, vi } from "vitest";

vi.hoisted(() => { // jsdom's dialogs can't open or close, and nothing scrolls into view
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} } as never;
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { if (this.open) { this.open = false; this.dispatchEvent(new Event("close")); } };
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it("the sign-in question closes by itself once you're signed in, and what was pressed goes on", async () => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co"); vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  vi.stubGlobal("fetch", vi.fn(async () => new Response("[]", { headers: { "content-type": "application/json" } })));
  const { join } = await import("./account"), { useCommunity } = await import("../community");
  const asked = join(); // the label on a marked preview
  await vi.waitFor(() => expect(document.querySelector("dialog.gate")).toBeTruthy());
  useCommunity.setState({ me: { id: "sam", name: "Sam", email: "", premium: false } as never });
  expect(await asked).toBe(true); expect(document.querySelector("dialog")).toBeNull();
  useCommunity.setState({ me: null }); const no = join(); await vi.waitFor(() => expect(document.querySelector("dialog.gate")).toBeTruthy());
  document.querySelector<HTMLButtonElement>("dialog .x")!.click(); expect(await no).toBe(false);
});
