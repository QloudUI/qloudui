import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "content-type": "application/json" } });
const ME = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  vi.resetModules();
  sessionStorage.clear();
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  vi.stubGlobal("fetch", vi.fn(async (u: RequestInfo | URL) => (String(u).includes("/rest/v1/") ? json([]) : json({}))));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

async function at(path: string, heading: string) {
  const { createMemoryRouter, RouterProvider } = await import("react-router");
  const { routes } = await import("./App");
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
  await screen.findByRole("heading", { level: 1, name: heading });
}
const ready = async (me: { premium: boolean; name: string | null } | null) =>
  (await import("./community")).useCommunity.setState({ ready: true, me: me && { id: ME, email: "sam@example.com", joined: "2026-12-10T09:00:00Z", discord: null, ...me } });

/** Signed in the way the app finds it at start: a saved session, whose user lists its identities (Discord among them, if linked). */
const session = async (identities: object[] = []) => { sessionStorage.setItem("sb-abcdefghijklmnopqrst-auth-token", JSON.stringify({
  access_token: "a", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: ME, aud: "authenticated", email: "sam@example.com", created_at: "2026-12-10T09:00:00Z", app_metadata: {}, user_metadata: {}, identities: [{ provider: "email", created_at: "2026-12-10T09:00:00Z", identity_data: {} }, ...identities] },
})); (await import("./community")).startCommunity(); };

