// Qloudy Verse (scripts/verse.mjs): searching, colours, screens and kinds, the ranking, and the buttons on a picture's page. Accounts,
// moving pictures and picture search are the app's own code (desktop/src/verse) and load only when they're needed.
import { daily, day, randomOf, today } from './daily.js';
import { visit, weekly } from './weekly.js';
const SERVER = { url: '', key: '' }; // filled in by the build
const WALLS = []; // the free pictures as [id, day added, name], filled in by the build
const $ = (s, at = document) => at.querySelector(s), $$ = (s, at = document) => [...at.querySelectorAll(s)];
const page = document.documentElement, q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = (name) => import(`/verse/app/${name}.js`);
const signed = () => { try { return Object.keys(sessionStorage).some((k) => /^sb-.+-auth-token$/.test(k)); } catch { return false; } }; // blocked storage: nobody is signed in
if (signed() || new URLSearchParams(location.search).has('code')) app('account').then((m) => m.clean()).catch(() => {}); // members see every picture without the mark
document.addEventListener('click', (e) => { if (e.target.closest?.('.tag.join')) app('account').then((m) => m.join()).catch(() => {}); });
/** Asks the server something anyone may ask. Throws when there's no answer. */
const ask = async (fn, args) => {
  if (!SERVER.url) throw new Error('no server');
  const r = await fetch(`${SERVER.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SERVER.key, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};
/** A change on the page that people asked for, melted in where the browser can. */
const melt = (change) => { if (document.startViewTransition && !calm) document.startViewTransition(change).ready.catch(() => {}); else change(); }; // a second change mid-fade skips the first: fine, and not an error
const press = (buttons, on) => { for (const b of buttons) b.setAttribute('aria-pressed', String(b === on)); };
/** One choice out of a row of buttons. */
const picks = (name, then) => { const all = $$(`button[data-${name}]`); for (const b of all) b.addEventListener('click', () => { press(all, b); then(b.dataset[name]); }); return all; };
const keep = (name, v) => { const to = new URLSearchParams(location.search); if (v) to.set(name, v); else to.delete(name); history.replaceState(null, '', to.size ? `?${to}` : location.pathname); };
/** What the address already chose: a shared link, or Back. */
const again = (buttons, name) => buttons.find((b) => b.dataset[name] && b.dataset[name] === q.get(name))?.click();

const browse = $('.browse'); // on a phone everything in the rail is behind this button
browse.addEventListener('click', () => browse.setAttribute('aria-expanded', String(browse.getAttribute('aria-expanded') !== 'true')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && browse.getAttribute('aria-expanded') === 'true') { browse.setAttribute('aria-expanded', 'false'); browse.focus(); } });

/* ---------- the picture of the day: the pages are built rarely, so today's is picked here ---------- */
const dailyAt = $('[data-daily]');
if (dailyAt && WALLS.length) {
  const days = daily(WALLS, today()), dated = (at, d) => { const t = $('time', at) ?? $('a', at).appendChild(document.createElement('time')); t.dateTime = d; t.textContent = day(d); };
  if (dailyAt.dataset.daily === 'one') {
    const [d, id] = days[0], name = WALLS.find((w) => w[0] === id)[2], a = $('.one-day', dailyAt), img = $('img', a);
    a.href = `/verse/${id}/`; img.src = `/library/small/${id}.webp`; img.alt = `${name}, a wallpaper`; $('b', a).textContent = name; dated(dailyAt, d);
  } else {
    const list = $('ul', dailyAt), all = new Map($$('li', list).map((li) => [li.dataset.id, li]));
    for (const li of all.values()) li.hidden = true;
    for (const [d, id] of days.slice(0, 30)) { const li = all.get(id); if (li) { li.hidden = false; dated(li, d); list.append(li); } }
  }
}

/** What this computer kept under a name, and keeping it. Blocked or broken storage is as if there was nothing. */
const kept = (name) => { try { return JSON.parse(localStorage.getItem(name)); } catch { return null; } };
const store = (name, v) => { try { localStorage.setItem(name, JSON.stringify(v)); } catch { /* blocked: the next visit starts fresh */ } };

/* ---------- the weekly set (weekly.js): this week's, or all that are out ---------- */
for (const at of $$('[data-weekly]')) {
  const { now, out, next } = weekly(today()), on = at.dataset.weekly === 'one' ? [now] : out;
  for (const a of $$('.set', at)) { if (on.some((s) => s.from === a.dataset.set)) a.hidden = false; else a.remove(); }
  const p = $('[data-next]'), t = $('time', p); p.hidden = !next; if (next) { t.dateTime = next; t.textContent = day(next); }
  // on the first page a new set waits behind clouds, once: open it and it stays open until the next one. Without motion there are none
  if (!at.hasAttribute('data-cloud') || calm || kept('verse.set') === now.from) continue;
  const set = $('.set', at), list = $('.set-things', set), cover = document.createElement('button');
  // four banks of cloud from the back to the front, each split down the middle, so they can part. They start low: the top of the pictures looks out
  const puff = (x, y, r) => `<circle cx="${x.toFixed()}" cy="${y.toFixed()}" r="${r.toFixed()}"/>`;
  const bank = (n, side) => {
    const y = [196, 246, 306, 372][n], big = (i) => 74 + 34 * Math.sin(i * 2.4 + n * 1.9 + side * 0.8);
    return `<g class="${side < 0 ? 'l' : 'r'}" style="--n:${n}" fill="${['#c9dcff', '#dbe8ff', '#edf3ff', '#fff'][n]}">${[0, 1, 2, 3, 4, 5].map((i) => puff(500 + side * (i * 104 + (n % 2) * 40 - 26), y + 74 - big(i) * 0.5, big(i))).join('')}${[1, 2, 3].map((i) => puff(500 + side * (16 + 26 * (i % 2)), y + 40 + i * 74, 72)).join('')}<rect x="${side < 0 ? -260 : 530}" y="${y + 62}" width="730" height="500"/></g>`;
  };
  cover.type = 'button'; cover.className = 'cover';
  cover.innerHTML = `<svg viewBox="0 0 1000 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${[0, 1, 2, 3].map((n) => bank(n, -1) + bank(n, 1)).join('')}</svg><span class="btn">Open this week’s set</span>`;
  list.inert = true; list.after(cover);
  cover.addEventListener('click', () => {
    store('verse.set', now.from); list.inert = false; cover.classList.add('open');
    $('a', list).focus({ preventScroll: true }); setTimeout(() => cover.remove(), 1300);
  }, { once: true });
}

/* ---------- back again: how many pictures are new since your last visit. The day is kept on this computer only ---------- */
const since = $('.since');
if (since && WALLS.length) {
  const [last, now] = visit(kept('verse.visit'), today()), n = last ? WALLS.filter((w) => w[1] > last).length : 0;
  store('verse.visit', [last, now]);
  if (n) since.firstChild.nodeValue = `Welcome back. ${n} new free picture${n === 1 ? '' : 's'} since ${day(last)}. `;
}

/* ---------- Random: a picture you haven't been given yet. What you have is kept on this computer ---------- */
for (const a of $$('a[data-random]')) a.addEventListener('click', () => {
  const next = randomOf(WALLS.map((w) => w[0]), kept('verse.seen'), location.pathname.split('/')[2]);
  if (!next.id) return; // the link still leads to all of them
  store('verse.seen', next.seen);
  a.href = `/verse/${next.id}/`;
});

/* ---------- tiles: which screen they're cut for, what they open as, and moving under the pointer ---------- */
const tiles = $$('.wall li');
/** A phone and a profile picture get previews of their own: a narrow cut out of the small wide one is blurry, with half of our name on it. */
const cut = (frame, id) => {
  const v = page.dataset.for;
  $('.cut', frame)?.remove();
  if (v !== 'phone' && v !== 'profile') return;
  const i = new Image(); i.className = 'cut'; i.alt = ''; i.loading = 'lazy'; i.src = `/verse/${v}/${id}.webp`; $('.whole', frame).after(i);
};
let as = $('.groups')?.dataset.as ?? '';
const tidy = () => {
  for (const li of tiles) {
    const to = new URLSearchParams({ ...(page.hasAttribute('data-fixed') && { for: page.dataset.for }), ...(/^(gif|video)$/.test(as) && { as }) });
    $('a', li).search = to.size ? `?${to}` : ''; cut($('.frame', li), li.dataset.id);
  }
};
tidy();

let over = () => {};
if (!calm) {
  let on = null; // one at a time: a browser keeps only a few moving pictures alive
  const rest = () => { clearTimeout(on?.wait); on?.scene?.stop(); on?.canvas?.remove(); on = null; };
  const start = (li) => {
    if (on?.li === li) return;
    rest();
    const me = (on = { li });
    me.wait = setTimeout(async () => {
      const m = await app('live').catch(() => null);
      if (!m || on !== me) return;
      me.canvas = document.createElement('canvas'); $('.frame', li).append(me.canvas);
      me.scene = m.play(me.canvas, li.dataset.live, $('.whole img', li).src, true);
    }, 140); // passing over it doesn't count
  };
  over = (li) => {
    if (!li.dataset.live) return;
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') start(li); }); li.addEventListener('pointerleave', rest);
    li.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) start(li); }); li.addEventListener('focusout', rest);
  };
  tiles.forEach(over);
}

