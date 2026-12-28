// Cloudflare Turnstile for the sign-in windows, which show this page in a frame (desktop/src/captcha.ts). The proof goes to whoever holds the
// frame, and netlify.toml (frame-ancestors) lets only qloudui.com and the app do that. Without a site key there's nothing to check.
const tell = (check, token) => parent.postMessage({ check, token }, '*');
const key = document.querySelector('meta[name=site-key]').content, dark = location.hash.includes('dark');
document.documentElement.style.colorScheme = dark ? 'dark' : 'light'; // the same as the page around it, or the frame gets a white back
if (!key) tell('done');
else {
  tell('wait');
  const no = () => { tell('done'); return true; };
  const s = Object.assign(document.createElement('script'), { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', onerror: no });
  s.onload = () => turnstile.render('#box', { sitekey: key, theme: dark ? 'dark' : 'light', size: location.hash.includes('small') ? 'compact' : 'normal', appearance: 'interaction-only',
    callback: (token) => tell('done', token), 'before-interactive-callback': () => tell('click'), 'error-callback': no, 'unsupported-callback': no });
  document.head.append(s);
}
