// Qloudy Verse (scripts/verse.mjs): searching, colours, screens and kinds, the ranking, and the buttons on a picture's page. Accounts,
// moving pictures and picture search are the app's own code (desktop/src/verse) and load only when they're needed.
const SERVER = { url: '', key: '' }; // filled in by the build
const $ = (s, at = document) => at.querySelector(s), $$ = (s, at = document) => [...at.querySelectorAll(s)];
const page = document.documentElement, q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = (name) => import(`/verse/app/${name}.js`);
/** Asks the server something anyone may ask. Throws when there's no answer. */
const ask = async (fn, args) => {
  if (!SERVER.url) throw new Error('no server');
  const r = await fetch(`${SERVER.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SERVER.key, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};
/** A change on the page that people asked for, melted in where the browser can. */
const melt = (change) => { if (document.startViewTransition && !calm) document.startViewTransition(change); else change(); };
const press = (buttons, on) => { for (const b of buttons) b.setAttribute('aria-pressed', String(b === on)); };
/** One choice out of a row of buttons. */
const picks = (name, then) => { const all = $$(`button[data-${name}]`); for (const b of all) b.addEventListener('click', () => { press(all, b); then(b.dataset[name]); }); return all; };
const keep = (name, v) => { const to = new URLSearchParams(location.search); if (v) to.set(name, v); else to.delete(name); history.replaceState(null, '', to.size ? `?${to}` : location.pathname); };
/** What the address already chose: a shared link, or Back. */
const again = (buttons, name) => buttons.find((b) => b.dataset[name] && b.dataset[name] === q.get(name))?.click();

const browse = $('.browse'); // on a phone everything in the rail is behind this button
browse.addEventListener('click', () => browse.setAttribute('aria-expanded', String(browse.getAttribute('aria-expanded') !== 'true')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && browse.getAttribute('aria-expanded') === 'true') { browse.setAttribute('aria-expanded', 'false'); browse.focus(); } });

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
  box.innerHTML = `<button type="button" aria-label="Back in ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" aria-label="More in ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  const [back, on] = $$('button', box), ends = () => { if (!row.clientWidth) return; /* a search lays rows out flat; the arrows come back with the row */ back.disabled = row.scrollLeft < 4; on.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4; box.hidden = back.disabled && on.disabled; };
  const go = (way) => row.scrollBy({ left: way * row.clientWidth * 0.85, behavior: calm ? 'auto' : 'smooth' });
  back.addEventListener('click', () => go(-1)); on.addEventListener('click', () => go(1));
  row.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); new MutationObserver(ends).observe(row, { childList: true }); // Trending this week fills in later
  section.classList.add('rowed'); section.append(box); ends();
}

