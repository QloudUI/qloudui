import type { Numbers, Social } from "../supabase/functions/_shared/admin.ts";
import { APPS } from "./get-app";
import { SITES } from "./profile-links";

export type { Numbers, Social };

/*
 * What the admin page works out from the server's numbers. Before the first reading there is null, never 0; between two readings a
 * number keeps its last one. Days are text, 2026-12-16, and months 2026-12.
 */
const mark = (id: string) => SITES.find((s) => s.id === id)!.mark;
/** at: the account's own address, where it's known. needs: what makes it update by itself (supabase/README.md). Marks: Simple Icons (CC0). */
export const ACCOUNTS: Record<Social, { name: string; at?: string; needs?: string; mark: string }> = {
  instagram: { name: "Instagram", at: "instagram.com/qloudui", needs: "a professional account linked to a Facebook Page, and a Meta key", mark: mark("instagram") },
  facebook: { name: "Facebook", at: "facebook.com/profile.php?id=61597604754708", needs: "a Facebook Page, as a personal profile has no numbers to read, and a Meta key", mark: mark("facebook") },
  x: { name: "X", at: "x.com/QloudUi", needs: "paid credits and a key from X", mark: mark("x") },
  reddit: { name: "Reddit", mark: mark("reddit") },
  tiktok: { name: "TikTok", at: "tiktok.com/@qloudui", mark: mark("tiktok") },
  youtube: { name: "YouTube", at: "youtube.com/@QloudUi", needs: "a free YouTube key", mark: mark("youtube") },
  threads: { name: "Threads", at: "threads.com/@qloudui", mark: mark("threads") },
  linkedin: { name: "LinkedIn", at: "linkedin.com/in/qloudui", mark: mark("linkedin") },
  pinterest: { name: "Pinterest", at: "pinterest.com/qloudui", mark: mark("pinterest") },
  bluesky: { name: "Bluesky", at: "bsky.app/profile/qloudui.bsky.social", mark: mark("bluesky") },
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

/** The day it was in Italy at a moment. */
export const italianDay = (at: string) => new Date(at).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }); // sv-SE writes 2026-12-16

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
/** tick: what stands under it, if anything. now and before: null where nothing was counted yet. beforeWhen: "" when there is nothing to put beside it. */
export type Bar = { tick: string; when: string; now: number | null; before: number | null; beforeWhen: string; current: boolean };
/** adds: the series counts things that happened (a day without any is 0, and a month is their sum); else it's a level, read now and then. from: the day counting them began. */
export function barsOf(s: Series, today: string, span: Span, adds: boolean, from = ""): Bar[] {
  const month = today.slice(0, 7), last = monthBack(today, 1), at = (day: string) => (day > today || day < from ? null : adds ? s[day] ?? 0 : lastBy(s, day));
  if (span === "year") return Array.from({ length: 12 }, (_, i) => monthBack(today, 11 - i)).map((m) => ({ tick: shortMonth(m), when: m === month ? `${fullMonth(m)} so far` : fullMonth(m), now: m < from.slice(0, 7) ? null : adds ? countIn(s, m) : lastBy(s, m), before: null, beforeWhen: "", current: m === month }));
  return Array.from({ length: daysIn(month) }, (_, i) => {
    const day = dayOf(month, i + 1), was = i < daysIn(last) ? dayOf(last, i + 1) : "";
    return { tick: i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : "", when: longDay(day), now: at(day), before: was ? at(was) : null, beforeWhen: was && longDay(was), current: true };
  });
}
/** Round numbers for the side of a chart, from 0 to at or above the highest bar, four steps at most. */
export function ticksFor(max: number): number[] {
  const ten = 10 ** Math.floor(Math.log10(Math.max(max, 1))), step = [0.1, 0.2, 0.5, 1, 2, 5].map((k) => k * ten).find((x) => x >= 1 && max / x <= 4) ?? ten * 5;
  return Array.from({ length: Math.max(1, Math.ceil(max / step)) + 1 }, (_, i) => i * step);
}

