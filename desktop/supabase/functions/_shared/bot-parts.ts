/* The QloudUI Discord bot's words, commands and small tools. What it does with them: bot.ts (someone uses it) and bot-tick.ts (every minute). */
import { GUILD } from "./discord.ts";

/** The channels it writes in or points to. */
export const PLACE = {
  log: "1582845298563088446", bugs: "1581732321281835179", ideas: "1581732307142840510", contact: "1581732335597129829",
  newThemes: "1581732221373513941", help: "1582847513851854929", rules: "1581732124434890772",
};
const SITE = "https://qloudui.com", NO_PINGS = { parse: [] as string[] };
export const PRIVATE = 64; // the message flag for "only you can see this"
export const ADMIN = 1n << 3n, MANAGE_SERVER = 1n << 5n, MANAGE_MESSAGES = 1n << 13n, MODERATE = 1n << 40n;

export type Theme = { id: string; name: string; picture: string | null; published_at: string; profiles: { username?: string } | null };
export type State = { setup: string | null; members: string[] | null; themes_at: string };
/** What it needs from the database. `themes` sees only what anyone can see in the Marketplace. */
export type Store = {
  /** The bot's row if a minute has passed, and takes the turn. null: someone else has it. */
  turn(): Promise<State | null>;
  save(s: Partial<State>): Promise<void>;
  left(ids: string[]): Promise<void>;
  reward(discord: string, title: string, about: string): Promise<string | null>;
  themes(by: { id?: string; name?: string; after?: string }): Promise<Theme[]>;
};
/** key: the app's public key, to check that Discord sent it. later: work that goes on after the answer is sent. */
export type On = { key: string; env: (k: string) => string | undefined; ask: typeof fetch; store: Store; later: (p: Promise<unknown>) => void; pause: (ms: number) => Promise<unknown> };

