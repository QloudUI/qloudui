// The last step of every deploy (netlify.toml): stops it when something private is in the files about to go public.
// It says which kind of thing is in which file and never shows the thing itself, because a build log can be read by others too.
import { readdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const NEVER = {
  'a private key': /-----BEGIN [A-Z ]*PRIVATE KEY/,
  'a payment key': /\b(?:sk|rk)_(?:live|test)_\w{10}|\bwhsec_\w{10}/,
  'a server key': /\bsb_secret_\w{10}|\bsbp_\w{20}/,
  'an AI key': /\bsk-(?:ant|proj|or)-[\w-]{10}|\bAIza[\w-]{30}|\bgsk_\w{20}|\bhf_\w{20}/,
  'a GitHub key': /\bgh[pousr]_\w{20}|\bgithub_pat_\w{20}/,
  'a chat bot key': /discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+|\b\d{8,10}:AA[\w-]{30}/,
  'a phone number': /(?<=^|["'`\s>:])\+\d{1,3}[ .-]?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{2,4}\b/m,
  "a folder on someone's computer": /(?:\b[A-Za-z]:[\\/]{1,2}|(?<=["'`\s])\/)(?:Users|home)[\\/]{1,2}(?!you\b|Public\b|web_user\b)\w/,
};
// web_user: the made-up home folder inside every Emscripten program, such as the picture search
const EMAIL = /\b[\w.+-]{2,}@(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi, TOKEN = /\beyJ[\w-]{10,}\.(eyJ[\w-]{10,})\.[\w-]{10,}/g;
const roleOf = (part) => { try { return JSON.parse(Buffer.from(part, 'base64url')).role; } catch { return ''; } };

/** What private things a text holds. shown: what may be public: the contact in the privacy policy (scripts/legal.mjs). */
export function privateIn(text, shown = []) {
  for (const s of shown) text = text.replaceAll(s, '');
  text = text.replace(/^UID:.*$/gm, ''); // a calendar event's own id looks like an address
  const kinds = Object.keys(NEVER).filter((k) => NEVER[k].test(text));
  if ([...text.matchAll(EMAIL)].some(([m]) => !/@(?:[\w-]+\.)*example(?:\.\w+)?$|\.(?:png|jpe?g|webp|svg|gif|js|css|json)$/i.test(m))) kinds.push('an email address');
  if ([...text.matchAll(TOKEN)].some(([, part]) => roleOf(part) === 'service_role')) kinds.push("the database's master key");
  return kinds;
}

/** Every private thing in a folder, as "file: kind". */
export async function leaks(dir, env = {}) {
  const shown = Object.entries(env).filter(([k]) => k.startsWith('LEGAL_')).map(([, v]) => (v ?? '').trim()).filter(Boolean), bad = [];
  for (const e of await readdir(dir, { recursive: true, withFileTypes: true })) {
    if (!e.isFile()) continue;
    const at = `${e.parentPath}/${e.name}`;
    if (/^\.env|\.(pem|key|p12|sql)$/i.test(e.name)) bad.push(`${at}: a file that isn't for the public`);
    else if (!/\.(webp|jpe?g|png|gif|ico|woff2?|onnx|wasm|mp[34]|ogg|wav|zip)$/i.test(e.name)) for (const k of privateIn(await readFile(at, 'utf8'), shown)) bad.push(`${at}: ${k}`);
  }
  return bad;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const bad = await leaks('dist', process.env);
  if (bad.length) { console.error(`Not published. Private things in the site:\n${bad.join('\n')}`); process.exit(1); }
  console.log('nothing private in dist');
}
