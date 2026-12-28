// What people type when they look for something we have: a page for each of a few subjects, and two guides (scripts/verse.mjs writes them).
// A page belongs here only if its pictures were chosen by looking at them and its words help someone pick. Many thin pages made for a search
// engine are against Google's rules (developers.google.com/search/docs/essentials/spam-policies, "scaled content abuse") and pull the good ones down.
// In the texts, [words](address) is a link, and an address without a slash in front is one in Qloudy Verse.

/** Wallpapers by subject, across the categories. ids: the best one first; it's the picture people see when the page is shared.
    words: a picture added later joins the end of the page by itself when library/index.json gives it one of these, and none of not. */
export const SUBJECTS = [
  { at: 'cloud-wallpapers', words: ['cloud', 'clouds'], name: 'Clouds', title: 'Cloud wallpapers', line: (n, live) => `${n} skies for your desktop: seas of cloud, tall summer clouds, and pink ones at sunset. All in 4K, and ${live} of them can move.`,
    ids: ['cloud-sea', 'sky-train', 'summer-hill', 'boy-and-whale', 'floating-castle', 'above-storm', 'floating-islands', 'sky-metropolis', 'rooftop-anime-dusk', 'city-balcony', 'dragon-ridge', 'biplane-fields', 'meadow-wind', 'motorcycle-pass', 'giant-relic', 'storm-coast'],
    pick: ['For a calm screen, take [Above the clouds](cloud-sea/). The left half is mist and pale sky, so your icons stay easy to read.',
      'For summer, [Wind on the summer hill](summer-hill/) and [Train across the flooded plain](sky-train/) have tall white clouds on bright blue.',
      'For a dark room, [Window seat](above-storm/) is nearly black around one lit plane window.'] },
  { at: 'rain-wallpapers', words: ['rain', 'rainy'], name: 'Rain', title: 'Rain wallpapers', line: (n, live) => `${n} rainy days, from a corner cafe at dusk to a train station drawn in pixels. All in 4K, and ${live} of them can move.`,
    ids: ['rain-cafe', 'red-umbrella', 'loft-rain', 'window-rain-city', 'neon-umbrellas', 'tokyo-alley', 'pixel-rain-station', 'anime-shrine-rain', 'spring-rain-garden', 'coffee-rain', 'rooftop-rain', 'arcade-street', 'rickshaw-rain', 'wild-roses-rain', 'ramen-night'],
    pick: ['For late work, [Rainy window desk](loft-rain/) is dark blue with one warm lamp on the right.',
      'If you keep many icons on your desktop, [Rain on the window](window-rain-city/) has only soft lights behind the drops, so text over it stays readable.',
      '[First spring rain](spring-rain-garden/) is bright: a green garden and a cherry tree, seen from a dry porch.'] },
  { at: 'lofi-wallpapers', words: ['lofi'], name: 'Lofi', title: 'Lofi wallpapers', line: (n, live) => `${n} quiet rooms, late trains and warm lamps, for studying or slowing down. All in 4K, and ${live} of them can move.`,
    ids: ['loft-rain', 'anime-train-night', 'bunk-blue-hour', 'cat-roof-moon', 'rain-cafe', 'orange-trees-room', 'ramen-night', 'corgi-train', 'anime-starfield-hill', 'rooftop-anime-dusk', 'city-balcony', 'fireplace-cabin', 'coffee-rain', 'library-morning', 'kitten-window', 'wizard-study'],
    pick: ['For a long study night, try [Last train home](anime-train-night/): someone dozes at the window while the city goes past.',
      '[Retro room at dusk](orange-trees-room/) has the record player and the orange lamp.',
      'By day, [Cat in the sun](kitten-window/) and [First one in the library](library-morning/) are lit by the sun through a window.'] },
  { at: 'japan-wallpapers', words: ['japan', 'torii', 'kyoto', 'tokyo'], not: ['car'], name: 'Japan', title: 'Japan wallpapers', line: (n, live) => `${n} pictures inspired by Japan: shrines under cherry trees, lantern lanes, and ink on paper. All in 4K, and ${live} of them can move.`,
    ids: ['blossom-shrine', 'cherry-canal', 'kyoto-snow', 'tokyo-alley', 'anime-shrine-rain', 'paper-lantern-girl', 'wisteria-tunnel', 'red-umbrella', 'spring-rain-garden', 'samurai-reeds', 'ink-mountains', 'ramen-night', 'matcha-calm'],
    pick: ['These are pictures made with AI, so don’t look for the real place on a map.',
      'For spring, [Shrine under the blossoms](blossom-shrine/) and [Petals on the canal](cherry-canal/) are pink.',
      'For a plain desktop, [Ink mountains](ink-mountains/) and [Duel in the reeds](samurai-reeds/) leave most of the paper empty.'] },
  { at: 'winter-wallpapers', words: ['snow', 'christmas'], name: 'Winter', title: 'Winter wallpapers', line: (n, live) => `${n} pictures of snow and long nights: a lit cabin, a white wolf, a steam train in the drifts. All in 4K, and ${live} of them can move.`,
    ids: ['cabin-snow', 'wolf-snow', 'red-fox-snow', 'steam-winter', 'kyoto-snow', 'snow-swordswoman', 'aurora-jetty', 'aurora-fjord', 'bunk-blue-hour', 'fireplace-cabin', 'christmas-window'],
    pick: ['[The white wolf](wolf-snow/) and [Fox in the birches](red-fox-snow/) are bright white, good for a sunny desk.',
      'At night, [Cabin in deep snow](cabin-snow/) and [Fire in the cabin](fireplace-cabin/) are easier on the eyes.',
      '[Christmas morning](christmas-window/) has the tree and the gifts. Most of the others still fit in February.'] },
];

