# Why people trust a site and come back

Written 26 December 2026. Sources as seen that day. Labels: [confirmed] is an official source or the study itself, [likely] is one good source.

## What we found

**People judge a page before they read it.**
- A page's looks are judged in about 50 milliseconds. [confirmed: [Lindgaard, 2006](https://tandfonline.com/doi/abs/10.1080/01449290500330448), [Nature news](https://www.nature.com/news/2006/060109/full/news060109-13.html)]
- In a study of 2,684 people, the look of the design came up in 46.1% of the comments about whether a site can be believed. [confirmed: [Stanford, 2002](https://credibility.stanford.edu/pdf/How_Do_People_Evaluate_a_Web_Site%27s_Credibility_v37.pdf)]
- Stanford's guidelines: show the real people behind a site, make contact easy, keep it updated, hold back on advertising, and fix small errors. [confirmed: [guidelines](http://credibility.stanford.edu/guidelines.html)]

**Duolingo: a small easy step, a good moment at the end, and room to miss a day.**
- Making the streak easier to keep raised day-14 retention by 3.3%. [confirmed, Duolingo's own numbers: [2020](https://blog.duolingo.com/improving-the-streak)]
- A milestone animation raised day-7 retention for new learners by 1.7%, and slack such as the Streak Freeze helps people stay. [confirmed, Duolingo's own numbers: [2022](https://blog.duolingo.com/how-duolingo-streak-builds-habit)]

**Revolut: polish on every screen, and an app that feels like yours.**
- The founders review every screen. [likely: [Lenny's Newsletter, May 2025](https://www.lennysnewsletter.com/p/how-revolut-trains-world-class-product-managers)]
- Personal themes and widgets, so the app "feels like home". [confirmed: [Revolut 10, 2023](https://www.revolut.com/blog/post/revolut-10/)]
- Rewards for all customers, including the ones who pay nothing. [confirmed: [October 2025](https://www.revolut.com/blog/post/turning-everyday-habits-into-meaningful-rewards/)]

**Discord: looks that change, and what you got stays yours.** [confirmed: [Shop FAQ, December 2026](https://support.discord.com/hc/articles/17162747936663)]

**Mondays feel like a fresh start.** People take up goals more at the start of a week. The study is about goals; using it for weekly sets is our own step. [confirmed: [Dai, Milkman and Riis, 2014](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2014.1901)]

**Tricks are a legal risk as well as a trust risk.** The EU's proposed Digital Fairness Act (11 November 2026) targets dark patterns and addictive features, and asks for renewal reminders and an easy way to cancel. It is still a proposal. [confirmed: [European Commission](https://commission.europa.eu/law/law-topic/consumer-protection-law/review-eu-consumer-law_en), [Pearl Cohen](https://www.pearlcohen.com/?p=18662)]

**Why people cancel.** 41% of US online adults say subscriptions are too hard to cancel, and two thirds want a pause. [likely: [Forrester](https://www.forrester.com/blogs/us-consumers-want-subscription-companies-to-do-better)]

## What we built from it

| Finding | In QloudUI |
|---|---|
| A good moment that asks for one small step | The week's set waits behind clouds on the first page of Qloudy Verse. One press parts them. It happens once a week. |
| Mondays | A new set every Monday: a Premium template, Premium wallpapers and a free cursor pack that match (`verse/weekly.js`). |
| Something for everyone, not only payers | The cursors in each set are free. The picture of the day is free. |
| Room to miss a day | No streak. After a break the page says how many new pictures there are since the last visit. Nothing is lost. |
| A good ending | After a download, a small cloud and the exact steps to put the picture on. |
| Feels like yours | Premium members have a title, High Flyer, on their profile. |
| Say it plainly | The Premium page says what the membership is, its limits, how to cancel, and that payments aren't open yet. |
| Kept up to date | The first page says when the newest picture went up. |

## What we don't do

No countdowns, no "only 3 left", no streak you can lose, no guilt messages, no made-up numbers or reviews. A set stays after its week is over.

## Adding a set

One line at the end of `verse/weekly.js`, dated the Monday after the last one. The build stops if something in it doesn't exist, and warns when fewer than three weeks are left. The nine sets there now run until the week of 22 February 2027. They use templates and wallpapers that were already in the library, so posts about them say "this week's set" and never "new wallpapers". When a set does hold something made that week, say so.

## The weekly rhythm

Nothing here is posted without a yes.

| Day | What | Where |
|---|---|---|
| Monday | The set: a short clip of the clouds parting, then the four pieces | Discord, Telegram, Instagram or X |
| Wednesday | The free cursor pack from the set, moving | TikTok, Reels, Discord |
| Friday | "Show your desktop": people post theirs, we share the ones they allow | Discord |
| Every day | The picture of the day is on the site by itself | Qloudy Verse |

At launch: the website and the app first, then one post on Product Hunt and the Reddit groups for desktop looks, each following that group's own rules on self-promotion. `docs/launch-checklist.md` has the steps that need an account or a decision.

Numbers to look at after four weeks: how many people come back within 7 days, how many open the set, and how many take the free pack. Visits are counted without cookies, so the first of these needs signed-in accounts only.
