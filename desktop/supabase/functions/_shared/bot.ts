/*
 * The QloudUI Discord bot: someone uses a command, a button or a form, and Discord sends it here, signed. It never stays connected to
 * Discord, so there is no program to keep running. `/tick` is the every-minute job (bot-tick.ts).
 * Discord waits 3 seconds for an answer: whatever asks Discord something in between answers "working on it" first (work).
 */
import { GUILD } from "./discord.ts";
import { ADMIN, answer, card, closeButton, discord, FAQ, FORMS, HELP, linkTo, log, madeAt, MANAGE_MESSAGES, MANAGE_SERVER, MODERATE, PLACE, postButton, PRIVATE, say, shareButton, themeCard, type Call, type On } from "./bot-parts.ts";
import { tick } from "./bot-tick.ts";

type User = { id: string; username: string; bot?: boolean };
type Embed = { title?: string; footer?: { text: string }; fields?: { name: string; value: string }[] };
type Interaction = {
  type: number; application_id: string; token: string; guild_id?: string; channel_id: string; message?: { embeds?: Embed[] }; member?: { permissions: string; user: User };
  data: {
    name?: string; custom_id?: string; target_id?: string; options?: { name: string; value: string | number }[]; components?: { component?: { custom_id: string; value?: string } }[];
    resolved?: { users?: Record<string, User>; members?: Record<string, { permissions: string }>; messages?: Record<string, { id: string; channel_id: string; content: string; author: User }> };
  };
};
type Message = { id: string; timestamp: string; pinned?: boolean; embeds?: Embed[] };

const bytes = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (h) => parseInt(h, 16));
/** Did Discord sign this, in the last five minutes? */
async function signed(key: string, signature: string, at: string, body: string) {
  if (!/^[0-9a-f]{128}$/i.test(signature) || !(Math.abs(Date.now() / 1000 - Number(at)) < 300)) return false;
  return crypto.subtle.verify("Ed25519", await crypto.subtle.importKey("raw", bytes(key), "Ed25519", false, ["verify"]), bytes(signature), new TextEncoder().encode(at + body));
}

export async function bot(req: Request, on: On): Promise<Response> {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  const token = on.env("DISCORD_BOT_TOKEN");
  if (!token) return new Response("The Discord bot isn't set up.", { status: 503 });
  const call = discord(token, on);
  if (new URL(req.url).pathname.endsWith("/tick")) return tick(call, on);

  const signature = req.headers.get("x-signature-ed25519"), at = req.headers.get("x-signature-timestamp"), body = await req.text();
  if (!signature || !at || !(await signed(on.key, signature, at, body))) return new Response("Bad signature.", { status: 401 });
  const i = JSON.parse(body) as Interaction;
  if (i.type === 1) return answer(1);
  if (i.guild_id !== GUILD || !i.member) return say("This bot only works in the QloudUI server.");
  return i.type === 5 ? form(i, call, on) : i.type === 3 ? pressed(i, call, on) : command(i, call, on);
}

/** Changes the answer someone already sees. A very quick job can be ahead of Discord's own "working on it", so a no is tried once more. */
async function tell(i: Interaction, on: On, message: object) {
  // a failed call's error holds the address, and the address holds a key to this answer, so it's never logged
  const send = () => on.ask(`https://discord.com/api/v10/webhooks/${i.application_id}/${i.token}/messages/@original`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...message, allowed_mentions: { parse: [] } }), signal: AbortSignal.timeout(8000) }).then((r) => r.ok, () => false);
  if (await send()) return;
  await on.pause(1500);
  if (!(await send())) console.error("An answer didn't reach Discord.");
}
const FAILED = `That didn't work. Try again in a minute, or ask in <#${PLACE.help}>.`;
/** "Working on it" now, then what `job` says, seen only by the person who asked. */
function work(i: Interaction, on: On, job: () => Promise<string | object>) {
  on.later(job().catch((e) => { console.error(e); return FAILED; }).then((said) => tell(i, on, typeof said === "string" ? { content: said } : said)));
  return answer(5, { flags: PRIVATE });
}
const may = (i: Interaction, what: bigint) => (BigInt(i.member!.permissions) & (what | ADMIN)) !== 0n;
const teamOnly = () => say("That one is only for the team.");
const person = (u: User) => `<@${u.id}> (${u.username})`;

