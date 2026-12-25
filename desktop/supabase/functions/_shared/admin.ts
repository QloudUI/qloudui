import { CORS } from "./account.ts";
import { GUILD } from "./discord.ts";
import { limitsOf } from "./price.ts";

/*
 * The admin page's numbers. The page is in the app's code, which anyone can read, so nothing depends on it staying unknown: this
 * checks the role with the sign-in server on every request. Everyone else gets what Supabase says for a function that isn't there.
 */
export const SOCIALS = ["instagram", "facebook", "x", "reddit", "tiktok", "youtube", "threads", "linkedin", "pinterest", "bluesky", "discord"] as const;
export type Social = (typeof SOCIALS)[number];
export type Count = { people: number | null; posts: number | null };
/** day: 2026-12-16. name: "active", "premium" or a Social. typed: entered by hand. */
export type Reading = Count & { day: string; name: string; typed: boolean };
/** joined: new accounts by day. live: the accounts read from their own site. silent: the ones among them that didn't answer just now. */
export type Numbers = { today: string; accounts: number; joined: Record<string, number>; themes: number; premium: { name: string | null; until: string }[]; readings: Reading[]; live: Social[]; silent: Social[];
  /** The website's visitors by day: all of them, who made an account, who signed in to one they had, who opened the app (null before that was counted). Missing until migrations/20261216180000_visits.sql has run. */
  site?: Record<string, [number, number, number, (number | null)?]>;
  /** The same visitors by month: the month, what it's about, its name, visitors, and for a source the accounts made. A row can come twice, to be added up. Missing until migrations/20261216210000_visit_details.sql has run. */
  split?: [string, "source" | "device" | "country" | "hour", string, number, number][];
  /** What Qloudy Premium cost (an estimate from token counts) today and in 31 days, who cost most, and the caps. Missing until migrations/20261227000000_qloudy_ledger.sql has run. */
  ai?: { today: number; messages_today: number; month: number; top: { name: string; usd: number; messages: number }[]; cap: { day: number; memberDay: number; memberMonth: number } };
  /** Themes that were reported and are still on the Marketplace, most reports first. Missing until the same migration has run. */
  reports?: { theme: string; name: string; reports: number; reasons: string[]; last: string; note: string | null }[];
  /** Reported people, reviews and answers of Qloudy's, newest first. at: the profile or theme it can be seen on. Missing until migrations/20261230000000_flags.sql has run. */
  flags?: { kind: "person" | "answer" | "review"; id: string; at: string | null; title: string | null; text: string | null; reports: number; reasons: string[]; last: string; note: string | null }[] };

type Res<T> = Promise<{ data: T; error: unknown }>;
export type Keeper = {
  auth: { getUser(jwt: string): Res<{ user: { app_metadata?: { role?: unknown } } | null }> };
  rpc(name: "admin_numbers", args: { fresh: (Count & { name: Social; typed: boolean })[] }): PromiseLike<{ data: unknown; error: unknown }>;
  rpc(name: "admin_ai" | "admin_reports" | "admin_flags"): PromiseLike<{ data: unknown; error: unknown }>;
  rpc(name: "take_down", args: { what: string; why: string }): PromiseLike<{ data: unknown; error: unknown }>;
  rpc(name: "clear_picture", args: { who: string; part: "avatar" | "cover" }): PromiseLike<{ data: unknown; error: unknown }>;
  storage: { from(bucket: string): { remove(paths: string[]): PromiseLike<{ error: unknown }> } };
};
/** Take something off the Marketplace with a reason its maker reads, or take off someone's photo or cover (audit B-01). */
export type Takedown = { takeDown: { theme: string; why: string } } | { clearPicture: { who: string; part: "avatar" | "cover" } };
type Env = (k: string) => string | undefined;

