import { checkCode, client, connected, countInstall, myEarlyBird, fileUrl, lookOf, publishedFile, reportTheme, submit, takeDown, themeOf, wallFiles, REASONS, type Listed, type Reason, iLike, likeItem, myLikes, profileOf, nearestUsername, saveProfile, setPicture, setPrivacy, BIO_MAX, USERNAME, sendCode, signInWith, signOut, startCommunity, useCommunity, wallFile, listThemes, myRewards, community, type Profile } from "../community";
import { boughtOn, buyOne, getPremium, premiumOn } from "../pay";
import { cash, loadPlan, perMonth, usePlan } from "../premium";
import { isPremiumCursor } from "../schema/catalogue";
import { CANCELLED, GET_PREMIUM, keepItem, loadOwned, lookKey, mayTake, offerOf, postKey, signedIn, useGate, useOwned, wallKey, WANTED } from "../owned";
import { PREMIUM_POSTER } from "../../supabase/functions/_shared/submission";
import { ALL, type Category } from "../market-facts";
import { encode } from "uqr";
import { badgesOf, EARLY } from "../badges";
import { levelOf, type Level } from "../me";
import { linksOf, readLink, SITES, type Links, type SiteId } from "../profile-links";
import { saveWall, type Shape, type Wall } from "../wall-library";

/* The account side of Qloudy Verse (scripts/verse.mjs, verse/verse.js), built by `npm run verse`. The same sign-in, library and closed bucket as the app's, without React. */

const GOOGLE = `<svg aria-hidden="true" viewBox="0 0 48 48" width="16" height="16"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 32 15.1l5.7-5.7A20 20 0 1 0 44 24c0-1.200-.1-2.400-.4-3.500z"/><path fill="#FF3D00" d="m6.300 14.700 6.600 4.800A12 12 0 0 1 32 15.100l5.700-5.700A20 20 0 0 0 6.300 14.700z"/><path fill="#4CAF50" d="M24 44c5.200 0 9.900-2 13.400-5.200l-6.200-5.200A12 12 0 0 1 12.700 28l-6.500 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.600 20.500H24v8h11.300a12 12 0 0 1-4.100 5.600l6.200 5.200C37 39.200 44 34 44 24c0-1.200-.1-2.400-.4-3.500z"/></svg>`;
let box: HTMLDialogElement | null = null;
/** The question that downloading and saving ask (owned.ts, signedIn), as a dialog on this page. */
function ask(what: string) {
  const d = (box = document.createElement("dialog"));
  d.className = "gate"; d.setAttribute("aria-labelledby", "gate-h");
  d.innerHTML = `<div class="gate-top"><h2 id="gate-h">Sign in to continue</h2><button type="button" class="x" aria-label="Close">×</button></div>
    <p></p><button type="button" class="btn quiet wide" data-by="google">${GOOGLE} Continue with Google</button><button type="button" class="btn quiet wide" data-by="discord">Continue with Discord</button>
    <form><label for="gate-mail">Or get a 6-digit code by email</label><div><input id="gate-mail" type="email" required autocomplete="email" maxlength="254" placeholder="you@example.com"><button class="btn">Send code</button></div></form>
    <p class="said" role="status"></p><p class="fine">Your email is only for signing in, and nobody else sees it.${import.meta.env.VITE_LEGAL_DATE ? ` By signing in you agree to the <a href="/terms/" target="_blank">terms of use</a> and say you're at least 16. The <a href="/privacy/" target="_blank">privacy policy</a> says what we keep.` : ""}</p>`;
  const $ = <T extends HTMLElement>(s: string) => d.querySelector<T>(s)!, say = (s: string) => { $(".said").textContent = s; }, form = $<HTMLFormElement>("form"), input = $<HTMLInputElement>("input"), go = $<HTMLButtonElement>("form .btn");
  $("p").textContent = what === GET_PREMIUM ? "Premium goes on your QloudUI account. The account is free. Paying comes after, on Stripe's page." : `To ${what}, sign in or create your QloudUI account. Membership is free, with no payment details. Members see every picture without the mark, and originals download at full resolution and stay in your library on Qloudy Verse and in the QloudUI app.`;
  let mail = "";
  form.onsubmit = async (e) => {
    e.preventDefault(); go.disabled = true; say("");
    if (mail) say(await checkCode(mail, input.value));
    else {
      const r = await sendCode(input.value, form); say(r.say);
      if (r.ok) { mail = input.value; $("label").textContent = "The 6-digit code"; Object.assign(input, { type: "text", inputMode: "numeric", autocomplete: "one-time-code", maxLength: 6, placeholder: "123456", value: "" }); go.textContent = "Sign in"; input.focus(); }
    }
    go.disabled = false;
  };
  for (const b of d.querySelectorAll<HTMLButtonElement>("[data-by]")) b.onclick = async () => { b.disabled = true; say(await signInWith(b.dataset.by as "google")); b.disabled = false; };
  $(".x").onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
  const stop = useCommunity.subscribe((s) => { if (s.me) d.close(); }); // signed in: what was pressed goes on
  d.onclose = () => { stop(); d.remove(); if (box === d) { box = null; const { done } = useGate.getState(); useGate.setState({ what: "", done: null }); done?.(!!useCommunity.getState().me); } };
  document.body.append(d); d.showModal();
}

