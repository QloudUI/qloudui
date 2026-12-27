import { useState, type ReactNode } from "react";
import { Link, useInRouterContext } from "react-router";
import { Check, CirclePlay, Eye, Image, Lock, QrCode } from "lucide-react";
import { QLOUDUI } from "./by-us";
import { fileUrl, unseen, useCommunity } from "./community";
import { Small } from "./people";
import { CursorFace } from "./cursor-face";
import { plainWords } from "./plugins";
import { Near } from "./near";
import { Preview } from "./preview";
import { average, many, tooNew } from "./market-facts";
import { Flip, QrBack, shareUrl } from "./share";
import { Thumb, useSeenItem } from "./shelf-thumb";
import { get, note, noun, owned, stop, use, useHave, type Kind, type Thing } from "./things";
import { isPremiumCursor, type Entry } from "./schema/catalogue";
import { OfferTag } from "./offer-tag";
import { lookKey, postKey, useOffer } from "./owned";
import { PayButton } from "./subscribe";

/*
 * One thing on the Marketplace as a card, the same everywhere: its picture, its name, who made it, one line, and one button that goes
 * Get, Use, Stop. A press on the picture or the name opens its own page, where the rest is. Pictures are fetched and drawn only when a
 * card scrolls into view.
 */
/** Outside a router (a bare shelf in a test) a link is only its words. */
export function To({ to, className, hidden, onClick, children }: { to: string; className?: string; hidden?: boolean; onClick?: () => void; children: ReactNode }) {
  return useInRouterContext() ? <Link to={to} className={className} onClick={onClick} {...(hidden && { tabIndex: -1, "aria-hidden": true })}>{children}</Link> : <span className={className}>{children}</span>;
}
export const pageOf = (t: Thing) => `/market/theme/${t.id}`;
export const KindChip = ({ kind }: { kind: Kind }) => <span className="inline-block w-fit whitespace-nowrap rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-2 first-letter:uppercase">{noun(kind)}</span>;

/** Who made it: QloudUI's own cloud, or someone's face and name, linking to their profile. */
export function MadeBy({ t }: { t: Thing }) {
  if (t.entry?.id.startsWith("made-")) return <span className="text-caption text-ink-3">Made by you with Qloudy</span>;
  if (!t.by) return <To to={`/profile?id=${QLOUDUI}`} className="flex min-h-6 w-fit items-center gap-1.5 text-caption text-ink-2 underline-offset-2 hover:underline"><img src={`${import.meta.env.BASE_URL}favicon.png`} onError={(e) => { e.currentTarget.hidden = true; }} alt="" className="size-[18px] shrink-0" /> QloudUI</To>;
  const p = t.listed?.profiles;
  return <To to={`/profile?id=${t.by.id}`} className="flex min-h-6 w-fit max-w-full items-center gap-1.5 text-caption text-ink-2 underline-offset-2 hover:underline"><Small size="face-xs" p={{ id: t.by.id, name: p?.name ?? t.by.name.replace(/^@/, ""), avatar: p?.avatar ? fileUrl(p.avatar) : null }} /> <span className="truncate">{t.by.name}</span></To>;
}

