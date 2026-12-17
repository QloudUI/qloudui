import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { Check, Lock, Plus, UserMinus, X } from "lucide-react";
import { Segmented } from "./preview";
import { beside } from "./badge-path";
import { levelOf, peopleOf, removeFollower, setFollow, useCommunity, type People, type Person, type Side } from "./community";

/*
 * Followers and following, as a patch of sky: each person looks out from behind a small cloud of their own. Follow someone and the
 * others drift aside, your cloud comes in and your face pops up behind it. The server decides who may be seen (follows_of).
 */
type Which = "followers" | "following";
const SHOWN = 8; // one row of clouds; the rest is in the list
const still = () => typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A profile's people and what you can do about them. `as`: the profile's own id when it's yours. Changes show at once, and go back if the server says no. */
export function usePeople(id: string, visitor = false) {
  const me = useCommunity((s) => s.me), own = !visitor && me?.id === id;
  const [people, set] = useState<People | null | string | undefined>(undefined), [side, setSide] = useState<Which>("followers"), [said, setSaid] = useState({ text: "", quiet: true });
  const busy = useRef(new Set<string>()), listed = useRef(false); // listed: See all is open
  const load = useCallback(() => { void peopleOf(id, visitor).then(set); }, [id, visitor]);
  useEffect(load, [load]);
  const change = (f: (p: People) => People) => set((p) => (p && typeof p === "object" ? f(p) : p));

  /** Follow or stop: the person whose profile this is, or someone in their lists. */
  const follow = async (who: Person, on: boolean) => {
    if (!me || busy.current.has(who.id)) return;
    const mine: Person = { id: me.id, name: me.name ?? "", username: me.username ?? "", avatar: me.avatar ?? null, open: !!me.open, yours: false };
    const apply = (on: boolean) => change((p) => {
      const mark = (s: Side | undefined): Side | undefined => s && { ...s, list: s.list.map((x) => (x.id === who.id ? { ...x, yours: on } : x)) };
      let { followers, following } = { followers: mark(p.followers), following: mark(p.following) };
      if (who.id === id && followers) { const rest = followers.list.filter((x) => x.id !== me.id); followers = { n: followers.n + (on ? 1 : -1), list: on ? [mine, ...rest] : rest }; }
      // your own list keeps someone you stop following until you close it, so a slip is one press to undo
      if (own && following) following = { n: following.n + (on ? 1 : -1), list: on && !following.list.some((x) => x.id === who.id) ? [{ ...who, yours: true }, ...following.list] : following.list };
      return { yours: who.id === id ? on : p.yours, followers, following };
    });
    busy.current.add(who.id); apply(on); setSaid({ text: "", quiet: true });
    if (on && who.id === id) setSide("followers"); // where you turn up
    const wrong = await setFollow(who.id, on);
    busy.current.delete(who.id);
    if (wrong) { apply(!on); if (!listed.current) tidy(); setSaid({ text: wrong, quiet: false }); }
    else setSaid(on && (levelOf(me) === "hidden" || me.showFollowing === false) ? { text: `You follow ${who.name}. Only they can see that you do.`, quiet: false } : { text: on ? `You follow ${who.name}.` : `You don't follow ${who.name} any more.`, quiet: true });
  };
  const remove = async (who: Person) => {
    if (busy.current.has(who.id) || !confirm(`Take ${who.name} off your followers? They aren't told. They can follow you again.`)) return;
    const at = people && typeof people === "object" ? people.followers!.list.findIndex((x) => x.id === who.id) : 0;
    const put = (n: 1 | -1) => change((p) => { const s = p.followers!, rest = s.list.filter((x) => x.id !== who.id); return { ...p, followers: { n: s.n + n, list: n < 0 ? rest : [...rest.slice(0, at), who, ...rest.slice(at)] } }; });
    busy.current.add(who.id); put(-1); setSaid({ text: "", quiet: true });
    const wrong = await removeFollower(who.id);
    busy.current.delete(who.id);
    if (wrong) put(1);
    setSaid({ text: wrong || `${who.name} doesn't follow you any more.`, quiet: !wrong });
  };
  const tidy = () => { if (own) change((p) => ({ ...p, following: p.following && { ...p.following, list: p.following.list.filter((x) => x.yours) } })); };
  return { id, me: visitor ? null : me, own, people, side, setSide, said, load, follow, remove, tidy, listed };
}
type State = ReturnType<typeof usePeople>;

