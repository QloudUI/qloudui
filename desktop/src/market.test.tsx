import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";

vi.mock("./captcha", () => ({ proof: async () => undefined })); // no frame to wait for here
vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "content-type": "application/json" } });
const ME = "11111111-1111-4111-8111-111111111111";
/** The server's own functions. A server from before usernames has none of them, and says so; a test can put them in `rpc`. */
let rpc: Record<string, (args: Record<string, unknown>) => unknown> = {};
const answer = (x: unknown) => (x instanceof Response ? x : json(x));
const srv = (f: (u: RequestInfo | URL, i?: RequestInit) => Promise<Response>) => vi.fn(async (u: RequestInfo | URL, i?: RequestInit) => {
  const name = String(u).match(/\/rpc\/(\w+)/)?.[1];
  return !name ? f(u, i) : rpc[name] ? answer(rpc[name](JSON.parse(String(i?.body)))) : json({ code: "PGRST202", message: "no such function" }, 404);
});

beforeEach(() => {
  vi.resetModules(); rpc = {};
  sessionStorage.clear();
  localStorage.clear(); localStorage.setItem("crackedui.welcome", "done");
  vi.stubGlobal("BroadcastChannel", undefined); // or the clients of earlier tests hear this one's sign-in, as other tabs would
  vi.stubEnv("VITE_SUPABASE_URL", "https://abcdefghijklmnopqrst.supabase.co");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => (String(u).includes("/rest/v1/") ? json([]) : json({}))));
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

/** Signed in with a name, on a server that also takes changes; what's saved lands in `sent`. */
const asSam = async (sent: unknown[] = [], more: () => object = () => ({})) => {
  vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL, i?: RequestInit) => {
    if (i?.method === "PATCH") { sent.push(JSON.parse(String(i.body))); return json([{ id: ME }]); }
    return json(String(u).includes("/rest/v1/profiles") ? [{ id: ME, name: "Sam", created_at: "2026-12-10T09:20:00Z", ...more() }] : []);
  }));
  await session();
};
const edit = async () => { await vi.waitFor(() => expect((screen.getByRole("button", { name: "Edit profile" }) as HTMLButtonElement).disabled).toBe(false)); fireEvent.click(screen.getByRole("button", { name: "Edit profile" })); await screen.findByRole("textbox", { name: "Your name on the Marketplace" }); }; // once what's there has loaded
/** Signed in the way the app finds it at start: a saved session, whose user lists its identities (Discord among them, if linked). */
const session = async (identities: object[] = []) => { sessionStorage.setItem("sb-abcdefghijklmnopqrst-auth-token", JSON.stringify({
  access_token: "a", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: ME, aud: "authenticated", email: "sam@example.com", created_at: "2026-12-10T09:00:00Z", app_metadata: {}, user_metadata: {}, identities: [{ provider: "email", created_at: "2026-12-10T09:00:00Z", identity_data: {} }, ...identities] },
})); (await import("./community")).startCommunity(); };

