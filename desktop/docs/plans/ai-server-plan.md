# The AI server behind Qloudy Premium

A plan for Shimul and Manuel, 14 December 2026. Wallpapers from the image model were built on 17 December, simpler than planned here: Claude in the chat writes the description and `functions/picture` asks OpenAI (`supabase/README.md`, Pictures). Not deployed or paid for yet, and the trial in step 0 hasn't run.

**Done means:** a Premium member types "a misty forest wallpaper", and within about a minute the picture is on their desktop and in their pictures. **Must not break:** the free app, the website, sign-in, or what we promise about privacy.

## The short version

- **No new server to rent.** One more function on the Supabase project we already have, built the same way as the Discord check.
- **OpenAI draws. Claude writes.** OpenAI's `gpt-image-2.6-flare` makes wallpapers and icons. Claude answers chats and designs themes.
- **Wallpapers and themes first, icons later.** Today a QloudUI theme can only put custom icons on desktop shortcuts, so an icon set wouldn't change the dock yet.
- **A 4K wallpaper costs about $0.11.** A set of 16 icons costs about $0.12, a whole theme about $0.20, a chat message about a tenth of a cent.
- **Members get a fixed number of "makes".** With 25 makes for 6.99 a month, a member who uses every limit costs us $4.16, and we keep about 4.88 after VAT and payment fees.
- **Try it before building it.** About $4.50 of tests tells us whether the results are good enough to sell.

## What each thing costs

| What | Made by | Cost each | Makes used |
|---|---|---|---|
| Wallpaper, 2560 × 1440 | OpenAI, high quality | $0.07 | 1 |
| Wallpaper, 3840 × 2160 (4K) | OpenAI, high quality | $0.11 | 1 |
| Icon set, 16 matching icons (later) | OpenAI, one sheet cut into 16 | $0.12 | 1 |
| Whole theme | Claude Sonnet 5.5, then a wallpaper | $0.20 | 2 |
| Chat message, with one picture attached | Claude Haiku 5.5 | $0.0012 | 0 |

Each picture price includes about $0.014 for Claude to turn a short sentence into a good picture description and for OpenAI to read it. The wallpaper size follows the person's screen.

How sure these are: OpenAI charges $30 per million picture tokens [confirmed]. Two separate tests counted the same number of tokens for a 4K picture [1][2]. The icon sheet and the Claude rows are my estimates from token prices, so the trial below has to confirm them.

### The most a member can cost in a month

This counts every make, five failed pictures we paid for and gave back, and all 200 chat messages, each at its biggest allowed size ($0.126 a make, $0.002 a chat).

| Price with VAT | Makes | We keep | Costs us at most | Left over |
|---|---|---|---|---|
| 4.99 | 15 | 3.34 | 2.90 | 0.44 |
| **6.99** | **25** | **4.88** | **4.16** | **0.72** |
| 9.99 | 40 | 7.19 | 6.04 | 1.15 |

"We keep" takes off 22% Italian VAT and then 5% + 0.50, which is Paddle's public fee [3]. Paddle is only the example; we haven't chosen a payment provider. The table treats one euro as one dollar to keep it simple. Income tax isn't in it.

Supabase's paid plan is $25 a month. At 6.99, that takes 35 members who use every limit, or 9 who use half.

## Why OpenAI for pictures

| | 4K wallpaper | Icons with a see-through background | Trains on what people type | Can under-18s use the app |
|---|---|---|---|---|
| **OpenAI** gpt-image-2.6 | $0.10 | Yes | No | Yes, with a parent's consent and safeguards |
| **Google** Nano Banana 3 | $0.11 | Yes | No (paid use) | **No** |
| **Black Forest Labs** FLUX 3.1 | $0.13 at about 4K | Not found in its docs | **Yes**, unless we opt out by email | Its website terms say 18+ |
| **Recraft** V4.1 | No 4K price found | Separate step, $0.01 | On by default on the website; API terms not read | Not checked |

Google is out because of one rule: its API can't be used in an app "likely to be accessed by individuals under the age of 18" [4]. QloudUI is free and open to everyone, so that could be us even if Premium itself were 18+.

We build for one provider, with the drawing in one small function. If OpenAI gets worse or dearer, we replace that function.

## What happens when someone asks

