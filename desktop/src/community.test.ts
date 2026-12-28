import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { templateById } from "./theme-state";
import type { Theme } from "./schema/theme";

const URL_ = "https://abcdefghijklmnopqrst.supabase.co", ME = "11111111-1111-4111-8111-111111111111";
type Call = { method: string; url: string; body: unknown };
let calls: Call[] = [], reply: (c: Call) => Response | undefined = () => undefined;
let proven: string | undefined; // what the check for robots gives (captcha.test.ts tries that itself)
vi.mock("./captcha", () => ({ proof: async () => proven }));
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "content-type": "application/json" } });

beforeEach(() => {
  vi.resetModules();
  sessionStorage.clear();
  calls = []; reply = () => undefined;
  vi.stubGlobal("BroadcastChannel", undefined); // or the clients of earlier tests hear this one's sign-in, as other tabs would
  vi.stubEnv("VITE_SUPABASE_URL", URL_);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  // a stand-in for QloudUI's server: it records each request, and answers what the test asks or a plain empty yes
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input), method = init?.method ?? "GET";
    let body: unknown = init?.body;
    if (typeof body === "string") try { body = JSON.parse(body); } catch { /* not json */ }
    const c = { method, url, body }; calls.push(c);
    return reply(c) ?? (url.includes("/object/list/") || (url.includes("/rest/v1/") && method === "GET") ? json([]) : json({}));
  }));
});
afterEach(async () => { await new Promise((r) => setTimeout(r, 20)); vi.unstubAllEnvs(); vi.unstubAllGlobals(); }); // signing in reads the profile a moment later: let it finish in its own test

describe("connecting", () => {
  it("knows its server only from a real Supabase address and key", async () => {
    expect((await import("./community")).connected()).toBe(true);
    vi.stubEnv("VITE_SUPABASE_URL", "https://evil.example.com");
    expect((await import("./community")).connected()).toBe(false);
    vi.stubEnv("VITE_SUPABASE_URL", ""); vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    const c = await import("./community");
    c.startCommunity();
    expect(c.connected()).toBe(false);
    expect(c.useCommunity.getState().ready).toBe(true); // with no server the app goes on as before
  });
});

describe("counting a visit", () => {
  const counted = () => calls.filter((x) => x.url.endsWith("/rest/v1/rpc/count_visit")).length;
  it("tells the server once that someone is on qloudui.com, and nothing on any other address", async () => {
    for (const [at, n] of [["https://qloudui.com/app/", 1], ["https://deploy-1--qloudui.netlify.app/app/", 0], ["http://tauri.localhost/", 0], ["https://qloudui.com.example.com/", 0]] as const) {
      vi.resetModules(); calls = [];
      vi.stubGlobal("location", new URL(at));
      (await import("./community")).startCommunity();
      await vi.waitFor(async () => expect((await import("./community")).useCommunity.getState().ready).toBe(true));
      await new Promise((r) => setTimeout(r, 20));
      expect([at, counted()]).toEqual([at, n]);
    }
  });

  it("says which link or website brought them, by name only, and never a sign-in page", async () => {
    for (const [at, before, want] of [["?from=reddit", "", { tag: "reddit", site: null }], ["?utm_source=tiktok&x=1", "https://www.tiktok.com/@someone?secret=1", { tag: "tiktok", site: "www.tiktok.com" }], ["?code=abc", "https://discord.com/oauth2", { tag: null, site: null }], ["", "", { tag: null, site: null }]] as const) {
      vi.resetModules(); calls = [];
      vi.stubGlobal("location", new URL(`https://qloudui.com/app/${at}`));
      const referrer = vi.spyOn(document, "referrer", "get").mockReturnValue(before);
      (await import("./community")).startCommunity();
      await vi.waitFor(() => expect(counted()).toBe(1));
      expect(calls.find((x) => x.url.endsWith("count_visit"))!.body).toEqual({ page: "app", ...want });
      referrer.mockRestore();
    }
  });

  it("a reload after signing in with Discord doesn't count as coming from Discord", async () => {
    vi.resetModules(); calls = [];
    vi.stubGlobal("location", new URL("https://qloudui.com/app/"));
    const referrer = vi.spyOn(document, "referrer", "get").mockReturnValue("https://discord.com/");
    vi.stubGlobal("performance", Object.assign(Object.create(performance), { now: () => Date.now(), getEntriesByType: () => [{ type: "reload" }] }));
    (await import("./community")).startCommunity();
    await vi.waitFor(() => expect(counted()).toBe(1));
    expect(calls.find((x) => x.url.endsWith("count_visit"))!.body).toEqual({ page: "app", tag: null, site: null });
    referrer.mockRestore();
  });

  it("tells it again when they sign in, so the day knows who made an account", async () => {
    vi.stubGlobal("location", new URL("https://qloudui.com/app/"));
    const c = await import("./community"), user = { id: ME, aud: "authenticated", email: "sam@example.com", created_at: "2026-12-10T09:00:00Z", app_metadata: {}, user_metadata: {}, identities: [] };
    reply = (x) => (x.url.includes("/auth/v1/verify") ? json({ access_token: "a", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user }) : undefined);
    c.startCommunity();
    await vi.waitFor(() => expect(counted()).toBe(1));
    expect(await c.checkCode("sam@example.com", "123456")).toBe("Signed in.");
    await vi.waitFor(() => expect(counted()).toBe(2));
  });
});

describe("signing in with a code", () => {
  it("refuses something that isn't an email before asking the server", async () => {
    const c = await import("./community");
    expect(await c.sendCode("not-an-email", document.body)).toEqual({ ok: false, say: "That doesn't look like an email address." });
    expect(calls).toEqual([]);
  });

  it("asks the server to email a code, and says so", async () => {
    const c = await import("./community");
    expect(await c.sendCode("  sam@example.com ", document.body)).toEqual({ ok: true, say: "A 6-digit code is on its way to sam@example.com." });
    const otp = calls.find((x) => x.url.startsWith(`${URL_}/auth/v1/otp`))!;
    expect(otp.method).toBe("POST");
    expect(otp.body).toMatchObject({ email: "sam@example.com", create_user: true });
  });

  it("sends the proof that a person asks, and names the other ways in when the server doesn't take it", async () => {
    proven = "t-1"; reply = (x) => (x.url.includes("/auth/v1/otp") ? json({ code: 400, error_code: "captcha_failed", msg: "captcha protection: request disallowed" }, 400) : undefined);
    expect(await (await import("./community")).sendCode("sam@example.com", document.body)).toEqual({ ok: false, say: "The code couldn't be sent. Try again in a minute, or use Google or Discord." });
    expect(calls.find((x) => x.url.includes("/auth/v1/otp"))!.body).toMatchObject({ gotrue_meta_security: { captcha_token: "t-1" } });
    proven = undefined;
  });

  it("says when too many codes were asked for", async () => {
    reply = (x) => (x.url.includes("/auth/v1/otp") ? json({ code: 429, error_code: "over_email_send_rate_limit", msg: "slow down" }, 429) : undefined);
    expect((await (await import("./community")).sendCode("sam@example.com", document.body)).say).toMatch(/Too many codes/);
  });

  it("checks the code is 6 digits before sending it", async () => {
    const c = await import("./community");
    expect(await c.checkCode("sam@example.com", "12ab")).toBe("The code is 6 digits.");
    expect(calls).toEqual([]);
  });
});