type Page = { say: (s: string) => void; save: HTMLButtonElement; like: HTMLButtonElement; /** how many likes it has now */ count: (n: number) => void; /** the large preview came */ large: (url: string) => void };
const NO_SERVER = "That needs QloudUI's server, and this copy isn't set up with it.";
let gated = false;
/** Sign-in questions on this page come up as the dialog above. */
const gate = () => { if (!gated) { gated = true; clean(); useGate.subscribe((s, was) => { if (s.done && s.done !== was.done) { box?.remove(); ask(s.what); } }); } };
export function open(w: Wall, { say, save, like, count, large }: Page) {
  gate();
  const key = wallKey(w.id);
  let shown = false, liked = false;
  const show = () => {
    const kept = !!useOwned.getState().kept[key]?.saved;
    save.setAttribute("aria-pressed", String(kept)); if (!save.disabled) save.textContent = kept ? "Saved" : "Save";
    like.setAttribute("aria-pressed", String(liked));
  };
  const here = () => {
    if (!useCommunity.getState().me) return;
    const back = !useGate.getState().done && sessionStorage.getItem(WANTED); // back from Google's page, which forgot what was pressed
    if (back) { sessionStorage.removeItem(WANTED); say(`You're signed in. Now you can ${back}. Press it again.`); }
    void loadOwned();
    if (shown) return;
    shown = true;
    void iLike(key).then((on) => { liked = on; show(); });
    void cleanOf(w.id, () => wallFile(w.id, "mid")).then((url) => { if (url) large(url); else shown = false; }); // without the name on it
  };
  useCommunity.subscribe(here); useOwned.subscribe(show);
  startCommunity(); here();
  return {
    show,
    /** Back from Google's or Discord's page: says so when that didn't sign anyone in. */
    back: async () => { if (!(await client().auth.getSession()).data.session) say("The sign-in didn't go through. Press the button again to retry, or use the email code."); },
    download: (shape: Shape, as: "picture" | "gif" | "video", tell: (part: number) => void) => saveWall(w, shape, undefined, as === "picture", as === "video" ? tell : undefined),
    save: () => (connected() ? keepItem(w.name, key, !useOwned.getState().kept[key]?.saved) : NO_SERVER),
    like: async () => {
      if (!connected()) return NO_SERVER;
      const visitor = !useCommunity.getState().me;
      if (!(await signedIn(`like ${w.name}`))) return "Liking takes a free account.";
      const on = visitor || !liked, n = await likeItem(key, on); // who signed in to like it never takes an older like back
      if (typeof n === "string") return n;
      liked = on; count(n);
      return on ? "Liked. It counts for this week's ranking." : "Your like is off again.";
    },
  };
}

/** Your profile in Qloudy Verse (verse/verse.js, the you/ page): who you are, and the pictures you downloaded, saved and liked. tell gets
 * "loading" until the account is known, null when nobody is signed in. The rest of your profile is edited in QloudUI (/app/#/profile). */
/** A profile card, the same one the app shows (desktop/src/profile.tsx): read with profile_of, so a private profile gives only its card. */
export type Card = { id: string; name: string; username: string | null; joined: string; number: number | null; bio: string; links: { name: string; text: string; href: string; mark?: string }[];
  avatar: string | null; cover: string | null; /** their sky's colour, from the theme they're making (profile.tsx) */ sky?: string | null; open: boolean; level?: "Public" | "Private" | "Hidden"; premium?: boolean;
  /** earned badges, as the app works them out (desktop/src/badges.ts); empty when the profile doesn't show them */ badges: Medal[];
  /** their newest theme with a picture, as the app's desk shows it on someone's profile; only for an account, as there */ desk: { picture: string; name: string } | null };
