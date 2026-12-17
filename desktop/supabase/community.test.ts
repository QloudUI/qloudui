// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import migration from "./migrations/20261210000000_community.sql?raw";
import discord from "./migrations/20261213000000_discord.sql?raw";
import details from "./migrations/20261213120000_profile_details.sql?raw";
import privacy from "./migrations/20261213180000_username_privacy.sql?raw";
import follows from "./migrations/20261213210000_follows.sql?raw";
import members from "./migrations/20261213230000_discord_members.sql?raw";
import sees from "./migrations/20261213235000_who_sees_what.sql?raw";
import reports from "./migrations/20261216000000_reports.sql?raw";
import marketplace from "./migrations/20261217000000_marketplace.sql?raw";
import submissions from "./migrations/20261217120000_submissions.sql?raw";
import moreLinks from "./migrations/20261219000000_more_links.sql?raw";

// The parts of Supabase the migration leans on, cut down to what its rules read: who is signed in, and the storage tables.
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default '2026-12-01');
  create table auth.identities (user_id uuid references auth.users, provider text, provider_id text, created_at timestamptz default '2026-12-02', identity_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated;
  grant select, insert, delete on storage.objects to authenticated; alter table storage.objects enable row level security;
`;
const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222";
const T = "33333333-3333-4333-8333-333333333333";
let db: PGlite, before: unknown[];

/** Run as someone: signed out (anon) or signed in as an account. Every statement runs in a transaction rolled back after. */
async function as(who: string | null, sql: string, params: unknown[] = []) {
  await db.exec("begin");
  try {
    await db.exec(`set local role ${who ? "authenticated" : "anon"}; select set_config('request.jwt.claim.sub', '${who ?? ""}', true);`);
    return params.length ? (await db.query(sql, params)).rows : (await db.exec(sql)).at(-1)!.rows; // exec takes several statements
  } finally { await db.exec("rollback"); }
}
const fails = (p: Promise<unknown>) => expect(p).rejects.toThrow();

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  await db.exec(migration);
  await db.exec(discord);
  await db.exec(details);
  await db.exec(`insert into auth.users values ('${A}'), ('${B}');
    insert into public.profiles (id, name) values ('${A}', 'Ada'), ('${B}', 'Bo');
    insert into public.themes (owner, name, file, bytes) values ('${A}', 'Night', '${A}/${T}.crackedui', 100);
    insert into public.premium values ('${A}', now() + interval '30 days');
    insert into auth.identities (user_id, provider, provider_id, identity_data) values ('${A}', 'discord', '80351110224678912', '{"full_name":"ada.draws","email":"ada@example.com","custom_claims":{"global_name":"Ada D"}}');
    insert into public.rewards (account, title) values ('${A}', 'Early tester'), ('${B}', 'Helper');`);
  await db.exec(privacy); // after the people, as on the real server: these two profiles were there before usernames
  await db.exec(follows);
  await db.exec(members);
  await db.exec(`insert into public.discord_members values ('${A}', '2026-12-03T15:30:00Z')`);
  await db.exec(`update public.profiles set open = false where id = '${B}'`); // private before there were three levels
  await db.exec(sees);
  before = (await db.query("select name, open, listed from public.profiles order by name")).rows;
  await db.exec(`update public.profiles set open = true where id = '${B}'`);
  await db.exec(reports);
  await db.exec(marketplace);
  await db.exec(submissions);
  await db.exec(moreLinks);
}, 60000);
/** Run as QloudUI's server, with the secret key. */
async function server(sql: string) {
  await db.exec("begin");
  try { return (await db.exec(`set local role service_role; ${sql}`)).at(-1)!.rows; } finally { await db.exec("rollback"); }
}

describe("the community tables, with Supabase's rules", () => {
  it("lets anyone, signed in or not, look at profiles and published themes", async () => {
    expect(await as(null, "select name from public.profiles order by name")).toEqual([{ name: "Ada" }, { name: "Bo" }]);
    expect(await as(B, "select name from public.themes")).toEqual([{ name: "Night" }]);
  });

  it("keeps premium private: an account sees only its own, and signed out sees nothing", async () => {
    expect(await as(A, "select id from public.premium")).toEqual([{ id: A }]);
    expect(await as(B, "select id from public.premium")).toEqual([]);
    await fails(as(null, "select id from public.premium"));
  });

  it("never lets an account give itself premium", async () => {
    await fails(as(B, `insert into public.premium values ('${B}', now() + interval '1 year')`));
    await fails(as(A, `update public.premium set until = now() + interval '9 years'`));
  });

  it("lets an account rename only itself", async () => {
    expect(await as(B, "update public.profiles set name = 'Bea' where id = $1 returning name", [B])).toEqual([{ name: "Bea" }]);
    expect(await as(B, "update public.profiles set name = 'Gotcha' where id = $1 returning name", [A])).toEqual([]);
    await fails(as(B, "update public.profiles set id = $1", [A]));
  });

  it("lets no account put anything on the Marketplace itself: only the server does, after its check", async () => {
    const add = (file: string, more = "") => `insert into public.themes (owner, name, file, bytes${more && ", kind, sha256"}) values ('${B}', 'Dawn', '${file}', 10${more}) returning name`;
    await fails(as(B, add(`${B}/${T}.crackedui`)));
    await fails(as(null, add(`${B}/${T}.crackedui`)));
    expect(await server(add(`${B}/${T}.crackedui`))).toEqual([{ name: "Dawn" }]);
    expect(await server(add(`${B}/${T}.json`, `, 'dock', '${"a".repeat(64)}'`))).toEqual([{ name: "Dawn" }]);
    await fails(server(add(`${B}/../x.crackedui`)));
    await fails(server(add(`${B}/${T}.exe`)));
    await fails(server(add(`${B}/${T}.json`, `, 'program', '${"a".repeat(64)}'`)));
  });

  it("takes down only your own themes", async () => {
    expect(await as(B, "delete from public.themes returning name")).toEqual([]);
    expect(await as(A, "delete from public.themes returning name")).toEqual([{ name: "Night" }]);
  });

  it("stops the 11th theme in an hour", async () => {
    const insert = (i: number) => `insert into public.themes (owner, name, file, bytes) values ('${B}', 'T${i}', '${B}/${T.slice(0, -2)}${String(i).padStart(2, "0")}.crackedui', 10);`;
    await expect(server(Array.from({ length: 10 }, (_, i) => insert(i)).join("") + "select 1 as ok")).resolves.toEqual([{ ok: 1 }]);
    await expect(server(Array.from({ length: 11 }, (_, i) => insert(i)).join("") + "select 1 as ok")).rejects.toThrow(/publish limit/);
  });

  it("lets an account upload only pictures into its own public folder, so no theme gets there unchecked", async () => {
    const up = (who: string | null, name: string) => as(who, "insert into storage.objects (bucket_id, name) values ('themes', $1) returning name", [name]);
    expect(await up(B, `${B}/${T}.jpg`)).toHaveLength(1);
    await fails(up(B, `${B}/${T}.crackedui`)); await fails(up(B, `${B}/${T}.json`)); await fails(up(B, `${B}/${T}.jpg.exe`));
    await fails(up(B, `${A}/${T}.jpg`)); await fails(up(null, `${B}/${T}.jpg`));
    await fails(up(B, `${B}/hidden/${T}.jpg`)); // a folder inside would hide from deletion
  });

  it("removes only your own files, and really removes them (taking a theme down mustn't leave it online)", async () => {
    await db.exec(`insert into storage.objects (bucket_id, name) values ('themes', '${A}/${T}.crackedui'), ('themes', '${B}/${T}.crackedui')`);
    // storage's remove() deletes with returning, which reads the row first
    expect(await as(B, "delete from storage.objects where name = $1 returning name", [`${B}/${T}.crackedui`])).toHaveLength(1);
    expect(await as(B, "delete from storage.objects where name = $1 returning name", [`${A}/${T}.crackedui`])).toEqual([]);
    expect(await as(B, "select name from storage.objects")).toEqual([{ name: `${B}/${T}.crackedui` }]); // B sees only B's
    await db.exec("delete from storage.objects");
  });

  it("stops the 11th picture in an account's folder", async () => {
    const up = (n: number) => Array.from({ length: n }, (_, i) => `insert into storage.objects (bucket_id, name) values ('themes', '${B}/${T.slice(0, -2)}${String(i).padStart(2, "0")}.jpg');`).join("") + "select 1 as ok";
    await expect(as(B, up(10))).resolves.toEqual([{ ok: 1 }]);
    await expect(as(B, up(11))).rejects.toThrow(/row-level security/);
  });
});

describe("profile details", () => {
  const set = (who: string | null, col: string, value: unknown, whose = who) => as(who, `update public.profiles set ${col} = $1 where id = '${whose}' returning ${col}`, [value]);

  it("lets an account fill in only its own, and lets anyone read them", async () => {
    expect(await set(B, "bio", "Desks and rain.")).toEqual([{ bio: "Desks and rain." }]);
    expect(await set(B, "bio", "Gotcha", A)).toEqual([]);
    await fails(set(null, "bio", "Gotcha", A));
    expect(await as(null, `select bio, avatar, cover, links from public.profiles where id = '${A}'`)).toEqual([{ bio: "", avatar: null, cover: null, links: {} }]);
    await fails(set(B, "bio", "x".repeat(161)));
    await fails(set(B, "created_at", "2020-01-01")); // the rest of the row stays out of reach
  });

  it("takes a photo or cover only from the account's own folder", async () => {
    for (const col of ["avatar", "cover"]) {
      expect(await set(B, col, `${B}/${T}.jpg`)).toEqual([{ [col]: `${B}/${T}.jpg` }]);
      expect(await set(B, col, null)).toEqual([{ [col]: null }]);
      for (const bad of [`${A}/${T}.jpg`, `${B}/${T}.crackedui`, `${B}/../${A}/${T}.jpg`, "https://evil.example.com/x.jpg"]) await fails(set(B, col, bad));
    }
  });

  it("keeps links to names on known sites, and one https website", async () => {
    const good = { instagram: "sam.desk", youtube: "sam_desk", website: "https://sam.dev/desks?x=1", facebook: "123456", threads: "sam", linkedin: "sam-desk", pinterest: "sam", bluesky: "sam.bsky.social" };
    expect(await set(B, "links", JSON.stringify(good))).toEqual([{ links: good }]);
    for (const bad of [{ instagram: "evil.com/login" }, { instagram: "" }, { instagram: 7 }, { bank: "sam" }, { facebook: "profile.php?id=1" }, { website: "http://sam.dev" }, { website: "javascript:alert(1)" }, { website: "https://sam.dev@evil.com" }, { website: "https://127.0.0.1/" }, { website: 'https://sam.dev/"><b>' }, ["sam"], "sam"])
      await fails(set(B, "links", JSON.stringify(bad)));
  });
});

describe("usernames", () => {
  const C = "55555555-5555-4555-8555-555555555555";
  const free = async (want: string) => ((await as(B, "select public.free_username($1) as u", [want])) as { u: string }[])[0].u;
  const rename = (who: string, to: string | null) => as(who, `update public.profiles set username = $1 where id = '${who}' returning username`, [to]);
  /** Someone's first sign-in, undone after. */
  const first = async (email: string, meta: object) => {
    await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)", [C, email, JSON.stringify(meta)]);
    try { return (await as(C, "select name, username, open, show_badges from public.start_profile()"))[0]; } finally { await db.exec(`delete from auth.users where id = '${C}'`); }
  };

  it("gave the profiles from before one each, and left them public with badges off", async () => {
    expect(await as(null, "select username, open, show_badges from public.profiles order by name")).toEqual([
      { username: "ada", open: true, show_badges: false }, { username: "bocloud", open: true, show_badges: false }]);
  });

  it("says the same name back when it's free, and the nearest free one when it isn't", async () => {
    expect(await free("rain_desk")).toBe("rain_desk");
    expect(await free("ada")).toBe("ada2");
    expect(await free("Zoë Müller-Ray")).toBe("zoemullerray");
    expect(await free("Шимул")).toBe("cloud"); // nothing left of it in Latin letters
    expect(await free("x".repeat(60))).toHaveLength(20);
    for (const ours of ["admin", "QloudUI", "qloudy_agent", "support", "support_qloudui", "Admin_1", "my_crackedui", "q_loudui", "q1oud_ui", "ql0ud_ui", "cloudui", "supp0rt", "adm1n"]) expect(await free(ours)).toBe("cloud");
    await fails(as(null, "select public.free_username('ada')")); // signed out, no one can go through the list
  });

  it("is one person's only: a taken, reserved or odd one is refused, whatever the app asks", async () => {
    expect(await rename(B, "rain_desk")).toEqual([{ username: "rain_desk" }]);
    for (const bad of ["ada", "admin", "qloudui", "Ada", "ab", "a b c", "аda", "x".repeat(21), ""]) await fails(rename(B, bad));
    expect(await as(B, `update public.profiles set username = 'mine_now' where id = '${A}' returning username`)).toEqual([]);
    expect(await rename(B, null)).toEqual([{ username: "bocloud2" }]); // never without one
  });

  it("is free again once its owner lets go of it", async () => {
    expect(await as(A, `update public.profiles set username = 'adanew' where id = '${A}'; select public.free_username('ada') as u`)).toEqual([{ u: "ada" }]);
  });

  it("makes a private profile at the first sign-in, from the Google name or the start of the email", async () => {
    expect(await first("li.wei+desk@example.com", { full_name: "Ada Lovelace" })).toEqual({ name: "Ada Lovelace", username: "adalovelace", open: false, show_badges: false });
    expect(await first("li.wei+desk@example.com", {})).toEqual({ name: "liwei", username: "liwei", open: false, show_badges: false });
    expect(await first("ada@example.com", {})).toEqual({ name: "ada2", username: "ada2", open: false, show_badges: false });
    expect(await first("x@example.com", { full_name: "   " })).toMatchObject({ username: "xcloud" });
    expect(await as(A, "select name from public.start_profile()")).toEqual([{ name: "Ada" }]); // a second call changes nothing
    await fails(as(null, "select * from public.start_profile()"));
  });
});

describe("a private profile", () => {
  /** What someone gets, while Ada's profile is set as `state` says. */
  const seen = async (who: string | null, state: string, sql: string) => {
    const was = (await db.query(`select bio, cover, links, open, show_badges from public.profiles where id = '${A}'`)).rows[0] as Record<string, unknown>;
    await db.exec(`update public.profiles set bio = 'Ink.', cover = '${A}/${T}.jpg', links = '{"github":"ada"}', ${state} where id = '${A}'`);
    try { return await as(who, sql); } finally { await db.query(`update public.profiles set bio = $1, cover = $2, links = $3, open = $4, show_badges = $5 where id = '${A}'`, [was.bio, was.cover, JSON.stringify(was.links), was.open, was.show_badges]); }
  };
  const ask = async (who: string | null, state: string, visitor = false) => ((await seen(who, state, `select public.profile_of('${A}', ${visitor}) as p`))[0] as { p: Record<string, unknown> }).p;
  const CARD = ["avatar", "bio", "joined", "name", "open", "username"];

  it("shows others the photo, names, bio and join date, and nothing else, not even that there's more", async () => {
    for (const who of [null, B]) {
      const p = await ask(who, "open = false, show_badges = false");
      expect(Object.keys(p).sort()).toEqual(CARD);
      expect(p).toMatchObject({ name: "Ada", username: "ada", bio: "Ink.", open: false });
      expect(p.joined).toBe("2026-12-01T12:00:00Z"); // the day, not the hour
    }
  });

  it("can't be read around: not the row, not its themes, not through a theme", async () => {
    for (const who of [null, B]) {
      expect(await seen(who, "open = false", `select * from public.profiles where id = '${A}'`)).toEqual([]);
      expect(await seen(who, "open = false", "select name from public.themes")).toEqual([]);
      expect(await seen(who, "open = true", "select name from public.themes")).toEqual([{ name: "Night" }]);
    }
    expect(await seen(A, "open = false", "select name from public.themes")).toEqual([{ name: "Night" }]); // its owner still sees them
  });

  it("gives its owner everything, and on request exactly what a visitor gets", async () => {
    expect(await ask(A, "open = false, show_badges = false")).toMatchObject({ cover: `${A}/${T}.jpg`, links: { github: "ada" }, number: 2 });
    expect(Object.keys(await ask(A, "open = false, show_badges = false", true)).sort()).toEqual(CARD);
  });

  it("hands out badges only when their owner shows them, public or private", async () => {
    expect((await ask(null, "open = true, show_badges = false"))).not.toHaveProperty("badges");
    for (const open of [true, false]) {
      const { badges } = await ask(null, `open = ${open}, show_badges = true`) as { badges: { first: string; rewards: { title: string }[] } };
      expect(badges).toMatchObject({ premium: true, early: true, fifth: null, discord: "2026-12-03T12:00:00Z" }); // the day Ada joined the server, not its place in line, nor how many themes
      expect(badges.first).toMatch(/T12:00:00Z$/);
      expect(Object.keys(badges).sort()).toEqual(["discord", "early", "fifth", "first", "premium", "rewards"]);
      expect(badges.rewards.map((r) => r.title)).toEqual(["Early tester"]);
      expect(JSON.stringify(badges)).not.toContain("80351110224678912"); // that Discord is linked, never which one
    }
  });

  it("shows the Discord badge only to people who are in the server and still have Discord linked", async () => {
    const badge = async () => ((await ask(null, "open = true, show_badges = true")).badges as { discord: string | null }).discord;
    await db.exec(`update auth.identities set provider = 'google' where user_id = '${A}'`); // unlinked
    expect(await badge()).toBeNull();
    await db.exec(`update auth.identities set provider = 'discord' where user_id = '${A}'`);
    expect(await badge()).toBe("2026-12-03T12:00:00Z");
    await db.exec(`delete from public.discord_members where account = '${A}'`); // left
    expect(await badge()).toBeNull();
    await db.exec(`insert into public.discord_members values ('${A}', '2026-12-03T15:30:00Z')`);
  });

  it("never lets an account say it's in the server, or read who is", async () => {
    await fails(as(B, `insert into public.discord_members values ('${B}', now())`));
    await fails(as(A, "select * from public.discord_members"));
    await fails(as(null, "select * from public.discord_members"));
  });

  it("is switched only by its owner", async () => {
    expect(await as(A, `update public.profiles set open = false, show_badges = true where id = '${A}' returning open, show_badges`)).toEqual([{ open: false, show_badges: true }]);
    expect(await as(B, `update public.profiles set open = false where id = '${A}' returning open`)).toEqual([]);
    expect(await as(null, "select public.profile_of('99999999-9999-4999-8999-999999999999') as p")).toEqual([{ p: null }]);
  });
});

describe("followers and following", () => {
  const CY = "44444444-4444-4444-8444-444444444444"; // a private profile
  beforeAll(() => db.exec(`insert into auth.users (id, email) values ('${CY}', 'cy@example.com'); insert into public.profiles (id, name, open) values ('${CY}', 'Cy', false);
    insert into public.follows values ('${A}', '${B}', '2026-12-03'), ('${B}', '${A}', '2026-12-04'), ('${CY}', '${A}', '2026-12-05')`));
  afterAll(() => db.exec(`delete from auth.users where id = '${CY}'`));
  type Side = { n: number; list: { id: string; name: string; yours: boolean }[] };
  type Seen = { yours: boolean; followers: Side; following: Side };
  const ask = async (who: string | null, of: string, visitor = false, first = "") => {
    await db.exec("begin");
    try { await db.exec(first); await db.exec(`set local role ${who ? "authenticated" : "anon"}; select set_config('request.jwt.claim.sub', '${who ?? ""}', true);`); return (await db.query<{ p: Seen }>(`select public.follows_of('${of}', ${visitor}) as p`)).rows[0].p; } finally { await db.exec("rollback"); }
  };
  const names = (s: Side) => s.list.map((x) => x.name);
  const follow = (who: string | null, follower: string, followed: string) => as(who, `insert into public.follows (follower, followed) values ('${follower}', '${followed}')`);

  it("lets you follow a public profile, as yourself, once", async () => {
    await follow(CY, CY, B); // a private profile can follow too
    await fails(follow(B, A, B)); // as someone else
    await fails(follow(null, A, B));
    await follow(A, A, CY); // a closed profile can be followed too
    await fails(follow(A, A, "99999999-9999-4999-8999-999999999999"));
    await fails(follow(A, A, A));
    await fails(follow(A, A, B)); // twice
    await fails(as(CY, `insert into public.follows values ('${CY}', '${B}', '2020-01-01')`)); // the date is the server's
    await fails(as(A, `update public.follows set followed = '${CY}'`));
  });

  it("lets you stop following, and take someone off your followers, and no one else's", async () => {
    const left = (who: string, where: string) => as(who, `delete from public.follows where ${where}; reset role; select count(*)::int as n from public.follows`);
    expect(await left(A, `follower = '${A}' and followed = '${B}'`)).toEqual([{ n: 2 }]);
    expect(await left(A, `follower = '${CY}' and followed = '${A}'`)).toEqual([{ n: 2 }]);
    expect(await left(B, `follower = '${CY}' and followed = '${A}'`)).toEqual([{ n: 3 }]); // not Bo's business
    expect(await left(B, "true")).toEqual([{ n: 1 }]); // asked to delete everything, it only takes Bo's own two
    expect(await as(B, "delete from public.follows; reset role; select count(*)::int as n from public.follows")).toEqual([{ n: 1 }]); // also without a where, which skips the reading rule
    await fails(as(null, "delete from public.follows"));
  });

  it("shows the rows themselves only to the two people in them", async () => {
    expect(await as(B, "select follower, followed from public.follows order by follower")).toEqual([{ follower: A, followed: B }, { follower: B, followed: A }]);
    await fails(as(B, "select created_at from public.follows")); // nor when it was
    await fails(as(null, "select follower from public.follows"));
  });

  it("shows everyone who follows a public profile, newest first, without the hidden people", async () => {
    for (const who of [null, B]) {
      const p = await ask(who, A);
      expect(p.yours).toBe(who === B);
      expect(p.followers).toEqual({ n: 1, list: [{ id: B, name: "Bo", username: "bocloud", avatar: null, open: true, yours: false }] }); // Cy isn't listed, nor counted
      expect(names(p.following)).toEqual(["Bo"]);
      expect(JSON.stringify(p)).not.toContain(CY);
    }
    expect(names((await ask(A, A)).followers)).toEqual(["Cy", "Bo"]); // Ada sees all of hers
    expect((await ask(A, A)).followers.list[1].yours).toBe(true); // and which ones she follows back
    expect(names((await ask(CY, A)).followers)).toEqual(["Cy", "Bo"]); // Cy sees that Cy is there
    expect((await ask(A, A, true)).followers.n).toBe(1); // Ada, looking the way others do
  });

  it("says nothing of a private profile's people, only whether you follow it", async () => {
    const shut = `update public.profiles set open = false where id = '${A}'`;
    for (const who of [null, CY, B]) expect(await ask(who, A, false, shut)).toEqual({ yours: who !== null });
    expect(await ask(A, A, true, shut)).toEqual({ yours: false });
    expect((await ask(A, A, false, shut)).followers.n).toBe(2);
    expect(await ask(null, CY)).toEqual({ yours: false });
  });

  const set = (who: string, how: string) => `update public.profiles set ${how} where id = '${who}';`;
  it("names a private person in the lists, and a hidden one only to who's on the other end", async () => {
    const shown = (await ask(null, A, false, set(CY, "listed = true"))).followers;
    expect([shown.n, names(shown), shown.list[0]]).toMatchObject([2, ["Cy", "Bo"], { open: false }]);
    expect(names((await ask(null, A)).followers)).toEqual(["Bo"]);
    expect(names((await ask(A, A)).followers)).toEqual(["Cy", "Bo"]); // Ada can still take Cy off
  });

  it("leaves out a list its owner switched off, count and all, for everyone but the owner", async () => {
    for (const who of [null, B]) {
      expect(Object.keys(await ask(who, A, false, set(A, "show_followers = false"))).sort()).toEqual(["following", "yours"]);
      expect(Object.keys(await ask(who, A, false, set(A, "show_followers = false, show_following = false")))).toEqual(["yours"]);
    }
    expect((await ask(A, A, false, set(A, "show_followers = false"))).followers.n).toBe(2);
    expect(await ask(A, A, true, set(A, "show_followers = false"))).not.toHaveProperty("followers"); // looking the way others do
  });

  it("can't be put together from the other side: a follow shows only when both people show it", async () => {
    expect((await ask(null, A, false, set(B, "show_following = false"))).followers).toEqual({ n: 0, list: [] });
    expect((await ask(null, A, false, set(B, "show_following = false"))).following.n).toBe(1);
    expect((await ask(null, A, false, set(B, "show_followers = false"))).following).toEqual({ n: 0, list: [] });
    expect((await ask(B, A, false, set(B, "show_following = false"))).followers.n).toBe(1); // Bo still sees that Bo is there
  });

  it("answers for a profile with no one, and for no profile", async () => {
    expect(await ask(CY, CY)).toMatchObject({ followers: { n: 0, list: [] }, following: { n: 1 } });
    expect(await ask(null, "99999999-9999-4999-8999-999999999999")).toBeNull();
  });

  it("hands over the newest 100, and counts them all", async () => {
    const p = await ask(null, A, false, `insert into auth.users (id) select ('55555555-5555-4555-8555-' || lpad(i::text, 12, '0'))::uuid from generate_series(1, 120) i;
      insert into public.profiles (id, name, open) select id, 'Person ' || right(id::text, 3), true from auth.users where id::text like '55555555%';
      insert into public.follows select id, '${A}', '2026-12-06'::timestamptz + right(id::text, 3)::int * interval '1 minute' from auth.users where id::text like '55555555%'`);
    expect(p.followers.n).toBe(121);
    expect(p.followers.list).toHaveLength(100);
    expect(p.followers.list[0].name).toBe("Person 120");
  });

  it("goes away with either account, and keeps the names Download my data looks it up by", async () => {
    expect(await as(null, `reset role; delete from public.profiles where id = '${A}'; select count(*)::int as n from public.follows`)).toEqual([{ n: 0 }]);
    expect((await db.query("select conname from pg_constraint where conrelid = 'public.follows'::regclass and contype = 'f' order by 1")).rows).toEqual([{ conname: "follows_followed_fkey" }, { conname: "follows_follower_fkey" }]);
    expect((await db.query("select has_table_privilege('service_role', 'public.follows', 'select') as ok")).rows).toEqual([{ ok: true }]);
  });
});

describe("who sees what", () => {
  const has = async (who: string | null, how: string, sql: string) => {
    await db.exec("begin");
    try { await db.exec(`update public.profiles set ${how} where id = '${A}'; set local role ${who ? "authenticated" : "anon"}; select set_config('request.jwt.claim.sub', '${who ?? ""}', true);`); return (await db.query(sql)).rows as Record<string, any>[]; } finally { await db.exec("rollback"); }
  };
  const ask = async (who: string | null, how: string, visitor = false) => (await has(who, how, `select public.profile_of('${A}', ${visitor}) as p`))[0].p;

  it("kept public profiles public, and made private ones hidden, so no list names them without their say", () => {
    expect(before).toEqual([{ name: "Ada", open: true, listed: false }, { name: "Bo", open: false, listed: false }]);
  });

  it("takes themes switched off away from everyone but their maker, the Marketplace included", async () => {
    for (const who of [null, B]) {
      expect(await has(who, "show_themes = false", "select name from public.themes")).toEqual([]);
      expect(await ask(who, "show_themes = false")).toMatchObject({ open: true, themes: false });
    }
    expect(await has(A, "show_themes = false", "select name from public.themes")).toEqual([{ name: "Night" }]);
    expect((await ask(null, "open = true")).themes).toBe(true);
    expect((await ask(null, "show_themes = false, show_badges = true")).badges).toMatchObject({ first: null, fifth: null }); // nor do the badges tell
  });

  it("gives out the Discord name only when its owner shows it on a public profile, and never the ID or email", async () => {
    expect(await ask(null, "open = true")).not.toHaveProperty("discord_name");
    const p = await ask(null, "show_discord = true");
    expect(p.discord_name).toBe("@ada.draws");
    expect(JSON.stringify(p)).not.toMatch(/80351110224678912|example\.com/);
    for (const listed of [true, false]) expect(await ask(null, `open = false, listed = ${listed}, show_discord = true`)).not.toHaveProperty("discord_name");
  });

  it("doesn't tell others whether a closed profile is private or hidden", async () => {
    expect(await ask(B, "open = false, listed = true")).toEqual(await ask(B, "open = false, listed = false"));
    expect(await has(B, "open = false, listed = true", `select * from public.profiles where id = '${A}'`)).toEqual([]);
  });

  it("is switched only by its owner", async () => {
    const all = "listed = true, show_themes = false, show_followers = false, show_following = false, show_discord = true";
    expect(await as(A, `update public.profiles set ${all} where id = '${A}' returning name`)).toEqual([{ name: "Ada" }]);
    expect(await as(B, `update public.profiles set ${all} where id = '${A}' returning name`)).toEqual([]);
    await fails(as(null, `update public.profiles set ${all}`));
  });
});

describe("rewards from the QloudUI Discord", () => {
  /** As the Discord bot, which holds the secret key. */
  async function asBot(sql: string) {
    await db.exec("begin");
    try { await db.exec("set local role service_role"); return (await db.exec(sql)).at(-1)!.rows; } finally { await db.exec("rollback"); }
  }

  it("lets an account see only its own rewards, and signed out none", async () => {
    expect(await as(A, "select title from public.rewards")).toEqual([{ title: "Early tester" }]);
    expect(await as(B, "select title from public.rewards")).toEqual([{ title: "Helper" }]);
    await fails(as(null, "select title from public.rewards"));
  });

  it("lets the secret key read rewards, for Download my data", async () => {
    expect(await asBot("select has_table_privilege('public.rewards', 'select') as ok")).toEqual([{ ok: true }]);
  });

  it("never lets an account give itself a reward, directly or through the bot's function", async () => {
    await fails(as(B, `insert into public.rewards (account, title) values ('${B}', 'Admin')`));
    await fails(as(A, "update public.rewards set title = 'Admin'"));
    await fails(as(B, "select public.give_reward('80351110224678912', 'Admin')"));
    await fails(as(null, "select public.give_reward('80351110224678912', 'Admin')"));
  });

  it("gives the bot's reward to whoever linked that Discord account, and to nobody when no one did", async () => {
    expect(await asBot("select public.give_reward('80351110224678912', 'Winner', 'Won the December contest') is not null as given; reset role; select account, title, about from public.rewards where title = 'Winner'"))
      .toEqual([{ account: A, title: "Winner", about: "Won the December contest" }]);
    expect(await asBot("select public.give_reward('999', 'Winner') as given")).toEqual([{ given: null }]);
  });
});

describe("reporting a theme", () => {
  const night = "(select id from public.themes where name = 'Night')";
  const report = (who: string | null, more = "", reason = "copied") => as(who, `insert into public.reports (theme, reason, note) values (${night}, '${reason}', 'My picture') returning reporter, reason; ${more}`);
  /** With something set up first, as the SQL editor would; all of it rolled back. */
  async function after(setup: string, who: string | null, sql: string) {
    await db.exec("begin");
    try { await db.exec(setup); await db.exec(`set local role ${who ? "authenticated" : "anon"}; select set_config('request.jwt.claim.sub', '${who ?? ""}', true);`); return (await db.exec(sql)).at(-1)!.rows; } finally { await db.exec("rollback"); }
  }
  const filed = `insert into public.reports (theme, reporter, reason) select id, '${B}', 'copied' from public.themes where name = 'Night';`;
  const hide = "update public.themes set hidden = 'Copied artwork' where name = 'Night';";

  it("takes a report from someone signed in, as themselves", async () => {
    expect(await report(B)).toEqual([{ reporter: B, reason: "copied" }]);
    await fails(report(null));
    await fails(report(A)); // your own theme
    await fails(report(B, "", "boring")); // not one of the reasons
    await fails(as(B, `insert into public.reports (theme, reporter, reason) values (${night}, '${A}', 'copied')`)); // in someone else's name
    await fails(as(B, `insert into public.reports (theme, reason, created_at) values (${night}, 'copied', now() - interval '1 year')`));
  });

  it("takes one report of a theme from each account, and 20 a day", async () => {
    await expect(after(filed, B, `insert into public.reports (theme, reason) values (${night}, 'other')`)).rejects.toThrow(/duplicate key/);
    const many = (n: number) => `alter table public.themes disable trigger publish_limit; insert into public.themes (owner, name, file, bytes) select '${A}', 'M' || i, '${A}/${T}.crackedui', 1 from generate_series(1, ${n}) i;`;
    const all = "insert into public.reports (theme, reason) select id, 'other' from public.themes where name like 'M%'; select count(*)::int as n from public.reports";
    expect(await after(many(20), B, all)).toEqual([{ n: 20 }]);
    await expect(after(many(21), B, all)).rejects.toThrow(/report limit/);
  });

  it("shows a report to whoever sent it, and to no one else, the maker included", async () => {
    expect(await after(filed, B, "select reason from public.reports")).toEqual([{ reason: "copied" }]);
    expect(await after(filed, A, "select reason from public.reports")).toEqual([]);
    await expect(after(filed, null, "select reason from public.reports")).rejects.toThrow(/permission denied/);
    await expect(after(filed, B, "delete from public.reports")).rejects.toThrow(/permission denied/);
  });

  it("takes a hidden theme off the Marketplace, and tells its maker why", async () => {
    for (const who of [null, B]) expect(await after(hide, who, "select name from public.themes")).toEqual([]);
    expect(await after(hide, A, "select name, hidden from public.themes")).toEqual([{ name: "Night", hidden: "Copied artwork" }]);
    const named = `update public.themes set id = '${T}' where name = 'Night';`, send = `insert into public.reports (theme, reason) values ('${T}', 'other') returning reason`;
    expect(await after(named, B, send)).toEqual([{ reason: "other" }]);
    await expect(after(named + hide, B, send)).rejects.toThrow(/row-level security/); // you can't see it, so you can't report it
  });

  it("lets no account hide a theme, or put its own back", async () => {
    await fails(as(B, "update public.themes set hidden = 'x'"));
    await expect(after(hide, A, "update public.themes set hidden = null")).rejects.toThrow(/permission denied/);
    await fails(as(B, `insert into public.themes (owner, name, file, bytes, hidden) values ('${B}', 'Dawn', '${B}/${T}.crackedui', 10, 'x')`));
  });

  it("goes when the theme or the reporter's account does", async () => {
    expect(await after(filed + "delete from public.themes;", B, "select reason from public.reports")).toEqual([]);
    expect(await after(filed + `delete from auth.users where id = '${B}'; reset role;`, B, "select reason from public.reports")).toEqual([]);
  });
});

describe("handing something in", () => {
  it("is the only way onto the Marketplace: no account adds or changes a listing, its own included, and the server does both", async () => {
    const add = `insert into public.themes (owner, name, file, bytes) values ('${B}', 'Dawn', '${B}/${T}.crackedui', 10) returning name`;
    await expect(as(B, add)).rejects.toThrow(/permission denied/);
    for (const set of [`file = '${A}/${T}.crackedui'`, "name = 'x'", "about = 'x'", "picture = null", "parts = '{dock}'"]) await expect(as(A, `update public.themes set ${set}`)).rejects.toThrow(/permission denied/);
    expect(await server(add)).toEqual([{ name: "Dawn" }]);
    expect(await server(`update public.themes set file = '${A}/55555555-5555-4555-8555-555555555555.crackedui', sha256 = '${"a".repeat(64)}' where name = 'Night' returning release`)).toEqual([{ release: 2 }]);
    expect(await as(A, "delete from public.themes returning name")).toEqual([{ name: "Night" }]); // taking your own down stays yours
  });

  it("leaves an account only its own pictures in the open folder: ten, and none in the place of one that was checked", async () => {
    const up = (name: string) => as(A, "insert into storage.objects (bucket_id, name) values ('themes', $1) returning name", [name]);
    expect(await up(`${A}/${T}.jpg`)).toHaveLength(1);
    for (const bad of [`${A}/${T}.crackedui`, `${A}/${T}.json`, `${A}/in/${T}.jpg`, `${B}/${T}.jpg`, `${A}/${T}.cover.jpg`, `${A}/x.jpg`]) await fails(up(bad)); // .cover.jpg: a picture the check has seen, on the Marketplace or not yet
    await db.exec(`update public.themes set picture = '${A}/${T}.cover.jpg' where name = 'Night'`);
    await db.exec(`update public.themes set picture = '${A}/${T}.jpg' where name = 'Night'`);
    await fails(up(`${A}/${T}.jpg`));
    await db.exec("update public.themes set picture = null where name = 'Night'");
    await db.exec(Array.from({ length: 10 }, (_, i) => `insert into storage.objects (bucket_id, name) values ('themes', '${A}/${i}.jpg');`).join(""));
    await fails(up(`${A}/${T}.jpg`));
    await db.exec("delete from storage.objects");
  });

  it("doesn't add a second way from themes to profiles, or every listing with its maker breaks", async () => {
    const r = await db.query<{ t: string }>("select conrelid::regclass::text as t from pg_constraint where contype = 'f' and confrelid = 'public.profiles'::regclass");
    expect(r.rows.map((x) => x.t)).not.toContain("submissions");
  });

  const hand = (id: string, owner = B) => `insert into public.submissions (id, owner, kind) values ('${id}', '${owner}', 'theme') returning state`;
  const S = "44444444-4444-4444-8444-444444444444";

  it("lets only the server write a submission, so nobody can say their own passed", async () => {
    await fails(as(B, hand(S))); await fails(as(null, hand(S)));
    expect(await server(hand(S))).toEqual([{ state: "checking" }]);
    await db.exec(hand(S));
    await fails(as(B, "update public.submissions set state = 'published'"));
    await fails(as(B, "delete from public.submissions"));
  });

  it("shows a submission and why it was refused only to the person who sent it", async () => {
    await server(`update public.submissions set state = 'refused', problems = array['No links.'] where id = '${S}'`);
    expect(await as(B, "select id from public.submissions")).toEqual([{ id: S }]);
    expect(await as(A, "select id from public.submissions")).toEqual([]);
    await fails(as(null, "select id from public.submissions"));
    await db.exec("delete from public.submissions");
  });

  it("stops the 11th in an hour", async () => {
    const some = (n: number) => Array.from({ length: n }, (_, i) => `${hand(`${S.slice(0, -2)}${String(i).padStart(2, "0")}`)};`).join("");
    expect(await server(some(10))).toEqual([{ state: "checking" }]);
    await expect(server(some(11))).rejects.toThrow(/submission limit/);
  });

  it("lets one request at a time check a submission, three in all, and only the server", async () => {
    await db.exec("delete from public.submissions"); await db.exec(hand(S));
    const claim = `select public.claim_submission('${S}') as c`, now = async () => (await db.query<{ c: string }>(claim)).rows[0].c, later = () => db.exec("update public.submissions set claimed_at = claimed_at - interval '8 minutes'");
    await fails(as(B, claim)); await fails(as(null, claim));
    expect(await server(claim)).toEqual([{ c: "go" }]);
    await db.exec("update public.submissions set tries = 0, claimed_at = null");
    expect([await now(), await now()]).toEqual(["go", "wait"]);
    await later(); expect(await now()).toBe("go"); await later(); expect(await now()).toBe("go");
    expect(await now()).toBe("wait"); await later(); expect(await now()).toBe("spent");
    await db.exec("update public.submissions set state = 'published'"); expect(await now()).toBe("wait");
    await db.exec("delete from public.submissions");
  });

  it("still counts an update when the thing it was for is taken down", async () => {
    await db.exec(`insert into public.themes (id, owner, name, file, bytes) values ('${T}', '${B}', 'Dusk', '${B}/${T}.crackedui', 1)`);
    await db.exec(`insert into public.submissions (id, owner, kind, over) values ('${S}', '${B}', 'theme', '${T}')`);
    await db.exec(`delete from public.themes where id = '${T}'`);
    expect((await db.query("select id from public.submissions")).rows).toEqual([{ id: S }]);
    await db.exec("delete from public.submissions");
  });

  it("gives no account a profile name that passes for QloudUI's", async () => {
    const name = (n: string) => as(A, `update public.profiles set name = '${n}' where id = '${A}' returning name`);
    for (const n of ["QloudUI", "Ql0ud UI", "Q\u0406oudUI", "the CrackedUI team"]) await expect(name(n)).rejects.toThrow(/reserved name/);
    for (const n of ["Ada Cloud", "Maqsud", "Ada"]) expect(await name(n)).toEqual([{ name: n }]);
  });

  it("stops at 20 things on the Marketplace per account", async () => {
    await db.exec(`delete from public.themes; alter table public.themes disable trigger publish_limit;`);
    const one = (n: number) => `insert into public.themes (id, owner, name, file, bytes, published_at) values (gen_random_uuid(), '${A}', 'T${n}', '${A}/${T}.crackedui', 1, now() - interval '1 day')`;
    await db.exec(Array.from({ length: 19 }, (_, i) => one(i)).join(";"));
    await db.exec("alter table public.themes enable trigger publish_limit");
    await db.exec(one(20)); await expect(db.exec(one(21))).rejects.toThrow(/20 things/);
    await db.exec("delete from public.themes");
  });

  it("keeps waiting files in a closed bucket: your own folder, four files, read by nobody else", async () => {
    const up = (who: string | null, name: string) => as(who, "insert into storage.objects (bucket_id, name) values ('submissions', $1) returning name", [name]);
    expect((await db.query("select public from storage.buckets where id = 'submissions'")).rows).toEqual([{ public: false }]);
    expect(await up(B, `${B}/${S}.bin`)).toHaveLength(1);
    await fails(up(B, `${A}/${S}.bin`)); await fails(up(null, `${B}/${S}.bin`)); await fails(up(B, `${B}/in/${S}.bin`));
    await db.exec(Array.from({ length: 4 }, (_, i) => `insert into storage.objects (bucket_id, name) values ('submissions', '${B}/${i}.bin');`).join(""));
    await fails(up(B, `${B}/${S}.bin`));
    expect(await up(A, `${A}/${S}.bin`)).toHaveLength(1); // someone else's files don't count against you
    expect(await as(A, "select name from storage.objects")).toEqual([]);
    expect(await as(A, "delete from storage.objects returning name")).toEqual([]);
    expect(await as(B, "delete from storage.objects returning name")).toHaveLength(4);
    await db.exec("delete from storage.objects");
  });
});
