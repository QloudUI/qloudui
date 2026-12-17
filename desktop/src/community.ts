import { createClient, type SupabaseClient, type User, type UserIdentity } from "@supabase/supabase-js";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { levelOf, useCommunity, type Level, type Me } from "./me";
import { keepBundle, packTheme, zipOf } from "./bundle";
import { ALL, factsOf, type Category, type Filter } from "./market-facts";
import { pictureUrl } from "./pictures";
import { cropped } from "./crop";
import type { Answer } from "./agent";
import type { Count, Numbers, Social } from "../supabase/functions/_shared/admin.ts";
import type { Links } from "./profile-links";
import { useLibrary } from "./library";
import { settleVersion, type Theme } from "./schema/theme";

/*
 * The Marketplace and Profile, on QloudUI's server (Supabase in Frankfurt; supabase/migrations holds its tables and rules).
 * Anyone can look without an account. Signing in takes a 6-digit code sent by email, so there's no password to keep or leak.
 * Publishing leaves out pinned apps and draws each picture again, which drops where a phone took it (bundle.ts, packTheme).
 * Installing goes through the same checks as opening any stranger's file. Premium is set on the server alone; the app only reads it.
 */
export const PUBLISH_MAX = 33_554_432; // the bucket's own limit, in the migration
const SERVER = /^https:\/\/[a-z0-9]{20}\.supabase\.co$/;
const env = () => ({ url: import.meta.env.VITE_SUPABASE_URL as string | undefined, key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined });
/** Whether this copy of QloudUI knows where its server is. Without it, the rest of the app works as before. */
export const connected = () => { const { url, key } = env(); return !!url && !!key && SERVER.test(url); };

export { levelOf, unseen, useCommunity, type Discord, type Level, type Me } from "./me";

/**
 * Where the sign-in session is kept. In the app: the Windows keychain (Credential Manager), which other programs and the page's
 * own scripts can't read like a file (docs/data-security-plan.md, B). If it can't be reached, memory: you stay signed in until
 * the app closes. On the website: sessionStorage, gone when the tab closes, never localStorage.
 */
const memory = new Map<string, string>();
export const keychain = {
  // memory first: once the keychain refused a session, it's in memory, even if reading the keychain still works
  getItem: (key: string) => (memory.has(key) ? Promise.resolve(memory.get(key)!) : invoke<string | null>("session_get", { key }).catch(() => null)),
  setItem: (key: string, value: string) => invoke<void>("session_set", { key, value }).catch(() => { memory.set(key, value); }),
  removeItem: (key: string) => { memory.delete(key); return invoke<void>("session_remove", { key }).catch(() => {}); },
};

let sb: SupabaseClient | null = null;
function client() {
  if (sb) return sb;
  const { url, key } = env();
  // on the website, Google sign-in comes back with ?code= in the address (PKCE): the client trades it for a session and cleans the address
  sb = createClient(url!, key!, { auth: { storage: isTauri() ? keychain : sessionStorage, persistSession: true, autoRefreshToken: true, flowType: "pkce", detectSessionInUrl: !isTauri() } });
  sb.auth.onAuthStateChange((_, s) => { setTimeout(() => void load(s?.user ?? null)); }); // not inside the callback: supabase-js warns that calls there can lock up
  return sb;
}
/** Start listening for who is signed in. Call once at start; does nothing when there's no server. */
export function startCommunity() { if (connected()) client(); else useCommunity.setState({ ready: true }); }