export type Medal = { id: string; title: string; about: string; tone: string; on: string | null };
const medals = (list: ReturnType<typeof badgesOf>): Medal[] => list.filter((b) => b.earned).map(({ id, title, about, tone, on }) => ({ id, title, about, tone, on: on ?? null }));
/** The badges a visitor sees: from the facts profile_of hands out, the way the app reads them (profile.tsx, Someone). */
const shownOf = (p: Profile) => { const b = p.badges; return p.open && b ? medals(badgesOf({ joined: p.joined, profile: { ...p, number: b.early ? EARLY : null }, themes: (b.fifth ? [b.first, b.first, b.first, b.first, b.fifth] : [b.first]).flatMap((d) => (d ? [{ published_at: d }] : [])), discord: b.discord ? { since: b.discord } : null, premium: b.premium, rewards: b.rewards }, false)) : []; };
const ready = () => new Promise<void>((ok) => { if (useCommunity.getState().ready) return ok(); const stop = useCommunity.subscribe((s) => { if (s.ready) { stop(); ok(); } }); });
/** Their newest theme with a picture. Only with an account, as the Marketplace asks strangers to sign in first. */
export async function deskOf(id: string) {
  await ready();
  if (!useCommunity.getState().me) return null;
  const list = await listThemes(id).catch(() => "");
  const t = Array.isArray(list) ? list.find((x) => x.picture) : undefined;
  return t?.picture ? { picture: fileUrl(t.picture), name: t.name } : null;
}
/** The QR code for a profile's page on Qloudy Verse, as rows of dots. H: the cloud in its middle covers some. */
export const qr = (url: string) => encode(url, { ecc: "H", border: 0 }).data;
const cardOf = (id: string, p: Profile): Card => ({ id, name: p.name, username: p.username, joined: p.joined ?? p.since, number: p.number, bio: p.bio, open: p.open, badges: shownOf(p), premium: p.open && !!p.badges?.premium, desk: null,
  links: linksOf(p.links).map(({ name, text, href, mark }) => ({ name, text, href, mark })), avatar: p.avatar ? fileUrl(p.avatar) : null, cover: p.cover ? fileUrl(p.cover) : null, sky: p.sky ?? null });
/** Someone's profile as a visitor sees it, whoever is signed in, so a closed profile never shows more than its card. null: no such profile. */
export async function someone(id: string): Promise<(Card & { themes: boolean }) | null | "error"> {
  if (!connected()) return "error";
  try {
    const p = await profileOf(id, true);
    return p && { ...cardOf(id, p), desk: null, themes: p.open && p.themes }; // the desk comes after (deskOf), so a slow sign-in never holds up the card
  } catch { return "error"; }
}
export type You = Card & { downloaded: string[]; saved: string[]; liked: string[]; library: "ready" | "failed" | "loading"; likes: "ready" | "failed" | "loading"; /** your bio and links couldn't be read */ lost: boolean; /** the two presents for pre-registering, once they're yours */ presents: { theme: string; cursor: string } | null };
export function you(tell: (y: You | null | "loading") => void) {
  useGate.subscribe((s, was) => { if (s.done && s.done !== was.done) { box?.remove(); ask(s.what); } });
  let liked: string[] | null | undefined, look: Card | null = null, lost = false, presents: You["presents"] = null, who: string | null = null;
  const walls = (keep: (k: { item: string; saved: boolean }) => boolean, kept = Object.values(useOwned.getState().kept)) =>
    kept.filter((k) => k.item.startsWith("wall:") && keep(k)).sort((a, b) => (b.got_at ?? "").localeCompare(a.got_at ?? "")).map((k) => k.item.slice(5));
  const send = () => {
    const { ready, me } = useCommunity.getState(), state = useOwned.getState().state;
    if (!ready) return tell("loading");
    if (!me) return tell(null);
    const name = me.name ?? me.email.split("@")[0], level = ({ public: "Public", private: "Private", hidden: "Hidden" } as const)[levelOf(me)];
    tell({ ...(look ?? { id: me.id, name, username: null, joined: me.joined, number: null, bio: "", links: [], avatar: null, cover: null, open: me.open !== false, badges: [], desk: null }),
      name, username: me.username ?? null, joined: me.joined, lost, presents, avatar: look?.avatar ?? me.avatar ?? null, level, premium: me.premium,
      downloaded: walls((k) => offerOf(useOwned.getState(), k.item, false).is === "owned"), saved: walls((k) => k.saved), liked: (liked ?? []).filter((i) => i.startsWith("wall:")).map((i) => i.slice(5)), likes: liked === undefined ? "loading" : liked === null ? "failed" : "ready",
      library: state === "ready" || state === "off" ? "ready" : state === "failed" ? "failed" : "loading" });
  };
  const fresh = async () => {
    const me = useCommunity.getState().me;
    if (!me || me.id === who) return;
    who = me.id; liked = undefined; look = null; lost = false; presents = null; void loadOwned(); // nothing of the account before shows, even for a moment
    const [l, p, themes, rewards, early, server] = await Promise.all([myLikes(), profileOf(me.id).catch(() => undefined), listThemes(me.id).catch(() => ""), myRewards(), myEarlyBird().catch(() => null), me.discord ? community().catch(() => "") : ""]);
    const inServer = typeof server === "object" && server.member ? { since: server.joined! } : null; // Linked up, checked the way the app checks it (profile.tsx, Mine)
    if (who !== me.id) return; // signed out or in as someone else meanwhile
    liked = l; lost = p === undefined; presents = early?.given_at ? { theme: early.theme, cursor: early.cursor.replace("cursor-", "") } : null;
    const mine = Array.isArray(themes) ? themes : [], newest = mine.find((t) => t.picture);
    look = p ? { ...cardOf(me.id, p), desk: newest?.picture ? { picture: fileUrl(newest.picture), name: newest.name } : null,
      // your own badges, worked out the way the app does (profile.tsx, Mine), whether or not you show them; being in the Discord server is checked in the app
      badges: p.badges ? shownOf(p) : medals(badgesOf({ joined: me.joined, profile: p, themes: mine, discord: inServer, premium: me.premium, rewards: Array.isArray(rewards) ? rewards : [] }, false)) } : null;
    send();
  };
  useCommunity.subscribe((s) => { if (s.me && !useGate.getState().done) sessionStorage.removeItem(WANTED); if (!s.me) { who = null; liked = undefined; look = null; } void fresh(); send(); });
  useOwned.subscribe(send);
  if (!connected()) { tell(null); return { signIn: async () => NO_SERVER, signOut: async () => NO_SERVER }; }
  startCommunity(); if (useCommunity.getState().me) sessionStorage.removeItem(WANTED); void fresh(); send();
  return {
    signIn: async () => ((await signedIn("see your profile")) ? "" : ""),
    signOut: () => signOut().catch(() => "You couldn't be signed out. Check your connection and try again."),
  };
}

