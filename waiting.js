// What every page of the website does when the connection is slow or gone: Qloudy looks out from the top when the next page takes over a second,
// and sw.js has a page of his for when it can't come at all. scripts/build.mjs puts this at the end of glass.js, so it is no extra file to fetch.
{
  let soon = 0, box = null;
  const stop = () => { clearTimeout(soon); box?.remove(); box = null; };
  const show = () => {
    stop(); soon = setTimeout(stop, 20000); // the press may have been called off in the browser
    box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); // the browser itself says a page is loading
    box.style.cssText = 'position:fixed;z-index:9000;left:50%;top:16px;width:58px;height:58px;margin-left:-29px;display:grid;place-items:center;border-radius:18px;background:linear-gradient(200deg,#9fd2ff,#4f93ff);box-shadow:0 14px 34px -14px rgba(8,20,50,.6);pointer-events:none';
    box.innerHTML = '<svg viewBox="180 270 670 510" style="width:50px;height:38px;max-width:none;flex:none;stroke:none;overflow:visible"><g fill="#fff"><rect x="262" y="520" width="500" height="250" rx="125"/><circle cx="382" cy="530" r="132"/><circle cx="522" cy="452" r="170"/><circle cx="664" cy="530" r="134"/><circle cx="304" cy="640" r="112"/><circle cx="728" cy="644" r="108"/></g><g fill="#3a7bff"><rect x="432" y="510" width="48" height="112" rx="24"/><rect x="546" y="510" width="48" height="112" rx="24"/></g></svg>';
    document.body.append(box);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void box.animate({ opacity: [0, 1] }, 200);
    box.animate({ opacity: [0, 1], transform: ['translateY(-70px) scale(.8)', 'none'] }, { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    box.firstChild.animate({ transform: ['none', 'translateY(-4px)', 'none'] }, { duration: 1500, iterations: 13, easing: 'ease-in-out' });
    box.firstChild.lastChild.animate({ transform: ['none', 'translateX(-40px)', 'translateX(-40px)', 'translateX(40px)', 'translateX(40px)', 'none'] }, { duration: 2600, iterations: 7, easing: 'ease-in-out' });
  };
  addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.origin !== location.origin || /\.(?!html$)\w+$/.test(a.pathname) /* a file: the page stays */ || (a.pathname === location.pathname && a.search === location.search)) return;
    clearTimeout(soon); soon = setTimeout(show, 1000);
  });
  addEventListener('pagehide', stop); addEventListener('pageshow', stop);
  if ('serviceWorker' in navigator) addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => {}), 3000)); // after everything the page itself needs
}
