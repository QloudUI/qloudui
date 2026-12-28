// Qloudy Verse, qloudui.com/verse: the home of everything QloudUI has, as plain pages, so a search engine brings people to the thing itself and
// not into the app. The wallpaper library (library/index.json): one page with everything, one per screen, kind and category, one per picture, the
// ranking, and search with a picture. Then a page for every other section of the Marketplace (PLACES), and one per template and cursor pack. Run by scripts/build.mjs. What you press is in verse/verse.js; accounts, moving pictures and picture search are the app's own
// code (desktop/src/verse), so there is one account and one library.
import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { daily, day, today } from '../verse/daily.js';
import { SETS, weekly } from '../verse/weekly.js';
import { CURSOR_KINDS, GUIDES, SUBJECTS } from '../verse/topics.mjs';
import { hsl, paletteOf, spectrumOf, stripOf } from './spectrum.mjs';

const SITE = 'https://qloudui.com', NAME = 'Qloudy Verse', AT = '/verse/';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c'); // inside a script tag
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The texts of verse/topics.mjs: [words](address) is a link, in Verse unless it starts with / or https:, and **words** are bold. */
export const say = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, words, to) => `<a href="${/^(\/|https:)/.test(to) ? '' : AT}${to}">${words}</a>`);
const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* ---------- colours: the pictures' own, sorted into the names people look for ---------- */
export const COLOURS = ['red', 'brown', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'light', 'dark'];
export const nameOf = (hex) => {
  const { h, c, l } = hsl(hex);
  if (c < 0.16) return l < 0.28 ? 'dark' : l > 0.72 ? 'light' : null; // a plain grey is nobody's colour
  return h < 14 || h >= 345 ? 'red' : h < 42 ? (l < 0.45 || c < 0.3 ? 'brown' : 'orange') : h < 68 ? 'yellow' : h < 158 ? 'green' : h < 192 ? 'teal' : h < 252 ? 'blue' : h < 290 ? 'purple' : 'pink';
};
/** Light and dark are about the whole picture, so only its main colour counts: nearly every picture has a dark corner. */
export const coloursOf = (w) => [...new Set(w.colours.map(nameOf).filter((c, i) => c && (i === 0 || !/^(light|dark)$/.test(c))))];

/** The band on the landing page (landing.html, #verse). Hidden from screen readers: the same pictures are a link away, and 85 links would be in the way.
 *  data-pic: a small clean crop around the subject (library/strip), loaded only when its strip opens; the file to keep is a press away in Verse. */
export const spectrum = (walls) => `<div class="spectrum" aria-hidden="true">${spectrumOf(walls).map((w) => `<a href="${AT}${w.id}/" tabindex="-1" data-pic="/library/strip/${w.id}.webp" style="--g:${stripOf(w)};--p:${paletteOf(w)}"><span>${esc(w.name)}</span></a>`).join('')}</div>`;

/* ---------- the three ways in: your screen, what you get, and what's on it ---------- */
/** ratio: wide by high. gif: how high its GIF is (desktop/src/wall-library.ts, SHAPES; the test keeps the two the same). */
export const SCREENS = [
  { v: 'windows', name: 'Windows', title: 'Windows wallpapers', find: '4K wallpapers for Windows 11 and 10, free', ratio: 16 / 9, gif: 720, line: (n) => `${many(n, 'wallpaper')} in 4K, in the 16:9 shape of most Windows screens.` },
  { v: 'mac', name: 'Mac', title: 'Mac wallpapers', find: '4K wallpapers for Mac, cut to 16:10, free', ratio: 16 / 10, gif: 720, line: (n) => `${many(n, 'wallpaper')} cut to 16:10, the shape of a Mac’s screen.` },
  { v: 'phone', later: true, name: 'Phone', title: 'Phone wallpapers', ratio: 9 / 19.5, gif: 960, line: (n) => `${many(n, 'wallpaper')} cut tall for a phone, each around its own subject.` },
  { v: 'profile', name: 'Profile picture', title: 'Profile pictures', find: 'Profile pictures (PFPs) for Discord and Steam, free', ratio: 1, gif: 480, line: (n) => `${many(n, 'picture')} cut square around their subject, for Discord, Steam and everywhere else you have a face.` },
];
/** The screens these pages offer. Phone is held back for now (Shimul, 17 Dec 2026); its sizes and previews stay ready. */
export const OFFERED = SCREENS.filter((s) => !s.later);
const moves = (w) => !!w.live;
export const KINDS = [
  { v: 'picture', name: '4K pictures', title: '4K wallpapers', find: '4K wallpapers for PC and Mac, free', is: () => true, line: (n) => `${many(n, 'still picture')}, at least 3840 pixels wide.` },
  { v: 'live', name: 'Live', title: 'Live wallpapers', find: 'Live wallpapers for Windows 11 in 4K, free', is: moves, line: (n) => `${many(n, 'wallpaper')} with rain, stars, water or embers that move. Take one as a 4K video or a GIF.` },
  { v: 'gif', name: 'GIFs', title: 'GIF wallpapers', find: 'GIF wallpapers for PC that loop, free', is: moves, line: (n) => `${many(n, 'GIF')} of four seconds that loop without a jump. Your browser makes the file when you download it.` },
  { v: 'video', name: '4K videos', title: '4K video wallpapers', find: '4K video wallpapers for PC that loop, free', is: moves, line: (n) => `${many(n, 'video')} of eight seconds that loop without a jump. Your browser makes the file when you download it.` },
];
const SAY = { 'Games and retro': 'Gaming' }, ONE = { Cars: 'Car', Animals: 'Animal', Flowers: 'Flower' }, ORDER = ['Anime', 'Gaming', 'Cozy', 'Nature', 'Space', 'City', 'Fantasy', 'Cars', 'Animals', 'Minimal', 'Dark'];
const rank = (t) => (ORDER.includes(t.name) ? ORDER.indexOf(t.name) : 99);
export const screensOf = (walls) => OFFERED.map((s) => ({ ...s, at: slug(s.title), own: walls }));
export const kindsOf = (walls) => KINDS.map((k) => ({ ...k, at: slug(k.title), own: walls.filter(k.is) })).filter((k) => k.own.length);
export const topicsOf = (walls) => [...new Set(walls.map((w) => w.group))].map((g) => ({ group: g, name: SAY[g] ?? g, at: slug(`${SAY[g] ?? g} wallpapers`), title: `${ONE[g] ?? SAY[g] ?? g} wallpapers`, own: walls.filter((w) => w.group === g) }))
 .sort((a, b) => rank(a) - rank(b));