/** Signed in as ME with a name, as the store would be after load(). */
async function signedIn(name: string | null = "Sam") {
  const c = await import("./community");
  c.useCommunity.setState({ me: { id: ME, email: "sam@example.com", name, premium: false, joined: "2026-12-10T09:00:00Z", discord: null }, ready: true });
  return c;
}

describe("your subscription, for the pass", () => {
  const row = { status: "active", paid_to: "2027-01-24T10:00:00Z", renews: true };
  it("still reads on a server that doesn't keep monthly or yearly yet, and tells none from unreadable", async () => {
    const c = await import("./community");
    reply = (x) => (!x.url.includes("/subscriptions") ? undefined : x.url.includes("every") ? json({ code: "42703", message: "column subscriptions.every does not exist" }, 400) : json([row]));
    expect(await c.mySubscription()).toEqual({ ...row, before: false });
    reply = () => json([{ ...row, every: "year" }]); expect(await c.mySubscription()).toEqual({ ...row, every: "year", before: false });
    const twice = { ...row, status: "canceled", paid_to: "2027-06-24T10:00:00Z" }; // paid twice by mistake: the one that still charges is yours, whatever the dates
    reply = () => json([twice, row]); expect(await c.mySubscription()).toEqual({ ...row, before: false }); reply = () => json([twice]); expect(await c.mySubscription()).toEqual(twice);
    reply = () => json([]); expect(await c.mySubscription()).toBeNull();
    reply = () => json({ message: "no" }, 400); expect(await c.mySubscription()).toBe(false);
  });
  it("knows a return from a second payment made by mistake", async () => {
    const c = await import("./community"), now = { ...row, created_at: "2026-12-24T10:00:00Z" }, other = (created_at: string) => ({ ...row, status: "canceled", created_at });
    reply = () => json([now, other("2026-10-01T10:00:00Z")]); expect(await c.mySubscription()).toMatchObject({ before: true });
    reply = () => json([other("2026-12-24T10:01:00Z"), now]); expect(await c.mySubscription()).toMatchObject({ before: false });
  });
  it("changes it through the server, and passes on what the server says when it can't", async () => {
    const c = await import("./community"), asked: unknown[] = []; reply = (x) => { if (!x.url.includes("/functions/v1/pay")) return undefined; asked.push(x.body); return json({ ok: true, at: "2026-12-27T13:03:00.000Z", back: true }); };
    expect(await c.changePremium("withdraw")).toEqual({ ok: true, at: "2026-12-27T13:03:00.000Z", back: true }); expect(JSON.stringify(asked)).toContain("withdraw");
    reply = () => json({ error: "The 14 days to withdraw are over." }, 409); expect(await c.changePremium("withdraw")).toEqual({ say: "The 14 days to withdraw are over." });
    reply = () => json({}); expect(await c.changePremium("cancel")).toEqual({ say: "That didn't work. Try again in a moment." }); // an older server that doesn't know it: never "cancelled"
  });
});

