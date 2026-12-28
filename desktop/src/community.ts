import { createClient, FunctionsHttpError, type SupabaseClient, type User, type UserIdentity } from "@supabase/supabase-js";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { levelOf, useCommunity, type Level, type Me } from "./me";
import { keepBundle, packTheme, zipOf } from "./bundle";
import { plain } from "./real-file";
import { hex, type Bytes } from "./open-bundle";
import { ALL, type Category, type Filter } from "./market-facts";
import { pictureUrl } from "./pictures";
import { headerSize, sniff } from "./picture-size";
import { cropped } from "./crop";
import mark from "./library-mark.png?no-inline"; // its own file: the app may not fetch a picture that's written into the code
import type { Answer } from "./agent";
import type { Count, Numbers, Social, Takedown } from "../supabase/functions/_shared/admin.ts";
import type { Links } from "./profile-links";
import { useLibrary } from "./library";
import { leaving } from "./moments";
import { proof } from "./captcha";
import { settleVersion, type Theme } from "./schema/theme";
import type { Entry, Item } from "./schema/catalogue";

/*
 * The Marketplace and Profile, on QloudUI's server (Supabase in Frankfurt; supabase/migrations holds its tables and rules).
 * Anyone can look without an account. Signing in takes a 6-digit code sent by email, so there's no password to keep or leak.
 * Publishing leaves out pinned apps and draws each picture again, which drops where a phone took it (bundle.ts, packTheme), and
 * only the server publishes, after its own check (submit).
 * Installing goes through the same checks as opening any stranger's file. Premium is set on the server alone; the app only reads it.
 */
