// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handle, secretKey, type Admin } from "./functions/_shared/account";

const ME = "11111111-1111-4111-8111-111111111111";
type Log = string[];
/** A stand-in for the secret-key client: one signed-in person (token "good"), two files, and a log of what was done. */
function fake(log: Log, fail: Partial<Record<"remove" | "delete" | "list", true>> = {}, waiting: string[] = []): Admin {
  const rows: Record<string, unknown> = { profiles: { name: "Sam", created_at: "2026-12-10" }, themes: [{ id: "t1", name: "Night" }], premium: null, rewards: [{ id: "r1", title: "Early tester" }], discord_members: { joined_at: "2026-12-12" }, early_birds: { number: 7, cursor: "cursor-koi-pond", theme: "attic-rain" }, qloudy_asks: [{ asked_at: "2026-12-14" }], reports: [{ theme: "t9", reason: "copied", note: "" }], saves: [{ theme: "t8" }], installs: [{ theme: "t8" }], reviews: [{ theme: "t8", stars: 4, words: "Quiet." }], review_reports: [{ review: "r7" }], theme_versions: [{ theme: "t1", release: 1 }], submissions: [{ id: "s1", state: "refused", problems: ["No links."] }], library: [{ item: "wall:fox", got: "free" }], likes: [{ item: "wall:cat" }], flags: [{ person: "p9", reason: "misleading" }], qloudy_spend: [{ model: "claude", usd: 0.1 }], follows: [{ created_at: "2026-12-12", profile: { name: "Bo", username: "bo" } }] };
  const query = (table: string) => {
    const q = {
      eq: (c: string, v: string) => { log.push(`read ${table} where ${c}=${v}`); return q; },
      maybeSingle: async () => ({ data: rows[table], error: null }),
      then: (ok: (x: { data: unknown; error: unknown }) => unknown) => Promise.resolve({ data: rows[table], error: null }).then(ok),
    };
    return q;
  };
  return {
    auth: {
      getUser: async (jwt) => (jwt === "good" ? { data: { user: { id: ME, email: "sam@example.com", created_at: "2026-12-10", identities: [{ provider: "email" }, { provider: "discord", created_at: "2026-12-12", identity_data: { provider_id: "80351110224678912", full_name: "sam" } }] } }, error: null } : { data: { user: null }, error: new Error("bad jwt") }),
      admin: { deleteUser: async (id) => { log.push(`delete account ${id}`); return { error: fail.delete ? new Error("x") : null }; } },
    },
    from: (table) => ({ select: (cols) => { log.push(`columns ${table}: ${cols}`); return query(table) as never; }, delete: () => ({ eq: async (c: string, v: string) => { log.push(`take down ${table} where ${c}=${v}`); return { error: null }; } }) }),
    storage: { from: (bucket) => ({
      list: async (folder, { limit, offset }) => { if (bucket === "submissions") return { data: waiting.slice(offset, offset + limit).map((name) => ({ name })), error: null }; log.push(`list ${bucket} ${folder}`); return fail.list ? { data: null, error: new Error("x") } : { data: [{ name: bucket === "published" ? "a.crackedui" : "a.jpg" }], error: null }; },
      remove: async (paths) => { log.push(`remove ${bucket === "submissions" ? "waiting" : bucket} ${paths.join(" ")}`); return { data: null, error: fail.remove ? new Error("x") : null }; },
    }) },
  };
}
const post = (token?: string) => new Request("https://x.supabase.co/functions/v1/delete-account", { method: "POST", headers: token ? { authorization: `Bearer ${token}` } : {} });

describe("Delete my account", () => {
  it("needs the person's own sign-in, and acts on nothing without it", async () => {
    const log: Log = [];
    expect((await handle(post(), fake(log), "delete")).status).toBe(401);
    expect((await handle(post("forged"), fake(log), "delete")).status).toBe(401);
    expect(log).toEqual([]);
  });

  it("takes down the account's themes, then removes its files, then the account", async () => {
    const log: Log = [], res = await handle(post("good"), fake(log), "delete");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: true, files: 2 });
    const both = { list: [`list themes ${ME}`, `list published ${ME}`], gone: [`remove themes ${ME}/a.jpg`, `remove published ${ME}/a.crackedui`] };
    expect(log).toEqual([...both.list, `take down themes where owner=${ME}`, ...both.gone, `delete account ${ME}`, both.list[0], both.gone[0], both.list[1], both.gone[1]]); // twice: a check that was running may have put a file there meanwhile
  });

  it("also removes what's still waiting for its check", async () => {
    const log: Log = [];
    await handle(post("good"), fake(log, {}, ["s1.bin"]), "delete");
    const gone = log.indexOf(`remove waiting ${ME}/s1.bin`);
    expect(gone).toBeGreaterThan(-1); expect(gone).toBeLessThan(log.indexOf(`delete account ${ME}`));
  });

  it("stops what the account pays first, and deletes nothing when that fails", async () => {
    const log: Log = [], stop = (ok: boolean) => async (id: string) => { log.push(`stop paying ${id}`); return ok; };
    const no = await handle(post("good"), fake(log), "delete", stop(false));
    expect([no.status, (await no.json()).error]).toEqual([500, "Your subscription couldn't be cancelled, so nothing was deleted."]); // the app reads these words (community.ts, deleteAccount)
    expect(log).toEqual([`list themes ${ME}`, `list published ${ME}`, `stop paying ${ME}`]); // looked, and took nothing down
    expect((await handle(post("good"), fake(log), "delete", stop(true))).status).toBe(200);
    expect((await handle(post("forged"), fake(log), "delete", stop(true))).status).toBe(401);
    expect(log.filter((l) => l.startsWith("stop"))).toHaveLength(2);
  });

  it("finds every file, however many there are", async () => {
    const log: Log = [];
    await handle(post("good"), fake(log, {}, Array.from({ length: 1230 }, (_, i) => `s${i}.bin`)), "delete");
    expect(log.filter((l) => l.startsWith("remove waiting")).slice(0, 2).map((l) => l.match(/\.bin/g)!.length)).toEqual([1000, 230]);
  });

  it("keeps the account when its files can't be removed, so trying again finishes the job", async () => {
    const log: Log = [], res = await handle(post("good"), fake(log, { remove: true }), "delete");
    expect(res.status).toBe(500);
    expect(log.some((l) => l.startsWith("delete account"))).toBe(false);
  });

  it("answers the browser's preflight and refuses anything but POST", async () => {
    expect((await handle(new Request("https://x/", { method: "OPTIONS" }), fake([]), "delete")).headers.get("access-control-allow-methods")).toBe("POST, OPTIONS");
    expect((await handle(new Request("https://x/", { method: "GET" }), fake([]), "delete")).status).toBe(405);
  });
});