describe("Discord", () => {
  it("reads the linked Discord from the sign-in's identities: the name people see, the @username, and when it was linked", async () => {
    const { discordOf } = await import("./community");
    const discord = { id: "d", user_id: ME, identity_id: "i", provider: "discord", created_at: "2026-12-12T10:00:00Z", identity_data: { full_name: "sam.d", custom_claims: { global_name: "Sam D" } } };
    expect(discordOf([{ ...discord, provider: "email", identity_data: {} }, discord])).toEqual({ name: "Sam D", handle: "sam.d", since: "2026-12-12T10:00:00Z" });
    expect(discordOf([{ ...discord, identity_data: { full_name: "sam.d" } }])).toMatchObject({ name: "sam.d", handle: "sam.d" }); // no display name set
    expect(discordOf([{ ...discord, provider: "email" }])).toBeNull();
    expect(discordOf(undefined)).toBeNull();
  });

  it("on the website, says why linking couldn't start, and never leaves for anywhere but Discord's own page", async () => {
    const c = await signedIn();
    const at = location.href;
    expect(await c.linkDiscord()).toBe("Discord couldn't be reached. Try again."); // the server gave no Discord address
    expect(location.href).toBe(at);
    reply = (x) => (x.url.includes("/user/identities/authorize") ? json({ code: 404, error_code: "manual_linking_disabled", msg: "Manual linking is disabled" }, 404) : undefined);
    expect(await c.linkDiscord()).toBe("Linking Discord isn't switched on yet on QloudUI's server.");
    reply = (x) => (x.url.includes("/user/identities/authorize") ? json({ url: "https://evil.example.com/login" }) : undefined);
    expect(await c.linkDiscord()).toBe("Discord couldn't be reached. Try again."); // never sent anywhere but Discord
    expect(location.href).toBe(at);
  });

  const DISCORD = { id: "d", user_id: ME, identity_id: "i", provider: "discord", created_at: "2026-12-12T10:00:00Z", identity_data: { full_name: "sam.d" } };
  const KEY = "sb-abcdefghijklmnopqrst-auth-token";
  const sign = (identities: object[]) => ({ access_token: "a", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: ME, aud: "authenticated", email: "sam@example.com", created_at: "2026-12-10T09:00:00Z", app_metadata: {}, user_metadata: {}, identities } });
  /** The server: where to link, and who you are once asked again. `linked` is what it holds. */
  const server = (linked: () => boolean) => (x: Call) =>
    x.url.includes("/user/identities/authorize") ? json({ url: "https://discord.com/oauth2/authorize?x=1" })
      : x.url.includes("/auth/v1/token") ? json(sign(linked() ? [DISCORD] : []))
      : x.url.includes("/auth/v1/user") && x.method === "GET" ? json(sign(linked() ? [DISCORD] : []).user) : undefined;
  /** The desktop app, signed in, whose browser trip ends with `trip`. */
  async function app(trip: (cmd: string) => Promise<string>) {
    const kept = new Map([[KEY, JSON.stringify(sign([]))]]), invoke = vi.fn(async (cmd: string, a: { key: string; value: string }) =>
      cmd === "session_get" ? kept.get(a.key) ?? null : cmd === "session_set" ? void kept.set(a.key, a.value) : cmd === "session_remove" ? void kept.delete(a.key) : trip(cmd));
    vi.stubGlobal("isTauri", true);
    vi.stubGlobal("__TAURI_INTERNALS__", { invoke });
    return { c: await signedIn(), opened: () => invoke.mock.calls.filter(([cmd]) => cmd === "discord_link").length };
  }

  it("in the app, trades the browser's reply for a sign-in with Discord on it", async () => {
    reply = server(() => true);
    const { c } = await app(async () => "code=abc");
    expect(await c.linkDiscord()).toBe("Discord is linked.");
    expect(calls.find((x) => x.url.includes("/auth/v1/token"))!.body).toMatchObject({ auth_code: "abc" });
  });

  it("in the app, however the trip ends, says what the server holds", async () => {
    let linked = false;
    reply = server(() => linked);
    let end: () => Promise<string> = async () => "error=access_denied";
    const { c } = await app(() => end());
    expect(await c.linkDiscord()).toBe("You said no on Discord's page, so nothing was linked.");
    end = async () => "error=invalid_request&error_code=identity_already_exists";
    expect(await c.linkDiscord()).toBe("That Discord account is linked to another QloudUI account.");
    end = () => Promise.reject("late");
    expect(await c.linkDiscord()).toMatch(/10 minutes without an answer/);
    end = () => Promise.reject("busy");
    expect(await c.linkDiscord()).toMatch(/using the port/);
    linked = true; // the yes went through on the server, and the reply got lost or Cancel came late
    for (const lost of ["late", "cancelled"]) { end = () => Promise.reject(lost); expect(await c.linkDiscord()).toBe("Discord is linked."); }
    end = async () => "error=invalid_request&error_code=identity_already_exists"; // already on this very account
    expect(await c.linkDiscord()).toBe("Discord is linked.");
  });

  it("in the app, Cancel before the browser opens keeps it closed", async () => {
    reply = server(() => false);
    const { c, opened } = await app(async () => "");
    const going = c.linkDiscord();
    void c.cancelDiscord();
    expect(await going).toBe("");
    expect(opened()).toBe(0);
  });

  it("in the app, signs in with Google or Discord through the same trip, and only once the code checks out", async () => {
    reply = server(() => true);
    let end: () => Promise<string> = async () => "code=abc";
    const { c, opened } = await app(() => end());
    for (const who of ["google", "discord"] as const) expect(await c.signInWith(who)).toBe("Signed in.");
    expect(opened()).toBe(2);
    expect(calls.filter((x) => x.url.includes("/auth/v1/token")).map((x) => (x.body as { auth_code: string }).auth_code)).toEqual(["abc", "abc"]);
    end = async () => "error=access_denied";
    expect(await c.signInWith("discord")).toBe("You weren't signed in with Discord. Try again, or use the email code.");
    end = () => Promise.reject("cancelled");
    expect(await c.signInWith("google")).toBe("");
    end = () => Promise.reject("busy");
    expect(await c.signInWith("google")).toMatch(/using the port/);
  });

  it("says why when Discord is the account's only sign-in and can't be unlinked", async () => {
    reply = (x) => (x.method === "DELETE" && x.url.includes("/user/identities/") ? json({ error_code: "single_identity_not_deletable", msg: "no" }, 422) : x.method === "PATCH" ? json([{ id: ME }]) : server(() => true)(x));
    sessionStorage.setItem(KEY, JSON.stringify(sign([DISCORD])));
    const c = await signedIn();
    c.useCommunity.setState((x) => ({ me: { ...x.me!, showDiscord: true, discord: { name: "Sam D", handle: "sam.d", since: "" } } }));
    expect(await c.unlinkDiscord()).toBe("This account was made with Discord, so Discord can't be unlinked from it.");
    expect(c.useCommunity.getState().me).toMatchObject({ discord: { name: "Sam D" }, showDiscord: true }); // still shown, as before
    reply = (x) => (x.method === "DELETE" ? json({ msg: "down" }, 500) : x.method === "PATCH" ? json([{ id: ME }]) : server(() => true)(x));
    expect(await c.unlinkDiscord()).toBe("Discord couldn't be unlinked. Try again. Your Discord name is switched off now.");
  });

  it("unlinking lasts: the saved sign-in stops listing Discord too", async () => {
    let linked = true;
    const changed: unknown[] = [];
    reply = (x) => { if (x.method === "PATCH") { changed.push(x.body); return json([{ id: ME }]); } if (x.method === "DELETE" && x.url.includes("/user/identities/")) { linked = false; return json({}); } return server(() => linked)(x); };
    sessionStorage.setItem(KEY, JSON.stringify(sign([DISCORD])));
    const c = await signedIn();
    c.useCommunity.setState((s) => ({ me: { ...s.me!, showDiscord: true } }));
    expect(await c.unlinkDiscord()).toBe("Discord is unlinked. Your rewards stay on your account.");
    expect(c.useCommunity.getState().me!.discord).toBeNull();
    expect(changed).toEqual([{ show_discord: false }]); // the next account you link isn't shown by itself
    expect(JSON.parse(sessionStorage.getItem(KEY)!).user.identities).toEqual([]);
  });

  it("on the website, back from Discord with a no, says why once and cleans the address", async () => {
    reply = server(() => false);
    sessionStorage.setItem(KEY, JSON.stringify(sign([])));
    sessionStorage.setItem("qd-linking-discord", "1");
    history.replaceState(null, "", "/app/?error=invalid_request&error_code=identity_already_exists#/profile");
    const c = await signedIn();
    expect(await c.backFromDiscord()).toBe("That Discord account is linked to another QloudUI account.");
    expect(location.search + location.hash).toBe("#/profile");
    expect(await c.backFromDiscord()).toBe("");
    history.replaceState(null, "", "/");
  });
});

