# QloudUI design rules

Read this before changing how the landing page, Qloudy Verse or the app looks. Decided on 26 December 2026 with Shimul's likes and dislikes. The research behind it is in [docs/research/trust-and-return.md](docs/research/trust-and-return.md).

## The idea

**The page is quiet, the desktops are loud.** People come to see a desktop they would love to have. Wallpapers, templates and the cloud carry the colour. Everything around them is white, pale sky or dark ink.

Two other rules follow from who it's for:

- **Anyone can use it.** Plain words, one clear next step, no jargon. It looks professional because it's careful, not because it's complicated.
- **Never push.** Say what's free first. Show what Premium adds once, with no pressure. Say what doesn't work yet.

## Likes and dislikes

| Yes | No |
|---|---|
| Strong type with big steps between sizes | Purple or lavender gradients |
| One left edge that every section shares | Glass, blurred panels, glossy buttons |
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

In the opening, each template writes the headline in its own hand: Nunito for Cumulus and Cloud Nine, JetBrains Mono for Midnight City, Arena and Catppuccin Mocha, Caveat for Lo-fi Room, Playfair Display for Ink & Paper and Study OS. Those three extra fonts (OFL, in `verse/fonts/`) belong to the templates and are used nowhere else on the page.

## Colour

| Name | Hex | For |
|---|---|---|
| Ink | `#0b1b3a` | Words, and the page's one dark section |
| Blue | `#1550cc` | Buttons and links. White on it is 6.9 to 1 |
| Sky | `#c3e2ff` to white | The top and the end of the landing page. The app's sky is a little paler, `#cde6ff` |
| Pale sky | `#f2f6fd` | Quiet areas |
| Rule | `#cfd9e8` | Lines between rows |

## Shape and depth

- Corners: 13 to 15 px on buttons, 20 px on areas, 15 to 18 px on pictures of screens, up to 26 px on the big desktop at the top.
- Buttons are flat. Blue is the next step: one in the page, plus the one in the menu bar that's always there. White with an edge is everything else. The app's own buttons keep their round ends.
- A shadow only where something really sits on top of something else: the menu bar, a chat window, the desktop in the hero.

## Movement

- **Every drop of Qloudy holds a whole desktop.** The first screen is a plain desktop. He's a cloud, so he rains: a drop falls with the next template already inside it, hits the screen, and that desktop floods out from the splash. Letters, icons and the menu bar change when the water reaches them. He does it once by himself, then one drop per scroll step, and wherever you click. At the end the page shrinks into a screen, and you can try on all eight. That's the big moment, and nothing below it competes with it. Rejected on 26 December 2026: a slanted seam that wiped from one picture to the next. Shimul saw a swipe, and any app could have it.
- A phone gets the same show, with the eight templates in two rows. A phone held sideways gets the finished desktop, with nothing moving.
- The cloud flies along as you scroll and lands in the corner as the chat button.
- "Put my old look back" wipes the drawing back to the old desktop, the way the app does on a real one.
- Everything stands still when the computer asks for less motion.

## Order of the landing page

1. The promise on a full-screen desktop, with the download for your computer right there. The menu bar has Download on every screen size.
2. How it works, in three steps.
3. **You can always go back**: what changes, what stays, and that it's still a preview. This comes before anyone is asked to download.
4. Get it, your own system first, with the unsigned warning explained in the same row as the button.
5. What you can do, with real pictures of the app.
6. Inside the app.
7. Wallpapers by colour, then the Monday set and one calm line about Premium.
8. Questions, and the end, which offers the download again.

## Words

Short and specific. A button says what happens. No invented numbers, users or reviews. Small public numbers stay off the page. Every changed text on the landing page needs its eight translations in `landing-lang/`.

## Tried and dropped

- **A small desktop window in the hero that typed its own requests**: nice, but it looked like every other product page. The whole page is the desktop now.
- **Download near the bottom**: people had to hunt for it.
- **"Two ways to a desktop you love"** and **"One look on every screen"**: both showed the same templates the hero and step two already show.
- **Three download cards**: rows are easier to compare, and leave room to be honest about each app.
- **The glass lens in the menu bar**: clever, but it was decoration.
