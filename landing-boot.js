'use strict';
// In the head, before anything paints: which language to show. A translated page is already in its own language. "/" is English in the
// file, so for a visitor who wants another one we have, only that dictionary is fetched and the page stays unpainted until landing.js
// has put it in (three seconds at most). No redirect.
// Arriving from the New Year countdown (opening/opening.js) the page opens out of the cloud; going from one of our pages to another it doesn't.
addEventListener('pagereveal', (e) => { let came = null; try { came = sessionStorage.getItem('qloudui-midnight'); } catch { /* a private window */ } if (!came) e.viewTransition?.skipTransition(); });
(() => {
  const IDS = ['en', 'it', 'es', 'pt', 'de', 'fr', 'ja', 'zh', 'ru']; // scripts/lang.mjs
  const root = document.documentElement, own = root.lang.slice(0, 2);
  let lang = own;
  if (own === 'en') {
    let stored = new URLSearchParams(location.search).get('lang'); // the footer's English link, where nothing can be remembered
    try { stored ||= localStorage.getItem('crackedui-lang'); } catch { /* private mode: detection only */ }
    const other = /^zh-(hant|tw|hk|mo)/; // our Chinese is Simplified, so it isn't for who asks for Traditional first
    lang = IDS.includes(stored) ? stored
      : (navigator.languages?.length ? navigator.languages : [navigator.language || 'en']).map((l) => String(l).toLowerCase())
        .filter((l, i, all) => !(l.startsWith('zh') && all.slice(0, i + 1).some((x) => other.test(x))))
        .map((l) => l.slice(0, 2)).find((l) => IDS.includes(l)) || 'en';
  }
  window.SITE_LANG = lang;
  if (lang === own) return;
  root.classList.add('translating');
  window.SITE_WORDS = Promise.race([ // landing.js waits for this, so a stalled answer must not hold up the page
    fetch(`/landing-lang/${lang}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null), new Promise((r) => setTimeout(r, 3000, null)),
  ]);
  setTimeout(() => root.classList.remove('translating'), 3500); // should landing.js itself fail
})();