/** A plugin's picture: what it does, in plain words. */
function PluginFace({ e, state }: { e: Entry; state: ReturnType<typeof useSeenItem> }) {
  const { ref, item } = state, p = item && item !== "failed" && item.kind === "plugin" ? item : null;
  return (
    <div ref={ref} data-plugin-face={e.id} className="theme-pic" style={{ cursor: "inherit", placeItems: "center start" }}>
      <span className="flex items-start gap-3 p-4"><CirclePlay size={20} aria-hidden className="mt-0.5 shrink-0 text-accent" /><span className="text-body text-ink">{p ? plainWords(p) : item === "failed" ? "Couldn't load" : "Reading the recipe…"}</span></span>
    </div>
  );
}
function CursorPicture({ e, state }: { e: Entry; state: ReturnType<typeof useSeenItem> }) {
  const { ref, item } = state;
  return <div ref={ref} data-cursor-face={e.id} className="theme-pic">{item && item !== "failed" && item.kind === "cursor" ? <CursorFace pack={item.pack} /> : item === "failed" ? <span className="text-caption text-ink-3">Couldn't load</span> : null}</div>;
}
function EntryPicture({ e, t }: { e: Entry; t: Thing }) {
  const state = useSeenItem(e, t.src);
  return e.kind === "plugin" ? <PluginFace e={e} state={state} /> : e.kind === "cursor" ? <CursorPicture e={e} state={state} /> : <Thumb entry={e} state={state} />;
}
/** What it looks like: drawn from the item itself, the picture its maker published, or a theme of yours as it is now. */
export function Picture({ t, alt = "" }: { t: Thing; alt?: string }) {
  if (t.entry) return <EntryPicture e={t.entry} t={t} />;
  if (t.saved) return <Near><Preview t={t.saved.theme} /></Near>;
  return <div className="theme-pic" style={{ cursor: "inherit" }}>{t.listed?.picture ? <img src={fileUrl(t.listed.picture)} alt={alt} loading="lazy" className="size-full object-cover" /> : <Image size={20} aria-hidden className="text-ink-3" />}</div>;
}

/** What a Premium thing costs you: a cursor pack of ours, or a wallpaper someone posted for members. Its maker has it anyway. */
export function usePaid(t: Thing) {
  const me = useCommunity((s) => s.me?.id), l = t.listed, post = !!l?.paid, paid = isPremiumCursor(t.id) || (post && me !== l.owner), key = post ? postKey(l.id) : lookKey(t.id);
  return { paid, key, offer: useOffer(key, paid) };
}
/** The one button: Get, then Use, then Stop using. A full theme has no Stop: another theme takes its place. */
export function MainButton({ t, size = "btn-sm", short }: { t: Thing; size?: "btn-sm" | ""; short?: boolean }) {
  const { mine, on } = useHave(t), [busy, setBusy] = useState(false), plugin = t.kind === "plugin", newer = !mine && tooNew(t.listed?.format); // made with a newer QloudUI: its page says so
  const { paid, key, offer } = usePaid(t);
  if (paid && !mine && offer.is === "paid") return <PayButton name={t.name} item={key} what={t.kind === "cursor" ? "cursors" : undefined} art={<Picture t={t} />} say={(s) => s && note(s)} className={`btn-secondary ${size} shrink-0`} />;
  const word = !mine ? "Get" : on ? (plugin ? "Turn off" : t.entry ? "Stop using" : "In use") : plugin ? "Turn on" : "Use";
  if (word === "In use") return <span className={`btn ${size} pointer-events-none shrink-0 text-accent`}><Check size={14} aria-hidden /> In use</span>;
  const press = async () => {
    if (busy) return;
    if (on) return note(stop(t));
    setBusy(true); const r = await (mine ? use(t) : get(t)); setBusy(false);
    if (mine || !r.ok) note(r.say); else note(`${t.name} is downloaded`, `You have ${owned(t.kind)} on this computer.`, t);
  };
  return <button type="button" className={`btn ${size} shrink-0 ${on ? "btn-secondary" : "btn-primary"}`} disabled={newer} aria-disabled={busy} aria-label={busy ? `Working on ${t.name}` : `${word} ${t.name}`} onClick={() => void press()}>{busy ? "Working…" : short && word === "Stop using" ? "Stop" : word}</button>;
}

export type CardProps = { t: Thing; /** shows Try on */ onTry?: (t: Thing) => void; trying?: boolean; /** say what kind it is: in a mixed list */ chip?: boolean; /** more buttons, under the words */ more?: ReactNode };
export function ThingCard({ t, onTry, trying, chip, more }: CardProps) {
  const { mine, on } = useHave(t), me = useCommunity((s) => s.me), l = t.listed, { paid, offer } = usePaid(t), tries = onTry && t.entry && t.kind !== "plugin" && t.kind !== "wallpaper" && t.kind !== "cursor"; // the mouse tries a cursor on, right on its picture
  const front = (turn?: () => void) => (
    <div className={`thing flex h-full flex-col overflow-hidden rounded-xl border bg-surface shadow-[var(--edge)] ${trying ? "border-accent" : "border-line"}`}>
      <div className="relative">
        <To to={pageOf(t)} hidden className="block"><Picture t={t} /></To>
        {mine && <span className={`absolute left-2 top-2 flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${on ? "border-transparent bg-accent-fill text-[var(--on-accent)]" : "border-line bg-bg text-ink"}`}><Check size={11} aria-hidden /> {on ? (t.kind === "plugin" ? "On" : "In use") : "Downloaded"}</span>}
        {paid && <OfferTag o={offer} className="absolute right-2 top-2" />}
        <span className="absolute bottom-2 right-2 flex gap-1.5">
          {tries && <button type="button" data-try={t.id} className="pic-btn glass see-through" aria-label={`Try on ${t.name}`} title="Try it on your theme" onClick={() => onTry(t)}><Eye size={15} aria-hidden /></button>}
          {turn && <button type="button" data-turn="front" className="pic-btn glass see-through" aria-label={`Show the QR code for ${t.name}`} title="Turn over for its QR code" onClick={turn}><QrCode size={15} aria-hidden /></button>}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 border-t border-line p-3">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-label font-semibold text-ink"><To to={pageOf(t)} className="block truncate leading-6 underline-offset-2 hover:underline">{t.name}</To></h3>
            <div className="mt-1 flex items-center gap-2"><MadeBy t={t} />{chip && <KindChip kind={t.kind} />}</div>
          </div>
          <MainButton t={t} short />
        </div>
        {t.line && !(t.kind === "plugin" && t.entry) && <p className="line-clamp-2 text-body text-ink-2 [overflow-wrap:anywhere]">{t.line}</p>}{/* a plugin's picture already says it in plain words */}
        {!!(l?.reviews || l?.installs) && <p className="text-caption text-ink-3">{[l.reviews && `${average(l)} out of 5 stars`, l.installs && many(l.installs, "download")].filter(Boolean).join(", ")}</p>}
        {!mine && tooNew(l?.format) && <p className="text-caption text-ink-2">Made with a newer QloudUI. Update the app to use it.</p>}
        {l && me?.id === l.owner && unseen(me) && !l.hidden && <p className="flex items-center gap-1 text-caption text-ink-2"><Lock size={12} aria-hidden /> Only you see this</p>}
        {l?.hidden && <p className="text-caption text-ink-2 [overflow-wrap:anywhere]">QloudUI took this off the Marketplace: {l.hidden}</p>}
        {more && <div className="mt-1 flex flex-wrap gap-2">{more}</div>}
      </div>
    </div>
  );
  return <li data-thing={t.id}>{l ? <Flip className="h-full" back={(turn) => <QrBack url={shareUrl(l.id)} name={l.name} wall={l.picture && fileUrl(l.picture)} turn={turn} />} front={front} /> : front()}</li>;
}