describe("Marketplace and Profile", () => {
  it("without a server, both pages say so and offer nothing that can't work", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    await at("/market", "Marketplace");
    expect(screen.getByText("The community isn't reachable from this copy")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Publish/ })).toBeNull();
    cleanup();
    await at("/profile", "Profile");
    expect(screen.getByText("The community isn't reachable from this copy")).toBeTruthy();
  });

  it("anyone can browse; signed out, publishing points to the Profile", async () => {
    await ready(null);
    await at("/market", "Marketplace");
    expect(await screen.findByText("No themes yet")).toBeTruthy();
    expect(screen.getByRole("link", { name: "sign in on your Profile" }).getAttribute("href")).toBe("/profile");
  });

  it("signs in with an emailed code: email first, then the 6 digits", async () => {
    await ready(null);
    await at("/profile", "Profile");
    fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: "sam@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByText("A 6-digit code is on its way to sam@example.com.")).toBeTruthy();
    const code = screen.getByRole("textbox", { name: "6-digit code" }) as HTMLInputElement;
    fireEvent.change(code, { target: { value: "12a3-456" } });
    expect(code.value).toBe("123456"); // only digits, at most six
  });

  it("signed in, shows your name, your email to you alone, and whether you have premium", async () => {
    await ready({ premium: false, name: "Sam" });
    await at("/profile", "Profile");
    expect(screen.getByRole("heading", { level: 2, name: "Sam" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Change your name" })); // the name opens for editing in place
    expect((screen.getByRole("textbox", { name: "Your name on the Marketplace" }) as HTMLInputElement).value).toBe("Sam");
    expect(screen.getByText("(only you see this)")).toBeTruthy();
    expect(screen.getByText("No. Qloudy Premium adds AI that makes wallpapers, icons and themes.")).toBeTruthy();
  });

  it("shows your badges: First light from the day you joined, the rest with how to earn them", async () => {
    await session();
    await at("/profile", "Profile");
    const shelf = (await screen.findByRole("heading", { name: "Badges" })).closest("section")!;
    expect(shelf.textContent).toMatch(/1 of 6 earned/);
    const first = [...shelf.querySelectorAll("li")].find((li) => li.textContent!.startsWith("First light"))!;
    expect(first.textContent).toMatch(/Made a QloudUI account\.Earned /);
    const drop = [...shelf.querySelectorAll("li")].find((li) => li.textContent!.includes("First drop"))!;
    expect(drop.textContent).toBe("Not earned yet: First dropPublish a theme on the Marketplace.");
    expect(screen.getByRole("button", { name: "Link Discord" })).toBeTruthy();
  });

  it("with Discord linked, shows who it is, earns Linked up, and offers Unlink", async () => {
    await session([{ provider: "discord", created_at: "2026-12-12T10:00:00Z", identity_data: { full_name: "sam.d", custom_claims: { global_name: "Sam D" } } }]);
    await at("/profile", "Profile");
    expect((await screen.findAllByText("@sam.d", { exact: false })).length).toBe(2); // by your name, and on the Discord card
    expect(screen.getByRole("button", { name: "Unlink Discord" })).toBeTruthy();
    const linked = [...(await screen.findByRole("heading", { name: "Badges" })).closest("section")!.querySelectorAll("li")].find((li) => li.textContent!.startsWith("Linked up"))!;
    expect(linked.textContent).toMatch(/Linked a Discord account\.Earned /);
  });

  it("keeps Discord's rewards on the shelf when Discord isn't linked any more", async () => {
    vi.stubGlobal("fetch", vi.fn(async (u: RequestInfo | URL) => (String(u).includes("/rest/v1/rewards") ? json([{ id: "r1", title: "Contest winner", about: "", given_at: "2026-12-12T10:00:00Z" }]) : json([]))));
    await session();
    await at("/profile", "Profile");
    expect(await screen.findByText("Contest winner")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Link Discord" })).toBeTruthy();
  });

  it("says the badges couldn't be loaded, rather than calling them not earned", async () => {
    vi.stubGlobal("fetch", vi.fn(async (u: RequestInfo | URL) => (String(u).includes("/rest/v1/themes") ? json({ message: "down" }, 400) : json([]))));
    await session();
    await at("/profile", "Profile");
    expect(await screen.findByText(/Your badges couldn't be loaded/)).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Badges" })).toBeNull();
  });

  it("puts the keyboard back on the pencil when you're done with your name", async () => {
    await ready({ premium: false, name: "Sam" });
    await at("/profile", "Profile");
    expect(document.activeElement).toBe(document.body); // never taken just by opening the page
    fireEvent.click(screen.getByRole("button", { name: "Change your name" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Change your name" }));
  });

  it("a profile link that isn't a real id shows no one, without asking the server", async () => {
    await ready(null);
    await at("/profile?id=../../etc", "Profile");
    expect(screen.getByText("No one has this profile")).toBeTruthy();
  });
});

describe("Qloudy Premium and the account", () => {
  const send = (text: string) => {
    fireEvent.change(screen.getByLabelText("Describe your desktop"), { target: { value: text } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
  };
  it("the chat works without an account; asking it to make something leads to an account, then a subscription", async () => {
    await ready(null);
    await at("/ai", "Qloudy Agent");
    send("dock on the left");
    expect(screen.getAllByText("The dock is on the left now.")[0]).toBeTruthy(); // free, no account
    send("generate a forest wallpaper");
    expect(screen.getAllByText(/isn't open yet\. A free account now gets you ready for it\./)[0]).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Switch to Qloudy Premium" })); // the button under that reply
    expect(screen.getByRole("link", { name: "Create an account or sign in" }).getAttribute("href")).toBe("/profile");
    expect(screen.getByText("After you have an account. Subscriptions aren't open yet.")).toBeTruthy();
    cleanup();
    await ready({ premium: false, name: "Sam" });
    await at("/ai", "Qloudy Agent");
    fireEvent.click(screen.getByRole("button", { name: /^Switch to Qloudy Premium/ }));
    expect(screen.getByText("Signed in as Sam.")).toBeTruthy();
    expect(screen.getByText("Subscriptions aren't open yet.")).toBeTruthy();
    cleanup();
    await ready({ premium: true, name: "Sam" });
    await at("/ai", "Qloudy Agent");
    fireEvent.click(screen.getByRole("button", { name: /^Qloudy Premium/ }));
    expect(screen.getByText("Your subscription is active.")).toBeTruthy();
    expect(screen.getByText(/opens when the AI server is switched on/)).toBeTruthy();
  });

  it("without a server, premium says it isn't open and the rest keeps working", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    await at("/ai", "Qloudy Agent");
    send("draw me an icon");
    expect(screen.getAllByText(/will be Qloudy Premium, and it isn't open yet\. Everything else here works without an account\./)[0]).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Switch to Qloudy Premium" }));
    expect(screen.getByText("Accounts open when the QloudUI server is switched on.")).toBeTruthy();
  });

  it("posting points to an account; the Marketplace link opens it", async () => {
    await ready(null);
    await at("/ai", "Qloudy Agent");
    send("publish my theme");
    expect(screen.getAllByText(/Posting a theme or joining the community needs a free account/)[0]).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Marketplace" }).getAttribute("href")).toBe("/market");
  });

  it("deleting the account waits until the email is typed out", async () => {
    await ready({ premium: false, name: "Sam" });
    await at("/profile", "Profile");
    const del = screen.getByRole("button", { name: "Delete my account" }) as HTMLButtonElement, box = screen.getByRole("textbox", { name: "Type your email to confirm" });
    expect(del.disabled).toBe(true);
    fireEvent.change(box, { target: { value: "sam@example" } });
    expect(del.disabled).toBe(true);
    fireEvent.change(box, { target: { value: " SAM@example.com " } });
    expect(del.disabled).toBe(false);
  });
});
