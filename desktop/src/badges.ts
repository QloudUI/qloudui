import type { Profile, Reward } from "./community";

/*
 * Badges on a Profile, worked out from what the server already holds, so none can be faked by the app and none needs a table.
 * shortcut: taking a theme down can take back First drop or Downpour; store earned badges on the server if that ever matters.
 * Early cloud is a surprise: it only shows once earned. On someone else's profile only earned public badges show;
 * First light isn't one, since the server only tells an account its own start date.
 */
export type Tone = "sky" | "mint" | "rain" | "storm" | "dawn" | "gold" | "discord";
export type Badge = { id: string; title: string; about: string; tone: Tone; earned: boolean; on?: string; hint?: string; progress?: [number, number]; discord?: true };
export type Facts = {
  joined: string; profile: Pick<Profile, "name" | "since" | "number"> | null; themes: { published_at: string }[];
  discord?: { since: string } | null; premium?: boolean; rewards?: Reward[];
};

const EARLY = 100, MANY = 5;

export function badgesOf(f: Facts, own: boolean): Badge[] {
  const dates = f.themes.map((t) => t.published_at).sort(), n = dates.length; // ISO dates sort by time
  const all: (Badge & { mine?: true; secret?: true })[] = [
    { id: "first-light", title: "First light", about: "Made a QloudUI account", tone: "dawn", earned: true, on: f.joined, mine: true },
    { id: "name-tag", title: "Name tag", about: "Picked a name for the Marketplace", tone: "sky", earned: !!f.profile, on: f.profile?.since, hint: "Pick your name above" },
    { id: "first-drop", title: "First drop", about: "Published a first theme", tone: "rain", earned: n >= 1, on: dates[0], hint: "Publish a theme on the Marketplace" },
    { id: "downpour", title: "Downpour", about: `Published ${MANY} themes`, tone: "storm", earned: n >= MANY, on: dates[MANY - 1], hint: `Publish ${MANY} themes`, progress: [Math.min(n, MANY), MANY] },
    { id: "early-cloud", title: "Early cloud", about: `One of the first ${EARLY} profiles`, tone: "mint", earned: !!f.profile?.number && f.profile.number <= EARLY, on: f.profile?.since, secret: true },
    { id: "linked-up", title: "Linked up", about: "Linked a Discord account", tone: "discord", earned: !!f.discord, on: f.discord?.since, hint: "Link Discord on this page", mine: true },
    { id: "silver-lining", title: "Silver lining", about: "Has Qloudy Premium", tone: "gold", earned: !!f.premium, hint: "Comes with Qloudy Premium", mine: true },
  ];
  const rewards: Badge[] = (f.rewards ?? []).map((r) => ({ id: `reward-${r.id}`, title: r.title, about: r.about || "Given by the QloudUI Discord", tone: "discord", earned: true, on: r.given_at, discord: true }));
  const shown = all.filter((b) => (own || !b.mine) && (b.earned || (own && !b.secret)))
    .map(({ mine: _m, secret: _s, ...b }): Badge => (b.earned ? { ...b, hint: undefined, progress: undefined } : { ...b, on: undefined }));
  return [...shown, ...(own ? rewards : [])];
}
