/*
 * Checking a submission to the Marketplace, and publishing it when it passes (supabase/README.md, Submissions). The app uploads the
 * file to the closed `submissions` bucket, then calls this. It runs on the server because nothing a person's own computer says about
 * a file can be trusted, and because only the secret key may add to the Marketplace. The request proves who it's from with their
 * sign-in token and can only name a file in that person's own folder. What's published is the file the check wrote again, never the
 * upload itself, but for a wallpaper: its picture is published as sent, once the check has found nothing in it but the picture, and its
 * two previews are drawn here from that picture (draw), never taken from the poster's browser, so the public one can't show something else. If it stops halfway the submission stays "checking", and the same request can be sent again: one request at a time
 * works on it and three at most do (claim_submission); any other hears "checking" and asks again later.
 */
import { CORS } from "./account.ts";

export type Verdict = { ok: true; name: string; file: Uint8Array; ext: string; sha256: string; facts: object } | { ok: false; problems: string[] };
/** A wallpaper's previews, drawn on the server from its checked original: marked for everyone, clean for accounts. Null or a throw: it can't be published. */
export type Draw = (original: Uint8Array) => Promise<{ preview: Uint8Array; look: Uint8Array; /** the original's size */ width: number; height: number } | null>;
/** The one account that may post a wallpaper as Premium, for now: QloudUI's own (desktop/src/by-us.tsx). */
export const PREMIUM_POSTER = "a93c3e37-bf06-412a-ba90-d86da94a398f";
/** A Premium wallpaper is real 4K: at least this wide on its long side. */
export const PREMIUM_SIDE = 3840;
export type Check = (s: { kind: string; about: string; note: string; maker: string; file: Uint8Array; picture: Uint8Array | null; look: Uint8Array | null; name: string }) => Promise<Verdict>;
/** Where a wallpaper's preview without the mark is kept, next to its original in the closed bucket. */
export const lookOf = (file: string) => file.replace(/\.[a-z]+$/, ".look.jpg");
type Err = { message?: string; code?: string } | null;
type Rows = { file: string | null; picture: string | null }[];
type One = { eq(c: string, v: string): { maybeSingle(): Promise<{ data: Record<string, unknown> | null; error: Err }>; not(c: string, is: "is", v: null): PromiseLike<{ data: Rows | null; error: Err }> } };
/** The parts of a supabase-js client made with the secret key that this uses. */
export type Admin = {
  auth: { getUser(jwt: string): Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  rpc(fn: "claim_submission", args: { one: string }): PromiseLike<{ data: unknown; error: Err }>;
  from(table: string): {
    select(cols: string): One; select(cols: string, o: { count: "exact"; head: true }): { eq(c: string, v: string): PromiseLike<{ count: number | null; error: Err }> };
    insert(row: object): PromiseLike<{ error: Err }>; update(row: object): { eq(c: string, v: string): PromiseLike<{ error: Err }> & { select(cols: string): PromiseLike<{ data: unknown[] | null; error: Err }> } };
  };
  storage: { from(bucket: string): {
    download(path: string): Promise<{ data: Blob | null; error: unknown }>; remove(paths: string[]): Promise<{ error: unknown }>;
    list(folder: string, o: { limit: number }): Promise<{ data: { name: string; updated_at?: string | null }[] | null; error: unknown }>;
    upload(path: string, body: Uint8Array, o: { contentType: string; upsert: boolean }): Promise<{ error: unknown }>;
  } };
};
export const MAX_PUBLISHED = 20; // each is up to four files: a file and a picture, of this version and the one before. Delete my account lists 100
/** The kinds of theme people look for, as the app names them (market-facts.ts, CATEGORIES) and the table allows. */
export const CATEGORIES = ["minimal", "colourful", "calm", "work", "gaming", "nature", "retro", "other"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });

