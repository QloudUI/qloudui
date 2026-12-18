import { pictureAt, type Picture } from "./links.ts";

/*
 * Qloudy looks the subject up before any model answers, so a theme starts from what the thing really is, whatever model is behind it:
 * "a theme for clash of clan" gets Wikipedia's lines and picture of Clash of Clans, not a guess at "some game". Wikipedia is free,
 * needs no key and is read openly as QloudUI. Only the subject's words go out, never who asked. A hit is kept only when its title is
 * named in the message and it reads as a named thing (a game, film, character, team...), so "calm study setup" finds nothing.
 */
export type Reference = { title: string; about: string; url: string; picture: Picture | null };
type Get = (url: string, init: RequestInit) => Promise<Response>;
const US = "QloudUI reference lookup (+https://qloudui.com)";
const API = "https://en.wikipedia.org/w/api.php";

// words that ask for something rather than name it
const NOISE = new Set("a an the and or of for to in on at with by from my me i we our your it its this that make build create give want need please can could would like style styled theme themes themed desktop wallpaper wallpapers background look looks vibe vibes setup set up new some something more less very really about inspired based version design aesthetic colours colors color colour pc laptop windows mac screen one bro just also realistic 4k 8k hd uhd cinematic cute cool dark darker light lighter bright brighter minimal minimalist clean modern simple calm cozy cosy colorful colourful trending".split(" "));
// what a page about a named thing says it is, in its first lines
const NAMED = /\b(video game|mobile game|game|film|movie|television series|tv series|series|anime|manga|comic|comics|superhero|fictional|character|franchise|band|musician|singer|rapper|footballer|team|club|brand|company|novel|book series|album|cartoon|sitcom|show|city|country|youtuber|streamer|esports|console|car|automobile|toy|board game|sport|festival|holiday|painter|artist|architect|studio|animation|manufacturer|fashion house|game series|smartphone|phone|device|product line)\b/i;

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, " ").trim();
/** The words that name the subject, from the person's own words. Empty when they name nothing. */
export function subjectOf(words: string): string[] {
  return norm(words.replace(/https?:\/\/\S+/g, " ").replace(/-/g, "")).split(/\s+/).filter((w) => (w.length > 1 || /\d/.test(w) || w === "v" || w === "x") && !NOISE.has(w)).slice(0, 8);
}
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx"];
/** 6 for "6" or "vi", else 0. */
const number = (w: string) => (/^\d{1,4}$/.test(w) ? Number(w) : ROMAN.indexOf(w) + 1);
/** Whether every word of the title (its "(film)" part aside) is in the message, allowing for "clan" and "clans", "spiderman" and "Spider-Man". */
export function named(title: string, subject: string[]): boolean {
  const words = norm(title.replace(/\s*\(.*?\)\s*/g, " ").replace(/:.*$/, "")).split(/\s+/).filter((w) => w && !NOISE.has(w)), t = words.some((w) => w.length > 2) ? words.filter((w) => w.length > 2 || /\d/.test(w)) : words, all = subject.join(" "), joined = subject.join("");
  if (!t.length || /^list of\b/i.test(title)) return false;
  const asked = subject.map(number).filter((n) => n), has = words.map(number).filter((n) => n);
  if (asked.length && !has.some((n) => asked.includes(n))) return false; // "gta 6" is not Grand Theft Auto V, and "the witcher 3" is not the show The Witcher
  const initials = words.filter((w) => /^[a-z]/.test(w)).map((w) => w[0]).join(""); // "gta" names Grand Theft Auto VI
  if (initials.length >= 3 && subject.some((s) => s.length >= 3 && initials.startsWith(s))) return true;
  return joined.includes(t.join("")) || t.every((w) => subject.some((s) => s === w || (s.length > 2 && w.startsWith(s)) || (w.length > 2 && s.startsWith(w))) || all.includes(w));
}

/** The best reference for the person's words, or null. Never throws, and gives up after a few seconds. */
export async function lookUp(words: string, get: Get, signal: AbortSignal): Promise<Reference | null> {
  const subject = subjectOf(words);
  if (!subject.length || subject.join(" ").length > 80) return null; // a long brief describes rather than names
  try {
    const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", redirects: "1", generator: "search", gsrsearch: subject.join(" "), gsrlimit: "3", prop: "extracts|pageimages|info", inprop: "url", exintro: "1", explaintext: "1", exchars: "1200", piprop: "thumbnail", pithumbsize: "800", pilicense: "any" });
    const r = await get(`${API}?${q}`, { signal, headers: { "user-agent": US, accept: "application/json" } });
    if (!r.ok) { await r.body?.cancel(); return null; }
    const pages: { index: number; title?: unknown; extract?: unknown; fullurl?: unknown; thumbnail?: { source?: unknown } }[] = (await r.json())?.query?.pages ?? [];
    const hit = pages.sort((a, b) => a.index - b.index).find((p) => typeof p.title === "string" && typeof p.extract === "string" && named(p.title, subject) && NAMED.test(p.extract.slice(0, 300)) && !/may (also )?refer to/i.test(p.extract.slice(0, 200)));
    if (!hit) return null;
    const src = hit.thumbnail?.source, picture = typeof src === "string" ? await pictureAt(src, get, signal, false) : null;
    // no tag of a stranger's can close <reference>
    return { title: (hit.title as string).replace(/[<>]/g, ""), about: (hit.extract as string).replace(/[<>]/g, "").replace(/\s+/g, " ").slice(0, 1200), url: typeof hit.fullurl === "string" ? hit.fullurl : "", picture };
  } catch { return null; }
}
