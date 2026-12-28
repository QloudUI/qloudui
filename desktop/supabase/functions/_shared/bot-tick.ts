/*
 * What the bot does on its own, every minute: sets itself up after a change, logs who joined and who left, and asks the team about new
 * Marketplace themes. The database's timer calls it. Anyone can call it too, so it only works when a minute has passed (Store.turn).
 */
import { GUILD } from "./discord.ts";
import { card, COMMANDS, log, madeAt, PANEL, PLACE, shareButton, themeCard, type Call, type On, type State } from "./bot-parts.ts";

export async function tick(call: Call, on: On): Promise<Response> {
  const state = await on.store.turn();
  if (state) on.later((async () => {
    for (const part of [setUp, people, themes]) await part(state, call, on).catch((e) => console.error(part.name, e)); // one that fails doesn't stop the next
  })());
  return new Response(null, { status: 204 });
}

/** Gives Discord the commands, the address to send them to and the buttons, when any of them changed. */
async function setUp(state: State, call: Call, on: On) {
  const address = `${on.env("SUPABASE_URL")}/functions/v1/discord-bot`, text = new TextEncoder().encode(JSON.stringify([on.key, address, COMMANDS, PANEL]));
  const now = [...new Uint8Array(await crypto.subtle.digest("SHA-256", text))].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (state.setup === now) return;
  const app = await call<{ id: string; icon?: string | null; flags?: number }>("GET", "/applications/@me");
  const INTENTS = (1 << 13) | (1 << 15) | (1 << 19); // the only flags an app may change itself; 15 lets it read the member list
  await call("PATCH", "/applications/@me", { interactions_endpoint_url: address, flags: ((app.flags ?? 0) & INTENTS) | (1 << 15) });
  await call("PUT", `/applications/${app.id}/guilds/${GUILD}/commands`, COMMANDS);
  const here = `/channels/${PLACE.contact}/messages`, mine = (await call<{ id: string; author: { id: string }; components?: unknown[] }[]>("GET", `${here}?limit=50`)).find((m) => m.author.id === app.id && m.components?.length);
  await (mine ? call("PATCH", `${here}/${mine.id}`, PANEL) : call("POST", here, PANEL));
  await on.store.save({ setup: now });
  if (!app.icon) await picture(call, on);
}

/** A new bot has no picture, so it takes the server's. */
async function picture(call: Call, on: On) {
  const { icon } = await call<{ icon?: string | null }>("GET", `/guilds/${GUILD}`);
  if (!icon) return;
  const r = await on.ask(`https://cdn.discordapp.com/icons/${GUILD}/${icon}.png?size=512`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`The server's picture: ${r.status}`);
  const image = `data:image/png;base64,${btoa(Array.from(new Uint8Array(await r.arrayBuffer()), (b) => String.fromCharCode(b)).join(""))}`;
  await call("PATCH", "/users/@me", { avatar: image });
  await call("PATCH", "/applications/@me", { icon: image, description: "The QloudUI server's own bot. Type /help to see what it does." });
}

async function people(state: State, call: Call, on: On) {
  const now: { id: string; username: string }[] = [];
  for (let after = "0"; ; after = now[now.length - 1].id) {
    const page = await call<{ user: { id: string; username: string } }[]>("GET", `/guilds/${GUILD}/members?limit=1000&after=${after}`);
    now.push(...page.map((m) => m.user));
    if (page.length < 1000) break;
  }
  if (!now.length) throw new Error("Discord says nobody is in the server");
  const before = state.members, ids = now.map((u) => u.id);
  if (!before) return on.store.save({ members: ids });
  const was = new Set(before), is = new Set(ids), joined = now.filter((u) => !was.has(u.id)), left = before.filter((id) => !is.has(id));
  if (!joined.length && !left.length) return;
  if (left.length) await on.store.left(left);
  await on.store.save({ members: ids }); // before the log: a missing line is better than the same one every minute
  const list = async (title: string, who: string[], line: (id: string) => string | Promise<string>) => {
    if (!who.length) return;
    const lines: string[] = [];
    for (const id of who.slice(0, 10)) lines.push(await line(id));
    await log(call, card(who.length > 1 ? `${title}: ${who.length} people` : title, [["Who", lines.join("\n")], ["More", who.length > 10 ? `${who.length - 10} others, all in one minute. Worth a look.` : ""]]));
  };
  await list("Joined", joined.map((u) => u.id), (id) => `<@${id}> (${now.find((u) => u.id === id)!.username}), account made <t:${Math.floor(madeAt(id) / 1000)}:R>`);
  await list("Left", left, async (id) => `<@${id}>${await call<{ username: string }>("GET", `/users/${id}`).then((u) => ` (${u.username})`, () => "")}`); // a deleted account has no name
}

/** A theme's name and picture are someone else's, so the team looks before the bot posts them in public. */
async function themes(state: State, call: Call, on: On) {
  for (const t of await on.store.themes({ after: state.themes_at })) {
    await on.store.save({ themes_at: t.published_at }); // before the log: one that Discord refuses must not hold up the next ones forever
    await log(call, { content: "New in the Marketplace:", ...themeCard(t, on.env("SUPABASE_URL")!), components: shareButton(t.id) });
  }
}