function command(i: Interaction, call: Call, on: On): Response {
  const { name, resolved, target_id } = i.data, by = i.member!.user, option = (n: string) => String(i.data.options?.find((o) => o.name === n)?.value ?? "");
  const who = resolved?.users?.[option("member")];
  switch (name) {
    case "help": return say(HELP);
    case "faq": { const f = FAQ.find((x) => x.id === option("question")); return f ? answer(4, { content: `**${f.ask}**\n${f.say}`, ...(!may(i, MODERATE) && { flags: PRIVATE }) }) : say("I don't have that answer."); } // the team's answers show for everyone
    case "theme": return work(i, on, async () => {
      const [t] = await on.store.themes({ name: option("name") });
      return t ? themeCard(t, on.env("SUPABASE_URL")!) : "No theme in the Marketplace has that in its name.";
    });
    case "bug": case "suggest": return answer(9, FORMS[name]);
    case "Report to the team": {
      const m = resolved?.messages?.[target_id ?? ""];
      if (!m) return say("I can't see that message any more.");
      return work(i, on, async () => {
        if (await tooMany(call, by)) return SLOW;
        await log(call, card("Reported message", [["Message", m.content || "(no text)"], ["Written by", person(m.author)], ["Where", linkTo(m.channel_id, m.id)], ["Reported by", person(by)]], from(by)));
        return "Thank you. The team will look at it. Nobody else sees that you reported it.";
      });
    }
    case "warn": {
      if (!may(i, MODERATE)) return teamOnly();
      if (!who || who.bot) return say("You can't warn a bot.");
      if ((BigInt(resolved?.members?.[who.id]?.permissions ?? "0") & (MODERATE | ADMIN)) !== 0n) return say("They are on the team.");
      return work(i, on, async () => {
        const reason = option("reason"), n = (await warnings(call, who)).length + 1;
        await log(call, card(`Warning ${n}`, [["Member", person(who)], ["Reason", reason], ["By", person(by)]], `warning ${who.id}`));
        const content = `You got a warning in the QloudUI server.\n**Reason:** ${reason}\nPlease read the rules again: ${linkTo(PLACE.rules)}. After a warning comes a timeout.`;
        const told = await call("POST", "/users/@me/channels", { recipient_id: who.id }).then((dm) => call("POST", `/channels/${dm.id}/messages`, { content })).then(() => true, () => false);
        return `That is warning ${n} for <@${who.id}>. ${told ? "I sent them the reason." : "Their direct messages are closed, so tell them yourself."}`;
      });
    }
    case "warnings": {
      if (!may(i, MODERATE)) return teamOnly();
      if (!who) return say("I can't find that member.");
      return work(i, on, async () => {
        const had = (await warnings(call, who)).map((m) => `- <t:${Math.floor(Date.parse(m.timestamp) / 1000)}:d> ${m.embeds?.[0]?.fields?.find((f) => f.name === "Reason")?.value ?? ""}`);
        return had.length ? `<@${who.id}> has ${had.length}:\n${had.join("\n")}`.slice(0, 2000) : `<@${who.id}> has no warnings in the newest 500 entries of the log.`;
      });
    }
    case "clear": {
      if (!may(i, MANAGE_MESSAGES)) return teamOnly();
      return work(i, on, async () => {
        const here = `/channels/${i.channel_id}/messages`, limit = Math.min(100, Math.max(1, Number(option("count")) || 1));
        // Discord's bulk delete takes nothing older than 14 days
        const ids = (await call<Message[]>("GET", `${here}?limit=${limit}`)).filter((m) => !m.pinned && madeAt(m.id) > Date.now() - 13.9 * 86_400_000).map((m) => m.id);
        if (!ids.length) return "There was nothing to delete: pinned messages and ones older than two weeks stay.";
        await (ids.length > 1 ? call("POST", `${here}/bulk-delete`, { messages: ids }) : call("DELETE", `${here}/${ids[0]}`));
        const said = `${ids.length} message${ids.length > 1 ? "s" : ""}`;
        await log(call, card("Messages deleted", [["How many", said], ["Where", `<#${i.channel_id}>`], ["By", person(by)]])).catch(console.error); // they're gone either way
        return `I deleted ${said}.`;
      });
    }
    case "reward": {
      if (!may(i, MANAGE_SERVER)) return teamOnly();
      if (!who || who.bot) return say("Pick a member.");
      const title = option("title").trim();
      if (!title) return say("Give the badge a name.");
      return work(i, on, async () => {
        if (!(await on.store.reward(who.id, title, option("about")))) return `<@${who.id}> hasn't linked Discord on their QloudUI profile yet. Ask them to do that first.`;
        await log(call, card("Badge given", [["Member", person(who)], ["Badge", title], ["By", person(by)]])).catch(console.error);
        return `<@${who.id}> now has the badge **${title}** on their profile.`;
      });
    }
    default: return say("I don't know that one. Try `/help`.");
  }
}

