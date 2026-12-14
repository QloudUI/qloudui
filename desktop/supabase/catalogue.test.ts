// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import migration from "./migrations/20261214000000_catalogue.sql?raw";
import index from "../resources/catalogue/index.json";

// The parts of Supabase the migration leans on, cut down to what its rules read. Supabase gives new tables to everyone by default,
// so the stub does too: the migration has to take that back.
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  grant usage on schema public, storage to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  grant all on storage.objects to anon, authenticated, service_role; alter table storage.objects enable row level security;
`;
let db: PGlite;
/** Run as signed out (anon), signed in (authenticated) or the server's secret key (service_role). Rolled back after. */
async function as(who: "anon" | "authenticated" | "service_role", sql: string, params: unknown[] = []) {
  await db.exec("begin");
  try { await db.exec(`set local role ${who}`); return params.length ? (await db.query(sql, params)).rows : (await db.exec(sql)).at(-1)!.rows; } finally { await db.exec("rollback"); }
}
const fails = (p: Promise<unknown>) => expect(p).rejects.toThrow();
const SHA = "a".repeat(64);
/** One row as SQL; `over` replaces a column's value with raw SQL. */
const row = (id: string, over: Record<string, string> = {}) => {
  const v: Record<string, string> = { id: `'${id}'`, kind: "'dock'", name: "'Harbor'", file: `'dock/${id}/1.0.0/item.json'`, bytes: "349", sha256: `'${SHA}'`, version: "'1.0.0'", ...over };
  return `insert into public.catalogue (${Object.keys(v).join(", ")}) values (${Object.values(v).join(", ")})`;
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  await db.exec(migration);
  await db.exec(`${row("dock-on")}; ${row("dock-off", { disabled: "true" })}; insert into storage.objects (bucket_id, name) values ('catalogue', 'dock/dock-on/1.0.0/item.json'), ('themes', 'x/y.crackedui');`);
}, 60000);
afterAll(() => db.close());

describe("the catalogue table, with Supabase's rules", () => {
  it("lets anyone, signed in or not, read the items that are on, and no others", async () => {
    for (const who of ["anon", "authenticated"] as const) expect(await as(who, "select id from public.catalogue order by id")).toEqual([{ id: "dock-on" }]);
    expect((await as("service_role", "select id from public.catalogue order by id")).map((r) => r.id)).toEqual(["dock-off", "dock-on"]);
  });

  it("lets nobody write but the server's secret key", async () => {
    for (const who of ["anon", "authenticated"] as const) {
      await fails(as(who, row("dock-new")));
      await fails(as(who, "update public.catalogue set name = 'Hacked'"));
      await fails(as(who, "delete from public.catalogue"));
      await fails(as(who, "update public.catalogue set disabled = false where id = 'dock-off'"));
    }
    expect(await as("service_role", `${row("dock-new")}; select id from public.catalogue where id = 'dock-new'`)).toEqual([{ id: "dock-new" }]);
    expect(await as("service_role", "update public.catalogue set disabled = true where id = 'dock-on' returning id")).toEqual([{ id: "dock-on" }]);
    expect(await as("service_role", "delete from public.catalogue where id = 'dock-on' returning id")).toEqual([{ id: "dock-on" }]);
  });

  it("takes back the default grants: signed-out and signed-in accounts can only select", async () => {
    for (const who of ["anon", "authenticated"]) {
      const r = (await db.query(`select ${["select", "insert", "update", "delete", "truncate", "references", "trigger"].map((p) => `has_table_privilege('${who}', 'public.catalogue', '${p}') as ${p}`).join(", ")}`)).rows[0];
      expect(r).toEqual({ select: true, insert: false, update: false, delete: false, truncate: false, references: false, trigger: false });
    }
    expect((await db.query("select relrowsecurity from pg_class where oid = 'public.catalogue'::regclass")).rows).toEqual([{ relrowsecurity: true }]);
    expect((await db.query("select cmd from pg_policies where tablename = 'catalogue'")).rows).toEqual([{ cmd: "SELECT" }]); // no policy to write for anyone
  });

  it("refuses rows the app would refuse, even from the server's key: a bad fingerprint, size, kind, name or file path", async () => {
    const bad = [row("dock-x", { sha256: "'nothex'" }), row("dock-x", { bytes: "0" }), row("dock-x", { bytes: "5242881" }), row("dock-x", { kind: "'toaster'" }), row("dock-x", { name: "'   '" }),
      row("dock-x", { file: "'dock/elsewhere/1.0.0/item.json'" }), row("dock-x", { file: "'../dock-x/item.json'" }), row("Dock_X"), row("dock-x", { preview: "'dock/dock-x/9.9.9/preview.webp'" })];
    for (const sql of bad) await expect(as("service_role", sql)).rejects.toThrow(/violates check constraint/); // the table's own rule said no, not a typo in the test
  });

  it("holds exactly the fixture rows the app reads: they fit the table's own rules", async () => {
    await db.exec("begin");
    try {
      for (const r of index) await db.query("insert into public.catalogue (id, kind, name, line, tags, preview, file, bytes, sha256, version, min_app, systems, popular, added, disabled) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)",
        [r.id, r.kind, r.name, r.line, r.tags, r.preview, r.file, r.bytes, r.sha256, r.version, r.min_app, r.systems, r.popular, r.added, r.disabled]);
      expect((await db.query("select count(*)::int as n from public.catalogue where id = any($1)", [index.map((r) => r.id)])).rows[0]).toEqual({ n: index.length });
    } finally { await db.exec("rollback"); }
  });
});

describe("the catalogue bucket", () => {
  it("is public, 5 MB a file, and takes only the kinds of file an item is made of", async () => {
    const b = (await db.query("select public, file_size_limit::int as limit, allowed_mime_types as types from storage.buckets where id = 'catalogue'")).rows[0] as { public: boolean; limit: number; types: string[] };
    expect([b.public, b.limit]).toEqual([true, 5242880]);
    expect(b.types).toEqual(expect.arrayContaining(["application/json", "image/webp"]));
    expect(b.types).not.toContain("text/html");
  });

  it("lets anyone read its files, and nobody but the server's key put one in, change one or take one out", async () => {
    for (const who of ["anon", "authenticated"] as const) {
      expect(await as(who, "select name from storage.objects")).toEqual([{ name: "dock/dock-on/1.0.0/item.json" }]); // only this bucket's files
      await fails(as(who, "insert into storage.objects (bucket_id, name) values ('catalogue', 'dock/evil/1.0.0/item.json')"));
      expect(await as(who, "update storage.objects set name = 'x' where bucket_id = 'catalogue' returning name")).toEqual([]);
      expect(await as(who, "delete from storage.objects where bucket_id = 'catalogue' returning name")).toEqual([]);
    }
    expect(await as("service_role", "insert into storage.objects (bucket_id, name) values ('catalogue', 'dock/new/1.0.0/item.json') returning name")).toEqual([{ name: "dock/new/1.0.0/item.json" }]);
  });
});