const whole = (v: unknown): number => {
  const n = typeof v === "string" && v ? Number(v) : v;
  if (!Number.isSafeInteger(n) || (n as number) < 0 || (n as number) > 2_147_483_647) throw new Error("no count in the answer");
  return n as number;
};
/**
 * The sites that give their counts to a program, each with the key it needs. Reddit, TikTok, Threads, LinkedIn and Pinterest ask for an app
 * of our own first (seen 16 Dec 2026), so those are typed on the page. A key goes in a header, never in the address, which gets logged.
 */
function readers(env: Env, ask: typeof fetch): { of: Social[]; read: () => Promise<Partial<Record<Social, Count>>> }[] {
  // deno-lint-ignore no-explicit-any -- each answer is checked by whole()
  const get = async (url: string, headers: Record<string, string> = {}): Promise<any> => {
    // fetch's own error can quote the header, and the key in it, so it never gets to the log
    const r = await ask(url, { headers, signal: AbortSignal.timeout(6000) }).catch(() => { throw new Error("no connection, or a key with a line break in it"); });
    if (!r.ok) throw new Error(`answered ${r.status}`);
    return r.json();
  };
  const bot = env("DISCORD_BOT_TOKEN"), youtube = env("YOUTUBE_API_KEY"), x = env("X_BEARER_TOKEN"), meta = env("META_PAGE_TOKEN");
  return [
    { of: ["bluesky"], read: async () => { const d = await get("https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=qloudui.bsky.social"); return { bluesky: { people: whole(d.followersCount), posts: whole(d.postsCount) } }; } },
    ...(bot ? [{ of: ["discord" as const], read: async () => { const d = await get(`https://discord.com/api/v10/guilds/${GUILD}?with_counts=true`, { authorization: `Bot ${bot}` }); return { discord: { people: whole(d.approximate_member_count), posts: null } }; } }] : []),
    ...(youtube ? [{ of: ["youtube" as const], read: async () => { const s = (await get("https://www.googleapis.com/youtube/v3/channels?part=statistics&forHandle=QloudUi", { "x-goog-api-key": youtube })).items?.[0]?.statistics; return { youtube: { people: whole(s?.subscriberCount), posts: whole(s?.videoCount) } }; } }] : []),
    ...(x ? [{ of: ["x" as const], read: async () => { const m = (await get("https://api.x.com/2/users/by/username/QloudUi?user.fields=public_metrics", { authorization: `Bearer ${x}` })).data?.public_metrics; return { x: { people: whole(m?.followers_count), posts: whole(m?.tweet_count) } }; } }] : []),
    // one token of the Facebook page covers the Instagram account linked to it
    ...(meta ? [{ of: ["facebook" as const, "instagram" as const], read: async () => {
      const d = await get("https://graph.facebook.com/v27.0/me?fields=followers_count,published_posts.limit(1).summary(total_count),instagram_business_account{followers_count,media_count}", { authorization: `Bearer ${meta}` }), i = d.instagram_business_account;
      return { facebook: { people: whole(d.followers_count), posts: whole(d.published_posts?.summary?.total_count) }, ...(i && { instagram: { people: whole(i.followers_count), posts: whole(i.media_count) } }) };
    } }] : []),
  ];
}

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/**
 * A take down: the database hides the theme or forgets the picture (migrations/20261226000000_security_fixes.sql), then the pictures
 * anyone could open go from the public bucket. Whatever stays in the closed bucket opens for no one but the maker once it's hidden.
 */