1. The app sends the sentence, the kind (wallpaper, icons, theme or chat) and the screen size, with the person's sign-in.
2. The function checks the sign-in, then the `premium` table. The app can't fake either.
3. It writes down the try, then runs OpenAI's free safety check on the sentence. A refused sentence uses no make but counts as a try.
4. The database sets the make aside, so it can't be spent twice. This happens before any money is spent.
5. Claude turns the sentence into a picture description. OpenAI draws it.
6. The picture goes straight back to the app. The app checks it like any picture someone adds, saves it on the computer and sets it, with Undo. The app makes sure there's room in the picture library before it asks, because the library stops at 100.
7. If no picture came back, the make is returned. Once OpenAI has started drawing we may have to pay anyway, so those returns stop at five a month.

**Themes** are two requests, so neither gets near Supabase's 150-second limit. First Claude fills in a short recipe: name, colours, dock, clock, widgets and a wallpaper idea. The app builds the theme from it through checked edits, so a bad answer can't produce a broken theme file. Qloudy Agent already has checked edits for the template, dock, clock and accent colour. The name, other colours and widgets need new ones. Then the app asks for the wallpaper as a normal picture. If that fails, the person keeps the theme with a built-in wallpaper and gets that make back. A theme only starts when two makes are left.

## What we build

- **One function, `make`**, with its logic in `supabase/functions/_shared/make.ts` so it can be tested with fake versions of OpenAI and Claude that cost nothing.
- **One table, `makes`**: id, account, kind, makes used, state (running, done, failed) and time. It never holds the sentence or the picture. Rows are deleted after 62 days. People can read their own rows, and only the server can write.
- **Two database functions.** `start_make` locks the person's `premium` row, checks the limits and sets the make aside. `finish_make` marks a running make done or failed, and can't touch a finished one. Only the server's secret key can call them, the same way `give_reward` works now.
- **In the app:** the request, a progress message, "12 makes left", and clear words for every refusal. `MAKING_READY` turns true last.
- **Delete my account** removes these rows on its own, because they hang off the account. **Download my data** gets them added.

## Limits, so nobody can empty the account

| Limit | Starting value | Stops |
|---|---|---|
| Makes | 25 in any 31 days | Heavy use costing more than it brings in |
| Makes given back after drawing started | 5 in any 31 days | Someone forcing failures that we still pay for |
| Tries, counting refused and failed ones | 40 a day | Someone testing the safety filter all day |
| At the same time | 1 per person | Scripts and double clicks |
| Chat messages, counting failed ones | 200 in any 31 days, 8 a minute | Chat used as a free Claude |
| What a chat can carry | 600 characters and one picture the app has shrunk | Whole books pasted in on our bill |
| Length of Claude's answers | 1,000 tokens for a description, 6,000 for a theme, 1,500 for a chat | One request running up a big bill |
| Picture size | The server picks one of two sizes, whatever the app asks for | A changed app asking for dearer pictures |
| Monthly cap at OpenAI | $50, with an email at $25 | Everything else going wrong |
| Monthly cap at Anthropic | $20, with an email at $10 | The same |
| Off switch | `MAKING_ON` secret | Lets us stop it in seconds without a new app version |

The server enforces all of these. The app only shows them.

"Any 31 days" matters. With a calendar month, someone could pay on the 31st, use 25 makes, and get 25 more the next day. With 30 days, a 31-day month has the same hole.

A make stuck on "running" for five minutes counts as failed after drawing started, so it uses one of the five returns.

When a cap is reached, pictures stop for every member. OpenAI's cap can also overshoot a little. $50 covers about 15 members using every limit, so both caps go up as members join.

PDFs and text files can't go into Premium chat at first, because one long file can cost more than the rest of the chat together. The app currently tells people that reading files will come with Premium, and the Premium screen lists icons. Both have to match what's really open at launch.

## Privacy and safety