/** How large a download is, for each screen and each kind. */
export const sizesOf = (w) => { const high = Math.round((w.wide * 9) / 16); return Object.fromEntries(SCREENS.map(({ v, ratio, gif }) => [v, { picture: [Math.min(w.wide, Math.round(high * ratio)), high], gif: [Math.round(gif * ratio), gif], video: [2 * Math.round((2160 * ratio) / 2), 2160] }])); };
/** Where a narrow cut sits so the subject is in the middle of it: 0 at the left edge, 1 at the right (acrossFor in wall-library.ts). */
export const across = (w, v) => { const part = SCREENS.find((s) => s.v === v).ratio / (16 / 9); return part >= 1 ? 0.5 : Math.min(1, Math.max(0, (w.focus - part / 2) / (1 - part))); };
/** What stops the build: a picture these pages would say something untrue about, or that could break them. */
export function wrongWith(w, about, taken) {
  if (!/^[a-z0-9-]{1,40}$/.test(w.id) || taken.includes(w.id)) return "its id can't be an address";
  if (!about || about.length > 140) return 'it needs a short description in library/about.json';
  if (w.paid) return 'these pages say every picture is free';
  if (!Number.isInteger(w.wide) || w.wide < 3840) return 'these pages say every picture is in 4K';
  if (!(w.focus >= 0 && w.focus <= 1)) return 'it needs a focus, or a phone gets the wrong part';
  return w.colours.length && w.colours.every((c) => /^#[0-9a-f]{6}$/i.test(c)) ? '' : "its colours aren't colours";
}

/* ---------- the other sections: everything in the Marketplace that isn't a wallpaper ---------- */
/** One page each, in the menu's order. The app links to them (desktop/src/verse-door.tsx, VERSE_AT; a test keeps the two the same). */
const FOUND = { dock: 'Docks for Windows 11', taskbar: 'Custom taskbars for Windows 11', island: 'Islands for Windows 11, like the iPhone’s', start: 'Start menu designs for Windows 11', launcher: 'App launchers for Windows 11', widget: 'Desktop widgets for Windows 11', plugin: 'Desktop automations for Windows 11' }; // their titles in search results
export const PLACES = [['theme', 'templates/'], ['cursor', 'cursors/'], ['dock', 'docks/'], ['taskbar', 'taskbars/'], ['island', 'islands/'], ['start', 'start-panels/'], ['launcher', 'launchers/'], ['widget', 'widgets/'], ['plugin', 'plugins/']].map(([kind, at]) => ({ kind, at }));
/** The free templates by mood. Every free one is in one of them; the Premium ones have a section of their own. */
export const MOODS = [
  { v: 'dark', name: 'Dark and night', ids: ['midnight-city', 'theme-neon-tide', 'arena', 'catppuccin-mocha', 'study-os', 'theme-fjord', 'theme-starfall', 'theme-rose-dawn'] },
  { v: 'warm', name: 'Warm and cozy', ids: ['lofi-room', 'theme-ridge-dusk', 'theme-cocoa', 'theme-ember-moss'] },
  { v: 'light', name: 'Light and calm', ids: ['cumulus', 'cloud-nine', 'theme-sand-and-sage'] },
  { v: 'paper', name: 'Paper and ink', ids: ['ink-paper', 'theme-washi', 'theme-sumi'] },
];
/** The cursor packs by how they feel. Every pack is in one of them. */
export const FEELS = [
  { v: 'fight', name: 'Anime fights', packs: ['final-punch', 'void-burst', 'giant-hunter', 'shadow-king', 'power-up', 'moon-blade', 'shadow-ninja', 'jade-dragon', 'mecha'] },
  { v: 'anime', name: 'Anime worlds', packs: ['magical-girl', 'spirit-fox', 'spell-circle', 'great-wave', 'sky-whale', 'star-train', 'midnight-witch', 'lantern-night'] },
  { v: 'nature', name: 'Nature', packs: ['koi-pond', 'wildfire', 'sakura', 'butterfly', 'jellyfish', 'day-and-night', 'firefly-forest', 'shimul'] },
  { v: 'shiny', name: 'Shiny', packs: ['liquid-chrome', 'diamond', 'holo-sticker', 'stained-glass', 'disco', 'balloon'] },
  { v: 'glowing', name: 'Glowing', packs: ['northern-lights', 'neon-glow', 'thunder', 'galaxy', 'synthwave', 'rgb-flow', 'glitch'] },
  { v: 'simple', name: 'Simple', packs: ['modern-black', 'liquid-glass', 'soft-white', 'sumi-ink', 'studio-black'] },
  { v: 'playful', name: 'Playful', packs: ['pixel-3d', 'cat-paw', 'boba', 'snow-globe', 'paint-splash', 'pop-art', 'clockwork', 'embroidery'] },
];

/* ---------- pieces ---------- */
/** The picture a page shows and shares: Full HD with the QloudUI mark. A Premium one has only its small picture here. */
const bigUrl = (w) => (w.paid ? smallUrl(w) : `/library/preview/${w.id}.jpg`), bigSize = (w) => (w.paid ? 'width="640" height="360"' : 'width="1920" height="1080"');
const WORD = { Anime: 'anime', 'Games and retro': 'gaming', Nature: 'nature', Space: 'space', City: 'city', Fantasy: 'fantasy', Cozy: 'cozy', Cars: 'car', Animals: 'animal', Minimal: 'minimal', Dark: 'dark', Abstract: 'abstract', 'Sci-fi': 'sci-fi', Architecture: 'architecture', Flowers: 'flower', 'Neon and synthwave': 'neon' };
/** "anime wallpaper", for titles and for people who can't see it. */
const sort = (w) => `${WORD[w.group] ? `${WORD[w.group]} ` : ''}wallpaper`, seen = (w) => `${w.name}, ${/^[aeiou]/.test(sort(w)) ? 'an' : 'a'} ${sort(w)}`;
const smallUrl = (w) => `/library/small/${w.id}.webp`, cutUrl = (w, v) => `${AT}${v}/${w.id}.webp`;
const cut = (w) => `background:${w.colours[0]};--m:${across(w, 'mac').toFixed(3)};--p:${across(w, 'phone').toFixed(3)};--s:${across(w, 'profile').toFixed(3)}`;
const CROWN = '<svg aria-hidden="true" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/></svg>'; // lucide crown, as the app's Premium tag (desktop/src/offer-tag.tsx)
/** The label of a Premium thing, and the line under its button. verse.js puts the price in, read from the server each time. */
const priced = (key) => `<span class="badge gold" data-price="${key}">${CROWN}Premium</span>`, comes = (key, rest = '') => `<p class="more-ways">It comes with Qloudy Premium<span data-price="${key}"></span>.${rest}</p>`;
/** `when`: with the day it was posted (the profile). A premium one opens its own page here too, where it says payment is needed. */
const tile = (w, badge, when = false) => `<li data-id="${w.id}" data-group="${slug(w.group)}" data-words="${esc(`${w.name} ${w.words} ${w.group} ${SAY[w.group] ?? ''} ${w.live ? 'live moving gif video' : 'still'} 4k`.toLowerCase())}" data-colours="${coloursOf(w).join(' ')}"${w.live && !w.paid ? ` data-live="${esc(w.live)}"` : ''}${w.paid ? ' data-premium' : ''}${w.added ? ` data-added="${w.added}"` : ''}><a href="${AT}${w.id}/"><span class="frame" style="${cut(w)}"><span class="whole"><img src="${smallUrl(w)}" alt="" width="640" height="360" loading="lazy" decoding="async"></span>${w.paid ? priced(`wall:${w.id}`) : w.live ? `<span class="badge">${badge}</span>` : ''}</span><span class="name">${esc(w.name)}</span>${when && w.added ? `<time datetime="${w.added}">Posted ${day(w.added)}</time>` : ''}</a></li>`;
const wall = (own, more = '', badge = 'Live', when = false) => `<ul class="wall${more}">${own.map((w) => tile(w, badge, when)).join('')}</ul>`;
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  lens: svg('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.500"/>'),
  heart: svg('<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z"/>'),
  home: svg('<rect x="4" y="5" width="7" height="6" rx="1.500"/><rect x="13" y="5" width="7" height="6" rx="1.500"/><rect x="4" y="13" width="7" height="6" rx="1.500"/><rect x="13" y="13" width="7" height="6" rx="1.500"/>'),
  post: svg('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>'),
  camera: svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>'),
  back: svg('<path d="M15 18l-6-6 6-6"/>'),
  premium: svg('<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>'),
  trending: svg('<path d="M4 17l5-6 4 3 7-8M15 6h5v5"/>'),
  set: svg('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>'),
  latest: svg('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.500 2"/>'),
  windows: svg('<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M12 16v4M8 20h8"/>'),
  mac: svg('<path d="M5 16V6.500A1.500 1.500 0 0 1 6.500 5h11A1.500 1.500 0 0 1 19 6.500V16M2.500 18.500h19L19 16H5z"/>'),
  phone: svg('<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 6h2"/>'),
  profile: svg('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="10" r="2.700"/><path d="M6.800 18.500c1-2.600 3-3.800 5.200-3.800s4.200 1.200 5.200 3.800"/>'),
  picture: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 17l5-5 4 4 3-3 4 4"/>'),
  live: svg('<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>'),
  gif: svg('<path d="M19 9a7.500 7.500 0 0 0-14 1.500M5 15a7.500 7.500 0 0 0 14-1.500M19 4.500V9h-4.500M5 19.500V15h4.500"/>'),
  video: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>'),
  more: svg('<path d="M9 6l6 6-6 6"/>'),
  random: svg('<path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c5 0 7-10 12-10h3M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
  cursor: svg('<path d="M6 4l13 7.5-5.7 1.7L10.5 19z"/>'),
  theme: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M8 16.5h8"/>'),
  dock: svg('<rect x="3" y="12" width="18" height="7" rx="3"/><path d="M8 15.5h.01M12 15.5h.01M16 15.5h.01"/>'),
  taskbar: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15h18M6 17h3"/>'),
  island: svg('<rect x="6" y="5" width="12" height="5" rx="2.5"/><path d="M4 19h16"/>'),
  start: svg('<rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 9h.01M12 9h.01M15 9h.01M9 13h.01M12 13h.01M15 13h.01"/>'),
  launcher: svg('<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>'),
  widget: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v4l2.5 2"/>'),
  plugin: svg('<path d="M9 4v4M15 4v4M7 8h10v4a5 5 0 0 1-10 0zM12 17v3"/>'),
};
const find = (big) => `<form class="find${big ? ' big' : ''}" action="${AT}" role="search"><input type="search" name="q" aria-label="Search by word" placeholder="${big ? 'Try anime, rain or cozy' : 'Search'}" autocomplete="off"><a class="lens" href="${AT}look/" aria-label="Search with a picture" title="Search with a picture">${ICON.lens}</a></form>`;
/** The strip of colours: every slice is a colour out of one of the pictures, and every block picks the pictures that have it. */
const strip = (walls) => `<div class="strip" role="group" aria-label="Find a picture by colour">${COLOURS.map((c) => {
  const own = walls.filter((w) => coloursOf(w).includes(c)), slices = own.flatMap((w) => w.colours.filter((x) => nameOf(x) === c)).sort((a, b) => hsl(a).l - hsl(b).l);
  if (!own.length) return '';
  const step = 100 / slices.length;
  return `<button type="button" data-colour="${c}" aria-pressed="false"><span class="slices" style="background:linear-gradient(90deg,${slices.map((x, i) => `${x} ${(i * step).toFixed(2)}% ${((i + 1) * step).toFixed(2)}%`).join(',')})"></span><span class="colour">${c[0].toUpperCase()}${c.slice(1)} <small>${own.length}</small></span></button>`;
}).join('')}</div>`;
const pick = (label, name, options, now) => `<div class="pick" role="group" aria-label="${label}">${options.map((o) => `<button type="button" class="glass" data-${name}="${o.v}" title="${esc(o.name)}" aria-pressed="${o.v === now}">${ICON[o.v] ?? ''}<span>${esc(o.name)}</span>${o.n === undefined ? '' : ` <small>${o.n}</small>`}</button>`).join('')}</div>`;
const crumbs = (...steps) => ({ '@type': 'BreadcrumbList', itemListElement: steps.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })) });

/** A Premium picture's description when library/about.json has none: only what the library knows about it. */
export const premiumAbout = (w) => { const main = coloursOf(w).filter((c) => !/^(light|dark)$/.test(c)).slice(0, 2), tags = [...new Set(w.words.split(' ').filter(Boolean))];
  return `${w.name}: a ${w.live ? 'moving ' : ''}Premium wallpaper in 4K${main.length ? `, with ${main.join(' and ')} in it` : ''}. Tags: ${tags.join(', ')}.`; };
/** sitemap.xml with these pages in it. A picture's page names its picture: image:loc only, as Google retired the other image tags. */
export const sitemap = (map, pages) => map.replace('<urlset ', '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ')
  .replace('</urlset>', () => `${pages.map((p) => `  <url><loc>${esc(p.loc)}</loc>${p.image ? `<image:image><image:loc>${esc(p.image)}</image:loc></image:image>` : ''}</url>\n`).join('')}</urlset>`);

/** What a subject or cursor page shows: the ones chosen by hand first, then every other one that fits by its own words, so a new upload is there by itself. */
export const suits = ({ words, not = [] }) => (w) => { const has = w.words.split(' '); return has.some((x) => words.includes(x)) && !has.some((x) => not.includes(x)); };
export const joined = (chosen, all, fits) => [...new Set([...chosen, ...all.filter(fits)])];