export async function submission(req: Request, admin: Admin, check: Check, draw: Draw, poster = PREMIUM_POSTER): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply({ error: "Sign in first." }, 401);
  const { data: who, error: out } = await admin.auth.getUser(jwt);
  if (out || !who?.user) return reply({ error: "Sign in again." }, 401);
  const me = who.user.id, body = await req.json().catch(() => null) as { id?: unknown; kind?: unknown; about?: unknown; name?: unknown; over?: unknown; note?: unknown; category?: unknown; premium?: unknown } | null;
  const id = body?.id, kind = body?.kind, about = body?.about ?? "", over = body?.over ?? null, note = body?.note ?? "", category = body?.category || null, called = typeof body?.name === "string" ? body.name.slice(0, 60) : ""; // called: only its maker sees this one, in their list; what's published is named by the file
  if (typeof id !== "string" || !UUID.test(id) || typeof kind !== "string" || !/^[a-z]{1,20}$/.test(kind) || typeof about !== "string" || about.length > 300
    || typeof note !== "string" || note.length > 300 || (over !== null && (typeof over !== "string" || !UUID.test(over) || over === id)) || (category !== null && !CATEGORIES.includes(category as string))) return reply({ error: "That submission can't be read." }, 400);

  const had = await admin.from("submissions").select("owner, kind, about, note, category, over, state, problems, name, premium").eq("id", id).maybeSingle();
  if (had.error) return reply({ error: "The check couldn't start." }, 500);
  if (had.data && had.data.owner !== me) return reply({ error: "That submission can't be read." }, 400);
  const taken = await admin.from("themes").select("owner, name, file").eq("id", id).maybeSingle();
  if (taken.error) return reply({ error: "The check couldn't start." }, 500);
  if (taken.data && (taken.data.owner !== me || !had.data)) return reply({ error: "That submission can't be read." }, 400); // a theme already has this id, and not from an earlier try of this
  if (had.data && had.data.state !== "checking") return reply({ state: had.data.state, problems: had.data.problems, name: had.data.name });
  const profile = await admin.from("profiles").select("name").eq("id", me).maybeSingle();
  if (profile.error) return reply({ error: "The check couldn't start." }, 500);
  const maker = profile.data?.name;
  if (typeof maker !== "string") return reply({ error: "Pick a name on your Profile first." }, 403);
  // a second try checks what was handed in the first time
  const what = had.data ? { kind: String(had.data.kind), about: String(had.data.about), note: String(had.data.note ?? "") } : { kind, about, note }, sort = had.data ? had.data.category : category, to = (had.data ? had.data.over ?? null : over) as string | null;
  const was = to ? await admin.from("themes").select("owner, kind, name, file").eq("id", to).maybeSingle() : null; // the one this update replaces
  if (was?.error) return reply({ error: "The check couldn't start." }, 500);
  if (was && was.data?.owner !== me) return reply({ error: "The one you're updating isn't on the Marketplace any more. Submit this as a new one." }, 409);
  if (was && was.data!.kind !== what.kind) return reply({ error: "An update has to be the same kind of thing as what it replaces." }, 409);
  const earlier = was ? await admin.from("theme_versions").select("file, picture").eq("theme", to!).not("file", "is", null) : null;
  if (earlier?.error) return reply({ error: "The check couldn't start." }, 500);
  const shown = was ? null : await admin.from("themes").select("id", { count: "exact", head: true }).eq("owner", me);
  if (shown?.error) return reply({ error: "The check couldn't start." }, 500);
  if (!taken.data && (shown?.count ?? 0) >= MAX_PUBLISHED) return reply({ error: `You have ${MAX_PUBLISHED} things on the Marketplace, the most one account can have. Take one down first.` }, 409);
  if (!had.data) {
    const made = await admin.from("submissions").insert({ id, owner: me, kind, about, note, category, over, name: called, ...(body?.premium === true && { premium: true }) });
    if (made.error) return /submission limit/.test(made.error.message ?? "") ? reply({ error: "You've submitted 10 times in the last hour. Try again later." }, 429) : reply({ error: "The check couldn't start." }, 500);
  }
  const claim = await admin.rpc("claim_submission", { one: id });
  if (claim.error) return reply({ error: "The check couldn't start." }, 500);
  if (claim.data === "wait") return reply({ state: "checking", problems: [], name: called }); // it's being checked right now, or just was

  const waiting = admin.storage.from("submissions"), files = [`${me}/${id}.bin`, `${me}/${id}.jpg`, `${me}/${id}.look.jpg`]; // the last, a wallpaper's preview without the mark
  const bytes = async (path: string) => { const r = await waiting.download(path); return r.error || !r.data ? null : new Uint8Array(await r.data.arrayBuffer()); };
  const refuse = async (problems: string[]) => {
    const { error } = await admin.from("submissions").update({ state: "refused", problems, checked_at: new Date().toISOString() }).eq("id", id);
    if (error) return reply({ error: "The check didn't finish. Try again." }, 500);
    await waiting.remove(files); // a refused file isn't kept
    return reply({ state: "refused", problems });
  };
  // files of theirs in the closed bucket that nothing points at, left when a check or a take down stopped halfway: their maker can't list them, so
  // the app can't clear them as it does pictures. Only ones over an hour old, as another check may be publishing right now. Unsure: nothing goes
  const sweep = async () => {
    const shut = admin.storage.from("published"), old = Date.now() - 3600_000;
    const there = ((await shut.list(me, { limit: 100 })).data ?? []).filter((f) => Date.parse(f.updated_at ?? "") < old).map((f) => `${me}/${f.name}`);
    if (!there.length) return;
    const used = await Promise.all([admin.from("themes").select("file, picture").eq("owner", me).not("file", "is", null), admin.from("theme_versions").select("file, picture, themes!inner(owner)").eq("themes.owner", me).not("file", "is", null)]);
    if (used.some((x) => x.error || !x.data)) return;
    const lost = there.filter((f) => !used.some((x) => x.data!.some((r) => r.file === f || lookOf(String(r.file)) === f)));
    if (lost.length) await shut.remove(lost);
  };
  let said: { premium?: boolean; tell?: string } = {}; // what a Premium ask came to, once this request decided it
  const published = async (name: string) => {
    if ((had.data ? had.data.premium : body?.premium) === true && !("premium" in said)) { // it went up on an earlier try: say what it is
      const t = await admin.from("themes").select("paid").eq("id", to ?? id).maybeSingle();
      said = { premium: (t.data as { paid?: unknown } | null)?.paid === true };
    }
    await admin.from("submissions").update({ state: "published", name, checked_at: new Date().toISOString() }).eq("id", id);
    await waiting.remove(files);
    await sweep().catch((e) => console.error("sweep failed", e)); // it's published all the same
    return reply({ state: "published", problems: [], name, theme: to ?? id, ...said });
  };
  // an earlier try got as far as the Marketplace, even if a newer update has replaced it since: nothing is written again
  const live = [taken.data, was?.data, ...(earlier?.data ?? [])].find((x) => String(x?.file).startsWith(`${me}/${id}.`)) as { name?: unknown } | undefined;
  if (live) return published(String(live.name ?? was?.data?.name));
  if (claim.data !== "go") return refuse(["It couldn't be checked in three tries, so it wasn't published. Smaller pictures may help."]);
  const file = await bytes(files[0]);
  let side = 0, tell = ""; // the original's long side, and what to say about Premium
  let picture: Uint8Array | null = await bytes(files[1]), look: Uint8Array | null = what.kind === "wallpaper" ? await bytes(files[2]) : null;
  if (!file) return refuse(["The file didn't arrive. Submit it again."]);
  const v = await check({ ...what, maker, file, picture, look, name: had.data ? String(had.data.name ?? "") : called }).catch((e) => { console.error("check failed", e); return null; });
  if (!v) return refuse(["The file couldn't be checked, so it wasn't published."]); // a file that breaks the check is never let through
  if (!v.ok) return refuse(v.problems);
  if (what.kind === "wallpaper") { // the poster's previews were only checked for shape; what goes out is drawn from the original itself
    const made = await draw(v.file).catch((e) => { console.error("drawing the previews failed", e); return null; });
    if (!made) return refuse(["QloudUI's server couldn't make its preview, so it wasn't published. A smaller picture may help."]);
    picture = made.preview; look = made.look; side = Math.max(made.width, made.height);
  }
  // Premium: only QloudUI's account, only a wallpaper, only real 4K. Asked for and not given, it goes up free and says why
  const asked = (had.data ? had.data.premium : body?.premium) === true, paid = asked && me === poster && what.kind === "wallpaper" && side >= PREMIUM_SIDE;
  if (asked) tell = paid ? "" : me !== poster ? "Only QloudUI can post Premium wallpapers for now, so this one is free." : what.kind !== "wallpaper" ? "Only a wallpaper can be Premium, so this is free." : `Premium needs real 4K, at least ${PREMIUM_SIDE} pixels on its long side, and this picture's is ${side}. It's posted free.`;

  // the file goes to the closed bucket, which takes an account to download from; its picture to the public one
  const at = `${me}/${id}.${v.ext}`, cover = picture ? `${me}/${id}.cover.jpg` : null, pics = new Set<string | null>([cover, ...(earlier?.data ?? []).map((x) => x.picture)]), shelf = (path: string) => admin.storage.from(pics.has(path) ? "themes" : "published"), clean = look ? lookOf(at) : null, mine = [at, cover, clean].filter((x): x is string => !!x);
  const put = async (path: string, b: Uint8Array, contentType: string) => !(await shelf(path).upload(path, b, { contentType, upsert: true })).error;
  const off = async (paths: string[]) => { for (const p of paths) await shelf(p).remove([p]); }; // four at most
  const name = v.name.slice(0, 60);
  const failed = async () => { // nothing half published, and the next try needn't wait
    const now = await admin.from("themes").select("owner, name, file").eq("id", to ?? id).maybeSingle();
    if (now.data?.file === at) return published(name); // it did go in, only the answer got lost
    if (!now.error) await off(mine);
    await admin.from("submissions").update({ claimed_at: null }).eq("id", id);
    return reply({ error: "It passed the check, but couldn't be published. Try again." }, 500);
  };
  if (!(await put(at, v.file, "application/octet-stream") && (!cover || await put(cover, picture!, "image/jpeg")) && (!clean || await put(clean, look!, "application/octet-stream")))) return failed();
  const row = { name, about: what.about.trim(), file: at, picture: cover, bytes: v.file.length, sha256: v.sha256, category: sort, ...v.facts };
  if (!was) {
    const { error } = await admin.from("themes").insert({ id, owner: me, kind: what.kind, ...row, ...(asked && { paid }) }); // only a Premium ask writes the column
    if (error) return failed();
  } else {
    const { data, error } = await admin.from("themes").update({ ...row, note: what.note.trim(), ...(paid && { paid: true }) }).eq("id", to!).select("id"); // an update never makes a Premium post free: its earlier 4K file would open
    if (error || !data?.length) {
      if (error && !/(?:update|version) limit/.test(error.message ?? "")) return failed();
      await off(mine);
      if (/update limit/.test(error?.message ?? "")) return refuse(["You've updated things 10 times in the last hour. Submit it again later."]);
      if (/version limit/.test(error?.message ?? "")) return refuse(["It has had 200 updates, the most one thing can have. Submit this as a new one."]);
      return reply({ error: "The one you're updating isn't on the Marketplace any more. Submit this as a new one." }, 409);
    }
    const gone = (earlier?.data ?? []).flatMap((x) => [x.file, x.picture, what.kind === "wallpaper" && x.file ? lookOf(x.file) : null]).filter((x): x is string => !!x);
    await off(gone); // the version just replaced stays up, the one before it goes
  }
  if (asked) said = { premium: paid, ...(tell && { tell }) };
  return published(name);
}