let counted: boolean | null = null;
/** The word in the link that opened this tab (?from=reddit) and the name of the website before it. Read now, as the sign-in cleans the address. Coming back from a sign-in isn't coming from a website, and a reload after it still names the sign-in's page. */
const q = new URLSearchParams(location.search), CAME = { page: "app", tag: q.get("from") || q.get("utm_source") || q.get("ref"), site: q.has("code") || q.has("error") || (performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload" ? null : document.referrer.split("/")[2] || null };
/** The website counts its visitors without names (supabase/migrations/20261216210000_visit_details.sql): once on opening, again on signing in. Never the installed app or a copy on another address. */
function countVisit(signedIn: boolean) {
  if (counted === signedIn || navigator.webdriver || !/^(www\.)?qloudui\.com$/.test(location.hostname)) return;
  counted = signedIn;
  void client().rpc("count_visit", CAME).then(() => {}, () => {});
}

let loads = 0;
async function load(user: User | null) {
  const mine = ++loads; // a slower, older load (say a token refresh) never overwrites a newer one, such as signing out
  countVisit(!!user);
  if (!user) return useCommunity.setState({ me: null, ready: true });
  if (!isTauri()) backFromGoogle();
  useCommunity.setState({ note: "" }); // a note about a deleted account isn't for whoever signs in next
  const [p, prem] = await Promise.all([
    client().from("profiles").select("*").eq("id", user.id).maybeSingle(), // * so a server without the newest columns still answers
    client().from("premium").select("until").eq("id", user.id).maybeSingle(),
  ]);
  let row = p.data as Row | null;
  if (!p.error && !row) { // the first sign-in: the server makes a private profile, named after the Google name or the email address
    const s = await client().rpc("start_profile").maybeSingle();
    if (!s.error && (s.data as Row | null)?.username) { row = s.data as Row; made = user.id; }
  }
  if (mine !== loads) return;
  const was = useCommunity.getState().me, same = was?.id === user.id; // a failed read keeps what we knew rather than forgetting the name
  useCommunity.setState({ me: {
    ...(p.error ? (same ? was! : { name: null }) : ofRow(row)),
    id: user.id, email: user.email ?? "", joined: user.created_at, discord: discordOf(user.identities),
    premium: prem.error ? same && was!.premium : !!prem.data && new Date(prem.data.until) > new Date(),
    ...(user.app_metadata?.role === "admin" && { admin: true }), // an account can't write its own app_metadata
  }, ready: true });
  if (made === user.id && copied !== made) { copied = made; void googlePhoto(user.user_metadata?.avatar_url); }
}
/** What your own row says about you. */
const ofRow = (row: Row | null) => ({
  name: row?.name ?? null, avatar: row?.avatar ? fileUrl(row.avatar) : null, username: row?.username ?? null, open: row?.open ?? true, showBadges: row?.show_badges ?? false,
  listed: row?.listed, showThemes: row?.show_themes, showFollowers: row?.show_followers, showFollowing: row?.show_following, showDiscord: row?.show_discord,
});
/** A profile as the server keeps it. username and what follows are missing on a server that doesn't have them yet. */
type Row = { name: string; created_at: string; bio?: string; avatar?: string | null; cover?: string | null; links?: Links; username?: string; open?: boolean; show_badges?: boolean; listed?: boolean; show_themes?: boolean; show_followers?: boolean; show_following?: boolean; show_discord?: boolean };
let made = "", copied = ""; // whose profile was just made and whose photo was copied: once, so it never comes back after you take it off

/** Start with the photo of the Google account you signed in with: a copy in your own folder, so no one who looks at you calls Google. */
async function googlePhoto(at: unknown) {
  if (typeof at !== "string" || !/^https:\/\/lh\d\.googleusercontent\.com\//.test(at)) return;
  try {
    const r = await fetch(at.replace(/=s\d+-c$/, "=s400-c"), { referrerPolicy: "no-referrer" });
    if (r.ok) await setPicture("avatar", await r.blob());
  } catch { /* then it's your first letter, until you add one */ }
}

/** The linked Discord account as the sign-in lists it: global_name is the name people see, full_name the @username. */
export function discordOf(ids: UserIdentity[] | undefined) {
  const d = ids?.find((i) => i.provider === "discord");
  if (!d) return null;
  const data = (d.identity_data ?? {}) as { full_name?: string; custom_claims?: { global_name?: string } }, handle = String(data.full_name ?? "");
  return { name: String(data.custom_claims?.global_name || handle || "Discord"), handle, since: d.created_at ?? "" };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OFFLINE = "QloudUI's server didn't answer. Check your connection and try again.";
const CUT_OFF = "Qloudy Premium didn't answer. Check your connection and try again.";
/** Send a sign-in code. Returns what to say, and whether it went. */
export async function sendCode(email: string): Promise<{ ok: boolean; say: string }> {
  const e = email.trim();
  if (!EMAIL.test(e)) return { ok: false, say: "That doesn't look like an email address." };
  try {
    const { error } = await client().auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
    if (error) return { ok: false, say: error.status === 429 ? "Too many codes asked for. Wait a minute, then try again." : "The code couldn't be sent. Try again in a minute." };
    return { ok: true, say: `A 6-digit code is on its way to ${e}.` };
  } catch { return { ok: false, say: OFFLINE }; }
}
export async function checkCode(email: string, code: string): Promise<string> {
  if (!/^\d{6}$/.test(code.trim())) return "The code is 6 digits.";
  try {
    const { error } = await client().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    return error ? "That code didn't work. It may have expired, so ask for a new one." : "Signed in.";
  } catch { return OFFLINE; }
}
/**
 * Sign in with Google or Discord. An account with the same confirmed email is the same account, however you sign in, and Discord is
 * linked from then on. On the website their page comes back to this one; in the app it opens in your browser and comes back to the
 * listener linking Discord uses (below). Cancel: cancelDiscord.
 */
const AFTER = "qd-after-google", HERE = "http://127.0.0.1:47823/discord";
export async function signInWith(provider: "google" | "discord"): Promise<string> {
  const who = provider === "google" ? "Google" : "Discord", not = `You weren't signed in with ${who}. Try again, or use the email code.`;
  if (!isTauri()) {
    try {
      sessionStorage.setItem(AFTER, location.hash); // the page to come back to: they return to /app/ and the router lives after the #
      const { error } = await client().auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } });
      return error ? not : `Opening ${who}...`;
    } catch { return OFFLINE; }
  }
  const mine = ++trip;
  try {
    const { data, error } = await client().auth.signInWithOAuth({ provider, options: { redirectTo: HERE, skipBrowserRedirect: true } });
    if (mine !== trip) return "";
    if (error || !data.url) return not;
    const code = new URLSearchParams(await invoke<string>("discord_link", { url: data.url })).get("code");
    return code && !(await client().auth.exchangeCodeForSession(code)).error ? "Signed in." : not;
  } catch (e) {
    return e === "cancelled" ? "" : e === "busy" ? BUSY : e === "late" ? `${who}'s page went 10 minutes without an answer. Try again when you're ready.` : OFFLINE;
  }
}
/** Back from Google, or from linking Discord on the website: return to the page it started on. */
function backFromGoogle() {
  const to = sessionStorage.getItem(AFTER);
  if (to === null) return;
  sessionStorage.removeItem(AFTER);
  if (to && location.hash !== to) location.hash = to;
}
export async function signOut() { await client().auth.signOut(); return "Signed out."; }

/** Your name on the Marketplace. Made on first use, renamed after. */
/** Change what the app knows of you, from what it knows now: something else may have been saved while the server was answering. */
const patchMe = (id: string, c: Partial<Me>) => { const now = useCommunity.getState().me; if (now?.id === id) useCommunity.setState({ me: { ...now, ...c } }); };

export async function setName(name: string): Promise<string> {
  const me = useCommunity.getState().me, n = name.trim().replace(/\s+/g, " ");
  if (!me) return "Sign in first.";
  if (n.length < 1 || n.length > 40) return "A name is 1 to 40 characters.";
  // rename if the profile exists, else make it: asking the server, not trusting what the app last read
  const u = await client().from("profiles").update({ name: n }).eq("id", me.id).select("id");
  const added = u.error || u.data?.length ? null : await client().from("profiles").insert({ id: me.id, name: n }).select("*");
  if (u.error ?? added?.error) return "Your name couldn't be saved. Try again.";
  const row = added?.data?.[0] as Row | undefined; // a new one is private on a server with usernames: the app has to know
  patchMe(me.id, { ...(row && ofRow(row)), name: n });
  return "Saved.";
}

export type Listed = { id: string; name: string; about: string; file: string; picture: string | null; bytes: number; published_at: string; owner: string; profiles: { name: string; username?: string } | null; hidden?: string | null } // hidden: why QloudUI took it off the Marketplace. Only its maker gets such a theme
  // what publishing read from the theme (market-facts.ts), and the server's own numbers; none of it comes from a server without marketplace.sql
  & Partial<{ parts: string[]; platforms: string[]; category: Category | null; version: string | null; format: number | null; note: string; release: number; updated_at: string | null; saves: number; installs: number; reviews: number; stars: number }>;
const OLD = /^(PGRST20[245]|42P01|42703)$/; // a server without the newest table, column or function
const COLUMNS = "*,profiles(*)"; // * so a server without the newest columns still answers
export const PAGE = 48;
/** Themes, everyone's or one person's, PAGE at a time, newest first unless `by` says otherwise. `have` is the list so far, for the page after it. A string means it didn't work, and says why. */
export async function listThemes(owner?: string, have: Pick<Listed, "published_at">[] = [], by: Filter = ALL): Promise<Listed[] | string> {
  try {
    const counted = by.sort === "installs" || by.sort === "saves";
    let q = client().from("themes").select(by.sort === "saved" ? `${COLUMNS},mine:saves!inner(created_at)` : COLUMNS); // the server gives you only your own saves
    if (counted) q = q.order(by.sort, { ascending: false });
    q = q.order("published_at", { ascending: false });
    if (owner) q = q.eq("owner", owner);
    if (by.category) q = q.eq("category", by.category);
    if (by.os) q = q.contains("platforms", [by.os === "mac" ? "macos" : "windows"]);
    if (by.part) q = q.contains("parts", [by.part]);
    if (have.length && !counted) q = q.lt("published_at", have[have.length - 1].published_at);
    const { data, error } = await (counted ? q.range(have.length, have.length + PAGE - 1) : q.limit(PAGE));
    if (error) return by !== ALL && OLD.test(error.code) ? "Filters aren't switched on yet on QloudUI's server." : "The themes couldn't be loaded.";
    return data as unknown as Listed[];
  } catch { return OFFLINE; }
}
/** One theme, for a link or QR code that points at it. null: it was taken down, or never there. */
export async function themeOf(id: string): Promise<Listed | null | string> {
  try {
    const { data, error } = await client().from("themes").select(COLUMNS).eq("id", id).maybeSingle();
    return error ? "The theme couldn't be loaded." : (data as unknown as Listed | null);
  } catch { return OFFLINE; }
}
/**
 * A profile, as far as you may see it: the server decides, not this page (profile_of in supabase/migrations). joined: when the account
 * was made; since: when the profile was. number: its place in line (1 is the first ever made). open: false means private, and cover,
 * links, number and since come only to its owner. badges: what others may see of them, null when their owner doesn't show them.
 * themes: whether they show the themes they publish. discordName: only when they show it.
 */
export type Profile = { name: string; username: string | null; joined: string | null; since: string; number: number | null; bio: string; avatar: string | null; cover: string | null; links: Links; open: boolean; badges: Shown | null; themes: boolean; discordName: string | null };
export type Shown = { early: boolean; first: string | null; fifth: string | null; premium: boolean; discord: string | null; rewards: Reward[] };
/** null: no such profile. asVisitor: your own, the way others get it. */
export async function profileOf(id: string, asVisitor = false): Promise<Profile | null> {
  const r = await client().rpc("profile_of", { who: id, as_visitor: asVisitor });
  if (!r.error) {
    const d = r.data as (Row & { joined: string; number?: number; badges?: Shown; themes?: boolean; discord_name?: string | null }) | null;
    return d && { name: d.name, username: d.username!, joined: d.joined, since: d.created_at ?? d.joined, number: d.number ?? null, bio: d.bio!, avatar: d.avatar ?? null, cover: d.cover ?? null, links: d.links ?? {}, open: d.open!, badges: d.badges ?? null, themes: d.themes ?? true, discordName: d.discord_name ?? null };
  }
  if (r.error.code !== "PGRST202") throw r.error; // PGRST202: the server doesn't have usernames yet, so read it the older way
  const { data, error } = await client().from("profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const n = await client().from("profiles").select("id", { count: "exact", head: true }).lte("created_at", data.created_at);
  return { name: data.name, username: null, joined: null, since: data.created_at, number: n.error ? null : n.count, bio: data.bio ?? "", avatar: data.avatar ?? null, cover: data.cover ?? null, links: data.links ?? {}, open: true, badges: null, themes: true, discordName: null };
}

/** Someone who follows or is followed. avatar: a web address. yours: you follow them. */
export type Person = { id: string; name: string; username: string; avatar: string | null; open: boolean; yours: boolean };
export type Side = { n: number; list: Person[] }; // how many in all, and the newest 100
/** Who follows a profile and who it follows. Only `yours` (whether you follow it) when it's closed and not your own; a list its owner doesn't show isn't there. */
export type People = { yours: boolean; followers?: Side; following?: Side };
/** null: no such profile, or a server that doesn't have following yet. A string says what went wrong. asVisitor: your own, the way others get it. */
export async function peopleOf(id: string, asVisitor = false): Promise<People | null | string> {
  try {
    const { data, error } = await client().rpc("follows_of", { who: id, as_visitor: asVisitor });
    if (error) return error.code === "PGRST202" ? null : "Followers couldn't be loaded.";
    const p = data as People | null, side = (s?: Side) => s && { n: s.n, list: s.list.map((x) => ({ ...x, avatar: x.avatar && fileUrl(x.avatar) })) };
    return p && { yours: p.yours, followers: side(p.followers), following: side(p.following) };
  } catch { return OFFLINE; }
}
/** Follow someone, or stop. "" when it worked, else what to say. */
export async function setFollow(id: string, on: boolean): Promise<string> {
  const me = useCommunity.getState().me, t = () => client().from("follows");
  if (!me) return "Sign in first.";
  try {
    const { error } = on ? await t().insert({ follower: me.id, followed: id }) : await t().delete().eq("follower", me.id).eq("followed", id);
    if (!error || error.code === "23505") return ""; // 23505: you already did, on another computer
    return /^(42501|23503)$/.test(error.code) ? "They can't be followed any more. The profile may be gone." : "That couldn't be saved. Try again."; // 23503: no such profile; 42501: the server's rule said no
  } catch { return OFFLINE; }
}
/** Take someone off your followers. "" when it worked. */
export async function removeFollower(id: string): Promise<string> {
  const me = useCommunity.getState().me;
  if (!me) return "Sign in first.";
  try { return (await client().from("follows").delete().eq("follower", id).eq("followed", me.id)).error ? "They couldn't be removed. Try again." : ""; } catch { return OFFLINE; }
}

export const USERNAME = /^[a-z0-9_]{3,20}$/; // as the server checks it
/** The free username closest to this one: the same one back means it's free. null: couldn't ask. */
export async function nearestUsername(u: string): Promise<string | null> {
  try { const { data, error } = await client().rpc("free_username", { want: u }); return error ? null : (data as string); } catch { return null; }
}

const PARTS = { showThemes: ["show_themes", "your themes"], showFollowers: ["show_followers", "who follows you"], showFollowing: ["show_following", "who you follow"], showDiscord: ["show_discord", "your Discord name"], showBadges: ["show_badges", "your badges"] } as const;
export type Part = keyof typeof PARTS;
const LEVELS: Record<Level, [change: Partial<Me>, said: string]> = {
  public: [{ open: true }, "Your profile is public."],
  private: [{ open: false, listed: true }, "Your profile is private. People see only your card, other people's lists can name you, and anyone can still follow you."],
  hidden: [{ open: false, listed: false }, "Your profile is hidden. Only people with your link can open it, and they can still follow you."],
};
/** Who can see you, or whether others see one part. Shown at once, and put back if the server says no. */
export async function setPrivacy(to: Level | { part: Part; on: boolean }): Promise<string> {
  const me = useCommunity.getState().me;
  if (!me) return "Sign in first.";
  const level = typeof to === "string", change: Partial<Me> = level ? { ...LEVELS[to][0] } : { [to.part]: to.on };
  if (me.listed === undefined) delete change.listed; // a server that only knows public and private
  const back = () => patchMe(me.id, Object.fromEntries(Object.keys(change).map((k) => [k, me[k as keyof Me]])));
  patchMe(me.id, change);
  try {
    const { data, error } = await client().from("profiles").update(level ? change : { [PARTS[to.part][0]]: to.on }).eq("id", me.id).select("id");
    if (error || !data.length) { back(); return "That couldn't be saved, so nothing changed. Try again."; }
  } catch { back(); return OFFLINE; }
  if (level) return me.listed === undefined ? `Your profile is ${to}.` : LEVELS[to][1];
  if (to.on && me.open === false && to.part !== "showBadges") return `People will see ${PARTS[to.part][1]} once your profile is public.`; // the card shows only badges
  return to.on ? `People can see ${PARTS[to.part][1]} now.` : `Only you see ${PARTS[to.part][1]} now${to.part === "showThemes" ? ", in the Marketplace too" : ""}.`;
}

export const BIO_MAX = 160;
/** What went wrong saving a profile's details. PGRST204 and 42703: the server doesn't have those columns yet (supabase/README.md). */
const unsaved = (error: { code?: string } | null, what: string) =>
  error && /^(PGRST204|42703)$/.test(error.code ?? "") ? `Saving a ${what} isn't switched on yet on QloudUI's server.` : `Your ${what} couldn't be saved. Try again.`;

/** A new username first, since it can be refused, and then nothing else is saved. Then your name, then what changed of your bio and links. */
export async function saveProfile(name: string, changed: { bio?: string; links?: Links }, username?: string): Promise<string> {
  const who = useCommunity.getState().me;
  if (username && who) {
    const u = await client().from("profiles").update({ username }).eq("id", who.id).select("id");
    if (u.error || !u.data.length) return u.error?.code === "23505" ? `@${username} is taken. Pick another one.` : unsaved(u.error, "username");
    patchMe(who.id, { username });
  }
  const named = await setName(name), me = useCommunity.getState().me;
  if (named !== "Saved." || !me || !Object.keys(changed).length) return named;
  const { data, error } = await client().from("profiles").update(changed).eq("id", me.id).select("id");
  return error || !data.length ? `Your name is saved. ${unsaved(error, "bio and links")}` : "Saved.";
}

const SHAPE = { avatar: [400, 400], cover: [1600, 500] } as const;
/**
 * Change your photo or cover, or take it off (null). A new one is in place before the old file goes, so a failure never leaves you
 * with none. Taking one off deletes the file first, so "off" is only said when no one can open it any more.
 * If the connection drops right after the upload, that file stays in your folder until you next publish (sweep).
 */
export async function setPicture(kind: "avatar" | "cover", f: Blob | null): Promise<string> {
  const me = useCommunity.getState().me, what = kind === "avatar" ? "photo" : "cover";
  if (!me) return "Sign in first.";
  const [w, h] = SHAPE[kind], pic = f && (await cropped(f, w, h));
  if (typeof pic === "string") return pic;
  const bucket = client().storage.from("themes"), path = pic ? `${me.id}/${crypto.randomUUID()}.jpg` : null;
  let left = false; // the old file, still there
  try {
    const was = await client().from("profiles").select(kind).eq("id", me.id).maybeSingle();
    if (was.error) return unsaved(was.error, what);
    const old = (was.data as Record<string, string | null> | null)?.[kind];
    if (pic && path) {
      const up = await bucket.upload(path, pic, { contentType: "image/jpeg", upsert: false });
      if (up.error) return /row-level security/i.test(up.error.message) ? `Your ${what} couldn't be saved. If you have a lot of files on QloudUI's server, you may have reached the most: take down a theme first.` : unsaved(null, what);
    } else if (old && (await bucket.remove([old])).error) return `Your ${what} couldn't be taken off. Try again.`;
    const { data, error } = await client().from("profiles").update({ [kind]: path }).eq("id", me.id).select("id");
    if (error || !data.length) { if (path) await bucket.remove([path]).catch(() => {}); return unsaved(error, what); }
    if (path && old) left = !!(await bucket.remove([old])).error;
  } catch { return OFFLINE; }
  if (kind === "avatar") patchMe(me.id, { avatar: path && fileUrl(path) });
  return path ? `Your new ${what} is up.${left ? " The old file couldn't be deleted from QloudUI's server." : ""}` : `Your ${what} is off.`;
}

/** What the QloudUI Discord gave you (a role, a prize), newest first. Only you can read yours. A string says what went wrong. */
export type Reward = { id: string; title: string; about: string; given_at: string };
export async function myRewards(): Promise<Reward[] | string> {
  try {
    const { data, error } = await client().from("rewards").select("id,title,about,given_at").order("given_at", { ascending: false }).limit(50);
    return error ? "Your Discord rewards couldn't be loaded. Try again." : (data as Reward[]);
  } catch { return OFFLINE; }
}

/*
 * Linking Discord, in the app: Discord's page opens in your own browser (where you're likely signed in, and where the app
 * can't see your password), then comes back to a listener the app opens on this computer for that one reply (src-tauri/src/discord.rs).
 * The server links Discord before the browser comes back, so however the trip ends (a lost reply, Cancel, a stray visit to the
 * listener) the app asks the server what's linked, and says that.
 */
const NOT_ON = "Linking Discord isn't switched on yet on QloudUI's server.";
const failed = (error: { code?: string; message: string } | null) =>
  error && /manual_linking_disabled|provider_disabled|validation_failed/.test(`${error.code} ${error.message}`) ? NOT_ON : "Discord couldn't be reached. Try again.";
const refused = (q: URLSearchParams) => {
  const why = q.get("error_code") ?? q.get("error");
  return why === "identity_already_exists" ? "That Discord account is linked to another QloudUI account."
    : why === "access_denied" ? "You said no on Discord's page, so nothing was linked." : "Discord wasn't linked. Try again.";
};
/** Fetches your sign-in again, with the accounts linked to it now, and says whether Discord is one of them; if not, says `otherwise`. */
async function settle(otherwise: string) {
  const { data } = await client().auth.refreshSession().catch(() => ({ data: { user: null } }));
  return data.user && discordOf(data.user.identities) ? LINKED : otherwise;
}
export const LINKED = "Discord is linked.";
const LINKING = "qd-linking-discord", BUSY = "Something else on this computer is using the port QloudUI waits on. Close it, then try again.";
let trip = 0; // Cancel or a new try moves this on, so an older try stops before it opens the browser
export async function linkDiscord(): Promise<string> {
  if (!isTauri()) { // the website: Discord comes back to the page's own address, as Google does, and the client trades the code
    try {
      const { data, error } = await client().auth.linkIdentity({ provider: "discord", options: { redirectTo: location.origin + location.pathname, skipBrowserRedirect: true } });
      if (error || !data?.url?.startsWith("https://discord.com/")) return failed(error); // only ever leave for Discord's own page
      sessionStorage.setItem(AFTER, location.hash);
      sessionStorage.setItem(LINKING, "1");
      location.assign(data.url);
      return "Opening Discord...";
    } catch { return OFFLINE; }
  }
  const mine = ++trip;
  try {
    const { data, error } = await client().auth.linkIdentity({ provider: "discord", options: { redirectTo: HERE, skipBrowserRedirect: true } });
    if (mine !== trip) return "";
    if (error || !data?.url) return failed(error);
    const back = new URLSearchParams(await invoke<string>("discord_link", { url: data.url })), code = back.get("code");
    if (code && !(await client().auth.exchangeCodeForSession(code)).error) return LINKED;
    return await settle(refused(back));
  } catch (e) {
    return e === "busy" ? BUSY
      : await settle(e === "cancelled" ? "" : e === "late" ? "Discord's page went 10 minutes without an answer. Try again when you're ready." : OFFLINE);
  }
}
/** The way in, made on 13 Dec 2026 from the server's own account: never expires, no limit on uses. The server can name a newer one (DISCORD_INVITE). */
export const INVITE = "https://discord.gg/2yVZHESvrr";
/** Whether your linked Discord is in the QloudUI server right now, asked of Discord itself (supabase/functions/discord-community), and the invite to it. A string says what went wrong. */
export type Community = { member: boolean; joined: string | null; invite: string };
export async function community(): Promise<Community | string> {
  try {
    const { data, error } = await client().functions.invoke("discord-community", { method: "POST", timeout: 10000 });
    const status = (error as { context?: { status?: number } } | null)?.context?.status;
    if (status === 404 || status === 503) return "QloudUI's server can't check yet whether you're in the community."; // not deployed, or no bot yet
    if (error || typeof data?.member !== "boolean") return "We couldn't check whether you're in the community.";
    return { ...data, invite: /^https:\/\/(discord\.gg|discord\.com\/invite)\/[\w-]+$/.test(data.invite) ? data.invite : INVITE } as Community;
  } catch { return OFFLINE; }
}
/** The admin page's numbers (supabase/functions/admin). typed: keep one account's numbers first. A string says what went wrong. */
export async function adminNumbers(typed?: Count & { name: Social }): Promise<Numbers | string> {
  try {
    const { data, error } = await client().functions.invoke("admin", { body: { typed }, timeout: 20_000 });
    if ((error as { context?: { status?: number } } | null)?.context?.status === 404) return "The server gave no numbers: the admin function isn't deployed yet, or this account isn't an admin any more.";
    if (error || !Array.isArray(data?.readings)) return typed ? "It couldn't be saved. Try again." : "The numbers couldn't be read. Try again in a minute.";
    return data as Numbers;
  } catch { return OFFLINE; }
}
/** One message to Qloudy Premium (supabase/functions/qloudy): Claude's answer, or a sentence saying what went wrong. */
/** on: what Claude is doing, as it does it. live: false once nobody waits for the answer, which also stops Claude. */
export async function askQloudy(body: { text: string; history: { role: string; content: string }[]; picture?: { media_type: string; data: string }; quick?: boolean }, on: (e: { doing?: string; design?: unknown }) => void = () => {}, live: () => boolean = () => true): Promise<Answer | string> {
  const stop = new AbortController(), from = Date.now(), watch = setInterval(() => { if (!live() || Date.now() - from > 130_000) stop.abort(); }, 400); // longer than the server waits for Claude
  try {
    const { data, error } = await client().functions.invoke("qloudy", { body: { ...body, builds: true, paints: true, photos: true, stream: true }, signal: stop.signal });
    if (data instanceof Response && data.body) {
      const reader = data.body.getReader(), text = new TextDecoder();
      let rest = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return CUT_OFF;
        const lines = (rest + text.decode(value, { stream: true })).split("\n\n");
        rest = lines.pop()!;
        for (const l of lines) {
          const e = JSON.parse(l.replace(/^data: /, "")) as { doing?: string; design?: unknown; answer?: Answer; error?: string };
          if (e.answer && Array.isArray(e.answer.content)) return e.answer;
          if (typeof e.error === "string") return e.error.slice(0, 200);
          on(e);
        }
      }
    }
    if (Array.isArray(data?.content)) return data as Answer;
    const said = await (error?.context as Response | undefined)?.json?.().catch(() => null);
    return typeof said?.error === "string" ? said.error.slice(0, 200) : CUT_OFF;
  } catch { return OFFLINE; } finally { clearInterval(watch); }
}
/** A wallpaper from QloudUI's picture maker (functions/picture), as a JPEG file, or a sentence saying why there isn't one. */
export async function askPicture(body: { prompt: string; big?: boolean }, name: string): Promise<{ file: File; left: number; spent?: unknown } | string> {
  try {
    const { data, error } = await client().functions.invoke("picture", { body, timeout: 140_000 }); // longer than the server waits for OpenAI
    if (typeof data?.jpeg === "string") return { file: new File([Uint8Array.from(atob(data.jpeg), (c) => c.charCodeAt(0))], `${name}.jpg`, { type: "image/jpeg" }), left: Number(data.left) || 0, spent: data.spent };
    const said = await (error?.context as Response | undefined)?.json?.().catch(() => null);
    return typeof said?.error === "string" ? said.error.slice(0, 200) : CUT_OFF;
  } catch { return OFFLINE; }
}
/** The website, back from Discord's page: how it went, once. "" when that's not where you came from. */
export async function backFromDiscord(): Promise<string> {
  if (sessionStorage.getItem(LINKING) === null) return "";
  sessionStorage.removeItem(LINKING);
  const q = new URLSearchParams(location.search);
  if (q.has("error")) history.replaceState(history.state, "", location.pathname + location.hash); // or the next reload would say it again
  return useCommunity.getState().me?.discord ? LINKED : settle(refused(q));
}
/** Stop waiting for Discord's reply (the browser tab was closed, say). */
export const cancelDiscord = () => { trip++; return invoke("discord_cancel").catch(() => {}); };

export async function unlinkDiscord(): Promise<string> {
  const shows = () => useCommunity.getState().me?.showDiscord, was = shows();
  if (was) await setPrivacy({ part: "showDiscord", on: false }); // the next account you link isn't shown unless you say so
  const off = () => (was && !shows() ? " Your Discord name is switched off now." : "");
  if (shows()) return "Discord couldn't be unlinked. Try again.";
  try {
    const { data, error } = await client().auth.getUserIdentities();
    const d = data?.identities.find((i) => i.provider === "discord");
    if (error || !d) return `Discord couldn't be unlinked. Try again.${off()}`;
    const no = (await client().auth.unlinkIdentity(d)).error;
    if (no?.code === "single_identity_not_deletable") {
      if (was) await setPrivacy({ part: "showDiscord", on: true }); // it stays linked, so it stays shown
      return `This account was made with Discord, so Discord can't be unlinked from it.${off()}`;
    }
    if (no) return `Discord couldn't be unlinked. Try again.${off()}`;
  } catch { return OFFLINE + off(); }
  const me = useCommunity.getState().me;
  if (me) useCommunity.setState({ me: { ...me, discord: null } });
  await settle(""); // the saved sign-in still lists Discord, and would bring it back on the next start
  void community(); // with Discord gone, the server forgets when you joined
  return "Discord is unlinked. Your rewards stay on your account.";
}
export const fileUrl = (path: string) => `${env().url}/storage/v1/object/public/themes/${path}`;
/** Where the Catalogue lives (docs/catalogue-plan.md, section 2): the one place to change if its files move to another host (a CSP edit goes with it). */
export const CATALOGUE_HOST = () => env().url;
export const CATALOGUE_KEY = () => env().key;
export const catalogueUrl = (path: string) => `${CATALOGUE_HOST()}/storage/v1/object/public/catalogue/${path}`;

/** A small JPEG of the wallpaper for the Marketplace card, drawn again so it carries nothing else. */
async function cover(t: Theme): Promise<Blob | null> {
  const url = pictureUrl(t.assets.find((a) => a.id === t.displays[0].wallpaper.asset), undefined, true);
  if (!url) return null;
  try {
    const img = await createImageBitmap(await (await fetch(url)).blob()), w = Math.min(640, img.width), c = new OffscreenCanvas(w, Math.round((img.height * w) / img.width));
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return await c.convertToBlob({ type: "image/jpeg", quality: 0.85 });
  } catch { return null; }
}

/** Earlier versions of a theme whose files are still up. */
async function earlierFiles(id: string): Promise<string[]> {
  const { data, error } = await client().from("theme_versions").select("file,picture").eq("theme", id).not("file", "is", null);
  if (error && !OLD.test(error.code)) throw error;
  return (data ?? []).flatMap((v) => [v.file, v.picture]).filter((x): x is string => !!x);
}

/** Files in your folder that nothing points at: left by a connection that dropped in the middle. They'd fill it up, so they go before a new upload.
 *  Only ones over an hour old, as another of your computers may be publishing right now. Unsure about anything: nothing is deleted. */
async function sweep(me: string) {
  try {
    const bucket = client().storage.from("themes"), old = Date.now() - 3600_000;
    const files = ((await bucket.list(me, { limit: 100 })).data ?? []).filter((f) => Date.parse(f.created_at ?? "") < old).map((f) => `${me}/${f.name}`);
    if (!files.length) return;
    const [themes, versions, own] = await Promise.all([client().from("themes").select("file,picture").eq("owner", me), client().from("theme_versions").select("file,picture,themes!inner(owner)").eq("themes.owner", me).not("file", "is", null), client().from("profiles").select("avatar,cover").eq("id", me).maybeSingle()]);
    if (themes.error || own.error || !own.data || (versions.error && !OLD.test(versions.error.code))) return;
    const used = new Set<string | null>([...themes.data, ...(versions.data ?? [])].flatMap((t) => [t.file, t.picture]).concat(own.data.avatar, own.data.cover)), lost = files.filter((f) => !used.has(f));
    if (lost.length) await bucket.remove(lost);
  } catch { /* the upload says it if the folder is full */ }
}

/** Publish a theme to the Marketplace, or put it in the place of one you published (`over`), which keeps its link. Returns what to say. */
export async function publish(theme: Theme, about: string, { category, note = "", over }: { category?: Category | ""; note?: string; over?: Listed } = {}): Promise<string> {
  const me = useCommunity.getState().me;
  if (!me?.name) return "Pick a name on your Profile first, so people know who made it.";
  const from = origins()[theme.metadata.id];
  const p = await packTheme(from && from.id !== over?.id ? settleVersion({ ...theme, metadata: { ...theme.metadata, remixOf: from } }) : theme, true);
  if (p.lost.length) return `${p.lost.join(", ")} ${p.lost.length === 1 ? "isn't" : "aren't"} on this computer, so the theme can't be published whole.`;
  if (p.bad.length) return `${p.bad.join(", ")} couldn't be made ready to publish: ${p.bad.length === 1 ? "it's" : "they're"} too big once hidden details are taken out, or won't open. Pick a smaller picture, then publish again.`;
  if (p.total > PUBLISH_MAX) return "With its files the theme is over 32 MB. Use smaller pictures, then publish again.";
  const done = () => {
    const left = p.mine ? ` Its pinned app${p.mine === 1 ? " was" : "s were"} left out, as with every published theme.` : "";
    return `${over ? "Updated" : "Published"} ${p.t.metadata.name}.${left}${me.open === false ? ` Only you can see it while your profile is ${levelOf(me)}.` : me.showThemes === false ? " Only you can see it while you don't show your themes." : ""}`;
  };
  const id = crypto.randomUUID(), file = `${me.id}/${id}.crackedui`, pic = await cover(p.t), picture = pic ? `${me.id}/${id}.jpg` : null;
  const bucket = client().storage.from("themes"), up: string[] = [];
  await sweep(me.id);
  try {
    const a = await bucket.upload(file, new Blob([zipOf(p)], { type: "application/octet-stream" }), { contentType: "application/octet-stream", upsert: false });
    if (a.error) throw a.error;
    up.push(file);
    if (pic && picture) { const b = await bucket.upload(picture, pic, { contentType: "image/jpeg", upsert: false }); if (b.error) throw b.error; up.push(picture); }
    const row = { name: p.t.metadata.name.slice(0, 60), about: about.trim().slice(0, 300), file, picture, bytes: p.total }, facts = { ...factsOf(p.t), category: category || null }, themes = client().from("themes");
    if (over) {
      const old = await earlierFiles(over.id);
      const { data, error } = await themes.update({ ...row, ...facts, note: note.trim().slice(0, 300) }).eq("id", over.id).select("id");
      if (error) throw error;
      if (!data.length) throw new Error("gone");
      if (old.length) await bucket.remove(old).catch(() => {}); // the version just replaced stays up, the one before it goes; if this fails, sweep takes it
    } else {
      let { error } = await themes.insert({ owner: me.id, ...row, ...facts });
      if (error && OLD.test(error.code)) ({ error } = await client().from("themes").insert({ owner: me.id, ...row }));
      if (error) throw error;
    }
  } catch (e) {
    // nothing half published. But a reply can get lost after the server said yes, so look first: a file a theme points at must stay
    const there = up.length ? await client().from("themes").select("id").eq("file", file).then((r) => r, () => null) : null;
    if (there?.data?.length) return done();
    if (there && !there.error) await bucket.remove(up).catch(() => {}); // else it can't be known: sweep takes them later
    const { message = "", code = "" } = e as { message?: string; code?: string };
    if (/publish limit/.test(message)) return "You've published 10 themes in the last hour. Try again later.";
    if (/version limit/.test(message)) return `${over?.name} has had 200 updates, the most a theme can have. Publish this as a new theme.`;
    if (/update limit/.test(message)) return "You've updated your themes 10 times in the last hour. Try again later.";
    if (!up.length && /row-level security/i.test(message)) return "The theme couldn't be published. If you have a lot of files on QloudUI's server, you may have reached the most: take down a theme first.";
    if (over) return message === "gone" ? `${over.name} isn't on the Marketplace any more. Publish this as a new theme.` : OLD.test(code) ? "Updating a theme isn't switched on yet on QloudUI's server." : `${over.name} couldn't be updated. Try again.`;
    return "The theme couldn't be published. Try again.";
  }
  return done();
}

/** Take a theme down: its files first, so it never stays downloadable after it's gone from the list. */
export async function takeDown(t: Listed): Promise<string> {
  const failed = "It couldn't be taken down. Try again.";
  try {
    const files = await client().storage.from("themes").remove([t.file, ...(t.picture ? [t.picture] : []), ...(await earlierFiles(t.id))]);
    if (files.error) return failed;
    const { error } = await client().from("themes").delete().eq("id", t.id);
    return error ? failed : `Took down ${t.name}.`;
  } catch { return OFFLINE; }
}

/** Why a theme can be reported, as the server keeps it and as people read it. */
export const REASONS = { copied: "It copies someone's work", harmful: "It looks harmful or tries to trick people", sexual: "It has sexual content", hateful: "It's hateful or bullies someone", misleading: "It isn't what it says it is", other: "Something else" } as const;
export type Reason = keyof typeof REASONS;
/** Tell QloudUI about someone's theme. Its maker never learns who did. */
export async function reportTheme(id: string, reason: Reason, note: string): Promise<{ ok: boolean; say: string }> {
  const no = (say: string) => ({ ok: false, say });
  if (!useCommunity.getState().me?.name) return no("Pick a name on your Profile first.");
  try {
    const { error } = await client().from("reports").insert({ theme: id, reason, note: note.trim().slice(0, 500) });
    if (!error) return { ok: true, say: "Reported. QloudUI will look at it. The maker isn't told who reported it." };
    if (error.code === "23505") return { ok: true, say: "You've already reported this theme." };
    if (/^(PGRST205|42P01)$/.test(error.code)) return no("Reporting isn't switched on yet on QloudUI's server.");
    if (/^(42501|23503)$/.test(error.code)) return no("This theme isn't there any more.");
    return no(/report limit/.test(error.message) ? "You've sent 20 reports today. Try again tomorrow." : "The report couldn't be sent. Try again.");
  } catch { return no(OFFLINE); }
}

/* ---------- saves, installs and reviews ---------- */
export const NOT_YET = "This isn't switched on yet on QloudUI's server.";
/** What you did with a theme: saved it, installed it while signed in. null on a server without saves, or when it can't be read. */
export async function mineWith(id: string): Promise<{ saved: boolean; installed: boolean } | null> {
  try {
    const of = (t: "saves" | "installs") => client().from(t).select("theme").eq("theme", id).maybeSingle();
    const [s, i] = await Promise.all([of("saves"), of("installs")]);
    return s.error || i.error ? null : { saved: !!s.data, installed: !!i.data };
  } catch { return null; }
}
/** Save a theme for later, or take it off. "" when it worked, else what to say. */
export async function setSave(id: string, on: boolean): Promise<string> {
  try {
    const { error } = on ? await client().from("saves").insert({ theme: id }) : await client().from("saves").delete().eq("theme", id);
    return !error || error.code === "23505" ? "" : OLD.test(error.code) ? NOT_YET : error.code === "42501" ? "This theme isn't there any more." : "It couldn't be saved. Try again.";
  } catch { return OFFLINE; }
}

export type Version = { release: number; version: string | null; note: string; made_at: string };
/** The versions before this one, newest first. Empty when there are none, or they can't be read: the page then says nothing about them. */
export async function versionsOf(id: string): Promise<Version[]> {
  try { return ((await client().from("theme_versions").select("release,version,note,made_at").eq("theme", id).order("release", { ascending: false }).limit(20)).data ?? []) as Version[]; } catch { return []; }
}

export type Review = { id: string; stars: number; words: string; at: string; hidden: string | null; yours: boolean; by: { id: string; name: string; username: string } | null };
/** The newest 50 reviews, as far as you may see them. null on a server without reviews; a string says what went wrong. */
export async function reviewsOf(id: string): Promise<Review[] | null | string> {
  try {
    const { data, error } = await client().rpc("reviews_of", { which: id });
    return error ? (OLD.test(error.code) ? null : "The reviews couldn't be loaded.") : Array.isArray(data) ? (data as Review[]) : null;
  } catch { return OFFLINE; }
}
export const WORDS_MAX = 500;
/** Write your review of a theme, or change it: one for each theme. "" when it worked, else what to say. */
export async function saveReview(id: string, stars: number, words: string): Promise<string> {
  try {
    const row = { stars, words: words.trim().slice(0, WORDS_MAX) };
    const was = await client().from("reviews").update(row).eq("theme", id).select("id");
    const { error } = was.error || was.data.length ? was : await client().from("reviews").insert({ theme: id, ...row });
    if (!error) return "";
    return /review limit/.test(error.message) ? "You've written 20 reviews today. Try again tomorrow." : OLD.test(error.code) ? NOT_YET : error.code === "42501" ? "Install the theme first, then review it." : "Your review couldn't be saved. Try again.";
  } catch { return OFFLINE; }
}
export async function removeReview(id: string): Promise<string> {
  try { return (await client().from("reviews").delete().eq("theme", id)).error ? "Your review couldn't be removed. Try again." : ""; } catch { return OFFLINE; }
}
export async function reportReview(review: string): Promise<string> {
  try {
    const { data, error } = await client().rpc("report_review", { which: review });
    if (error) return /report limit/.test(error.message) ? "You've sent 20 reports today. Try again tomorrow." : "The report couldn't be sent. Try again.";
    return data ? "Reported. QloudUI will look at it. Whoever wrote it isn't told." : "That review isn't there any more.";
  } catch { return OFFLINE; }
}

/** Delete the account and everything published with it, on the server. Your themes on this computer stay. */
export async function deleteAccount(): Promise<string> {
  try {
    const { error } = await client().functions.invoke("delete-account", { method: "POST" });
    if (error) return "Your account couldn't be deleted. Try again.";
  } catch { return OFFLINE; }
  await client().auth.signOut({ scope: "local" }).catch(() => {});
  const note = "Your account and everything you published are deleted. Your themes on this computer are still here.";
  useCommunity.setState({ me: null, note });
  return note;
}

/** Everything the server holds about this account, as a file. */
export async function downloadMyData(): Promise<string> {
  try {
    const { data, error } = await client().functions.invoke("export-data", { method: "POST" });
    if (error || !data) return "Your data couldn't be downloaded. Try again.";
    const href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href, download: "crackedui-my-data.json" });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href), 1000);
    return "Downloading crackedui-my-data.json.";
  } catch { return OFFLINE; }
}