let law = ''; // the privacy and terms links, once those pages exist (legal.mjs)
const SHOWN_AS = new Map(); // each picture a page shares (og:image): how wide, how high, and what it shows
function page({ path, title, about, image, data = [], body, icon, home, rail, screen, hide, foot = `${NAME} is made by QloudUI, and its pictures are made with AI. Looking is open to everyone. Saves, likes and the free originals come with a free QloudUI account, the Premium ones with Qloudy Premium. Previews carry the QloudUI mark, originals don't.` }) {
  const url = `${SITE}${path}`;
  return `<!doctype html>
<html lang="en"${screen ? ` data-for="${screen}" data-fixed` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
${hide ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n<meta name="robots" content="max-image-preview:large">`}
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${image}">
${SHOWN_AS.has(image) ? SHOWN_AS.get(image).map((v, i) => `<meta property="og:image:${['width', 'height', 'alt'][i]}" content="${esc(v)}">`).join('\n') : ''}
<meta name="twitter:card" content="summary_large_image">
${data.map((d) => `<script type="application/ld+json">${json({ '@context': 'https://schema.org', ...d })}</script>`).join('\n')}
<link rel="icon" href="${icon}">
<link rel="preload" href="${AT}fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${AT}fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>
<script src="${AT}first.js"></script>
<link rel="stylesheet" href="${AT}verse.css">
<script type="module" src="${AT}verse.js"></script>
<script type="module" src="/glass.js"></script>
</head>
<body class="site">
<a class="skip" href="#main">Skip to the page</a>
<header class="rail">
  <a class="brand" href="${AT}"><img src="${icon}" alt="" width="32" height="32"><b>${NAME}</b></a>
  <button type="button" class="browse glass" aria-expanded="false" aria-controls="ways">Browse</button>
  ${home ? '' : find(false)}
  <div id="ways">${rail}</div>
</header>
<main id="main" tabindex="-1">
${body}
<footer>
  <p>${foot}</p>
  <p><a href="/">QloudUI</a><a href="/app/#/market">Marketplace</a><a href="/resources">How to use</a>${law}</p>
