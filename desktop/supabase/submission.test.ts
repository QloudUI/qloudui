// @vitest-environment node
import { describe, expect, it } from "vitest";
import { submission, type Admin, type Check, type Draw } from "./functions/_shared/submission";

const ME = "11111111-1111-4111-8111-111111111111", OTHER = "22222222-2222-4222-8222-222222222222", ID = "33333333-3333-4333-8333-333333333333";
const OLD = "44444444-4444-4444-8444-444444444444"; // one of mine, already on the Marketplace
type Row = Record<string, unknown>;
/** A stand-in for the secret-key client: tables and buckets in memory, and one signed-in person (token "good"). */
function fake(over: { submission?: Row; theme?: Row; name?: string | null; published?: number; fail?: string; /** it fails, but only the answer does: the change went in */ lost?: boolean; /** themes by id */ themes?: Record<string, Row>; versions?: Row[]; /** files that have been there for over an hour */ old?: string[] } = {}) {
  const themes = new Map<string, Row>(Object.entries({ ...(over.theme && { [ID]: over.theme }), ...over.themes }));
  const rows: Record<string, Row | null> = { submissions: over.submission ?? null, profiles: over.name === null ? null : { name: over.name ?? "Mara" } };
  const files = new Map<string, Uint8Array>([[`submissions/${ME}/${ID}.bin`, new Uint8Array([1])], [`submissions/${ME}/${ID}.jpg`, new Uint8Array([2])]]), bad = (what: string) => (over.fail === what ? { message: what } : null);
  const admin: Admin = {
    rpc: async () => { const row = rows.submissions!, tries = Number(row.tries ?? 0); // as claim_submission does it
      if (over.fail === "claim") return { data: null, error: { message: "x" } };
      if (row.state !== "checking" || row.claimed_at) return { data: "wait", error: null };
      if (tries >= 3) return { data: "spent", error: null };
      rows.submissions = { ...row, tries: tries + 1, claimed_at: "now" }; return { data: "go", error: null }; },
    auth: { getUser: async (jwt) => (jwt === "good" ? { data: { user: { id: ME } }, error: null } : { data: { user: null }, error: new Error("bad jwt") }) },
    from: (table) => ({
      select: ((_: string, o?: object) => ({ eq: (_c: string, v: string) => (o ? Promise.resolve({ count: over.published ?? 0, error: null }) : { maybeSingle: async () => ({ data: (table === "themes" ? themes.get(v) : rows[table]) ?? null, error: null }), not: async () => ({ data: table === "themes" ? [...themes.values()].filter((t) => t.owner === v) : over.versions ?? [], error: bad(`used ${table}`) }) }) })) as never,
      insert: async (row) => { const error = bad(`insert ${table}`); if (!error || over.lost) { if (table === "themes") themes.set((row as Row).id as string, row as Row); else rows[table] = { state: "checking", ...row }; } return { error }; },
      update: (row) => ({ eq: (_c, v) => {
        const error = bad(`update ${table}`), hit = table === "themes" ? themes.has(v) : true;
        if ((!error || over.lost) && hit) { if (table === "themes") themes.set(v, { ...themes.get(v), ...row }); else rows[table] = { ...rows[table], ...row }; }
        return Object.assign(Promise.resolve({ error }), { select: async () => ({ data: hit ? [{ id: v }] : [], error }) });
      } }),
    }),
    storage: { from: (bucket) => ({
      download: async (path) => { const b = files.get(`${bucket}/${path}`); return b ? { data: new Blob([b as Uint8Array<ArrayBuffer>]), error: null } : { data: null, error: "missing" }; },
      list: async (folder) => ({ data: [...files.keys()].filter((k) => k.startsWith(`${bucket}/${folder}/`)).map((k) => ({ name: k.split("/").pop()!, updated_at: new Date(over.old?.includes(k) ? "2026-01-01" : Date.now()).toISOString() })), error: null }),
      upload: async (path, body) => { const error = bad("upload"); if (!error) files.set(`${bucket}/${path}`, body); return { error }; },
      remove: async (paths) => { for (const p of paths) files.delete(`${bucket}/${p}`); return { error: null }; },
    }) },
  };
  return { admin, rows, files, themes };
}
const fine: Check = async () => ({ ok: true, name: "Night", file: new Uint8Array([9, 9]), ext: "crackedui", sha256: "a".repeat(64), facts: { parts: ["dock"], platforms: ["windows"], version: "1.0.0", format: 8 } });
const refuses: Check = async () => ({ ok: false, problems: ["It pins apps."] });
/** The server's own previews of a wallpaper: here, bytes that say which they are. */
let drawn: Uint8Array[] = [];
const draws: Draw = async (original) => { drawn.push(original); return { preview: new Uint8Array([8, 1]), look: new Uint8Array([8, 2]), width: 3840, height: 2160 }; };
const ask = async (f: ReturnType<typeof fake>, check: Check = fine, body: object = { id: ID, kind: "theme", about: "Quiet." }, token = "good", draw: Draw = draws, poster?: string) => {
  const r = await submission(new Request("https://x/", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(body) }), f.admin, check, draw, poster);
  return { status: r.status, body: await r.json() as Row };
};

