// Runs on Supabase (Deno). Deploy: supabase functions deploy alerts --no-verify-jwt (the timer in the database calls it without a sign-in).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import nodemailer from "npm:nodemailer@10.6.7";
import { secretKey } from "../_shared/account.ts";
import { alerts } from "../_shared/alerts.ts";

const env = (k: string) => Deno.env.get(k), us = env("ALERT_MAIL");
const db = createClient(env("SUPABASE_URL")!, secretKey(env), { auth: { persistSession: false, autoRefreshToken: false } });
// Gmail, from our address to itself, with an app password. Port 465: Supabase blocks 25 and 587.
const post = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: us, pass: env("ALERT_MAIL_PASSWORD")?.replace(/\s/g, "") }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 });
Deno.serve(() => alerts(db, env, (mail) => post.sendMail({ from: us, to: us, ...mail })));