/* ---------- everything: a word, a colour, or both. Kept in the address, so Back and a shared link show the same ---------- */
const strip = $('.strip'), found = $('.found');
if (strip) {
  const shelves = $('.shelves'), own = $$('section:not([data-again]) li', shelves), input = $('.find input'), blocks = $$('button', strip);
  let colour = blocks.some((b) => b.dataset.colour === q.get('colour')) ? q.get('colour') : '';
  input.value = q.get('q') ?? '';
  const show = () => {
    const said = input.value.trim(), words = said.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w && !/^(wallpapers?|pictures?|the|a|for|windows|mac|phone)$/.test(w));
    let n = 0;
    for (const li of own) { const on = words.every((w) => ` ${li.dataset.words}`.includes(` ${w}`)) && (!colour || li.dataset.colours.split(' ').includes(colour)); li.hidden = !on; n += on; }
    for (const b of blocks) b.setAttribute('aria-pressed', String(b.dataset.colour === colour));
    const what = [colour && `with ${colour} in them`, said && `for “${said}”`].filter(Boolean).join(' ');
    document.body.classList.toggle('finding', !!what);
    found.textContent = !what ? '' : n ? `${n} picture${n === 1 ? '' : 's'} ${what}.` : `No pictures ${what}. Try one word, like sea or night${colour ? ', or press the colour again' : ''}.`;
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
again(picks('in', (v) => melt(() => { for (const s of $$('.groups section')) s.hidden = !!v && s.dataset.group !== v; keep('in', v); })), 'in');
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

/* ---------- one picture ---------- */
const data = $('#picture'), w = data && JSON.parse(data.textContent);
let way = 'picture';
/** The preview and the size on the button follow the screen and the kind. */
const shape = () => {
  if (!w) return;
  const [wide, high] = w.sizes[page.dataset.for][way];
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
  void move(`/library/small/${w.id}.webp`);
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
  run($('[data-do=download]'), 'Preparing…', (a, tell) => a.download(page.dataset.for, way, (part) => tell(`Making your video, ${Math.round(part * 100)}%`)));
  run($('[data-do=save]'), 'Saving…', (a) => a.save());
  run(like, 'One moment…', (a) => a.like());
  $('[data-do=share]').addEventListener('click', () => navigator.clipboard.writeText($('link[rel=canonical]').href).then(() => say('Link copied.'), () => say('The link couldn’t be copied. It’s in the address bar.')));
  if (q.has('error') || q.has('error_description')) { say('The sign-in didn’t go through. Press the button again to retry.'); history.replaceState(null, '', location.pathname); }
  // signed in, or just back from Google's or Discord's page: the large preview, and whether it's saved or liked
  else if (q.has('code')) load().then((a) => a.back()).then(() => history.replaceState(null, '', location.pathname)).catch(() => say('That didn’t load. Check your connection and reload the page.'));
  else if (Object.keys(sessionStorage).some((k) => /^sb-.+-auth-token$/.test(k))) load().catch(() => {});
}

/* ---------- profiles: the same card as in the app (desktop/src/profile.tsx), yours with what you downloaded, saved and liked, and anyone's with what they posted ---------- */
const yours = $('.you');
if (yours) {
  const QLOUDUI = 'a93c3e37-bf06-412a-ba90-d86da94a398f'; // QloudUI's own profile (desktop/src/by-us.tsx): it posted every picture here so far
  const list = $('.yours'), bar = $('.mine-bar'), face = $('.you-face'), sky = $('.you-sky'), name = $('#you-h'), at = $('.you-at'), bio = $('.you-bio'), links = $('.you-links'), facts = $('.you-facts'), act = $('.you-do');
  const EMPTY = {
    posted: 'No pictures posted yet.',
    downloaded: 'Nothing downloaded yet. A picture you download shows up here and in QloudUI, so you can get it again anytime.',
    saved: 'Nothing saved yet. Press Save on a picture to keep it here for later.',
    liked: 'No likes yet. Every like counts for that week’s ranking.',
  };
  const tabs = picks('mine', (v) => { mine = v; keep('mine', v === 'downloaded' ? '' : v); melt(draw); });
  const back = q.has('code') || q.has('error'), failed = q.has('error'); // back from Google's or Discord's page: the account reads the code first, then it leaves the address
  const wanted = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(q.get('id') ?? '') ? q.get('id').toLowerCase() : null; // someone's profile: ?id=
  let mine = 'downloaded', now = 'loading', them = wanted ? 'loading' : null, acc = null;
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
    name.textContent = c.name; picture(sky, c.cover); picture(face, c.avatar, (c.name.trim()[0] ?? '?').toUpperCase());
    bar.firstElementChild?.setAttribute('aria-label', own ? 'Your pictures' : `${c.name}’s pictures`);
    at.replaceChildren(c.username ? `@${c.username}` : '');
    if (own && c.level) { const chip = document.createElement('span'); chip.className = 'chip'; chip.textContent = c.level; chip.title = 'Who can see your profile. You change it in QloudUI.'; at.append(' ', chip); }
    if (c.premium) { const chip = document.createElement('span'); chip.className = 'chip gold'; chip.textContent = 'Qloudy Premium'; at.append(' ', chip); }
    bio.textContent = own && c.lost ? 'Your bio and links couldn’t be loaded. Reload the page to try again.' : c.bio ?? '';
    links.replaceChildren(...(c.links ?? []).map((l) => {
      const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('span');
      Object.assign(a, { href: l.href, target: '_blank', rel: 'noopener noreferrer nofollow ugc', className: 'chip', title: l.href }); a.setAttribute('aria-label', `${l.name}: ${l.text}`);
      t.textContent = l.text; a.append(mark(l.mark), t); li.append(a); return li;
    }));
    facts.replaceChildren(...[['Joined', month(c.joined)], ['Profile number', c.number ? String(c.number) : '']].filter(([, v]) => v).map(([k, v]) => {
      const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); return d;
    }));
  };
  const show = (ids, empty, state = 'ready') => {
    const shown = ids.map((id) => tiles.find((li) => li.dataset.id === id)).filter(Boolean);
    for (const li of tiles) li.hidden = true;
    for (const li of shown) { li.hidden = false; $('ul', list).append(li); }
    list.hidden = !shown.length;
    found.textContent = state === 'failed' ? empty : state === 'loading' ? 'Loading…' : shown.length ? '' : empty;
  };
  const postedBy = (id) => (id === QLOUDUI ? tiles.map((li) => li.dataset.id) : []); // shortcut: only QloudUI posts so far; read the poster from library/index.json when people can post
  const draw = () => {
    const own = now && now !== 'loading' && (!wanted || now.id === wanted);
    if (wanted && !own) { // someone's profile
      if (them === 'loading') { name.textContent = 'Profile'; found.textContent = 'Loading the profile…'; return; }
      if (them === null || them === 'error') {
        yours.classList.remove('in'); name.textContent = them === null ? 'No one has this profile' : 'The profile couldn’t be loaded';
        at.textContent = them === null ? 'It may have been removed, or the link is wrong.' : 'Check your connection and reload the page.';
        buttons('none', () => [go('See all pictures', '/verse/')]); bar.hidden = list.hidden = true; found.textContent = ''; return;
      }
      document.title = `${them.name} | Qloudy Verse`;
      card(them, false); buttons(`them ${them.id}`, () => [go('Open in QloudUI', `/app/#/profile?id=${them.id}`)]);
      if (!them.open) { bar.hidden = list.hidden = true; found.textContent = `${them.name} keeps this profile private.`; return; }
      const posted = postedBy(them.id); // their pictures: only the Posted tab
      for (const b of tabs) { b.hidden = b.dataset.mine !== 'posted'; let n = $('small', b); if (!n) { n = document.createElement('small'); b.append(' ', n); } n.textContent = posted.length; }
      press(tabs, tabs.find((b) => b.dataset.mine === 'posted')); bar.hidden = false;
      show(posted, `${them.name} hasn’t posted pictures yet.`); return;
    }
    if (now === 'loading') { found.textContent = 'Loading your profile…'; return; }
    if (!now) {
      yours.classList.remove('in'); name.textContent = 'Your profile'; at.textContent = 'Sign in to see the pictures you downloaded, saved and liked. It’s free.';
      bio.textContent = ''; links.replaceChildren(); facts.replaceChildren(); picture(face, null); picture(sky, null);
      buttons('out', () => [button('Sign in or make an account', false, () => acc?.signIn())]);
      bar.hidden = list.hidden = true; found.textContent = failed ? 'The sign-in didn’t go through. Press the button again to retry, or use the email code.' : '';
      return;
    }
    card(now, true);
    buttons(`me ${now.id}`, () => [go('Edit profile', '/app/#/profile'), button('Sign out', true, async (e) => { const b = e.currentTarget; b.disabled = true; const said = await acc.signOut(); if (said !== 'Signed out.') { b.disabled = false; found.textContent = said; } })]);
    const lists = { ...now, posted: postedBy(now.id) };
    const of = (tab) => lists[tab].filter((id) => tiles.some((li) => li.dataset.id === id)); // a picture that left the site isn't counted
    for (const b of tabs) { b.hidden = b.dataset.mine === 'posted' && !lists.posted.length; let n = $('small', b); if (!n) { n = document.createElement('small'); b.append(' ', n); } n.textContent = of(b.dataset.mine).length; }
    if (mine === 'posted' && !lists.posted.length) { mine = 'downloaded'; keep('mine', ''); }
    press(tabs, tabs.find((b) => b.dataset.mine === mine));
    bar.hidden = false;
    const state = mine === 'liked' ? now.likes : mine === 'posted' ? 'ready' : now.library;
    show(of(mine), state === 'failed' ? `Your ${mine === 'liked' ? 'likes' : 'library'} couldn’t be loaded. Check your connection and reload the page.` : EMPTY[mine], state);
  };
  again(tabs, 'mine');
  app('account').then((m) => {
    if (wanted) void m.someone(wanted).then((c) => { them = c; draw(); });
    acc = m.you((y) => { now = y; if (back && y !== 'loading') for (const k of ['code', 'error', 'error_description', 'state']) keep(k, ''); draw(); });
  }).catch(() => { found.textContent = 'The profile didn’t load. Check your connection and reload the page.'; });
}

/* ---------- your screen: last, as the picture's page listens to it too ---------- */
const screens = picks('screen', (v) => { melt(() => { page.dataset.for = v; tidy(); shape(); }); if (v !== 'profile') try { localStorage.setItem('verse.screen', v); } catch { /* it still counts here */ } });
press(screens, screens.find((b) => b.dataset.screen === page.dataset.for));