/** Cursor packs by what people ask for. The groups on the Cursors page stay as they are; a pack can be on more than one of these.
    A pack added later joins by itself when one of its tags in the catalogue is the page's address (anime, cute, black). */
export const CURSOR_KINDS = [
  { at: 'anime', name: 'Anime', title: 'Anime cursors', line: (n) => `${n} animated packs with the moves of anime: a charged punch, a blade that cuts the moon, a fox with nine tails. For Windows 11 and 10.`,
    packs: ['moon-blade', 'magical-girl', 'spirit-fox', 'shadow-king', 'power-up', 'final-punch', 'shadow-ninja', 'void-burst', 'giant-hunter', 'jade-dragon', 'mecha', 'spell-circle', 'great-wave', 'sky-whale', 'star-train', 'midnight-witch', 'lantern-night'],
    pick: ['We drew all of these ourselves, so you won’t find characters from a show here.',
      '[Moon Blade](cursors/moon-blade/) and [Shadow Ninja](cursors/shadow-ninja/) have sharp tips, which helps with small buttons.',
      '[Final Punch](cursors/final-punch/) flashes twice in every loop. If flashing bothers you, [Sky Whale](cursors/sky-whale/) is slow and calm.'] },
  { at: 'cute', name: 'Cute', title: 'Cute cursors', line: (n) => `${n} soft and silly packs: a cat that peeks out from behind the arrow, milk tea that jiggles, a balloon on a string. For Windows 11 and 10.`,
    packs: ['cat-paw', 'boba', 'sakura', 'magical-girl', 'holo-sticker', 'butterfly', 'snow-globe', 'balloon', 'embroidery', 'day-and-night', 'spirit-fox'],
    pick: ['[Cat Paw](cursors/cat-paw/) is the one to start with. Links become its paw.',
      'For pink, look at [Sakura](cursors/sakura/), [Magical Girl](cursors/magical-girl/) and Cat Paw.',
      '[Boba](cursors/boba/) shows its joke while your PC is busy: the cup fills up, then someone drinks it.'] },
  { at: 'black', name: 'Black', title: 'Black cursors', line: (n) => `${n} dark packs, from a plain black arrow to black stone on fire. For Windows 11 and 10.`,
    packs: ['modern-black', 'studio-black', 'rgb-flow', 'neon-glow', 'shadow-king', 'wildfire', 'glitch', 'sumi-ink'],
    pick: ['[Modern Black](cursors/modern-black/) is round and quiet, for every day.',
      '[Studio Black](cursors/studio-black/) is the classic black arrow with a tail, and the tail wags.',
      'If you use dark windows, take one with a glowing edge, like [Neon Glow](cursors/neon-glow/) or [Shadow King](cursors/shadow-king/). It’s easier to find.',
      'For a gaming desk, [RGB Flow](cursors/rgb-flow/) runs every colour around a black blade.'] },
];