</footer>
</main>
</body>
</html>
`;
}

const LICENCE = `${AT}licence/`, USE = `<p class="more-ways"><a href="${LICENCE}">How you may use this picture</a></p>`;
/** What a search engine is told about a picture. No copyrightNotice: the repository names no copyright owner for the pictures. */
const imageOf = (w, text) => ({ '@type': 'ImageObject', name: w.name, description: text, contentUrl: `${SITE}${bigUrl(w)}`, license: `${SITE}${LICENCE}`, acquireLicensePage: `${SITE}${LICENCE}`, creator: { '@type': 'Organization', name: 'QloudUI', url: SITE }, creditText: 'QloudUI', digitalSourceType: 'https://schema.org/TrainedAlgorithmicMediaDigitalSource', representativeOfPage: true });

/** QloudUI's own profile (desktop/src/by-us.tsx). It posted every picture here so far. */
const QLOUDUI = 'a93c3e37-bf06-412a-ba90-d86da94a398f';

/** Writes all pages into dist and returns their addresses, for the sitemap. */
export async function verse(dist = 'dist', server = { url: '', key: '' }, links = '') {
  law = links;
  const index = JSON.parse(await readFile('library/index.json', 'utf8')).toReversed(), walls = index.filter((w) => !w.paid), premium = index.filter((w) => w.paid), about = JSON.parse(await readFile('library/about.json', 'utf8')); // the newest first, as in the app
  for (const w of index) { SHOWN_AS.set(smallUrl(w), [640, 360, seen(w)]); SHOWN_AS.set(`/library/preview/${w.id}.jpg`, [1920, 1080, seen(w)]); }
  const screens = screensOf(walls), kinds = kindsOf(walls), topics = topicsOf(walls), icon = `${AT}qloudui.svg`; // the app's own cloud (desktop/src/cloud.tsx)
  // everything else: the Marketplace's list, with its own words and pictures (desktop/src/verse/things.test.tsx keeps things.json the same as the app)
  const { sections, things, templates } = JSON.parse(await readFile('verse/things.json', 'utf8')), listed = JSON.parse(await readFile('desktop/resources/catalogue/index.json', 'utf8')).filter((e) => !e.disabled);
  // the templates: the app's own, Qloudy Premium's and the Marketplace's themes, together. tags: what the search on the first page finds them by
  const gold = templates.filter((t) => t.premium).map((t) => ({ ...t, tags: [t.line, 'premium theme'] })), moods = MOODS.map((m) => ({ ...m, own: m.ids.map((id) => templates.find((t) => t.id === id)).filter(Boolean).map((t) => ({ ...t, tags: [t.line, m.name, 'free theme'] })) })), gratis = moods.flatMap((m) => m.own);
  if (gold.length + gratis.length !== templates.length) throw new Error('verse: every free template needs a place in MOODS');
  for (const t of templates) for (const f of [t.id, `small/${t.id}`]) await access(`verse/templates/${f}.webp`).catch(() => { throw new Error(`verse: ${t.id} has no picture. In desktop: node scripts/template-pictures.mjs ${t.id}`); });
  for (const t of templates) SHOWN_AS.set(`${AT}templates/${t.id}.webp`, [1280, 720, `A desktop with the ${t.name} template on it`]);
  const TEMPLATES = { name: 'Templates', about: 'A template is a whole desktop at once: the wallpaper, dock, bar and panels, made to match. Put one on, then change any part you like.', own: [...gold, ...gratis] };
  const places = PLACES.map((p) => ({ ...p, ...sections[p.kind], own: listed.filter((e) => e.kind === p.kind).sort((a, b) => b.popular - a.popular || a.name.localeCompare(b.name)), ...(p.kind === 'theme' && TEMPLATES) })), looks = places.find((p) => p.kind === 'theme');
  for (const e of places.filter((p) => p !== looks).flatMap((p) => p.own)) if (!things[e.id]) throw new Error(`verse: ${e.id} has no picture. In desktop: npx vitest run src/verse/things --update`);
  const cursors = places.find((p) => p.kind === 'cursor'), packOf = (id) => cursors.own.find((e) => things[e.id].pack === id), feels = FEELS.map((f) => ({ ...f, own: f.packs.map(packOf).filter(Boolean) })), packAt = (e) => `cursors/${things[e.id].pack}/`;
  if (feels.flatMap((f) => f.own).length !== cursors.own.length) throw new Error('verse: every cursor pack needs a place in FEELS');
  const all = (ids, find, where) => ids.map((id) => { const one = find(id); if (!one) throw new Error(`verse/topics.mjs: ${where} names ${id}, which isn't there`); return one; }), wallOf = (id) => walls.find((w) => w.id === id);
  const subjects = SUBJECTS.map((s) => ({ ...s, own: joined(all(s.ids, wallOf, s.at), walls, suits(s)) })), sorts = CURSOR_KINDS.map((k) => ({ ...k, at: `${cursors.at}${k.at}/`, own: joined(all(k.packs, packOf, k.at), cursors.own, (e) => e.tags.includes(k.at)) }));
  for (const w of walls) { const no = wrongWith(w, about[w.id], [...screens, ...kinds, ...topics, ...SUBJECTS, ...GUIDES].map((r) => r.at).concat(PLACES.map((p) => slug(p.at)), 'look', 'latest', 'premium', 'weekly', 'trending', 'phone', 'profile', 'app', 'you', 'post', 'w', 'daily', 'licence')); if (no) throw new Error(`verse: ${w.id}: ${no}`); }
  const link = (at, name, mark, now, n) => `<a href="${AT}${at}"${now === at ? ' aria-current="page"' : ''}>${mark}<span>${esc(name)}</span>${n === undefined ? '' : `<small>${n}</small>`}</a>`;
  /** One section in the menu, with what's inside it folded under it. Open where you are. */
  const section = (at, name, mark, now, n, inside) => `<div class="sec">${link(at, name, mark, now, n)}${inside ? `<details${now === at || inside.includes('aria-current') ? ' open' : ''}><summary aria-label="Inside ${esc(name)}">${ICON.more}</summary><div class="sub">${inside}</div></details>` : ''}</div>`;
  const rail = (now) => `<nav aria-label="Discover">${link('', 'Everything', ICON.home, now)}${link('latest/', 'Latest', ICON.latest, now)}${link('trending/', 'Trending', ICON.trending, now)}${link('weekly/', 'This week’s set', ICON.set, now)}${premium.length ? link('premium/', 'Premium', ICON.premium, now) : ''}${link('look/', 'Search with a picture', ICON.lens, now)}<a href="${AT}4k-wallpapers/" data-random>${ICON.random}<span>Random</span></a></nav>
  <nav aria-labelledby="r-browse"><b id="r-browse">Browse</b>${section('4k-wallpapers/', 'Wallpapers', ICON.picture, now, walls.length, `<b>Your screen</b>${screens.map((s) => link(`${s.at}/`, s.name, '', now)).join('')}<b>What you get</b>${kinds.filter((k) => k.v !== 'picture').map((k) => link(`${k.at}/`, k.name, '', now, k.own.length)).join('')}<b>Categories</b>${topics.map((t) => link(`${t.at}/`, t.name, '', now, t.own.length)).join('')}<b>Subjects</b>${subjects.map((s) => link(`${s.at}/`, s.name, '', now, s.own.length)).join('')}<b>Help</b>${link(`${GUIDES[1].at}/`, 'Put on a live one', '', now)}`)}
  ${places.map((p) => section(p.at, p.name, ICON[p.kind], now, p.own.length, p === cursors ? `${feels.map((f) => link(`${p.at}?in=${f.v}`, f.name, '', now, f.own.length)).join('')}<b>All of a kind</b>${sorts.map((k) => link(k.at, k.name, '', now, k.own.length)).join('')}<b>Help</b>${link(`${GUIDES[0].at}/`, 'Change your cursor', '', now)}` : p === looks ? `${link(`${p.at}?in=premium`, 'Premium', '', now, gold.length)}${link(`${p.at}?in=free`, 'Free', '', now, gratis.length)}<b>Free, by mood</b>${moods.map((m) => link(`${p.at}?in=${m.v}`, m.name, '', now, m.own.length)).join('')}` : '')).join('')}</nav>
  <nav class="mine" aria-label="You">${link('you/', 'Your profile', ICON.profile, now)}${link('post/', 'Post a wallpaper', ICON.post, now)}<a href="/"><span>Get the app</span></a></nav>`;
  const out = [], put = async (at, p) => { const path = `${AT}${at}`; await mkdir(`${dist}${path}`, { recursive: true }); await writeFile(`${dist}${path}index.html`, page({ path, icon, image: smallUrl(walls[0]), rail: rail(at), ...p })); out.push({ loc: `${SITE}${path}`, ...(p.shows && { image: `${SITE}${p.shows}` }) }); };
  /** A template on a desktop (desktop/scripts/template-pictures.mjs), and its card. */
  const shot = (t, wide = '30vw') => `<div class="pic"><img src="${AT}templates/small/${t.id}.webp" srcset="${AT}templates/small/${t.id}.webp 640w, ${AT}templates/${t.id}.webp 1280w" sizes="(max-width: 620px) 92vw, (max-width: 1180px) 46vw, ${wide}" alt="" width="640" height="360" loading="lazy" decoding="async">${t.premium ? priced(`theme:${t.id}`) : ''}</div>`;
  const templateAt = (t) => `${looks.at}${slug(t.name)}/`, cards = (own) => `<ul class="things templates">${own.map((t) => `<li><a href="${AT}${templateAt(t)}">${shot(t)}<span class="name">${esc(t.name)}</span><span class="line">${esc(t.line)}</span></a></li>`).join('')}</ul>`;
  /** A thing's picture, as the Marketplace draws it. A plugin has none: its section's sign stands in. */
  const face = (e, p) => { if (p === looks) return shot(e); const t = things[e.id]; return t.pic ? `<div class="pic"${t.pack ? ` data-pack="${t.pack}"` : ''} aria-hidden="true">${t.pack ? `<div class="theme-pic">${t.pic}${t.paid ? priced(`look:${e.id}`) : ''}</div>` : t.pic}</div>` : `<div class="pic sign" aria-hidden="true">${ICON[p.kind]}</div>`; };
  const advice = (h, lines) => `<section class="read"><h2>${esc(h)}</h2>${lines.map((l) => `<p>${say(l)}</p>`).join('')}</section>`;
  const live = walls.filter(moves), head = (h, p, rest = '') => `<div class="top"><h1>${esc(h)}</h1><p>${esc(p)}</p>${rest}</div>`;
  const onScreen = (s, w) => `<a class="on ${s.v}" href="${AT}${s.at}/"><span class="device"><span class="frame" data-for="${s.v}" style="${cut(w)}">${/^(phone|profile)$/.test(s.v) ? `<img class="cut" src="${cutUrl(w, s.v)}" alt="">` : `<span class="whole"><img src="${smallUrl(w)}" alt="" width="640" height="360"></span>`}</span></span><b>${esc(s.name)}</b></a>`;
  const shown = ['alpine-morning', 'boy-and-whale', 'blossom-shrine', 'corgi-train'].map((id, i) => walls.find((w) => w.id === id) ?? walls[i]);
  // the picture of the day, as of the day of the build; verse.js puts the reader's own day in (verse/daily.js)
  const days = daily(walls.map((w) => [w.id, w.added]), today()), [now, nowId] = days[0], one = walls.find((w) => w.id === nowId);
  const ofTheDay = `<section class="today" data-again data-daily="one" aria-labelledby="today-h"><h2 id="today-h">Picture of the day</h2><a class="all" href="${AT}daily/">Earlier days</a><a class="one-day" href="${AT}${one.id}/"><img src="${smallUrl(one)}" alt="${esc(one.name)}, a wallpaper" width="640" height="360"><span><b>${esc(one.name)}</b><time datetime="${now}">${day(now)}</time></span></a></section>`;

  // the weekly set (verse/weekly.js), as of the day of the build; every set is in the page, and verse.js shows the ones whose day has come
  const thing = (at, cls, face, name, what, own = '') => `<li class="${cls}"><a href="${AT}${at}">${face}<span class="name">${esc(name)}</span><span class="line">${what}${own}</span></a></li>`;
  const sets = SETS.map((s, i) => {
    const t = gold.find((x) => x.id === s.template), own = s.walls.map((id) => premium.find((w) => w.id === id)), e = packOf(s.pack);
    if (!t || !e || !own.length || own.includes(undefined)) throw new Error(`verse: the set from ${s.from} names something that isn't there, or isn't Premium`);
    if (i ? Date.parse(s.from) - Date.parse(SETS[i - 1].from) !== 7 * 864e5 : new Date(`${s.from}T12:00:00Z`).getUTCDay() !== 1) throw new Error(`verse: the set from ${s.from} has to start on a Monday, a week after the one before it`);
    return { ...s, html: (h, hide, tag = 'h3') => `<article class="set" data-set="${s.from}"${hide ? ' hidden' : ''} aria-labelledby="${h}-${s.from}"><div class="set-words"><${tag} id="${h}-${s.from}">${esc(s.name)}</${tag}><p>${esc(s.line)}</p></div>
<ul class="set-things">${thing(templateAt(t), 'lead', shot(t, '50vw'), t.name, 'Premium template')}${own.map((w) => thing(`${w.id}/`, 'pane', `<div class="pic"><img src="${smallUrl(w)}" alt="" width="640" height="360" loading="lazy" decoding="async">${priced(`wall:${w.id}`)}</div>`, w.name, 'Premium wallpaper')).join('')}${thing(packAt(e), 'pane', face(e, cursors), e.name, 'Cursors, ', '<b>free for everyone</b>')}</ul></article>` };
  });
  const week = weekly(today()), left = SETS.length - SETS.indexOf(week.now) - 1;
  console.log(`weekly set: ${week.now.name}, and ${left} more after it${left < 3 ? '. Add new ones to verse/weekly.js' : ''}`);
  const nextSet = `<p class="set-next" data-next${week.next ? '' : ' hidden'}>The next set comes on <time datetime="${week.next}">${week.next && day(week.next)}</time>.</p>`;
  const thisWeek = (h, cloud, all) => `<section class="week" data-again data-weekly="one"${cloud ? ' data-cloud' : ''} aria-labelledby="${h}-h"><h2 id="${h}-h">This week’s set</h2>${all}<div class="set-box">${sets.map((s) => s.html(h, s.from !== week.now.from)).join('')}</div>${nextSet}</section>`;

  await put('', { home: true, title: `Free 4K, live and GIF wallpapers for Windows and Mac | ${NAME}`,
    about: `${many(walls.length, 'wallpaper')} in 4K, ${live.length} of them moving. Search by word, by colour or with a picture of your own, and download with a free account.`,
    body: `<div class="top home"><h1>For the screens you look at all day</h1>${walls.every((w) => !w.paid) ? `<p class="promise"><b>Free membership</b> Every free picture downloads in 4K, with no mark on it.</p>` : ''}${find(true)}</div>
${strip(walls)}
<p class="found" role="status"></p>
<p class="since" data-again>The newest free picture went up on ${day(walls.reduce((d, w) => (w.added > d ? w.added : d), ''))}. <a href="${AT}latest/">See the latest</a></p>
<div class="now-on" data-again>${ofTheDay}
${thisWeek('week', true, `<a class="all" href="${AT}weekly/">About the sets</a>`)}</div>
<section class="screens" aria-label="Start with your screen">${screens.map((s) => onScreen(s, shown[SCREENS.indexOf(SCREENS.find((x) => x.v === s.v))])).join('')}</section>
<section class="places" aria-labelledby="places-h"><h2 id="places-h">Everything else on your desktop</h2><ul>${places.map((p) => `<li data-words="${esc(`${p.name} ${slug(p.at).replace('-', ' ')} ${p.own.map((e) => `${e.name} ${e.tags.join(' ')}`).join(' ')} ${p === cursors ? 'mouse pointer' : ''}`.toLowerCase())}"><a href="${AT}${p.at}">${face(p.own[0], p)}<span class="name">${esc(p.name)} <small>${p.own.length}</small></span></a></li>`).join('')}</ul></section>
<div class="shelves">
<section data-again><h2>A whole new desktop</h2><a class="all" href="${AT}${looks.at}">All ${looks.own.length} templates</a>${cards([...gold.slice(0, 3), ...moods.slice(0, 3).map((m) => m.own[0])])}</section>
<section class="community" hidden><h2>From the community</h2><a class="all" href="${AT}post/">Post yours</a><ul class="wall row"></ul></section>
<section class="now" data-again hidden><h2>Trending this week</h2><a class="all" href="${AT}trending/">The whole ranking</a><ul class="wall row"></ul></section>
<section data-again><h2>They move</h2><a class="all" href="${AT}live-wallpapers/">All ${live.length}</a>${wall(topics.flatMap((t) => t.own.filter(moves).slice(0, 1)), ' row')}</section>
${topics.map((t) => `<section><h2>${esc(t.name)}</h2><a class="all" href="${AT}${t.at}/">All ${t.own.length}</a>${wall(t.own, ' row')}</section>`).join('\n')}
</div>` });

  // a screen or a kind is laid out by category; a category is narrowed by kind
  for (const r of [...screens, ...kinds]) {
    const groups = topics.map((t) => ({ ...t, v: slug(t.group), own: t.own.filter((w) => r.own.includes(w)) })).filter((t) => t.own.length), is = screens.includes(r);
    await put(`${r.at}/`, { screen: is ? r.v : '', title: `${r.find} | ${NAME}`, about: r.line(r.own.length), image: bigUrl(r.own[0]), data: [crumbs([NAME, AT], [r.title, `${AT}${r.at}/`])],
      body: `${head(r.title, r.line(r.own.length))}
<div class="bar">${pick('Category', 'in', [{ v: '', name: 'All', n: r.own.length }, ...groups.map((g) => ({ v: g.v, name: g.name, n: g.own.length }))], '')}${is ? '' : pick('Your screen', 'screen', OFFERED, 'windows')}</div>
<div class="groups"${is ? '' : ` data-as="${r.v}"`}>${groups.map((g) => `<section data-group="${g.v}"><h2 id="${g.v}">${esc(g.name)}</h2>${wall(g.own, '', { gif: 'GIF', video: '4K video' }[r.v])}</section>`).join('\n')}${/^(live|gif|video)$/.test(r.v) ? advice('How to put one on', [`[How to get a live wallpaper on Windows 11](${GUIDES[1].at}/): which app to take, and the steps.`]) : ''}</div>` });
  }
  // a subject is laid out like a category, and says which picture to take
  for (const t of [...topics, ...subjects]) {
    const moving = t.own.filter(moves).length, line = t.line ? `${t.line(t.own.length, moving)} Free to download with an account.` : `${many(t.own.length, sort(t.own[0]))} in 4K${moving ? `, and ${moving === t.own.length && moving > 1 ? 'all of them' : moving} can move` : ''}. Free to download with an account.`;
    await put(`${t.at}/`, { title: `${t.title} in 4K for PC and Mac, free | ${NAME}`, about: line, image: bigUrl(t.own[0]), data: [crumbs([NAME, AT], [t.title, `${AT}${t.at}/`])],
      body: `${head(t.title, line)}
<div class="bar">${pick('What you get', 'kind', [{ v: '', name: 'All', n: t.own.length }, ...KINDS.filter((k) => k.v !== 'picture' && moving).map((k) => ({ v: k.v, name: k.name, n: moving }))], '')}${pick('Your screen', 'screen', OFFERED, 'windows')}</div>
<div class="groups"><section>${wall(t.own)}</section>${t.pick ? advice('Which one to take', t.pick) : ''}</div>` });
  }

  // every other section of the Marketplace. A look, widget or plugin works inside QloudUI, so its card opens it there; looking needs nothing
  SHOWN_AS.set('/assets/wall-midnight-city.webp', [1280, 720, 'A desktop wallpaper of a city at night']);
  const DESK = '/assets/wall-midnight-city.webp', foot = `${NAME} is made by QloudUI. Looking is open to everyone. What's free downloads with a free QloudUI account, and what's marked Premium comes with Qloudy Premium.`;
  for (const p of places.filter((x) => x !== cursors && x !== looks)) {
    const what = p.name.toLowerCase();
    await put(p.at, { title: `${FOUND[p.kind]}, free | ${NAME}`, about: `${many(p.own.length, what.replace(/s$/, ''))} by QloudUI. ${p.about}`, image: DESK, foot, data: [crumbs([NAME, AT], [p.name, `${AT}${p.at}`])],
      body: `${head(p.name, p.about)}
<ul class="things${p.kind === 'plugin' ? ' words' : ''}">${p.own.map((e) => `<li><a href="/app/#/market/theme/${e.id}">${things[e.id].pic ? face(e, p) : ''}<span class="name">${esc(e.name)}</span><span class="line">${esc(things[e.id].does ?? e.line)}</span><span class="go">Open in QloudUI</span></a></li>`).join('')}</ul>
<p class="found">${p.kind === 'plugin' ? 'A plugin runs in the QloudUI app.' : `Trying ${what} on works in your browser, with a free account. The QloudUI app for Windows puts them on your PC.`}</p>` });
  }
  // templates: Premium first, then the free ones by mood, and a page for each
  await put(looks.at, { title: `Windows 11 themes and desktop templates, free and Premium | ${NAME}`, about: `${many(looks.own.length, 'template')} for your whole desktop, ${gratis.length} of them free. Each brings a wallpaper, dock, bar and panels that match.`, image: `${AT}templates/${gold[0].id}.webp`, foot, data: [crumbs([NAME, AT], [looks.name, `${AT}${looks.at}`])],
    body: `${head(looks.name, looks.about)}
<div class="bar">${pick('Which templates', 'in', [{ v: '', name: 'All', n: looks.own.length }, { v: 'premium', name: 'Premium', n: gold.length }, { v: 'free', name: 'Free', n: gratis.length }, ...moods.map((m) => ({ v: m.v, name: m.name, n: m.own.length }))], '')}</div>
<div class="groups"><section data-group="premium"><h2 id="premium">Premium</h2><p>Every one has its own artwork and widgets. You can look at all of them here. They come with Qloudy Premium, and each page says whether it can be bought now.</p>${cards(gold)}</section>
<section data-group="free ${moods.map((m) => m.v).join(' ')}"><h2 id="free">Free</h2><p>All of these are free to use in QloudUI.</p>${moods.map((m) => `<section data-group="free ${m.v}"><h3 id="${m.v}">${esc(m.name)}</h3>${cards(m.own)}</section>`).join('')}</section></div>` });
  for (const t of looks.own) {
    const mood = moods.find((m) => m.own.includes(t)), more = [...(mood?.own ?? gold), ...(mood ? gratis : [])].filter((x, i, all) => x !== t && all.indexOf(x) === i).slice(0, 3), path = `${AT}${templateAt(t)}`;
    await put(templateAt(t), { title: `${t.name}: ${t.premium ? 'Premium' : 'free'} desktop template for Windows 11 | ${NAME}`, about: t.line, image: `${AT}templates/${t.id}.webp`, foot, rail: rail(`${looks.at}?in=${mood?.v ?? 'premium'}`).replace('aria-current="page"', 'aria-current="true"'), data: [crumbs([NAME, AT], [looks.name, `${AT}${looks.at}`], [t.name, path])],
      body: `<article class="one template${t.premium ? ' paid' : ''}" data-template="${t.id}">
  <div class="show"><div class="pic"><img src="${AT}templates/${t.id}.webp" alt="A desktop with the ${esc(t.name)} template on it" width="1280" height="720" fetchpriority="high">${t.premium ? priced(`theme:${t.id}`) : ''}</div></div>
  <div class="facts">
    <h1>${esc(t.name)}</h1>
    <a class="by" href="${AT}you/?id=${QLOUDUI}"><img src="${icon}" alt="" width="28" height="28"><span>Made by <b>QloudUI</b></span></a>
    <p>${esc(t.line)}</p>
    ${t.premium ? `<button type="button" class="btn get pay" data-do="pay">${CROWN}Payment required</button>${comes(`theme:${t.id}`)}` : `<a class="btn get" href="/app/#/${t.market ? `market/theme/${t.id}` : `dashboard?template=${t.id}`}">Open in QloudUI</a>
    <p class="more-ways">Free. ${t.market ? 'Try it on in your browser with a free account.' : 'It comes with QloudUI, so you can try it in your browser without an account.'} The app for Windows puts it on your PC.</p>`}
    <h2>What’s in it</h2>
    <ul class="parts">${t.parts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    <div class="own" role="img" aria-label="Its colours">${t.colours.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
    <div class="do"><button type="button" class="btn quiet" data-do="share">Copy link</button></div>
    <p class="said" role="status"></p>
  </div>
</article>
<div class="groups"><section><h2>${t.premium ? 'More Premium templates' : 'More free templates'}</h2>${cards(more)}</section></div>` });
  }
  // cursors: they work without the app, so each pack has its own page, with its files
  const packs = (own) => `<ul class="things">${own.map((e) => `<li><a href="${AT}${packAt(e)}">${face(e, cursors)}<span class="name">${esc(e.name)}${things[e.id].paid ? '<span class="sr">, Premium</span>' : ''}</span><span class="line">${esc(e.line)}</span></a></li>`).join('')}</ul>`;
  const MAC = 'A Mac lets you change its pointer’s size and colours, but not its design. You can try these here, and they work on Windows.', SHOWN = `${AT}cursors.jpg`;
  const packPic = (e) => `${AT}cursors/${things[e.id].pack}-cursor.jpg`, HOW = `[How to change your mouse cursor on Windows 11, and back](${GUIDES[0].at}/)`;
  SHOWN_AS.set(SHOWN, [1200, 630, 'Qloudy Verse cursor packs']);
  for (const e of cursors.own) { SHOWN_AS.set(packPic(e), [1200, 750, `${e.name}: five of its 17 mouse pointers`]); await access(`verse${packPic(e).slice(AT.length - 1)}`).catch(() => { throw new Error(`verse: ${e.name} has no picture. In desktop: node scripts/cursor-pictures.mjs ${things[e.id].pack}`); }); }
  await put(cursors.at, { title: `Custom cursors for Windows 11: ${cursors.own.length} animated packs, ${cursors.own.filter((e) => !things[e.id].paid).length} of them free | ${NAME}`, about: `${many(cursors.own.length, 'animated cursor pack')} for Windows, each with all 17 pointer shapes. Try one with your own mouse before you download it.`, image: SHOWN, foot, data: [crumbs([NAME, AT], [cursors.name, `${AT}${cursors.at}`])],
    body: `${head(cursors.name, 'Every pack has its own shapes and its own way of moving, all 17 pointers of Windows. With a mouse, point at one and your pointer becomes it.')}
<p class="note" data-os="mac">${MAC}</p>
<div class="bar">${pick('Which kind', 'in', [{ v: '', name: 'All', n: cursors.own.length }, ...feels.map((f) => ({ v: f.v, name: f.name, n: f.own.length }))], '')}</div>
<div class="groups">${feels.map((f) => `<section data-group="${f.v}"><h2 id="${f.v}">${esc(f.name)}</h2>${packs(f.own)}</section>`).join('')}${advice('How to put one on', [`${HOW}, step by step.`])}</div>` });
  for (const k of sorts) await put(k.at, { title: `${k.title} for Windows 11: ${k.own.length} animated packs | ${NAME}`, about: k.line(k.own.length), image: packPic(k.own[0]), foot, data: [crumbs([NAME, AT], [cursors.name, `${AT}${cursors.at}`], [k.title, `${AT}${k.at}`])],
    body: `${head(k.title, k.line(k.own.length))}
<p class="note" data-os="mac">${MAC}</p>
<div class="groups"><section>${packs(k.own)}</section>${advice('Which one to take', k.pick)}${advice('How to put one on', [`${HOW}, step by step.`, `[All ${cursors.own.length} cursor packs](${cursors.at})`])}</div>` });
  for (const e of cursors.own) {
    const { pack, board, paid } = things[e.id], feel = feels.find((f) => f.own.includes(e)), tick = '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const tag = e.tags.find((t) => !e.name.toLowerCase().includes(t));
    await put(packAt(e), { shows: packPic(e), title: `${e.name} cursor for Windows 11: ${tag[0].toUpperCase()}${tag.slice(1)}, animated${paid ? '' : ', free'} | ${NAME}`, about: `${e.line} An animated cursor pack for Windows 11 and 10.`, image: packPic(e), foot, rail: rail(cursors.at).replace('aria-current="page"', 'aria-current="true"'), data: [crumbs([NAME, AT], [cursors.name, `${AT}${cursors.at}`], [e.name, `${AT}${packAt(e)}`])],
      body: `<article class="one pack" data-id="${pack}" data-name="${esc(e.name)}">
  <div class="show"><div class="stand"><img src="${packPic(e)}" alt="${esc(SHOWN_AS.get(packPic(e))[2])}" width="1200" height="750" fetchpriority="high">${face(e, cursors)}</div></div>
  <div class="facts">
    <h1>${esc(e.name)}</h1>
    <a class="by" href="${AT}you/?id=${QLOUDUI}"><img src="${icon}" alt="" width="28" height="28"><span>Made by <b>QloudUI</b></span></a>
    <p>${esc(e.line)}</p>
    <button type="button" class="btn get${paid ? ' pay' : ''}" data-do="pack">${paid ? `${CROWN}Payment required` : 'Download for Windows <small>zip, with a free account</small>'}</button>${paid ? `\n    ${comes(`look:${e.id}`, ' Trying it here with your own mouse is free.')}` : ''}
    <ul class="free" aria-label="What's in it"><li>${tick}All 17 pointers, and 12 of them move</li><li>${tick}Several sizes in every file, for normal and 4K screens</li><li>${tick}Comes with an installer file and short steps, also for going back</li></ul>
    <p class="note" data-os="mac">${MAC}</p>
    <div class="do"><button type="button" class="btn quiet" data-do="share">Copy link</button></div>
    <p class="said" role="status"></p>
    <p class="more-ways"><a href="${AT}${GUIDES[0].at}/">How to put it on, and go back</a></p>
    <p class="more-ways"><a href="/app/#/market/theme/${e.id}">Or open it in QloudUI</a></p>
  </div>
</article>
<div class="boarded" data-pack="${pack}">${board}</div>
<div class="groups"><section><h2>More like this</h2>${packs(feel.own.filter((x) => x !== e))}<p class="found"><a href="${AT}${cursors.at}">All ${cursors.own.length} cursor packs</a></p></section></div>` });
  }

  // your profile: filled in on this computer once you're signed in (verse.js, desktop/src/verse/account.ts you), so it isn't in the sitemap
  await put('you/', { hide: true, title: `Your profile | ${NAME}`, about: 'The pictures you downloaded, saved and liked on Qloudy Verse.',
    body: `<div class="you"><section class="you-card" aria-labelledby="you-h">
  <div class="you-sky"></div><div class="you-clouds" aria-hidden="true"><i></i><i></i><i></i></div>
  <figure class="you-desk" hidden><div class="desk-screen"><img alt="" width="320" height="180"></div><figcaption></figcaption></figure>
  <div class="you-row"><span class="you-face" aria-hidden="true"></span><div class="you-who"><h1 id="you-h">Your profile</h1><p class="you-at"></p></div><div class="you-do"></div></div>
  <p class="you-bio"></p>
  <p class="you-presents" hidden>Your two presents are here: <a>your Premium theme</a> and <a>your Premium cursor</a>.</p>
  <ul class="you-links" aria-label="Links"></ul>
  <dl class="you-facts"></dl>
</section>
<section class="you-badges" aria-labelledby="badges-h" hidden><h2 id="badges-h">Badges <small></small></h2><ul></ul></section></div>
<div class="bar mine-bar" hidden>${pick('Your pictures', 'mine', [{ v: 'free', name: 'Free' }, { v: 'premium', name: 'Premium' }, { v: 'downloaded', name: 'Downloaded' }, { v: 'saved', name: 'Saved' }, { v: 'liked', name: 'Liked' }], 'downloaded')}</div>
<p class="found" role="status">Loading your profile…</p>
<noscript><p class="found">Your profile needs JavaScript.</p></noscript>
<div class="groups yours" hidden>${wall([...walls, ...premium], '', 'Live', true)}</div>` });
  out.pop();
  // editing your profile, here: the profile the app shows too (desktop/src/verse/account.ts, editor), so no one is sent into the app for it
  const LEVEL = [['public', 'Public', 'Anyone sees your card, your links and what you post.'], ['private', 'Private', 'People see your card only: photo, name, username and bio.'], ['hidden', 'Hidden', 'Only people with your link can open it.']];
  await put('you/edit/', { hide: true, title: `Edit profile | ${NAME}`, about: 'Change your photo, cover, name, bio and links on Qloudy Verse.',
    body: `<div class="edit">
  <div class="edit-top"><a class="back" href="/verse/you/">${ICON.back}Your profile</a><h1>Edit profile</h1><p>One profile for Qloudy Verse and the QloudUI app. What you change here shows in both.</p></div>
  <p class="found" role="status">Loading your profile…</p>
  <div class="edit-out" hidden><p>Sign in to edit your profile. It’s free.</p><button type="button" class="btn">Sign in or make an account</button></div>
  <form class="edit-form" novalidate hidden>
    <section class="you-card edit-card" aria-label="Photo and cover">
      <div class="you-sky"><label class="pic-btn glass see-through cover-btn"><input type="file" accept="image/jpeg,image/png,image/webp" data-pic="cover">${ICON.camera}<span>Change cover</span></label><button type="button" class="pic-btn glass see-through cover-off" data-off="cover" hidden>Remove cover</button></div>
      <div class="you-clouds" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="you-row"><div class="face-wrap"><span class="you-face"></span><label class="pic-btn glass see-through face-btn" title="Change photo"><input type="file" accept="image/jpeg,image/png,image/webp" data-pic="avatar">${ICON.camera}<span class="sr">Change photo</span></label></div>
        <div class="you-who"><p class="h">Your name</p><p class="you-at"></p></div><button type="button" class="btn quiet face-off" data-off="avatar" hidden>Remove photo</button></div>
      <p class="hint pics">A new photo or cover is saved as soon as you pick it. JPEG, PNG or WebP.</p>
    </section>
    <section class="edit-group" aria-labelledby="about-h"><h2 id="about-h">About you</h2>
      <label for="ed-name">Name</label><input id="ed-name" maxlength="40" autocomplete="nickname" required>
      <div class="user-row"><label for="ed-user">Username</label><div class="at-field"><span aria-hidden="true">@</span><input id="ed-user" maxlength="20" spellcheck="false" autocapitalize="none" autocomplete="off" aria-describedby="user-is"></div><p id="user-is" class="hint" role="status"></p></div>
      <label for="ed-bio">Bio <small class="bio-count" aria-hidden="true"></small></label><textarea id="ed-bio" maxlength="160" rows="3" placeholder="What you make, or what your desk looks like"></textarea>
    </section>
    <section class="edit-group" aria-labelledby="links-h"><h2 id="links-h">Links</h2><p class="hint">Where else people can find you. Pick a site, then type your name there.</p><ul class="links-on"></ul><div class="links-add" role="group" aria-label="Add a link"></div></section>
    <section class="edit-group" aria-labelledby="level-h"><h2 id="level-h">Who can see your profile</h2><p class="hint">Saved as soon as you choose.</p>
      <fieldset class="tier level"><legend class="sr">Who can see your profile</legend>${LEVEL.map(([v, n, about]) => `<label><input type="radio" name="level" value="${v}"><b>${n}</b><span>${about}</span></label>`).join('')}</fieldset></section>
    <div class="save-bar" role="region" aria-label="Unsaved changes"><span>Unsaved changes</span><button type="button" class="btn quiet on-dark" data-do="discard">Discard</button><button class="btn get">Save changes</button></div>
  </form>
  <p class="toast" role="status"></p>
</div>` });
  out.pop();
  // posting a wallpaper, and one that someone posted: both filled in on this computer (desktop/src/verse/account.ts), so neither is in the sitemap
  const TICK = '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const TOPICS = [['nature', 'Nature'], ['calm', 'Calm'], ['minimal', 'Minimal'], ['colourful', 'Colourful'], ['retro', 'Retro'], ['gaming', 'Gaming'], ['work', 'Work'], ['other', 'Something else']]; // the Marketplace's (supabase/functions/_shared/submission.ts, CATEGORIES)
  await put('post/', { hide: true, title: `Post a wallpaper | ${NAME}`, about: 'Share a wallpaper of your own on Qloudy Verse and in the QloudUI Marketplace.',
    body: `<div class="top"><h1>Post a wallpaper</h1><p>It goes on Qloudy Verse and in the QloudUI Marketplace under your name. Visitors see a preview with the QloudUI mark. Signed-in members see it without the mark and download your original. You can delete it any time from its page.</p></div>
<form class="post" novalidate>
  <label class="drop"><input type="file" name="picture" accept="image/jpeg,image/png,image/webp" required aria-describedby="post-rules">${ICON.lens}<b>Choose a picture</b><span>JPEG, PNG or WebP, at least 1920 x 1080, up to 20 MB</span></label>
  <figure class="post-look" hidden><img alt="Your wallpaper as visitors see it"><figcaption>As visitors see it. Signed-in members see it without the mark.</figcaption></figure>
  <label for="post-name">Name</label><input id="post-name" name="name" required maxlength="60" autocomplete="off">
  <label for="post-about">About it <small>optional</small></label><textarea id="post-about" name="about" maxlength="300" rows="3"></textarea>
  <label for="post-topic">Category</label><select id="post-topic" name="topic">${TOPICS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>
  <fieldset class="tier" hidden><legend>Who gets the original</legend>
    <label><input type="radio" name="tier" value="free" checked><b>Free</b><span>Anyone with a free QloudUI account downloads it.</span></label>
    <label class="gold"><input type="radio" name="tier" value="premium"><b>${CROWN}Premium</b><span>A paid wallpaper. Qloudy Premium members download it. It needs real 4K: 3840 pixels or more on its long side.</span></label>
  </fieldset>
  <ul id="post-rules" class="free" aria-label="Before you post"><li>${TICK}Your own work, or one you have the rights to share</li><li>${TICK}No links, prices or adverts in its name or text</li><li>${TICK}Nothing sexual, hateful or meant to trick people</li></ul>
  <button class="btn get">Post wallpaper</button>
  <p class="said" role="status"></p><ul class="problems" hidden></ul>
  <p class="more-ways">Your name and picture come from your profile. <a href="/verse/you/edit/">Edit your profile</a></p>
</form>` });
  out.pop();
  await put('w/', { title: `A wallpaper | ${NAME}`, about: 'A wallpaper posted on Qloudy Verse.',
    body: `<article class="one posted" hidden>
  <div class="show"><div class="frame big"><div class="whole"><img alt="" width="640" height="360"></div><span class="badge gold" hidden>${CROWN}Premium</span><button type="button" class="tag join glass see-through">Watermarked preview<span>. Sign in to see it without the mark</span></button></div></div>
  <div class="facts">
    <h1></h1>
    <a class="by"><img alt="" width="28" height="28" hidden><span>Posted by <b></b></span></a>
    <p class="about"></p>
    <button type="button" class="btn get" data-do="original">Download original</button>
    <ul class="free" aria-label="The original"><li>${TICK}Clean file, without the QloudUI mark</li><li>${TICK}The picture as it was posted, at full resolution</li><li class="who">${TICK}<span>Included with a free QloudUI account</span></li></ul>
    <a class="btn quiet preview" download>Download preview <small>JPEG, watermarked, no account needed</small></a>
    <div class="do"><button type="button" class="btn quiet" data-do="share">Copy link</button><button type="button" class="btn quiet" data-do="report">Report</button><button type="button" class="btn quiet danger" data-do="delete" hidden>Delete</button></div>
    <p class="said" role="status"></p>
  </div>
</article>
<p class="found" role="status">Loading the wallpaper…</p>` });
  out.pop();
  const fresh = [...walls, ...premium].toSorted((a, b) => (b.added ?? '').localeCompare(a.added ?? '')); // newest day first; on the same day, the newest kept first, as in the app
  await put('latest/', { title: `Latest wallpapers | ${NAME}`, about: 'The newest wallpapers on Qloudy Verse first, from QloudUI and from the community, with the day each was posted.', data: [crumbs([NAME, AT], ['Latest', `${AT}latest/`])],
    body: `${head('Latest', 'The newest posts first, from QloudUI and from the community, with the day each one went up.')}
<p class="found" role="status"></p>
<div class="groups latest">${wall(fresh, '', 'Live', true)}</div>` });
  await put('weekly/', { title: `Matching sets for your desktop | ${NAME}`, about: 'Each set is a Premium template, Premium wallpapers and a free cursor pack that belong together.', image: `${AT}templates/${week.now.template}.webp`, data: [crumbs([NAME, AT], ['This week’s set', `${AT}weekly/`])],
    body: `${head(left ? 'A new set every Monday' : 'The weekly sets', 'Each set is a template, wallpapers and cursors from Qloudy Verse that belong together. The cursors are free for everyone. The rest comes with Qloudy Premium, before and after its week too.', nextSet)}
<div class="sets" data-weekly="all">${sets.toReversed().map((s) => s.html('sets', !week.out.some((x) => x.from === s.from), 'h2')).join('')}</div>` });
  if (premium.length) await put('premium/', { title: `Qloudy Premium: every Premium wallpaper and template | ${NAME}`, about: `One membership opens all ${premium.length} Premium wallpapers and ${gold.length} Premium templates by QloudUI. What you take while it’s on stays yours.`, data: [crumbs([NAME, AT], ['Premium', `${AT}premium/`])],
    body: `<section class="join" aria-labelledby="join-h"><div class="join-words"><h1 id="join-h">Qloudy Premium</h1>
<p>One membership opens every Premium wallpaper and template on this page. What you take while it’s on stays yours.</p>
<ul class="free" aria-label="What the membership is">
<li>${TICK}<span>All ${premium.length} Premium wallpapers and ${gold.length} templates${left ? '. Each Monday we pick a set of them that belongs together' : ''}</span></li>
<li>${TICK}<span>Wallpapers, icons and themes that Qloudy, our AI, makes from your words. Up to 200 messages a month</span></li>
<li>${TICK}<span>The wallpapers, templates and cursors you take stay in your library, also after you stop. For wallpapers the limit is 30 in 30 days</span></li>
<li>${TICK}<span>The title High Flyer on your profile</span></li></ul>
<button type="button" class="btn get" data-do="join">${CROWN}Payments are coming soon</button>
<p class="said" role="status"></p>
<p class="fine">You can cancel any time on <a href="/app/#/profile">your Profile page in QloudUI</a>. Everything free on ${NAME} stays free.</p></div>
<figure class="member"><div class="you-sky"></div><div class="you-clouds" aria-hidden="true"><i></i><i></i><i></i></div><img src="${icon}" alt="" width="84" height="84"><div><b class="member-name">Your name</b><span class="title-high">${CROWN}High Flyer</span></div><figcaption>Your title on Qloudy Verse and in the app, while Premium is on. Others see it when your profile shows your badges.</figcaption></figure></section>
${thisWeek('pweek', false, `<a class="all" href="${AT}weekly/">About the sets</a>`)}
<p class="found" role="status"></p>
<div class="groups premium-all"><section><h2>All ${premium.length} Premium wallpapers</h2>${wall(premium.toSorted((a, b) => (b.added ?? '').localeCompare(a.added ?? '')), '', 'Live', true)}</section>
<section><h2>All ${gold.length} Premium templates</h2>${cards(gold)}</section></div>` });

  await put('trending/', { title: `Trending wallpapers this week | ${NAME}`, about: 'The wallpapers people like most this week and this month. A new ranking starts every Monday.', data: [crumbs([NAME, AT], ['Trending', `${AT}trending/`])],
    body: `${head('Trending', 'Every like is a vote. A new week starts on Monday, and the picture with the most likes wins it.')}
<div class="bar">${pick('Which time', 'span', [{ v: 'week', name: 'This week' }, { v: 'month', name: 'This month' }, { v: 'last week', name: 'Last week' }, { v: 'all', name: 'All time' }], 'week')}${pick('Which kind', 'sort', [{ v: '', name: 'Everything' }, { v: 'live', name: 'Live, GIFs and videos' }, { v: 'still', name: 'Still pictures' }], '')}</div>
<p class="found" role="status"></p>
<noscript><p class="found">The ranking needs JavaScript. These are all the pictures.</p></noscript>
<div class="groups ranking">${wall(walls)}</div>` });

  // every picture is in the page, so verse.js can lay out the days up to the reader's own
  const last = days.slice(0, 30), dated = (w) => { const d = last.find(([, id]) => id === w.id)?.[0], li = tile(w, 'Live'); return d ? li.replace('</a></li>', `<time datetime="${d}">${day(d)}</time></a></li>`) : li.replace('<li ', '<li hidden '); };
  await put('daily/', { title: `Picture of the day: a free wallpaper for every day | ${NAME}`, about: `One free wallpaper from Qloudy Verse for each day, the same for everyone. This page keeps the last 30 days.`, data: [crumbs([NAME, AT], ['Picture of the day', `${AT}daily/`])],
    body: `${head('Picture of the day', 'One of our free wallpapers for each day, the same for everyone. A new day starts at midnight UTC. This page keeps the last 30 days, and older ones are still in Wallpapers.')}
<div class="groups" data-daily="days"><section><ul class="wall">${[...last.map(([, id]) => walls.find((w) => w.id === id)), ...walls.filter((w) => !last.some(([, id]) => id === w.id))].map(dated).join('')}</ul></section></div>` });

  // what may be done with a picture, only as the terms (legal/terms.html) and the pages themselves already say it
  await put('licence/', { title: `How you may use the wallpapers | ${NAME}`, about: 'What you may do with the wallpapers on Qloudy Verse: use them on your own devices and profiles, and do not sell them.', data: [crumbs([NAME, AT], ['How you may use them', LICENCE])],
    body: `<div class="top"><h1>How you may use the wallpapers</h1><p>QloudUI’s own wallpapers are made with AI. You may use them on your own devices and profiles. You may not sell them.</p>
<h2>Free wallpapers</h2><p>Looking is open to everyone. A 1920 x 1080 preview with the QloudUI mark downloads without an account. The original, without the mark, comes with a free QloudUI account.</p>
<h2>Premium wallpapers</h2><p>They come with Qloudy Premium, a subscription, or you buy one on its own and keep it. Each page says whether it can be bought now.</p>
<h2>Wallpapers other people posted</h2><p>Others may use them on their own devices, change them, and publish a remix that names the maker. They may not sell them or publish them as their own. If a file has its own licence, such as Creative Commons, that licence decides for that file.</p></div>` });

  const table = ({ head: top, rows }) => `<div class="table${top.length > 2 ? ' wide' : ''}"><table><thead><tr>${top.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${say(first)}</th>${rest.map((c, i) => `<td data-h="${esc(top[i + 1])}">${say(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, said = (s) => `<p>${say(s)}</p>`;
  for (const g of GUIDES) {
    const own = g.more.packs ? all(g.more.packs, packOf, g.at) : all(g.more.walls, wallOf, g.at), pic = g.pack ? packPic(packOf(g.pack)) : bigUrl(wallOf(g.wall)), [wide, high, alt] = SHOWN_AS.get(pic);
    await put(`${g.at}/`, { shows: pic, title: `${g.title} | ${NAME}`, about: g.about, image: pic, foot, data: [{ '@type': 'Article', headline: g.title, description: g.about, image: `${SITE}${pic}`, dateModified: g.checked, author: { '@type': 'Organization', name: 'QloudUI', url: `${SITE}/` } }, crumbs([NAME, AT], [g.name, `${AT}${g.at}/`])],
      body: `<article class="guide"><div class="top"><h1>${esc(g.title)}</h1><p>${say(g.lead)}</p></div>
<img class="read-pic" src="${pic}" alt="${esc(alt)}" width="${wide}" height="${high}" fetchpriority="high">
${g.parts.map((p) => `<section class="read"><h2>${esc(p.h)}</h2>${p.before ? said(p.before) : ''}${p.steps ? `<ol>${p.steps.map((s) => `<li>${say(s)}</li>`).join('')}</ol>` : ''}${p.table ? table(p.table) : ''}${(p.text ?? []).map(said).join('')}${p.after ? said(p.after) : ''}</section>`).join('\n')}
<p class="found">Last checked on <time datetime="${g.checked}">${day(g.checked)}</time>.</p></article>
<div class="groups"><section><h2>${esc(g.more.h)}</h2>${g.more.packs ? packs(own) : wall(own)}</section><section class="read">${said(g.more.all)}</section></div>` });
  }

  await put('look/', { title: `Search wallpapers with a picture | ${NAME}`, about: 'Show a picture of anything and see the wallpapers that look like it, or draw a box around the part you mean. Your picture never leaves your device.', data: [crumbs([NAME, AT], ['Search with a picture', `${AT}look/`])],
    body: `<div class="look">
  <div class="look-in">
    <h1>Search with a picture</h1>
    <label class="drop"><input type="file" accept="image/*" aria-describedby="drop-why">${ICON.lens}<b>Choose a picture</b><span>or drop or paste one here. A film still, your desk, a photo from a walk.</span></label>
    <div class="stage" hidden><img alt="The picture you're searching with"><div class="box" tabindex="0" role="group" aria-label="The part you're searching with. The arrow keys move it, and with Shift they change its size."></div></div>
    <p class="hint" hidden>Draw a box around the part you mean.</p>
    <div class="tools" hidden>${pick('Match', 'by', [{ v: 'look', name: "What's in it" }, { v: 'colour', name: 'Its colours' }], 'look')}<div class="own" aria-hidden="true"></div><button type="button" class="btn quiet" data-do="whole">Whole picture</button><button type="button" class="btn quiet" data-do="other">Another picture</button></div>
    <p id="drop-why" class="why">Your picture stays on this device. The search runs in your browser, and nothing is uploaded. <a href="${AT}licences.txt">Made with open software</a></p>
  </div>
  <div class="look-out"><h2>Or start from one of these</h2><p class="found" role="status"></p>${wall(walls)}</div>
</div>
<script type="application/json" id="pictures">${json(walls.map((w) => ({ id: w.id, name: w.name, colours: w.colours })))}</script>` });

  for (const w of walls) {
    const path = `${AT}${w.id}/`, t = topics.find((x) => x.group === w.group), text = about[w.id], inside = subjects.filter((s) => s.own.includes(w)), more = t.own.filter((x) => x !== w).slice(0, 8);
    await put(`${w.id}/`, { shows: bigUrl(w), title: `${w.name}: free 4K ${w.live ? 'live ' : ''}${sort(w)} | ${NAME}`, about: text, image: bigUrl(w), rail: rail(`${t.at}/`).replace('aria-current="page"', 'aria-current="true"'),
      data: [imageOf(w, text), crumbs([NAME, AT], [t.title, `${AT}${t.at}/`], [w.name, path])],
      body: `<article class="one">
  <div class="show"><div class="frame big" style="${cut(w)}"><div class="whole"><img src="${bigUrl(w)}" alt="${esc(seen(w))}" ${bigSize(w)} fetchpriority="high"></div><button type="button" class="tag join glass see-through">Watermarked preview<span>. Sign in to see it without the mark</span></button>${w.live ? '<button type="button" class="play glass see-through" hidden>Pause</button>' : ''}</div></div>
  <div class="facts">
    <h1>${esc(w.name)}</h1>
    <a class="by" href="${AT}you/?id=${QLOUDUI}"><img src="${icon}" alt="" width="28" height="28"><span>Posted by <b>QloudUI</b></span></a>
    <p>${esc(text)}</p>
    <h2>Your screen</h2>${pick('Your screen', 'screen', OFFERED, 'windows')}
    ${w.live ? `<h2>What you get</h2>${pick('What you get', 'as', [{ v: 'picture', name: '4K picture' }, { v: 'gif', name: 'GIF' }, { v: 'video', name: '4K video' }], 'picture')}` : ''}
    <button type="button" class="btn get" data-do="download">Download original <small></small></button>
    ${w.paid ? '' : `<ul class="free" aria-label="The original"><li><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Clean file, without the QloudUI mark</li><li><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Full quality, up to 4K resolution</li><li><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Included with a free QloudUI account</li></ul>`}
    ${w.paid ? '' : `<a class="btn quiet preview" href="/library/preview/${w.id}.jpg" download="${w.id}-preview.jpg">Download preview <small>1920 x 1080 JPEG, watermarked, no account needed</small></a>`}
    <div class="do">
      <button type="button" class="btn quiet" data-do="like" aria-pressed="false">${ICON.heart}<span>Like</span></button>
      <button type="button" class="btn quiet" data-do="save" aria-pressed="false">Save</button>
      <button type="button" class="btn quiet" data-do="share">Copy link</button>
    </div>
    <p class="said" role="status"></p>
    <div class="own" role="group" aria-label="Its colours">${w.colours.map((c) => (coloursOf(w).includes(nameOf(c)) ? `<a href="${AT}?colour=${nameOf(c)}" style="background:${c}" title="More with ${nameOf(c)}" aria-label="More with ${nameOf(c)}"></a>` : `<span style="background:${c}"></span>`)).join('')}</div>
    ${USE}
    <p class="more-ways"><a href="${AT}look/?picture=${w.id}">Find more like a part of this picture</a></p>
    <p class="more-ways"><a href="/app/#/market?kind=wallpaper&amp;q=${encodeURIComponent(w.name)}">Use it in QloudUI</a> with a dock and taskbar that match.</p>${w.live ? `
    <p class="more-ways"><a href="${AT}${GUIDES[1].at}/">How to put a live wallpaper on Windows 11</a></p>` : ''}${inside.length ? `
    <p class="more-ways">More like it: ${inside.map((s) => `<a href="${AT}${s.at}/">${esc(s.title.toLowerCase().replace('japan', 'Japan'))}</a>`).join(', ')}</p>` : ''}
  </div>
</article>
<script type="application/json" id="picture">${json({ ...w, sizes: sizesOf(w) })}</script>
${more.length ? `<div class="shelves"><section><h2>More ${esc(t.title[0].toLowerCase() + t.title.slice(1))}</h2><a class="all" href="${AT}${t.at}/">All ${t.own.length}</a>${wall(more, ' row')}</section></div>` : ''}` });
  }
  for (const w of premium) { // the 4K file is never on this site: the page shows the marked preview, and says payment is needed
    const path = `${AT}${w.id}/`, text = about[w.id] ?? premiumAbout(w), more = premium.filter((x) => x !== w).slice(0, 8);
    await put(`${w.id}/`, { shows: smallUrl(w), title: `${w.name}: Premium 4K ${w.live ? 'live ' : ''}wallpaper | ${NAME}`, about: text, image: smallUrl(w), rail: rail('premium/').replace('aria-current="page"', 'aria-current="true"'),
      data: [imageOf(w, text), crumbs([NAME, AT], ['Premium', `${AT}premium/`], [w.name, path])],
      body: `<article class="one paid">
  <div class="show"><div class="frame big" style="${cut(w)}"><div class="whole"><img src="${bigUrl(w)}" alt="${esc(seen(w))}" ${bigSize(w)} fetchpriority="high"></div>${priced(`wall:${w.id}`)}</div></div>
  <div class="facts">
    <h1>${esc(w.name)}</h1>
    <a class="by" href="${AT}you/?id=${QLOUDUI}"><img src="${icon}" alt="" width="28" height="28"><span>Posted by <b>QloudUI</b></span></a>
    <p>${esc(text)}</p>
    <button type="button" class="btn get pay" data-do="pay">${CROWN}Payment required</button>
    ${comes(`wall:${w.id}`)}
    <ul class="free" aria-label="What you get with Premium"><li>${CROWN.replace('width="13" height="13"', 'width="16" height="16"')}The original in 4K, without the QloudUI mark</li><li>${CROWN.replace('width="13" height="13"', 'width="16" height="16"')}For Windows, Mac, phones and profile pictures${w.live ? ', and it moves' : ''}</li></ul>
    <div class="do"><button type="button" class="btn quiet" data-do="share">Copy link</button></div>
    <p class="said" role="status"></p>
    <div class="own" role="group" aria-label="Its colours">${w.colours.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
    ${USE}
  </div>
</article>
<script type="application/json" id="premium-picture">${json(w)}</script>
${more.length ? `<div class="shelves"><section><h2>More Premium</h2><a class="all" href="${AT}premium/">All ${premium.length}</a>${wall(more, ' row')}</section></div>` : ''}` });
  }
  await writeFile(`${dist}${AT}verse.css`, `${await readFile('desktop/src/glass.css', 'utf8')}\n${await readFile('verse/verse.css', 'utf8')}\n${await readFile('desktop/src/cursors.css', 'utf8')}`); // buttons and cursor packs look the same here as in the app
  for (const f of ['cursors', 'cursors.jpg', 'first.js', 'eye.onnx', 'eye.json', 'licences.txt', 'qloudui.svg', 'fonts', 'profile', 'templates']) await cp(`verse/${f}`, `${dist}${AT}${f}`, { recursive: true }); // eye: picture search (desktop/src/verse/look.ts)
  for (const f of ['daily.js', 'weekly.js']) await cp(`verse/${f}`, `${dist}${AT}${f}`);
  const NONE = "{ url: '', key: '' }", js = await readFile('verse/verse.js', 'utf8'); // the server's address and public key, as in landing.js
  if (!js.includes(NONE)) throw new Error("verse.js: the server's place is gone");
  if (!js.includes('const WALLS = [];')) throw new Error("verse.js: the list's place is gone");
  await writeFile(`${dist}${AT}verse.js`, js.replace(NONE, () => JSON.stringify(server)).replace('const WALLS = [];', () => `const WALLS = ${JSON.stringify(walls.map((w) => [w.id, w.added, w.name]))};`));
  // any address that isn't a page, on the whole site (Netlify serves 404.html): Verse's look, and the ways back
  await writeFile(`${dist}/404.html`, page({ path: '/404.html', hide: true, icon, image: smallUrl(walls[0]), rail: rail('-'), title: `Page not found | ${NAME}`, about: 'This page isn’t here.',
    body: head('This page isn’t here', 'The link may be old, or the picture was taken down.', `<p><a class="btn" href="${AT}">See all ${walls.length} wallpapers</a> <a class="btn quiet" href="/">Go to QloudUI</a></p>`) }));
  return out;
}
