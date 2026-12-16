import type { Numbers, Social } from "../supabase/functions/_shared/admin.ts";
import { SITES } from "./profile-links";

export type { Numbers, Social };

/*
 * What the admin page works out from the server's numbers. Before the first reading there is null, never 0; between two readings a
 * number keeps its last one. Days are text, 2026-12-16, and months 2026-12.
 */
const mark = (id: string) => SITES.find((s) => s.id === id)!.mark;
/** at: the account's own address, where it's known. key: it can update by itself once its key is on the server (supabase/README.md). Marks: Simple Icons (CC0). */
export const ACCOUNTS: Record<Social, { name: string; at?: string; key?: true; mark: string }> = {
  instagram: { name: "Instagram", key: true, mark: mark("instagram") },
  facebook: { name: "Facebook", key: true, mark: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" },
  x: { name: "X", at: "x.com/QloudUi", key: true, mark: mark("x") },
  reddit: { name: "Reddit", mark: mark("reddit") },
  tiktok: { name: "TikTok", mark: mark("tiktok") },
  youtube: { name: "YouTube", at: "youtube.com/@QloudUi", key: true, mark: mark("youtube") },
  threads: { name: "Threads", mark: "M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" },
  linkedin: { name: "LinkedIn", mark: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
  bluesky: { name: "Bluesky", at: "bsky.app/profile/qloudui.bsky.social", mark: "M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8Z" },
  discord: { name: "Discord", at: "discord.gg/2yVZHESvrr", mark: "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" },
};
export const IDS = Object.keys(ACCOUNTS) as Social[];

/* ---------- days and months ---------- */
const date = (day: string) => new Date(`${day.length === 7 ? `${day}-01` : day}T12:00:00Z`);
const said = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }); return (day: string) => f.format(date(day)); };
export const shortDay = said({ day: "numeric", month: "short" }), longDay = said({ day: "numeric", month: "long" }), fullDay = said({ day: "numeric", month: "long", year: "numeric" });
export const monthName = said({ month: "long" }), shortMonth = said({ month: "short" }), fullMonth = said({ month: "long", year: "numeric" });
/** The month n before the one this day is in. */
export const monthBack = (day: string, n: number) => new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1 - n, 1)).toISOString().slice(0, 7);
export const daysIn = (month: string) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
const dayOf = (month: string, d: number) => `${month}-${String(d).padStart(2, "0")}`;

/* ---------- series: a number for some days ---------- */
export type Series = Record<string, number>;
/** One account's (or "active", "premium") readings by day. */
export function seriesOf(n: Numbers, name: string, what: "people" | "posts" = "people"): Series {
  return Object.fromEntries(n.readings.filter((r) => r.name === name && r[what] !== null).map((r) => [r.day, r[what]!]));
}
/** Several accounts as one. An account not read on a day counts with its last reading before it, so one that didn't answer doesn't look like a fall. */
export function sumOf(all: Series[]): Series {
  const days = [...new Set(all.flatMap((s) => Object.keys(s)))].sort(), last = all.map(() => 0);
  return Object.fromEntries(days.map((day) => { all.forEach((s, i) => { last[i] = s[day] ?? last[i]; }); return [day, last.reduce((a, b) => a + b, 0)]; }));
}
/** The day of the last reading by the end of a day or a month, or of all, and that reading. */
export const dayBy = (s: Series, end = "9999") => Object.keys(s).filter((d) => d.slice(0, end.length) <= end).sort().pop();
export const lastBy = (s: Series, end?: string): number | null => s[dayBy(s, end) ?? ""] ?? null;
/** What several accounts grew by since the end of a month, as the total they would have had then. One counted for the first time since isn't growth, so it's left out. */
export function sumBy(all: Series[], end: string): number | null {
  const both = all.filter((s) => lastBy(s, end) !== null);
  return both.length ? lastBy(sumOf(all))! - both.reduce((t, s) => t + lastBy(s)! - lastBy(s, end)!, 0) : null;
}
/** Things that happened in a month, up to a day of it. */
export const countIn = (s: Series, month: string, upTo = 31) => Object.entries(s).reduce((t, [d, n]) => (d.startsWith(month) && +d.slice(8) <= upTo ? t + n : t), 0);

/* ---------- bars ---------- */
/** month: each day of this month beside the same day of last month. year: the last 12 months. */
export type Span = "month" | "year";
/** now and before: null where nothing was counted yet. beforeWhen: "" when there is nothing to put beside it. */
export type Bar = { tick: string; when: string; now: number | null; before: number | null; beforeWhen: string; current: boolean };
/** adds: the series counts things that happened (a day without any is 0, and a month is their sum); else it's a level, read now and then. from: the day counting them began. */
export function barsOf(s: Series, today: string, span: Span, adds: boolean, from = ""): Bar[] {
  const month = today.slice(0, 7), last = monthBack(today, 1), at = (day: string) => (day > today || day < from ? null : adds ? s[day] ?? 0 : lastBy(s, day));
  if (span === "year") return Array.from({ length: 12 }, (_, i) => monthBack(today, 11 - i)).map((m) => ({ tick: shortMonth(m), when: m === month ? `${fullMonth(m)} so far` : fullMonth(m), now: m < from.slice(0, 7) ? null : adds ? countIn(s, m) : lastBy(s, m), before: null, beforeWhen: "", current: m === month }));
  return Array.from({ length: daysIn(month) }, (_, i) => {
    const day = dayOf(month, i + 1), was = i < daysIn(last) ? dayOf(last, i + 1) : "";
    return { tick: String(i + 1), when: longDay(day), now: at(day), before: was ? at(was) : null, beforeWhen: was && longDay(was), current: true };
  });
}
/** Round numbers for the side of a chart, from 0 to at or above the highest bar, four steps at most. */
export function ticksFor(max: number): number[] {
  const ten = 10 ** Math.floor(Math.log10(Math.max(max, 1))), step = [0.1, 0.2, 0.5, 1, 2, 5].map((k) => k * ten).find((x) => x >= 1 && max / x <= 4) ?? ten * 5;
  return Array.from({ length: Math.max(1, Math.ceil(max / step)) + 1 }, (_, i) => i * step);
}

/** Days from today until then, counted on the calendar. */
export const daysUntil = (today: string, until: string) => Math.round((date(new Date(until).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" })).getTime() - date(today).getTime()) / 86_400_000);
export const num = (n: number) => n.toLocaleString("en-GB");
export const signed = (n: number) => (n === 0 ? "No change" : `${n > 0 ? "+" : "−"}${num(Math.abs(n))}`);