/* ---------- wallpapers people post: the Marketplace's rows of kind "wallpaper", published by check-submission ---------- */
export type Post = { id: string; name: string; about: string; owner: string; by: string; face: string | null; preview: string; file: string; /** its preview without the mark, in the closed bucket */ look: string; kind: "wallpaper"; picture: string; /** when it was posted */ on: string; /** Premium: its original is paid */ paid: boolean };
const postOf = (t: Listed): Post => ({ id: t.id, name: t.name, about: t.about, owner: t.owner, by: t.profiles?.name ?? "", face: t.profiles?.avatar ? fileUrl(t.profiles.avatar) : null, preview: fileUrl(t.picture!), file: t.file, look: lookOf(t.file), kind: "wallpaper", picture: t.picture!, on: t.published_at, paid: !!t.paid });
/** The newest ones, everyone's or one person's. A string says what went wrong. */
export async function posts(owner?: string): Promise<Post[] | string> {
  startCommunity();
  const r = await listThemes(owner, [], { ...ALL, part: "wallpaper" });
  return typeof r === "string" ? r : r.filter((t) => t.kind === "wallpaper" && t.picture).map(postOf);
}
/** One of them, for its page. null: taken down, or never there. */
export async function post(id: string): Promise<Post | null | string> {
  startCommunity();
  const r = await themeOf(id);
  return typeof r === "string" ? r : r?.kind === "wallpaper" && r.picture ? postOf(r) : null;
}
const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "wallpaper";
/** Its original, for who is signed in: the closed bucket gives it only to an account. */
export async function original(p: Post): Promise<string> {
  gate();
  if (!connected()) return NO_SERVER;
  if (!(await signedIn(`download ${p.name}`))) return CANCELLED;
  if (p.paid && useCommunity.getState().me?.id !== p.owner) { const no = await mayTake(p.name, postKey(p.id), true); if (no) return no; } // Premium takes it; without, it waits for its price. Its poster always has it
  try {
    const b = await publishedFile(p, 25_000_000);
    if (!b) return "The original couldn't be downloaded. Try again.";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([b])); a.download = `${slugOf(p.name)}${p.file.slice(p.file.lastIndexOf("."))}`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    void countInstall(p);
    return `Downloaded ${p.name}.`;
  } catch { return "Check your connection, then try again."; }
}
/** Before a cursor pack's files are made: "" when they may be, else what to say. */
export async function take(name: string, id: string) { gate(); return mayTake(name, lookKey(id), isPremiumCursor(id)); }
/** Back from Google's or Discord's page on a cursor pack's page: what to say. */
export async function wanted() {
  gate();
  if (!(await client().auth.getSession()).data.session) return "The sign-in didn't go through. Press the button again to retry, or use the email code.";
  const what = sessionStorage.getItem(WANTED); sessionStorage.removeItem(WANTED);
  return what ? `You're signed in. Now you can ${what}. Press it again.` : "You're signed in.";
}
/* ---------- Qloudy Premium (../pay.ts) ---------- */
export { boughtOn, premiumOn };
/** price: "" while buying isn't open. one: what `key` costs on its own, "" when it isn't sold that way. member: what comes with Premium is theirs to take now; so is `key`, once it's theirs, such as a present. */
export async function premium(key?: string): Promise<{ price: string; one: string; member: boolean; name: string }> {
  gate(); startCommunity();
  await Promise.all([ready(), loadPlan()]);
  if (key) await (lists = lists.then(loadOwned));
  const { plan } = usePlan.getState(), end = plan ? `, ${plan.vat ? "tax included" : "plus tax"}${plan.test ? " (a test: no real money moves)" : ""}` : "", offer = key ? offerOf(useOwned.getState(), key, false, true) : null;
  return { price: plan ? perMonth(plan) + end : "", one: plan && offer?.cents ? cash(offer.cents) + end : "", member: (!!plan && !!useCommunity.getState().me?.premium) || offer?.is === "owned", name: useCommunity.getState().me?.name ?? "" };
}
/** The library is read one time after the other: a later one makes the one before it give up (owned.ts, turn). */
let lists: Promise<unknown> = Promise.resolve();
/** What needs no price for them: everything with Premium, and by name what's theirs already. */
export async function theirs(): Promise<{ member: boolean; owned: string[] }> {
  startCommunity(); await Promise.all([ready(), loadPlan(), lists]);
  if (useOwned.getState().state !== "ready") await (lists = lists.then(loadOwned));
  const s = useOwned.getState();
  return { member: !!usePlan.getState().plan && !!useCommunity.getState().me?.premium, owned: Object.keys(s.kept).filter((k) => offerOf(s, k, false, true).is === "owned") };
}
/** Subscribe, and come back to this page. Returns what to say. */
export async function buy(name: string, what?: string) { gate(); return getPremium(name, what, location.pathname + location.search); }
/** This one thing on its own, and come back to this page. */
export async function buyThis(name: string, key: string) { gate(); return buyOne(name, key, location.pathname + location.search); }
/** The large preview without the mark, for who has an account. */
export const clear = (id: string) => cleanOf(id, () => wallFile(id, "mid"));
/** A Premium wallpaper, for a member: the original, or its GIF. */
export async function takePremium(w: Wall, shape: Shape, still: boolean) { gate(); return saveWall(w, shape, undefined, still); }
/** The sign-in question on its own, from the label on a marked preview. */
export async function join() { gate(); return signedIn("see every picture without the mark"); }
/** Is this one yours? Then its page offers to delete it. */
export async function mine(p: Post) { await ready(); return useCommunity.getState().me?.id === p.owner; }
/** Delete one of yours, after asking: it leaves Qloudy Verse and the Marketplace for everyone. True when it's gone. */
export function remove(p: Post, said: (s: string) => void): Promise<boolean> {
  gate();
  const d = document.createElement("dialog");
  d.className = "gate"; d.setAttribute("aria-labelledby", "remove-h");
  d.innerHTML = `<div class="gate-top"><h2 id="remove-h"></h2><button type="button" class="x" aria-label="Close">×</button></div><p>It comes off Qloudy Verse and the Marketplace for everyone, with its likes and downloads. This can't be undone.</p><div class="choose"><button type="button" class="btn quiet" data-no>Keep it</button><button type="button" class="btn danger" data-yes>Delete</button></div>`;
  d.querySelector("h2")!.textContent = `Delete ${p.name}?`;
  let busy = false;
  d.oncancel = (e) => { if (busy) e.preventDefault(); }; // Esc while it's being deleted: it goes on, and says how it went
  return new Promise((done) => {
    d.querySelector<HTMLButtonElement>(".x")!.onclick = d.querySelector<HTMLButtonElement>("[data-no]")!.onclick = () => d.close();
    d.onclose = () => { d.remove(); done(false); };
    d.querySelector<HTMLButtonElement>("[data-yes]")!.onclick = async () => {
      busy = true; d.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      const r = await takeDown({ id: p.id, name: p.name, kind: "wallpaper", file: p.file, picture: p.picture } as Listed);
      d.onclose = () => d.remove(); d.close(); said(r === `Took down ${p.name}.` ? `Deleted ${p.name}.` : r); done(r === `Took down ${p.name}.`);
    };
    document.body.append(d); d.showModal(); d.querySelector<HTMLButtonElement>("[data-no]")!.focus();
  });
}
const got = new Map<string, Promise<string | null>>(); // shortcut: kept for the whole visit, about 70 KB each; let old ones go if people start browsing hundreds
/** A picture without the mark, once per visit. null: it can't be had, and the next try asks again. */
function cleanOf(key: string, load: () => Promise<Blob | null>) {
  let p = got.get(key);
  if (!p) { p = load().then((b) => (b ? URL.createObjectURL(b) : null), () => null); got.set(key, p); void p.then((u) => { if (!u) got.delete(key); }); }
  return p;
}
let cleaning = false;
/** Signed in, every picture shows without the mark: ours from the closed bucket's 1280-wide copies, posted ones from their clean preview. Each when it comes near the screen. */
export function clean() {
  if (cleaning) return;
  cleaning = true; startCommunity();
  const swap = async (img: HTMLImageElement) => {
    const ours = /\/library\/small\/([a-z0-9-]+)\.webp$/.exec(img.getAttribute("src") ?? ""), look = img.dataset.look;
    const url = ours ? await cleanOf(ours[1], () => wallFile(ours[1], "mid")) : look ? await cleanOf(look, async () => (await client().storage.from("published").download(look)).data) : null;
    img.dataset.clean = ""; // tried once a visit: a failed one keeps the marked picture, and isn't asked for again each time its tile is redrawn
    if (!url || !useCommunity.getState().me) return;
    img.src = url; const frame = img.closest(".frame"); frame?.querySelector(".tag")?.remove(); frame?.classList.add("clean"); // .clean: no marked cut-out on top (verse.js, profile pictures)
  };
  const near = new IntersectionObserver((seen) => { for (const e of seen) if (e.isIntersecting) { near.unobserve(e.target); void swap(e.target as HTMLImageElement); } }, { rootMargin: "600px" });
  // the large picture on a picture's page is open()'s, which also sets its moving scene
  const watch = (root: ParentNode) => root.querySelectorAll<HTMLImageElement>('img[src*="/library/small/"]:not(.frame.big img), img[data-look]').forEach((i) => { if (!("clean" in i.dataset)) near.observe(i); });
  let on = false;
  const start = () => {
    if (on || !useCommunity.getState().me) return;
    on = true; watch(document);
    new MutationObserver((all) => { for (const m of all) for (const n of m.type === "attributes" ? [m.target] : m.addedNodes) if (n instanceof Element) watch(n.parentElement ?? n); }).observe(document.body, { childList: true, subtree: true, attributeFilter: ["data-look"] });
  };
  useCommunity.subscribe(start); start();
}
/** Tell QloudUI about one. Its poster never learns who did. */
export function report(p: Post, said: (s: string) => void) {
  gate();
  const d = document.createElement("dialog");
  d.className = "gate"; d.setAttribute("aria-labelledby", "report-h");
  d.innerHTML = `<div class="gate-top"><h2 id="report-h">Report this wallpaper</h2><button type="button" class="x" aria-label="Close">×</button></div><form><fieldset><legend>What's wrong with it?</legend></fieldset><button class="btn wide">Send report</button></form><p class="fine">QloudUI looks at every report. The poster isn't told who sent it.</p>`;
  const set = d.querySelector("fieldset")!;
  for (const [v, text] of Object.entries(REASONS)) { const l = document.createElement("label"), i = document.createElement("input"); Object.assign(i, { type: "radio", name: "why", value: v, required: true }); l.append(i, " ", text); set.append(l); }
  d.querySelector<HTMLButtonElement>(".x")!.onclick = () => d.close();
  d.onclose = () => d.remove();
  d.querySelector("form")!.onsubmit = async (e) => {
    e.preventDefault();
    const why = new FormData(e.target as HTMLFormElement).get("why") as Reason;
    d.close();
    if (!(await signedIn(`report ${p.name}`))) return said("Reporting takes a free account.");
    said((await reportTheme(p.id, why, "")).say);
  };
  document.body.append(d); d.showModal();
}
/** The Post a wallpaper page: the picture goes through the same check as everything on the Marketplace. */
export function poster(f: { form: HTMLFormElement; look: HTMLImageElement; say: (s: string, problems?: string[]) => void; busy: (on: boolean) => void; /** whether this account may ask for Premium: only QloudUI's, for now */ premium?: (may: boolean) => void }) {
  gate(); startCommunity();
  if (f.premium) { const may = () => f.premium!(useCommunity.getState().me?.id === PREMIUM_POSTER); may(); useCommunity.subscribe(may); } // the server decides all the same
  const input = f.form.elements.namedItem("picture") as HTMLInputElement;
  let chosen: Blob | null = null;
  const pick = async (b: Blob | undefined) => {
    chosen = null; f.look.parentElement!.hidden = true;
    if (!b) return;
    f.say("Getting it ready…");
    const made = await wallFiles(b);
    if (typeof made === "string") return f.say(made);
    chosen = b; f.look.src = URL.createObjectURL(made.preview); f.look.parentElement!.hidden = false; f.say("");
    const name = f.form.elements.namedItem("name") as HTMLInputElement;
    if (!name.value && b instanceof File) name.value = b.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").slice(0, 60);
  };
  input.onchange = () => void pick(input.files?.[0]);
  f.form.onsubmit = async (e) => {
    e.preventDefault();
    if (!chosen) return f.say("Choose a picture first.");
    if (!connected()) return f.say(NO_SERVER);
    if (!(await signedIn("post a wallpaper"))) return f.say("Posting takes a free QloudUI account.");
    const d = new FormData(f.form);
    f.busy(true); f.say("Checking it. This can take up to a minute.");
    const r = await submit({ upload: chosen, name: String(d.get("name") ?? "") }, String(d.get("about") ?? ""), { category: String(d.get("topic") ?? "") as Category, premium: d.get("tier") === "premium" && useCommunity.getState().me?.id === PREMIUM_POSTER });
    f.busy(false); f.say(r.say, r.problems);
    if (r.state === "published") { f.form.reset(); chosen = null; f.look.parentElement!.hidden = true; }
  };
}

