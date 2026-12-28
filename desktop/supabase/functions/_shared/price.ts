/*
 * What an answer from Claude cost, from the token counts Anthropic sends back with it. Used by the server for Qloudy Premium and by the app
 * for someone's own key. Dollars for a million tokens: read, written, and read again from the cache (Anthropic's price list, December 2026).
 * shortcut: Haiku 5.5 costs more past 100,000 tokens in one message, which no chat here reaches.
 */
const PRICES: Record<string, [read: number, wrote: number, again: number]> = {
  "claude-sonnet-5-6": [2, 10, 0.1], "claude-sonnet-5-5": [2, 10, 0.1], "claude-sonnet-5": [2, 10, 0.2], "claude-opus-5-5": [4, 20, 0.2], "claude-opus-5": [5, 25, 0.5], "claude-opus-4-8": [5, 25, 0.5], "claude-haiku-5-5": [0.1, 0.5, 0.01],
  // other companies' models (providers.ts), from their price lists of 19 Dec 2026
  "gemini-4-hydrogen": [1.5, 7.5, 0.075], "gemini-3.5-flash-lite": [0.3, 2.5, 0.03], "gpt-6.2-sol": [2, 10, 0.1], "gpt-6-luna": [0.1, 0.5, 0.01],
};
const SEARCH = 0.01, GOOGLE = 0.014; // a web search; reading a page costs only its tokens

/** read and wrote are tokens. */
export type Spent = { read: number; wrote: number; searches: number; usd: number };
type Count = { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null; cache_creation?: { ephemeral_1h_input_tokens?: number | null } | null };
type Try = Count & { model?: string | null };
export type Usage = Count & { iterations?: Try[] | null; server_tool_use?: { web_search_requests?: number } | null };

/** undefined when the model has no price here: better no number than a wrong one. */
export function costOf({ model, usage: u }: { model?: string; usage?: Usage }): Spent | undefined {
  if (!u) return undefined;
  const all: Try[] = u.iterations?.length ? u.iterations : [u], tries = all.filter((t) => t.output_tokens > 0); // declined before writing anything is, with few exceptions, not billed
  const searches = u.server_tool_use?.web_search_requests ?? 0, sum: Spent = { read: 0, wrote: 0, searches, usd: searches * (model?.startsWith("gemini") ? GOOGLE : SEARCH) };
  for (const t of tries) {
    const p = PRICES[t.model ?? model ?? ""], again = t.cache_read_input_tokens ?? 0, kept = t.cache_creation_input_tokens ?? 0, hour = Math.min(kept, t.cache_creation?.ephemeral_1h_input_tokens ?? 0);
    if (!p) return undefined;
    sum.read += t.input_tokens + again + kept; sum.wrote += t.output_tokens;
    sum.usd += (t.input_tokens * p[0] + (kept - hour) * p[0] * 1.25 + hour * p[0] * 2 + again * p[2] + t.output_tokens * p[1]) / 1e6; // keeping text in the cache costs a quarter more for five minutes, double for an hour
  }
  return sum;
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

/** The caps on Premium, from the function's env vars with these as the default when one is missing or isn't a positive number. day: dollars for all members in an Italian day. */
export function limitsOf(env: (k: string) => string | undefined) {
  const n = (k: string, fallback: number) => { const v = Number(env(k)); return Number.isFinite(v) && v > 0 ? v : fallback; };
  return { day: n("QLOUDY_DAY_USD", 10), memberDay: Math.floor(n("QLOUDY_MEMBER_DAY", 30)), memberMonth: n("QLOUDY_MEMBER_USD", 4) };
}