function pressed(i: Interaction, call: Call, on: On): Response {
  const id = i.data.custom_id ?? "", by = i.member!.user;
  if (id in FORMS) return answer(9, FORMS[id]);
  if (id === "close") {
    // the answer has to be in the thread before it closes
    on.later(on.pause(2000).then(() => call("PATCH", `/channels/${i.channel_id}`, { archived: true, locked: true })).catch((e) => { console.error(e); return tell(i, on, { content: FAILED }); }));
    return answer(4, { content: `Closed by <@${by.id}>. Press **Private help** again if you still need us.` });
  }
  const share = /^share:([0-9a-f-]{36})$/.exec(id)?.[1], post = /^post:(bug|suggest)$/.exec(id)?.[1] as "bug" | "suggest" | undefined, sent = i.message?.embeds?.[0];
  if (!share && !(post && sent)) return say("That button is too old. Try `/help`.");
  if (!may(i, MODERATE)) return teamOnly();
  // the button goes first, so it's hard to post twice, and comes back if it didn't work
  const back = (components: object) => (e: unknown) => { console.error(e); return tell(i, on, { content: FAILED, components }); };
  if (post) on.later(publish(post, sent!, call).catch(back(postButton(post))));
  else on.later((async () => {
    const [t] = await on.store.themes({ id: share! });
    if (!t) return tell(i, on, { content: "It isn't in the Marketplace any more, so I didn't share it." });
    await call("POST", `/channels/${PLACE.newThemes}/messages`, themeCard(t, on.env("SUPABASE_URL")!));
  })().catch(back(shareButton(share!))));
  return answer(7, { content: `Posted by <@${by.id}>.`, components: [] });
}

const line = (s = "") => s.replace(/\s+/g, " ").slice(0, 90);
/** Puts a bug or an idea where everyone can read it, with a thread its writer is in. */
async function publish(kind: "bug" | "suggest", { title, fields, footer }: Embed, call: Call) {
  const bug = kind === "bug", channel = bug ? PLACE.bugs : PLACE.ideas, writer = footer?.text.replace("from ", "");
  const m = await call("POST", `/channels/${channel}/messages`, { embeds: [{ ...card(title ?? "", []).embeds[0], fields, footer }] });
  // it's public now: what fails from here must not bring the button back and post it again
  try {
    if (!bug) for (const vote of ["👍", "👎"]) await call("PUT", `/channels/${channel}/messages/${m.id}/reactions/${encodeURIComponent(vote)}/@me`);
    const thread = await call("POST", `/channels/${channel}/messages/${m.id}/threads`, { name: line(bug ? fields?.[0]?.value : title) || "Report", auto_archive_duration: 4320 });
    await call("PUT", `/channels/${thread.id}/thread-members/${writer}`);
  } catch (e) { console.error(e); }
}

