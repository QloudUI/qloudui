import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Camera, Cloud, CloudRain, Crown, Droplet, Gift, Globe, ImagePlus, Palette, PenLine, QrCode as QrIcon, Sunrise, Tag, Trash2, UserRound, X } from "lucide-react";
import { byId } from "./modules";
import { Empty, Header } from "./pages";
import { Preview } from "./preview";
import { useDraft } from "./theme-state";
import { badgesOf, type Badge } from "./badges";
import { linksOf, readLink, SITES, type Links, type SiteId } from "./profile-links";
import { Flip, profileUrl, QrBack } from "./share";
import {
  backFromDiscord, BIO_MAX, cancelDiscord, checkCode, connected, deleteAccount, downloadMyData, fileUrl, googleReady, linkDiscord, listThemes, myRewards, profileOf, saveProfile, sendCode,
  setName, setPicture, signInWithGoogle, signOut, unlinkDiscord, useCommunity, type Listed, type Me, type Profile, type Reward,
} from "./community";
import { NotConnected, ThemeGrid } from "./market";

/*
 * A Profile is a patch of sky: tinted with the accent of the theme you're making (or your own cover), with that theme's desktop
 * floating in it. It turns over to a QR code (share.tsx). Under it, your badges (worked out from what the server holds, badges.ts), your Discord and your themes.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const BRAND = "#2d6bf3";
const field = "rounded-md border border-control bg-bg px-2.5 py-1.5 text-[13px] text-ink outline-none focus:border-accent";
const box = "rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]";
const LONG = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric" });
const SHORT = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
const day = (iso: string, f = SHORT) => { const d = new Date(iso); return Number.isNaN(+d) ? "" : f.format(d); };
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

/** Discord's own mark, for the Discord parts only. */
const DiscordMark = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.11 13.11 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" /></svg>
);

const ICON: Record<string, ReactNode> = {
  "first-light": <Sunrise size={26} />, "name-tag": <Tag size={24} />, "first-drop": <Droplet size={26} />, downpour: <CloudRain size={26} />,
  "early-cloud": <Cloud size={26} />, "linked-up": <DiscordMark size={26} />, "silver-lining": <Crown size={26} />,
};

type Desk = { screen: ReactNode; caption: string };
/**
 * Who this is: their cover (or the sky), the desk floating in it, photo, name, bio and links. The whole card turns over to a QR
 * code that opens this profile. `edit` swaps in the tools and the form, so you change things where they are.
 */
