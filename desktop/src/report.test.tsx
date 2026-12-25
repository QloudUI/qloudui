import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

const sent = vi.hoisted(() => vi.fn(async (_table: string, _row: object): Promise<{ error: { code: string; message: string } | null }> => ({ error: null })));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ from: (table: string) => ({ insert: (row: object) => sent(table, row) }), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: { session: null } }) } }) }));

const { useCommunity } = await import("./community");
const { ReportAnswer, ReportPerson } = await import("./report");

const as = (me: object | null) => useCommunity.setState({ ready: true, me: me as never });
beforeEach(() => { vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co"); vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test"); sent.mockClear().mockResolvedValue({ error: null }); as({ id: "u1", name: "Sam" }); });
afterEach(cleanup);
const show = (what: React.ReactNode) => render(<MemoryRouter>{what}</MemoryRouter>);
const fill = async (open: string, reason: string, note = "") => {
  fireEvent.click(screen.getByRole("button", { name: open }));
  fireEvent.change(screen.getByLabelText("What's wrong with it?"), { target: { value: reason } });
  fireEvent.change(screen.getByRole("textbox"), { target: { value: note } });
  await act(async () => { fireEvent.submit(screen.getByRole("button", { name: "Send report" }).closest("form")!); });
};

it("reports a profile, says so, and takes the form away", async () => {
  show(<ReportPerson id="p1" name="Mara" />);
  await fill("Report this profile", "misleading", "  Not Mara ");
  expect(sent.mock.calls).toEqual([["flags", { person: "p1", reason: "misleading", note: "Not Mara" }]]);
  expect(screen.getByRole("status").textContent).toBe("Reported. QloudUI will look at it. They aren't told who reported them.");
  expect(screen.queryByRole("button")).toBeNull();
});

it("sends an answer with the message before it, cut to what the server takes, from an account without a name too", async () => {
  as({ id: "u1", name: null });
  show(<ReportAnswer asked={"q".repeat(3000)} answer={"a".repeat(5000)} />);
  await fill("Report this answer", "harmful");
  expect(sent.mock.calls).toEqual([["flags", { answer: "a".repeat(4000), asked: "q".repeat(2000), reason: "harmful", note: "" }]]);
  cleanup(); sent.mockClear(); show(<ReportAnswer answer="" />); // a reply that only changed the desktop
  await fill("Report this answer", "other");
  expect(sent.mock.calls[0][1]).toMatchObject({ answer: "(no words, only a change)", asked: null });
});

it("asks for a sign-in, or a name for a profile, instead of a form that can't be sent", () => {
  as(null); show(<ReportPerson id="p1" name="Mara" />);
  fireEvent.click(screen.getByRole("button", { name: "Report this profile" }));
  expect(screen.getByRole("link", { name: "sign in on your Profile" })).toBeTruthy();
  act(() => as({ id: "u1", name: null }));
  expect(screen.getByRole("link", { name: "pick a name on your Profile" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Send report" })).toBeNull();
});

it("keeps the form when it wasn't sent, and says why", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {});
  sent.mockResolvedValue({ error: { code: "PGRST205", message: "no such table" } });
  show(<ReportPerson id="p1" name="Mara" />);
  await fill("Report this profile", "other", "Look");
  expect(screen.getByRole("status").textContent).not.toMatch(/Reported/);
  expect(screen.getByRole("status").textContent).toBeTruthy();
  expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("Look");
  sent.mockResolvedValue({ error: { code: "23505", message: "duplicate" } });
  await act(async () => { fireEvent.submit(screen.getByRole("button", { name: "Send report" }).closest("form")!); });
  expect(screen.getByRole("status").textContent).toBe("You've already reported this profile.");
});
