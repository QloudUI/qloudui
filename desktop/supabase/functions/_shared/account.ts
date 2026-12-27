/*
 * Delete my account and Download my data (docs/data-security-plan.md, section D). They run on the server because both need
 * the secret key, which never reaches the app. Each request proves who it's from with the person's own sign-in token,
 * and acts on that account alone: no request can name another account.
 */
export const CORS = {
  "Access-Control-Allow-Origin": "*", // the token, not a cookie, proves who is asking, so another site can't act for anyone
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
type Res<T> = Promise<{ data: T; error: unknown }>;
type User = { id: string; email?: string; created_at?: string; last_sign_in_at?: string; user_metadata?: unknown; identities?: { provider: string; created_at?: string; identity_data?: Record<string, unknown> }[] };
type Query = { eq(c: string, v: string): Query & { maybeSingle(): Res<unknown> } } & PromiseLike<{ data: unknown; error: unknown }>;
/** The parts of a supabase-js client made with the secret key that these jobs use. */
export type Admin = {
  auth: { getUser(jwt: string): Res<{ user: User | null }>; admin: { deleteUser(id: string): Promise<{ error: unknown }> } };
  from(table: string): { select(cols: string): Query; delete(): { eq(c: string, v: string): PromiseLike<{ error: unknown }> } };
  storage: { from(bucket: string): { list(folder: string, o: { limit: number; offset: number }): Res<{ name: string }[] | null>; remove(paths: string[]): Res<unknown> } };
};

const reply = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { ...CORS, "content-type": "application/json", ...extra } });