it("publishes what passes: the file the check wrote, not the one that was sent, and nothing is left waiting", async () => {
  const f = fake(), r = await ask(f);
  expect(r).toEqual({ status: 200, body: { state: "published", problems: [], name: "Night", theme: ID } });
  expect([...f.files]).toEqual([[`published/${ME}/${ID}.crackedui`, new Uint8Array([9, 9])], [`themes/${ME}/${ID}.cover.jpg`, new Uint8Array([2])]]);
  expect(f.themes.get(ID)).toEqual({ id: ID, owner: ME, kind: "theme", name: "Night", about: "Quiet.", file: `${ME}/${ID}.crackedui`, picture: `${ME}/${ID}.cover.jpg`, bytes: 2, sha256: "a".repeat(64), category: null, parts: ["dock"], platforms: ["windows"], version: "1.0.0", format: 8 }); // what it holds is read from the file, never taken from the request
  expect(f.rows.submissions).toMatchObject({ owner: ME, state: "published" });
});

it("clears old files of yours that nothing on the Marketplace points at, never a fresh one, one in use or anyone else's, and none when it can't be sure", async () => {
  const [used, before, lost, fresh, theirs, look] = [`published/${ME}/used.crackedui`, `published/${ME}/before.crackedui`, `published/${ME}/lost.crackedui`, `published/${ME}/fresh.crackedui`, `published/${OTHER}/x.crackedui`, `published/${ME}/used.look.jpg`], left = async (fail?: string) => {
    const f = fake({ themes: { [OLD]: { owner: ME, file: `${ME}/used.crackedui` } }, versions: [{ file: `${ME}/before.crackedui`, picture: null }], old: [used, before, lost, theirs, look], fail });
    for (const x of [used, before, lost, fresh, theirs, look]) f.files.set(x, new Uint8Array([7]));
    expect((await ask(f)).body.state).toBe("published");
    return [...f.files.keys()].filter((k) => [used, before, lost, fresh, theirs, look].includes(k));
  };
  expect(await left()).toEqual([used, before, fresh, theirs, look]); // a wallpaper's preview without the mark goes with its original
  for (const table of ["themes", "theme_versions"]) expect(await left(`used ${table}`)).toContain(lost);
});

it("refuses what doesn't: nothing is published, the reasons are kept and the file isn't", async () => {
  const f = fake();
  expect((await ask(f, refuses)).body).toEqual({ state: "refused", problems: ["It pins apps."] });
  expect([f.themes.size, f.files.size]).toEqual([0, 0]);
  expect(f.rows.submissions).toMatchObject({ state: "refused", problems: ["It pins apps."] });
});