const SLOW = "You already sent three in the last ten minutes. Try again in a few minutes.";
/** Goes under what a member sends to the log, so tooMany and publish know who it came from. */
const from = (u: User) => `from ${u.id}`;
const recent = (call: Call, before = "") => call<Message[]>("GET", `/channels/${PLACE.log}/messages?limit=100${before && `&before=${before}`}`);
const under = (m: Message, footer: string) => m.embeds?.some((e) => e.footer?.text === footer);
const tooMany = async (call: Call, u: User) => (await recent(call)).filter((m) => under(m, from(u)) && Date.parse(m.timestamp) > Date.now() - 600_000).length >= 3;
/** Newest first. The log is the record: deleting a warning there takes it back. shortcut: looks at the newest 500 entries, keep them in a table once the log outgrows that. */
async function warnings(call: Call, u: User) {
  const out: Message[] = [];
  for (let page = 0, before = ""; page < 5; page++) {
    const got = await recent(call, before);
    out.push(...got.filter((m) => under(m, `warning ${u.id}`)));
    if (got.length < 100) break;
    before = got[got.length - 1].id;
  }
  return out;
}

/** Discord's AutoMod doesn't read what a bot posts, so what people write in a form is public only once the team pressed the button (publish). */
function form(i: Interaction, call: Call, on: On): Response {
  const by = i.member!.user, boxes: Record<string, string> = Object.fromEntries((i.data.components ?? []).flatMap(({ component: c }) => (c ? [[c.custom_id, c.value?.trim() ?? ""]] : [])));
  return work(i, on, async () => {
    if (i.data.custom_id === "private") return privateThread(by, boxes.what, call);
    if (await tooMany(call, by)) return SLOW;
    const bug = i.data.custom_id === "bug";
    await log(call, { ...(bug
      ? card("Bug report", [["What happened", boxes.what], ["System", boxes.system], ["How to make it happen", boxes.steps], ["From", person(by)]], from(by))
      : card(line(boxes.title), [["The idea", boxes.idea], ["From", person(by)]], from(by))), components: postButton(bug ? "bug" : "suggest") });
    return `Thank you! The team has it. They post it in <#${bug ? PLACE.bugs : PLACE.ideas}> with a thread for you${bug ? ", where you can add a screenshot" : ", and people can vote on it there"}.`;
  });
}

async function privateThread(by: User, what: string, call: Call) {
  const { threads } = await call<{ threads: { id: string; name: string; parent_id: string }[] }>("GET", `/guilds/${GUILD}/threads/active`);
  const open = threads.find((t) => t.parent_id === PLACE.contact && t.name.endsWith(`-${by.id}`)); // the ID, since someone else can take a username later
  if (await tooMany(call, by)) return SLOW;
  const thread = open ?? await call<{ id: string }>("POST", `/channels/${PLACE.contact}/threads`, { name: `help-${by.username}-${by.id}`, type: 12, invitable: false, auto_archive_duration: 10080 }); // 12: private
  await call("POST", `/channels/${thread.id}/messages`, { content: `Hi <@${by.id}>! Only you and the team can read this. Someone will answer here.`, ...card("What you wrote", [["Question", what]]), components: closeButton });
  await call("PUT", `/channels/${thread.id}/thread-members/${by.id}`); // also when it was open: they may have left it
  await log(call, card("Private help", [["Member", person(by)], ["Thread", `<#${thread.id}>`]], from(by)));
  return `Your question is in <#${thread.id}>. Only you and the team can read it.`;
}
