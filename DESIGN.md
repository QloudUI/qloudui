# QloudUI design rules

Read this before changing how the landing page, Qloudy Verse or the app looks. Decided on 26 December 2026 with Shimul's likes and dislikes. The research behind it is in [docs/research/trust-and-return.md](docs/research/trust-and-return.md).

## The idea

**The page is quiet, the desktops are loud.** People come to see a desktop they would love to have. Wallpapers, templates and the cloud carry the colour. Everything around them is white, pale sky or dark ink.

Two other rules follow from who it's for:

- **Anyone can use it.** Plain words, one clear next step, no jargon. It looks professional because it's careful, not because it's complicated.
- **Never push.** Premium themes may be the show, but say in the same breath what's free. No pressure, no countdowns on anything we sell. The one real countdown is the New Year opening (1 January 2027, each visitor's own midnight), which Shimul asked for; it goes when the site opens. Say what doesn't work yet.

## The countdown page

The one page that is dark: it's the night before. `opening/` holds it, and it goes when the site opens.

- **One bold thing:** the fogged window you wipe clear. Everything after it is something to touch: presents to try on, a ticket, windows that light up as midnight crosses the world, our social icons as balls you can throw.
- **An invitation, never a push.** Signing up is offered as a present to yourself ("Leave a present for next year's you."). Every theme and cursor can be tried without an account, "Not now" is as easy to press as yes, and the page says the door opens for everyone.
- **Real numbers only.** Your number and the first 1,000 come from the server.
- With reduced motion the window is a still, blurred picture and nothing moves by itself.

## Likes and dislikes

| Yes | No |
|---|---|
| Strong type with big steps between sizes | Purple or lavender gradients |
| One left edge that every section shares | Glass panels, blurred cards. Only buttons are glass |
| Real compositions: a list, a table of rows, a big picture | Glowing borders, blurry colour behind things |
| Real screens and our own pictures | Rows of three equal cards |
| One bold thing per screen | Small labels in pills above titles |
| Movement that answers something you did | The same fade-in on every section |

## Type

Nunito for headings and names, Figtree for everything you read or press. Both are open fonts (OFL) in `verse/fonts/`, and the landing page loads the same files. The app uses Nunito for headings and the computer's own font for the rest, so it still feels native. Japanese, Chinese and Russian use the system's fonts.

| Use | Size | Weight |
|---|---|---|
| Page headline | 44 to 86 px, line height 0.98 (36 to 52 px on a phone) | 850 |
| Section heading | 36 to 62 px, line height 1.02 | 850 |
| Row or card heading | 21 to 32 px | 800 |
| Reading text | 16 to 21 px, under 75 characters a line | 400 |

The page headline also shrinks on short windows, so the buttons are always in the first view.

In the opening, each theme writes the headline in its own hand: Nunito for Aero Dream, Garden Day, Pastel Pop and Desk Grid, Caveat for Attic Rain, Playfair Display for Ink Frame and Blue Hour, JetBrains Mono for Pixel Night and Cobalt Console. Those three extra fonts (OFL, in `verse/fonts/`) belong to the themes and are used nowhere else on the page.

## Colour

| Name | Hex | For |
|---|---|---|
| Ink | `#0b1b3a` | Words, and the page's one dark section |
| Blue | `#1550cc` | Buttons and links. White on it is 6.9 to 1 |
| Sky | `#c3e2ff` to white | The top and the end of the landing page. The app's sky is a little paler, `#cde6ff` |
| Pale sky | `#f2f6fd` | Quiet areas |
| Rule | `#cfd9e8` | Lines between rows |

## Shape and depth

- Corners: round ends on buttons, 20 px on areas, 15 to 18 px on pictures of screens, up to 26 px on the big desktop at the top.
- Buttons are liquid glass, in the app, in Qloudy Verse and on the landing page (Shimul asked for it on 26 Dec 2026: the cloud is made of water, so a button is a drop of it). One recipe: `desktop/src/glass.css` is the look, `desktop/src/glass.js` the movement.
  - Clear water is a normal button. Coloured water is the next step in its section, and ink is the chosen one of several. Over a picture, add `see-through`: on the website, on a computer in Chrome or Edge, the edge bends the picture. Everywhere else it's a soft blur.
  - The button swells about 5 px when the finger goes down, leans after it by 7 px at most, and wobbles for 0.64 seconds when you let go. Only scale and transform move. With less motion set, the light still answers and nothing moves.
  - Glass is for things you press. Everything else stays flat, and glass never lies on glass.
  - Words on a button need 4.5 to 1 against the pixels behind them. Lowest measured: 4.8.
- A shadow only where something really sits on top of something else: the menu bar, a chat window, the desktop in the hero.

## Movement

One idea runs through all of it: **Qloudy is a cloud, and desktops are his water.**