/* ---------- the website's visitors in detail ---------- */
/** The channels the counter knows (site_channel in supabase/migrations/20261216210000_visit_details.sql). One with a mark can have its own link: qloudui.com/?from=its-id. */
export const CHANNELS: Record<string, { name: string; mark?: string }> = {
  ...ACCOUNTS,
  github: { name: "GitHub", mark: mark("github") },
  producthunt: { name: "Product Hunt", mark: "M13.604 8.4h-3.405V12h3.405c.995 0 1.801-.806 1.801-1.801 0-.993-.805-1.799-1.801-1.799zM12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zm1.604 14.4h-3.405V18H7.801V6h5.804c2.319 0 4.2 1.88 4.2 4.199 0 2.321-1.881 4.201-4.201 4.201z" },
  hackernews: { name: "Hacker News", mark: "M0 24V0h24v24H0zM6.951 5.896l4.112 7.708v5.064h1.583v-4.972l4.148-7.799h-1.749l-2.457 4.875c-.372.745-.688 1.434-.688 1.434s-.297-.708-.651-1.434L8.831 5.896h-1.88z" },
  whatsapp: { name: "WhatsApp", mark: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" },
  search: { name: "Search engines" }, ai: { name: "AI assistants" }, other: { name: "Other websites" }, direct: { name: "Direct or unknown" },
};
const DEVICES: Record<string, string> = { windows: "Windows", mac: "Mac", linux: "Linux", chromebook: "Chromebook", iphone: "iPhone", ipad: "iPad", android: "Android", other: "Other" };
const regions = new Intl.DisplayNames("en", { type: "region" });
export type Kind = "source" | "device" | "country" | "hour";
export type Part = { key: string; name: string; visitors: number; made: number };
/** The visitors of this month or the last 12, by channel, device, country or hour, the most first. */
export function splitOf(n: Numbers, kind: Kind, span: Span): Part[] {
  const from = span === "month" ? n.today.slice(0, 7) : monthBack(n.today, 11), by = new Map<string, Part>();
  for (const [month, k, key, visitors, made] of n.split ?? []) {
    if (k !== kind || month < from) continue;
    const was = by.get(key), name = kind === "source" ? CHANNELS[key]?.name ?? key : kind === "device" ? DEVICES[key] ?? key : kind === "country" ? (key === "XX" ? "Unknown" : regions.of(key) ?? key) : key;
    by.set(key, { key, name, visitors: visitors + (was?.visitors ?? 0), made: made + (was?.made ?? 0) });
  }
  return [...by.values()].sort((a, b) => b.visitors - a.visitors || b.made - a.made || a.name.localeCompare(b.name));
}
const clock = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
/** A bar for each hour of the day, in Italy. */
export function hoursOf(n: Numbers, span: Span): Bar[] {
  const all = splitOf(n, "hour", span);
  return Array.from({ length: 24 }, (_, h) => ({ tick: h % 6 ? "" : clock(h), when: `${clock(h)} to ${clock(h + 1)}`, now: all.find((x) => +x.key === h)?.visitors ?? 0, before: null, beforeWhen: "", current: true }));
}

/** With fewer than this a sentence would say more about chance than about people: visitors for a share of them, and accounts for naming a channel. */
const FAIR = 50, FAIR_MADE = 5;
/** What the visitors' numbers say in words. Only what there are enough visitors for, so it can be empty. */
export function standsOut(n: Numbers, span: Span): string[] {
  const site = n.site ?? {}, out: string[] = [], sum = (p: { visitors: number }[]) => p.reduce((t, x) => t + x.visitors, 0);
  const back = (k: number) => new Date(date(n.today).getTime() - k * 86_400_000).toISOString().slice(0, 10);
  const week = (k: number) => Array.from({ length: 7 }, (_, i) => site[back(k + i)]?.[0] ?? 0).reduce((a, b) => a + b, 0), now = week(1), was = week(8);
  if (was >= FAIR && Object.keys(site).sort()[0] < back(14)) { // the very first day was counted only in part
    const by = Math.round((now / was - 1) * 100);
    out.push(`${num(now)} visitors in the last 7 full days, ${by ? `${num(Math.abs(by))}% ${by > 0 ? "more than" : "fewer than"}` : "about as many as"} in the 7 before.`);
  }
  // only the days on which opening the app was counted too
  const first = span === "month" ? n.today.slice(0, 7) : monthBack(n.today, 11), days = Object.entries(site).filter(([d, v]) => d >= first && typeof v[3] === "number").map(([, v]) => v), came = days.reduce((t, v) => t + v[0], 0);
  if (came >= FAIR) {
    const of100 = (i: 1 | 3) => { const p = (days.reduce((t, v) => t + (v[i] ?? 0), 0) / came) * 100; return p === 0 ? "none" : p < 1 ? "fewer than 1" : String(Math.round(p)); };
    out.push(`Of every 100 visitors, ${of100(3)} opened the app and ${of100(1)} made an account.`);
  }
  const named = splitOf(n, "source", span).filter((x) => CHANNELS[x.key]?.mark || x.key === "search" || x.key === "ai"), [best, next] = [...named].sort((a, b) => b.made - a.made);
  if (best && best.made >= FAIR_MADE && best.made > (next?.made ?? 0))
    out.push(`Of the channels with a name, ${best.name} brought the most accounts: ${num(best.made)} from ${num(best.visitors)} visitors.${named[0].visitors > best.visitors ? ` ${named[0].name} sent more people, ${num(named[0].visitors)}, and ${named[0].made ? num(named[0].made) : "none"} of them made one.` : ""}`);
  const hours = hoursOf(n, span).map((b) => b.now!), seen = hours.reduce((a, b) => a + b, 0), three = hours.map((v, h) => v + hours[(h + 1) % 24] + hours[(h + 2) % 24]), top = Math.max(...three);
  const h = three.map((v, i) => [v, hours[(i + 1) % 24], i]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0][2]; // of equal ones, the one with the busiest hour in its middle
  if (seen >= FAIR && top / seen >= 0.2) out.push(`The busiest three hours were ${clock(h)} to ${clock(h + 3)}, with ${Math.round((top / seen) * 100)}% of visitors.`);
  const devices = splitOf(n, "device", span), small = sum(devices.filter((x) => ["iphone", "ipad", "android"].includes(x.key))) / sum(devices);
  if (sum(devices) >= FAIR && small >= 0.25) out.push(`At least ${Math.round(small * 100)}% came on a phone or tablet, where the desktop app can't be installed.`);
  return out;
}

/* ---------- downloads of the desktop app ---------- */
export type Release = { version: string; day: string; windows: number; mac: number };
/** GitHub's answer about the app's releases, the newest first. A file missing from a release counts 0. */
export function releasesOf(all: { tag_name: string; published_at: string; assets: { name: string; download_count: number }[] }[]): Release[] {
  const count = (r: (typeof all)[number], file: string) => r.assets.find((a) => a.name === file)?.download_count ?? 0;
  return all.filter((r) => /^app-v\d/.test(r.tag_name)).map((r) => ({ version: r.tag_name.slice(5), day: italianDay(r.published_at), windows: count(r, APPS.windows.file), mac: count(r, APPS.mac.file) }));
}

/** Days from today until then, counted on the calendar. */
export const daysUntil = (today: string, until: string) => Math.round((date(italianDay(until)).getTime() - date(today).getTime()) / 86_400_000);
export const num = (n: number) => n.toLocaleString("en-GB");
export const signed = (n: number) => (n === 0 ? "No change" : `${n > 0 ? "+" : "−"}${num(Math.abs(n))}`);
