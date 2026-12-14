# Four questions for Manuel

Date: 14 Dec 2026. Each has a recommendation. Work that does not depend on the answers goes on.

1. Where do the files live?
Options: Supabase free (1 GB storage, 5 GB egress a month, pauses after a week idle), Supabase Pro ($25 a month, 100 GB storage, 250 GB egress), Cloudflare R2 (10 GB free, no egress fees; the app's CSP needs its address).
Recommendation: Supabase free for the one-dock test and the first 58 items (they are small, well under 1 GB), then Pro before launch, because a project that pauses breaks sign-in and the shelf together. Keep R2 as a later move: the host is one constant, so switching is cheap.

2. AI budget?
Recommendation: Haiku 5.5 (`claude-haiku-5-5`) for simple asks, Sonnet 5.5 (`claude-sonnet-5-5`) for building whole themes; 60 requests a month and 10 a day per person; a global daily ceiling of $10. That is about $65 a month for 100 users (estimate in qloudy-premium.md). Reason: it keeps a bad day bounded and the numbers can be raised later from real usage.

3. Image service for AI wallpapers and icons?
Recommendation: decide after the first dock is live; start with prompts written to a file for Manuel and Shimul, and free-licence photos for wallpapers (wallpapers must be painted or photo, code-drawn ones were rejected three times). Reason: an image service costs per picture, and the shelf can open without it. When we choose, pick one with commercial-use terms and keep a provenance line per picture.

4. Payments?
Recommendation: Stripe, price decided with Shimul; I suggest a monthly plan priced so that 60 requests plus images stay under half the price. `PAYMENTS_READY` stays false until then, and the premium row is written only by the webhook. Reason: Manuel already has a partita IVA and Stripe works for payments in his name; nothing in the plan needs payments before the shelf is live.