/* ---------- a row you scroll sideways: two buttons, for a mouse without a sideways wheel ---------- */
for (const row of $$('.wall.row')) {
  const section = row.closest('section'), name = $('h2', section)?.textContent ?? 'this row', box = document.createElement('div');
  box.className = 'scroll';
  box.innerHTML = `<button type="button" class="glass" aria-label="Back in ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="glass" aria-label="More in ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  const [back, on] = $$('button', box), ends = () => { if (!row.clientWidth) return; /* a search lays rows out flat; the arrows come back with the row */ back.disabled = row.scrollLeft < 4; on.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4; box.hidden = back.disabled && on.disabled; };
  const go = (way) => row.scrollBy({ left: way * row.clientWidth * 0.85, behavior: calm ? 'auto' : 'smooth' });
  back.addEventListener('click', () => go(-1)); on.addEventListener('click', () => go(1));
  row.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); new MutationObserver(ends).observe(row, { childList: true }); // Trending this week fills in later
  section.classList.add('rowed'); section.append(box); ends();
}

/* ---------- everything: a word, a colour, or both. Kept in the address, so Back and a shared link show the same ---------- */
const strip = $('.strip'), found = $('.found');
if (strip) {
  const shelves = $('.shelves'), own = $$('section:not([data-again]) li', shelves), places = $('.places'), input = $('.find input'), blocks = $$('button', strip);
  let colour = blocks.some((b) => b.dataset.colour === q.get('colour')) ? q.get('colour') : '';
  input.value = q.get('q') ?? '';
  const show = () => {
    const said = input.value.trim(), words = said.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w && !/^(wallpapers?|pictures?|the|a|for|windows|mac|phone)$/.test(w));
    let n = 0;
    for (const li of own) { const on = words.every((w) => ` ${li.dataset.words}`.includes(` ${w}`)) && (!colour || li.dataset.colours.split(' ').includes(colour)); li.hidden = !on; n += on; }
    for (const b of blocks) b.setAttribute('aria-pressed', String(b.dataset.colour === colour));
    let there = 0; // the other sections, by their names and what's in them
    for (const li of $$('li', places)) { const on = !said || (words.length > 0 && words.every((w) => ` ${li.dataset.words}`.includes(` ${w}`))); li.hidden = !on; there += on && !!said; }
    places.classList.toggle('hit', there > 0);
    const what = [colour && `with ${colour} in them`, said && `for “${said}”`].filter(Boolean).join(' ');
    document.body.classList.toggle('finding', !!what);
    found.textContent = !what ? '' : n ? `${n} picture${n === 1 ? '' : 's'} ${what}.` : there ? `No pictures ${what}, but there is something in ${there === 1 ? 'this section' : 'these sections'}.` : `No pictures ${what}. Try one word, like sea or night${colour ? ', or press the colour again' : ''}.`;
    const to = new URLSearchParams({ ...(said && { q: said }), ...(colour && { colour }) });
    history.replaceState(null, '', to.size ? `?${to}` : location.pathname);
  };
  input.addEventListener('input', show);
  $('.find').addEventListener('submit', (e) => { e.preventDefault(); input.blur(); });
  for (const b of blocks) b.addEventListener('click', () => { colour = colour === b.dataset.colour ? '' : b.dataset.colour; melt(show); });
  show();
  ask('top_items', { span: 'week' }).then((top) => {
    const best = top.map((t) => own.find((li) => `wall:${li.dataset.id}` === t.item)).filter(Boolean).slice(0, 12);
    if (best.length < 4) return; // a ranking of two says nothing
    const again = best.map((li) => { const one = li.cloneNode(true); one.hidden = false; $('canvas', one)?.remove(); over(one); return one; });
    tiles.push(...again); $('.now ul').append(...again); $('.now').hidden = false;
  }).catch(() => {}); // the rest of the page doesn't need it
}

/* ---------- a screen, a kind or a category, narrowed ---------- */
const here = (v) => { for (const a of $$('#ways a[href*="?in="]')) if (a.pathname === location.pathname) a.toggleAttribute('aria-current', !!v && a.search === `?in=${v}`); }; // the menu's own links to a part of this page
again(picks('in', (v) => melt(() => { for (const s of $$('.groups section[data-group]')) s.hidden = !!v && !s.dataset.group.split(' ').includes(v); keep('in', v); here(v); })), 'in');
again(picks('kind', (v) => melt(() => { as = v; for (const li of tiles) li.hidden = !!v && !li.dataset.live; tidy(); keep('kind', v); })), 'kind');

/* ---------- the ranking ---------- */
const ranking = $('.ranking');
if (ranking) {
  ranking.hidden = true; found.textContent = 'Counting the likes…';
  const list = $('ul', ranking), spans = { week: 'this week', month: 'this month', all: 'yet' };
  let span = 'week', sort = '', turn = 0;
  const show = async () => {
    const mine = ++turn;
    let top;
    try { top = await ask('top_items', { span }); } catch (e) {
      if (mine !== turn) return;
      ranking.hidden = true; found.textContent = /^(404|no server)$/.test(e.message) ? 'The ranking isn’t switched on yet.' : 'The ranking couldn’t be loaded. Check your connection and try again.';
      return;
    }
    if (mine !== turn) return;
    const rows = top.map((t) => ({ li: tiles.find((li) => `wall:${li.dataset.id}` === t.item), likes: t.likes })).filter(({ li }) => li && (!sort || !!li.dataset.live === (sort === 'live')));
    melt(() => {
      ranking.hidden = !rows.length; ranking.classList.add('in');
      found.textContent = rows.length ? '' : span === 'last week' ? 'Nobody liked a picture like that last week.' : `No likes ${spans[span]}. The first one puts a picture at the top.`;
      for (const li of tiles) li.hidden = true;
      rows.forEach(({ li, likes }, i) => {
        $('.rank', li)?.remove(); li.hidden = false;
        const r = document.createElement('span'); r.className = 'rank'; r.textContent = `${i + 1}. ${likes} like${likes === 1 ? '' : 's'}`;
        $('a', li).append(r); list.append(li);
      });
    });
  };
  picks('span', (v) => { span = v; void show(); }); picks('sort', (v) => { sort = v; void show(); });
  void show();
}

/* ---------- searching with a picture ---------- */
if ($('.look')) app('look').then((m) => m.start()).catch(() => { $('.hint').hidden = false; $('.hint').textContent = 'Picture search didn’t load. Check your connection and reload the page.'; });

/** A picture has landed: a small cloud over the button, and how to put it on. Anything else a download says stays as it is. */
const landed = (told, button, still) => {
  if (!told.includes(' is in your downloads')) return told;
  if (!calm) { const c = document.createElement('span'); c.className = 'puff'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; button.before(c); setTimeout(() => c.remove(), 1200); }
  const here = page.dataset.for === (page.dataset.os === 'mac' ? 'mac' : 'windows');
  return `${told}${!still || !here ? '' : page.dataset.os === 'mac' ? navigator.maxTouchPoints > 1 ? '' /* an iPad says it's a Mac */ : ' To put it on, right-click it in Finder and choose Services, then Set Desktop Picture.' : /windows nt/i.test(navigator.userAgent) ? ' To put it on, right-click it there and choose Set as desktop background.' : ''}`;
};

/* ---------- one picture ---------- */
const data = $('#picture'), w = data && JSON.parse(data.textContent);
let way = 'picture';
/** The preview and the size on the button follow the screen and the kind. */
const shape = () => {
  if (!w) return;
  const [wide, high] = w.sizes[page.dataset.for][way];
  $('.get').firstChild.nodeValue = `Download ${{ picture: 'original', gif: 'GIF', video: 'video' }[way]} `; // a GIF or video is made from the original, so only the picture is called that
  $('.get small').textContent = `${wide} x ${high}, ${{ picture: 'JPEG', gif: 'GIF', video: 'MP4' }[way]}`;
  cut($('.frame.big'), w.id);
};
if (w) {
  const said = $('.said'), say = (s) => { said.textContent = s; }, like = $('[data-do=like]'), big = $('.frame.big'), play = $('.play');
  again(picks('as', (v) => { way = v; shape(); }), 'as'); shape();

  let moving = !calm, scene = null, live = null;
  /** The moving layer. Again on a fresh canvas when the large picture comes, as it draws with the picture it's given. */
  const move = (url) => w.live && (live ??= app('live')).then((m) => {
    scene?.stop(); $('canvas', big)?.remove();
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); play.before(canvas);
    scene = m.play(canvas, w.live, url, moving);
    if (!scene) { canvas.remove(); play.hidden = true; return; }
    play.hidden = false; play.textContent = moving ? 'Pause' : 'Play';
  }).catch(() => {}); // it stays a still picture
  void move(`/library/preview/${w.id}.jpg`); // the same file as the still picture under it
  play?.addEventListener('click', () => { moving = !moving; scene?.setMoving(moving); play.textContent = moving ? 'Pause' : 'Play'; });

  const count = (n) => { $('span', like).textContent = n ? `Like, ${n}` : 'Like'; };
  ask('item_likes', { thing: `wall:${w.id}` }).then(count).catch(() => {});
  let account = null;
  const load = () => (account ??= app('account').then((m) => m.open(w, {
    say, save: $('[data-do=save]'), like, count,
    large: (url) => { $('.whole img').src = url; big.classList.add('large'); void move(url); },
  })).catch((e) => { account = null; throw e; }));
  const run = (button, word, job) => button.addEventListener('click', async () => {
    const was = [...button.childNodes];
    button.disabled = true; button.style.minWidth = `${button.offsetWidth}px`; button.replaceChildren(word); say('');
    let a = null;
    try { a = await load(); say(await job(a, (s) => button.replaceChildren(s))); } catch { say('That didn’t load. Check your connection and try again.'); }
    button.disabled = false; button.style.minWidth = ''; button.replaceChildren(...was); a?.show();
    if (document.activeElement === document.body) button.focus(); // a switched-off button lets go of the keyboard
  });
  run($('[data-do=download]'), 'Preparing…', async (a, tell) => landed(await a.download(page.dataset.for, way, (part) => tell(`Making your video, ${Math.round(part * 100)}%`)), $('[data-do=download]'), way === 'picture'));
  run($('[data-do=save]'), 'Saving…', (a) => a.save());
  run(like, 'One moment…', (a) => a.like());
  $('[data-do=share]').addEventListener('click', () => navigator.clipboard.writeText($('link[rel=canonical]').href).then(() => say('Link copied.'), () => say('The link couldn’t be copied. It’s in the address bar.')));
  if (q.has('error') || q.has('error_description')) { say('The sign-in didn’t go through. Press the button again to retry.'); history.replaceState(null, '', location.pathname); }
  // signed in, or just back from Google's or Discord's page: the large preview, and whether it's saved or liked
  else if (q.has('code')) load().then((a) => a.back()).then(() => history.replaceState(null, '', location.pathname)).catch(() => say('That didn’t load. Check your connection and reload the page.'));
  else if (signed()) load().catch(() => {});
}

/* ---------- cursors: every pack plays, and a mouse over one becomes it (desktop/src/verse/cursors.ts) ---------- */
const packs = $$('[data-pack]');
const stood = $('.stand [data-pack]'); // over the pack's still picture, once all of it is drawn (drawing sets a canvas's width)
if (stood) new MutationObserver((_, o) => { if ($$('canvas', stood).every((c) => c.hasAttribute('width'))) { o.disconnect(); stood.classList.add('on'); } }).observe(stood, { attributeFilter: ['width'], subtree: true });
if (packs.length) app('cursors').then((m) => { for (const b of packs) m.liven(b, b.dataset.pack); }).catch(() => {});
/* ---------- wallpapers people post (desktop/src/verse/account.ts, posts): a tile each, their own page, and the page to post one ---------- */
const CROWN = '<svg aria-hidden="true" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/></svg>'; // as scripts/verse.mjs CROWN
/** What Premium things cost on their own, asked each time a page opens and when you come back to it, so a new price shows at once. The server takes the price it has at that moment. */
let costs = {}, asking = null, has = { member: false, owned: [] }; // has: what costs them nothing
const costOf = (key) => costs[key] ?? costs[`${key.split(':')[0]}:*`] ?? 0; // as in the app (owned.ts, offerOf)
const priceTags = () => { for (const b of $$('[data-price]')) {
  const c = costOf(b.dataset.price), is = `$${(c / 100).toFixed(2)}`, own = has.owned.includes(b.dataset.price), open = own || has.member; // in dollars, as Premium is
  if (b.matches('.badge')) b.innerHTML = own ? 'Yours' : CROWN + (open ? 'Free with Premium' : c ? `<span class="sr">Premium, </span>${is}` : 'Premium');
  else { b.previousSibling.data = own ? 'It’s yours to keep' : open ? 'It’s free with your Premium' : 'It comes with Qloudy Premium'; b.textContent = c && !open ? `, or costs ${is} on its own` : ''; }
} };
const readTheirs = async () => { has = await (await app('account')).theirs(); priceTags(); };
const readCosts = async () => { const r = await fetch(`${SERVER.url}/rest/v1/paid_items?select=item,cents`, { headers: { apikey: SERVER.key } }); if (r.ok) costs = Object.fromEntries((await r.json()).map((x) => [x.item, x.cents])); priceTags(); };
const prices = () => (SERVER.url ? asking ??= Promise.all([readCosts(), signed() && readTheirs()].map((x) => Promise.resolve(x).catch(() => {}))) : Promise.resolve()); // no answer: the label goes on saying Premium
if ($('[data-price]')) prices();
document.addEventListener('visibilitychange', () => { if (asking && !document.hidden) { asking = null; prices(); } });
const postTile = (p) => {
  const li = document.createElement('li'), a = document.createElement('a');
  li.dataset.id = p.id; a.href = `/verse/w/?id=${p.id}`;
  a.innerHTML = '<span class="frame"><span class="whole"><img alt="" width="640" height="360" loading="lazy" decoding="async"></span></span><span class="name"></span>';
  if (p.paid) { li.dataset.premium = ''; $('.frame', a).insertAdjacentHTML('beforeend', `<span class="badge gold">${CROWN}Premium</span>`); $('.badge', a).dataset.price = `post:${p.id}`; prices().then(priceTags); }
  $('img', a).src = p.preview; $('img', a).dataset.look = p.look; $('.name', a).textContent = p.name; li.append(a);
  const d = new Date(p.on ?? '');
  if (!Number.isNaN(+d)) { const t = document.createElement('time'); t.dateTime = p.on; t.textContent = `Posted ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`; a.append(t); }
  return li;
};
const community = $('.community');
if (community) app('account').then((m) => m.posts()).then((r) => { if (typeof r !== 'string' && r.length) { $('ul', community).append(...r.slice(0, 12).map(postTile)); community.hidden = false; } }).catch(() => {});
const latest = $('.latest ul');
if (latest) app('account').then((m) => m.posts()).then((r) => { // people's posts, each before the first picture from an earlier day
  if (typeof r === 'string') return;
  for (const p of r) { const li = postTile(p), day = (p.on ?? '').slice(0, 10), after = [...latest.children].find((x) => (x.dataset.added ?? '') < day); li.dataset.added = day; latest.insertBefore(li, day ? after ?? null : null); } // r is newest first
}).catch(() => {});
/* ---------- Premium: what it costs and the way to it, or, while buying isn't open, that it isn't ---------- */
const PUFFS = '<rect x="262" y="520" width="500" height="250" rx="125"/><circle cx="382" cy="530" r="132"/><circle cx="522" cy="452" r="170"/><circle cx="664" cy="530" r="134"/><circle cx="304" cy="640" r="112"/><circle cx="728" cy="644" r="108"/>';
/** Qloudy with the coral and the gold cloud of Premium: the app's mark (desktop/src/cloud.tsx), which come out from behind him. */
const TRIO = `<svg class="trio" aria-hidden="true" viewBox="0 0 1024 1024"><defs>${[['c', '#ffb59e', '#ff6f9c'], ['g', '#ffe58f', '#ffb43d'], ['w', '#fff', '#cfe0ff'], ['e', '#7cc0ff', '#3a7bff']].map(([id, from, to]) => `<linearGradient id="trio-${id}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`).join('')}</defs>
  <g class="side"><g fill="url(#trio-c)" transform="translate(10 70) scale(.62)">${PUFFS}</g></g><g class="side"><g fill="url(#trio-g)" transform="translate(450 60) scale(.56)">${PUFFS}</g></g>
  <g transform="translate(70 120) scale(.9)"><g fill="url(#trio-w)" stroke="#fff" stroke-width="18">${PUFFS}</g><g fill="url(#trio-e)"><rect x="432" y="510" width="48" height="112" rx="24"/><rect x="546" y="510" width="48" height="112" rx="24"/></g></g></svg>`;
const payDay = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
/** The day it renews when you pay today, as in the app (subscribe.tsx, renewsOn). */
const renewsOn = (months) => { const d = new Date(), on = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + months); d.setDate(Math.min(on, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
/** `price`: "" while buying isn't open. `buy`: goes to Stripe's page, or gives back what to say. `one`: what this thing costs on its own, and `buyThis` the way to that. The same question as the app's (subscribe.tsx, PayButton): the thing itself, what happens on which day, then the button. */
const payNote = (name, what = 'wallpapers', price = '', buy = null, one = '', buyThis = null) => {
  const code = Date.now() >= Date.UTC(2026, 11, 31, 10) && Date.now() < Date.UTC(2027, 0, 2, 12); // as long as Stripe's page has a box for one (_shared/pay.ts)
  const box = document.createElement('dialog'), art = $('.one .pic img, .one .frame.big .whole img'), terms = $('footer a[href="/terms/"]'), later = new Date(); later.setDate(later.getDate() + 14);
  box.className = 'gate pay-note'; box.setAttribute('aria-labelledby', 'pay-h');
  box.innerHTML = `<button type="button" class="x" aria-label="Close">×</button><div class="pay-art">${TRIO}</div><h2 id="pay-h"></h2><p class="lead"></p>
    ${one ? '<fieldset class="ways"><legend class="sr">How to get it</legend><label><input type="radio" name="way" value="all" checked>With Premium</label><label><input type="radio" name="way" value="one"><span></span></label></fieldset>' : ''}
    ${price ? `<ol class="pay-days"><li><b>Today</b><span>${signed() ? '' : 'You make a free account first. '}Premium opens a few seconds after you pay. You pay on Stripe’s page, in your own currency where it can, and we never see your card.${code ? ' Have a code? Type it there: you see the new price, and for how long, before you pay.' : ''}</span></li>
    <li><b>Every month</b><span>Take the themes, cursor packs and wallpapers you love, and let Qloudy make new looks for you. What you take stays yours, even after Premium ends.</span></li>
    <li><b>${payDay(renewsOn(/ a year/.test(price) ? 12 : 1))}</b><span>It renews by itself, at the same price${code ? ', or at your code’s price for as long as the code lasts' : ''}. Cancel on your Profile page in QloudUI any day before and you pay nothing more. Premium stays on until then.</span></li></ol>` : ''}
    <div class="pay-foot">${price ? '<p class="cost"></p><label class="tick"><input type="checkbox"><span></span></label>' : ''}${price ? `<details class="rights"><summary><svg aria-hidden="true" viewBox="180 270 670 510"><g fill="currentColor">${PUFFS}</g></svg><span>Terms for the EU, EEA and UK</span></summary>You can change your mind until ${payDay(later)}, on your Profile page in QloudUI. If you used nothing, all your money comes back. If you did, you pay for the days you had, as you asked us to start right away, and each Premium thing you took you give back or keep for its price. The EEA is the EU with Iceland, Liechtenstein and Norway. After that day, and everywhere else, payments aren’t refunded.${terms ? ' It’s all in the <a href="/terms/#withdraw" target="_blank">terms</a>.' : ''}</details>` : ''}<p class="said" role="status"></p><div class="choose">${price ? '<button type="button" class="btn quiet">Not now</button><button type="button" class="btn go">Subscribe</button>' : '<button type="button" class="btn">OK</button>'}</div>
    ${price && terms ? '<p class="fine">By <span>subscribing</span> you agree to the <a href="/terms/" target="_blank">terms of use</a><span class="limits">, with the monthly limits in them</span>.</p>' : ''}</div>`;
  if (art) { const img = document.createElement('img'); img.src = art.currentSrc || art.src; img.alt = ''; $('.pay-art', box).append(img); }
  const words = (single) => {
  $('h2', box).textContent = single ? `${name}, yours for good` : price ? (name ? `${name} comes with Premium` : 'Get Qloudy Premium') : 'Payments are coming soon';
  $('.lead', box).textContent = single ? 'You pay once. No subscription, and nothing to cancel.' : price ? `${name ? 'So does every other' : 'Every'} Premium theme, cursor and wallpaper${name ? '' : ', all for you'}. And Qloudy makes new looks from your words in the QloudUI app.` : name ? `We’re still setting up payments for Premium ${what}, so ${name} can’t be bought yet. Until then you can look at it here, and copy its link to come back to it.` : 'We’re still setting up payments, so Qloudy Premium can’t be bought yet. Until then you can look at all of it here.';
    if (!price) return;
    const b = document.createElement('b'), cost = single ? one : price, tax = cost.lastIndexOf(', ');
    b.textContent = cost.slice(0, tax); $('.cost', box).replaceChildren(b, single ? ` once${cost.slice(tax)}.` : `${cost.slice(tax)}. It renews by itself until you cancel.`);
    $('.tick span', box).textContent = single ? 'Start my download right after I pay. I know I can’t return it once it has started.' : 'Start my Premium right away.';
    $('.pay-days', box).hidden = $('.rights', box).hidden = single; $('.tick input', box).checked = false; $('.go', box).textContent = single ? 'Buy it' : 'Subscribe'; if ($('.fine span', box)) { $('.fine span', box).textContent = single ? 'buying' : 'subscribing'; $('.limits', box).hidden = single; }
  };
  words(false);
  const go = $('.go', box), told = $('.said', box), single = () => !!$('.ways [value=one]:checked', box);
  if (one) { $('.ways span', box).textContent = `Only this one, ${one.slice(0, one.lastIndexOf(', '))}`; $('.ways', box).onchange = () => { told.textContent = ''; words(single()); }; }
  if (go) go.onclick = async () => { const tick = $('.tick input', box); if (!tick.checked) { told.textContent = 'Tick the box first.'; tick.focus(); return; } go.disabled = true; told.textContent = ''; told.textContent = await (single() ? buyThis : buy)().catch(() => 'That didn’t load. Check your connection and try again.'); go.disabled = false; go.focus(); };
  const shut = () => box.close();
  $('.x', box).onclick = shut; $('.choose .btn:not(.go)', box).onclick = shut;
  box.addEventListener('click', (e) => { if (e.target === box) shut(); });
  box.addEventListener('close', () => box.remove());
  document.body.append(box); box.showModal(); (go ?? $('.choose .btn', box)).focus({ preventScroll: true });
};
/** The button of a thing that comes with Premium. `mine` changes it into the download, for a member, and gives back what to press now. Also: back from Stripe's page, and from Google's or Discord's. */
const premiumOne = (button, name, what, say, mine, key) => {
  let m = null, now = null, given = null;
  const open = () => prices().then(() => { if (!given) button.innerHTML = `${CROWN}${key && costOf(key) ? 'Get it' : 'Get Premium'}`; });
  const look = async () => { m = await app('account'); now = await m.premium(key); if (now.name && $('.member-name')) $('.member-name').textContent = now.name; if (now.member) { given ??= mine(m); await readTheirs(); } else if (now.price) open(); };
  button.onclick = async () => {
    button.disabled = true; await look().catch(() => {}); button.disabled = false; (given ?? button).focus(); // a switched-off button lets go of the keyboard, and the dialog gives it back to what had it
    if (!given) payNote(name, what, now?.price, async () => { const told = await m.buy(name, what); await look(); return told; }, key && now?.one, async () => { const told = await m.buyThis(name, key); await look(); return told; });
  };
  const oops = () => say('That didn’t load. Check your connection and reload the page.');
  if (q.get('paid') === '1') {
    keep('paid', ''); say('Thank you. Stripe is confirming your payment, and Premium switches on in a few seconds.');
    look().then(() => m.premiumOn(2)).then(async (on) => { if (on) await look(); say(on ? 'Qloudy Premium is on. Thank you.' : 'Stripe hasn’t confirmed a payment yet. If you were charged and Premium isn’t on in an hour, tell us in the Discord.'); }).catch(oops);
  } else if (key && q.get('bought') === '1') {
    keep('bought', ''); say('Thank you. Stripe is confirming your payment. It opens here in a few seconds.');
    look().then(() => m.boughtOn(key, 2)).then(async (on) => { if (on) await look(); say(on ? `${name} is yours for good.` : 'Stripe hasn’t confirmed a payment yet. If you were charged and it isn’t here in an hour, tell us in the Discord.'); }).catch(oops);
  } else if (q.has('error') || q.has('error_description')) { say('The sign-in didn’t go through. Press the button again to retry.'); for (const k of ['error', 'error_code', 'error_description']) keep(k, ''); }
  else if (q.has('code')) look().then(() => m.wanted()).then((s) => { say(s); keep('code', ''); }).catch(oops);
  else if (signed()) look().catch(() => {});
  else if (SERVER.url) fetch(`${SERVER.url}/functions/v1/pay`, { method: 'POST', headers: { apikey: SERVER.key, 'content-type': 'application/json' }, body: '{"job":"plan"}' }).then((r) => r.json()).then((r) => { if (r.plan && !m) open(); }).catch(() => {}); // a visitor: only whether buying is open, without the account part
};
const paid = $('.one.paid, .one.template'); // a free template has no pay button, the rest is the same
if (paid) {
  const said = $('.said', paid);
  const say = (t) => { said.textContent = t; }, get = $('[data-do=pay]', paid), theme = paid.dataset.template;
  if (get) premiumOne(get, $('h1', paid).textContent, theme ? 'templates' : undefined, say, (m) => {
    if (theme) { const a = document.createElement('a'); a.className = 'btn get'; a.href = `/app/#/dashboard?template=${theme}`; a.textContent = 'Open in QloudUI'; get.replaceWith(a); return a; }
    const w = JSON.parse($('#premium-picture').textContent), gif = document.createElement('button');
    const take = (b, still) => { b.onclick = async () => { b.disabled = true; say('Preparing your download.'); say(landed(await m.takePremium(w, page.dataset.for ?? 'windows', still).catch(() => 'That didn’t load. Check your connection and try again.'), get, still)); b.disabled = false; b.focus(); }; };
    get.classList.remove('pay'); get.textContent = 'Download original'; take(get, true);
    m.clear(w.id).then((url) => { if (url) { $('.whole img', paid).src = url; $('.frame.big', paid).classList.add('large'); } });
    if (w.live) { gif.type = 'button'; gif.className = 'btn quiet'; gif.textContent = 'Download GIF'; take(gif, false); $('.do', paid).prepend(gif); }
    return get;
  }, theme ? `theme:${theme}` : `wall:${JSON.parse($('#premium-picture').textContent).id}`);
  $('[data-do=share]', paid).onclick = () => navigator.clipboard.writeText(location.href).then(() => { said.textContent = 'Link copied.'; }, () => { said.textContent = 'The link couldn’t be copied. It’s in the address bar.'; });
}
// a cursor pack's own page
const pack = $('.pack');
if (pack) {
  const { id, name } = pack.dataset, get = $('[data-do=pack]'), say = (s) => { $('.said', pack).textContent = s; };
  const files = async () => {
    const was = [...get.childNodes];
    get.disabled = true; get.replaceChildren('One moment…'); say('');
    let making = false;
    try {
      const no = await (await app('account')).take(name, `cursor-${id}`);
      if (no) say(no);
      else {
        const m = await app('cursors');
        making = true; say('Making the files. This takes a few seconds.');
        const zip = await m.packZip(id, (part) => get.replaceChildren(`Making the files, ${Math.round(part * 100)}%`)), a = document.createElement('a');
        a.href = URL.createObjectURL(zip); a.download = m.zipName(id); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
        say(`${name} is downloaded. Unzip it, right-click install.inf and choose Install. The steps are in the zip too.`);
      }
    } catch { say(making ? 'This browser couldn’t make the files. Try another browser.' : 'That didn’t work. Check your connection and try again.'); }
    get.disabled = false; get.replaceChildren(...was);
    if (document.activeElement === document.body) get.focus(); // a switched-off button lets go of the keyboard
  };
  // a Premium pack: for a member, and for who has it already, the button is the download
  if (get.classList.contains('pay')) premiumOne(get, name, 'cursors', say, () => { get.classList.remove('pay'); get.innerHTML = 'Download for Windows <small>zip</small>'; get.onclick = files; return get; }, `look:cursor-${id}`);
  else get.onclick = files;
  $('[data-do=share]', pack).addEventListener('click', () => navigator.clipboard.writeText($('link[rel=canonical]').href).then(() => say('Link copied.'), () => say('The link couldn’t be copied. It’s in the address bar.')));
  // back from Google's or Discord's page, which forgot what was pressed
  if (get.classList.contains('pay')) { /* premiumOne said it */ }
  else if (q.has('error') || q.has('error_description')) { say('The sign-in didn’t go through. Press the button again to retry.'); history.replaceState(null, '', location.pathname); }
  else if (q.has('code')) app('account').then((m) => m.wanted()).then((s) => { say(s); history.replaceState(null, '', location.pathname); }).catch(() => say('That didn’t load. Check your connection and reload the page.'));
}
const joining = $('[data-do=join]'); // the membership itself, on its own page
if (joining) {
  premiumOne(joining, '', undefined, (t) => { $('.join .said').textContent = t; }, () => {
    const a = document.createElement('a'); a.className = 'btn get'; a.href = '/verse/you/'; a.textContent = 'You have Premium. See your profile'; joining.replaceWith(a); return a;
  });
}
const posting = $('form.post');
if (posting) {
  const said = $('.said', posting), problems = $('.problems', posting), go = $('button.get', posting);
  app('account').then((m) => m.poster({ form: posting, look: $('.post-look img'),
    say: (t, list = []) => { said.textContent = t; problems.replaceChildren(...list.map((x) => { const li = document.createElement('li'); li.textContent = x; return li; })); problems.hidden = !list.length; },
    busy: (on) => { go.disabled = on; go.textContent = on ? 'Checking…' : 'Post wallpaper'; },
    premium: (may) => { const tier = $('.tier', posting); tier.hidden = !may; if (!may) $('input[value=free]', tier).checked = true; } }))
    .catch(() => { said.textContent = 'Posting didn’t load. Check your connection and reload the page.'; });
}
const one = $('.one.posted');
if (one) {
  const id = /^[0-9a-f-]{36}$/i.test(q.get('id') ?? '') ? q.get('id') : null, found = $('.found'), said = $('.said', one), say = (t) => { said.textContent = t; };
  app('account').then(async (m) => {
    const p = id ? await m.post(id) : null;
    if (!p || typeof p === 'string') { found.textContent = p ? 'The wallpaper couldn’t be loaded. Check your connection and reload the page.' : 'This wallpaper isn’t here. It may have been taken down, or the link is wrong.'; return; }
    document.title = `${p.name} | Qloudy Verse`;
    $('.frame img', one).src = p.preview; $('.frame img', one).alt = `${p.name}, a wallpaper`; $('.frame img', one).dataset.look = p.look;
    $('h1', one).textContent = p.name; $('.about', one).textContent = p.about; $('.about', one).hidden = !p.about;
    if (p.paid) { $('.badge.gold', one).hidden = false; $('.badge.gold', one).dataset.price = `post:${p.id}`; prices().then(priceTags); $('.who span', one).textContent = 'The original, with Qloudy Premium'; }
    const by = $('.by', one); by.href = `/verse/you/?id=${p.owner}`; $('b', by).textContent = p.by || 'Someone';
    if (p.face) { $('img', by).src = p.face; $('img', by).hidden = false; }
    const pre = $('a.preview', one); pre.href = p.preview;
    pre.onclick = async (e) => { // its file is on QloudUI's server, another address, where a link alone only opens it
      e.preventDefault();
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(await (await fetch(p.preview)).blob()); a.download = `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'wallpaper'}-preview.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60_000); }
      catch { location.href = p.preview; }
    };
    const get = $('[data-do=original]', one);
    get.onclick = async (e) => { const b = e.currentTarget; b.disabled = true; say(await m.original(p)); b.disabled = false; };
    if (p.paid) void m.mine(p).then((yes) => { if (yes) return; const was = get.innerHTML, take = get.onclick; get.innerHTML = `${CROWN}Payment required`; get.classList.add('pay'); premiumOne(get, p.name, undefined, say, () => { get.innerHTML = was; get.classList.remove('pay'); get.onclick = take; return get; }, `post:${p.id}`); }); // its poster still downloads it
    $('[data-do=report]', one).onclick = () => m.report(p, say);
    const del = $('[data-do=delete]', one);
    void m.mine(p).then((yes) => { del.hidden = !yes; });
    del.onclick = async () => { if (await m.remove(p, say)) { one.hidden = true; found.textContent = `Deleted ${p.name}. It's off Qloudy Verse and the Marketplace.`; found.tabIndex = -1; found.focus(); } };
    $('[data-do=share]', one).onclick = () => navigator.clipboard.writeText(location.href).then(() => say('Link copied.'), () => say('The link couldn’t be copied. It’s in the address bar.'));
    one.hidden = false; found.textContent = '';
  }).catch(() => { found.textContent = 'The wallpaper didn’t load. Check your connection and reload the page.'; });
}

/* ---------- profiles: the same card as in the app (desktop/src/profile.tsx), yours with what you downloaded, saved and liked, and anyone's with what they posted ---------- */
const yours = $('.you');
if (yours) {
  const QLOUDUI = 'a93c3e37-bf06-412a-ba90-d86da94a398f'; // QloudUI's own profile (desktop/src/by-us.tsx): it posted every picture here so far
  const MEDAL = {"early-bird": "<path d=\"M16 7h.01\"/><path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\"/><path d=\"m20 7 2 .5-2 .5\"/><path d=\"M10 18v3\"/><path d=\"M14 17.75V21\"/><path d=\"M7 18a6 6 0 0 0 3.84-10.61\"/>", "first-light": "<path d=\"M12 3v6\"/><path d=\"M16 17a4 4 0 0 0-8 0\"/><path d=\"m19.07 9.93-1.41 1.41\"/><path d=\"M2 17h2\"/><path d=\"M20 17h2\"/><path d=\"M22 21H2\"/><path d=\"m4.93 9.93 1.41 1.41\"/><path d=\"m9 6 3-3 3 3\"/>", "name-tag": "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>", "first-drop": "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7\"/>", "downpour": "<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 14v6\"/><path d=\"M8 14v6\"/><path d=\"M12 16v6\"/>", "early-cloud": "<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9\"/>", "silver-lining": "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\"/><path d=\"M5 21h14\"/>", "gift": "<path d=\"M12 7v14\"/><path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\"/><rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\"/>", "linked-up": "<path d=\"M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.11 13.11 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z\" fill=\"currentColor\" stroke=\"none\"/>"}; // the app's badge icons (lucide, as in desktop/src/badge-path.tsx)
  const desk = $('.you-desk'), shelf = $('.you-badges');
  let mod = null, shownCard = null;
  const list = $('.yours'), bar = $('.mine-bar'), face = $('.you-face'), sky = $('.you-sky'), name = $('#you-h'), at = $('.you-at'), bio = $('.you-bio'), links = $('.you-links'), facts = $('.you-facts'), act = $('.you-do');
  const EMPTY = {
    free: 'No free pictures posted yet.',
    premium: 'No premium pictures posted yet.',
    downloaded: 'Nothing downloaded yet. A picture you download shows up here and in QloudUI, so you can get it again anytime.',
    saved: 'Nothing saved yet. Press Save on a picture to keep it here for later.',
    liked: 'No likes yet. Every like counts for that week’s ranking.',
  };
  const tabs = picks('mine', (v) => { mine = v; picked = true; keep('mine', v === 'downloaded' ? '' : v); melt(draw); });
  const back = q.has('code') || q.has('error'), failed = q.has('error'); // back from Google's or Discord's page: the account reads the code first, then it leaves the address
  const wanted = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(q.get('id') ?? '') ? q.get('id').toLowerCase() : null; // someone's profile: ?id=
  let mine = 'downloaded', picked = false, now = 'loading', them = wanted ? 'loading' : null, acc = null;
  const button = (text, quiet, then) => { const b = document.createElement('button'); b.type = 'button'; b.className = `btn${quiet ? ' quiet' : ''}`; b.textContent = text; b.onclick = then; return b; };
  const go = (text, href, quiet = true) => Object.assign(document.createElement('a'), { className: `btn${quiet ? ' quiet' : ''}`, href, textContent: text });
  const picture = (box, url, letter = '') => { if (url && $('img', box)?.getAttribute('src') === url) return; box.replaceChildren(letter); if (url) { const i = new Image(); i.alt = ''; i.src = url; i.onerror = () => box.replaceChildren(letter); box.replaceChildren(i); } };
  let showing = ''; // whose buttons are up: rebuilt only for someone else, so the keyboard stays where it was
  const buttons = (key, made) => { if (showing !== key) { showing = key; act.replaceChildren(...made()); } };
  const mark = (d) => {
    const n = 'http://www.w3.org/2000/svg', svg = document.createElementNS(n, 'svg'), path = document.createElementNS(n, 'path');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '15'); svg.setAttribute('height', '15'); svg.setAttribute('aria-hidden', 'true');
    if (d) { svg.setAttribute('fill', 'currentColor'); path.setAttribute('d', d); }
    else { svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '2'); path.setAttribute('d', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.500 2.500 3.500 5.500 3.500 9s-1 6.500-3.500 9c-2.500-2.500-3.500-5.500-3.500-9S9.500 5.500 12 3Z'); }
    svg.append(path); return svg;
  };
  const month = (t) => { const d = new Date(t); return Number.isNaN(+d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
  /** The card: cover, photo, names, bio, links and facts, as the app draws them. */
  const card = (c, own) => {
    yours.classList.add('in');
    name.textContent = c.name; picture(sky, c.cover); sky.style.setProperty('--tint', /^#[0-9a-f]{6}$/i.test(c.sky ?? '') ? c.sky : '#2d6bf3'); picture(face, c.avatar, (c.name.trim()[0] ?? '?').toUpperCase());
    bar.firstElementChild?.setAttribute('aria-label', own ? 'Your pictures' : `${c.name}’s pictures`);
    at.replaceChildren(c.username ? `@${c.username}` : '');
    if (own && c.level) { const chip = document.createElement('span'); chip.className = 'chip'; chip.textContent = c.level; chip.title = 'Who can see your profile. You change it in QloudUI.'; at.append(' ', chip); }
    if (c.premium) { const chip = document.createElement('span'); chip.className = 'title-high'; chip.innerHTML = `${CROWN}High Flyer`; chip.title = 'The title of Qloudy Premium members'; at.append(' ', chip); }
    const gifts = $('.you-presents'); gifts.hidden = !(own && c.presents); if (!gifts.hidden) $$('a', gifts).forEach((a, i) => { a.href = i ? `/verse/cursors/${c.presents.cursor}/` : `/verse/templates/${c.presents.theme}/`; });
    bio.textContent = own && c.lost ? 'Your bio and links couldn’t be loaded. Reload the page to try again.' : c.bio ?? '';
    links.replaceChildren(...(c.links ?? []).map((l) => {
      const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('span');
      Object.assign(a, { href: l.href, target: '_blank', rel: 'noopener noreferrer nofollow ugc', className: 'chip', title: l.href }); a.setAttribute('aria-label', `${l.name}: ${l.text}`);
      t.textContent = l.text; a.append(mark(l.mark), t); li.append(a); return li;
    }));
    shownCard = c;
    // the desk: their newest theme, as in the app; else the newest picture they posted, or for you the newest you downloaded
    const tile = (id) => tiles.find((li) => li.dataset.id === id), newest = (ids, what) => { const li = ids.map(tile).find(Boolean); return li && { picture: $('img', li).src, name: `${what}: ${$('.name', li).textContent}` }; };
    const on = c.desk ? { picture: c.desk.picture, name: `Newest theme: ${c.desk.name}` } : newest(postedBy(c.id), 'Newest picture') ?? (own ? newest(c.downloaded ?? [], 'Newest download') : null);
    desk.hidden = !on || (!own && !c.open);
    if (on) { const i = $('img', desk); i.onerror = () => { desk.hidden = true; }; i.src = on.picture; $('figcaption', desk).textContent = on.name; }
    shelf.hidden = !c.badges?.length;
    $('small', shelf).textContent = c.badges?.length ? `${c.badges.length} earned` : '';
    $('ul', shelf).replaceChildren(...(c.badges ?? []).map((b) => {
      const li = document.createElement('li'), m = document.createElement('span'), t = document.createElement('b'), d = document.createElement('span');
      m.className = 'medal'; m.dataset.tone = b.tone; m.setAttribute('aria-hidden', 'true');
      m.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MEDAL[b.id] ?? MEDAL.gift}</svg>`; // from MEDAL above, never from the server
      t.textContent = b.title; d.textContent = b.about; li.append(m, t, d);
      if (b.on && month(b.on)) { const w = document.createElement('time'); w.dateTime = b.on; w.textContent = month(b.on); li.append(w); }
      return li;
    }));
    facts.replaceChildren(...[['Joined', month(c.joined)], ['Profile number', c.number ? String(c.number) : '']].filter(([, v]) => v).map(([k, v]) => {
      const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); return d;
    }));
  };
  /** The profile's QR code: dots in the cloud's blue with the cloud in the middle, the link, and Copy link (the app's QR side, share.tsx). */
  let box = null;
  const code = (c) => {
    if (!mod || !c) return;
    const url = `https://qloudui.com/verse/you/?id=${c.id}`, rows = mod.qr(url), n = rows.length, mid = Math.ceil(n * 0.22) | 1, from = (n - mid) / 2;
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7), hole = (x, y) => x >= from - 1 && x < from + mid + 1 && y >= from - 1 && y < from + mid + 1;
    let dots = '';
    rows.forEach((row, y) => row.forEach((on, x) => { if (on && !finder(x, y) && !hole(x, y)) dots += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.43"/>`; }));
    const eye = (x, y) => `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1.8" fill="none" stroke="currentColor" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.9"/>`;
    box?.remove(); box = document.createElement('dialog'); box.className = 'gate qr'; box.setAttribute('aria-labelledby', 'qr-h');
    box.innerHTML = `<div class="gate-top"><h2 id="qr-h"></h2><button type="button" class="x" aria-label="Close">×</button></div>
      <svg class="qr-code" viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="QR code"><g fill="currentColor">${dots}${eye(0, 0)}${eye(n - 7, 0)}${eye(0, n - 7)}</g><image href="/verse/qloudui.svg" x="${from}" y="${from}" width="${mid}" height="${mid}"/></svg>
      <p class="qr-name"></p><p class="said" role="status">Scan it with a phone to open this profile.</p><button type="button" class="btn quiet wide">Copy link</button>`;
    $('#qr-h', box).textContent = c.id === now?.id ? 'Your QR code' : `${c.name}’s QR code`;
    $('svg', box).setAttribute('aria-label', `QR code that opens ${c.name}’s profile`);
    $('.qr-name', box).textContent = c.username ? `${c.name}, @${c.username}` : c.name;
    $('.x', box).onclick = () => box.close();
    $('.wide', box).onclick = () => navigator.clipboard.writeText(url).then(() => { $('.said', box).textContent = 'Link copied.'; }, () => { $('.said', box).textContent = `The link couldn’t be copied. It’s ${url}`; });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    document.body.append(box); box.showModal();
  };
  const show = (ids, empty, state = 'ready') => {
    const shown = ids.map((id) => tiles.find((li) => li.dataset.id === id)).filter(Boolean);
    for (const li of tiles) li.hidden = true;
    for (const li of shown) { li.hidden = false; $('ul', list).append(li); }
    list.hidden = !shown.length;
    found.textContent = state === 'failed' ? empty : state === 'loading' ? 'Loading…' : shown.length ? '' : empty;
  };
  const ours = tiles.filter((li) => !li.hasAttribute('data-premium')).map((li) => li.dataset.id), paid = tiles.filter((li) => li.hasAttribute('data-premium')).map((li) => li.dataset.id), theirs = {}, theirsPaid = {}, loaded = new Set(); // the library is QloudUI's; what anyone posts comes from the server, once per profile
  const postsOf = (id) => {
    if (theirs[id] || !mod) return;
    theirs[id] = [];
    void mod.posts(id).then((r) => { if (typeof r === 'string') { loaded.add(id); draw(); return; } for (const p of r) { const li = postTile(p); li.hidden = true; tiles.push(li); $('ul', list).append(li); deletable(li, p); } theirs[id] = r.filter((p) => !p.paid).map((p) => p.id); theirsPaid[id] = r.filter((p) => p.paid).map((p) => p.id); loaded.add(id); draw(); });
  };
  /** Your own post gets Delete under it, the same as on its page. */
  const deletable = (li, p) => void mod.mine(p).then((yes) => {
    if (!yes) return;
    const b = button('Delete', true, async () => {
      if (!(await mod.remove(p, (t) => { found.textContent = t; }))) return;
      li.remove(); tiles.splice(tiles.indexOf(li), 1); theirs[p.owner] = (theirs[p.owner] ?? []).filter((x) => x !== p.id); theirsPaid[p.owner] = (theirsPaid[p.owner] ?? []).filter((x) => x !== p.id); draw();
      found.textContent = `Deleted ${p.name}. It's off Qloudy Verse and the Marketplace.`;
    });
    b.classList.add('danger', 'del'); b.setAttribute('aria-label', `Delete ${p.name}`); li.append(b);
  });
  const premiumBy = (id) => { postsOf(id); return [...(theirsPaid[id] ?? []), ...(id === QLOUDUI ? paid : [])]; };
  const postedBy = (id) => { postsOf(id); return [...(theirs[id] ?? []), ...(id === QLOUDUI ? ours : [])]; };
  const draw = () => {
    const own = now && now !== 'loading' && (!wanted || now.id === wanted);
    if (wanted && !own) { // someone's profile
      if (them === 'loading') { name.textContent = 'Profile'; found.textContent = 'Loading the profile…'; return; }
      if (them === null || them === 'error') {
        yours.classList.remove('in'); desk.hidden = shelf.hidden = true; name.textContent = them === null ? 'No one has this profile' : 'The profile couldn’t be loaded';
        at.textContent = them === null ? 'It may have been removed, or the link is wrong.' : 'Check your connection and reload the page.';
        buttons('none', () => [go('See all pictures', '/verse/')]); bar.hidden = list.hidden = true; found.textContent = ''; return;
      }
      document.title = `${them.name} | Qloudy Verse`;
      for (const b of tabs) { const t = { free: 'Free', premium: 'Premium' }[b.dataset.mine]; if (t) { $('span', b).textContent = t; b.title = t; } }
      card(them, false); buttons(`them ${them.id}`, () => [go('Open in QloudUI', `/app/#/profile?id=${them.id}`), button('QR code', true, () => code(shownCard))]);
      if (!them.open) { bar.hidden = list.hidden = true; found.textContent = `${them.name} keeps this profile private.`; return; }
      const posted = { free: postedBy(them.id), premium: premiumBy(them.id) }; // their pictures: only the Free and Premium tabs
      for (const b of tabs) { const l = posted[b.dataset.mine]; b.hidden = !l || (b.dataset.mine === 'premium' && !l.length); let n = $('small', b); if (!n) { n = document.createElement('small'); b.append(' ', n); } n.textContent = l?.length ?? ''; }
      const at = mine === 'premium' && posted.premium.length ? 'premium' : 'free';
      press(tabs, tabs.find((b) => b.dataset.mine === at)); bar.hidden = false;
      show(posted[at], `${them.name} hasn’t posted pictures yet.`); return;
    }
    if (now === 'loading') { found.textContent = 'Loading your profile…'; return; }
    if (!now) {
      yours.classList.remove('in'); name.textContent = 'Your profile'; at.textContent = 'Sign in to see the pictures you downloaded, saved and liked. It’s free.';
      bio.textContent = ''; $('.you-presents').hidden = true; links.replaceChildren(); facts.replaceChildren(); picture(face, null); picture(sky, null); sky.style.removeProperty('--tint'); desk.hidden = shelf.hidden = true;
      buttons('out', () => [button('Sign in or make an account', false, () => acc?.signIn())]);
      bar.hidden = list.hidden = true; found.textContent = failed ? 'The sign-in didn’t go through. Press the button again to retry, or use the email code.' : '';
      return;
    }
    card(now, true);
    buttons(`me ${now.id}`, () => [go('Edit profile', '/verse/you/edit/'), button('QR code', true, () => code(shownCard)), button('Sign out', true, async (e) => { const b = e.currentTarget; b.disabled = true; const said = await acc.signOut(); if (said !== 'Signed out.') { b.disabled = false; found.textContent = said; } })]);
    const lists = { ...now, free: postedBy(now.id), premium: premiumBy(now.id) };
    const of = (tab) => lists[tab].filter((id) => tiles.some((li) => li.dataset.id === id)); // a picture that left the site isn't counted
    for (const b of tabs) { b.hidden = /^(free|premium)$/.test(b.dataset.mine) && !lists[b.dataset.mine].length; let n = $('small', b); if (!n) { n = document.createElement('small'); b.append(' ', n); } n.textContent = of(b.dataset.mine).length; }
    const ready = loaded.has(now.id); // your posts come from the server: until they have, an empty tab isn't empty
    for (const b of tabs) { const t = { free: 'Your posts', premium: 'Premium posts' }[b.dataset.mine]; if (t) { $('span', b).textContent = t; b.title = t; } } // on your own profile, what you posted
    if (ready && !picked && mine === 'downloaded' && lists.free.length) mine = 'free'; // your posts first, where Delete is, unless you picked a tab
    if (ready && /^(free|premium)$/.test(mine) && !lists[mine].length) { mine = 'downloaded'; keep('mine', ''); }
    press(tabs, tabs.find((b) => b.dataset.mine === mine));
    bar.hidden = false;
    const state = mine === 'liked' ? now.likes : /^(free|premium)$/.test(mine) ? (ready ? 'ready' : 'loading') : now.library;
    show(of(mine), state === 'failed' ? `Your ${mine === 'liked' ? 'likes' : 'library'} couldn’t be loaded. Check your connection and reload the page.` : EMPTY[mine], state);
  };
  again(tabs, 'mine');
  app('account').then((m) => {
    mod = m;
    if (wanted) void m.someone(wanted).then((c) => { them = c; draw(); if (c && typeof c === 'object' && c.themes) void m.deskOf(c.id).then((d) => { if (d && them === c) { them = { ...c, desk: d }; draw(); } }); });
    acc = m.you((y) => { now = y; if (back && y !== 'loading') for (const k of ['code', 'error', 'error_description', 'state']) keep(k, ''); draw(); });
  }).catch(() => { found.textContent = 'The profile didn’t load. Check your connection and reload the page.'; });
}

/* ---------- editing your profile: here, the same profile the app shows (desktop/src/verse/account.ts, editor) ---------- */
const editing = $('.edit');
if (editing) {
  const found = $('.found', editing), form = $('.edit-form', editing), out = $('.edit-out', editing), bar = $('.save-bar', editing), save = $('button.get', bar), toast = $('.toast', editing);
  let ed = null, gone = 0, dirty = false;
  const say = (t, ok) => { clearTimeout(gone); toast.textContent = t; toast.classList.toggle('bad', !ok); toast.classList.toggle('on', !!t); if (t) gone = setTimeout(() => toast.classList.remove('on'), ok ? 3200 : 6500); };
  addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); }); // nothing typed is lost to a stray click
  app('account').then((m) => {
    ed = m.editor({ root: editing,
      state: (s) => {
        form.hidden = s !== 'ready'; out.hidden = s !== 'out';
        found.textContent = s === 'loading' ? 'Loading your profile…' : s === 'error' ? 'Your profile couldn’t be loaded. Check your connection and reload the page.' : '';
        editing.classList.toggle('in', s === 'ready');
      },
      say, dirty: (on) => { dirty = on; bar.classList.toggle('on', on); },
      busy: (on) => { save.disabled = on; save.textContent = on ? 'Saving…' : 'Save changes'; },
      done: () => say('Profile saved. It shows on Qloudy Verse and in the app.', true) });
    $('button', out).onclick = () => ed.signIn();
    $('[data-do=discard]', bar).onclick = () => { ed.discard(); say('Changes discarded.', true); };
  }).catch(() => { found.textContent = 'The page didn’t load. Check your connection and reload it.'; });
}

/* ---------- your screen: last, as the picture's page listens to it too ---------- */
const screens = picks('screen', (v) => { melt(() => { page.dataset.for = v; tidy(); shape(); }); if (v !== 'profile') try { localStorage.setItem('verse.screen', v); } catch { /* it still counts here */ } });
press(screens, screens.find((b) => b.dataset.screen === page.dataset.for));
