// Before the first paint of every Qloudy Verse page: the screen you chose last, so nothing jumps, and which picture grows out of its tile.
(() => {
  const page = document.documentElement, q = new URLSearchParams(location.search).get('for'), ok = /^(windows|mac|profile)$/; // phone: held back for now (scripts/verse.mjs, OFFERED)
  page.classList.add('js');
  if (!page.dataset.for) {
    let kept = null;
    try { kept = localStorage.getItem('verse.screen'); } catch { /* blocked storage: your screen is guessed */ }
    const ua = navigator.userAgent, here = /macintosh/i.test(ua) ? 'mac' : 'windows';
    page.dataset.for = ok.test(q) ? q : ok.test(kept) ? kept : here;
  }
  if (/macintosh/i.test(navigator.userAgent)) page.dataset.os = 'mac'; // what only works on Windows says so there
  addEventListener('pageswap', (e) => {
    const to = e.viewTransition && e.activation?.entry?.url, path = to && new URL(to).pathname;
    const tile = path && [...document.querySelectorAll('.wall a')].find((a) => { const r = a.getBoundingClientRect(); return a.pathname === path && r.height && r.bottom > 0 && r.top < innerHeight; });
    const big = document.querySelector('.big');
    if (big) big.style.viewTransitionName = 'none';
    if (tile) tile.querySelector('.frame').style.viewTransitionName = 'picture';
  });
})();
