// Qloudy instead of the browser's error page when there is no connection. It keeps nothing: every page and file still comes from the network,
// so a visitor can never be stuck on an old version of the site. Registered by waiting.js. To take it away for everyone, publish a sw.js that
// only calls self.registration.unregister().
const WORDS = {
  en: ["You're offline", "Qloudy is waiting with you. The page opens by itself when your connection is back.", "Try again"],
  de: ["Du bist offline", "Qloudy wartet mit dir. Die Seite öffnet sich von selbst, sobald deine Verbindung zurück ist.", "Noch einmal versuchen"],
  es: ["Estás sin conexión", "Qloudy espera contigo. La página se abrirá sola cuando vuelva la conexión.", "Intentar de nuevo"],
  fr: ["Vous êtes hors ligne", "Qloudy attend avec vous. La page s'ouvrira toute seule quand la connexion reviendra.", "Réessayer"],
  it: ["Sei offline", "Qloudy aspetta con te. La pagina si apre da sola quando torna la connessione.", "Riprova"],
  ja: ["オフラインです", "Qloudyも一緒に待っています。接続が戻ると、ページは自動で開きます。", "もう一度試す"],
  pt: ["Você está sem conexão", "Qloudy espera com você. A página abre sozinha quando a conexão voltar.", "Tentar de novo"],
  ru: ["Нет подключения", "Qloudy ждёт вместе с вами. Страница откроется сама, когда связь вернётся.", "Попробовать снова"],
  zh: ["你已离线", "Qloudy 陪你一起等。网络恢复后，页面会自动打开。", "重试"],
};
const lang = () => (self.navigator.languages ?? [self.navigator.language ?? "en"]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => WORDS[l]) ?? "en";
const PAGE = (l, [title, words, again]) => `<!doctype html><html lang="${l}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark"><title>${title} | QloudUI</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:10px;padding:24px;box-sizing:border-box;text-align:center;font:17px/1.55 system-ui,sans-serif;color:#0b1b3a;background:linear-gradient(#b9cbe4,#e6eefa)}
h1{margin:26px 0 0;font-size:34px;line-height:1.15;letter-spacing:-.02em}p{margin:0;max-width:34ch;text-wrap:balance}
a{margin-top:16px;padding:12px 24px;border-radius:99px;background:#2563eb;color:#fff;font-weight:600;text-decoration:none}a:focus-visible{outline:3px solid #0b1b3a;outline-offset:3px}
svg{width:190px;overflow:visible}i{position:absolute;top:78%;width:6px;height:22px;border-radius:9px;background:#5f9bff}.q{position:relative}i:nth-of-type(1){left:28%}i:nth-of-type(2){left:49%;top:84%}i:nth-of-type(3){left:70%}
@media (prefers-color-scheme:dark){body{color:#eaf1ff;background:linear-gradient(#16223c,#0a1122)}a:focus-visible{outline-color:#fff}}
@media (prefers-reduced-motion:no-preference){.q svg{animation:b 4s ease-in-out infinite}@keyframes b{50%{transform:translateY(-8px)}}.lids{transform-origin:513px 566px;animation:l 5s infinite}@keyframes l{0%,90%,100%{transform:none}94%{transform:scaleY(.15)}}
i{animation:d 1.6s ease-in infinite backwards}i:nth-of-type(2){animation-delay:.5s}i:nth-of-type(3){animation-delay:1s}@keyframes d{0%{opacity:0;transform:translateY(-14px)}30%,75%{opacity:1}100%{opacity:0;transform:translateY(34px)}}}
</style>
<div class="q" aria-hidden="true"><svg viewBox="180 270 670 510"><defs><linearGradient id="b" x1=".2" y1=".1" x2=".85" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#cfe0ff"/></linearGradient></defs><g fill="url(#b)"><rect x="262" y="520" width="500" height="250" rx="125"/><circle cx="382" cy="530" r="132"/><circle cx="522" cy="452" r="170"/><circle cx="664" cy="530" r="134"/><circle cx="304" cy="640" r="112"/><circle cx="728" cy="644" r="108"/></g><g class="lids" fill="#3a7bff"><rect x="432" y="545" width="48" height="66" rx="24"/><rect x="546" y="545" width="48" height="66" rx="24"/></g></svg><i></i><i></i><i></i></div>
<h1>${title}</h1><p>${words}</p><a href="" onclick="location.reload();return false">${again}</a><script>addEventListener("online",()=>location.reload())</script></html>`;
const offline = () => { const l = lang(); return new Response(PAGE(l, WORDS[l]), { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" } }); };

self.addEventListener("install", (e) => {
  self.skipWaiting();
  try { e.addRoutes?.({ condition: { not: { requestMode: "navigate" } }, source: "network" })?.catch?.(() => {}); } catch { /* an older browser asks us about every file, and we let it pass */ }
});
self.addEventListener("activate", (e) => e.waitUntil(Promise.all([self.clients.claim(), self.registration.navigationPreload?.enable()]))); // the page is fetched while this file wakes up, so nobody waits for it
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith((async () => { try { return (await e.preloadResponse) ?? (await fetch(e.request)); } catch { return offline(); } })());
});
