/*
 * Emails to ourselves: something was reported, or half of the day's money for Premium is gone. A timer in the database calls this every 5 minutes
 * (migrations/20270105000000_alerts.sql), and the database says whether there's anything to write. Anyone may call it: they get nothing back, and
 * no email goes out that wasn't due. It holds numbers only, never who reported what.
 */
import { limitsOf } from "./price.ts";

export type Mail = { subject: string; text: string };
type Told = { reports: Partial<Record<"theme" | "review" | "profile" | "answer", number>>; spent: number | null };
type Asks = { rpc: (name: string, args: object) => PromiseLike<{ data: unknown; error: unknown }> };
const ADMIN = "https://qloudui.com/app/#/admin", WHAT = { theme: "theme", review: "review", profile: "profile", answer: "answer from Qloudy" };

export function mailOf({ reports, spent }: Told, day: number): Mail {
  const list = Object.entries(WHAT).flatMap(([k, name]) => { const n = reports[k as keyof typeof WHAT]; return n ? [[n, `${n} ${n === 1 ? "report" : "reports"} about ${n === 1 ? `a${/^[aeiou]/.test(name) ? "n" : ""} ${name}` : k === "answer" ? "answers from Qloudy" : `${name}s`}`] as const] : []; });
  const all = list.reduce((n, [k]) => n + k, 0), cash = (n: number) => `$${n.toFixed(2)}`;
  const subject = [all && `${all} new ${all === 1 ? "report" : "reports"}`, spent !== null && `Premium used ${cash(spent)} of ${cash(day)} today`].filter(Boolean).join(", ");
  const text = [
    all && `New since the last email:\n${list.map(([, line]) => `- ${line}`).join("\n")}\n\nRead them and decide on the admin page.`,
    spent !== null && `Premium has used ${cash(spent)} of the ${cash(day)} it may cost today. At ${cash(day)} it rests for every member until midnight in Italy. To give it more room today, raise the secret QLOUDY_DAY_USD in Supabase.`,
    ADMIN,
  ].filter(Boolean).join("\n\n");
  return { subject: `QloudUI: ${subject}`, text };
}

export async function alerts(db: Asks, env: (k: string) => string | undefined, send: (m: Mail) => Promise<unknown>): Promise<Response> {
  if (!env("ALERT_MAIL") || !env("ALERT_MAIL_PASSWORD")) return new Response(null, { status: 503 }); // before anything is taken, so nothing is lost
  const { day } = limitsOf(env), due = await db.rpc("due_alerts", { half: day / 2 });
  if (due.error) { console.error("alerts: the database", due.error); return new Response(null, { status: 500 }); }
  if (!due.data) return new Response(null, { status: 204 });
  try { await send(mailOf(due.data as Told, day)); } catch (e) { console.error("alerts: the email didn't go out, and is tried again in five minutes", e instanceof Error ? e.message : e); return new Response(null, { status: 502 }); }
  const { error } = await db.rpc("alerts_sent", { told: due.data });
  if (error) console.error("alerts: the email went out but isn't written down, so it comes again", error);
  return new Response(null, { status: 204 });
}
