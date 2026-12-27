'use strict';
// In the head, before anything paints: the visitor's language, the same choice as landing-boot.js makes, or the one in the address (/it/).
(() => {
  const IDS = ['en', 'it', 'es', 'pt', 'de', 'fr', 'ja', 'zh', 'ru'], root = document.documentElement;
  let stored = location.pathname.split('/')[1]; if (!IDS.includes(stored)) stored = new URLSearchParams(location.search).get('lang');
  try { stored ||= localStorage.getItem('crackedui-lang'); } catch { /* a private window */ }
  const other = /^zh-(hant|tw|hk|mo)/, lang = IDS.includes(stored) ? stored : (navigator.languages?.length ? navigator.languages : [navigator.language || 'en']).map((l) => String(l).toLowerCase())
    .filter((l, i, all) => !(l.startsWith('zh') && all.slice(0, i + 1).some((x) => other.test(x)))).map((l) => l.slice(0, 2)).find((l) => IDS.includes(l)) || 'en';
  if (lang === 'en') return;
  root.classList.add('is-late'); // the words wait for their language, two seconds at most
  window.OPENING_READY = Promise.race([fetch(`/opening/words/${lang}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null), new Promise((r) => setTimeout(r, 2000, null))])
    .then((words) => { if (words) { window.OPENING_WORDS = words; root.lang = lang === 'zh' ? 'zh-Hans' : lang === 'pt' ? 'pt-BR' : lang; } });
  setTimeout(() => root.classList.remove('is-late'), 2600); // should opening.js itself fail
})();