describe("Download my data", () => {
  it("gives back everything the server holds about this account, and reads only this account's rows", async () => {
    const log: Log = [], res = await handle(post("good"), fake(log), "export");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toContain("crackedui-my-data.json");
    const body = await res.json();
    expect(body.account).toEqual({ id: ME, email: "sam@example.com", created_at: "2026-12-10", last_sign_in_at: null, metadata: {}, sign_in_methods: [
      { provider: "email", created_at: null },
      { provider: "discord", created_at: "2026-12-12", details: { provider_id: "80351110224678912", full_name: "sam" } }, // a linked Discord's name and ID are held, so they're shown
    ] });
    expect(body.rewards).toEqual([{ id: "r1", title: "Early tester" }]);
    expect(body.discord_server).toEqual({ joined_at: "2026-12-12" });
    expect(body.pre_registered).toEqual({ number: 7, cursor: "cursor-koi-pond", theme: "attic-rain" });
    expect(body.premium_messages).toEqual([{ asked_at: "2026-12-14" }]);
    expect(body.premium_answers_cost).toEqual([{ model: "claude", usd: 0.1 }]);
    expect(body.reports_sent).toEqual([{ theme: "t9", reason: "copied", note: "" }]);
    expect(body).toMatchObject({ saved_themes: [{ theme: "t8" }], installed_themes: [{ theme: "t8" }], reviews_written: [{ theme: "t8", stars: 4, words: "Quiet." }], review_reports_sent: [{ review: "r7" }], profiles_and_answers_reported: [{ person: "p9", reason: "misleading" }], earlier_versions: [{ theme: "t1", release: 1 }], submissions: [{ id: "s1", state: "refused", problems: ["No links."] }], files_waiting_for_a_check: [] });
    expect(log).toContain("columns follows: profile:profiles!follows_follower_fkey(name, username)"); // who follows you, not when they did: the app never says that either
    expect([body.followers, body.following]).toEqual([[{ created_at: "2026-12-12", profile: { name: "Bo", username: "bo" } }], [{ created_at: "2026-12-12", profile: { name: "Bo", username: "bo" } }]]);
    expect(body.profile).toEqual({ name: "Sam", created_at: "2026-12-10" });
    expect(log).toContain("columns profiles: name, username, open, listed, show_themes, show_followers, show_following, show_discord, show_badges, created_at, bio, avatar, cover, sky, links"); // everything a person put on their profile
    expect([body.library, body.likes]).toEqual([[{ item: "wall:fox", got: "free" }], [{ item: "wall:cat" }]]);
    expect(body.files).toEqual([`${ME}/a.jpg`, `${ME}/a.crackedui`]);
    expect(log.filter((l) => l.startsWith("read"))).toEqual([`read profiles where id=${ME}`, `read themes where owner=${ME}`, `read premium where id=${ME}`, `read rewards where account=${ME}`, `read follows where followed=${ME}`, `read follows where follower=${ME}`, `read discord_members where account=${ME}`, `read qloudy_asks where account=${ME}`, `read reports where reporter=${ME}`, `read saves where account=${ME}`, `read installs where account=${ME}`, `read reviews where account=${ME}`, `read review_reports where reporter=${ME}`, `read theme_versions where themes.owner=${ME}`, `read submissions where owner=${ME}`, `read library where account=${ME}`, `read likes where account=${ME}`, `read subscriptions where account=${ME}`, `read flags where reporter=${ME}`, `read qloudy_spend where account=${ME}`, `read early_birds where account=${ME}`]);
    expect(log.some((l) => l.startsWith("remove") || l.startsWith("delete"))).toBe(false); // looking changes nothing
  });
});

describe("the secret key", () => {
  it("takes the new kind of key when there is one, else the older one", () => {
    expect(secretKey((k) => ({ SUPABASE_SECRET_KEYS: '{"default":"sb_secret_new"}', SUPABASE_SERVICE_ROLE_KEY: "old" })[k])).toBe("sb_secret_new");
    expect(secretKey((k) => ({ SUPABASE_SERVICE_ROLE_KEY: "old" } as Record<string, string>)[k])).toBe("old");
  });
});