export const PUBLISH_MAX = 33_554_432; // the biggest file an install takes
const SUBMIT_MAX = 20_000_000; // the closed bucket holds 20 MB a file, so the check fits in the server's time and memory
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
export function client() {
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
    premium: prem.error ? same && was!.premium : !!prem.data && new Date(prem.data.until) > new Date(), until: prem.error ? (same ? was!.until : null) : prem.data?.until ?? null,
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
/** Send a sign-in code. Returns what to say, and whether it went. near: what the check for robots (captcha.ts) shows itself under, when it has a question. */
export async function sendCode(email: string, near: HTMLElement): Promise<{ ok: boolean; say: string }> {
  const e = email.trim();
  if (!EMAIL.test(e)) return { ok: false, say: "That doesn't look like an email address." };
  try {
    const captchaToken = await proof(near);
    const { error } = await client().auth.signInWithOtp({ email: e, options: { shouldCreateUser: true, captchaToken } });
    if (error) return { ok: false, say: error.status === 429 ? "Too many codes asked for. Wait a minute, then try again." : "The code couldn't be sent. Try again in a minute, or use Google or Discord." };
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
export async function signInWith(provider: "google" | "discord", back = location.pathname): Promise<string> {
  const who = provider === "google" ? "Google" : "Discord", not = `You weren't signed in with ${who}. Try again, or use the email code.`;
  if (!isTauri()) {
    try {
      sessionStorage.setItem(AFTER, location.hash); // the page to come back to: they return to /app/ and the router lives after the #
      leaving();
      const { error } = await client().auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + back } });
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
export async function signOut() { const { error } = await client().auth.signOut(); return error ? "You couldn't be signed out. Check your connection and try again." : "Signed out."; }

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
  const no = u.error ?? added?.error;
  if (no) return /reserved name/.test(no.message) ? "That name sounds like it's from QloudUI. Pick one of your own." : "Your name couldn't be saved. Try again.";
  const row = added?.data?.[0] as Row | undefined; // a new one is private on a server with usernames: the app has to know
  patchMe(me.id, { ...(row && ofRow(row)), name: n });
  return "Saved.";
}

/** kind: left out by a server from before looks and plugins could be published: a theme. sha256: the file's fingerprint. hidden: why QloudUI took it off the Marketplace; only its maker gets such a theme. */
export type Listed = { id: string; kind?: Entry["kind"]; sha256?: string | null; name: string; about: string; file: string; picture: string | null; bytes: number; published_at: string; owner: string; /** a Premium post: its original is paid (owned.ts, postKey) */ paid?: boolean; profiles: { name: string; username?: string; avatar?: string | null } | null; hidden?: string | null }
  // what the check read from the file (inside.ts, factsOf), and the server's own numbers; none of it comes from a server without marketplace.sql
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
    if (by.part !== "wallpaper") q = q.neq("kind", "wallpaper"); // posted wallpapers are pictures, not packs: the app's Get can't open them yet. shortcut: shown on Qloudy Verse only, until the Marketplace downloads a picture
    if (have.length && !counted) q = q.lt("published_at", have[have.length - 1].published_at);
    const { data, error } = await (counted ? q.range(have.length, have.length + PAGE - 1) : q.limit(PAGE));
    if (error) return by !== ALL && OLD.test(error.code) ? "Filters aren't switched on yet on QloudUI's server." : "The list couldn't be loaded.";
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
export type Profile = { name: string; username: string | null; joined: string | null; since: string; number: number | null; bio: string; avatar: string | null; cover: string | null; links: Links; open: boolean; badges: Shown | null; themes: boolean; discordName: string | null; /** the colour of their profile's sky, from the theme they're making */ sky?: string | null };
export type Shown = { early: boolean; first: string | null; fifth: string | null; premium: boolean; discord: string | null; rewards: Reward[] };
/** null: no such profile. asVisitor: your own, the way others get it. */
export async function profileOf(id: string, asVisitor = false): Promise<Profile | null> {
  const r = await client().rpc("profile_of", { who: id, as_visitor: asVisitor });
  if (!r.error) {
    const d = r.data as (Row & { sky?: string | null; joined: string; number?: number; badges?: Shown; themes?: boolean; discord_name?: string | null }) | null;
    return d && { name: d.name, username: d.username!, joined: d.joined, since: d.created_at ?? d.joined, number: d.number ?? null, bio: d.bio!, avatar: d.avatar ?? null, cover: d.cover ?? null, links: d.links ?? {}, open: d.open!, badges: d.badges ?? null, themes: d.themes ?? true, discordName: d.discord_name ?? null, sky: d.sky ?? null };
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
let skySaved = "";
/** The colour of your profile's sky, so Qloudy Verse and other people see the one you see (profile.tsx, skyOf). Quietly kept as it was when the server can't take it. */
export async function setSky(hex: string): Promise<void> {
  const me = useCommunity.getState().me, sky = hex.toLowerCase();
  if (!me || !connected() || !/^#[0-9a-f]{6}$/.test(sky) || skySaved === `${me.id}${sky}`) return;
  skySaved = `${me.id}${sky}`;
  try { const { error } = await client().from("profiles").update({ sky }).eq("id", me.id); if (error) skySaved = ""; } catch { skySaved = ""; }
}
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
/** Admin only: take a theme off the Marketplace with a reason its maker reads, or take off someone's photo or cover; its public pictures are deleted (supabase/functions/admin). A sentence says how it went. */
export async function adminTakeDown(what: Takedown): Promise<string> {
  try {
    const { data, error } = await client().functions.invoke("admin", { body: what, timeout: 20_000 });
    const said = error ? ((await (error.context as Response | undefined)?.json?.().catch(() => null)) as { error?: unknown } | null)?.error : data?.error;
    return error || data?.error ? (typeof said === "string" ? said.slice(0, 200) : "It couldn't be taken down. Try again.") : "Taken down.";
  } catch { return OFFLINE; }
}
/** One message to Qloudy Premium (supabase/functions/qloudy): Claude's answer, or a sentence saying what went wrong. */
/** on: what Claude is doing, as it does it. live: false once nobody waits for the answer, which also stops Claude. */
export async function askQloudy(body: { text: string; history: { role: string; content: string }[]; picture?: { media_type: string; data: string }; quick?: boolean; painted?: string; again?: boolean }, on: (e: { doing?: string; design?: unknown; picture?: unknown }) => void = () => {}, live: () => boolean = () => true): Promise<Answer | string> {
  const stop = new AbortController(), from = Date.now(), watch = setInterval(() => { if (!live() || Date.now() - from > 130_000) stop.abort(); }, 400); // longer than the server waits for Claude
  try {
    const { data, error } = await client().functions.invoke("qloudy", { body: { ...body, builds: true, paints: true, forms: true, photos: true, stream: true }, signal: stop.signal });
    if (data instanceof Response && data.body) {
      const reader = data.body.getReader(), text = new TextDecoder();
      let rest = "", picture: unknown;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return CUT_OFF;
        const part = text.decode(value, { stream: true });
        if (!part.includes("\n")) { rest += part; continue; } // a picture comes in hundreds of pieces: looking through all of it each time would freeze the window
        const lines = (rest + part).split("\n\n");
        rest = lines.pop()!;
        for (const l of lines) {
          const e = JSON.parse(l.replace(/^data: /, "")) as { doing?: string; design?: unknown; picture?: unknown; answer?: Answer; error?: string };
          if (e.picture) picture = e.picture;
          if (e.answer && Array.isArray(e.answer.content)) return !picture ? e.answer : { ...e.answer, content: e.answer.content.map((b) => (b.type === "tool_use" && b.name === "paint_wallpaper" ? { ...b, input: { ...(b.input as object), picture } } : b)) }; // it comes once, before the answer: it is megabytes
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
/** The address of a picture: a photo, a cover, or the preview of something published. */
export const fileUrl = (path: string) => `${env().url}/storage/v1/object/public/themes/${path}`;

/** A small JPEG of the wallpaper for the Marketplace card, drawn again so it carries nothing else, with QloudUI's name over it: anyone can open this file. What people download stays clean. */
async function cover(t: Theme): Promise<Blob | null> {
  const url = pictureUrl(t.assets.find((a) => a.id === t.displays[0].wallpaper.asset), undefined, true);
  if (!url) return null;
  try {
    const open = async (u: string) => createImageBitmap(await (await fetch(u)).blob());
    const img = await open(url), name = await open(mark), w = Math.min(640, img.width), c = new OffscreenCanvas(w, Math.round((img.height * w) / img.width)), g = c.getContext("2d")!, tall = (w * 9) / 16;
    g.drawImage(img, 0, 0, c.width, c.height);
    g.drawImage(name, 0, (c.height - tall) / 2, w, tall);
    const bare = plain(new Uint8Array(await (await c.convertToBlob({ type: "image/jpeg", quality: 0.85 })).arrayBuffer())); // some systems write notes into it
    return bare && new Blob([bare], { type: "image/jpeg" });
  } catch { return null; }
}

/** A wallpaper someone posts: the original as it is but for notes a camera or an editor wrote into it, and a preview for everyone,
 *  at most Full HD, with QloudUI's name across it like every picture shown without an account. A string says what's wrong. */
export async function wallFiles(upload: Blob): Promise<{ file: Bytes; preview: Blob; look: Blob } | string> {
  if (upload.size > SUBMIT_MAX) return "The picture is over 20 MB. Save it smaller, then try again.";
  const bytes = plain(new Uint8Array(await upload.arrayBuffer())), kind = bytes && sniff(bytes), size = kind && headerSize(bytes, kind);
  if (!bytes || !size) return "That isn't a JPEG, PNG or WebP picture.";
  if (Math.min(size.width, size.height) < 1080 || Math.max(size.width, size.height) < 1920) return `The picture is ${size.width} x ${size.height}. A wallpaper needs at least Full HD, 1920 x 1080.`;
  try {
    const open = async (b: Blob) => createImageBitmap(b), img = await open(new Blob([bytes])), name = await open(await (await fetch(mark)).blob());
    const k = Math.min(1, 1920 / Math.max(img.width, img.height)), c = new OffscreenCanvas(Math.round(img.width * k), Math.round(img.height * k)), g = c.getContext("2d")!;
    const w = Math.min(c.width, (c.height * 16) / 9) * 0.9, tall = (w * 9) / 16; // the name as wide as fits, standing or lying
    const jpeg = async (from: OffscreenCanvas) => { // under the check's limit for a preview (MAX_COVER)
      for (const quality of [0.85, 0.75, 0.6, 0.45]) { const out = plain(new Uint8Array(await (await from.convertToBlob({ type: "image/jpeg", quality })).arrayBuffer())); if (out && out.length <= 1_000_000) return new Blob([out], { type: "image/jpeg" }); }
      return null;
    };
    const j = Math.min(1, 1280 / Math.max(img.width, img.height)), l = new OffscreenCanvas(Math.round(img.width * j), Math.round(img.height * j)); // as signed-in members see it in lists: without the mark
    l.getContext("2d")!.drawImage(img, 0, 0, l.width, l.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    g.drawImage(name, (c.width - w) / 2, (c.height - tall) / 2, w, tall);
    const [preview, look] = await Promise.all([jpeg(c), jpeg(l)]);
    if (preview && look) return { file: bytes, preview, look };
    return "The preview came out too big. Try a simpler picture.";
  } catch { return "The picture couldn't be opened. Try another one."; }
}

/** Where a wallpaper's preview without the mark is kept, next to its original in the closed bucket (supabase/functions/_shared/submission.ts, lookOf). */
export const lookOf = (file: string) => file.replace(/\.[a-z]+$/, ".look.jpg");
/** Earlier versions of a theme whose files are still up. */
async function earlierFiles(id: string): Promise<string[]> {
  const { data, error } = await client().from("theme_versions").select("file,picture").eq("theme", id).not("file", "is", null);
  if (error && !OLD.test(error.code)) throw error;
  return (data ?? []).flatMap((v) => [v.file, v.picture]).filter((x): x is string => !!x);
}

/** Files in your folder that nothing points at: left by a connection that dropped in the middle. They'd fill it up, so they go before you hand something in.
 *  Only ones over an hour old, as another of your computers may be saving a photo right now. Unsure about anything: nothing is deleted. */
async function sweep(me: string) {
  try {
    const bucket = client().storage.from("themes"), old = Date.now() - 3600_000;
    const files = ((await bucket.list(me, { limit: 100 })).data ?? []).filter((f) => Date.parse(f.created_at ?? "") < old).map((f) => `${me}/${f.name}`);
    if (!files.length) return;
    const [themes, versions, own] = await Promise.all([client().from("themes").select("file,picture").eq("owner", me), client().from("theme_versions").select("file,picture,themes!inner(owner)").eq("themes.owner", me).not("file", "is", null), client().from("profiles").select("avatar,cover").eq("id", me).maybeSingle()]);
    if (themes.error || own.error || !own.data || (versions.error && !OLD.test(versions.error.code))) return;
    const used = new Set<string | null>([...themes.data, ...(versions.data ?? [])].flatMap((t) => [t.file, t.picture]).concat(own.data.avatar, own.data.cover)), lost = files.filter((f) => !used.has(f));
    if (lost.length) await bucket.remove(lost);
  } catch { /* next time */ }
}

/** What came of a submission. `problems`: what to change, in words its maker reads. */
export type Outcome = { state: "published" | "refused" | "failed"; say: string; problems: string[]; /** a Premium ask: whether it went up Premium */ premium?: boolean };
type Submission = { id: string; kind: string; name: string; state: "checking" | "published" | "refused"; problems: string[]; created_at: string };
/**
 * Hand something in. Nothing here puts it on the Marketplace: the file goes to a closed bucket, and QloudUI's server opens it, checks it
 * and publishes it, or says why not (supabase/functions/check-submission). The same check runs here first, so most problems are
 * heard before anything is sent. `over`: one of yours that this takes the place of, which keeps its link; `note`: what's new in it.
 */
export async function submit(what: Theme | Exclude<Item, { kind: "theme" | "wallpaper" }> | { upload: Blob; name: string }, about: string, { category = "", note = "", over, premium = false }: { category?: Category | ""; note?: string; over?: Listed; /** asks for Premium: only QloudUI's account gets it, in 4K (check-submission) */ premium?: boolean } = {}): Promise<Outcome> {
  const me = useCommunity.getState().me, no = (say: string): Outcome => ({ state: "failed", say, problems: [] });
  if (!me?.name) return no("Pick a name on your Profile first, so people know who made it.");
  const tidy = (s: string) => s.trim().replace(/\s+/g, " ").slice(0, 300), line = tidy(about), news = over ? tidy(note) : "", left: string[] = [];
  let kind: string, name: string, file: Bytes, pic: Blob | null = null, look: Blob | null = null;
  if ("upload" in what) {
    const made = await wallFiles(what.upload);
    if (typeof made === "string") return no(made);
    kind = "wallpaper"; name = what.name.trim().replace(/\s+/g, " ").slice(0, 60); file = made.file; pic = made.preview; look = made.look;
  } else if ("kind" in what) { kind = what.kind; name = what.name; file = new TextEncoder().encode(JSON.stringify(what)); }
  else {
    const from = useLibrary.getState().items.find((s) => s.id === what.metadata.id)?.from; // made from someone else's: the file names theirs (format 8, remixOf)
    const p = await packTheme(from?.name && from.owner !== me.id ? settleVersion({ ...what, metadata: { ...what.metadata, remixOf: { id: from.id, name: from.name } } }) : what, true);
    if (p.lost.length) return no(`${p.lost.join(", ")} ${p.lost.length === 1 ? "isn't" : "aren't"} on this computer, so the theme can't be published whole.`);
    if (p.bad.length) return no(`${p.bad.join(", ")} couldn't be made ready to publish: ${p.bad.length === 1 ? "it's" : "they're"} too big once hidden details are taken out, or won't open. Pick a smaller picture, then submit again.`);
    if (p.total > SUBMIT_MAX) return no("With its files the theme is over 20 MB. Use smaller pictures, then submit again.");
    if (p.mine) left.push(`${p.mine} pinned app${p.mine === 1 ? "" : "s"}`);
    if (p.cuts) left.push(`${p.cuts} desktop shortcut${p.cuts === 1 ? "" : "s"}`);
    kind = "theme"; name = p.t.metadata.name; file = zipOf(p); pic = await cover(p.t);
  }
  const { checkSubmission } = await import("./submission-check");
  const first = await checkSubmission({ kind, about: line, note: news, maker: me.name, file, name, picture: pic && new Uint8Array(await pic.arrayBuffer()), look: look && new Uint8Array(await look.arrayBuffer()) });
  if (!first.ok) return { state: "refused", say: `${name} wasn't sent. Change this first:`, problems: first.problems };

  const id = crypto.randomUUID(), bucket = client().storage.from("submissions"), up: string[] = [];
  const off = (e: { message?: string }) => /bucket not found/i.test(e.message ?? "") ? "Publishing isn't switched on yet on QloudUI's server." : "It couldn't be sent. Try again.";
  await sweep(me.id);
  try {
    const old = (await bucket.list(me.id)).data?.filter((f) => Date.now() - Date.parse(f.created_at ?? "") > 600_000) ?? []; // left by a submission that was cut off: they'd count against you
    if (old.length) await bucket.remove(old.map((f) => `${me.id}/${f.name}`));
    for (const [path, body, contentType] of [[`${me.id}/${id}.bin`, new Blob([file], { type: "application/octet-stream" }), "application/octet-stream"], [`${me.id}/${id}.jpg`, pic, "image/jpeg"], [`${me.id}/${id}.look.jpg`, look, "image/jpeg"]] as const) {
      if (!body) continue;
      const { error } = await bucket.upload(path, body, { contentType, upsert: false });
      if (error) { if (up.length) await bucket.remove(up); return no(off(error)); }
      up.push(path);
    }
    const ask = () => client().functions.invoke("check-submission", { body: { id, kind, about: line, name, category: category || null, over: over?.id ?? null, note: news, ...(premium && { premium: true }) } });
    let r = await ask();
    // no answer came, or an earlier request is still at it: the same question again gets the same answer, never a second copy
    for (let n = 0; n < 10 && (r.error ? !n && !(r.error instanceof FunctionsHttpError) : r.data?.state === "checking"); n++) { if (n) await new Promise((ok) => setTimeout(ok, 8000)); r = await ask(); }
    const said = r.error instanceof FunctionsHttpError ? ((await (r.error.context as Response).json().catch(() => null)) as { error?: unknown } | null)?.error : null;
    if (typeof said === "string") { await bucket.remove(up).catch(() => {}); return no(said); }
    const got = (r.error ? {} : r.data) as { state?: string; problems?: string[]; premium?: boolean; tell?: string };
    if (got.state !== "published" && got.state !== "refused") return no(`The check is taking longer than usual, and ${name} may still go up. Look at your profile in a few minutes before you submit it again.`); // its files stay: it may be reading them
    if (got.state !== "published") return { state: "refused", say: `${name} wasn't published. Change this, then submit it again:`, problems: got.problems ?? [] };
    if (premium) { const went = got.premium === true, tell = typeof got.tell === "string" ? ` ${got.tell.slice(0, 200)}` : ""; return { state: "published", problems: [], premium: went, say: went ? `${name} is on Qloudy Verse and the Marketplace as a Premium wallpaper.` : `${name} is on Qloudy Verse and the Marketplace.${tell}` }; }
  } catch { if (up.length) await bucket.remove(up).catch(() => {}); return no(OFFLINE); }
  const without = left.length ? ` Its ${left.join(" and ")} ${left.length > 1 || !/^1 /.test(left[0]) ? "were" : "was"} left out, as with everything published.` : "";
  return { state: "published", problems: [], say: `${name} passed the check and ${over ? `has taken the place of ${over.name === name ? "the version before" : over.name}` : kind === "wallpaper" ? "is on Qloudy Verse and the Marketplace" : "is on the Marketplace"}.${without}${me.open === false ? ` Only you can see it while your profile is ${levelOf(me)}.` : me.showThemes === false ? " Only you can see it while you don't show your themes." : ""}` };
}
/** Your submissions that aren't on the Marketplace, newest first. "off": the server can't take any yet. A string says what went wrong. */
export async function mySubmissions(): Promise<Submission[] | "off" | string> {
  try {
    const { data, error } = await client().from("submissions").select("id,kind,name,state,problems,created_at").neq("state", "published").order("created_at", { ascending: false }).limit(10);
    return error ? (/^(PGRST205|42P01)$/.test(error.code) ? "off" : "Your submissions couldn't be loaded.") : (data as Submission[]);
  } catch { return OFFLINE; }
}

/** Take a theme down: its files first, so it never stays downloadable after it's gone from the list. */
export async function takeDown(t: Listed): Promise<string> {
  const failed = "It couldn't be taken down. Try again.";
  try {
    const earlier = await earlierFiles(t.id), files = [t.file, ...(t.picture ? [t.picture] : []), ...earlier, ...(t.kind === "wallpaper" ? [t.file, ...earlier.filter((f) => !f.endsWith(".cover.jpg"))].map(lookOf) : [])], pictures = files.filter((f) => f.endsWith(t.kind === "wallpaper" ? ".cover.jpg" : ".jpg")); // a wallpaper's original is a .jpg too, in the closed bucket
    if ((pictures.length && (await client().storage.from("themes").remove(pictures)).error) || (await client().storage.from("published").remove(files.filter((f) => !pictures.includes(f)))).error) return failed; // the file last: while it's listed it can be downloaded
    const { error } = await client().from("themes").delete().eq("id", t.id);
    return error ? failed : `Took down ${t.name}.`;
  } catch { return OFFLINE; }
}

/** Why a theme can be reported, as the server keeps it and as people read it. */
export const REASONS = { copied: "It copies someone's work", harmful: "It looks harmful or tries to trick people", sexual: "It has sexual content", hateful: "It's hateful or bullies someone", misleading: "It isn't what it says it is", other: "Something else" } as const;
export type Reason = keyof typeof REASONS;
export type Told = { ok: boolean; say: string };
async function sendReport(table: "reports" | "flags", row: Record<string, unknown>, sent: string, thing: string): Promise<Told> {
  const no = (say: string) => ({ ok: false, say });
  try {
    const { error } = await client().from(table).insert(row);
    if (!error) return { ok: true, say: `Reported. QloudUI will look at it.${sent && ` ${sent}`}` };
    if (error.code === "23505") return { ok: true, say: `You've already reported this ${thing}.` };
    if (/^(PGRST205|42P01)$/.test(error.code)) return no("Reporting isn't switched on yet on QloudUI's server.");
    if (/^(42501|23503)$/.test(error.code)) return no(`This ${thing} isn't there any more.`);
    return no(/report limit/.test(error.message) ? "You've sent 20 reports today. Try again tomorrow." : "The report couldn't be sent. Try again.");
  } catch { return no(OFFLINE); }
}
const NAMELESS = { ok: false, say: "Pick a name on your Profile first." };
/** Tell QloudUI about someone's theme. Its maker never learns who did. */
export const reportTheme = async (id: string, reason: Reason, note: string): Promise<Told> => (useCommunity.getState().me?.name ? sendReport("reports", { theme: id, reason, note: note.trim().slice(0, 500) }, "The maker isn't told who reported it.", "theme") : NAMELESS);
/** The same for a person's profile (migrations/20261230000000_flags.sql). */
export const reportProfile = async (id: string, reason: Reason, note: string): Promise<Told> => (useCommunity.getState().me?.name ? sendReport("flags", { person: id, reason, note: note.trim().slice(0, 500) }, "They aren't told who reported them.", "profile") : NAMELESS);
/** An answer Qloudy gave, with the message before it: the server keeps no chats, so the report has to carry both. */
export const reportAnswer = (answer: string, asked: string | undefined, reason: Reason, note: string): Promise<Told> => sendReport("flags", { answer: answer.trim().slice(0, 4000) || "(no words, only a change)", asked: asked?.trim().slice(0, 2000) || null, reason, note: note.trim().slice(0, 500) }, "", "answer");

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

/* ---------- your library: what you saved and own of QloudUI's own things (owned.ts; migrations/20261220000000_library.sql) ---------- */
/** gift: a present, or free when you took it and Premium since. Yours like something bought. */
export type Got = "free" | "premium" | "bought" | "gift";
/** What costs money, in hundredths of the currency Premium is sold in. 'theme:*' is every Premium theme without a price of its own. Null when it can't be read; nothing does on a server without the list. */
export async function pricesNow(): Promise<Record<string, number> | null> {
  try {
    const { data, error } = await client().from("paid_items").select("item, cents");
    return error ? (OLD.test(error.code) ? {} : null) : Object.fromEntries((data as { item: string; cents: number }[]).map((x) => [x.item, x.cents]));
  } catch { return null; }
}
export type Kept = { item: string; saved: boolean; got: Got | null; got_at: string | null };
/** "off": a server without libraries. Null when it can't be read. */
export async function myLibrary(): Promise<Kept[] | "off" | null> {
  try {
    const all: Kept[] = [];
    for (;;) { // the server hands over 1,000 rows at most
      const { data, error } = await client().from("library").select("item, saved, got, got_at").order("created_at", { ascending: false }).order("item").range(all.length, all.length + 999);
      if (error) return OLD.test(error.code) ? "off" : null;
      all.push(...(data as Kept[]));
      if (data.length < 1000) return all;
    }
  } catch { return null; }
}
/** Asks for a thing before downloading it. The server decides; `how` is how it's yours now. */
export async function ownItem(item: string): Promise<{ how: Got } | { off: true } | { no: "price" | "limit" | "other"; say: string }> {
  try {
    const { data, error } = await client().rpc("own_item", { thing: item });
    if (!error) return { how: data as Got };
    if (OLD.test(error.code)) return { off: true };
    if (/not paid/.test(error.message)) return { no: "price", say: "This one is paid. It's free with Qloudy Premium." };
    if (/premium limit/.test(error.message)) return { no: "limit", say: "You took 30 paid ones in the last 30 days, the most Premium gives. What you own still works." };
    return { no: "other", say: /library full/.test(error.message) ? "Your library is full: it holds 2,000 things." : "It couldn't be added to your library. Try again." };
  } catch { return { no: "other", say: OFFLINE }; }
}
/** "" when it worked, else what to say. */
export async function saveItem(item: string, keep: boolean): Promise<string> {
  try {
    const { error } = await client().rpc("save_item", { thing: item, keep });
    return !error ? "" : OLD.test(error.code) ? NOT_YET : /library full/.test(error.message) ? "Your library is full: it holds 2,000 things." : "It couldn't be saved. Try again.";
  } catch { return OFFLINE; }
}
/** Your place from the New Year countdown (supabase/migrations/20270102000000_early_birds.sql): the two presents you picked, and since when they're yours. */
export type EarlyBird = { number: number; cursor: string; theme: string; opens_at: string; given_at: string | null };
/** null: you didn't sign up there, or this server doesn't have it. Asking also hands the presents over when their time has come. */
export async function myEarlyBird(): Promise<EarlyBird | null> {
  try { const { data, error } = await client().rpc("my_early_bird"); return error ? null : (data as EarlyBird | null); } catch { return null; }
}
/** Pick your two presents, or change them until they open. `opens`: midnight where you are. A string says why not. */
export async function joinEarly(cursor: string, theme: string, opens: string): Promise<EarlyBird | string> {
  try {
    const { data, error } = await client().rpc("join_early", { cursor, theme, opens });
    return !error ? (data as EarlyBird) : /too late/.test(error.message) ? "The countdown is over, so nobody can sign up for presents any more." : OLD.test(error.code) ? NOT_YET : "That didn't go through. Try again.";
  } catch { return OFFLINE; }
}
/** Like a picture or take it back (supabase/migrations/20261222000000_likes.sql): its likes now, or what to say. */
export async function likeItem(item: string, keep: boolean): Promise<number | string> {
  try {
    const { data, error } = await client().rpc("like_item", { thing: item, keep });
    return !error ? (data as number) : OLD.test(error.code) ? NOT_YET : "Your like didn't get through. Try again.";
  } catch { return OFFLINE; }
}
/** What you liked, newest first (only your own likes can be read). null when they can't be read. */
export async function myLikes(): Promise<string[] | null> {
  try { const { data, error } = await client().from("likes").select("item").order("created_at", { ascending: false }).limit(1000); return error ? null : data.map((r: { item: string }) => r.item); } catch { return null; } // shortcut: the newest 1,000; pages when someone likes more
}
export async function iLike(item: string): Promise<boolean> {
  try { return !!(await client().from("likes").select("item").eq("item", item).maybeSingle()).data; } catch { return false; }
}
/** A wallpaper from the closed bucket: free or paid is the 4K file, which opens only for who owns it. mid is the large preview, for any account. */
export async function wallFile(id: string, of: "free" | "paid" | "mid"): Promise<Blob | null> {
  try { return (await client().storage.from("walls").download(`${of}/${id}.webp`)).data; } catch { return null; }
}
/** What other people published that you saved, or downloaded while signed in. A string says why it didn't work. */
export async function communityOf(what: "saves" | "installs"): Promise<Listed[] | string> {
  try {
    const { data, error } = await client().from(what).select(`created_at, theme:themes(${COLUMNS})`).order("created_at", { ascending: false }).limit(200); // shortcut: the newest 200; load more when someone has that many
    if (error) return OLD.test(error.code) ? [] : "The list couldn't be loaded.";
    return (data as unknown as { theme: Listed | null }[]).flatMap((x) => (x.theme ? [x.theme] : []));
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
    const add = () => client().from("reviews").insert({ theme: id, ...row });
    let { error } = was.error || was.data.length ? was : await add();
    if (error?.code === "42501" && !(await client().from("installs").insert({ theme: id })).error) ({ error } = await add()); // you got it before you signed in, so it wasn't counted
    if (!error) return "";
    return /review limit/.test(error.message) ? "You've written 20 reviews today. Try again tomorrow." : OLD.test(error.code) ? NOT_YET : error.code === "42501" ? "Get it first, then review it." : "Your review couldn't be saved. Try again.";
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

/* ---------- paying for Qloudy Premium: pay.ts here, supabase/functions/_shared/pay.ts on the server ---------- */
/** What the server says went wrong, in its own words. "" when it gave none. */
async function saidBy(error: unknown): Promise<string> {
  const said = error instanceof FunctionsHttpError ? ((await (error.context as Response).json().catch(() => null)) as { error?: unknown } | null)?.error : null;
  return typeof said === "string" ? said.slice(0, 200) : "";
}
/** What Premium costs, in hundredths of `currency`. test: Stripe's play money. */
export type Plan = { cents: number; currency: string; every: string; vat: boolean; test: boolean };
/** Null while buying isn't open. shortcut: no answer counts as not open, as a browser can't tell a function that isn't deployed from no connection. premium.ts asks again a minute later. */
export async function planNow(): Promise<Plan | null> {
  try {
    const plan = ((await client().functions.invoke("pay", { body: { job: "plan" } })).data as { plan?: Plan | null } | null)?.plan;
    return plan && plan.cents > 0 && /^[a-z]{3}$/.test(plan.currency) ? plan : null;
  } catch { return null; }
}
/** The address of Stripe's page to pay on, for Premium or for one `item`, or to change the card, or what to say instead. Only Stripe's own pages, whatever the server answers. Paying needs the box ticked first (subscribe.tsx, verse.js): that's what `agreed` says. */
export async function payPage(job: "start" | "buy" | "manage", back?: string, item?: string): Promise<{ url: string } | { say: string }> {
  try {
    const { data, error } = await client().functions.invoke("pay", { body: { job, back, item, agreed: job !== "manage" || undefined } }), url = (data as { url?: unknown } | null)?.url;
    if (error) return { say: (await saidBy(error)) || (error instanceof FunctionsHttpError ? "Stripe's page couldn't be opened. Nothing was charged. Try again." : OFFLINE) };
    return typeof url === "string" && /^https:\/\/[a-z]+\.stripe\.com\//.test(url) ? { url } : { say: "Stripe's page couldn't be opened. Nothing was charged. Try again." };
  } catch { return { say: OFFLINE }; }
}
/** What you do with your own subscription, without leaving the app: stop it at the end of what's paid, keep it after all, take your money back in the first 14 days, or say why you stopped. how: the Premium things you pay for and keep then, and the amount you were shown. at: when a withdrawal was written down, back: whether the money is on its way already, cents and currency: how much, keep: what they paid for instead, all as the server did it. on, paid_to: how it stands after a cancel or a keep. */
export const changePremium = (job: "cancel" | "keep" | "withdraw" | "why", why?: string, how?: { keep: string[]; cents: number }) => payJob<{ ok: true; at?: string; back?: boolean; cents?: number; currency?: string; keep?: string[]; on?: boolean; paid_to?: string }>({ job, why, ...how });
/** What taking your money back comes to, before you do: what you paid, the days you had and what they cost, and the Premium things you took, each with its price. done: you withdrew already. */
export type MoneyBack = { paid: number; currency: string; days: number; cost: number; items: { item: string; cents: number | null }[] };
export const moneyBack = () => payJob<MoneyBack | { done: true }>({ job: "back" });
async function payJob<T extends object>(body: object): Promise<T | { say: string }> {
  try {
    const { data, error } = await client().functions.invoke("pay", { body });
    if (error) return { say: (await saidBy(error)) || (error instanceof FunctionsHttpError ? "That didn't work. Try again in a moment." : OFFLINE) };
    return (data as { ok?: unknown } | null)?.ok === true ? data as T : { say: "That didn't work. Try again in a moment." };
  } catch { return { say: OFFLINE }; }
}
/** paid_to: the end of the month or year that's paid. status: in Stripe's words. every: how long one payment lasts, created_at: since when; both missing on a server without migrations/20261231000000_pass.sql. before: they had one that ended, so this one is a welcome back. */
export type Subscription = { status: string; paid_to: string; renews: boolean; every?: "month" | "year" | null; created_at?: string; before?: boolean };
/** Stripe still charges for it, or will try to, and Premium is on. */
export const LIVE = new Set(["active", "trialing", "past_due"]);
/** The one you pay for, or else your newest. Null when there's none, false when it can't be read. A second one paid by mistake and cancelled can have the later date, so the date alone doesn't tell. */
export async function mySubscription(): Promise<Subscription | null | false> {
  const read = (cols: string) => client().from("subscriptions").select(cols).order("paid_to", { ascending: false });
  try {
    let r = await read("status, paid_to, renews, every, created_at");
    if (r.error?.code === "42703") r = await read("status, paid_to, renews"); // no such column yet
    if (r.error) return false;
    const all = r.data as unknown as Subscription[];
    const live = all.find((s) => LIVE.has(s.status));
    return live ? { ...live, before: all.some((s) => s.status === "canceled" && (s.created_at ?? "") < (live.created_at ?? "")) } : all[0] ?? null;
  } catch { return false; }
}
/** What you used of Premium in the last month: messages (of 200) and paid wallpapers (of 30). ready: in the first 14 days, how many messages there are for you so far. Null when it can't be read. */
export async function premiumUsed(): Promise<{ messages: number; wallpapers: number; ready?: number } | null> {
  try {
    const u = (await client().rpc("premium_used")).data as { messages?: unknown; wallpapers?: unknown; ready?: unknown } | null;
    return typeof u?.messages === "number" && typeof u.wallpapers === "number" ? { messages: u.messages, wallpapers: u.wallpapers, ...(typeof u.ready === "number" && { ready: u.ready }) } : null;
  } catch { return null; }
}
/** Asks the server again who you are, such as whether Premium is on by now. */
export async function readMe() {
  const user = (await client().auth.getSession()).data.session?.user;
  if (user) await load(user);
}

/** Delete the account and everything published with it, on the server. Your themes on this computer stay. */
export async function deleteAccount(): Promise<string> {
  try {
    const { error } = await client().functions.invoke("delete-account", { method: "POST" });
    if (error) return /^Your subscription/.test(await saidBy(error)) ? "Your Premium subscription couldn't be cancelled, so nothing was deleted. Try again in a moment." : "Your account couldn't be deleted. Try again.";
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

/** Count a download once for each account, and only for the number on its page: it worked whether or not the server counted it. */
export async function countInstall(t: Pick<Listed, "id" | "owner">) {
  const me = useCommunity.getState().me;
  if (me?.name && me.id !== t.owner) await client().from("installs").insert({ theme: t.id }).then(() => {}, () => {});
}
/** The file of something published, for who is signed in: its bucket is closed. Null when the server doesn't give it or it's over `most` bytes; throws when there's no answer. */
export async function publishedFile(t: Pick<Listed, "file">, most: number): Promise<Bytes | null> {
  const { data, error } = await client().storage.from("published").download(t.file);
  if (error && error.status === undefined) throw error;
  return data && data.size <= most ? new Uint8Array(await data.arrayBuffer()) : null;
}
/** Download a published theme into your themes. It's a stranger's file, so it goes through every check, and its pins never come along. */
export async function install(t: Listed): Promise<{ ok: true; id: string; say: string } | { ok: false; say: string }> {
  const failed = { ok: false as const, say: "The theme couldn't be downloaded. Try again." };
  try {
    const b = await publishedFile(t, PUBLISH_MAX);
    if (!b) return failed;
    if (t.sha256 && hex(await crypto.subtle.digest("SHA-256", b)) !== t.sha256) return { ok: false, say: `${t.name} isn't the file QloudUI checked, so it wasn't added.` };
    const r = await keepBundle(b, `${t.name}.crackedui`, { id: t.id, owner: t.owner, by: t.profiles?.username ? `@${t.profiles.username}` : t.profiles?.name ?? "someone" });
    if (r.ok) await countInstall(t);
    return r;
  } catch { return { ok: false, say: OFFLINE }; }
}