describe("your photo and cover", () => {
  const OLD = `${ME}/aaaaaaaa-1111-4111-8111-111111111111.jpg`, PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 2, 0, 0, 0, 1, 0]);
  const drawn: unknown[][] = [];
  const canDraw = () => { // jsdom can't decode or draw a picture
    drawn.length = 0;
    vi.stubGlobal("createImageBitmap", async () => ({ width: 512, height: 256, close() {} }));
    vi.stubGlobal("OffscreenCanvas", class { constructor(public width: number, public height: number) {} getContext() { return { fillRect() {}, drawImage: (...a: unknown[]) => drawn.push(a.slice(1)) }; } convertToBlob = async () => new Blob(["jpeg"], { type: "image/jpeg" }); });
  };
  const server = (c: Call) => (c.url.includes("/rest/v1/profiles") ? json(c.method === "GET" ? [{ avatar: OLD }] : [{ id: ME }]) : undefined);
  const did = () => calls.filter((c) => c.method !== "GET").map((c) => `${c.method} ${new URL(c.url).pathname.replace(/[0-9a-f-]{36}\.jpg/, "new.jpg")}`);

  it("cuts the middle out of the picture, uploads that to your own folder, then removes the old one", async () => {
    canDraw(); reply = server;
    const c = await signedIn();
    expect(await c.setPicture("avatar", new Blob([PNG]))).toBe("Your new photo is up.");
    expect(drawn).toEqual([[128, 0, 256, 256, 0, 0, 400, 400]]); // the middle square of a 512 × 256 picture
    expect(did()).toEqual([`POST /storage/v1/object/themes/${ME}/new.jpg`, "PATCH /rest/v1/profiles", "DELETE /storage/v1/object/themes"]);
    expect(JSON.stringify(calls.find((x) => x.method === "DELETE")!.body)).toContain(OLD);
    const sent = calls.find((x) => x.method === "POST")!.body as FormData, file = [...sent.values()].find((v) => v instanceof Blob) as Blob;
    expect([file.type, file.size]).toEqual(["image/jpeg", 4]); // the redrawn one ("jpeg"), never the file you picked
    expect(c.useCommunity.getState().me!.avatar).toMatch(new RegExp(`/themes/${ME}/[0-9a-f-]{36}\\.jpg$`));
  });

  it("takes the new file back when the profile can't be saved, and leaves the old one alone", async () => {
    canDraw(); reply = (c) => (c.method === "PATCH" ? json({ message: "no" }, 400) : server(c));
    const c = await signedIn();
    expect(await c.setPicture("cover", new Blob([PNG]))).toBe("Your cover couldn't be saved. Try again.");
    const up = new URL(calls.find((x) => x.method === "POST")!.url).pathname.split("/themes/")[1];
    expect(calls.filter((x) => x.method === "DELETE").map((x) => x.body)).toEqual([{ prefixes: [up] }]);
  });

  it("says it's off only once the file is gone, and owns up to an old one it couldn't delete", async () => {
    canDraw(); let stuck = true;
    reply = (c) => (c.method === "DELETE" && stuck ? json({ message: "no" }, 500) : server(c));
    const c = await signedIn();
    expect(await c.setPicture("avatar", null)).toBe("Your photo couldn't be taken off. Try again.");
    expect(did()).toEqual(["DELETE /storage/v1/object/themes"]); // the profile still shows it, as the file is still there
    expect(await c.setPicture("avatar", new Blob([PNG]))).toBe("Your new photo is up. The old file couldn't be deleted from QloudUI's server.");
    stuck = false;
    expect(await c.setPicture("avatar", null)).toBe("Your photo is off.");
    expect(c.useCommunity.getState().me!.avatar).toBeNull();
  });

  it("explains a full folder and a file that can't be read", async () => {
    canDraw(); reply = (c) => (c.method === "POST" ? json({ statusCode: "403", error: "Unauthorized", message: "new row violates row-level security policy" }, 400) : server(c));
    const c = await signedIn();
    expect(await c.setPicture("cover", new Blob([PNG]))).toContain("reached the most");
    const gone = new Blob([PNG]); gone.arrayBuffer = () => Promise.reject(new DOMException("gone", "NotReadableError"));
    expect(await c.setPicture("cover", gone)).toBe("That picture couldn't be read. It may have moved, or still be online only.");
  });

  it("uploads nothing that isn't a picture, or while the server isn't ready for pictures", async () => {
    canDraw(); reply = server;
    const c = await signedIn();
    expect(await c.setPicture("avatar", new Blob(["<svg onload=alert(1)>"], { type: "image/png" }))).toBe("That isn't a JPEG, PNG or WebP picture.");
    reply = (x) => (x.url.includes("/rest/v1/profiles") ? json({ code: "42703", message: "column profiles.avatar does not exist" }, 400) : undefined);
    expect(await c.setPicture("avatar", new Blob([PNG]))).toBe("Saving a photo isn't switched on yet on QloudUI's server.");
    expect(did()).toEqual([]);
  });

  it("starts a new account with a copy of its Google photo, once, and only from Google", async () => {
    canDraw(); const GOOGLE = "https://lh3.googleusercontent.com/a/sam=s96-c"; let exists = false;
    reply = (c) => (c.url.includes("rpc/start_profile") ? json([{ id: ME, name: "Sam", username: "sam", created_at: "2026-12-10T10:00:00Z", open: false }])
      : c.url.startsWith("https://lh3.") ? new Response(PNG)
      : c.url.includes("/rest/v1/profiles") && c.method === "GET" ? json(exists ? [{ id: ME, name: "Sam", username: "sam", avatar: null }] : []) : server(c));
    const start = async (avatar_url: string) => {
      vi.resetModules(); calls = [];
      sessionStorage.setItem("sb-abcdefghijklmnopqrst-auth-token", JSON.stringify({ access_token: "a", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: ME, aud: "authenticated", email: "sam@example.com", created_at: "2026-12-10T09:00:00Z", app_metadata: {}, user_metadata: { avatar_url }, identities: [] } }));
      const c = await import("./community"); c.startCommunity();
      await vi.waitFor(() => expect(c.useCommunity.getState().me?.username).toBe("sam"));
      await new Promise((r) => setTimeout(r, 60));
      return calls.filter((x) => x.url.includes("googleusercontent") || x.url.includes("evil") || (x.method === "POST" && x.url.includes("/storage/"))).map((x) => new URL(x.url).hostname + (x.url.includes("=s400-c") ? " large" : ""));
    };
    expect(await start(GOOGLE)).toEqual(["lh3.googleusercontent.com large", "abcdefghijklmnopqrst.supabase.co"]);
    expect(await start("https://evil.example.com/lh3.googleusercontent.com/x=s96-c")).toEqual([]);
    exists = true; // a later sign-in, after taking the photo off
    expect(await start(GOOGLE)).toEqual([]);
  });

  it("still saves a new name when the server isn't ready for bios", async () => {
    reply = (x) => (x.method === "PATCH" ? ((x.body as object) && "bio" in (x.body as object) ? json({ code: "PGRST204", message: "Could not find the 'bio' column" }, 400) : json([{ id: ME }])) : undefined);
    const c = await signedIn();
    expect(await c.saveProfile("Sammy", { bio: "Hi" })).toBe("Your name is saved. Saving a bio and links isn't switched on yet on QloudUI's server.");
    expect(c.useCommunity.getState().me!.name).toBe("Sammy");
    expect(await c.saveProfile("Sam", {})).toBe("Saved."); // only the name changed, so the rest isn't asked for
  });
});

describe("a first name on a server that has usernames", () => {
  it("learns from the new profile that it's private, instead of taking it for public", async () => {
    reply = (x) => (x.method === "PATCH" ? json([]) : x.method === "POST" && x.url.includes("/rest/v1/profiles") ? json([{ id: ME, name: "Sam", username: "sam", open: false, show_badges: false }]) : undefined);
    const c = await signedIn(null);
    expect(await c.setName("Sam")).toBe("Saved.");
    expect(c.useCommunity.getState().me).toMatchObject({ name: "Sam", username: "sam", open: false });
  });
});