/** Install a published theme: it's a stranger's file, so it goes through every check, and its pins never come along. */
/** Which published theme each theme in your library came from. Publishing your version of it names it, in the file (format 8, remixOf). */
const FROM = "crackedui.market.from";
const origins = (): Record<string, { id: string; name: string }> => { try { return JSON.parse(localStorage.getItem(FROM) ?? "{}") ?? {}; } catch { return {}; } };
function cameFrom(kept: string, t: Listed) {
  const name = useLibrary.getState().items.find((s) => s.id === kept)?.theme.metadata.name; // its name in the file, which the check has passed
  if (name) try { localStorage.setItem(FROM, JSON.stringify({ ...origins(), [kept]: { id: t.id, name } })); } catch { /* full or blocked: only the mention is lost */ }
}
// one you removed is forgotten, or a theme of your own that later gets the same id would be called a remix
useLibrary.subscribe((s, was) => {
  if (s.items === was.items) return;
  const all = Object.entries(origins()), kept = all.filter(([id]) => s.items.some((x) => x.id === id));
  if (kept.length < all.length) try { localStorage.setItem(FROM, JSON.stringify(Object.fromEntries(kept))); } catch { /* as above */ }
});
export async function install(t: Listed): Promise<string> {
  try {
    const res = await fetch(fileUrl(t.file));
    if (!res.ok || Number(res.headers.get("content-length") ?? 0) > PUBLISH_MAX) return "The theme couldn't be downloaded. Try again.";
    const b = new Uint8Array(await res.arrayBuffer());
    if (b.length > PUBLISH_MAX) return "The theme couldn't be downloaded. Try again.";
    const r = await keepBundle(b, `${t.name}.crackedui`), me = useCommunity.getState().me;
    if (r.ok && me?.id !== t.owner) cameFrom(r.id, t);
    // once for each account, and only for the number on the theme's page: it worked whether or not the server counted it
    if (r.ok && me?.name && me.id !== t.owner) await client().from("installs").insert({ theme: t.id }).then(() => {}, () => {});
    return r.say;
  } catch { return OFFLINE; }
}