- **Our server keeps no sentences and no pictures.** Logs hold only the kind, the time taken and an error code, because a provider's error message can repeat what someone typed.
- **OpenAI and Anthropic keep them for up to 30 days** to catch abuse, longer if something is flagged. Neither trains on them by default [5][6]. The app has to say this before the first make, and the privacy policy needs it too.
- **This data leaves the EU.** OpenAI's newest picture models can't be kept in the EU. The previous version, 2.5, can, but only after a sales contact and extra approval [7]. Before launch we accept each company's data processing agreement, the contract that says what they may do with our members' data.
- **We never add** someone's email, name or account id. What they type and the picture they attach do get sent, without the file's name. OpenAI asks for a code per person so it can block one abuser instead of all of us. We send a scrambled code that only our server can link to an account.
- **Keys stay on the server**, in Supabase secrets. They never go in the app, the repo or a chat.
- **No real people and no brand logos.** Claude's instructions say so, and OpenAI's own filter stays on its normal setting. Version one doesn't send people's photos to the picture maker at all.
- **Premium is 18+ at first.** Both companies allow younger users, but only with age checks, a parent's consent and monitoring. That's a project of its own.
- **Three sentences we show today stop being true** and change before launch: "Two things go online" in Settings, "I don't send anything anywhere" from the built-in helper, and "AI chats" staying on the computer in our data security plan. They stay true for people without Premium, so the new wording says exactly that.
- **AI pictures stay marked.** EU rules on marking AI pictures have applied since 2 August 2026 [8]. OpenAI puts a hidden mark and an origin label in each file [9], so the app saves the original wallpaper file. Some steps make a new copy and lose the label: publishing to the Marketplace, cutting up an icon sheet and applying a WebP wallpaper. So we ask OpenAI for JPEG wallpapers, and the app keeps its own "Made with AI" note that stays with the picture and with any theme that uses it, published ones included.

## Build order

Each piece is small, can be tested alone, and ends in something you can look at.

0. **Trial, about $4.50, no server.** 20 wallpapers, 20 theme recipes and 20 chats (each on both Claude models) from a script on Shimul's computer. Pass: Shimul would put at least 15 of the 20 wallpapers on their own desktop, and the real bill is within 20% of the table. Icons get their own small trial when their turn comes.
1. **Table and limits.** Tests: two requests at the same moment can't use the last make twice, an expired Premium is refused, a failure gives the make back, the sixth paid failure doesn't, and one account can't see another's rows.
2. **The function with fake providers.** Tests: no sign-in, no Premium, refused sentence, oversized request, slow provider, dropped connection, broken answer, off switch, and no typed text in the logs.
3. **Wallpapers in the app**, from asking to Undo. Then real keys, with Premium given by hand to Shimul and Manuel only.
4. **Themes, then chat.** Icons come after that, once a theme can put them somewhere people will notice.
5. **Security check** by someone who didn't build it. Then the privacy work: the three sentences above, the privacy policy with the list of companies that see the data, our legal reason for using it, whether the law asks for a written risk assessment, and the 18+ step.
6. **Payments**, as a separate plan. Nothing opens to the public before this. That plan must end Premium as soon as a payment is refunded, sort out the 14-day right to cancel at checkout (check this with a lawyer), and stop a subscription moving to a new account with a fresh count.

Running the SQL on the live database, deploying, and each cost are separate yeses from Shimul. The database has no backups on the free plan. Move to the paid plan before step 1 goes live: it adds daily backups and stops the project pausing after a quiet week.

## What could go wrong

- **The pictures look like generic AI.** This is the biggest risk, because people can make generic pictures elsewhere for free. The trial answers it for $2.28 of wallpapers.
- **Slow days.** A 4K picture took 42 to 49 seconds in one test of OpenAI's slower version [1], but a launch-week test saw waits over four minutes [10]. We stop at two minutes and return the make, and may still pay for that picture.
- **The connection drops just as the picture arrives.** We don't store pictures, so it's lost and the make is used. If that happens often, we add a private one-hour store.
- **Prices change.** They're in one place in the code, and the caps hold either way.

## Decisions

For Shimul and Manuel together:

1. **The trial budget:** about $4.50 of use, but each company sells at least $5 of credit, so $10 up front. Shimul's Max plan includes $100 a month of Claude API credit that could cover Claude's part [11]. Claiming it means accepting terms, so only Shimul can do that.
2. **Who owns and pays** for the OpenAI, Anthropic and Supabase accounts.
3. **Price and makes.** My pick is 6.99 with 25 makes. Set the final numbers after the trial.

To check with someone who knows the law: whether calling it "Qloudy" makes us the "provider" under the EU AI Act, which has more duties than simply using OpenAI's model.

### Keys, when the trial gets a yes