export type Call = <T = { id: string }>(method: string, path: string, body?: unknown) => Promise<T>;
/** Discord's API as the bot. Waits once when Discord says "too fast", throws when it says no. Nothing the bot posts can ping anyone. */
export const discord = (token: string, { ask, pause }: On): Call => async <T>(method: string, path: string, body?: unknown) => {
  const message = /\/messages(\/\d+)?$/.test(path);
  const send = () => ask(`https://discord.com/api/v10${path}`, {
    method, headers: { authorization: `Bot ${token}`, ...(body !== undefined && { "content-type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(message ? { ...(body as object), allowed_mentions: NO_PINGS } : body), signal: AbortSignal.timeout(8000),
  });
  let r = await send();
  if (r.status === 429) { await pause(Math.min(10, Number((await r.json()).retry_after) || 1) * 1000); r = await send(); }
  if (!r.ok) throw new Error(`${method} ${path.split("?")[0]}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return (r.status === 204 ? null : await r.json()) as T;
};
/** When Discord made something, from its ID. */
export const madeAt = (id: string) => Number((BigInt(id) >> 22n) + 1420070400000n);
export const log = (call: Call, message: object) => call("POST", `/channels/${PLACE.log}/messages`, message);

/** 1 pong, 4 a message, 5 "working on it", 7 change the message the button is on, 9 a form. */
export const answer = (type: 1 | 4 | 5 | 7 | 9, data?: object) =>
  new Response(JSON.stringify({ type, ...(data && { data: type === 4 || type === 7 ? { allowed_mentions: NO_PINGS, ...data } : data }) }), { headers: { "content-type": "application/json" } });
/** An answer only the person who asked can see. */
export const say = (content: string) => answer(4, { content, flags: PRIVATE });

const BLUE = 0x4c9bff;
export const card = (title: string, fields: [name: string, value: string | undefined][], footer?: string) => ({
  embeds: [{ color: BLUE, title: title.slice(0, 250), fields: fields.filter(([, v]) => v).map(([name, v]) => ({ name, value: v!.slice(0, 1024) })), ...(footer && { footer: { text: footer } }) }],
});
export const themeCard = (t: Theme, server: string) => ({
  embeds: [{ color: BLUE, title: t.name.slice(0, 250), url: `${SITE}/app/#/market/theme/${t.id}`, ...(t.profiles?.username && { author: { name: `@${t.profiles.username}` } }), ...(t.picture && { image: { url: `${server}/storage/v1/object/public/themes/${t.picture}` } }) }],
});
const button = (custom_id: string, label: string, style = 2) => ({ type: 2, style, label, custom_id });
const row = (...components: object[]) => [{ type: 1, components }];
export const closeButton = row(button("close", "Close this"));
export const shareButton = (id: string) => row(button(`share:${id}`, "Share in #new-themes", 1));
export const postButton = (kind: "bug" | "suggest") => row(button(`post:${kind}`, kind === "bug" ? "Post in #bug-reports" : "Post in #feedback", 1));
export const linkTo = (channel: string, message = "") => `https://discord.com/channels/${GUILD}/${channel}${message && `/${message}`}`;

/** The same answers as the server's #faq; change them together. */
export const FAQ = [
  { id: "free", ask: "Is QloudUI free?", say: "Yes. The app is free while it is in preview, and all eight of our templates are free." },
  { id: "account", ask: "Do I need an account?", say: `No. Open ${SITE} and start. You sign in for a profile, to publish or report a theme, to follow people, to link Discord or to use Qloudy Premium.` },
  { id: "systems", ask: "What works on Windows and on Mac?", say: "The Windows app sets your wallpaper, dock, taskbar and widgets. The Mac app sets your wallpaper, dock, launcher and widgets. The music and battery widgets don't work on a Mac yet." },
  { id: "warning", ask: "Why does my computer warn me about the app?", say: "The apps aren't signed yet, so Windows and macOS ask before they open them. A PC with Smart App Control turned on won't run the Windows app. Only use the download links on qloudui.com." },
  { id: "replace", ask: "Does it replace Windows or macOS?", say: "No. It changes how they look, and you can put your old look back." },
  { id: "agent", ask: "What is Qloudy Agent?", say: "The AI inside QloudUI. Type something like \"dock on the left\" or \"cozy rainy night\" and it changes the theme for you." },
  { id: "data", ask: "Where is my data?", say: "In your browser, unless you sign in, publish a theme or use Qloudy Premium. We count visits without cookies: the details are under Questions on qloudui.com. The bot in this server keeps the Discord IDs of the people who are here now, to see who joins and leaves." },
];

type Option = { type: number; name: string; description: string; required?: boolean; choices?: { name: string; value: string }[]; min_length?: number; max_length?: number; min_value?: number; max_value?: number };
type Command = { name: string; type?: number; description?: string; options?: Option[]; default_member_permissions?: string };
const words = (name: string, description: string, max_length: number, required = true): Option => ({ type: 3, name, description, required, max_length });
const member: Option = { type: 6, name: "member", description: "Who", required: true };
export const COMMANDS: Command[] = [
  { name: "help", description: "What this bot can do for you" },
  { name: "faq", description: "Get a quick answer about QloudUI", options: [{ type: 3, name: "question", description: "What do you want to know?", required: true, choices: FAQ.map((f) => ({ name: f.ask, value: f.id })) }] },
  { name: "theme", description: "Find a theme in the Marketplace", options: [{ ...words("name", "Part of its name", 40), min_length: 2 }] },
  { name: "bug", description: "Tell the team something is broken" },
  { name: "suggest", description: "Send the team an idea" },
  { name: "Report to the team", type: 3 }, // in the menu of a message, under Apps
  { name: "warn", description: "Warn a member and keep it in the log", options: [member, words("reason", "They will read this", 300)], default_member_permissions: `${MODERATE}` },
  { name: "warnings", description: "The warnings a member already has", options: [member], default_member_permissions: `${MODERATE}` },
  { name: "clear", description: "Delete the newest messages in this channel", options: [{ type: 4, name: "count", description: "How many", required: true, min_value: 1, max_value: 100 }], default_member_permissions: `${MANAGE_MESSAGES}` },
  { name: "reward", description: "Give a badge that shows on their QloudUI profile", options: [member, words("title", "The badge's name", 60), words("about", "What it is for", 200, false)], default_member_permissions: `${MANAGE_SERVER}` },
];
export const HELP = `**What I can do**
\`/faq\` gives a quick answer about QloudUI
\`/theme\` finds a theme in the Marketplace
\`/bug\` tells the team something is broken
\`/suggest\` sends the team your idea, and they put it up for a vote

To report a message, right-click it (hold it on a phone), then Apps, then **Report to the team**. To talk to the team in private, go to <#${PLACE.contact}>.`;

/** One box of a form. What people type comes back under its custom_id. */
const box = (custom_id: string, label: string, max_length: number, { long = false, hint = "", optional = false } = {}) =>
  ({ type: 18, label, component: { type: 4, custom_id, style: long ? 2 : 1, max_length, required: !optional, ...(hint && { placeholder: hint }) } });
export const FORMS: Record<string, object> = {
  bug: { custom_id: "bug", title: "Report a bug", components: [box("what", "What happened?", 1000, { long: true }), box("system", "Windows or Mac, and which version?", 80, { hint: "Windows 11, QloudUI 0.1.3" }), box("steps", "How can we make it happen again?", 1000, { long: true, optional: true })] },
  suggest: { custom_id: "suggest", title: "Suggest an idea", components: [box("title", "Your idea in a few words", 90), box("idea", "Tell us more", 1000, { long: true })] },
  private: { custom_id: "private", title: "Talk to the team", components: [box("what", "What do you need help with?", 1000, { long: true, hint: "Never send a password or a code." })] },
};
/** The buttons in #contact-the-team. */
export const PANEL = {
  embeds: [{ color: BLUE, title: "How can we help?", description: "**Report a bug** when something doesn't work.\n**Suggest an idea** and the team puts it up for a vote.\n**Private help** opens a thread only you and the team can see." }],
  components: row(button("bug", "Report a bug", 1), button("suggest", "Suggest an idea"), button("private", "Private help")),
};
