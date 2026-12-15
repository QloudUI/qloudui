# Qloudy Premium server

Date: 14 Dec 2026, updated 15 Dec 2026. The chat runs on `desktop/supabase/functions/qloudy`, with the steps in `desktop/supabase/README.md`. Claude builds whole themes, drawn wallpapers, cursors, icons, widgets and automations (`desktop/src/agent-build.ts`). It answers in one piece instead of streaming, and counts 200 messages in any 31 days. The rest of this page is still a plan. `PAYMENTS_READY` stays false.

## Path from message to changed desktop
```
App (signed in)
  sends: request + short theme description + sign-in token
        |
        v
Edge Function `qloudy` (Supabase, Deno)
  1. verify the sign-in token  -> 401 if bad
  2. read `premium` row        -> 402 if not premium or expired
  3. check allowance           -> 429 if monthly or daily limit is used
  4. reserve the call (count +1), then call Claude
        |  key from Supabase secret ANTHROPIC_API_KEY, never in the app
        v
Claude (claude-sonnet-5-5, or claude-haiku-5-5 for small asks)
  streams back text + tool calls (apply_template, move_dock, catalogue_install, ...)
        |  streamed to the app (server-sent events)
        v
App: runCalls() in agent.ts re-validates every call
  -> changes the draft theme in one undoable step
  -> items from the Catalogue go through the same size, SHA-256 and schema checks
        |
        v
Function end: log tokens and cost only
```

## Checks
- Sign-in: same token the other functions check; the function checks it itself (`--no-verify-jwt`, as delete-account does).
- Premium row: `premium` is readable by its own account and written only with the secret key (payment webhook, later).
- Allowance: a `qloudy_usage` table (account, day, calls, input_tokens, output_tokens, cost_cents). RLS on, no policy for the app; only the function (secret key) writes. It holds numbers, never user text or replies. Cascade on account delete; included in export-data (it is the person's own usage).
- Limits live on the server: monthly allowance per account, a daily ceiling, a global daily ceiling as a stop-loss, max input size, max output tokens, max 8 tool calls per reply.

## Streaming
Free-plan Edge Functions stop at 150 s, so the function streams as soon as Claude starts and cuts off at 120 s with a plain message. One reply per request, no long loops on the server. The app, not the server, runs the tools, so the function never waits on the desktop.

## Tools
Same shape as agent.ts today. New tools: `catalogue_search` (the server looks in `catalogue` and returns ids only), `catalogue_install` (app installs after its own checks), `make_widget` and `make_theme` (return item JSON that the app validates like any stranger's file). "Calm study setup with a focus timer" becomes real items combined, colours matched to the wallpaper, one undo.

## Privacy
The function logs request id, account id, model, token counts, cost. It never stores the request, the theme description or the answer. Error logs strip the body.

## Cost estimate (an estimate; check Anthropic's pricing page before deciding)
Assumed prices per million tokens, from memory, not verified: Sonnet 5.5 about $3 in / $15 out; Haiku 5.5 about $1 in / $5 out.
One request: about 3,000 input tokens (system prompt, tools, theme summary) and 800 output.
- Sonnet 5.5: 3,000 x $3/M + 800 x $15/M = $0.009 + $0.012 = about $0.021.
- Haiku 5.5: $0.003 + $0.004 = about $0.007.
- With prompt caching on the fixed system prompt and tools the Sonnet input part drops by roughly half, so about $0.015.

Per month, 100 premium users at 60 requests each (6,000 requests):
- Sonnet 5.5: about $126, with caching about $90.
- Haiku 5.5: about $42.
- Mixed (Haiku for simple asks, Sonnet for whole-theme builds, 70/30): about $65.
Add images separately (see questions), Supabase Pro if chosen ($25), and payment fees. A sensible start: 60 requests a month, 10 a day, Haiku first, Sonnet for big builds; a global daily ceiling of $10.