const POINTERS = [['Normal Select', 'Most of the time'], ['Help Select', 'After you press a question mark in a window'], ['Working In Background', 'Something loads, but you can keep clicking'], ['Busy', 'Windows wants you to wait'],
  ['Precision Select', 'Drawing or selecting an area'], ['Text Select', 'Over text you can type in or copy'], ['Handwriting', 'Writing with a pen'], ['Unavailable', 'You can’t do that here'],
  ['Vertical Resize', 'At the top or bottom edge of a window'], ['Horizontal Resize', 'At the left or right edge'], ['Diagonal Resize 1 and 2', 'At the corners'], ['Move', 'Moving a window with the keyboard'],
  ['Alternate Select', 'Rarely, in a few older programs'], ['Link Select', 'Over a link'], ['Location Select and Person Select', 'Rarely, when an app picks a place or a person']];

/** Two guides. pack or wall: whose picture is at the top. checked: the day someone last compared every step and claim with a real PC or the source it links to. Change it only after doing that again. */
export const GUIDES = [
  { at: 'how-to-change-your-cursor', name: 'How to change your cursor', title: 'How to change your mouse cursor on Windows 11, and back', checked: '2026-12-27', pack: 'cat-paw',
    about: 'Install a custom cursor pack on Windows 11 or 10, with an .inf file or by hand, keep it after a restart, and go back to the normal one.',
    lead: 'A cursor pack is a folder of .cur and .ani files, one for each pointer Windows uses. Most good packs also have an .inf file, which puts all of them in place for you.',
    parts: [
      { h: 'With an install.inf file', steps: ['Right-click the zip and choose **Extract all**. The install doesn’t work from inside a zip.', 'Open the new folder, right-click **install.inf** and choose **Install**. If you don’t see it, choose **Show more options** first.', 'Windows asks for permission, because the files go into its own Cursors folder. Say yes only if you trust the place the pack came from.', 'Open **Settings, Bluetooth & devices, Mouse, Additional mouse settings** and go to the **Pointers** tab.', 'Pick the pack under **Scheme** and press **OK**.'],
        after: 'Every pack on [our cursor page](cursors/) comes with this file.' },
      { h: 'Without one', steps: ['Copy the files into a folder of their own inside **C:\\Windows\\Cursors**. If you leave them in Downloads and delete them later, your cursor goes with them.', 'Open the **Pointers** tab, as above.', 'Click **Normal Select** in the list, press **Browse** and choose its file. Do the same for the other pointers you have files for.', 'Press **Save As** and give the set a name, so you can pick it again later. Then press **OK**.'] },
      { h: 'Which pointer is which', table: { head: ['Name in Windows', 'When you see it'], rows: POINTERS }, before: 'Windows has 17 pointers. If a pack has only a few files, start with Normal Select, Link Select and Text Select, the ones you see most.' },
      { h: 'When your cursor changes back', text: ['After a restart, Windows usually can’t find the files. Put them in C:\\Windows\\Cursors and choose them again. It’s an [old complaint on Microsoft’s forum](https://learn.microsoft.com/en-us/answers/questions/2503203/custom-mouse-cursors-reset-on-restart), and this is what helped there.', 'After you put on a new Windows theme, the theme may have brought its own pointers. At the bottom of the Pointers tab, turn off **Allow themes to change mouse pointers**.', 'After you change the pointer’s size or style under Accessibility, Windows puts its own shapes back. Go to the Pointers tab again and choose your pack.', 'Inside a game nothing is wrong: many games draw a cursor of their own, and no Windows setting changes it.'] },
      { h: 'When it looks blurry on a 4K screen', text: ['A .cur file can hold the same pointer in several sizes. If it only has the small one, Windows stretches it. In our packs, a still pointer comes in 11 sizes from 32 to 256 pixels, and a moving one in 6 sizes up to 128.'] },
      { h: 'Before you install a pack from anywhere', text: ['An .inf file is plain text. Open it in Notepad first. A cursor pack only needs to copy .cur and .ani files and write under **Control Panel\\Cursors**. If it runs a program or touches anything else, don’t install it.', 'A cursor pack never needs an .exe file. If a site gives you one, be careful.'] },
      { h: 'How to go back', text: ['Open the **Pointers** tab, pick **Windows Default** under Scheme and press **OK**.'] },
      { h: 'On a Mac', text: ['macOS lets you [change the size and colour of the pointer](https://support.apple.com/guide/mac-help/mchlp2920/mac), under System Settings, Accessibility, Display. It has no setting for a different design.'] },
    ],
    more: { h: 'Packs to start with', packs: ['cat-paw', 'modern-black', 'pixel-3d', 'moon-blade', 'galaxy', 'soft-white'], all: '[All cursor packs](cursors/), or only the [anime](cursors/anime/), [cute](cursors/cute/) or [black](cursors/black/) ones.' } },
  { at: 'live-wallpaper-windows-11', name: 'Live wallpaper on Windows 11', title: 'How to get a live wallpaper on Windows 11', checked: '2026-12-27', wall: 'loft-rain',
    about: 'Windows 11 may not let you choose a video as your background yet. Here are two apps that do, one of them free, and how to set one up.',
    lead: 'Look in **Settings, Personalization, Background** first. If your Windows lets you choose a video there, you need nothing else. Microsoft [tried it in test versions](https://www.theverge.com/news/782383/microsoft-windows-11-video-wallpapers) in September 2025, but it was [missing from newer ones](https://www.windowslatest.com/2026/01/17/microsoft-lets-you-use-webp-images-as-windows-11-desktop-background-no-signs-of-video-wallpaper-yet/) in January 2026, and we found no word of a release since. If you don’t have it, take one of these two apps.',
    parts: [
      { h: 'Which app to take', table: { head: ['App', 'Price', 'Good at', 'When it rests'], rows: [
        ['[Lively Wallpaper](https://github.com/rocksdanister/lively)', 'Free, open source', 'Your own videos, GIFs and web pages', 'Under full-screen apps, and on battery if you set it'],
        ['[Wallpaper Engine](https://store.steampowered.com/app/431960/Wallpaper_Engine/)', 'Paid, on Steam', 'A very large collection made by its users, and an editor', 'While you play, or whenever you choose']] },
        text: ['If you already have a video you like, take Lively. If you want the most choice, Wallpaper Engine has it.'] },
      { h: 'With a wallpaper from here, in Lively or Wallpaper Engine', steps: ['Open one of our [live wallpapers](live-wallpapers/) and choose **4K video**.', 'Press **Download video**. You need a free account. Your browser makes the video, an MP4 of eight seconds that loops without a jump.', 'In Lively, drag the file into the window. In Wallpaper Engine, drag it into the list of wallpapers.'] },
      // As of 0.1.4. The next version of the app can do it (desktop/src/wall-desktop.tsx): once people can download that one, give it a row in the table above and its steps here.
      { h: 'And our own app', text: ['[QloudUI](/) changes your whole desktop at once, from the wallpaper to the widgets. Moving wallpapers play in its preview, but the version you can download today can’t put one behind your windows yet. Until it can, use one of the two above.'] },
      { h: 'Will it slow down your PC', text: ['A moving wallpaper keeps your graphics chip busy whenever you can see it. You notice that most on a laptop battery and in games, so check that your app rests in both cases. If your fans get louder, choose a still picture or a calmer loop.'] },
    ],
    more: { h: 'Live wallpapers to try', walls: ['loft-rain', 'cloud-sea', 'cat-roof-moon', 'aurora-jetty', 'synth-sun', 'rain-cafe'], all: '[All live wallpapers](live-wallpapers/), or go by subject: [clouds](cloud-wallpapers/), [rain](rain-wallpapers/), [lofi](lofi-wallpapers/).' } },
];