| Name | Where it's made | Where it goes | Cap |
|---|---|---|---|
| `qloudui-trial-images` | OpenAI | Local `.env`, deleted after the trial | $5 |
| `qloudui-trial-text` | Anthropic | Local `.env`, deleted after the trial | $5 |
| `qloudui-make-images` | OpenAI | Supabase secret `OPENAI_API_KEY` | $50 a month |
| `qloudui-make-text` | Anthropic | Supabase secret `ANTHROPIC_API_KEY` | $20 a month |

## Left out on purpose

A second picture provider, a waiting line for jobs, stored pictures, editing a picture by chat, pictures from people's photos, PDFs in chat, video, buying extra makes, and an admin page. Add one when members ask for it.

## Sources

All seen on 14 December 2026. [confirmed] is the company's own page. [likely] is one good outside source.

1. 4K size, tokens and time: [PPT Master's measurements](https://github.com/hugohe3/ppt-master/blob/main/docs/image-generation.md), measured 9 December 2026 [likely]
2. The same token count from a second test: [reAPI](https://reapi.ai/resources/gpt-image-2-6-api-pricing), 3 December 2026 [likely; it resells API access]. Price per token: [OpenAI pricing](https://developers.openai.com/api/docs/pricing) [confirmed]. Sizes and see-through backgrounds: [OpenAI image guide](https://developers.openai.com/api/docs/guides/image-generation) [confirmed]
3. [Paddle pricing](https://www.paddle.com/pricing) [confirmed]
4. [Gemini API terms](https://aistudio.google.com/docs/terms), in force since 23 March 2026 [confirmed]. Prices: [Gemini pricing](https://aistudio.google.com/docs/pricing) [confirmed]
5. [OpenAI: your data](https://developers.openai.com/api/docs/guides/your-data) [confirmed]. Under-18s: [OpenAI guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) and [Services Agreement 3.3](https://openai.com/policies/services-agreement/) [confirmed]. Code per person: [OpenAI safety checks](https://developers.openai.com/api/docs/guides/safety-checks) [confirmed]
6. Anthropic: [how long data is kept](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), 1 July 2026, and [training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training), 18 August 2026 [confirmed]. [Serving minors](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors) [confirmed, read through search only]
7. [OpenAI data residency](https://developers.openai.com/api/docs/guides/data-residency.md) [confirmed]
8. EU AI Act, Article 50: [Morgan Lewis](https://www.morganlewis.com/ru/blogs/sourcingatmorganlewis/2026/08/eu-ai-acts-transparency-rules-what-went-into-effect-on-2-august) and [Goodwin](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force), August 2026 [likely; law firms, not the law itself]
9. [OpenAI: origin labels and hidden marks](https://help.openai.com/en/articles/8912793-c2pa-and-synthid-in-openai-generated-images) [confirmed, read through search only]
10. [SeedVideo's 51 paid tests](https://www.seeddance.io/blog/gpt-image-2-6-price), 10 November 2026 [likely]
11. [Claude API credits for Max](https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers) [confirmed]. Claude prices: [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) [confirmed]

Also used: [Supabase limits](https://supabase.com/docs/guides/functions/limits) and [pricing](https://supabase.com/pricing); [OpenAI spending limits](https://developers.openai.com/api/docs/guides/rate-limits); Black Forest Labs [release notes](https://docs.bfl.ai/release-notes), [EU API terms](https://bfl.ai/legal/eu-api-service-terms) and [terms](https://bfl.ai/legal/terms-of-service); Recraft [API prices](https://www.recraft.ai/docs/api-reference/pricing) and [terms](https://www.recraft.ai/terms) [all confirmed].

### Token guesses behind the Claude rows

Counted as if nothing was saved from an earlier request, and rounded up, so these are on the high side. Output includes Claude's thinking.

| Job | Model | Instructions | New text | Output |
|---|---|---|---|---|
| Picture description | Sonnet 5.5 | 2,000 | 600 | 500 |
| Theme recipe | Sonnet 5.5 | 9,000 | 1,500 | 6,000 |
| Chat, one picture attached | Haiku 5.5 | 3,000 | 4,500 | 700 |

The same chat on Sonnet costs $0.024, or $4.70 for 200 messages, which is nearly all a 6.99 member brings in. The trial runs both on the same 20 requests to see whether Haiku is good enough. A theme recipe on Opus 5.5 would cost $0.17 instead of $0.09.
