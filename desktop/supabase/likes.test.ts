// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import sql from "./migrations/20261222000000_likes.sql?raw";

// the parts of Supabase these rules read, as in library.test.ts
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage; create table storage.objects (bucket_id text, name text);
  grant usage on schema public, auth, storage to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
  insert into storage.objects values ('walls', 'mid/fox.webp'), ('walls', 'mid/cat.webp'), ('walls', 'mid/sea.webp'), ('themes', 'mid/fake.webp');
`;
const ADA = "11111111-1111-4111-8111-111111111111", BO = "22222222-2222-4222-8222-222222222222", CY = "33333333-3333-4333-8333-333333333333";
type Step = [who: string | null, sql: string]; // null: signed out, "db": the SQL editor
let db: PGlite;
async function run(...steps: Step[]) {
  await db.exec("begin");
  try {
    let rows: Record<string, unknown>[] = [];
    for (const [who, q] of steps) {
      await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${who && who !== "db" ? who : ""}', true); ${who === "db" ? "" : `set local role ${who ? "authenticated" : "anon"};`}`);
      rows = (await db.exec(q)).at(-1)!.rows as Record<string, unknown>[];
    }
    return rows;
  } finally { await db.exec("rollback"); }
}
const like = (who: string | null, item = "fox", on = true): Step => [who, `select public.like_item('wall:${item}', ${on}) as n`];
const top = (span: string): Step => [null, `select * from public.top_items('${span}')`];
const at = (who: string, item: string, when: string): Step => ["db", `insert into public.likes values ('${who}', 'wall:${item}', ${when})`];
const WEEK = "(date_trunc('week', now() at time zone 'utc') at time zone 'utc')";

beforeAll(async () => {
  db = new PGlite(); await db.exec(SUPABASE); await db.exec(sql);
  await db.exec(`insert into auth.users values ('${ADA}'), ('${BO}'), ('${CY}')`);
}, 60000);

describe("likes", () => {
  it("one per account, and it can be taken back", async () => {
    expect(await run(like(ADA), like(ADA), like(BO))).toEqual([{ n: 2 }]);
    expect(await run(like(ADA), like(BO), like(ADA, "fox", false))).toEqual([{ n: 1 }]);
  });
  it("a visitor sees the number, and can't like", async () => {
    expect(await run(like(ADA), [null, "select public.item_likes('wall:fox') as n"])).toEqual([{ n: 1 }]);
    await expect(run(like(null))).rejects.toThrow(/permission denied/);
  });
  it("only pictures that exist", async () => {
    for (const x of ["nothing", "fake", "../fox", ""]) await expect(run(like(ADA, x))).rejects.toThrow(/no such picture/);
  });
  it("who liked what stays private, and the table itself takes nothing", async () => {
    expect(await run(like(ADA), like(BO, "cat"), [BO, "select item from public.likes"])).toEqual([{ item: "wall:cat" }]);
    await expect(run([null, "select * from public.likes"])).rejects.toThrow(/permission denied/);
    await expect(run([ADA, `insert into public.likes values ('${BO}', 'wall:fox')`])).rejects.toThrow(/permission denied/);
    await expect(run([ADA, "delete from public.likes"])).rejects.toThrow(/permission denied/);
  });
  it("a deleted account takes its likes along", async () => {
    expect(await run(like(ADA), ["db", `delete from auth.users where id = '${ADA}'`], [null, "select public.item_likes('wall:fox') as n"])).toEqual([{ n: 0 }]);
  });
});
describe("the ranking", () => {
  it("counts the likes given in that time", async () => {
    const all: Step[] = [at(ADA, "sea", `${WEEK} - interval '1 hour'`), at(BO, "sea", `${WEEK} - interval '2 days'`), at(CY, "sea", `${WEEK} - interval '9 weeks'`), at(ADA, "fox", WEEK), at(BO, "cat", "now()"), at(CY, "cat", "now()")];
    expect(await run(...all, top("week"))).toEqual([{ item: "wall:cat", likes: 2 }, { item: "wall:fox", likes: 1 }]);
    expect(await run(...all, top("last week"))).toEqual([{ item: "wall:sea", likes: 2 }]);
    expect(await run(...all, top("all"))).toEqual([{ item: "wall:sea", likes: 3 }, { item: "wall:cat", likes: 2 }, { item: "wall:fox", likes: 1 }]);
    expect(await run(...all, top("anything"))).toEqual([]);
  });
  it("with the same number, the one that got there first is higher", async () => {
    expect(await run(at(ADA, "sea", "now() - interval '2 minutes'"), at(BO, "cat", "now() - interval '1 minute'"), top("all"))).toEqual([{ item: "wall:sea", likes: 1 }, { item: "wall:cat", likes: 1 }]);
  });
});
