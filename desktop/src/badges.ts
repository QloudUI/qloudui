import type { Profile, Reward } from "./community";

/*
 * Badges on a Profile, worked out from what the server already holds, so none can be faked by the app and none needs a table.
 * shortcut: taking a theme down can take back First drop or Downpour; store earned badges on the server if that ever matters.
 * Early cloud is a surprise: it only shows once earned. On someone else's profile only earned ones show, and only if they show theirs:
 * the server hands out the facts behind them, or doesn't (profile_of in supabase/migrations).
 */
export type Tone = "sky" | "mint" | "rain" | "storm" | "dawn" | "gold" | "discord";
export type Badge = { id: string; title: string; about: string; tone: Tone; earned: boolean; on?: string; hint?: string; progress?: [number, number]; discord?: true };
export type Facts = {
  joined: string | null; profile: Pick<Profile, "since" | "number" | "bio"> | null; themes: { published_at: string }[];
  discord?: { since: string } | null; premium?: boolean; rewards?: Reward[];
};

/** What the first 1,000 who signed up on the New Year countdown get (supabase/migrations/20270102000000_early_birds.sql writes it, in these words). */
export const EARLY_BIRD = "Early bird";
export const EARLY = 100;
const MANY = 5; // both also in profile_of (supabase/migrations)

export function badgesOf(f: Facts, own: boolean): Badge[] {
  const dates = f.themes.map((t) => t.published_at).sort(), n = dates.length; // ISO dates sort by time
  const all: (Badge & { secret?: true })[] = [
    { id: "first-light", title: "First light", about: "Made a QloudUI account", tone: "dawn", earned: !!f.joined, on: f.joined ?? undefined },
    { id: "name-tag", title: "Name tag", about: "Wrote a bio, so people know who this is", tone: "sky", earned: !!f.profile?.bio, hint: "Write a bio in Edit profile" },
    { id: "first-drop", title: "First drop", about: "Published a first theme", tone: "rain", earned: n >= 1, on: dates[0], hint: "Publish a theme on the Marketplace" },
    { id: "downpour", title: "Downpour", about: `Published ${MANY} themes`, tone: "storm", earned: n >= MANY, on: dates[MANY - 1], hint: `Publish ${MANY} themes`, progress: [Math.min(n, MANY), MANY] },
    { id: "early-cloud", title: "Early cloud", about: `One of the first ${EARLY} profiles`, tone: "mint", earned: !!f.profile?.number && f.profile.number <= EARLY, on: f.profile?.since, secret: true },
    { id: "linked-up", title: "Linked up", about: "Joined the QloudUI community on Discord", tone: "discord", earned: !!f.discord, on: f.discord?.since, hint: "Get connected with the community on this page" },
    { id: "silver-lining", title: "Silver lining", about: "Has Qloudy Premium", tone: "gold", earned: !!f.premium, hint: "Comes with Qloudy Premium" },
  ];
  const rewards: Badge[] = (f.rewards ?? []).map((r) => r.title === EARLY_BIRD ? { id: "early-bird", title: r.title, about: r.about, tone: "dawn", earned: true, on: r.given_at } : ({ id: `reward-${r.id}`, title: r.title, about: r.about || "Given by the QloudUI Discord", tone: "discord", earned: true, on: r.given_at, discord: true }));
  const shown = all.filter((b) => b.earned || (own && !b.secret))
    .map(({ secret: _s, ...b }): Badge => (b.earned ? { ...b, hint: undefined, progress: undefined } : { ...b, on: undefined }));
  return [...shown, ...rewards];
}