- **He rains desktops and drinks them back.** The first screen is a plain desktop. A drop falls with the next Premium theme already inside it, hits the screen, and that desktop floods out from the splash. Scroll up and he sucks it all up again: the picture pulls into a neck of water, the loose things and the letters go up with it, his belly swells and he swallows. Shimul loved the drop and asked for the sucking up on 26 December 2026. That's the big moment.
- **The opening shows the nine Premium themes** (Shimul, 26 December 2026), and says in the first lines that eight others are free and that Premium isn't on sale yet.
- **The demo is the second moment.** Attic Rain moves into a plain desktop part by part, from its real theme file, with the app's own moving picture (`SCENES.attic` in `desktop/src/live-scenes.ts`). The lamp comes on first, then the string lights. It plays once by itself and stays alive: rain, city lights, a cat that breathes. Every line under it makes its own part move.
- **Joining is shown, with a made-up person, and it starts with a search.** A word goes into Verse's search box, the pictures that don't fit leave, and the first one opens with our name on it. The three words find what Verse really finds for them. Then Mika types an address at example.com and a code, and our name turns into drops that the cloud drinks. The way on is Visit Qloudy Verse. Marked pictures appear in this demo and nowhere else on the landing page. The three pictures are free ones, so the promise is true: a free account takes the mark off free pictures, and Premium ones need Premium. The demo never sends anything, and it says so.
- **A small Qloudy visits what you point at**: a heading or a setting. He sits beside it, says one short thing, and goes home. The words are never needed to understand the page. He doesn't come over the demos, the cursor desk or the chat.
- **The cursor tiles open in place.** The desk is on top and the tiles stand in one strip under it. One tile is always open, wide enough for five of its pointers, spread as on Verse's cursor page: the one you point at, or else the one the desk wears. What it gains, the tile before gives back, so the row keeps its size and nothing covers the desk. The mouse turns into the pack you point at. Press, and the tile grows into the desk: each pointer flies to the thing it's used on, and the desk's things come up through the new colour. Two others were tried and taken out (Shimul, 26 December 2026): a big banner over the tiles, which pushed the desk off the screen, and a card floating over the tile, which covered the desk. Cat Paw is first, then the best-looking packs, no two alike (Shimul, 26 December 2026).
- **Premium is shown at work, and it starts with a feeling** (Shimul, 26 December 2026: "don't sell the product, sell the emotion"). "My grandmother's house in June" is typed large across the evening sky while Qloudy listens. The words go into the chat, a sheet of paper takes their place, and he rains paint on it: wet colour first, then the picture dries out of it. The camera visits each thing the wish named (roses, path, window), pulls back, and it's a desktop: Garden Day, part by part from its own file. A button plays a second wish, Pixel Night, where every drop is one big pixel. The page says it's scripted, that Premium isn't on sale and that the rest is free. No price and no buy button. Premium's evening sky (`--dusk`) is only behind Premium.
- **The agent's step shows only the free agent** (Shimul, 26 December 2026: "only show the free qloud agent how it works but show the cool stuff"). No Premium there. A sentence is typed into the real box, and every piece of it leaves the chat as a drop of water and lands on the part it changes: a drop with a template carries its picture, a drop with a colour has that colour. The wallpaper floods out from where it lands, the dock's icons jump over one by one, the clock glides. Undo closes the picture into a drop again and it flies back. Every sentence in it does the same in the app: `landing-hear.js` has the app's words, and a test says them to both.
- **Both stories hold still until they're told** (people scrolled past them). Time moves them along, scrolling hurries them, scrolling back winds them back, and touching the agent's chat hands it over at once. Same code for both (`reel` in landing.js).
- **The cloud's own chat keeps the app's Chat and Premium switch.** Its Premium side plays Pixel Night's wish and leads to the big one.
- **Every small demo works.** The settings under "What you can do with it" can be used, and so can the cursor desk: the link opens, the card moves, the divider slides.
- On the cursor desk the mouse is the chosen pack, so our cloud pointer steps aside there.
- A phone gets the same show. A phone held sideways gets the finished desktop, with nothing moving.
- The cloud flies along as you scroll and lands in the corner as the chat button.
- "Put my old look back" closes the new desktop into a circle, the way the app goes back on a real one.
- **In the app, Qloudy shows people around himself** (Shimul, 27 December 2026: "our Cloud UI agent will help the user by moving from that place to that place"). `desktop/src/tour.tsx`, started from How to use and from the first-visit card. He travels as a drop, sits on the real button, says one or two short sentences and presses it with a drop, and that drop carries the picture or the colour on to the desktop. Then it's the person's turn. Next is always theirs. He shows Apply and never presses it, and at the end he drinks it all up, so their own desktop is back unless they ask to keep the new one. No dark layer over the page: everything keeps working while he talks.
- Everything stands still when the computer asks for less motion. The demo is simply finished, and its button still works.

Where these ideas come from: [docs/research/landing-motion.md](docs/research/landing-motion.md).

## Order of the landing page

