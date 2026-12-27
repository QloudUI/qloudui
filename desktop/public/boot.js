// The page's plain first picture (index.html, .boot) goes on screen, and the app's window opens on it, before the app's own code runs:
// that code keeps the page busy for a moment, and until then nothing at all was to be seen. vite.config.ts puts this file in the page,
// with the code's address; the code itself is fetched meanwhile. A part on the desktop (the dock, the taskbar) has no first picture.
(function () {
  var entry = document.currentScript.dataset.entry, app = window.__TAURI_INTERNALS__, started = false;
  function start() { if (!started) { started = true; import(entry); } }
  if (document.documentElement.classList.contains("part-window")) return start();
  function seen() { if (app) app.invoke("main_drawn").catch(function () {}); setTimeout(start); }
  var late = setTimeout(seen, 120); // a hidden window may not draw frames at all
  requestAnimationFrame(function () { requestAnimationFrame(function () { clearTimeout(late); if (!started) seen(); }); });
})();