function Hero({ id, name, sky, when, number, look, desk, chips, actions, edit, children }: {
  id: string | null; name: string; sky: string; when: string; number: number | null | undefined; look: Look; desk?: Desk; chips?: ReactNode; actions?: ReactNode;
  edit?: { cover: ReactNode; photo: ReactNode }; children: ReactNode;
}) {
  const links = linksOf(look.links);
  return (
    <div style={{ "--sky": sky } as CSSProperties}>
      <Flip className="flip-wide" back={(turn) => <QrBack wide url={profileUrl(id!)} name={name} wall={look.cover && fileUrl(look.cover)} face={look.avatar && fileUrl(look.avatar)} turn={turn} />} front={(turn) => (
        <section aria-labelledby="who-h" className="profile-hero">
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
              <span aria-hidden className="profile-avatar">
                {[...name.trim()][0]?.toUpperCase() /* whole even when it's an emoji */}
                {look.avatar && <img key={look.avatar} src={fileUrl(look.avatar)} alt="" onError={(e) => { e.currentTarget.hidden = true; }} />}
              </span>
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
              <p className="mt-1.5 text-[13px] text-ink-2">
                {when}{number ? <>, profile number <span className="font-semibold text-ink">{number}</span></> : ""}.
              </p>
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

/** The badges: earned ones in colour with the day they were earned, the rest greyed with how to earn them. */
function Badges({ list, own }: { list: Badge[]; own: boolean }) {
  const got = list.filter((b) => b.earned).length;
  return (
    <section aria-labelledby="badges-h">
      <div className="flex items-baseline gap-3">
        <h2 id="badges-h" className="text-[15px] font-semibold text-ink">Badges</h2>
        <span className="text-[13px] text-ink-3">{own ? `${got} of ${list.length} earned` : `${got} earned`}</span>
      </div>
      <ul className="badge-shelf mt-4">
        {list.map((b) => (
          <li key={b.id} className="badge" data-earned={b.earned || undefined}>
            <span aria-hidden className="medal" data-tone={b.tone}>{ICON[b.id] ?? <Gift size={26} />}</span>
            <span className="text-[13px] font-semibold leading-tight text-ink [overflow-wrap:anywhere]">{!b.earned && <span className="sr-only">Not earned yet: </span>}{b.title}</span>
            {b.earned ? <>
              <span className="text-[12px] leading-snug text-ink-2 [overflow-wrap:anywhere]">{b.about}.</span>
              <span className="mt-1 text-[12px] text-ink-3">{b.on ? `Earned ${day(b.on)}` : "Yours now"}</span>
            </> : <span className="text-[12px] leading-snug text-ink-2">{b.hint}.{b.progress && <>
              <span className="mini-meter" aria-hidden><span style={{ width: `${(b.progress[0] / b.progress[1]) * 100}%` }} /></span>
              <span className="block text-ink-3">{b.progress[0]} of {b.progress[1]}</span>
            </>}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Sign in with a code sent by email: no password to keep. */
function SignIn() {
  const note = useCommunity((s) => s.note);
  const [email, setEmail] = useState(""), [sent, setSent] = useState(false), [code, setCode] = useState(""), [busy, setBusy] = useState(false), [said, say] = useSay();
  const ask = async (e: FormEvent) => { e.preventDefault(); setBusy(true); const r = await sendCode(email); setBusy(false); say(r.say); if (r.ok) setSent(true); };
  const check = async (e: FormEvent) => { e.preventDefault(); setBusy(true); say(await checkCode(email, code)); setBusy(false); };
  return (
    <section aria-labelledby="in-h" className={`${box} max-w-md`}>
      {note && <p role="status" className="mb-3 text-[13px] text-ink">{note}</p>}
      <h2 id="in-h" className="text-[14px] font-semibold text-ink">Sign in or make an account</h2>
      <p className="mt-1 text-[12px] text-ink-3">{googleReady() ? "Use your Google account, or get a 6-digit code by email." : "We email you a 6-digit code, so there's no password."} Your email is only for signing in; nobody else sees it.</p>
      {googleReady() && !sent && (
        <button type="button" className="btn btn-secondary mt-3 w-full justify-center" disabled={busy} onClick={async () => { setBusy(true); const r = await signInWithGoogle(); say(r); if (!r.startsWith("Opening")) setBusy(false); }}>
          <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          Continue with Google
        </button>
      )}
      {googleReady() && !sent && <p className="mt-3 text-center text-[12px] text-ink-3">or</p>}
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

/** The first thing a new account does: pick a name. The rest of the profile opens up after. */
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
  const open = ALL.filter((id) => links[id] !== undefined), rest = ALL.filter((id) => links[id] === undefined);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const keep = Object.fromEntries(Object.entries(was.links).filter(([id]) => !ALL.includes(id as SiteId))) as Links; // a site only a newer version knows stays
    for (const id of open) {
      if (!links[id]!.trim()) continue;
      const v = readLink(id, links[id]!);
      if (!v) { setBad(id); document.getElementById(`link-${id}`)?.focus(); return say(id === "website" ? "That isn't a website address. It should look like https://example.com." : `That isn't ${siteOf(id).name === "Instagram" ? "an" : "a"} ${siteOf(id).name} name. Type it as it looks after ${siteOf(id).at}`); }
      keep[id] = v;
    }
    const line = bio.trim().replace(/\s+/g, " ").slice(0, BIO_MAX);
    setBad(null); setBusy(true); const r = await saveProfile(name, { ...(line !== was.bio && { bio: line }), ...(ALL.some((id) => keep[id] !== was.links[id]) && { links: keep }) }); setBusy(false); say(r);
    if (r === "Saved.") onDone(true);
  };
  return (
    <form onSubmit={save} className="max-w-xl space-y-4">
      <h2 id="who-h" className="sr-only">{me.name}</h2>
      <label className="block text-[12px] text-ink-2">Your name on the Marketplace
        <input type="text" value={name} autoFocus onChange={(e) => setNameText(e.target.value)} maxLength={40} className={`${field} mt-1 block w-full`} />
      </label>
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
      <p className="text-[12px] text-ink-3">Anyone can see all of this, like your name. A photo or cover is saved as soon as you pick it.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={busy || !name.trim()}>{busy ? "Saving…" : "Save"}</button>
        <button type="button" className="btn btn-secondary" onClick={() => { say(""); onDone(false); }}>Cancel</button>
      </div>
    </form>
  );
}

/** Your own card: what others see, plus Edit profile. */
function MyHero({ me, profile, reload, badges: chips }: { me: Me; profile: Profile | null | undefined | "error"; reload: () => Promise<boolean>; badges: ReactNode }) {
  const draft = useDraft((s) => s.draft), [editing, setEditing] = useState(false), [busy, setBusy] = useState(false), [said, say] = useSay();
  const known = profile !== undefined && profile !== "error", look: Look = (known && profile) || NO_LOOK;
  const pen = useRef<HTMLButtonElement>(null), opened = useRef(false);
  // the form leaves when you're done: put the keyboard back on the button that opened it
  useEffect(() => { if (editing) opened.current = true; else if (opened.current) pen.current?.focus(); }, [editing]);
  // read again first: it may have changed on another computer, and the form would put the old version back
  const edit = async () => { setBusy(true); say(""); const ok = await reload(); setBusy(false); if (ok) setEditing(true); else say("Your profile couldn't be loaded. Check your connection and try again."); };
  const picture = (kind: "avatar" | "cover") => async (f: File | null) => { setBusy(true); say(f ? "Uploading…" : ""); say(await setPicture(kind, f)); setBusy(false); void reload(); };
  const bare = known && !!profile && !look.bio && !look.avatar && !linksOf(look.links).length;
  return (
    <Hero id={me.name ? me.id : null} name={me.name ?? me.email} sky={skyOf(draft.designTokens.color.accent)} when={`Joined QloudUI on ${day(me.joined, LONG)}`} number={known ? profile?.number : undefined} look={look}
      desk={{ screen: <div inert><Preview t={draft} /></div>, caption: `On your desk: ${draft.metadata.name}` }} chips={chips}
      actions={me.name && <button ref={pen} type="button" className="btn btn-secondary btn-sm" aria-disabled={busy || undefined} onClick={() => { if (!busy) void edit(); }}><PenLine size={14} aria-hidden /> Edit profile</button>}
      edit={editing ? { cover: <PictureTools kind="cover" has={!!look.cover} busy={busy} run={picture("cover")} />, photo: <PictureTools kind="avatar" has={!!look.avatar} busy={busy} run={picture("avatar")} /> } : undefined}>
      {!me.name ? <FirstName onSaved={() => void reload()} />
        : editing ? <Editor me={me} look={look} say={say} onDone={(saved) => { setEditing(false); if (saved) void reload(); }} />
        : <h2 id="who-h" className="profile-name">{me.name}</h2>}
      <Said s={said} />
      {bare && !editing && <p className="mt-1 text-[13px] text-ink-2">Add a photo, a bio and your links, so people know whose desk this is.</p>}
    </Hero>
  );
}

/** Link Discord, so what the QloudUI Discord gives you shows up here. */
function DiscordCard({ rewards }: { rewards: Reward[] | string | null }) {
  const d = useCommunity((s) => s.me)!.discord, [waiting, setWaiting] = useState(false), [busy, setBusy] = useState(false), [said, say] = useSay();
  const card = useRef<HTMLElement>(null), pressed = useRef(false), linked = !!d;
  // the button you pressed leaves when the card changes: put the keyboard on the one that took its place
  useEffect(() => { if (pressed.current && document.activeElement === document.body) card.current?.querySelector<HTMLElement>("button:enabled")?.focus(); }, [waiting, busy, linked]);
  useEffect(() => { void backFromDiscord().then((r) => { if (r) say(r); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // the website leaves for Discord's page instead of waiting for it
  const link = async () => { pressed.current = true; setWaiting(isTauri()); say(""); const r = await linkDiscord(); setWaiting(false); if (r) say(r); };
  const unlink = async () => {
    if (!confirm("Unlink your Discord? The QloudUI Discord can't send you new rewards until you link it again. The ones you have stay.")) return;
    pressed.current = true; setBusy(true); say(await unlinkDiscord()); setBusy(false);
  };
  const n = Array.isArray(rewards) ? rewards.length : 0;
  return (
    <section ref={card} aria-labelledby="dc-h" className="discord-card">
      <div className="flex items-center gap-3">
        <span className="discord-tile"><DiscordMark size={20} /></span>
        <h2 id="dc-h" className="text-[15px] font-semibold text-ink">Discord</h2>
        {d && <span className="ml-auto text-[12px] text-ink-3">Linked {day(d.since)}</span>}
      </div>
      <div role="status">{waiting && <p className="mt-4 text-[13px] text-ink-2">Discord's page opens in your browser. Say yes there, then come back here.</p>}</div>
      {d ? (
        <>
          <p className="mt-4 text-[14px] font-semibold text-ink [overflow-wrap:anywhere]">{d.name}{d.handle && d.handle !== d.name && <span className="ml-1.5 font-normal text-ink-3">@{d.handle}</span>}</p>
          <p className="mt-1 text-[13px] text-ink-2">
            {rewards === null ? "Looking for your rewards…"
              : typeof rewards === "string" ? rewards
              : n ? `${n === 1 ? "One reward" : `${n} rewards`} from the QloudUI Discord ${n === 1 ? "is" : "are"} with your badges.`
              : "No rewards yet. Roles and prizes the QloudUI Discord gives you show up with your badges."}
          </p>
          <button type="button" className="btn btn-secondary btn-sm mt-4" disabled={busy} onClick={unlink}>Unlink Discord</button>
        </>
      ) : waiting ? (
        <button type="button" className="btn btn-secondary btn-sm mt-4" onClick={() => { setWaiting(false); void cancelDiscord(); }}>Cancel</button>
      ) : (
        <>
          <p className="mt-3 text-[13px] text-ink-2">Link your Discord, and the roles and prizes you get on the QloudUI Discord show up here with your badges.</p>
          <button type="button" className="btn btn-discord mt-4" onClick={link}><DiscordMark size={16} /> Link Discord</button>
          <p className="mt-3 text-[12px] text-ink-3">Your Discord name, ID and email are kept with your account. Other people don't see them.</p>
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
      <p className="mt-3 text-[12px] text-ink-3">QloudUI's server holds your email, your profile (name, photo, cover, bio and links), what you've published, your rewards, whether you have premium, and your Discord if you link it. Your themes, pictures and settings stay on this computer.</p>
      <details className="profile-danger mt-4">
        <summary className="cursor-pointer text-[13px] font-medium text-ink-2">Delete my account</summary>
        <p className="mt-2 text-[12px] text-ink-3">Removes your account, your profile, your rewards and every theme you published. People who installed your themes keep their copies. To confirm, type your email.</p>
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
  const me = useCommunity((s) => s.me)!, [list, load] = useThemesOf(me.id);
  const [profile, setProfile] = useState<Profile | null | undefined | "error">(undefined), [rewards, setRewards] = useState<Reward[] | string | null>(null);
  const getProfile = useCallback(() => profileOf(me.id).then((p) => { setProfile(p); return true; }, () => { setProfile("error"); return false; }), [me.id]);
  useEffect(() => { void getProfile(); }, [getProfile]);
  const linked = !!me.discord;
  useEffect(() => { void myRewards().then(setRewards); }, [linked]); // rewards stay after unlinking, so they're read either way
  const themes = Array.isArray(list) ? list : [], lost = profile === "error" || typeof list === "string", known = profile !== undefined && list !== null;
  const mine = profile === "error" ? null : profile ?? null;
  const badges = badgesOf({ joined: me.joined, profile: mine, themes, discord: me.discord, premium: me.premium, rewards: Array.isArray(rewards) ? rewards : [] }, true);
  return (
    <div className="@container space-y-8">
      <MyHero me={me} profile={profile} reload={getProfile} badges={(me.premium || me.discord) && <>
        {me.premium && <Chip tone="gold"><Crown size={13} aria-hidden /> Qloudy Premium</Chip>}
        {me.discord && <Chip tone="discord"><DiscordMark size={13} /> {me.discord.handle ? `@${me.discord.handle}` : me.discord.name}</Chip>}
      </>} />
      <div className="grid gap-8 @4xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-10">
          {lost ? <p role="alert" className="text-[13px] text-ink">Your badges couldn't be loaded. Check your connection. <button type="button" className="text-accent underline" onClick={() => { void getProfile(); load(); }}>Try again</button></p>
            : known && <Badges list={badges} own />}
          <section aria-labelledby="mine-h">
            <h2 id="mine-h" className="mb-3 text-[15px] font-semibold text-ink">Your published themes{themes.length ? <span className="ml-2 font-normal text-ink-3">{themes.length}</span> : null}</h2>
            <ThemeGrid list={list} onChange={load} empty={<Empty icon={Palette} title="Nothing published yet" action={<Link to="/market" className="btn btn-secondary btn-sm">Go to the Marketplace</Link>}>Themes you publish show up here and on the Marketplace, and earn you First drop.</Empty>} />
          </section>
        </div>
        <div className="space-y-8">
          <DiscordCard rewards={rewards} />
          <Account />
        </div>
      </div>
    </div>
  );
}

function Someone({ id }: { id: string }) {
  const [p, setP] = useState<Profile | null | undefined | "error">(undefined), [list, load] = useThemesOf(id);
  const get = useCallback(() => { setP(undefined); profileOf(id).then(setP, () => setP("error")); }, [id]);
  useEffect(get, [get]);
  if (p === undefined) return <p className="text-[13px] text-ink-2">Loading…</p>;
  if (p === "error") return <p role="alert" className="text-[13px] text-ink">This profile couldn't be loaded. Check your connection. <button type="button" className="text-accent underline" onClick={get}>Try again</button></p>;
  if (p === null) return <Empty icon={UserRound} title="No one has this profile">It may have been removed. <Link to="/market" className="text-accent underline">Back to the Marketplace</Link></Empty>;
  const newest = Array.isArray(list) ? list.find((t) => t.picture) : undefined;
  return (
    <div className="@container space-y-8">
      <Hero id={id} look={p} name={p.name} sky={BRAND} when={`On the Marketplace since ${day(p.since, LONG)}`} number={p.number}
        desk={newest?.picture ? { screen: <img src={fileUrl(newest.picture)} alt="" className="block aspect-video w-full object-cover" />, caption: `Newest theme: ${newest.name}` } : undefined}>
        <h2 id="who-h" className="profile-name">{p.name}</h2>
      </Hero>
      {Array.isArray(list) && <Badges list={badgesOf({ joined: p.since, profile: p, themes: list }, false)} own={false} />}
      <section aria-labelledby="theirs-h">
        <h2 id="theirs-h" className="mb-3 text-[15px] font-semibold text-ink [overflow-wrap:anywhere]">Themes by {p.name}</h2>
        <ThemeGrid list={list} onChange={load} empty={<Empty icon={Palette} title="Nothing published yet">{p.name} hasn't published a theme.</Empty>} />
      </section>
    </div>
  );
}

export function ProfilePage() {
  const m = byId("profile")!, [q] = useSearchParams(), id = q.get("id"), me = useCommunity((s) => s.me), ready = useCommunity((s) => s.ready);
  const body = !connected() ? <NotConnected />
    : id && id !== me?.id ? (UUID.test(id) ? <Someone key={id} id={id} /> : <Empty icon={UserRound} title="No one has this profile">The link isn't a profile's. <Link to="/market" className="text-accent underline">Back to the Marketplace</Link></Empty>)
    : !ready ? <p className="text-[13px] text-ink-2">Loading…</p>
    : me ? <Mine key={me.id} /> : <SignIn />;
  return (
    <>
      <Header m={m} />
      <div className="max-w-6xl px-8 py-6">{body}</div>
    </>
  );
}