1. The promise on a full-screen desktop, with the download for your computer right there. The menu bar has Download on every screen size.
2. One real theme moves in (the demo).
3. How it works, in three steps.
4. Qloudy Verse: wallpapers by colour, then joining (the mark comes off), then cursors to try.
5. Qloudy Premium: a wish becomes a desktop, what a month holds, in the app's real numbers, and that it isn't on sale. The Monday set belongs here.
6. Inside the app, on the page's one dark area.
7. What you can do, as small settings you can use.
8. **You can always go back**: what changes, what stays, and that it's still a preview. This comes right before the downloads.
9. Get it, your own system first, with the unsigned warning explained in the same row as the button.
10. Questions, and the end, which offers the download again.

Numbers in the text are filled in by `scripts/build.mjs` from the app itself, so they can't go out of date. After a theme changes, run `npm run sync-templates`.

## Inside the app

It should feel like it belongs to the computer (Shimul, 27 December 2026: "behave like a native application", "not laggy", "they can still use it" on a slow PC).

**Behaves like the computer's own apps**

- The window opens where you left it, at the size you left it, and only once its first picture is ready.
- No browser menu on right-click, no text selecting by accident, no page zoom keys. Fields, code and messages still select and copy.
- On a Mac the window keeps Apple's own three buttons. On Windows we draw the bar, and Snap still works.
- Hidden or minimised, it gives memory back and draws nothing.

**Each page says things once**

- The page's own preview comes first, its settings beside it. Help sits under the thing it's about, and long lists start folded with the number of things inside.
- The Dashboard opens on your desktop, then today's mix, your changes and your own photo. Premium is one row you can open. The question "Which computer is this for?" is now a small Windows or Mac switch on that picture, because the app already knows which one it's on.
- **This PC** holds Windows' own settings: dark mode, title bars, the taskbar's place and buttons, seconds in the clock, animations. A drawing of a PC shows each one before you look at the real thing, and "Put the switches back" returns what you had. Light or dark isn't part of that: themes set it too and keep the old one, and two undo buttons for one setting lost the original. Settings Windows protects open in Windows Settings. We don't work around them.

**Moves like water, and never makes you wait**

- A new look falls into the preview as one drop of its own wallpaper and ripples out from where it lands, with a small water sound if sounds are on. Under a fifth of a second passes before the new look shows.
- A page you press for settles in 160 ms. From the keyboard it's simply there.
- When a theme lands on the real desktop, two rings cross the picture, and a button hides the window so you can see it.
- Only opacity, transform and a circle's clip move. With Light effects the drop is left out, and with less motion set there's a plain fade.

**Qloudy is there when it counts** (Shimul, 27 December 2026: "delightful moment", "don't make the application working slow")

- `qloudy.tsx` has his acts: waiting, no connection, sorry, happy. `moments.ts` decides when, and `moment-layer.tsx` shows one small card at the top of the window. The page under it keeps working, and it leaves by itself.
- He greets you when you sign in, and he's happy with you the first time you put a design on your desktop, find a wallpaper, download, ask him for something, or publish. Each happens once on a computer, one at a time. No line says "your first", because someone who was here before would know better.
- A new badge gets the same card with its medal. A badge you don't have shows its colours when you press it, and your profile names one next step. Premium is never that step.
- A wait shows nothing for a second. Then he waits with you, and after eight seconds the words say it's slow.
- Offline and failed pages say what still works, and try again by themselves when the connection is back. On the website that page is `sw.js`, in nine languages.
- With less motion he only fades. His one repeating act stops on Light effects and while you are away.
- In films, demos and gifts his designs show without the QloudUI mark. The public previews in Verse and the Marketplace keep it.

**Stays quick on a slow computer**

- Pictures draw one at a time, once the scroll calms down. A living wallpaper holds its last frame while the page moves.
- Measure with the processor slowed four times and no graphics chip. On 27 December 2026 the Dashboard's start blocked for 1.4 to 2.7 seconds (46 before), and most pages scroll at 17 to 18 ms a frame.

**New things come by themselves.** Themes, docks, taskbars, widgets, islands, plugins and wallpapers arrive from our site, checked against their fingerprint, with no update of the app. The Marketplace shows them first, under "New since your last visit". Cursor packs are still drawn by the app's own code, so a new pack needs an update.

## Words

Short and specific. A button says what happens. No invented numbers, users or reviews. Small public numbers stay off the page. Every changed text on the landing page needs its eight translations in `landing-lang/`.

## Tried and dropped

- **A small desktop window in the hero that typed its own requests**: nice, but it looked like every other product page. The whole page is the desktop now.
- **Download near the bottom**: people had to hunt for it.
- **"Two ways to a desktop you love"** and **"One look on every screen"**: both showed the same templates the hero and step two already show.
- **Three download cards**: rows are easier to compare, and leave room to be honest about each app.
- **The glass lens in the menu bar**: clever, but it was decoration.
- **A slanted seam that wiped from one picture to the next**: Shimul saw a swipe, and any app could have it.
- **The free templates in the opening**: they're the plainer ones, and the page has to show the best we have.
- **Pictures of the app's settings**: now they're small working models. You learn more from one press than from a picture.
- **The demo beside its list**: the screen was too small to be the star. The list is now a timeline under it.