/** What just happened with a follow: always said to a screen reader, and shown when you need to know it. */
export const FollowSaid = ({ said }: { said: State["said"] }) => <p role="status" className={said.quiet ? "sr-only" : "mt-2 text-body text-ink [overflow-wrap:anywhere]"}>{said.text}</p>;

export const FollowButton = ({ name, on, press }: { name: string; on: boolean; press: () => void }) => (
  <button type="button" className={`btn btn-sm follow ${on ? "btn-secondary" : "btn-primary"}`} aria-label={on ? `Following ${name}. Press to stop` : `Follow ${name}`} title={on ? `Stop following ${name}` : undefined} onClick={press}>
    {on ? <Check size={14} aria-hidden /> : <Plus size={14} aria-hidden />} {on ? "Following" : "Follow"}
  </button>
);

const TONES = ["sky", "rain", "dawn", "storm", "mint"];
/** Someone's photo, or their first letter until it loads or when there's none. */
export const Face = ({ name, avatar, className, tone }: { name: string; avatar: string | null; className: string; tone?: string }) => (
  <span aria-hidden className={className} data-tone={tone}>
    {[...name.trim()][0]?.toUpperCase() /* whole even when it's an emoji */}
    {avatar && <img key={avatar} src={avatar} alt="" onError={(e) => { e.currentTarget.hidden = true; }} />}
  </span>
);
export const Small = ({ p, size = "" }: { p: Pick<Person, "id" | "name" | "avatar">; size?: "face-xs" | "" }) => <Face name={p.name} avatar={p.avatar} className={`face ${size}`} tone={TONES[parseInt(p.id.slice(0, 4), 16) % TONES.length]} />;

/** The section on a profile. Someone can show only one of the two lists, or neither: the server leaves out the other. */
export function PeopleSky({ state, name }: { state: State; name: string }) {
  const { people, setSide, own, me } = state, all = useRef<HTMLDialogElement>(null), head = useRef<HTMLDivElement>(null);
  if (typeof people === "string") return <p role="alert" className="text-body text-ink">{people} <button type="button" className="text-accent underline" onClick={state.load}>Try again</button></p>;
  const shown = (["followers", "following"] as const).filter((w) => people?.[w]);
  if (!people || !shown.length) return null; // private, switched off, or a server that doesn't have following yet
  const side = people[state.side] ? state.side : shown[0], now = people[side]!, any = shown.some((w) => people[w]!.n > 0);
  const options = shown.map((v) => ({ v, label: `${v === "followers" ? "Followers" : "Following"} ${people[v]!.n.toLocaleString()}` }));
  const tabs = (label: string) => (options.length > 1 ? <Segmented name={label} value={side} onChange={setSide} options={options} /> : <p className="text-body font-medium text-ink-2">{options[0].label}</p>);
  const onlyYou = own && me && !(me.open && (side === "followers" ? me.showFollowers : me.showFollowing) !== false);
  const empty: Record<Which, ReactNode> = { // others only get the public people, so this can't say there's no one
    followers: !own ? `${name} has no public followers yet.` : "No followers yet. The QR code on your card is a quick way to share your profile.",
    following: !own ? `${name} isn't following any public profiles.` : <>You don't follow anyone yet. <Link to="/market" className="text-accent underline">Find people on the Marketplace</Link></>,
  };
  return (
    <section aria-labelledby="people-h" className="people-sky">
      <div ref={head} className="people-head">
        <h2 id="people-h" className="text-title font-semibold text-ink">People</h2>
        {tabs("People shown")}
        {onlyYou && <span className="profile-chip"><Lock size={13} aria-hidden /> Only you see this</span>}
        {any && <button type="button" className="btn btn-secondary btn-sm" aria-haspopup="dialog" onClick={() => { state.listed.current = true; all.current?.showModal?.(); }}>See all</button>}
      </div>
      {own && <FollowSaid said={state.said} />}
      {now.n ? <Clouds key={side} list={now.list.slice(0, SHOWN)} /> : (
        <div className="people-none">
          <div aria-hidden className="flex justify-center">{[0, 1, 2].map((i) => <span key={i} className="peek"><span className="peek-box"><Puff /></span></span>)}</div>
          <p className="text-body text-ink-2 [overflow-wrap:anywhere]">{empty[side]}</p>
        </div>
      )}
      <dialog ref={all} aria-label={own ? "Your followers and who you follow" : `${name}'s followers and who they follow`} className="near people-all" {...beside} onClose={() => {
        state.listed.current = false; state.tidy();
        if (!any) head.current?.querySelector<HTMLElement>(":checked")?.focus(); // See all left with the last person, so the keyboard can't go back to it
      }}>
        <div className="people-bar">{tabs("People in the list")}<button type="button" className="btn btn-ghost btn-icon" aria-label="Close" title="Close" onClick={() => all.current?.close()}><X size={18} aria-hidden /></button></div>
        <List state={state} now={now} which={side} empty={empty[side]} close={() => all.current?.close()} />
      </dialog>
    </section>
  );
}

