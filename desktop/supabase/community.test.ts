// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import migration from "./migrations/20261210000000_community.sql?raw";
import discord from "./migrations/20261213000000_discord.sql?raw";
import details from "./migrations/20261213120000_profile_details.sql?raw";

// The parts of Supabase the migration leans on, cut down to what its rules read: who is signed in, and the storage tables.
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth; create table auth.users (id uuid primary key);
  create table auth.identities (user_id uuid references auth.users, provider text, provider_id text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema public, auth, storage to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  grant select, insert, delete on storage.objects to authenticated; alter table storage.objects enable row level security;
`;
const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222";
const T = "33333333-3333-4333-8333-333333333333";
let db: PGlite;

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
    insert into auth.identities values ('${A}', 'discord', '80351110224678912');
    insert into public.rewards (account, title) values ('${A}', 'Early tester'), ('${B}', 'Helper');`);
}, 60000);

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

  it("publishes only as yourself and into your own folder", async () => {
    const mine = `${B}/${T}.crackedui`;
    expect(await as(B, "insert into public.themes (owner, name, file, bytes) values ($1, 'Dawn', $2, 10) returning name", [B, mine])).toEqual([{ name: "Dawn" }]);
    await fails(as(B, "insert into public.themes (owner, name, file, bytes) values ($1, 'Fake', $2, 10)", [A, `${A}/${T}.crackedui`]));
    await fails(as(B, "insert into public.themes (owner, name, file, bytes) values ($1, 'Sneaky', $2, 10)", [B, `${A}/${T}.crackedui`]));
    await fails(as(null, "insert into public.themes (owner, name, file, bytes) values ($1, 'Anon', $2, 10)", [B, mine]));
    await fails(as(B, "insert into public.themes (owner, name, file, bytes) values ($1, 'Path', $2, 10)", [B, `${B}/../x.crackedui`]));
  });

  it("takes down only your own themes", async () => {
    expect(await as(B, "delete from public.themes returning name")).toEqual([]);
    expect(await as(A, "delete from public.themes returning name")).toEqual([{ name: "Night" }]);
  });

  it("stops the 11th theme in an hour", async () => {
    const insert = (i: number) => `insert into public.themes (owner, name, file, bytes) values ('${B}', 'T${i}', '${B}/${T.slice(0, -2)}${String(i).padStart(2, "0")}.crackedui', 10);`;
    await expect(as(B, Array.from({ length: 10 }, (_, i) => insert(i)).join("") + "select 1 as ok")).resolves.toEqual([{ ok: 1 }]);
    await expect(as(B, Array.from({ length: 11 }, (_, i) => insert(i)).join("") + "select 1 as ok")).rejects.toThrow(/publish limit/);
  });

  it("lets an account upload files only into its own folder", async () => {
    expect(await as(B, "insert into storage.objects (bucket_id, name) values ('themes', $1) returning name", [`${B}/${T}.crackedui`])).toHaveLength(1);
    await fails(as(B, "insert into storage.objects (bucket_id, name) values ('themes', $1)", [`${A}/${T}.crackedui`]));
    await fails(as(null, "insert into storage.objects (bucket_id, name) values ('themes', $1)", [`${B}/${T}.crackedui`]));
    await fails(as(B, "insert into storage.objects (bucket_id, name) values ('themes', $1)", [`${B}/hidden/${T}.jpg`])); // a folder inside would hide from deletion
  });

  it("removes only your own files, and really removes them (taking a theme down mustn't leave it online)", async () => {
    await db.exec(`insert into storage.objects (bucket_id, name) values ('themes', '${A}/${T}.crackedui'), ('themes', '${B}/${T}.crackedui')`);
    // storage's remove() deletes with returning, which reads the row first
    expect(await as(B, "delete from storage.objects where name = $1 returning name", [`${B}/${T}.crackedui`])).toHaveLength(1);
    expect(await as(B, "delete from storage.objects where name = $1 returning name", [`${A}/${T}.crackedui`])).toEqual([]);
    expect(await as(B, "select name from storage.objects")).toEqual([{ name: `${B}/${T}.crackedui` }]); // B sees only B's
    await db.exec("delete from storage.objects");
  });

  it("stops the 41st file in an account's folder", async () => {
    const up = (n: number) => Array.from({ length: n }, (_, i) => `insert into storage.objects (bucket_id, name) values ('themes', '${B}/f${i}.jpg');`).join("") + "select 1 as ok";
    await expect(as(B, up(40))).resolves.toEqual([{ ok: 1 }]);
    await expect(as(B, up(41))).rejects.toThrow(/row-level security/);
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
    const good = { instagram: "sam.desk", youtube: "sam_desk", website: "https://sam.dev/desks?x=1" };
    expect(await set(B, "links", JSON.stringify(good))).toEqual([{ links: good }]);
    for (const bad of [{ instagram: "evil.com/login" }, { instagram: "" }, { instagram: 7 }, { bank: "sam" }, { website: "http://sam.dev" }, { website: "javascript:alert(1)" }, { website: "https://sam.dev@evil.com" }, { website: "https://127.0.0.1/" }, { website: 'https://sam.dev/"><b>' }, ["sam"], "sam"])
      await fails(set(B, "links", JSON.stringify(bad)));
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
