import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Camera, Crown, Globe, ImagePlus, Lock, Palette, PenLine, QrCode as QrIcon, Trash2, UserRound, X } from "lucide-react";
import { byId } from "./modules";
import { Empty, Header } from "./pages";
import { Preview, Segmented, Switch } from "./preview";
import { useDraft } from "./theme-state";
import { badgesOf, EARLY } from "./badges";
import { Badges, day, DiscordMark } from "./badge-path";
import { Cloud } from "./cloud";
import { linksOf, readLink, SITES, type Links, type SiteId } from "./profile-links";
import { Flip, profileUrl, QrBack } from "./share";
import {
  backFromDiscord, BIO_MAX, cancelDiscord, checkCode, community, connected, deleteAccount, downloadMyData, fileUrl, linkDiscord, LINKED, listThemes, myRewards, nearestUsername, profileOf, saveProfile, sendCode,
  setName, setPicture, setPrivacy, signInWith, signOut, unlinkDiscord, useCommunity, USERNAME, type Community, type Listed, type Me, type Profile, type Reward,
} from "./community";
import { NotConnected, ThemeGrid } from "./market";
import { Face, FollowButton, FollowSaid, PeopleSky, usePeople } from "./people";

/*
 * A Profile is a patch of sky: tinted with the accent of the theme you're making (or your own cover), with that theme's desktop
 * floating in it. It turns over to a QR code (share.tsx). Under it, the people around you (people.tsx), your badges (badge-path.tsx), your showcase,
 * who can see you, and your Discord.
 * A private profile keeps the sky's clouds in front of the showcase: the server only hands others the photo, names, bio and join date.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const BRAND = "#2d6bf3";
const field = "rounded-md border border-control bg-bg px-2.5 py-1.5 text-[13px] text-ink outline-none focus:border-accent";
const box = "rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]";
const LONG = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric" });
const Said = ({ s }: { s: { text: string; n: number } }) => <p role="status" className={`text-[13px] text-ink [overflow-wrap:anywhere] ${s.text ? "mt-3" : "sr-only"}`}><span key={s.n}>{s.text}</span></p>;
const useSay = () => { const [s, set] = useState({ text: "", n: 0 }); return [s, (text: string) => set((x) => ({ text, n: x.n + 1 }))] as const; };

type Look = Pick<Profile, "bio" | "avatar" | "cover" | "links">;
const NO_LOOK: Look = { bio: "", avatar: null, cover: null, links: {} };

/** Someone's themes, by their id. */
function useThemesOf(id: string | undefined) {
  const [list, setList] = useState<Listed[] | string | null>(null);
  const load = useCallback(() => { if (!id) return; setList((l) => (Array.isArray(l) ? l : null)); void listThemes(id).then(setList); }, [id]);
  useEffect(load, [load]);
  return [list, load] as const;
}

type Desk = { screen: ReactNode; caption: string };
type Fact = [label: string, value: ReactNode];
/** The sky has depth: its clouds and the desk lean a little towards the pointer, the near ones more. The CSS transition does the smoothing. */
const DEPTH = [16, 7, 24];
function lean(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.x) / r.width - 0.5, y = (e.clientY - r.y) / r.height - 0.5, away = e.type === "pointerleave";
  e.currentTarget.querySelectorAll<HTMLElement>(".sky-cloud").forEach((c, i) => { c.style.transform = away ? "" : `translate(${x * DEPTH[i]}px, ${y * DEPTH[i] * 0.6}px)`; });
  const desk = e.currentTarget.querySelector<HTMLElement>(".desk-screen");
  if (desk) desk.style.transform = away || desk.contains(e.target as Node) ? "" : `rotateY(${-13 + x * 12}deg) rotateX(${4 - y * 10}deg)`; // on the desk itself it turns to face you
}
/**
 * Who this is: their cover (or the sky), the desk floating in it, photo, name, bio and links. The whole card turns over to a QR
 * code that opens this profile. `edit` swaps in the tools and the form, so you change things where they are.
 */