describe("publishing", () => {
  const theme = () => { const t: Theme = structuredClone(templateById("study-os")); t.metadata.name = "Harbour Desk"; const d = t.components.find((x) => x.type === "dock")!; if (d.type === "dock") d.props.pinned = [{ name: "Paint", path: "C:\\Program Files\\Paint\\paint.exe" }]; return t; };

  it("asks for a name first, so people know who made it", async () => {
    const c = await signedIn(null);
    expect(await c.submit(theme(), "")).toEqual({ state: "failed", say: "Pick a name on your Profile first, so people know who made it.", problems: [] });
    expect(calls).toEqual([]);
  });

  const check = (a: object, status = 200) => { reply = (x) => (x.url.endsWith("/functions/v1/check-submission") ? json(a, status) : undefined); };

  it("hands it in to the closed place and asks for the check; it never lists anything itself", async () => {
    check({ state: "published", problems: [] });
    const c = await signedIn();
    expect(await c.submit(theme(), "  Calm   blues  ")).toEqual({ state: "published", problems: [], say: "Harbour Desk passed the check and is on the Marketplace. Its 1 pinned app was left out, as with everything published." });
    const upload = calls.find((x) => x.method === "POST" && x.url.includes("/storage/v1/object/submissions/"))!;
    expect(upload.url).toMatch(new RegExp(`/storage/v1/object/submissions/${ME}/[0-9a-f-]{36}\\.bin$`));
    const id = upload.url.split("/").pop()!.replace(".bin", "");
    expect(calls.find((x) => x.url.endsWith("/check-submission"))!.body).toEqual({ id, kind: "theme", about: "Calm blues", name: "Harbour Desk", category: null, over: null, note: "" });
    expect(calls.some((x) => x.method === "POST" && (x.url.includes("/rest/v1/themes") || x.url.includes("/object/themes/")))).toBe(false);
    const { readBundle } = await import("./bundle"), sent = (upload.body instanceof FormData ? [...upload.body.values()].find((v) => v instanceof Blob) : upload.body) as Blob;
    const read = await readBundle(new Uint8Array(await sent.arrayBuffer()));
    expect(read.ok && read.theme.components.flatMap((x) => (x.type === "dock" ? x.props.pinned : []))).toEqual([]);
  });

  it("puts QloudUI's name over the middle of everyone's preview, and sends no picture at all when it can't", async () => {
    check({ state: "published", problems: [] });
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 1, 0, 2, 0, 1, 1, 0x11, 0, 0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, 1, 2, 0xff, 0xd9]), c = await signedIn();
    for (const there of [true, false]) {
      const drawn: unknown[][] = []; calls = []; let opened = 0;
      vi.stubGlobal("createImageBitmap", async () => { if (opened++ && !there) throw new Error("gone"); return { width: 512, height: 512 }; });
      vi.stubGlobal("OffscreenCanvas", class { constructor(public width: number, public height: number) {} getContext() { return { drawImage: (...a: unknown[]) => drawn.push(a.slice(1)) }; } convertToBlob = async () => new Blob([jpg], { type: "image/jpeg" }); });
      expect((await c.submit(theme(), "")).state).toBe("published");
      if (there) expect(drawn).toEqual([[0, 0, 512, 512], [0, 112, 512, 288]]); // the picture, then the name as wide as it, in its middle
      expect(calls.filter((x) => x.method === "POST" && x.url.endsWith(".jpg")).length).toBe(there ? 1 : 0);
    }
  });

  it("waits while the server is still checking, and never says it wasn't published when it can't know", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    try {
      let left = 3;
      reply = (x) => (x.url.endsWith("/check-submission") ? json(left-- > 0 ? { state: "checking", problems: [] } : { state: "published", problems: [] }) : undefined);
      const c = await signedIn(), run = async () => { const done = c.submit(theme(), ""); let out: Awaited<typeof done> | undefined; void done.then((x) => { out = x; }); while (!out) await vi.advanceTimersByTimeAsync(1000); return out; };
      expect((await run()).state).toBe("published");
      await signedIn(); calls = []; left = 99;
      expect(await run()).toMatchObject({ state: "failed", say: expect.stringMatching(/may still go up/) });
      expect(calls.some((x) => x.method === "DELETE")).toBe(false); // its files stay: the check may be reading them
    } finally { vi.useRealTimers(); }
  });

  it("says what breaks the rules before anything is sent", async () => {
    const c = await signedIn(), r = await c.submit(theme(), "Buy the full pack at my-shop.com for $5");
    expect(r.state).toBe("refused"); expect(r.problems.length).toBeGreaterThan(0);
    expect(calls.some((x) => x.url.includes("/storage/") || x.url.includes("/functions/"))).toBe(false);
  });

  it("sends an update the same way, with the one it replaces, what's new and its style", async () => {
    check({ state: "published", problems: [] });
    const over = { id: "99999999-9999-4999-8999-999999999999", name: "Harbour", about: "", file: `${ME}/b.crackedui`, picture: null, bytes: 1, published_at: "", owner: ME, profiles: null }, c = await signedIn();
    expect((await c.submit(theme(), "", { over, note: " New  dock. ", category: "work" })).say).toMatch(/^Harbour Desk passed the check and has taken the place of Harbour\./);
    expect(calls.find((x) => x.url.endsWith("/check-submission"))!.body).toMatchObject({ over: over.id, note: "New dock.", category: "work" });
    expect(calls.some((x) => x.method === "PATCH" || x.url.includes("/object/themes/"))).toBe(false);
  });

  it("clears files nothing points at first, but never a fresh one or one in use, and none when it can't be sure", async () => {
    const at = (name: string, old = true) => ({ name, id: name, created_at: old ? "2026-01-01T00:00:00Z" : new Date().toISOString() });
    let versions = json([{ file: `${ME}/before.crackedui`, picture: null }]);
    reply = (x) => (x.url.endsWith("/check-submission") ? json({ state: "published", problems: [] }) : x.url.includes("/object/list/themes") ? json([at("live.crackedui"), at("before.crackedui"), at("me.jpg"), at("lost.jpg"), at("new.jpg", false)])
      : x.url.includes("/rest/v1/theme_versions") ? versions.clone() : x.method === "GET" && x.url.includes("/rest/v1/themes") ? json([{ file: `${ME}/live.crackedui`, picture: null }])
      : x.url.includes("/rest/v1/profiles") ? json([{ name: "Sam", avatar: `${ME}/me.jpg`, cover: null }]) : undefined);
    const c = await signedIn(), gone = () => calls.filter((x) => x.method === "DELETE" && x.url.includes("/object/themes")).map((x) => x.body);
    expect((await c.submit(theme(), "")).state).toBe("published");
    expect(gone()).toEqual([{ prefixes: [`${ME}/lost.jpg`] }]);
    await signedIn(); calls = []; versions = json({ code: "XX000", message: "down" }, 400);
    expect((await c.submit(theme(), "")).state).toBe("published");
    expect(gone()).toEqual([]);
  });

  it("passes on what the server refused, and what it couldn't do", async () => {
    const c = await signedIn();
    check({ state: "refused", problems: ["The wallpaper isn't a picture."] });
    expect(await c.submit(theme(), "")).toMatchObject({ state: "refused", problems: ["The wallpaper isn't a picture."] });
    await signedIn(); calls = []; check({ error: "You've submitted 10 times in the last hour. Try again later." }, 429);
    expect(await c.submit(theme(), "")).toEqual({ state: "failed", say: "You've submitted 10 times in the last hour. Try again later.", problems: [] });
    expect(calls.some((x) => x.method === "DELETE" && x.url.includes("/storage/v1/object/submissions"))).toBe(true); // what was sent is taken back
    reply = (x) => (x.method === "POST" && x.url.includes("/object/submissions/") ? json({ statusCode: "404", error: "Bucket not found", message: "Bucket not found" }, 400) : undefined);
    await signedIn();
    expect((await c.submit(theme(), "")).say).toBe("Publishing isn't switched on yet on QloudUI's server.");
  });

  it("knows when the server can't take submissions yet", async () => {
    reply = (x) => (x.url.includes("/rest/v1/submissions") ? json({ code: "PGRST205", message: "x" }, 404) : undefined);
    expect(await (await signedIn()).mySubmissions()).toBe("off");
  });
});