it("never lets a file through that makes the check itself fail, or that never arrived", async () => {
  const f = fake(), broken = await ask(f, async () => { throw new Error("boom"); });
  expect([broken.body.state, f.themes.size]).toEqual(["refused", 0]);
  const g = fake(); g.files.clear();
  expect((await ask(g)).body).toMatchObject({ state: "refused", problems: [expect.stringMatching(/didn't arrive/)] });
});

it("needs your own sign-in, a name on your profile, and an id nobody else has", async () => {
  expect((await ask(fake(), fine, undefined, "forged")).status).toBe(401);
  expect((await ask(fake({ name: null }))).status).toBe(403);
  for (const f of [fake({ submission: { owner: OTHER, state: "checking" } }), fake({ theme: { owner: OTHER } })]) {
    expect((await ask(f)).status).toBe(400); expect(f.files.size).toBe(2);
  }
  for (const body of [{ id: "../x", kind: "theme" }, { id: ID, kind: "../x" }, { id: ID }, { id: ID, kind: "theme", about: "x".repeat(301) }, { id: ID, kind: "theme", over: "../x" }, { id: ID, kind: "theme", over: ID }, { id: ID, kind: "theme", note: "x".repeat(301) }, { id: ID, kind: "theme", category: "evil" }]) expect((await ask(fake(), fine, body)).status).toBe(400);
});

it("can be sent again: an answer already given comes back, and one that stopped halfway goes on with what was first said", async () => {
  expect((await ask(fake({ submission: { owner: ME, state: "refused", problems: ["No."], name: "" } }))).body).toMatchObject({ state: "refused", problems: ["No."] });
  let seen: object = {};
  const f = fake({ submission: { owner: ME, state: "checking", kind: "dock", about: "First." } });
  await ask(f, async (s) => { seen = { kind: s.kind, about: s.about, maker: s.maker }; return fine(s); });
  expect(seen).toEqual({ kind: "dock", about: "First.", maker: "Mara" });
});

it("leaves nothing half published when the last step fails, and says you can try again", async () => {
  for (const fail of ["upload", "insert themes"]) {
    const f = fake({ fail }), r = await ask(f);
    expect(r.status).toBe(500); expect(r.body.error).toMatch(/Try again/);
    expect([...f.files.keys()]).toEqual([`submissions/${ME}/${ID}.bin`, `submissions/${ME}/${ID}.jpg`]);
    expect(f.rows.submissions).toMatchObject({ state: "checking", claimed_at: null }); // so the next try needn't wait
  }
});

it("sent twice at once, is checked once: the second hears it's being checked, and changes nothing", async () => {
  const f = fake(); let second: unknown, checks = 0;
  const first = await ask(f, async (s) => { checks++; if (checks === 1) second = await ask(f, async () => { checks++; return { ok: false, problems: ["No."] }; }); return fine(s); });
  expect(second).toEqual({ status: 200, body: { state: "checking", problems: [], name: "" } });
  expect([first.body.state, checks, f.themes.size, f.rows.submissions!.state]).toEqual(["published", 1, 1, "published"]);
});

it("gives up after three checks that didn't finish, unless the last one had got it onto the Marketplace", async () => {
  const stuck = { owner: ME, state: "checking", kind: "theme", about: "", tries: 3 }, never: Check = async () => { throw new Error("checked again"); };
  expect((await ask(fake({ submission: stuck }), never)).body).toMatchObject({ state: "refused", problems: [expect.stringMatching(/three tries/)] });
  expect((await ask(fake({ submission: stuck, theme: { owner: ME, name: "Night", file: `${ME}/${ID}.crackedui` } }), never)).body.state).toBe("published");
  expect((await ask(fake({ fail: "claim" }), never)).status).toBe(500);
});

it("stops at 20 things per account, before anything is checked", async () => {
  expect((await ask(fake({ published: 20 }))).status).toBe(409);
});

describe("an update", () => {
  const live = { owner: ME, kind: "theme", name: "Dusk", file: `${ME}/${OLD}.crackedui` }, update = { id: ID, kind: "theme", about: "Darker.", over: OLD, note: " New dock. ", category: "calm" };
  it("goes through the same check, keeps its link, and clears the version before last", async () => {
    let seen: object = {};
    const f = fake({ themes: { [OLD]: live }, versions: [{ file: `${ME}/a.crackedui`, picture: `${ME}/a.jpg` }], published: 20 }); // 20 already: an update adds none
    for (const x of [`published/${ME}/a.crackedui`, `themes/${ME}/a.jpg`, `published/${live.file}`]) f.files.set(x, new Uint8Array([7]));
    expect((await ask(f, async (s) => { seen = s; return fine(s); }, update)).body).toMatchObject({ state: "published", theme: OLD });
    expect(seen).toMatchObject({ note: " New dock. ", about: "Darker." });
    expect([...f.themes.keys()]).toEqual([OLD]);
    expect(f.themes.get(OLD)).toMatchObject({ owner: ME, name: "Night", about: "Darker.", note: "New dock.", category: "calm", file: `${ME}/${ID}.crackedui` });
    expect([...f.files.keys()]).toEqual([`published/${live.file}`, `published/${ME}/${ID}.crackedui`, `themes/${ME}/${ID}.cover.jpg`]);
  });
  it("that's refused leaves what's there alone", async () => {
    const f = fake({ themes: { [OLD]: live } });
    expect((await ask(f, refuses, update)).body.state).toBe("refused");
    expect(f.themes.get(OLD)).toEqual(live);
  });
  it("is only for something of your own, of the same kind", async () => {
    expect((await ask(fake({ themes: { [OLD]: { ...live, owner: OTHER } } }), fine, update)).status).toBe(409);
    expect((await ask(fake(), fine, update)).status).toBe(409);
    expect((await ask(fake({ themes: { [OLD]: { ...live, kind: "dock" } } }), fine, update)).status).toBe(409);
  });
  it("sent again after a newer one replaced it answers the same, and leaves the newer one alone", async () => {
    const f = fake({ submission: { owner: ME, state: "checking", kind: "theme", about: "", over: OLD }, themes: { [OLD]: { ...live, file: `${ME}/newer.crackedui` } }, versions: [{ file: `${ME}/${ID}.crackedui`, picture: null }] });
    expect((await ask(f, refuses, update)).body.state).toBe("published");
    expect(f.themes.get(OLD)!.file).toBe(`${ME}/newer.crackedui`);
  });
  it("keeps its files when it went in and only the answer got lost, new or an update", async () => {
    const f = fake({ themes: { [OLD]: live }, fail: "update themes", lost: true }), g = fake({ fail: "insert themes", lost: true });
    expect([(await ask(f, fine, update)).body.state, (await ask(g)).body.state]).toEqual(["published", "published"]);
    for (const x of [f, g]) expect(x.files.has(`published/${ME}/${ID}.crackedui`)).toBe(true);
  });
  it("sent again after it went through answers the same and touches no file in use", async () => {
    const f = fake({ submission: { owner: ME, state: "checking", kind: "theme", about: "", over: OLD }, themes: { [OLD]: { ...live, file: `${ME}/${ID}.crackedui` } }, fail: "upload" });
    f.files.set(`published/${ME}/${ID}.crackedui`, new Uint8Array([9]));
    expect((await ask(f, refuses, update)).body).toMatchObject({ state: "published", theme: OLD });
    expect([...f.files.keys()]).toEqual([`published/${ME}/${ID}.crackedui`]);
  });
  it("past the server's limits says so, and leaves nothing behind", async () => {
    const f = fake({ themes: { [OLD]: live }, fail: "update themes" }), r = await ask(f, fine, update);
    expect(r.status).toBe(500); expect([...f.files.keys()].some((k) => /^(themes|published)\//.test(k))).toBe(false);
  });
});

it("a wallpaper: its original, a .jpg too, goes to the closed bucket and only its marked preview to the public one; its name is the one given", async () => {
  let given = "";
  const wall: Check = async (s) => { given = s.name; return { ok: true, name: s.name, file: new Uint8Array([7]), ext: "jpg", sha256: "b".repeat(64), facts: { parts: ["wallpaper"], platforms: ["windows", "macos"], version: null, format: null } }; };
  const f = fake(), r = await ask(f, wall, { id: ID, kind: "wallpaper", about: "Boats.", name: "Harbour at dusk" });
  expect(r.body).toMatchObject({ state: "published", name: "Harbour at dusk" });
  const g = fake(); g.files.set(`submissions/${ME}/${ID}.look.jpg`, new Uint8Array([5])); let seen: Uint8Array | null = null; // with its preview without the mark: closed, next to the original
  expect((await ask(g, async (x) => { seen = x.look; return wall(x); }, { id: ID, kind: "wallpaper", about: "", name: "Harbour at dusk" })).body.state).toBe("published");
  expect(seen).toEqual(new Uint8Array([5]));
  expect([...g.files.keys()]).toEqual([`published/${ME}/${ID}.jpg`, `themes/${ME}/${ID}.cover.jpg`, `published/${ME}/${ID}.look.jpg`]);
  expect(given).toBe("Harbour at dusk");
  expect([...f.files.keys()]).toEqual([`published/${ME}/${ID}.jpg`, `themes/${ME}/${ID}.cover.jpg`, `published/${ME}/${ID}.look.jpg`]);
  expect(f.themes.get(ID)).toMatchObject({ kind: "wallpaper", file: `${ME}/${ID}.jpg`, picture: `${ME}/${ID}.cover.jpg` });
});

describe("a wallpaper's previews are drawn on the server, from the original that passed the check (audit B-01)", () => {
  const wall: Check = async (s) => ({ ok: true, name: s.name, file: new Uint8Array([7, 7]), ext: "jpg", sha256: "b".repeat(64), facts: { parts: ["wallpaper"], platforms: ["windows", "macos"], version: null, format: null } });
  const body = { id: ID, kind: "wallpaper", about: "", name: "Harbour at dusk" };
  it("the public one is never the picture the poster's browser sent", async () => {
    drawn = [];
    const f = fake(); f.files.set(`submissions/${ME}/${ID}.look.jpg`, new Uint8Array([5])); // a different picture, sent as both previews
    expect((await ask(f, wall, body)).body.state).toBe("published");
    expect(drawn).toEqual([new Uint8Array([7, 7])]); // drawn from the checked original
    expect(f.files.get(`themes/${ME}/${ID}.cover.jpg`)).toEqual(new Uint8Array([8, 1]));
    expect(f.files.get(`published/${ME}/${ID}.look.jpg`)).toEqual(new Uint8Array([8, 2]));
  });
  it("when it can't be drawn, nothing is published and nothing is kept", async () => {
    for (const draw of [async () => null, async () => { throw new Error("out of memory"); }] as Draw[]) {
      const f = fake(), r = await ask(f, wall, body, "good", draw);
      expect(r.body).toMatchObject({ state: "refused", problems: [expect.stringMatching(/couldn't make its preview/)] });
      expect([...f.files.keys()]).toEqual([]); expect(f.themes.size).toBe(0);
    }
  });
  it("isn't asked for anything but a wallpaper", async () => {
    drawn = [];
    expect((await ask(fake())).body.state).toBe("published");
    expect(drawn).toEqual([]);
  });
});

describe("Premium, which only QloudUI's account may ask for", () => {
  const wall: Check = async (s) => ({ ok: true, name: s.name, file: new Uint8Array([7, 7]), ext: "jpg", sha256: "b".repeat(64), facts: { parts: ["wallpaper"], platforms: ["windows", "macos"], version: null, format: null } });
  const body = { id: ID, kind: "wallpaper", about: "", name: "Harbour at dusk", premium: true }, hd: Draw = async () => ({ preview: new Uint8Array([8, 1]), look: new Uint8Array([8, 2]), width: 1920, height: 1080 });
  it("goes up Premium from that account, in 4K, and is remembered for a second try", async () => {
    const f = fake(), r = await ask(f, wall, body, "good", draws, ME);
    expect(r.body).toMatchObject({ state: "published", premium: true }); expect(r.body.tell).toBeUndefined();
    expect(f.themes.get(ID)).toMatchObject({ paid: true }); expect(f.rows.submissions).toMatchObject({ premium: true });
  });
  it("from anyone else goes up free, and says why", async () => {
    const f = fake(), r = await ask(f, wall, body, "good", draws, OTHER);
    expect(r.body).toMatchObject({ state: "published", premium: false, tell: expect.stringMatching(/Only QloudUI/) }); expect(f.themes.get(ID)).toMatchObject({ paid: false });
  });
  it("under 4K goes up free, and says its size", async () => {
    const f = fake(), r = await ask(f, wall, body, "good", hd, ME);
    expect(r.body).toMatchObject({ premium: false, tell: expect.stringMatching(/3840.*1920/) }); expect(f.themes.get(ID)).toMatchObject({ paid: false });
  });
  it("an update under 4K never makes a Premium post free, so its earlier 4K file stays closed", async () => {
    const f = fake({ themes: { [OLD]: { owner: ME, kind: "wallpaper", name: "Harbour", file: `${ME}/${OLD}.jpg`, paid: true } } }), r = await ask(f, wall, { ...body, over: OLD }, "good", hd, ME);
    expect(r.body).toMatchObject({ state: "published", premium: false }); expect(f.themes.get(OLD)).toMatchObject({ paid: true });
  });
  it("sent again after it went up says it's Premium", async () => {
    const f = fake(); await ask(f, wall, body, "good", draws, ME);
    f.rows.submissions = { ...f.rows.submissions, state: "checking", claimed_at: null }; // the answer got lost
    expect((await ask(f, wall, body, "good", draws, ME)).body).toMatchObject({ state: "published", premium: true });
  });
  it("not asked for, nothing about it is written or said", async () => {
    const f = fake(), r = await ask(f, wall, { ...body, premium: undefined }, "good", draws, ME);
    expect(r.body).not.toHaveProperty("premium"); expect(f.themes.get(ID)).not.toHaveProperty("paid"); expect(f.rows.submissions).not.toHaveProperty("premium");
  });
});