async function takeDown(asked: { takeDown?: unknown; clearPicture?: unknown }, db: Keeper): Promise<Response> {
  const t = asked.takeDown as { theme?: unknown; why?: unknown } | undefined, c = asked.clearPicture as { who?: unknown; part?: unknown } | undefined;
  const why = typeof t?.why === "string" ? t.why.trim() : "", id = t ? t.theme : c?.who;
  if (typeof id !== "string" || !UUID.test(id) || (t ? !why || why.length > 300 : c?.part !== "avatar" && c?.part !== "cover")) return reply({ error: t ? "Name the theme, and say why in 300 characters at most." : "Name the account, and avatar or cover." }, 400);
  const { data, error } = await (t ? db.rpc("take_down", { what: id, why }) : db.rpc("clear_picture", { who: id, part: c!.part as "avatar" | "cover" }));
  if (error) { console.error("admin: take down failed:", (error as { message?: string }).message); return reply({ error: "It couldn't be taken down." }, 500); }
  if (data === null) return reply({ error: t ? "That theme isn't there." : "That account has no such picture." }, 404);
  const files = (Array.isArray(data) ? data : [data]).filter((x): x is string => typeof x === "string" && /^[0-9a-f-]{36}\/[^/]+$/.test(x)); // only files in someone's own folder
  const gone = !files.length || !(await db.storage.from("themes").remove(files)).error;
  return reply({ done: true, files: files.length, ...(gone ? {} : { error: t ? "It's hidden, but its public pictures couldn't be deleted. Ask again to retry." : `It's off the profile, but the file couldn't be deleted. Delete ${files[0]} in Supabase, Storage, themes.` }) }, gone ? 200 : 500);
}

/** The body is empty to read everything, { typed: { name, people, posts } } to keep one account's numbers first, or a Takedown. */
export async function admin(req: Request, db: Keeper, env: Env, ask: typeof fetch = fetch): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const who = jwt ? await db.auth.getUser(jwt) : null;
  if (req.method !== "POST" || who?.error || who?.data?.user?.app_metadata?.role !== "admin") return reply({ code: "NOT_FOUND", message: "Requested function was not found" }, 404);

  const asked = ((await req.json().catch(() => null)) ?? {}) as { typed?: { name?: unknown; people?: unknown; posts?: unknown }; takeDown?: unknown; clearPicture?: unknown };
  if (asked.takeDown || asked.clearPicture) return takeDown(asked, db);
  const sites = readers(env, ask), live = sites.flatMap((s) => s.of), found: Partial<Record<Social, Count>> = {};
  const typed = asked.typed;
  if (typed) {
    const name = SOCIALS.find((s) => s === typed.name), or = (v: unknown) => (v === null ? null : whole(typeof v === "number" ? v : NaN));
    try {
      if (!name || live.includes(name) || (typed.people === null && typed.posts === null)) throw new Error("not one to type");
      found[name] = { people: or(typed.people), posts: or(typed.posts) };
    } catch { return reply({ error: "Use whole numbers, 0 or more." }, 400); }
  } else {
    for (const r of await Promise.allSettled(sites.map((s) => s.read()))) {
      if (r.status === "fulfilled") Object.assign(found, r.value);
      else console.error("admin: a site didn't answer:", r.reason instanceof Error ? r.reason.message : "unknown");
    }
  }
  const { data, error } = await db.rpc("admin_numbers", { fresh: Object.entries(found).map(([name, c]) => ({ name: name as Social, ...c, typed: !!typed })) });
  if (error || !data) { console.error("admin: the numbers couldn't be read:", (error as { message?: string } | null)?.message); return reply({ error: "The numbers couldn't be read." }, 500); }
  // read only, and left out when their migration hasn't run
  const [ai, reports, flags] = await Promise.all((["admin_ai", "admin_reports", "admin_flags"] as const).map(async (name) => { const r = await Promise.resolve(db.rpc(name)).catch(() => null); return r && !r.error ? r.data : undefined; }));
  const cap = limitsOf(env);
  return reply({ ...(data as object), live, silent: typed ? [] : live.filter((s) => !found[s]), ...(ai ? { ai: { ...(ai as object), cap: { day: cap.day, memberDay: cap.memberDay, memberMonth: cap.memberMonth } } } : {}), ...(Array.isArray(reports) ? { reports } : {}), ...(Array.isArray(flags) ? { flags } : {}) });
}
