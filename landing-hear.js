// What Qloudy Agent's free helper understands, small enough for the landing page's chat (landing.js). The words, and what each one does, are the
// app's own (desktop/src/answer.ts). desktop/src/landing-hear.test.ts says the same sentences to both and compares the desktops.
const COLOURS = { pink: '#ff5fa2', rose: '#ff5fa2', red: '#f05252', orange: '#fb923c', amber: '#fbbf24', gold: '#fbbf24', yellow: '#facc15', lime: '#a3e635', green: '#4ade80', mint: '#5fe3cf', teal: '#2dd4bf',
  cyan: '#22d3ee', sky: '#5fc8ff', blue: '#3b82f6', indigo: '#818cf8', purple: '#a78bfa', violet: '#a78bfa', lavender: '#c4b5fd' };
const NAMED = [[/\barena\b|\bgaming\b/, 'arena'], [/\bcloud ?(nine|9)\b|\bpastel\b/, 'cloud-nine'], [/\bcumulus\b/, 'cumulus'], [/\bink\b/, 'ink-paper'], [/\blo-?fi\b|\bcozy\b|\bcosy\b/, 'lofi-room'],
  [/\bmidnight\b|\bneon\b/, 'midnight-city'], [/\bstudy\b|\baurora\b/, 'study-os'], [/\bcatppuccin\b|\bmocha\b/, 'catppuccin-mocha']];
const FONTS = ['rounded', 'serif', 'mono', 'tech'];

/** A free template as it comes. t: one of templates.js's QLOUDUI_LOOKS. */
export const fresh = (t) => ({ id: t.id, dock: 'bottom', size: t.size, hide: false, clock: t.clock, twelve: false, accent: t.color.accent, round: t.radius, font: t.font });
/** Someone asks for something new to be drawn: that's Premium's work, not the free helper's. */
export const wantsNew = (text) => /\b(generate|draw|create|invent|make|design|paint)\b.*\b(wallpapers?|pictures?|images?|icons?|themes?|photos?)\b/i.test(text);
export const wantsUndo = (text) => /^(please )?(undo|take (it|that) back)\b/i.test(text.trim());

/**
 * Cuts a message into pieces, and each piece changes the one part it names. Gives a step per change: the part, the desktop after it, and what Qloudy says.
 * looks: the free templates. any: which one "surprise me" takes. T: the page's translation.
 */
export function hear(raw, now, looks, T, any = (list) => list[Math.floor(Math.random() * list.length)]) {
  const text = raw.toLowerCase(), steps = [], turn = (part, change, says) => { now = { ...now, ...change }; steps.push({ part, look: now, says }); };
  const id = /\b(random|surprise me)\b/.test(text) ? any(looks.filter((l) => l.id !== now.id)).id : NAMED.find(([re]) => re.test(text))?.[1], t = looks.find((l) => l.id === id);
  if (t) turn('wall', fresh(t), T('Switched to {name}.', { name: t.name })); // the template first, so the rest of the sentence lands on it
  for (const c of text.split(/,|;|\.|\band\b|\bthen\b|\bwith\b/)) {
    const no = /\b(don'?t|do not|never|no longer|stop)\b/.test(c), isClock = /\b(clock|time)\b|\b(12|24)[ -]?(h|hour)/.test(c), isDock = /\b(dock|icons?|apps?)\b/.test(c) && !isClock;
    if (isClock) {
      if (/\b(no|hide|remove|off|without)\b/.test(c) !== no) { turn('clock', { clock: null }, T('Clock off.')); continue; }
      const hours = c.match(/\b(12|24)[ -]?(h|hour)/)?.[1], v = c.match(/\b(top|bottom)\b/)?.[1], side = c.match(/\b(left|right)\b/)?.[1], was = now.clock ?? 'top-left';
      if (hours) turn('clock', { clock: was, twelve: hours === '12' }, hours === '12' ? T('12-hour time.') : T('24-hour time.'));
      const to = /\b(cent(er|re)|middle)\b/.test(c) ? 'center' : v || side ? `${v ?? (was.startsWith('bottom') ? 'bottom' : 'top')}-${side ?? (was.endsWith('right') ? 'right' : 'left')}` : null;
      if (to) turn('clock', { clock: to }, { center: T('The clock is in the middle now.'), 'top-left': T('The clock is at the top left now.'), 'top-right': T('The clock is at the top right now.'), 'bottom-left': T('The clock is at the bottom left now.'), 'bottom-right': T('The clock is at the bottom right now.') }[to]);
      else if (!hours && !now.clock && /\b(show|add|on)\b/.test(c)) turn('clock', { clock: was }, T('Clock on.'));
      continue;
    }
    if (isDock) {
      const to = c.match(/\b(left|right|bottom)\b/)?.[1], grow = /\b(bigger|larger|huge|grow)\b/.test(c) ? 8 : /\b(smaller|tiny|shrink)\b/.test(c) ? -8 : 0;
      // a clock on the right makes room for a dock on the right
      if (to) turn('dock', { dock: to, ...(to === 'right' && now.dock !== to && now.clock?.endsWith('right') && { clock: now.clock.replace('right', 'left') }) }, { left: T('The dock is on the left now.'), right: T('The dock is on the right now.'), bottom: T('The dock is at the bottom now.') }[to]);
      if (grow) { const size = Math.min(80, Math.max(32, now.size + grow)); turn('dock', { size }, T('Dock icons are {n} px.', { n: size })); }
      const hide = /\b(auto-?hide|hide)\b/.test(c);
      if (hide || /\b(show|keep|visible)\b/.test(c)) turn('dock', { hide: hide !== no }, hide !== no ? T('The dock hides until you point at it.') : T('The dock stays visible.'));
    }
    if (/\bcorners?\b/.test(c) && !no) {
      const by = /\b(square|no round)/.test(c) ? -48 : /\b(sharp|sharper|less round|not (so )?round)/.test(c) ? -6 : /\b(round|rounder|rounded|soft|softer)\b/.test(c) ? 6 : 0;
      if (by) { turn('window', { round: Math.min(48, Math.max(0, now.round + by)) }, by === -48 ? T('Square corners.') : by > 0 ? T('Rounder corners.') : T('Sharper corners.')); continue; }
    }
    const font = !no && /\b(font|fonts|typeface|text|letters)\b/.test(c) && FONTS.find((f) => new RegExp(`\\b${f}\\b`).test(c));
    if (font) { turn('clock', { font }, T('The font is {x} now.', { x: font })); continue; }
    const accent = c.match(/#[0-9a-f]{6}\b/)?.[0], word = Object.keys(COLOURS).find((w) => new RegExp(`\\b${w}\\b`).test(c));
    if ((accent || word) && !/\bwallpaper|background\b/.test(c)) turn('window', { accent: accent ?? COLOURS[word] }, T('Accent set to {x}.', { x: accent ?? T(word) }));
  }
  return steps;
}