/** The newest people, each behind a cloud. A change moves the clouds that stay to their new places instead of jumping them. */
function Clouds({ list }: { list: Person[] }) {
  const box = useRef<HTMLUListElement>(null), was = useRef(new Map<string, [number, number]>());
  useLayoutEffect(() => {
    const now = new Map<string, [number, number]>();
    for (const li of box.current!.querySelectorAll<HTMLElement>(":scope > li")) {
      if (!li.offsetWidth) continue; // a narrow window hides the last ones
      const id = li.dataset.id!, x = li.offsetLeft, y = li.offsetTop, old = was.current.get(id);
      now.set(id, [x, y]);
      if (old && (old[0] !== x || old[1] !== y) && li.animate && !still()) li.animate([{ transform: `translate(${old[0] - x}px, ${old[1] - y}px)` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    }
    was.current = now;
  }, [list]);
  return (
    <ul ref={box} className="people-clouds">
      {list.map((p, i) => (
        <li key={p.id} data-id={p.id} style={{ "--i": i } as CSSProperties}>
          <Link to={`/profile?id=${p.id}`} className="peek" title={p.name}>
            <span aria-hidden className="peek-box"><span className="peek-face"><Small p={p} /></span><Puff /></span>
            <span className="peek-name">{p.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A low cloud with a dip in the middle, so whoever looks out from behind it keeps their face. One outline: overlapping puffs would show their own shading. */
export const Puff = () => { const shade = useId(); return <svg viewBox="0 0 120 50" aria-hidden className="puff"><linearGradient id={shade} x1=".2" x2=".5" y1="0" y2="1"><stop offset=".1" className="puff-top" /><stop offset="1" className="puff-low" /></linearGradient><path fill={`url(#${shade})`} d="M18 49 A16 16 0 0 1 11 19 A18 18 0 0 1 43 14 A15 15 0 0 1 72 19 A17 17 0 0 1 104 17 A16.5 16.5 0 0 1 103 49 Z" /></svg>; };

function List({ state, now, which, empty, close }: { state: State; now: Side; which: Which; empty: ReactNode; close: () => void }) {
  const { me, own, follow, remove, said } = state, box = useRef<HTMLDivElement>(null);
  // the button you pressed can leave with its row: the keyboard stays in the list instead of starting over
  useEffect(() => { if (box.current?.closest("dialog")?.open && document.activeElement === document.body) box.current.focus(); }, [now]);
  return (
    <>
      <FollowSaid said={said} />
      <div ref={box} tabIndex={-1} className="people-list" onClickCapture={(e) => /* closed first, so what you pressed can move the keyboard on the page */ { if ((e.target as Element).closest("a, .people-empty button")) close(); }}>
        {now.list.length ? <ul>
          {now.list.map((p) => (
            <li key={p.id}>
              <Link to={`/profile?id=${p.id}`} className="people-who"><Small p={p} />
                <span className="min-w-0"><b className="block truncate text-label font-semibold text-ink">{p.name}</b><span className="flex items-center gap-1 text-caption text-ink-2"><span className="truncate">@{p.username}</span>{!p.open && <Lock size={12} role="img" aria-label="Private" className="shrink-0" />}</span></span>
              </Link>
              {me && p.id !== me.id && <FollowButton name={p.name} on={p.yours} press={() => void follow(p, !p.yours)} />}
              {own && which === "followers" && <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={`Take ${p.name} off your followers`} title="Take off your followers" onClick={() => void remove(p)}><UserMinus size={15} aria-hidden /></button>}
            </li>
          ))}
        </ul> : <p className="people-empty">{empty}</p>}
        {now.n > 100 && now.list.length < now.n && <p className="px-2 pb-2 pt-3 text-caption text-ink-3">These are the newest {now.list.length} of {now.n.toLocaleString()}.</p>}
      </div>
    </>
  );
}