describe("browsing and installing", () => {
  it("lists the newest themes with who made them", async () => {
    const row = { id: "t1", name: "Night", about: "", file: `${ME}/x.crackedui`, picture: null, bytes: 10, published_at: "2026-12-10T10:00:00Z", owner: ME, profiles: { name: "Sam" } };
    reply = (x) => (x.url.includes("/rest/v1/themes") ? json([row]) : undefined);
    expect(await (await import("./community")).listThemes()).toEqual([row]);
    const q = new URL(calls[0].url);
    expect(q.searchParams.get("order")).toBe("published_at.desc");
    expect(q.searchParams.get("select")).toContain("profiles(*)");
  });

  it("asks for the next page from the date of the last one", async () => {
    reply = (x) => (x.url.includes("/rest/v1/themes") ? json([]) : undefined);
    await (await import("./community")).listThemes(undefined, [{ published_at: "2026-12-11T10:00:00Z" }, { published_at: "2026-12-10T10:00:00Z" }]);
    const q = new URL(calls[0].url).searchParams;
    expect([q.get("published_at"), q.get("limit")]).toEqual(["lt.2026-12-10T10:00:00Z", "48"]);
  });

  it("sends a report without saying who or when, and says what the server answered", async () => {
    let code = "", message = "x";
    reply = (x) => (x.url.includes("/rest/v1/reports") ? (code ? json({ code, message }, 400) : json(null, 201)) : undefined);
    const c = await signedIn();
    expect(await c.reportTheme("t1", "copied", "  Mine  ")).toMatchObject({ ok: true });
    expect(calls.find((x) => x.url.includes("/reports"))!.body).toEqual({ theme: "t1", reason: "copied", note: "Mine" });
    const say = async (k: string, m = "x") => { code = k; message = m; const r = await c.reportTheme("t1", "copied", ""); return [r.ok, r.say]; };
    expect(await say("23505")).toEqual([true, "You've already reported this theme."]);
    expect(await say("PGRST205")).toEqual([false, "Reporting isn't switched on yet on QloudUI's server."]);
    expect(await say("42501")).toEqual([false, "This theme isn't there any more."]);
    expect(await say("P0001", "report limit: 20 a day")).toEqual([false, "You've sent 20 reports today. Try again tomorrow."]);
    expect(await say("500")).toEqual([false, "The report couldn't be sent. Try again."]);
  });

  it("asks the server for what you filter by, and pages a list sorted by a number by place, not by date", async () => {
    const c = await import("./community"), ask = async (by: object, have: { published_at: string }[] = []) => { calls = []; await c.listThemes(undefined, have, { sort: "newest", category: "", os: "", part: "", ...by } as never); return new URL(calls[0].url).searchParams; };
    const q = await ask({ category: "calm", os: "mac", part: "dock" });
    expect([q.get("category"), q.get("platforms"), q.get("parts")]).toEqual(["eq.calm", "cs.{macos}", "cs.{dock}"]);
    const n = await ask({ sort: "installs" }, [{ published_at: "a" }, { published_at: "b" }]);
    expect([n.get("order"), n.get("offset"), n.get("limit"), n.get("published_at")]).toEqual(["installs.desc,published_at.desc", "2", "48", null]);
    expect((await ask({ sort: "saved" })).get("select")).toContain("mine:saves!inner(created_at)");
    reply = () => json({ code: "42703", message: "no such column" }, 400);
    expect(await c.listThemes(undefined, [], { sort: "installs", category: "", os: "", part: "" })).toBe("Filters aren't switched on yet on QloudUI's server.");
  });

  it("says so when the server can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    expect(await (await import("./community")).listThemes()).toMatch(/didn't answer|couldn't be loaded/);
  });

  it("downloads from the closed bucket as who is signed in, and says what went wrong when it can't", async () => {
    const t = { id: "t1", name: "Big", about: "", file: `${ME}/x.crackedui`, picture: null, bytes: 1, published_at: "", owner: ME, profiles: null }, c = await signedIn();
    let give = () => new Response(new Uint8Array(3)); reply = (x) => (x.url.includes(`/storage/v1/object/published/${t.file}`) ? give() : undefined);
    expect([await c.publishedFile(t, 3), await c.publishedFile(t, 2)]).toEqual([new Uint8Array(3), null]); // never more than the list says
    expect(calls.some((x) => x.url.includes("/object/public/"))).toBe(false);
    give = () => json({ statusCode: "404", error: "not_found", message: "Object not found" }, 400); // what a closed bucket answers someone who may not
    expect(await c.install(t)).toEqual({ ok: false, say: "The theme couldn't be downloaded. Try again." });
    give = () => { throw new TypeError("offline"); };
    expect((await c.install(t) as { say: string }).say).toMatch(/didn't answer/);
  });

  it("takes a theme down by removing its files first, and keeps the listing when that fails", async () => {
    const t = { id: "t1", name: "Night", about: "", file: `${ME}/x.crackedui`, picture: `${ME}/x.jpg`, bytes: 1, published_at: "", owner: ME, profiles: null };
    reply = (x) => (x.method === "DELETE" && x.url.includes("/storage/v1/object/") ? json([{}]) : undefined);
    const c = await signedIn();
    expect(await c.takeDown(t)).toBe("Took down Night.");
    const order = calls.filter((x) => x.method === "DELETE").map((x) => (x.url.includes("/storage/") ? "files" : "row"));
    expect(order).toEqual(["files", "files", "row"]);
    for (const bucket of ["published", "themes"]) {
      calls = []; reply = (x) => (x.url.includes(`/storage/v1/object/${bucket}`) ? json({ statusCode: "500", error: "x", message: "x" }, 500) : undefined);
      expect(await c.takeDown(t)).toBe("It couldn't be taken down. Try again.");
      expect(calls.some((x) => x.url.includes("/rest/v1/themes") && x.method === "DELETE")).toBe(false);
    }
  });

  it("takes down the earlier version's files too", async () => {
    const t = { id: "t1", name: "Night", about: "", file: `${ME}/b.crackedui`, picture: null, bytes: 1, published_at: "", owner: ME, profiles: null };
    reply = (x) => (x.url.includes("/rest/v1/theme_versions") ? json([{ file: `${ME}/a.crackedui`, picture: `${ME}/a.jpg` }]) : x.method === "DELETE" ? json([{}]) : undefined);
    const c = await signedIn();
    expect(await c.takeDown(t)).toBe("Took down Night.");
    expect(calls.filter((x) => x.method === "DELETE" && x.url.includes("/storage/")).map((x) => [x.url.split("/").pop(), x.body])).toEqual([["themes", { prefixes: [`${ME}/a.jpg`] }], ["published", { prefixes: [t.file, `${ME}/a.crackedui`] }]]); // the file last: until it goes, what's still listed can still be downloaded
  });

  it("takes a wallpaper down with its marked preview from the public bucket, and its original and clean previews from the closed one", async () => {
    const t = { id: "t1", kind: "wallpaper" as const, name: "Harbour", about: "", file: `${ME}/b.png`, picture: `${ME}/b.cover.jpg`, bytes: 1, published_at: "", owner: ME, profiles: null };
    reply = (x) => (x.url.includes("/rest/v1/theme_versions") ? json([{ file: `${ME}/a.jpg`, picture: `${ME}/a.cover.jpg` }]) : x.method === "DELETE" ? json([{}]) : undefined);
    const c = await signedIn();
    expect(await c.takeDown(t)).toBe("Took down Harbour.");
    expect(calls.filter((x) => x.method === "DELETE" && x.url.includes("/storage/")).map((x) => [x.url.split("/").pop(), x.body])).toEqual([["themes", { prefixes: [`${ME}/b.cover.jpg`, `${ME}/a.cover.jpg`] }], ["published", { prefixes: [t.file, `${ME}/a.jpg`, `${ME}/b.look.jpg`, `${ME}/a.look.jpg`] }]]);
  });

  it("names the theme yours was made from in the file you send, and never your own", async () => {
    const b = await import("./bundle"), t = structuredClone(templateById("study-os")); t.metadata.name = "Night Harbour"; t.metadata.id = "night-harbour";
    const zip = b.zipOf(await b.packTheme(t)), id = "99999999-9999-4999-8999-999999999999";
    reply = (x) => (x.url.includes("/object/published/") ? new Response(zip) : x.url.endsWith("/check-submission") ? json({ state: "published", problems: [] }) : undefined);
    const c = await signedIn(), { useLibrary } = await import("./library"), sent = async (owner: string) => {
      await signedIn(); useLibrary.getState().replaceAll([]);
      await c.install({ id, name: "Night", about: "", file: "x/a.crackedui", picture: null, bytes: 1, published_at: "", owner, profiles: null });
      calls = []; expect((await c.submit(useLibrary.getState().items[0].theme, "")).state).toBe("published");
      const body = calls.find((x) => x.method === "POST" && x.url.includes("/object/submissions/"))!.body as FormData, r = await b.readBundle(new Uint8Array(await ([...body.values()].find((v) => v instanceof Blob) as Blob).arrayBuffer()));
      if (!r.ok) throw new Error(r.say);
      return r.theme.metadata.remixOf;
    };
    expect(await sent("someone")).toEqual({ id, name: "Night Harbour" });
    expect(await sent(ME)).toBeUndefined();
  });

  it("won't add a file that isn't the one QloudUI checked", async () => {
    const { packTheme, zipOf } = await import("./bundle"), { hex } = await import("./open-bundle"), zip = zipOf(await packTheme(structuredClone(templateById("study-os"))));
    reply = (x) => (x.url.includes("/object/published/") ? new Response(zip) : undefined);
    const c = await signedIn(), listed = { id: "99999999-9999-4999-8999-999999999999", name: "Night", about: "", file: "x/a.crackedui", picture: null, bytes: 1, published_at: "", owner: "someone", profiles: null };
    expect(await c.install({ ...listed, sha256: "0".repeat(64) })).toEqual({ ok: false, say: "Night isn't the file QloudUI checked, so it wasn't added." });
    expect((await c.install({ ...listed, sha256: hex(await crypto.subtle.digest("SHA-256", zip)) })).ok).toBe(true);
  });

  it("counts an install once it's in your themes, only when you're signed in and it isn't yours", async () => {
    const { packTheme, zipOf } = await import("./bundle"), zip = zipOf(await packTheme(structuredClone(templateById("study-os"))));
    const t = { id: "t1", name: "Night", about: "", file: "x/a.crackedui", picture: null, bytes: 1, published_at: "", owner: "someone", profiles: null };
    const counted = () => calls.filter((x) => x.url.includes("/rest/v1/installs")).map((x) => x.body);
    reply = (x) => (x.url.includes("/object/published/") ? new Response(zip) : x.url.includes("/installs") ? json({ code: "42P01", message: "x" }, 404) : undefined);
    let c = await import("./community");
    expect((await c.install(t)).say).toMatch(/Study OS/);
    expect(counted()).toEqual([]);
    c = await signedIn();
    expect((await c.install(t)).say).toMatch(/Study OS/); // counting failed, the theme is in all the same
    expect(counted()).toEqual([{ theme: "t1" }]);
    calls = []; await c.install({ ...t, owner: ME });
    expect(counted()).toEqual([]);
    reply = (x) => (x.url.includes("/object/published/") ? new Response("not a theme") : undefined);
    calls = []; await c.install(t);
    expect(counted()).toEqual([]);
  });

  it("changes your review when there is one, else writes it, and says why it can't", async () => {
    let has = true, code = "";
    reply = (x) => (!x.url.includes("/rest/v1/reviews") ? undefined : x.method === "PATCH" ? json(has ? [{ id: "r1" }] : []) : code ? json({ code, message: code === "P0001" ? "review limit" : "x" }, 400) : json(null, 201));
    const c = await signedIn(), sent = () => calls.filter((x) => x.url.includes("/reviews")).map((x) => [x.method, x.body]);
    expect(await c.saveReview("t1", 4, " Quiet. ")).toBe("");
    expect(sent()).toEqual([["PATCH", { stars: 4, words: "Quiet." }]]);
    has = false; calls = [];
    expect(await c.saveReview("t1", 4, "Quiet.")).toBe("");
    expect(sent()[1]).toEqual(["POST", { theme: "t1", stars: 4, words: "Quiet." }]);
    for (const [k, say] of [["42501", /Get it first/], ["P0001", /20 reviews today/], ["PGRST205", /isn't switched on yet/], ["500", /Try again/]] as const) { code = k; expect(await c.saveReview("t1", 4, "")).toMatch(say); }
  });

  it("saving a name makes the profile when renaming finds none, whatever the app last read", async () => {
    const c = await signedIn("Sam"); // the app thinks there's a profile, the server has none
    expect(await c.setName("  Sam   Lee ")).toBe("Saved.");
    const writes = calls.filter((x) => x.url.includes("/rest/v1/profiles")).map((x) => [x.method, x.body]);
    expect(writes).toEqual([["PATCH", { name: "Sam Lee" }], ["POST", { id: ME, name: "Sam Lee" }]]);
    expect(c.useCommunity.getState().me!.name).toBe("Sam Lee");
  });

  it("deletes the account on the server, then signs out here", async () => {
    const c = await signedIn();
    expect(await c.deleteAccount()).toMatch(/^Your account and everything you published are deleted/);
    const call = calls.find((x) => x.url === `${URL_}/functions/v1/delete-account`)!;
    expect(call.method).toBe("POST");
    expect(c.useCommunity.getState().me).toBeNull();
    expect(c.useCommunity.getState().note).toMatch(/still here/);
  });

  it("stays signed in and says so when the server couldn't delete", async () => {
    reply = (x) => (x.url.includes("/functions/v1/delete-account") ? json({ error: "x" }, 500) : undefined);
    const c = await signedIn();
    expect(await c.deleteAccount()).toBe("Your account couldn't be deleted. Try again.");
    expect(c.useCommunity.getState().me).not.toBeNull();
  });

  it("downloads what the server holds as a file", async () => {
    reply = (x) => (x.url.includes("/functions/v1/export-data") ? json({ account: { id: ME } }) : undefined);
    const files: Blob[] = [], was = URL.createObjectURL;
    URL.createObjectURL = ((b: Blob) => { files.push(b); return "blob:x"; }) as never;
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const c = await signedIn();
    expect(await c.downloadMyData()).toBe("Downloading crackedui-my-data.json.");
    URL.createObjectURL = was; click.mockRestore();
    expect(JSON.parse(await files[0].text())).toEqual({ account: { id: ME } });
  });
});

describe("keeping the sign-in in the app", () => {
  it("uses the Windows keychain through the app's commands, and memory when the keychain can't be reached", async () => {
    const asked: [string, unknown][] = [];
    let works = true;
    vi.doMock("@tauri-apps/api/core", () => ({ isTauri: () => true, invoke: async (cmd: string, args: unknown) => { asked.push([cmd, args]); if (!works) throw new Error("no keychain"); return cmd === "session_get" ? "saved" : null; } }));
    const { keychain } = await import("./community");
    expect(await keychain.getItem("sb-x-auth-token")).toBe("saved");
    await keychain.setItem("sb-x-auth-token", "{}");
    expect(asked).toEqual([["session_get", { key: "sb-x-auth-token" }], ["session_set", { key: "sb-x-auth-token", value: "{}" }]]);
    works = false;
    asked.length = 0;
    await keychain.setItem("sb-x-auth-token", "kept");
    works = true; // reading still works but holds nothing, as on a computer without a keychain: memory must win
    expect(await keychain.getItem("sb-x-auth-token")).toBe("kept"); // signed in until the app closes
    expect(sessionStorage.length).toBe(0); // and never in the page's own storage
    vi.doUnmock("@tauri-apps/api/core");
  });
});

describe("asking Qloudy Premium", () => {
  const ANSWER = { stop_reason: "tool_use", content: [{ type: "text", text: "মেঘ" }] }, body = { text: "x", history: [] };
  /** The server's words, cut up anywhere, as a network does. */
  const flow = (text: string, size: number, end = true) => { const b = new TextEncoder().encode(text); return new Response(new ReadableStream({ start(c) { for (let i = 0; i < b.length; i += size) c.enqueue(b.slice(i, i + size)); if (end) c.close(); } }), { headers: { "content-type": "text/event-stream" } }); };
  const line = (o: object) => `data: ${JSON.stringify(o)}\n\n`;

  it("hears what Claude is doing, then the answer, however the words are cut up", async () => {
    const { askQloudy } = await import("./community");
    for (const size of [1, 7, 5000]) {
      reply = (c) => (c.url.includes("/functions/v1/qloudy") ? flow(line({ doing: "read" }) + line({ design: { idea: "Dusk" } }) + line({ answer: ANSWER }), size) : undefined);
      const heard: unknown[] = [];
      expect(await askQloudy(body, (e) => heard.push(e))).toEqual(ANSWER);
      expect(heard).toEqual([{ doing: "read" }, { design: { idea: "Dusk" } }]);
    }
  });
  it("says the server's reason, a line that broke off, or an older server's plain answer", async () => {
    const { askQloudy } = await import("./community"), from = async (r: Response) => { reply = (c) => (c.url.includes("/functions/v1/qloudy") ? r : undefined); return askQloudy(body); };
    expect(await from(flow(line({ error: "Claude couldn't answer just now." }), 9))).toBe("Claude couldn't answer just now.");
    const order = (input: object) => ({ stop_reason: "tool_use", content: [{ type: "tool_use", id: "p", name: "paint_wallpaper", input }] }), picture = { media_type: "image/jpeg", data: "aGk=" };
    for (const size of [7, 4096]) expect(await from(flow(line({ picture }) + line({ answer: order({ name: "Bay" }) }), size))).toEqual(order({ name: "Bay", picture })); // sent once, and back in its place
    expect(await from(flow(line({ doing: "read" }), 9))).toMatch(/didn't answer/);
    expect(await from(json(ANSWER))).toEqual(ANSWER);
    expect(await from(json({ error: "That's 8 messages in a minute." }, 429))).toBe("That's 8 messages in a minute.");
  });
  it("lets go of the server once nobody waits for the answer", async () => {
    const { askQloudy } = await import("./community");
    reply = (c) => (c.url.includes("/functions/v1/qloudy") ? flow(line({ doing: "read" }), 9, false) : undefined);
    let wanted = true; setTimeout(() => { wanted = false; }, 100);
    const signal = new Promise<AbortSignal>((ok) => { const was = globalThis.fetch; vi.stubGlobal("fetch", (u: string, i: RequestInit) => { ok(i.signal!); return was(u, i); }); });
    void askQloudy(body, undefined, () => wanted);
    const s = await signal;
    await vi.waitFor(() => expect(s.aborted).toBe(true), 2000);
  });
});