/** `stop`: ends what the account still pays for, before anything is deleted (pay.ts, stopPaying). */
export async function handle(req: Request, admin: Admin, job: "delete" | "export", stop?: (account: string) => Promise<boolean>): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!jwt) return reply({ error: "Sign in first." }, 401);
  const { data, error } = await admin.auth.getUser(jwt);
  if (error || !data?.user) return reply({ error: "Sign in again." }, 401);
  const me = data.user;
  const all = async (bucket: string) => { // every file in your folder, a hundred at a time
    for (let names: string[] = [], offset = 0; ; offset += 100) {
      const { data, error } = await admin.storage.from(bucket).list(me.id, { limit: 100, offset });
      if (error) return null;
      names = names.concat((data ?? []).map((f) => `${me.id}/${f.name}`));
      if ((data ?? []).length < 100) return names;
    }
  };
  const remove = async (bucket: string, names: string[]) => { // a thousand at a time, the most one request takes
    for (let i = 0; i < names.length; i += 1000) if ((await admin.storage.from(bucket).remove(names.slice(i, i + 1000))).error) return false;
    return true;
  };
  const pictures = await all("themes"), shared = await all("published"), waiting = await all("submissions"); // shared: the files of what they published; waiting: handed in, not checked yet
  if (!pictures || !shared || !waiting) return reply({ error: "Couldn't read your files." }, 500);

  if (job === "export") {
    const [profile, themes, premium, rewards, followers, following, discord, asks, reports, saves, installs, reviews, reviewReports, versions, submissions, library, likes, subscriptions, flags, spend, early] = await Promise.all([
      admin.from("profiles").select("name, username, open, listed, show_themes, show_followers, show_following, show_discord, show_badges, created_at, bio, avatar, cover, sky, links").eq("id", me.id).maybeSingle(),
      admin.from("themes").select("id, kind, name, about, file, picture, bytes, published_at, hidden, parts, platforms, category, version, format, note, release, updated_at, saves, installs, reviews, stars").eq("owner", me.id),
      admin.from("premium").select("until").eq("id", me.id).maybeSingle(),
      admin.from("rewards").select("id, title, about, given_at").eq("account", me.id),
      // shortcut: the server hands over 1,000 rows at most; read them in pages when someone has more followers than that
      admin.from("follows").select("profile:profiles!follows_follower_fkey(name, username)").eq("followed", me.id),
      admin.from("follows").select("created_at, profile:profiles!follows_followed_fkey(name, username)").eq("follower", me.id),
      admin.from("discord_members").select("joined_at").eq("account", me.id).maybeSingle(),
      admin.from("qloudy_asks").select("asked_at, painted").eq("account", me.id),
      admin.from("reports").select("theme, release, reason, note, created_at").eq("reporter", me.id),
      admin.from("saves").select("theme, created_at").eq("account", me.id),
      admin.from("installs").select("theme, created_at").eq("account", me.id),
      admin.from("reviews").select("theme, stars, words, made_at, hidden").eq("account", me.id),
      admin.from("review_reports").select("review, created_at").eq("reporter", me.id),
      admin.from("theme_versions").select("theme, release, version, note, file, picture, bytes, made_at, replaced_at, themes!inner(owner)").eq("themes.owner", me.id),
      admin.from("submissions").select("id, kind, name, about, note, category, over, state, problems, created_at, checked_at").eq("owner", me.id),
      admin.from("library").select("item, saved, got, got_at, payment, created_at").eq("account", me.id),
      admin.from("likes").select("item, created_at").eq("account", me.id),
      admin.from("subscriptions").select("id, customer, status, paid_to, until, renews, every, created_at, withdrawn_at").eq("account", me.id),
      admin.from("flags").select("person, answer, asked, reason, note, created_at").eq("reporter", me.id),
      admin.from("qloudy_spend").select("model, tokens_in, tokens_out, usd, created_at").eq("account", me.id),
      admin.from("early_birds").select("number, cursor, theme, opens_at, joined_at, given_at").eq("account", me.id).maybeSingle(),
    ]);
    if (profile.error || themes.error || premium.error || rewards.error || followers.error || following.error || discord.error || asks.error || reports.error || saves.error || installs.error || reviews.error || reviewReports.error || versions.error || submissions.error || library.error || likes.error || subscriptions.error || flags.error || spend.error || early.error) return reply({ error: "Couldn't read your data." }, 500);
    return reply({
      about: "Everything QloudUI's server holds about your account. Your themes, pictures and settings stay on your own computer and aren't here.",
      exported_at: new Date().toISOString(),
      account: { id: me.id, email: me.email ?? null, created_at: me.created_at ?? null, last_sign_in_at: me.last_sign_in_at ?? null, metadata: me.user_metadata ?? {},
        // a linked Discord account's name and ID are held too, so they're in here
        sign_in_methods: (me.identities ?? []).map((i) => ({ provider: i.provider, created_at: i.created_at ?? null, ...(i.provider === "email" ? {} : { details: i.identity_data ?? {} }) })) },
      profile: profile.data, published_themes: themes.data, premium: premium.data, rewards: rewards.data, followers: followers.data, following: following.data, discord_server: discord.data, premium_messages: asks.data, premium_answers_cost: spend.data, reports_sent: reports.data, saved_themes: saves.data, installed_themes: installs.data, reviews_written: reviews.data, review_reports_sent: reviewReports.data, earlier_versions: versions.data, submissions: submissions.data, library: library.data, likes: likes.data, subscriptions: subscriptions.data, pre_registered: early.data, profiles_and_answers_reported: flags.data, files: [...pictures, ...shared], files_waiting_for_a_check: waiting,
    }, 200, { "content-disposition": 'attachment; filename="crackedui-my-data.json"' });
  }

  if (stop && !(await stop(me.id))) return reply({ error: "Your subscription couldn't be cancelled, so nothing was deleted." }, 500);
  // listings first, so nothing listed points at a file that's gone; then the files; the account last, so if this stops halfway
  // the person can still sign in and try again
  const rows = await admin.from("themes").delete().eq("owner", me.id);
  if (rows.error) return reply({ error: "Couldn't take down your themes." }, 500);
  if (!(await remove("themes", pictures) && await remove("published", shared) && await remove("submissions", waiting))) return reply({ error: "Couldn't remove your files." }, 500);
  const del = await admin.auth.admin.deleteUser(me.id); // the profile, themes, submissions, follows and premium go with it (on delete cascade)
  if (del.error) return reply({ error: "Couldn't delete the account." }, 500);
  for (const bucket of ["themes", "published", "submissions"]) await remove(bucket, (await all(bucket)) ?? []); // what a check that was still running put there meanwhile. Nothing can be published for this account any more
  return reply({ deleted: true, files: pictures.length + shared.length });
}

/** The secret key: the new kind when the project has one, else the older service role key. */
export const secretKey = (env: (k: string) => string | undefined) => {
  try { const k = JSON.parse(env("SUPABASE_SECRET_KEYS") ?? "{}").default; if (typeof k === "string" && k) return k; } catch { /* not set */ }
  return env("SUPABASE_SERVICE_ROLE_KEY")!;
};