function Hero({ id, name, sky, facts, look, desk, chips, actions, edit, children }: {
  id: string | null; name: string; sky: string; facts: (Fact | false | null | undefined)[]; look: Look; desk?: Desk; chips?: ReactNode; actions?: ReactNode;
  edit?: { cover: ReactNode; photo: ReactNode }; children: ReactNode;
}) {
  const links = linksOf(look.links);
  return (
    <div style={{ "--sky": sky } as CSSProperties}>
      <Flip className="flip-wide" back={(turn) => <QrBack wide url={profileUrl(id!)} name={name} wall={look.cover && fileUrl(look.cover)} face={look.avatar && fileUrl(look.avatar)} turn={turn} />} front={(turn) => (
        <section aria-labelledby="who-h" className="profile-hero" onPointerMove={lean} onPointerLeave={lean}>
          <div className="profile-sky" data-cover={!!look.cover || undefined}>
            {look.cover ? <img key={look.cover} src={fileUrl(look.cover)} alt="" className="block size-full object-cover" /> : <><span className="sky-cloud" /><span className="sky-cloud" /><span className="sky-cloud" /></>}
            {edit && <div className="sky-tools">{edit.cover}</div>}
          </div>
          {desk && (
            <figure className="profile-desk hidden @2xl:block" data-turns={!!id || undefined} onClick={id ? turn : undefined /* a shortcut for the pointer; the QR code button does the same from the keyboard */}>
              <div className="desk-screen">{desk.screen}</div>
              <figcaption className="mt-3 truncate text-right text-[12px] text-ink-3">{desk.caption}</figcaption>
            </figure>
          )}
          <div className={`relative px-6 pb-6 ${desk ? "@2xl:pr-[calc(min(34%,300px)+56px)]" : ""}`}>
            <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
              <Face name={name} avatar={look.avatar && fileUrl(look.avatar)} className="profile-avatar" />
              {edit ? <div className="flex flex-wrap gap-2">{edit.photo}</div> : (
                <div className="ml-auto flex flex-wrap gap-2">
                  {actions}
                  {id && <button type="button" data-turn="front" className="btn btn-secondary btn-sm" onClick={turn}><QrIcon size={14} aria-hidden /> QR code</button>}
                </div>
              )}
            </div>
            <div className="mt-3">{children}</div>
            {!edit && <>
              {look.bio && <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink [overflow-wrap:anywhere]">{look.bio}</p>}
              {links.length > 0 && (
                <ul aria-label="Links" className="mt-3 flex flex-wrap gap-2">
                  {links.map((l) => (
                    <li key={l.id} className="max-w-full">
                      <a href={l.href} target="_blank" rel="noopener noreferrer nofollow ugc" onClick={outside} onAuxClick={(e) => { if (e.button === 1) outside(e); }} className="profile-chip profile-link" aria-label={`${l.name}: ${l.text}`} title={l.name}>
                        {l.mark ? <Mark d={l.mark} /> : <Globe size={14} aria-hidden />} <span className="truncate">{l.text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {chips && <div className="mt-3 flex flex-wrap gap-2">{chips}</div>}
            </>}
          </div>
          {!edit && <dl className="profile-facts">{facts.map((f) => f && <div key={f[0]}><dt>{f[0]}</dt><dd>{f[1]}</dd></div>)}</dl>}
        </section>
      )} />
    </div>
  );
}

/** In the app, a link opens in your own browser, not in a window of the app. */
const outside = (e: MouseEvent<HTMLAnchorElement>) => { if (isTauri()) { e.preventDefault(); void invoke("open_link", { url: e.currentTarget.href }).catch(() => {}); } };
const Mark = ({ d, size = 14 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor" className="shrink-0"><path d={d} /></svg>;

const Chip = ({ children, tone }: { children: ReactNode; tone?: "gold" | "discord" }) => (
  <span className="profile-chip" data-tone={tone}>{children}</span>
);

/** Sign in with Google, Discord or a code sent by email: no password to keep. */
function SignIn() {
  const note = useCommunity((s) => s.note);
  const [email, setEmail] = useState(""), [sent, setSent] = useState(false), [code, setCode] = useState(""), [busy, setBusy] = useState(false), [said, say] = useSay();
  const ask = async (e: FormEvent) => { e.preventDefault(); setBusy(true); const r = await sendCode(email); setBusy(false); say(r.say); if (r.ok) setSent(true); };
  const check = async (e: FormEvent) => { e.preventDefault(); setBusy(true); say(await checkCode(email, code)); setBusy(false); };
  const [waiting, setWaiting] = useState(""); // in the app: whose page is open in the browser
  const by = async (p: "google" | "discord") => {
    setBusy(true); say(""); if (isTauri()) setWaiting(p === "google" ? "Google" : "Discord");
    const r = await signInWith(p); if (r) say(r);
    if (!r.startsWith("Opening")) { setWaiting(""); setBusy(false); }
  };
  return (
    <section aria-labelledby="in-h" className={`${box} max-w-md`}>
      {note && <p role="status" className="mb-3 text-[13px] text-ink">{note}</p>}
      <h2 id="in-h" className="text-[14px] font-semibold text-ink">Sign in or make an account</h2>
      <p className="mt-1 text-[12px] text-ink-3">Use your Google or Discord account, or get a 6-digit code by email. Your email is only for signing in, and nobody else sees it. Your first username is made from your Google or Discord name, or the part before the @; you can change it.</p>
      {!sent && (waiting ? (
        <div className="mt-3">
          <p role="status" className="text-[13px] text-ink-2">{waiting}'s page opens in your browser. Say yes there, then come back here.</p>
          <button type="button" autoFocus className="btn btn-secondary btn-sm mt-3" onClick={() => { setWaiting(""); setBusy(false); void cancelDiscord(); }}>Cancel</button>
        </div>
      ) : (
        <div className="mt-3 grid gap-2">
          <button type="button" className="btn btn-secondary w-full justify-center" disabled={busy} onClick={() => void by("google")}>
            <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continue with Google
          </button>
          <button type="button" className="btn btn-secondary w-full justify-center" disabled={busy} onClick={() => void by("discord")}>
            <span className="text-[#5865f2]"><DiscordMark size={16} /></span> Continue with Discord
          </button>
        </div>
      ))}
      {!sent && <p className="mt-3 text-center text-[12px] text-ink-3">or</p>}
      {!sent ? (
        <form onSubmit={ask} className="mt-3 flex flex-wrap gap-2">
          <input type="email" required autoComplete="email" aria-label="Email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} className={`${field} min-w-0 flex-1`} />
          <button className="btn btn-primary" disabled={busy}>Send code</button>
        </form>
      ) : (
        <form onSubmit={check} className="mt-3 flex flex-wrap gap-2">
          <input inputMode="numeric" autoComplete="one-time-code" aria-label="6-digit code" placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className={`${field} w-32 tracking-[0.2em]`} />
          <button className="btn btn-primary" disabled={busy || code.length !== 6}>Sign in</button>
          <button type="button" className="btn btn-secondary" onClick={() => { setSent(false); setCode(""); say(""); }}>Use another email</button>
        </form>
      )}
      <Said s={said} />
    </section>
  );
}

/** The first thing a new account does on a server that doesn't make the profile for them: pick a name. */
function FirstName({ onSaved }: { onSaved: () => void }) {
  const [name, setNameText] = useState(""), [said, say] = useSay();
  const save = async (e: FormEvent) => { e.preventDefault(); const r = await setName(name); say(r); if (r === "Saved.") onSaved(); };
  return (
    <form onSubmit={save}>
      <h2 id="who-h" className="sr-only">Your profile</h2>
      <label className="block text-[12px] text-ink-2" htmlFor="me-name">Pick the name people see on the themes you publish</label>
      <div className="mt-1 flex max-w-md flex-wrap gap-2">
        <input id="me-name" type="text" value={name} onChange={(e) => setNameText(e.target.value)} maxLength={40} className={`${field} min-w-0 flex-1`} />
        <button className="btn btn-primary" disabled={!name.trim()}>Save</button>
      </div>
      <Said s={said} />
    </form>
  );
}

/** Pick or take off one picture. It's saved at once, so it has no part in the form's Save. */
function PictureTools({ kind, has, busy, run }: { kind: "avatar" | "cover"; has: boolean; busy: boolean; run: (f: File | null) => void }) {
  const file = useRef<HTMLInputElement>(null), what = kind === "avatar" ? "photo" : "cover", Icon = kind === "avatar" ? Camera : ImagePlus;
  return (
    <>
      <input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp" aria-label={`Your ${what}`} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) run(f); }} />
      <button type="button" className="btn btn-secondary btn-sm" aria-disabled={busy || undefined} onClick={() => { if (!busy) file.current?.click(); }}><Icon size={14} aria-hidden /> {has ? `Change ${what}` : `Add a ${what}`}</button>
      {has && <button type="button" className="btn btn-secondary btn-sm btn-icon" aria-disabled={busy || undefined} aria-label={`Take off your ${what}`} title={`Take off your ${what}`} onClick={() => { if (!busy) run(null); }}><Trash2 size={14} aria-hidden /></button>}
    </>
  );
}

const siteOf = (id: SiteId) => (id === "website" ? { name: "Website", at: "https://", mark: undefined } : SITES.find((s) => s.id === id)!);
const ALL: SiteId[] = ["website", ...SITES.map((s) => s.id)];

/** Name, bio and links, in one form. Links open one at a time, so eleven empty boxes never greet you. */
function Editor({ me, look, say, onDone }: { me: Me; look: Look; say: (t: string) => void; onDone: (saved: boolean) => void }) {
  const [name, setNameText] = useState(me.name ?? ""), [bio, setBio] = useState(look.bio), [links, setLinks] = useState<Links>(look.links), [busy, setBusy] = useState(false);
  const [bad, setBad] = useState<SiteId | null>(null), [fresh, setFresh] = useState<SiteId | null>(null); // fresh: the box or button that just appeared, so the keyboard follows it
  const [was] = useState(look); // what the server had when this opened: only what you changed is sent back
  const [user, setUser] = useState(me.username ?? ""), [free, setFree] = useState<string | null | undefined>(undefined); // free: the nearest one no one has; undefined while asking
  const same = user === me.username, fits = USERNAME.test(user);
  useEffect(() => { // ask once you pause, and only believe the answer to what's typed now
    setFree(undefined);
    if (same || !fits) return;
    let here = true; const t = setTimeout(() => void nearestUsername(user).then((f) => { if (here) setFree(f); }), 350);
    return () => { here = false; clearTimeout(t); };
  }, [user, same, fits]);
  const open = ALL.filter((id) => links[id] !== undefined), rest = ALL.filter((id) => links[id] === undefined);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (me.username && !same && !fits) { document.getElementById("me-user")?.focus(); return say("A username is 3 to 20 letters, digits or _."); }
    const keep = Object.fromEntries(Object.entries(was.links).filter(([id]) => !ALL.includes(id as SiteId))) as Links; // a site only a newer version knows stays
    for (const id of open) {
      if (!links[id]!.trim()) continue;
      const v = readLink(id, links[id]!);
      if (!v) { setBad(id); document.getElementById(`link-${id}`)?.focus(); return say(id === "website" ? "That isn't a website address. It should look like https://example.com." : `That isn't ${siteOf(id).name === "Instagram" ? "an" : "a"} ${siteOf(id).name} name. Type it as it looks after ${siteOf(id).at}`); }
      keep[id] = v;
    }
    const line = bio.trim().replace(/\s+/g, " ").slice(0, BIO_MAX);
    setBad(null); setBusy(true); const r = await saveProfile(name, { ...(line !== was.bio && { bio: line }), ...(ALL.some((id) => keep[id] !== was.links[id]) && { links: keep }) }, me.username && !same ? user : undefined); setBusy(false); say(r);
    if (r === "Saved.") onDone(true);
  };
  return (
    <form onSubmit={save} className="max-w-xl space-y-4">
      <h2 id="who-h" className="sr-only">{me.name}</h2>
      <label className="block text-[12px] text-ink-2">Your name on the Marketplace
        <input type="text" value={name} autoFocus onChange={(e) => setNameText(e.target.value)} maxLength={40} className={`${field} mt-1 block w-full`} />
      </label>
      {me.username && <div>
        <label htmlFor="me-user" className="block text-[12px] text-ink-2">Username</label>
        <span className={`${field} link-field mt-1 flex items-center gap-0.5 py-0`} data-bad={(!same && (!fits || (!!free && free !== user))) || undefined}>
          <span aria-hidden className="text-ink-3">@</span>
          <input id="me-user" type="text" value={user} maxLength={20} spellCheck={false} autoCapitalize="none" autoComplete="off" aria-describedby="me-user-is" aria-invalid={!fits || undefined}
            onChange={(e) => setUser(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} className="min-w-0 flex-1 bg-transparent py-1.5 text-[13px] text-ink outline-none" />
        </span>
        <p id="me-user-is" role="status" className="mt-1 min-h-[18px] text-[12px] text-ink-2">
          {same ? "Yours. No one else can use it while you have it."
            : !fits ? "Use 3 to 20 letters, digits or _."
            : free === undefined ? "Checking…"
            : free === null ? "Couldn't check if it's free. You can still try to save it."
            : free === user ? `@${user} is free.`
            : <>@{user} isn't available. <button type="button" className="text-accent underline" onClick={() => { setUser(free); document.getElementById("me-user")?.focus(); }}>Use @{free}</button></>}
        </p>
      </div>}
      <label className="block text-[12px] text-ink-2"><span className="flex justify-between">Bio <span aria-hidden className="tabular-nums text-ink-3">{bio.length} of {BIO_MAX}</span></span>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={BIO_MAX} rows={2} placeholder="What you make, or what your desk looks like" className={`${field} mt-1 block w-full resize-y`} />
      </label>
      <fieldset className="min-w-0">
        <legend className="text-[12px] text-ink-2">Where else people can find you</legend>
        {open.length > 0 && (
          <ul className="mt-1 space-y-2">
            {open.map((id) => { const s = siteOf(id); return (
              <li key={id} className="flex items-center gap-2">
                <label className={`${field} link-field flex min-w-0 flex-1 items-center gap-2 py-0`} data-bad={bad === id || undefined}>
                  {s.mark ? <Mark d={s.mark} /> : <Globe size={14} aria-hidden className="shrink-0" />}
                  <span className="sr-only">{s.name}</span>
                  {id !== "website" && <span aria-hidden className="-mr-2 shrink-0 text-ink-3">{s.at}</span>}
                  <input id={`link-${id}`} type="text" autoFocus={fresh === id} value={links[id]} maxLength={200} spellCheck={false} autoCapitalize="none" placeholder={id === "website" ? "https://example.com" : "yourname"} aria-invalid={bad === id || undefined}
                    onChange={(e) => { setLinks({ ...links, [id]: e.target.value }); if (bad === id) setBad(null); }} className="min-w-0 flex-1 bg-transparent py-1.5 text-[13px] text-ink outline-none" />
                </label>
                <button type="button" className="btn btn-ghost btn-icon shrink-0" aria-label={`Take off ${s.name}`} title={`Take off ${s.name}`} onClick={() => { const { [id]: _, ...others } = links; setLinks(others); setFresh(id); }}><X size={16} aria-hidden /></button>
              </li>
            ); })}
          </ul>
        )}
        {rest.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {rest.map((id) => { const s = siteOf(id); return (
              <button key={id} type="button" autoFocus={fresh === id} className="btn btn-secondary btn-icon" aria-label={`Add ${s.name}`} title={`Add ${s.name}`} onClick={() => { setLinks({ ...links, [id]: "" }); setFresh(id); }}>{s.mark ? <Mark d={s.mark} size={15} /> : <Globe size={15} aria-hidden />}</button>
            ); })}
          </div>
        )}
      </fieldset>
      <p className="text-[12px] text-ink-3">{me.open === false ? "Your profile is private: people see your photo, name, username and bio, but not your cover or links." : "Anyone can see all of this."} A photo or cover is saved as soon as you pick it.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={busy || !name.trim()}>{busy ? "Saving…" : "Save"}</button>
        <button type="button" className="btn btn-secondary" onClick={() => { say(""); onDone(false); }}>Cancel</button>
      </div>
    </form>
  );
}

/** Your own card: what others see, plus Edit profile. */
function MyHero({ me, profile, reload, badges: chips, facts }: { me: Me; profile: Profile | null | undefined | "error"; reload: () => Promise<boolean>; badges: ReactNode; facts: (Fact | false)[] }) {
  const draft = useDraft((s) => s.draft), [editing, setEditing] = useState(false), [busy, setBusy] = useState(false), [said, say] = useSay();
  const known = profile !== undefined && profile !== "error", look: Look = (known && profile) || NO_LOOK;
  const pen = useRef<HTMLButtonElement>(null), opened = useRef(false);
  // the form leaves when you're done: put the keyboard back on the button that opened it
  useEffect(() => { if (editing) opened.current = true; else if (opened.current) pen.current?.focus(); }, [editing]);
  // read again first: it may have changed on another computer, and the form would put the old version back
  const edit = async () => { setBusy(true); say(""); const ok = await reload(); setBusy(false); if (ok) setEditing(true); else say("Your profile couldn't be loaded. Check your connection and try again."); };
  const picture = (kind: "avatar" | "cover") => async (f: File | null) => { setBusy(true); say(f ? "Uploading…" : ""); say(await setPicture(kind, f)); setBusy(false); void reload(); };
  const bare = known && !!profile && !look.bio && !linksOf(look.links).length;
  return (
    <Hero id={me.name ? me.id : null} name={me.name ?? me.email} sky={skyOf(draft.designTokens.color.accent)} facts={facts} look={look}
      desk={{ screen: <div inert><Preview t={draft} /></div>, caption: `On your desk: ${draft.metadata.name}` }} chips={chips}
      actions={me.name && <button ref={pen} type="button" className="btn btn-secondary btn-sm" aria-disabled={busy || undefined} onClick={() => { if (!busy) void edit(); }}><PenLine size={14} aria-hidden /> Edit profile</button>}
      edit={editing ? { cover: <PictureTools kind="cover" has={!!look.cover} busy={busy} run={picture("cover")} />, photo: <PictureTools kind="avatar" has={!!look.avatar} busy={busy} run={picture("avatar")} /> } : undefined}>
      {!me.name ? <FirstName onSaved={() => void reload()} />
        : editing ? <Editor me={me} look={look} say={say} onDone={(saved) => { setEditing(false); if (saved) void reload(); }} />
        : <><h2 id="who-h" className="profile-name">{me.name}</h2>
          {me.username && <p className="profile-user">@{me.username} <button type="button" className="profile-chip profile-link" aria-label={`${me.open ? "Public" : "Private"} profile. Change who can see you`} onClick={toWhoSees}>{me.open ? <Globe size={13} aria-hidden /> : <Lock size={13} aria-hidden />} {me.open ? "Public" : "Private"}</button></p>}</>}
      <Said s={said} />
      {bare && !editing && <p className="mt-2 max-w-[60ch] text-[13px] text-ink-2">{me.username ? "Pick a username you like, and add a bio and your links, in Edit profile." : "Add a photo, a bio and your links, so people know whose desk this is."}</p>}
    </Hero>
  );
}

const toWhoSees = () => { const h = document.getElementById("sees-h"); h?.scrollIntoView?.({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); h?.focus({ preventScroll: true }); };

/** The showcase as a row of tiles, with the QloudUI cloud in front of it while it's private. It drifts off when the sky clears. */
const Gate = ({ open, big }: { open: boolean; big?: boolean }) => (
  <div aria-hidden className="gate" data-open={open || undefined} data-big={big || undefined}>
    <span className="gate-tile" /><span className="gate-tile" /><span className="gate-tile" />
    <Cloud className="gate-cloud" />
  </div>
);

/** Public or private, and whether your badges show. Saved as soon as you pick. */
function WhoSees({ me }: { me: Me }) {
  const [said, say] = useSay(), [busy, setBusy] = useState(false), open = !!me.open;
  const set = async (c: Parameters<typeof setPrivacy>[0]) => { if (busy) return; setBusy(true); say(await setPrivacy(c)); setBusy(false); };
  return (
    <section aria-labelledby="sees-h" className={box}>
      <h2 id="sees-h" tabIndex={-1} className="text-[15px] font-semibold text-ink outline-none">Who can see you</h2>
      <Gate open={open} />
      <div className="flex"><Segmented name="Who can see your profile" value={open ? "public" : "private"} onChange={(v) => void set({ open: v === "public" })} options={[{ v: "public", label: "Public", icon: Globe }, { v: "private", label: "Private", icon: Lock }]} /></div>
      <p className="mt-3 text-[13px] text-ink-2">{open ? "Everyone can see your whole profile: your cover, links and showcase, and the public people you follow or who follow you." : `People only see your photo, name, username, bio${me.showBadges ? ", badges" : ""} and the day you joined. No one new can follow you, and your themes stay off the Marketplace, until you go public. The people you follow still see that you follow them.`}</p>
      <div className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-4">
        <div>
          <p className="text-[13px] font-medium text-ink">Show my badges</p>
          <p id="badges-d" className="mt-0.5 text-[12px] text-ink-3">Also while you're private. If you have Premium or joined our Discord, people can tell from the badge.</p>
        </div>
        <Switch label="Show my badges" describedBy="badges-d" checked={!!me.showBadges} onChange={(v) => void set({ showBadges: v })} />
      </div>
      <Said s={said} />
      <Link to={`/profile?id=${me.id}&as=visitor`} className="btn btn-secondary btn-sm mt-4">See what others see</Link>
    </section>
  );
}

/**
 * The QloudUI community on Discord: connected, not connected (you never joined, or you left), or not linked yet. One button gets you
 * there: Discord says who you are, then the invite opens. `state` is what Discord itself answers; null while it's asked.
 */
function DiscordCard({ rewards, state, check }: { rewards: Reward[] | string | null; state: Community | string | null; check: () => void }) {
  const d = useCommunity((s) => s.me)!.discord, [waiting, setWaiting] = useState(false), [busy, setBusy] = useState(false), [said, say] = useSay();
  const card = useRef<HTMLElement>(null), pressed = useRef(false), inviting = useRef(false), linked = !!d;
  const there = d && state && typeof state === "object" ? state : null;
  // the button you pressed leaves when the card changes: put the keyboard on the one that took its place
  useEffect(() => { if (linked && !state) return; if (pressed.current && document.activeElement === document.body) card.current?.querySelector<HTMLElement>("button:enabled, a[href]")?.focus(); }, [waiting, busy, linked, state]);
  useEffect(() => { void backFromDiscord().then((r) => { if (r) say(r); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // in the app the invite opens by itself right after linking; a browser would block that as a pop-up, so there it's the button
  useEffect(() => {
    if (!there || !inviting.current) return;
    inviting.current = false;
    if (!there.member && there.invite) void invoke("open_link", { url: there.invite }).catch(() => {});
  }, [there]);
  // joining and leaving happen on Discord's side: look again when you come back from it
  useEffect(() => { if (!linked) return; window.addEventListener("focus", check); return () => window.removeEventListener("focus", check); }, [linked, check]);
  // the website leaves for Discord's page instead of waiting for it
  const link = async () => {
    pressed.current = true; inviting.current = isTauri(); setWaiting(isTauri()); say("");
    const r = await linkDiscord(); setWaiting(false); if (r) say(r);
    if (r !== LINKED) inviting.current = false;
  };
  const unlink = async () => {
    if (!confirm("Unlink your Discord? The QloudUI Discord can't send you new rewards until you link it again. The ones you have stay.")) return;
    pressed.current = true; setBusy(true); say(await unlinkDiscord()); setBusy(false);
  };
  const n = Array.isArray(rewards) ? rewards.length : 0;
  return (
    <section ref={card} aria-labelledby="dc-h" className="discord-card">
      <div className="flex items-center gap-3">
        <span className="discord-tile"><DiscordMark size={20} /></span>
        <h2 id="dc-h" className="text-[15px] font-semibold text-ink">Community</h2>
        <span role="status" className="ml-auto">{there && <span className="discord-state" data-on={there.member || undefined}>{there.member ? "Connected" : "Not connected"}</span>}</span>
      </div>
      <div role="status">{waiting && <p className="mt-4 text-[13px] text-ink-2">Discord's page opens in your browser. Say yes there, then come back here.</p>}</div>
      {d ? (
        <>
          <p className="mt-4 text-[14px] font-semibold text-ink [overflow-wrap:anywhere]">{d.name}{d.handle && d.handle !== d.name && <span className="ml-1.5 font-normal text-ink-3">@{d.handle}</span>}</p>
          {!state ? <p className="mt-1 text-[13px] text-ink-2">Checking with Discord…</p>
            : typeof state === "string" ? <p className="mt-1 text-[13px] text-ink-2">{state} <button type="button" className="text-accent underline" onClick={check}>Try again</button></p>
            : state.member ? (
              <p className="mt-1 text-[13px] text-ink-2">
                You've been in the QloudUI Discord since {day(state.joined!)}.{" "}
                {rewards === null ? "Looking for your rewards…"
                  : typeof rewards === "string" ? rewards
                  : n ? `${n === 1 ? "One reward" : `${n} rewards`} from it ${n === 1 ? "is" : "are"} with your badges.`
                  : "Roles and prizes you get there show up with your badges."}
              </p>
            ) : (
              <>
                <p className="mt-1 text-[13px] text-ink-2">You aren't connected with the community. {state.invite ? "Join the QloudUI Discord with this account, then come back here." : "The invite to the QloudUI Discord is coming soon."}</p>
                {state.invite && <a href={state.invite} target="_blank" rel="noopener noreferrer" onClick={outside} className="btn btn-discord mt-4"><DiscordMark size={16} /> Get connected with the community</a>}
              </>
            )}
          <div><button type="button" className="btn btn-secondary btn-sm mt-4" disabled={busy} onClick={unlink}>Unlink Discord</button></div>
        </>
      ) : waiting ? (
        <button type="button" className="btn btn-secondary btn-sm mt-4" onClick={() => { setWaiting(false); void cancelDiscord(); }}>Cancel</button>
      ) : (
        <>
          <p className="mt-3 text-[13px] text-ink-2">Join the QloudUI Discord. You get the Linked up badge, and the roles and prizes you earn there show up here.</p>
          <button type="button" className="btn btn-discord mt-4" onClick={link}><DiscordMark size={16} /> Get connected with the community</button>
          <p className="mt-3 text-[12px] text-ink-3">Discord asks for your OK first, then you get the invite. Your Discord name, ID and email are kept with your account. Other people don't see them.</p>
        </>
      )}
      <Said s={said} />
    </section>
  );
}

/** Email, premium, signing out, and your data: kept quiet, at the bottom. Deleting asks for the email typed out, so it can't happen by a slip. */
function Account() {
  const me = useCommunity((s) => s.me)!, [typed, setTyped] = useState(""), [busy, setBusy] = useState(false), [said, say] = useSay();
  const run = async (job: () => Promise<string>) => { setBusy(true); say(await job()); setBusy(false); };
  return (
    <section aria-labelledby="acct-h" className="border-t border-line pt-5">
      <h2 id="acct-h" className="text-[15px] font-semibold text-ink">Account</h2>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13px]">
        <dt className="text-ink-3">Email</dt><dd className="text-ink [overflow-wrap:anywhere]">{me.email} <span className="text-ink-3">(only you see this)</span></dd>
        <dt className="text-ink-3">Premium</dt><dd className="text-ink">{me.premium ? "Yes, Qloudy Premium is on." : "No. Qloudy Premium adds AI that makes wallpapers, icons and themes."}</dd>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => run(downloadMyData)}>Download my data</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void signOut().then(say)}>Sign out</button>
      </div>
      <p className="mt-3 text-[12px] text-ink-3">QloudUI's server holds your email, your profile (name, username, photo, cover, bio and links), what you've published, who you follow and who follows you, your rewards, whether you have premium, and, if you link it, your Discord and when you joined our server. Your themes, pictures and settings stay on this computer.</p>
      <details className="profile-danger mt-4">
        <summary className="cursor-pointer text-[13px] font-medium text-ink-2">Delete my account</summary>
        <p className="mt-2 text-[12px] text-ink-3">Removes your account, your profile, your follows and followers, your rewards and every theme you published. People who installed your themes keep their copies. To confirm, type your email.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <input aria-label="Type your email to confirm" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} className={`${field} min-w-0 flex-1`} />
          <button type="button" className="btn btn-secondary" disabled={busy || typed.trim().toLowerCase() !== me.email.toLowerCase()} onClick={() => run(deleteAccount)}>Delete my account</button>
        </div>
      </details>
      <Said s={said} />
    </section>
  );
}

/** The sky takes the accent of the theme you're making, when it's a plain colour. */
const skyOf = (accent: unknown) => (typeof accent === "string" && /^#[0-9a-f]{6}$/i.test(accent) ? accent : BRAND);

function Mine() {
  const me = useCommunity((s) => s.me)!, [list, load] = useThemesOf(me.id), people = usePeople(me.id);
  const [profile, setProfile] = useState<Profile | null | undefined | "error">(undefined), [rewards, setRewards] = useState<Reward[] | string | null>(null);
  const getProfile = useCallback(() => profileOf(me.id).then((p) => { setProfile(p); return true; }, () => { setProfile("error"); return false; }), [me.id]);
  useEffect(() => { void getProfile(); }, [getProfile, me.avatar]); // again when your Google photo arrives, a moment after the first sign-in
  const linked = !!me.discord;
  useEffect(() => { void myRewards().then(setRewards); }, [linked]); // rewards stay after unlinking, so they're read either way
  const [there, setThere] = useState<Community | string | null>(linked ? null : ""), asking = useRef(false); // "" while Discord isn't linked: nothing to ask
  const check = useCallback(() => {
    if (asking.current) return;
    asking.current = true;
    void community().then((r) => { asking.current = false; setThere((was) => !useCommunity.getState().me?.discord ? "" : typeof r === "string" && typeof was === "object" && was ? was : r); }); // a check that failed doesn't undo the last real answer
  }, []);
  useEffect(() => { if (linked) { setThere((t) => t || null); check(); } else setThere(""); }, [linked, check]);
  const inServer = linked && there && typeof there === "object" && there.member ? { since: there.joined! } : null;
  const themes = Array.isArray(list) ? list : [], lost = profile === "error" || typeof list === "string", known = profile !== undefined && list !== null && rewards !== null && there !== null && people.people !== undefined; // all of it first, so nothing turns up late and moves the rest
  const mine = profile === "error" ? null : profile ?? null;
  const badges = badgesOf({ joined: me.joined, profile: mine, themes, discord: inServer, premium: me.premium, rewards: Array.isArray(rewards) ? rewards : [] }, true);
  return (
    <div className="@container space-y-8">
      <MyHero me={me} profile={profile} reload={getProfile} facts={[["Joined", day(me.joined)], !!mine?.number && ["Profile number", mine.number], Array.isArray(list) && ["Themes", list.length], known && !lost && ["Badges", `${badges.filter((b) => b.earned).length} of ${badges.length}`]]} badges={(me.premium || inServer) && <>
        {me.premium && <Chip tone="gold"><Crown size={13} aria-hidden /> Qloudy Premium</Chip>}
        {inServer && me.discord && <Chip tone="discord"><DiscordMark size={13} /> {me.discord.handle ? `@${me.discord.handle}` : me.discord.name}</Chip>}
      </>} />
      {known && <PeopleSky state={people} name={me.name ?? ""} onPrivacy={toWhoSees} />}
      {lost ? <p role="alert" className="text-[13px] text-ink">Your badges couldn't be loaded. Check your connection. <button type="button" className="text-accent underline" onClick={() => { void getProfile(); load(); }}>Try again</button></p>
        : known && <Badges list={badges} own engraved={me.username ? `@${me.username}` : me.name ?? ""} />}
      <div className="grid gap-8 @4xl:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="mine-h" className="min-w-0">
          <h2 id="mine-h" className="text-[15px] font-semibold text-ink">Your showcase</h2>
          <p className="mb-4 mt-1 text-[13px] text-ink-2">{me.open === false ? "The themes you publish. Only you see them while your profile is private." : "The themes you publish, open to everyone."}</p>
          <ThemeGrid lead list={list} onChange={load} empty={<Empty icon={Palette} title="Nothing published yet" action={<Link to="/market" className="btn btn-secondary btn-sm">Go to the Marketplace</Link>}>Themes you publish show up here and on the Marketplace, and earn you First drop.</Empty>} />
        </section>
        <div className="space-y-8">
          {me.username && <WhoSees me={me} />}
          <DiscordCard rewards={rewards} state={there} check={check} />
          <Account />
        </div>
      </div>
    </div>
  );
}

/** Someone else's profile, or your own the way they get it (`mine`). A private one is only its card, with the clouds in front of the rest. */
function Someone({ id, mine }: { id: string; mine?: boolean }) {
  const [p, setP] = useState<Profile | null | undefined | "error">(undefined), [list, load] = useThemesOf(id), sky = usePeople(id, mine), me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready);
  const get = useCallback(() => { setP(undefined); profileOf(id, mine).then(setP, () => setP("error")); }, [id, mine]);
  useEffect(get, [get]);
  // a private profile you stop following has no button to come back to: put the keyboard on the one beside it
  const yours = !!sky.people && typeof sky.people === "object" && sky.people.yours, was = useRef(yours);
  useEffect(() => { if (was.current && !yours && document.activeElement === document.body) document.querySelector<HTMLElement>("[data-turn=front]")?.focus(); was.current = yours; }, [yours]);
  if (p === undefined || sky.people === undefined) return <p className="text-[13px] text-ink-2">Loading…</p>;
  if (p === "error") return <p role="alert" className="text-[13px] text-ink">This profile couldn't be loaded. Check your connection. <button type="button" className="text-accent underline" onClick={get}>Try again</button></p>;
  if (p === null) return <Empty icon={UserRound} title="No one has this profile">It may have been removed. <Link to="/market" className="text-accent underline">Back to the Marketplace</Link></Empty>;
  const themes = p.open && Array.isArray(list) ? list : [], newest = themes.find((t) => t.picture), b = p.badges; // the server gives you your own themes even while you're private
  const badges = b ? badgesOf({ joined: p.joined, profile: { ...p, number: b.early ? EARLY : null }, themes: (b.fifth ? [b.first, b.first, b.first, b.first, b.fifth] : [b.first]).flatMap((d) => (d ? [{ published_at: d }] : [])) /* the two days badges need; the rest stays with the server */, discord: b.discord ? { since: b.discord } : null, premium: b.premium, rewards: b.rewards }, false)
    : p.username ? [] : badgesOf({ joined: null, profile: p, themes }, false); // a server from before the badge switch
  const follow = !mine && sky.people && typeof sky.people === "object" && (p.open || yours) && (me ? <FollowButton name={p.name} on={yours} press={() => void sky.follow({ id, name: p.name, username: p.username ?? "", avatar: p.avatar && fileUrl(p.avatar), open: p.open, yours }, !yours)} />
    : ready && <Link to={`/profile?next=${id}`} className="btn btn-primary btn-sm">Sign in to follow</Link>);
  return (
    <div className="@container space-y-8">
      {mine && <p className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3 text-[13px] text-ink">This is what other people see. <Link to="/profile" className="btn btn-secondary btn-sm ml-auto">Back to your profile</Link></p>}
      <Hero id={id} look={p} name={p.name} sky={BRAND} actions={follow} facts={[["Joined", day(p.joined ?? p.since, LONG)], !!p.number && ["Profile number", p.number], p.open && Array.isArray(list) && ["Themes", list.length], badges.length > 0 && ["Badges", badges.length]]}
        desk={newest?.picture ? { screen: <img src={fileUrl(newest.picture)} alt="" className="block aspect-video w-full object-cover" />, caption: `Newest theme: ${newest.name}` } : undefined}>
        <h2 id="who-h" className="profile-name">{p.name}</h2>
        {p.username && <p className="profile-user">@{p.username} {!p.open && <Chip><Lock size={13} aria-hidden /> Private</Chip>}</p>}
        <FollowSaid said={sky.said} />
      </Hero>
      {p.open && <PeopleSky state={sky} name={p.name} />}
      {badges.length > 0 && <Badges list={badges} own={false} engraved={p.username ? `@${p.username}` : p.name} />}
      {p.open ? (
        <section aria-labelledby="theirs-h">
          <h2 id="theirs-h" className="mb-4 text-[15px] font-semibold text-ink [overflow-wrap:anywhere]">{p.name}'s showcase</h2>
          <ThemeGrid lead mine={!mine} list={list} onChange={load} empty={<Empty icon={Palette} title="Nothing published yet">{p.name} hasn't published a theme.</Empty>} />
        </section>
      ) : (
        <section aria-labelledby="closed-h" className="closed-sky">
          <Gate open={false} big />
          <h2 id="closed-h" className="text-[15px] font-semibold text-ink [overflow-wrap:anywhere]">{p.name} keeps this profile private</h2>
          <p className="mt-1 text-[13px] text-ink-2">Their themes and links show up here if they make it public.</p>
        </section>
      )}
    </div>
  );
}

export function ProfilePage() {
  const m = byId("profile")!, [q] = useSearchParams(), id = q.get("id"), asOthers = q.get("as") === "visitor", me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready);
  const showing = `${id} ${asOthers}`, view = useRef(showing); // the link you pressed leaves with its view: the title takes the keyboard, as on a new page
  useEffect(() => { if (view.current !== showing) { view.current = showing; document.querySelector<HTMLElement>("main h1")?.focus(); } }, [showing]);
  const next = q.get("next"); // who you wanted to follow before signing in
  const body = !connected() ? <NotConnected />
    : me && next && UUID.test(next) ? <Navigate replace to={`/profile?id=${next}`} />
    : id && id !== me?.id ? (UUID.test(id) ? <Someone key={id} id={id} /> : <Empty icon={UserRound} title="No one has this profile">The link isn't a profile's. <Link to="/market" className="text-accent underline">Back to the Marketplace</Link></Empty>)
    : !ready ? <p className="text-[13px] text-ink-2">Loading…</p>
    : me ? (id && asOthers ? <Someone key="visitor" id={me.id} mine /> : <Mine key={me.id} />) : <SignIn />;
  return (
    <>
      <Header m={m} />
      <div className="max-w-6xl px-8 py-6">{body}</div>
    </>
  );
}