/* ---------- editing your profile on Qloudy Verse (the you/edit/ page): the profile the app edits (profile.tsx, Editor), saved by the same calls ---------- */
const SITE_IDS: SiteId[] = ["website", ...SITES.map((x) => x.id)];
const site = (id: SiteId) => (id === "website" ? { name: "Website", at: "", mark: "" } : SITES.find((x) => x.id === id)!);
const markOf = (id: SiteId) => site(id).mark ? `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${site(id).mark}"/></svg>`
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 2.5a14 14 0 0 0 0 19 14 14 0 0 0 0-19M2.5 12h19"/></svg>';
export type Editor = { signIn: () => Promise<boolean>; discard: () => void };
/** Fills the edit page in root and saves it. Photo, cover and who sees you save as soon as they're picked, as in the app; the rest with Save. */
export function editor(f: { root: HTMLElement; state: (s: "loading" | "out" | "ready" | "error") => void; say: (s: string, ok: boolean) => void; dirty: (on: boolean) => void; busy: (on: boolean) => void; done: () => void }): Editor {
  gate(); startCommunity();
  const q = <T extends Element = HTMLElement>(sel: string) => f.root.querySelector(sel) as T;
  const name = q<HTMLInputElement>("#ed-name"), user = q<HTMLInputElement>("#ed-user"), bio = q<HTMLTextAreaElement>("#ed-bio"), userIs = q("#user-is"), on = q(".links-on"), add = q(".links-add");
  const face = q(".you-face"), sky = q(".you-sky"), levels = [...f.root.querySelectorAll<HTMLInputElement>("input[name=level]")];
  let was: { name: string; user: string; bio: string; links: Links } | null = null, links: Links = {}, who: string | null = null, asked = 0;
  const picture = (box: HTMLElement, url: string | null) => { box.querySelector(":scope > img")?.remove(); if (url) { const i = new Image(); i.alt = ""; i.decoding = "async"; i.src = url; box.prepend(i); } };
  const changed = () => !!was && (name.value !== was.name || user.value !== was.user || bio.value !== was.bio || SITE_IDS.some((id) => (links[id] ?? "") !== (was!.links[id] ?? "")));
  const show = () => {
    q(".you-who .h").textContent = name.value.trim() || "Your name";
    q(".you-at").textContent = user.value ? `@${user.value}` : "";
    q(".bio-count").textContent = `${bio.value.length} of ${BIO_MAX}`;
    f.dirty(changed());
  };
  const check = () => { // is the username free: ask once typing pauses, and only believe the answer to what's typed now
    const u = user.value, n = ++asked;
    userIs.className = "hint";
    if (!was || u === was.user) { userIs.textContent = "Yours. No one else can use it while you have it."; return; }
    if (!USERNAME.test(u)) { userIs.textContent = "Use 3 to 20 letters, digits or _."; userIs.classList.add("bad"); return; }
    userIs.textContent = "Checking…";
    setTimeout(async () => {
      if (n !== asked) return;
      const free = await nearestUsername(u).catch(() => null);
      if (n !== asked) return;
      if (free === null) userIs.textContent = "Couldn’t check if it’s free. You can still try to save it.";
      else if (free === u) { userIs.textContent = `@${u} is free.`; userIs.classList.add("ok"); }
      else {
        userIs.textContent = `@${u} isn’t available. `; userIs.classList.add("bad");
        const b = document.createElement("button"); b.type = "button"; b.className = "linkish"; b.textContent = `Use @${free}`;
        b.onclick = () => { user.value = free; check(); show(); user.focus(); }; userIs.append(b);
      }
    }, 350);
  };
  const draw = (focus?: SiteId) => { // links open one at a time, so sixteen empty boxes never greet you
    on.replaceChildren(...SITE_IDS.filter((id) => links[id] !== undefined).map((id) => {
      const li = document.createElement("li"), { name: n, at } = site(id);
      li.innerHTML = `<label class="link-field">${markOf(id)}<span class="sr">${n}</span>${at ? `<span class="at" aria-hidden="true">${at}</span>` : ""}<input type="text" maxlength="200" spellcheck="false" autocapitalize="none" autocomplete="off"></label><button type="button" class="btn quiet icon">×</button>`;
      const input = li.querySelector("input")!, x = li.querySelector("button")!;
      input.id = `link-${id}`; input.value = links[id]!; input.placeholder = id === "website" ? "https://example.com" : "yourname";
      input.oninput = () => { links[id] = input.value; li.classList.remove("bad"); show(); };
      x.setAttribute("aria-label", `Take off ${n}`); x.title = `Take off ${n}`;
      x.onclick = () => { delete links[id]; draw(); show(); add.querySelector<HTMLElement>(`[data-site="${id}"]`)?.focus(); };
      if (focus === id) requestAnimationFrame(() => input.focus());
      return li;
    }));
    add.replaceChildren(...SITE_IDS.filter((id) => links[id] === undefined).map((id) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn quiet icon"; b.dataset.site = id; b.innerHTML = markOf(id); b.setAttribute("aria-label", `Add ${site(id).name}`); b.title = `Add ${site(id).name}`;
      b.onclick = () => { links[id] = ""; draw(id); show(); };
      return b;
    }));
  };
  const fill = () => { if (!was) return; name.value = was.name; user.value = was.user; bio.value = was.bio; links = { ...was.links }; draw(); check(); show(); };
  const load = async () => {
    const { ready, me } = useCommunity.getState();
    if (!ready) return f.state("loading");
    if (!me) { who = null; was = null; f.dirty(false); return f.state("out"); }
    if (who === me.id) return;
    who = me.id; f.state("loading");
    const p = await profileOf(me.id).catch(() => null);
    if (who !== me.id) return; // signed out or in as someone else meanwhile
    if (!p) { who = null; return f.state("error"); }
    was = { name: me.name ?? p.name ?? "", user: me.username ?? "", bio: p.bio ?? "", links: { ...(p.links ?? {}) } };
    q(".user-row").hidden = !me.username; // a username comes with the first name, in the app or here
    for (const r of levels) r.checked = r.value === levelOf(me);
    picture(face, p.avatar ? fileUrl(p.avatar) : null); picture(sky, p.cover ? fileUrl(p.cover) : null);
    sky.style.removeProperty("--tint"); if (p.sky) sky.style.setProperty("--tint", p.sky); // not the last account's
    q("[data-off=avatar]").hidden = !p.avatar; q("[data-off=cover]").hidden = !p.cover;
    fill(); f.state("ready");
  };
  const pic = async (kind: "avatar" | "cover", file: File | null) => {
    const box = kind === "avatar" ? face : sky, old = box.querySelector<HTMLImageElement>(":scope > img")?.src ?? null, local = file && URL.createObjectURL(file);
    box.classList.add("busy"); if (local) picture(box, local); // shown at once, put back if the server says no
    const said = await setPicture(kind, file), ok = /is (up|off)\./.test(said);
    box.classList.remove("busy");
    if (ok) { q(`[data-off=${kind}]`).hidden = !file; if (!file) picture(box, null); } else picture(box, old);
    if (local) setTimeout(() => URL.revokeObjectURL(local), 60_000);
    f.say(said, ok);
  };
  for (const input of f.root.querySelectorAll<HTMLInputElement>("input[data-pic]")) input.onchange = () => { const file = input.files?.[0] ?? null; input.value = ""; if (file) void pic(input.dataset.pic as "avatar" | "cover", file); };
  for (const b of f.root.querySelectorAll<HTMLButtonElement>("[data-off]")) b.onclick = () => void pic(b.dataset.off as "avatar" | "cover", null);
  for (const r of levels) r.onchange = async () => {
    const me = useCommunity.getState().me; if (!me) return;
    const before = levelOf(me), said = await setPrivacy(r.value as Level), now = useCommunity.getState().me, ok = !!now && levelOf(now) === r.value;
    if (!ok) for (const x of levels) x.checked = x.value === before;
    f.say(said, ok);
  };
  name.oninput = bio.oninput = show;
  user.oninput = () => { user.value = user.value.toLowerCase().replace(/[^a-z0-9_]/g, ""); check(); show(); };
  q<HTMLFormElement>("form").onsubmit = async (e) => {
    e.preventDefault();
    const me = useCommunity.getState().me;
    if (!was || !me) return;
    const same = user.value === was.user;
    if (!name.value.trim()) { name.focus(); return f.say("Your name can’t be empty.", false); }
    if (me.username && !same && !USERNAME.test(user.value)) { user.focus(); return f.say("A username is 3 to 20 letters, digits or _.", false); }
    const keep = Object.fromEntries(Object.entries(was.links).filter(([id]) => !SITE_IDS.includes(id as SiteId))) as Links; // a site only a newer version knows stays
    for (const id of SITE_IDS) {
      const typed = links[id];
      if (!typed?.trim()) continue;
      const v = readLink(id, typed);
      if (!v) {
        const input = q<HTMLInputElement>(`#link-${id}`); input.closest("li")!.classList.add("bad"); input.focus();
        return f.say(id === "website" ? "That isn’t a website address. It should look like https://example.com." : `That isn’t ${id === "instagram" ? "an" : "a"} ${site(id).name} name. Type it as it looks after ${site(id).at}`, false);
      }
      keep[id] = v;
    }
    f.busy(true);
    const now = await profileOf(me.id).catch(() => null); // changed in the app or another tab since this opened: show that instead of saving over it
    if (now && (now.bio !== was.bio || JSON.stringify(now.links ?? {}) !== JSON.stringify(was.links))) {
      f.busy(false); was = { ...was, bio: now.bio ?? "", links: { ...(now.links ?? {}) } }; fill();
      return f.say("Your profile changed somewhere else, so it was reloaded. Make your changes again and save.", false);
    }
    f.busy(false);
    const line = bio.value.trim().replace(/\s+/g, " ").slice(0, BIO_MAX), moved = SITE_IDS.some((id) => keep[id] !== was!.links[id]);
    f.busy(true);
    const r = await saveProfile(name.value, { ...(line !== was.bio && { bio: line }), ...(moved && { links: keep }) }, me.username && !same ? user.value : undefined);
    f.busy(false);
    if (r !== "Saved.") return f.say(r, false);
    was = { name: name.value.trim(), user: user.value, bio: line, links: keep }; fill();
    f.done();
  };
  useCommunity.subscribe(() => void load()); void load();
  return { signIn: () => signedIn("edit your profile"), discard: fill };
}
