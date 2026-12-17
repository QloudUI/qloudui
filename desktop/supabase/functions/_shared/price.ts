/*
 * What an answer from Claude cost, from the token counts Anthropic sends back with it. Used by the server for Qloudy Premium and by the app
 * for someone's own key. Dollars for a million tokens: read, written, and read again from the cache (Anthropic's price list, November 2026).
 * shortcut: Haiku 5.5 costs more past 100,000 tokens in one message, which no chat here reaches.
 */
const PRICES: Record<string, [read: number, wrote: number, again: number]> = {
  "claude-sonnet-5-5": [2, 10, 0.1], "claude-sonnet-5": [2, 10, 0.2], "claude-opus-5-5": [4, 20, 0.2], "claude-opus-5": [5, 25, 0.5], "claude-opus-4-8": [5, 25, 0.5], "claude-haiku-5-5": [0.1, 0.5, 0.01],
};
const SEARCH = 0.01; // a web search; reading a page costs only its tokens

/** read and wrote are tokens. */
export type Spent = { read: number; wrote: number; searches: number; usd: number };
type Count = { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null; cache_creation?: { ephemeral_1h_input_tokens?: number | null } | null };
type Try = Count & { model?: string | null };
export type Usage = Count & { iterations?: Try[] | null; server_tool_use?: { web_search_requests?: number } | null };

/** undefined when the model has no price here: better no number than a wrong one. */
export function costOf({ model, usage: u }: { model?: string; usage?: Usage }): Spent | undefined {
  if (!u) return undefined;
  const all: Try[] = u.iterations?.length ? u.iterations : [u], tries = all.filter((t) => t.output_tokens > 0); // declined before writing anything is, with few exceptions, not billed
  const searches = u.server_tool_use?.web_search_requests ?? 0, sum: Spent = { read: 0, wrote: 0, searches, usd: searches * SEARCH };
  for (const t of tries) {
    const p = PRICES[t.model ?? model ?? ""], again = t.cache_read_input_tokens ?? 0, kept = t.cache_creation_input_tokens ?? 0, hour = Math.min(kept, t.cache_creation?.ephemeral_1h_input_tokens ?? 0);
    if (!p) return undefined;
    sum.read += t.input_tokens + again + kept; sum.wrote += t.output_tokens;
    sum.usd += (t.input_tokens * p[0] + (kept - hour) * p[0] * 1.25 + hour * p[0] * 2 + again * p[2] + t.output_tokens * p[1]) / 1e6; // keeping text in the cache costs a quarter more for five minutes, double for an hour
  }
  return sum;
}
/** OpenAI's counts for one picture. Dollars for a million tokens: $5 for the words read, $30 for the picture (its price list, December 2026). */
export type PictureUsage = { input_tokens?: number; output_tokens?: number };
export function pictureCost(u?: PictureUsage): Spent | undefined {
  const read = u?.input_tokens, wrote = u?.output_tokens;
  return typeof read === "number" && typeof wrote === "number" ? { read, wrote, searches: 0, usd: (read * 5 + wrote * 30) / 1e6 } : undefined;
}
export function add(list: (Spent | undefined)[]): Spent | undefined {
  const all = list.filter((s) => !!s);
  return all.length ? all.reduce((a, b) => ({ read: a.read + b.read, wrote: a.wrote + b.wrote, searches: a.searches + b.searches, usd: a.usd + b.usd })) : undefined;
}
/** Checks one that came over the network or off the disk. */
export function spentOf(x: unknown): Spent | undefined {
  const s = x as Spent, ok = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0;
  return s && ok(s.read) && ok(s.wrote) && ok(s.searches) && ok(s.usd) ? { read: s.read, wrote: s.wrote, searches: s.searches, usd: s.usd } : undefined;
}