describe("Marketplace and Profile", () => {
  it("shows older themes a page at a time, and says when that's all", async () => {
    const row = (i: number) => ({ id: `t${i}`, name: `Theme ${i}`, about: "", file: "f", picture: null, bytes: 1, published_at: new Date(Date.UTC(2026, 11, 10) - i * 60_000).toISOString(), owner: ME, profiles: { name: "Sam" } });
    const all = Array.from({ length: 50 }, (_, i) => row(i));
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => {
      if (!String(u).includes("/rest/v1/themes")) return json([]);
      const before = new URL(String(u)).searchParams.get("published_at")?.slice(3);
      return json(all.filter((t) => !before || t.published_at < before).slice(0, 48));
    }));
    await at("/market?kind=community", "Marketplace");
    const showAll = () => { for (let b; (b = screen.queryByRole("button", { name: /^Show \d+ more things$/ }));) fireEvent.click(b); };
    await screen.findByRole("button", { name: "Get Theme 0" });
    const box = screen.getByRole("searchbox", { name: "Search the Marketplace" }); // All searches what's loaded, so it says how much that is
    fireEvent.click(screen.getByRole("tab", { name: /^All/ })); fireEvent.change(box, { target: { value: "Theme 49" } });
    expect(await screen.findByText("From the community, only the newest 48 were searched.")).toBeTruthy();
    fireEvent.change(box, { target: { value: "" } }); fireEvent.click(screen.getByRole("tab", { name: /^Community/ })); showAll();
    expect(screen.getByRole("button", { name: "Get Theme 47" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Get Theme 48" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Load older ones" }));
    expect(await screen.findByText("That's all of them.")).toBeTruthy(); showAll();
    expect(screen.getByRole("button", { name: "Get Theme 49" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByText("That's all of them."));
    expect(screen.queryByRole("button", { name: "Load older ones" })).toBeNull();
  });

  it("without a server, both pages say so and offer nothing that can't work", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    await at("/market", "Marketplace");
    expect(await screen.findByText("The community isn't reachable from this copy")).toBeTruthy(); // with the shelves, once they've loaded
    cleanup();
    await at("/market/publish", "Marketplace");
    expect(screen.getByText("The community isn't reachable from this copy")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Submit/ })).toBeNull();
    cleanup();
    await at("/profile", "Profile");
    expect(screen.getByText("The community isn't reachable from this copy")).toBeTruthy();
  });

  it("anyone can browse; signed out, publishing points to the Profile", async () => {
    await ready(null);
    await at("/market", "Marketplace");
    expect(await screen.findByText("Nothing from the community yet")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Publish" }));
    expect((await screen.findByRole("link", { name: "sign in on your Profile" })).getAttribute("href")).toBe("/profile?next=publish");
    expect(screen.getByRole("heading", { name: "The rules" })).toBeTruthy(); // anyone can read them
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
    await asSam();
    await at("/profile", "Profile");
    expect(await screen.findByRole("heading", { level: 2, name: "Sam" })).toBeTruthy();
    await edit();
    expect((screen.getByRole("textbox", { name: "Your name on the Marketplace" }) as HTMLInputElement).value).toBe("Sam");
    expect(screen.getByText("(only you see this)")).toBeTruthy();
    expect(screen.getByText("No. Qloudy Premium adds AI that makes wallpapers, icons and themes, opens the Premium wallpapers and templates, and gives you the title High Flyer.")).toBeTruthy(); expect(screen.getByText("It isn't open yet.")).toBeTruthy();
  });

  it("keeps a member's pass small in the card, opens it from there or from Account, and never by itself", async () => {
    await asSam(); await at("/profile", "Profile"); await screen.findByRole("heading", { level: 2, name: "Sam" }); const { useCommunity } = await import("./community"), on = (premium: boolean) => act(async () => useCommunity.setState((c) => ({ me: { ...c.me!, premium } })));
    const opens = vi.fn(function (this: HTMLDialogElement) { this.open = true; }), had = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = opens;
    expect(document.querySelector(".pass-tab")).toBeNull(); await on(true); const small = await screen.findByRole("button", { name: /^(Your|Gift|Lifetime|Monthly) pass/ }); expect(small.closest(".profile-stub")).toBeTruthy();
    expect(document.querySelector(".member-card")).toBeNull(); fireEvent.click(small); const near = document.querySelector<HTMLDialogElement>(".pass-near")!; expect(near.querySelector(".member-card")).toBeTruthy();
    await on(false); expect(near.isConnected && near.open).toBe(true); // stopped while you hold it: it stays, as it may be saying what happened
    near.open = false; await on(true); expect(opens).toHaveBeenCalledTimes(1); expect(document.querySelector<HTMLDialogElement>(".pass-near")!.open).toBe(false); // closed, it doesn't come back by itself
    fireEvent.click(screen.getByRole("button", { name: "Open your pass" })); expect(opens).toHaveBeenCalledTimes(2); HTMLDialogElement.prototype.showModal = had;
  });

  it("shows your badges: First light from the day you joined, the rest with how to earn them", async () => {
    await session();
    await at("/profile", "Profile");
    const shelf = (await screen.findByRole("heading", { name: "Badges" })).closest("section")!;
    expect(shelf.textContent).toMatch(/1 of 6 earned/);
    const first = [...shelf.querySelectorAll("li")].find((li) => li.textContent!.startsWith("First light"))!;
    expect(first.textContent).toMatch(/2026/);
    const drop = [...shelf.querySelectorAll("li")].find((li) => li.textContent!.includes("First drop"))!;
    expect(drop.textContent).toBe("Not earned yet: First dropPublish a theme on the Marketplace");
    expect(screen.getByRole("button", { name: "Get connected with the community" })).toBeTruthy();
  });

  const DISCORD = { provider: "discord", created_at: "2026-12-12T10:00:00Z", identity_data: { full_name: "sam.d", custom_claims: { global_name: "Sam D" } } };
  const INVITE = "https://discord.gg/qloudui";
  /** Sam, with Discord linked, on a server that answers `now()` about the community. */
  const withDiscord = async (now: () => Response) => {
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => (String(u).includes("/functions/v1/discord-community") ? now() : json([]))));
    await session([DISCORD]);
    await at("/profile", "Profile");
  };
  const linkedUp = async () => [...(await screen.findByRole("heading", { name: "Badges" })).closest("section")!.querySelectorAll("li")].find((li) => li.textContent!.includes("Linked up"))!.textContent!;

  it("in our Discord: says Connected, shows who it is, and earns Linked up from the day they joined", async () => {
    await withDiscord(() => json({ member: true, joined: "2026-12-13T12:00:00Z", invite: INVITE }));
    expect(await screen.findByText("Connected")).toBeTruthy();
    expect((await screen.findAllByText("@sam.d", { exact: false })).length).toBe(2); // by your name, and on the Community card
    expect(await linkedUp()).toMatch(/^Linked up.*13.*2026/);
    expect(screen.queryByRole("link", { name: "Get connected with the community" })).toBeNull();
    expect(screen.getByRole("button", { name: "Unlink Discord" })).toBeTruthy();
  });

  it("linked but not in our Discord: says Not connected, offers the invite, and connects by itself once they've joined", async () => {
    let member = false;
    await withDiscord(() => json({ member, joined: member ? "2026-12-13T12:00:00Z" : null, invite: INVITE }));
    expect(await screen.findByText("Not connected")).toBeTruthy();
    expect((await screen.findByRole("link", { name: "Join the community" })).getAttribute("href")).toBe(INVITE);
    expect(await linkedUp()).toContain("Not earned yet");
    member = true;
    fireEvent.focus(window); // back from Discord
    expect(await screen.findByText("Connected")).toBeTruthy();
    expect(await linkedUp()).not.toContain("Not earned yet");
    member = false;
    fireEvent.focus(window); // left the server since
    expect(await screen.findByText("Not connected")).toBeTruthy();
    expect(await linkedUp()).toContain("Not earned yet");
  });

  it("when Discord can't be asked, claims neither, and never shows an invite that isn't Discord's", async () => {
    let now = () => json({ error: "The Discord bot isn't set up." }, 503);
    await withDiscord(() => now());
    expect(await screen.findByText(/server can't check yet whether you're in the community/)).toBeTruthy();
    expect(screen.queryByText("Connected")).toBeNull(); expect(screen.queryByText("Not connected")).toBeNull();
    now = () => json({ member: false, joined: null, invite: "https://evil.example.com/discord.gg/x" });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByText("Not connected");
    expect(screen.getByRole("link", { name: "Join the community" }).getAttribute("href")).toBe("https://discord.gg/2yVZHESvrr"); // ours instead
    expect(screen.queryByRole("link", { name: "Get connected with the community" })).toBeNull();
  });

  it("in the app, one press links Discord and then opens the invite by itself", async () => {
    const user = (ids: object[]) => ({ id: ME, aud: "authenticated", email: "sam@example.com", created_at: "2026-12-10T09:00:00Z", app_metadata: {}, user_metadata: {}, identities: ids });
    const signed = (ids: object[]) => ({ access_token: "a", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: user(ids) });
    const kept = new Map([["sb-abcdefghijklmnopqrst-auth-token", JSON.stringify(signed([]))]]), opened: string[] = [];
    vi.stubGlobal("isTauri", true);
    vi.stubGlobal("__TAURI_INTERNALS__", { transformCallback: () => 0, metadata: { currentWindow: { label: "main" }, currentWebview: { label: "main", windowLabel: "main" } }, invoke: async (cmd: string, a: { key: string; value: string; url: string }) => {
      if (cmd === "session_get") return kept.get(a.key) ?? null;
      if (cmd === "session_set") return void kept.set(a.key, a.value);
      if (cmd === "session_remove") return void kept.delete(a.key);
      if (cmd === "discord_link") return "code=abc";
      if (cmd === "open_link") return void opened.push(a.url);
      return null;
    } });
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => {
      const url = String(u);
      return url.includes("/functions/v1/discord-community") ? json({ member: false, joined: null, invite: INVITE })
        : url.includes("/user/identities/authorize") ? json({ url: "https://discord.com/oauth2/authorize?x=1" })
        : url.includes("/auth/v1/token") ? json(signed([DISCORD]))
        : url.includes("/rest/v1/profiles") ? json([{ id: ME, name: "Sam", created_at: "2026-12-10T09:20:00Z" }]) : json([]);
    }));
    (await import("./community")).startCommunity();
    await at("/profile", "Profile");
    fireEvent.click(await screen.findByRole("button", { name: "Get connected with the community" }));
    await vi.waitFor(() => expect(opened).toEqual([INVITE]), { timeout: 4000 });
    expect(await screen.findByText("Not connected")).toBeTruthy();
  });

  it("signed out, offers Google, Discord and an email code", async () => {
    await ready(null);
    await at("/profile", "Profile");
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Continue with Discord" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Send code" })).toBeTruthy();
  });

  it("keeps Discord's rewards on the shelf when Discord isn't linked any more", async () => {
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => (String(u).includes("/rest/v1/rewards") ? json([{ id: "r1", title: "Contest winner", about: "", given_at: "2026-12-12T10:00:00Z" }]) : json([]))));
    await session();
    await at("/profile", "Profile");
    expect(await screen.findByText("Contest winner")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Get connected with the community" })).toBeTruthy();
  });

  it("says the badges couldn't be loaded, rather than calling them not earned", async () => {
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => (String(u).includes("/rest/v1/themes") ? json({ message: "down" }, 400) : json([]))));
    await session();
    await at("/profile", "Profile");
    expect(await screen.findByText(/Your badges couldn't be loaded/)).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Badges" })).toBeNull();
  });

  it("puts the keyboard back on Edit profile when you're done", async () => {
    await asSam();
    await at("/profile", "Profile");
    expect(document.activeElement).toBe(document.body); // never taken just by opening the page
    await edit();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit profile" }));
  });

  it("saves a bio and links, keeping only the name out of a pasted link, and says which link it can't read", async () => {
    const sent: unknown[] = [], typed = () => sent.filter((x) => !("sky" in (x as object))); // the sky is saved by itself after a pause, in between on a slow computer
    await asSam(sent);
    await at("/profile", "Profile");
    await edit();
    fireEvent.change(screen.getByRole("textbox", { name: /^Bio/ }), { target: { value: "Quiet  desks\nfor rain." } });
    fireEvent.click(screen.getByRole("button", { name: "Add Instagram" }));
    const insta = screen.getByRole("textbox", { name: "Instagram" });
    expect(document.activeElement).toBe(insta);
    fireEvent.change(insta, { target: { value: "https://evil.com/sam" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("That isn't an Instagram name. Type it as it looks after instagram.com/")).toBeTruthy();
    expect(typed()).toEqual([]); // nothing saved until it's all readable
    fireEvent.change(insta, { target: { value: "https://www.instagram.com/sam.desk/?igsh=1" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved.")).toBeTruthy();
    expect(typed()).toEqual([{ name: "Sam" }, { bio: "Quiet desks for rain.", links: { instagram: "sam.desk" } }]);
  });

  it("opens the form with what the server has now, and sends back only what you changed", async () => {
    const sent: unknown[] = []; let row: object = { bio: "Old.", links: {} };
    const typed = () => sent.filter((x) => !("sky" in (x as object))); // the sky is saved by itself after a pause, in between on a slow computer
    await asSam(sent, () => row);
    await at("/profile", "Profile");
    expect(await screen.findByText("Old.")).toBeTruthy();
    row = { bio: "From my other computer.", links: { github: "sam", newsite: "sam" } }; // changed elsewhere while this page was open
    await edit();
    const bio = screen.getByRole("textbox", { name: /^Bio/ }) as HTMLTextAreaElement;
    expect(bio.value).toBe("From my other computer.");
    fireEvent.change(bio, { target: { value: "Mine." } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved.")).toBeTruthy();
    expect(typed()).toEqual([{ name: "Sam" }, { bio: "Mine." }]);
    await edit();
    fireEvent.click(screen.getByRole("button", { name: "Take off GitHub" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await vi.waitFor(() => expect(typed().pop()).toEqual({ links: { newsite: "sam" } })); // a site only a newer version knows stays
  });

  it("doesn't open the form when your profile can't be read, so it can't save over it", async () => {
    let up = true;
    await asSam([], () => { if (!up) throw new TypeError("offline"); return { bio: "Old." }; });
    await at("/profile", "Profile");
    expect(await screen.findByText("Old.")).toBeTruthy();
    up = false;
    fireEvent.click(screen.getByRole("button", { name: "Edit profile" }));
    expect(await screen.findByText("Your profile couldn't be loaded. Check your connection and try again.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });

  const THEME = { id: "33333333-3333-4333-8333-333333333333", name: "Night", about: "", file: `${ME}/x.crackedui`, picture: null, bytes: 10, published_at: "2026-12-10T10:00:00Z", owner: ME, profiles: { name: "Sam" } };
  it("turns a theme over to its QR code and back, with the keyboard following and the far side out of reach", async () => {
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => json(String(u).includes("/rest/v1/themes") ? [THEME] : [])));
    await ready(null);
    await at("/market", "Marketplace");
    const pic = await screen.findByRole("button", { name: "Show the QR code for Night" }), front = pic.closest("[class*=flip-side]")!;
    expect(screen.queryByRole("img", { name: "QR code that opens Night" })).toBeNull(); // not drawn until asked for
    fireEvent.click(pic);
    expect(screen.getByRole("img", { name: "QR code that opens Night" })).toBeTruthy();
    expect(front.hasAttribute("inert")).toBe(true);
    const back = screen.getByRole("button", { name: "Turn Night back over" });
    expect(document.activeElement).toBe(back);
    fireEvent.keyDown(back, { key: "Escape" });
    expect(front.hasAttribute("inert")).toBe(false);
    expect(document.activeElement).toBe(pic);
  });

  it("an older QR code's address opens the theme's own page, and says so when it was taken down", async () => {
    let there = true;
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => json(String(u).includes(`id=eq.${THEME.id}`) ? (there ? [THEME] : []) : [])));
    await ready(null);
    await at(`/market?theme=${THEME.id.toUpperCase()}`, "Marketplace");
    expect(await screen.findByRole("heading", { level: 2, name: "Night" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Get Night" })).toBeTruthy();
    there = false;
    for (const id of [THEME.id, "not-a-theme"]) { cleanup(); await at(`/market?theme=${id}`, "Marketplace"); expect(await screen.findByText("That isn't here any more")).toBeTruthy(); }
  });

  it("shows someone's bio and links, opened outside the app and without passing on where you came from", async () => {
    const them = "22222222-2222-4222-8222-222222222222";
    vi.stubGlobal("fetch", srv(async (u: RequestInfo | URL) => json(String(u).includes("/rest/v1/profiles") ? [{ id: them, name: "Ada", created_at: "2026-12-10T10:00:00Z", bio: "Ink and fog.", avatar: null, cover: null, links: { github: "ada", bank: "x" } }] : [])));
    await ready(null);
    await at(`/profile?id=${them}`, "Profile");
    expect(await screen.findByText("Ink and fog.")).toBeTruthy();
    const links = [...screen.getByRole("list", { name: "Links" }).querySelectorAll("a")];
    expect(links.map((a) => [a.href, a.target])).toEqual([["https://github.com/ada", "_blank"]]);
    expect(links[0].rel).toContain("noreferrer");
    fireEvent.click(screen.getByRole("button", { name: "QR code" }));
    expect(screen.getByRole("img", { name: "QR code that opens Ada" })).toBeTruthy();
  });

  it("a badge opens up close, turns over, and closes back to where you were", async () => {
    Object.assign(HTMLDialogElement.prototype, { showModal(this: HTMLDialogElement) { this.setAttribute("open", ""); } }); // jsdom has no modal dialogs
    await session();
    await at("/profile", "Profile");
    fireEvent.click(await screen.findByRole("button", { name: /^First light/ }));
    const near = await screen.findByRole("dialog", { name: "First light" });
    expect(near.textContent).toContain("Made a QloudUI account.");
    expect(near.textContent).toMatch(/Earned on .*2026/);
    const coin = near.querySelector<HTMLElement>(".coin")!;
    fireEvent.click(screen.getByRole("button", { name: "Turn the medal over" }));
    await vi.waitFor(() => expect(coin.style.transform).toBe("rotateY(180deg)"), 4000);
    fireEvent.click(screen.getByRole("button", { name: /^Not earned yet: ?First drop/ }));
    expect(screen.getByRole("dialog", { name: "First drop" }).querySelector("a")!.getAttribute("href")).toBe("/market/publish");
  });

  it("a profile link that isn't a real id shows no one, without asking the server", async () => {
    await ready(null);
    await at("/profile?id=../../etc", "Profile");
    expect(screen.getByText("No one has this profile")).toBeTruthy();
  });
});

describe("usernames and who can see you, on a server that has them", () => {
  const row = { id: ME, name: "Sam", username: "sam", created_at: "2026-12-10T09:20:00Z", bio: "Ink.", avatar: null, cover: null, links: {}, open: false, listed: false, show_themes: true, show_followers: true, show_following: true, show_discord: false, show_badges: false };
  const them = "22222222-2222-4222-8222-222222222222";
  const card = (more: object = {}) => ({ name: "Ada", username: "ada", bio: "Fog.", avatar: null, joined: "2026-12-01T12:00:00Z", open: false, ...more });
  /** Signed in there. `sent` gets what's saved; `no` answers a change the server refuses. */
  const signedIn = async (sent: unknown[] = [], no?: (body: Record<string, unknown>) => Response | undefined, kept: object = row) => {
    rpc = { profile_of: () => ({ ...row, joined: "2026-12-10T09:00:00Z", number: 3 }), free_username: (a) => (a.want === "ada" ? "ada2" : a.want), ...rpc };
    vi.stubGlobal("fetch", srv(async (u, i) => {
      if (i?.method === "PATCH") { const b = JSON.parse(String(i.body)); const r = no?.(b); if (r) return r; if (!("sky" in b)) sent.push(b); return json([{ id: ME }]); } // the sky colour is saved on its own the first time a profile is drawn, and when that lands depends on how busy the machine is: it is not what these tests count
      return json(String(u).includes("/rest/v1/profiles") ? [kept] : []);
    }));
    await session();
    await at("/profile", "Profile");
    await screen.findByText("@sam");
  };
  /** Opens Edit profile on Privacy, from the level shown on the card. */
  const privacy = async (now: string) => { fireEvent.click(screen.getByRole("button", { name: `${now} profile. Change who can see you` })); await screen.findByRole("radio", { name: now }); };

  it("makes the profile itself at the first sign-in, so there's no form to fill in first", async () => {
    rpc = { start_profile: () => [{ ...row, name: "sam", bio: "" }], profile_of: () => ({ ...row, name: "sam", bio: "", joined: "2026-12-10T09:00:00Z" }) };
    vi.stubGlobal("fetch", srv(async () => json([])));
    await session();
    await at("/profile", "Profile");
    expect(await screen.findByRole("heading", { level: 2, name: "sam" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Hidden profile/ })).toBeTruthy();
    expect(screen.getByText(/Pick a username you like/)).toBeTruthy();
  });

  it("goes public, shows badges, and goes back to how it was when the server says no", async () => {
    const sent: unknown[] = []; let down = false;
    await signedIn(sent, () => (down ? json({ message: "no" }, 500) : undefined));
    await privacy("Hidden");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Privacy" })); // the tab, so an arrow key changes no setting
    const ask = vi.fn(() => false); vi.stubGlobal("confirm", ask);
    fireEvent.click(screen.getByRole("switch", { name: "Show who follows me" })); // set up first, while no one sees it
    expect(await screen.findByText("Only you see who follows you now.")).toBeTruthy();
    fireEvent.click(screen.getByRole("switch", { name: "Show who follows me" }));
    expect(await screen.findByText("People will see who follows you once your profile is public.")).toBeTruthy(); // not "now": it's hidden
    fireEvent.click(screen.getByRole("switch", { name: "Show who follows me" }));
    expect(await screen.findByText("Only you see who follows you now.")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Public" }));
    expect(ask).toHaveBeenCalledWith("Make your profile public? Anyone can then see your cover, links, themes and who you follow.");
    expect((screen.getByRole("radio", { name: "Hidden" }) as HTMLInputElement).checked).toBe(true); // said no
    ask.mockReturnValue(true);
    fireEvent.click(screen.getByRole("radio", { name: "Public" }));
    expect(await screen.findByText("Your profile is public.")).toBeTruthy();
    fireEvent.click(screen.getByRole("switch", { name: "Show my badges" }));
    expect(await screen.findByText("People can see your badges now.")).toBeTruthy();
    expect(sent).toEqual([{ show_followers: false }, { show_followers: true }, { show_followers: false }, { open: true }, { show_badges: true }]);
    down = true; ask.mockClear();
    fireEvent.click(screen.getByRole("radio", { name: "Private" }));
    expect(ask).not.toHaveBeenCalled(); // showing less never asks
    expect(await screen.findByText("That couldn't be saved, so nothing changed. Try again.")).toBeTruthy();
    expect((screen.getByRole("radio", { name: "Public" }) as HTMLInputElement).checked).toBe(true);
  });

  it("goes private or hidden, and switches off one part at a time", async () => {
    const sent: unknown[] = [];
    await signedIn(sent); vi.stubGlobal("confirm", () => true);
    await privacy("Hidden");
    for (const to of ["Private", "Hidden", "Public"]) { fireEvent.click(screen.getByRole("radio", { name: to })); await screen.findByText(new RegExp(`^Your profile is ${to.toLowerCase()}\\.`)); }
    fireEvent.click(screen.getByRole("switch", { name: "Show my themes" }));
    fireEvent.click(screen.getByRole("switch", { name: "Show who follows me" })); // before the first one is saved: neither is lost
    expect(await screen.findByText("Only you see who follows you now.")).toBeTruthy();
    expect(sent).toEqual([{ open: false, listed: true }, { open: false, listed: false }, { open: true }, { show_themes: false }, { show_followers: false }]);
    expect(screen.queryByRole("switch", { name: "Show my Discord name" })).toBeNull(); // no Discord linked, nothing to show
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit profile" }));
    fireEvent.click(screen.getByRole("radio", { name: /^Uploaded/ })); expect(screen.getByText("The themes you publish. You don't show them, so only you see them.")).toBeTruthy();
  });

  it("keeps what you typed while you look at Privacy, and says so instead of closing", async () => {
    await signedIn();
    fireEvent.click(screen.getByRole("button", { name: "Edit profile" }));
    fireEvent.change(await screen.findByRole("textbox", { name: /^Bio/ }), { target: { value: "Rain and ink." } });
    fireEvent.click(screen.getByRole("radio", { name: "Privacy" }));
    fireEvent.click(await screen.findByRole("button", { name: "Done" }));
    expect(screen.getByText("You changed something here that isn't saved yet.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "About you" })); // the button you pressed is gone
    expect((screen.getByRole("textbox", { name: /^Bio/ }) as HTMLTextAreaElement).value).toBe("Rain and ink.");
    fireEvent.click(screen.getByRole("radio", { name: "Privacy" }));
    fireEvent.click(await screen.findByRole("link", { name: "See what others see" }));
    expect((screen.getByRole("textbox", { name: /^Bio/ }) as HTMLTextAreaElement).value).toBe("Rain and ink.");
    expect(screen.queryByText("This is what other people see.")).toBeNull();
  });

  it("marks your own themes on the Marketplace when only you see them", async () => {
    vi.stubGlobal("fetch", srv(async (u) => json(String(u).includes("/rest/v1/themes") ? [{ id: "t1", owner: ME, name: "Night", about: "", file: "f", picture: null, bytes: 1, installs: 0, published_at: "2026-12-12T10:00:00Z", profiles: { name: "Sam", username: "sam" } }] : [])));
    const { useCommunity } = await import("./community"), me = { id: ME, email: "sam@example.com", joined: "2026-12-10T09:00:00Z", discord: null, premium: false, name: "Sam", username: "sam", open: true, listed: false, showThemes: false };
    await at("/market", "Marketplace");
    await screen.findByText("Night");
    act(() => useCommunity.setState({ ready: true, me })); // after the page's own look at who's signed in
    expect(screen.getByText("Only you see this")).toBeTruthy();
    act(() => useCommunity.setState({ me: { ...me, showThemes: true } }));
    expect(screen.queryByText("Only you see this")).toBeNull();
  });

  it("offers only public, private and badges on a server that doesn't have the rest yet", async () => {
    const { listed: _l, show_themes: _t, show_followers: _f, show_following: _g, show_discord: _d, ...old } = row, sent: unknown[] = [];
    await signedIn(sent, undefined, old); vi.stubGlobal("confirm", () => true);
    await privacy("Private");
    expect(screen.queryByRole("radio", { name: "Hidden" })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Public" }));
    await screen.findByText("Your profile is public.");
    expect(screen.getAllByRole("switch", { name: /^Show/ }).map((s) => s.getAttribute("aria-label"))).toEqual(["Show my badges"]);
    fireEvent.click(screen.getByRole("radio", { name: "Private" }));
    await vi.waitFor(() => expect(sent).toEqual([{ open: true }, { open: false }]));
  });

  it("keeps a switch you flipped while the form was saving, and shows a photo that arrives late", async () => {
    await signedIn();
    const c = await import("./community");
    const saving = c.saveProfile("Sammy", {}, "sammy"); // answers come after the next line
    c.useCommunity.setState((s) => ({ me: { ...s.me!, open: true } }));
    await saving;
    expect(c.useCommunity.getState().me).toMatchObject({ name: "Sammy", username: "sammy", open: true });
    rpc.profile_of = () => ({ ...row, avatar: `${ME}/google.jpg`, joined: "2026-12-10T09:00:00Z", number: 3 });
    c.useCommunity.setState((s) => ({ me: { ...s.me!, avatar: "https://x.test/google.jpg" } }));
    await vi.waitFor(() => expect(document.querySelector(".profile-avatar img")?.getAttribute("src")).toContain("google.jpg"));
  });

  it("checks a username as you type, offers a free one, and saves nothing when someone was faster", async () => {
    const sent: unknown[] = []; let taken = false;
    await signedIn(sent, (b) => ("username" in b && taken ? json({ code: "23505", message: "duplicate key" }, 409) : undefined));
    await edit();
    const box = screen.getByRole("textbox", { name: "Username" }) as HTMLInputElement, type = (value: string) => fireEvent.change(box, { target: { value } });
    type("A b!"); expect(box.value).toBe("ab"); // only what a username can hold
    expect(screen.getByText("Use 3 to 20 letters, digits or _.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("A username is 3 to 20 letters, digits or _.")).toBeTruthy();
    expect(document.activeElement).toBe(box);
    type("ada");
    fireEvent.click(await screen.findByRole("button", { name: "Use @ada2" }));
    expect(box.value).toBe("ada2");
    expect(await screen.findByText("@ada2 is free.")).toBeTruthy();
    taken = true;
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("@ada2 is taken. Pick another one.")).toBeTruthy();
    expect(sent).toEqual([]);
    taken = false;
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("@ada2")).toBeTruthy();
    expect(sent).toEqual([{ username: "ada2" }, { name: "Sam" }]);
  });

  it("shows others only the card of a private profile", async () => {
    rpc = { profile_of: () => card() };
    vi.stubGlobal("fetch", srv(async () => json([])));
    await ready(null);
    await at(`/profile?id=${them}`, "Profile");
    expect(await screen.findByRole("heading", { name: "Ada keeps this profile private" })).toBeTruthy();
    for (const t of ["@ada", "Fog.", "Joined"]) expect(screen.getByText(t)).toBeTruthy();
    for (const h of ["Badges", "Ada's showcase"]) expect(screen.queryByRole("heading", { name: h })).toBeNull();
    expect(document.querySelector(".profile-facts")!.textContent).toMatch(/^Joined.*2026$/); // no theme count, no profile number
  });

  it("leaves out what someone public doesn't show, and says so about their themes", async () => {
    rpc = { profile_of: () => card({ open: true, themes: false, discord_name: "@ada.draws" }), follows_of: () => ({ yours: false, following: { n: 0, list: [] } }) };
    vi.stubGlobal("fetch", srv(async () => json([])));
    await ready(null);
    await at(`/profile?id=${them}`, "Profile");
    expect(await screen.findByText("Ada doesn't show their themes.")).toBeTruthy();
    expect(screen.queryByText("Nothing published yet")).toBeNull();
    expect(document.querySelector(".profile-facts")!.textContent).not.toContain("Themes");
    expect(screen.getByText("@ada.draws")).toBeTruthy();
    const people = screen.getByRole("heading", { name: "People" }).closest("section")!;
    expect(people.textContent).toContain("Following 0"); expect(people.textContent).not.toContain("Followers");
  });

  it("shows badges with a private profile when their owner wants that, up to what the server handed out", async () => {
    rpc = { profile_of: () => card({ show_badges: true, badges: { early: false, first: "2026-12-05T12:00:00Z", fifth: null, premium: false, discord: "2026-12-06T10:00:00Z", rewards: [{ id: "r", title: "Contest winner", about: "", given_at: "2026-12-07T10:00:00Z" }] } }) };
    vi.stubGlobal("fetch", srv(async () => json([])));
    await ready(null);
    await at(`/profile?id=${them}`, "Profile");
    const shelf = (await screen.findByRole("heading", { name: "Badges" })).closest("section")!;
    expect([...shelf.querySelectorAll(".badge-title")].map((b) => b.textContent)).toEqual(["First light", "Name tag", "First drop", "Linked up", "Contest winner"]); // in the order they were earned
  });

  describe("followers and following", () => {
    const bo = { id: "33333333-3333-4333-8333-333333333333", name: "Bo", username: "bo", avatar: null, open: true, yours: false }, cy = { ...bo, id: "44444444-4444-4444-8444-444444444444", name: "Cy", username: "cy", open: false, yours: true };
    const side = (...list: object[]) => ({ n: list.length, list });
    const sky = () => screen.getByRole("heading", { name: "People" }).closest("section")!;
    const faces = () => [...sky().querySelectorAll(".people-clouds .peek-name")].map((x) => x.textContent);
    /** On someone's profile, or your own, on a server with following. `sent` gets the changes; `no` refuses them. */
    const on = async (path: string, people: object | null, { me = {}, more = { open: true }, sent = [], no = () => undefined, out = false }: { me?: object; more?: object; sent?: string[]; no?: () => Response | undefined | Promise<Response>; out?: boolean } = {}) => {
      rpc = { profile_of: (a) => (a.who === them ? card(more) : { ...row, open: true, joined: "2026-12-10T09:00:00Z", number: 3 }), follows_of: (a) => (a.who === them || path === "/profile" ? people : { yours: false, followers: side(), following: side() }) };
      vi.stubGlobal("fetch", srv(async (u, i) => {
        const at = new URL(String(u));
        if (at.pathname.endsWith("/follows")) { sent.push(`${i?.method} ${i?.method === "POST" ? i.body : decodeURIComponent(at.search)}`); return (await no()) ?? new Response(null, { status: 201 }); }
        return json(at.pathname.endsWith("/profiles") ? [{ ...row, open: true, ...me }] : []);
      }));
      if (out) await ready(null); else await session();
      await at(path, "Profile");
    };

    it("follow someone: you turn up among their followers at once, and leave again when you stop", async () => {
      const sent: string[] = [];
      await on(`/profile?id=${them}`, { yours: false, followers: side(bo), following: side() }, { sent });
      fireEvent.click(await screen.findByRole("button", { name: "Follow Ada" }));
      expect(faces()).toEqual(["Sam", "Bo"]);
      expect(sky().textContent).toContain("Followers 2");
      expect(await screen.findAllByText("You follow Ada.")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Following Ada. Press to stop" }));
      expect(faces()).toEqual(["Bo"]);
      await vi.waitFor(() => expect(sent).toEqual([`POST ${JSON.stringify({ follower: ME, followed: them })}`, `DELETE ?follower=eq.${ME}&followed=eq.${them}`]));
    });

    it("goes back to how it was when the server says no, and says why", async () => {
      await on(`/profile?id=${them}`, { yours: false, followers: side(bo), following: side() }, { no: () => json({ code: "42501", message: "new row violates row-level security policy" }, 403) });
      fireEvent.click(await screen.findByRole("button", { name: "Follow Ada" }));
      expect((await screen.findAllByText("They can't be followed any more. The profile may be gone."))[0].className).not.toContain("sr-only");
      expect(screen.getByRole("button", { name: "Follow Ada" })).toBeTruthy();
      expect(faces()).toEqual(["Bo"]);
    });

    it("tells you who can see it while your own profile is hidden", async () => {
      await on(`/profile?id=${them}`, { yours: false, followers: side(), following: side() }, { me: { open: false } });
      fireEvent.click(await screen.findByRole("button", { name: "Follow Ada" }));
      expect((await screen.findAllByText("You follow Ada. Only they can see that you do."))[0].className).not.toContain("sr-only");
    });

    it("signed out, following leads through signing in and back to them", async () => {
      await on(`/profile?id=${them}`, { yours: false, followers: side(bo), following: side() }, { out: true });
      fireEvent.click(await screen.findByRole("link", { name: "Sign in to follow" }));
      expect(await screen.findByRole("heading", { name: "Sign in or make an account" })).toBeTruthy();
      await ready({ premium: false, name: "Sam" });
      expect(await screen.findByRole("button", { name: "Follow Ada" })).toBeTruthy();
    });

    it("a closed profile shows no one's names, and can be followed and left like any other", async () => {
      const sent: string[] = [];
      await on(`/profile?id=${them}`, { yours: false }, { more: {}, sent });
      const press = await screen.findByRole("button", { name: "Follow Ada" });
      expect(screen.queryByRole("heading", { name: "People" })).toBeNull();
      press.focus(); fireEvent.click(press);
      fireEvent.click(await screen.findByRole("button", { name: "Following Ada. Press to stop" }));
      expect(await screen.findByRole("button", { name: "Follow Ada" })).toBe(document.activeElement); // the same button, so the keyboard stays
      await vi.waitFor(() => expect(sent.map((x) => x.split(" ")[0])).toEqual(["POST", "DELETE"]));
    });

    it("says on your own which list only you see", async () => {
      await on("/profile", { yours: false, followers: side(bo), following: side(cy) }, { me: { show_following: false } });
      await screen.findByRole("heading", { name: "People" });
      expect(sky().textContent).not.toContain("Only you see this");
      fireEvent.click(within(sky().querySelector(".people-head")!).getByRole("radio", { name: "Following 1" }));
      expect(sky().textContent).toContain("Only you see this");
    });

    it("your own: follow back, undo it, and take someone off", async () => {
      const sent: string[] = []; vi.stubGlobal("confirm", () => true);
      await on("/profile", { yours: false, followers: side(bo, cy), following: side(cy) }, { sent });
      await screen.findByRole("heading", { name: "People" });
      fireEvent.click(screen.getByRole("button", { name: "See all" }));
      const list = within(sky().querySelector("dialog")!), all = { hidden: true }; // jsdom doesn't open dialogs
      expect(list.queryByRole("button", { name: "Follow Cy", ...all })).toBeNull();
      fireEvent.click(list.getByRole("button", { name: "Follow Bo", ...all }));
      expect(sky().textContent).toContain("Following 2");
      fireEvent.click(list.getByRole("radio", { name: "Following 2", ...all }));
      expect(faces()).toEqual(["Bo", "Cy"]);
      await vi.waitFor(() => expect(sent).toHaveLength(1));
      fireEvent.click(list.getByRole("button", { name: "Following Bo. Press to stop", ...all }));
      expect(list.getByRole("button", { name: "Follow Bo", ...all })).toBeTruthy(); // still listed, to undo a slip
      expect(sky().textContent).toContain("Following 1");
      fireEvent(sky().querySelector("dialog")!, new Event("close"));
      expect(faces()).toEqual(["Cy"]);
      fireEvent.click(list.getByRole("radio", { name: "Followers 2", ...all }));
      fireEvent.click(list.getByRole("button", { name: "Take Cy off your followers", ...all }));
      await vi.waitFor(() => expect(faces()).toEqual(["Bo"]));
      await vi.waitFor(() => expect(sent[sent.length - 1]).toBe(`DELETE ?follower=eq.${cy.id}&followed=eq.${ME}`));
    });

    it("gets over a refusal that comes after you closed the list", async () => {
      let say = (_: Response) => {}; const down = () => json({ message: "down" }, 500), late = () => new Promise<Response>((r) => { say = r; });
      await on("/profile", { yours: false, followers: side(bo), following: side(cy) }, { no: late }); vi.stubGlobal("confirm", () => true);
      await screen.findByRole("heading", { name: "People" });
      const dialog = sky().querySelector("dialog")!, list = within(dialog), all = { hidden: true }, close = () => fireEvent(dialog, new Event("close"));
      fireEvent.click(screen.getByRole("button", { name: "See all" }));
      fireEvent.click(list.getByRole("button", { name: "Follow Bo", ...all })); close();
      fireEvent.click(list.getByRole("radio", { name: "Following 2", ...all }));
      expect(faces()).toEqual(["Bo", "Cy"]);
      await vi.waitFor(() => { say(down()); expect(faces()).toEqual(["Cy"]); }); // Bo doesn't stay among them
      expect(screen.getByText("That couldn't be saved. Try again.", { selector: "section > p" })).toBeTruthy(); // said on the page, the list is closed
      fireEvent.click(screen.getByRole("button", { name: "See all" }));
      fireEvent.click(list.getByRole("button", { name: "Following Cy. Press to stop", ...all })); close();
      expect(sky().textContent).toContain("You don't follow anyone yet.");
      await vi.waitFor(() => { say(down()); expect(faces()).toEqual(["Cy"]); });
    });

    it("takes someone off at once, and puts them back where they were when the server says no", async () => {
      let say = (_: Response) => {}; vi.stubGlobal("confirm", () => true);
      await on("/profile", { yours: false, followers: side(cy, bo), following: side() }, { no: () => new Promise((r) => { say = r; }) });
      await screen.findByRole("heading", { name: "People" });
      fireEvent.click(within(sky().querySelector("dialog")!).getByRole("button", { name: "Take Cy off your followers", hidden: true }));
      expect(faces()).toEqual(["Bo"]);
      await vi.waitFor(() => { say(json({ message: "down" }, 500)); expect(faces()).toEqual(["Cy", "Bo"]); });
    });

    it("keeps the keyboard in place when your last one leaves with the list", async () => {
      vi.stubGlobal("confirm", () => true);
      await on("/profile", { yours: false, followers: side(), following: side(cy) });
      await screen.findByRole("heading", { name: "People" });
      const dialog = sky().querySelector("dialog")!;
      fireEvent.click(within(sky().querySelector(".people-head")!).getByRole("radio", { name: "Following 1" }));
      fireEvent.click(within(dialog).getByRole("button", { name: "Following Cy. Press to stop", hidden: true }));
      fireEvent(dialog, new Event("close"));
      expect(screen.queryByRole("button", { name: "See all" })).toBeNull();
      expect(document.activeElement).toBe(within(sky().querySelector(".people-head")!).getByRole("radio", { name: "Following 0" }));
    });

    it("doesn't say no one follows them: strangers only get the public ones", async () => {
      await on(`/profile?id=${them}`, { yours: false, followers: side(), following: side() });
      expect((await screen.findAllByText("Ada has no public followers yet.")).length).toBeTruthy();
      fireEvent.click(within(sky().querySelector(".people-head")!).getByRole("radio", { name: "Following 0" }));
      expect(screen.getAllByText("Ada isn't following any public profiles.").length).toBeTruthy();
    });

    it("isn't there on a server without it, and says so when it can't be loaded", async () => {
      await on(`/profile?id=${them}`, json({ message: "down" }, 500));
      expect(await screen.findByText(/Followers couldn't be loaded/)).toBeTruthy();
      cleanup(); delete rpc.follows_of;
      await at(`/profile?id=${them}`, "Profile");
      expect(await screen.findByRole("heading", { name: "Ada's showcase" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: /Follow/ })).toBeNull();
      expect(screen.queryByRole("heading", { name: "People" })).toBeNull();
    });
  });

  it("QloudUI's own profile shows everything QloudUI made, open on its wallpapers; nobody else's does", async () => {
    rpc = { profile_of: () => card({ name: "QloudUI", username: "qloudui", open: true }) };
    vi.stubGlobal("fetch", srv(async (u) => json(String(u).includes("/rest/v1/profiles") ? [row] : [])));
    await session();
    await at("/profile?id=a93c3e37-bf06-412a-ba90-d86da94a398f", "Profile");
    expect(await screen.findByRole("heading", { name: "QloudUI's showcase" })).toBeTruthy();
    expect((await screen.findByRole("tab", { name: /^Wallpapers/ })).getAttribute("aria-selected")).toBe("true"); expect(screen.queryByText("Nothing published yet")).toBeNull();
    cleanup(); rpc = { profile_of: () => card({ open: true }) };
    await at(`/profile?id=22222222-2222-4222-8222-222222222222`, "Profile"); await screen.findByRole("heading", { name: "Ada's showcase" }); expect(screen.queryByRole("tab", { name: /^Wallpapers/ })).toBeNull();
  });
  it("a profile's link shows the person to anyone, and what they published only once you're signed in", async () => {
    const things = [{ id: "33333333-3333-4333-8333-333333333333", name: "Night", about: "", file: `${them}/x.crackedui`, picture: `${them}/a.jpg`, bytes: 10, published_at: "2026-12-10T10:00:00Z", owner: them, profiles: { name: "Ada" } }];
    rpc = { profile_of: () => card({ open: true, themes: true }) };
    vi.stubGlobal("fetch", srv(async (u) => json(String(u).includes("/rest/v1/profiles") ? [row] : String(u).includes("/rest/v1/themes") ? things : [])));
    await ready(null);
    await at(`/profile?id=${them}`, "Profile");
    const box = (await screen.findByRole("heading", { name: "Sign in to see what Ada published" })).closest("section")!;
    expect(screen.getByRole("heading", { name: "Ada" })).toBeTruthy(); expect(screen.getByText("Fog.")).toBeTruthy();
    expect(box.querySelector("a")!.getAttribute("href")).toBe(`/profile?next=${them}`); // and back here after
    expect(document.body.innerHTML).not.toContain("Night"); expect(document.body.innerHTML).not.toContain("a.jpg"); // nor on the card's little screen
    cleanup(); await ready({ premium: false, name: "Sam" });
    await at(`/profile?next=${them}`, "Profile");
    expect(await screen.findByRole("heading", { name: "Ada's showcase" })).toBeTruthy(); expect(await screen.findByRole("heading", { name: "Night" })).toBeTruthy();
    expect(screen.queryByText(/^Sign in to see/)).toBeNull();
  });
  it("lets you see your own the way others do, asking the server for exactly that", async () => {
    const asked: unknown[] = [];
    rpc = { profile_of: (a) => { asked.push(a.as_visitor); return card({ name: "Sam", username: "sam" }); } };
    vi.stubGlobal("fetch", srv(async (u) => json(String(u).includes("/rest/v1/profiles") ? [row] : [])));
    await session();
    await at(`/profile?id=${ME}&as=visitor`, "Profile");
    expect(await screen.findByText("This is what other people see.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Edit profile" })).toBeNull();
    expect(asked[asked.length - 1]).toBe(true);
    fireEvent.click(screen.getByRole("link", { name: "Back to your profile" }));
    expect(await screen.findByRole("button", { name: "Edit profile" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 })); // not lost with the link
  });

  it("says before publishing that the theme stays out of sight while you don't show your themes", async () => {
    await signedIn([], undefined, { ...row, open: true, show_themes: false });
    await at("/market/publish", "Marketplace");
    expect(await screen.findByText(/You don't show your themes, so only you will see what you publish/)).toBeTruthy();
  });

  it("says before publishing that a private person's theme stays out of sight", async () => {
    await signedIn([], undefined, { ...row, listed: true });
    await at("/market/publish", "Marketplace");
    expect(await screen.findByText(/Your profile is private, so only you will see what you publish/)).toBeTruthy();
  });
});

describe("Qloudy Premium and the account", () => {
  const send = (text: string) => {
    fireEvent.change(screen.getByLabelText("Describe your desktop"), { target: { value: text } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
  };
  it("the chat works without an account; asking it to make something leads to an account, then a subscription", async () => {
    await (await import("./premium")).loadPlan(); await vi.waitFor(async () => expect((await import("./community")).useCommunity.getState().ready).toBe(true)); // asking for the price connects, and that first says nobody is signed in
    await ready(null);
    await at("/ai", "Qloudy Agent");
    send("dock on the left");
    expect(screen.getAllByText("The dock is on the left now.")[0]).toBeTruthy(); // free, no account
    send("generate a forest wallpaper");
    expect(screen.getAllByText(/isn't open yet\. A free account now gets you ready for it\./)[0]).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Switch to Qloudy Premium" })); // the button under that reply
    expect(screen.getByRole("link", { name: "Create an account or sign in" }).getAttribute("href")).toBe("/profile");
    expect(screen.getByText("Subscriptions aren't open yet.")).toBeTruthy();
    cleanup();
    await ready({ premium: false, name: "Sam" });
    await at("/ai", "Qloudy Agent");
    fireEvent.click(screen.getByRole("radio", { name: "Premium" })); // the switch above the chat
    expect(screen.getByText("Signed in as Sam.")).toBeTruthy();
    expect(screen.getByText("Subscriptions aren't open yet.")).toBeTruthy();
    cleanup();
    await ready({ premium: true, name: "Sam" });
    await at("/ai", "Qloudy Agent");
    expect(screen.queryByText(/Nothing you type leaves it/)).toBeNull(); // the side looked at last, now that it's a chat
    fireEvent.click(screen.getByRole("radio", { name: "Chat" }));
    send("generate a forest wallpaper"); // the free side points to the other one
    expect(screen.getAllByText(/Choose Premium above the chat/)[0]).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Premium" }));
    expect(screen.queryByRole("heading", { name: "Describe a desktop, and Qloudy builds it" })).toBeNull(); // the chat, not the way to get it
  });

  it("with Premium, its side sends the message to the server and runs Claude's answer; the free side still sends nothing", async () => {
    const asked: { text: string; history: unknown[]; picture?: unknown }[] = [];
    let reply = () => json({ stop_reason: "tool_use", content: [{ type: "tool_use", id: "1", name: "move_dock", input: { side: "left" } }, { type: "tool_use", id: "2", name: "say", input: { message: "Dock on the left, calm and quiet." } }] });
    vi.stubGlobal("fetch", srv(async (u, i) => { const url = String(u);
      if (!url.endsWith("/functions/v1/qloudy")) return json(url.includes("/rest/v1/profiles") ? [{ id: ME, name: "Sam", created_at: "2026-12-10T09:20:00Z" }] : url.includes("/rest/v1/premium") ? [{ until: "2999-01-01T00:00:00Z" }] : []);
      expect(new Headers(i?.headers).get("authorization")).toBe("Bearer a"); // the person's own sign-in, which the server checks
      asked.push(JSON.parse(String(i?.body))); return reply(); }));
    await session();
    await at("/ai", "Qloudy Agent");
    await vi.waitFor(async () => expect((await import("./community")).useCommunity.getState().me?.premium).toBe(true));
    expect(screen.getByText(/Nothing you type leaves it/)).toBeTruthy();
    send("arena");
    expect(asked).toEqual([]);
    fireEvent.click(screen.getByRole("radio", { name: "Premium" }));
    expect(screen.getByText("Goes to Claude through QloudUI's server, which keeps no copy.")).toBeTruthy();
    expect(screen.queryByText(/Nothing you type leaves it/)).toBeNull();
    send("something calm");
    expect((await screen.findAllByText("Dock on the left, calm and quiet.")).length).toBeGreaterThan(0);
    expect(asked[0].text).toMatch(/^<theme>\{"today":"[\d-]+","template":"arena".*\}<\/theme>\n\nsomething calm$/);
    expect(asked[0].history).toEqual([]);
    const { useDraft } = await import("./theme-state"), { dockOf } = await import("./preview");
    expect(dockOf(useDraft.getState().draft).frame.anchor).toBe("center-left");
    reply = () => json({ error: "You've used your 200 Premium messages." }, 429); // the server's own words
    send("now darker");
    expect((await screen.findAllByText("You've used your 200 Premium messages.")).length).toBeGreaterThan(0);
    expect(asked[1].history).toEqual([{ role: "user", content: "something calm" }, { role: "assistant", content: "Dock on the left, calm and quiet." }]);
    reply = () => json({ code: "NOT_FOUND", message: "Requested function was not found" }, 404); // not deployed yet
    send("and bigger");
    expect((await screen.findAllByText(/Qloudy Premium didn't answer/)).length).toBeGreaterThan(0);
    // a ready-made phrase is the built-in helper's: it never spends one of the month's messages, and the keyboard stays where it was
    const idea = within(screen.getAllByRole("group", { name: "Ideas to try" })[0]).getAllByRole("button")[0];
    idea.focus(); fireEvent.click(idea);
    expect(document.activeElement).toBe(idea);
    fireEvent.click(within(screen.getByRole("group", { name: "Look" })).getByRole("button", { name: "Square corners" }));
    expect(asked).toHaveLength(3);
    // someone else signs in: what the last person said isn't theirs to send
    const { useCommunity } = await import("./community");
    act(() => useCommunity.setState((c) => ({ me: { ...c.me!, id: "someone-else" } })));
    send("make it warm");
    await vi.waitFor(() => expect(asked).toHaveLength(4));
    expect(asked[3].history).toEqual([]);
    // a whole prompt goes out uncut; and the next turn still carries it
    const prompt = `recreate this desktop ${"with calm paper colours ".repeat(300)}`.trim();
    reply = () => json({ stop_reason: "end_turn", content: [{ type: "text", text: "All set." }] });
    send(prompt);
    await vi.waitFor(() => expect(asked).toHaveLength(5));
    expect(asked[4].text.endsWith(`\n\n${prompt}`)).toBe(true);
    await screen.findAllByText("All set.");
    send("and mint");
    await vi.waitFor(() => expect(asked).toHaveLength(6));
    expect((asked[5].history[0] as { content: string }).content).toBe(prompt); // "yes, build it" still knows the brief
    // the same prompt pasted on the free side: one press moves it to Premium, and nothing leaves until Send
    const page = screen.getByLabelText("Describe your desktop") as HTMLTextAreaElement, over = () => screen.queryByRole("button", { name: "Switch to Premium and keep my text" });
    fireEvent.click(screen.getByRole("radio", { name: "Chat" }));
    fireEvent.change(page, { target: { value: prompt } });
    fireEvent.click(over()!);
    expect([page.value, document.activeElement, over(), asked.length]).toEqual([prompt, page, null, 6]);
    fireEvent.keyDown(page, { key: "Enter" });
    await vi.waitFor(() => expect(asked).toHaveLength(7));
    expect(asked[6].text.endsWith(`\n\n${prompt}`)).toBe(true);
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
