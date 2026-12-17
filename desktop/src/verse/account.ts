import { checkCode, client, connected, iLike, likeItem, sendCode, signInWith, startCommunity, useCommunity, wallFile } from "../community";
import { keepItem, loadOwned, signedIn, useGate, useOwned, wallKey, WANTED } from "../owned";
import { saveWall, type Shape, type Wall } from "../wall-library";

/* The account side of Qloudy Verse (scripts/verse.mjs, verse/verse.js), built by `npm run verse`. The same sign-in, library and closed bucket as the app's, without React. */

const GOOGLE = `<svg aria-hidden="true" viewBox="0 0 48 48" width="16" height="16"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 32 15.1l5.7-5.7A20 20 0 1 0 44 24c0-1.200-.1-2.400-.4-3.500z"/><path fill="#FF3D00" d="m6.300 14.700 6.600 4.800A12 12 0 0 1 32 15.100l5.700-5.700A20 20 0 0 0 6.300 14.700z"/><path fill="#4CAF50" d="M24 44c5.200 0 9.900-2 13.400-5.200l-6.200-5.200A12 12 0 0 1 12.700 28l-6.500 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.600 20.500H24v8h11.300a12 12 0 0 1-4.100 5.600l6.200 5.200C37 39.200 44 34 44 24c0-1.200-.1-2.400-.4-3.500z"/></svg>`;
let box: HTMLDialogElement | null = null;
/** The question that downloading and saving ask (owned.ts, signedIn), as a dialog on this page. */
function ask(what: string) {
  const d = (box = document.createElement("dialog"));
  d.className = "gate"; d.setAttribute("aria-labelledby", "gate-h");
  d.innerHTML = `<div class="gate-top"><h2 id="gate-h">A free account first</h2><button type="button" class="x" aria-label="Close">×</button></div>
    <p></p><button type="button" class="btn quiet wide" data-by="google">${GOOGLE} Continue with Google</button><button type="button" class="btn quiet wide" data-by="discord">Continue with Discord</button>
    <form><label for="gate-mail">Or get a 6-digit code by email</label><div><input id="gate-mail" type="email" required autocomplete="email" maxlength="254" placeholder="you@example.com"><button class="btn">Send code</button></div></form>
    <p class="said" role="status"></p><p class="fine">Your email is only for signing in, and nobody else sees it.</p>`;
  const $ = <T extends HTMLElement>(s: string) => d.querySelector<T>(s)!, say = (s: string) => { $(".said").textContent = s; }, form = $<HTMLFormElement>("form"), input = $<HTMLInputElement>("input"), go = $<HTMLButtonElement>("form .btn");
  $("p").textContent = `To ${what}, sign in or make an account. It's free, and what you download stays in your library, here and in QloudUI.`;
  let mail = "";
  form.onsubmit = async (e) => {
    e.preventDefault(); go.disabled = true; say("");
    if (mail) say(await checkCode(mail, input.value));
    else {
      const r = await sendCode(input.value); say(r.say);
      if (r.ok) { mail = input.value; $("label").textContent = "The 6-digit code"; Object.assign(input, { type: "text", inputMode: "numeric", autocomplete: "one-time-code", maxLength: 6, placeholder: "123456", value: "" }); go.textContent = "Sign in"; input.focus(); }
    }
    go.disabled = false;
  };
  for (const b of d.querySelectorAll<HTMLButtonElement>("[data-by]")) b.onclick = async () => { b.disabled = true; say(await signInWith(b.dataset.by as "google")); b.disabled = false; };
  $(".x").onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
  d.onclose = () => { d.remove(); if (box === d) { box = null; const { done } = useGate.getState(); useGate.setState({ what: "", done: null }); done?.(!!useCommunity.getState().me); } };
  document.body.append(d); d.showModal();
}

type Page = { say: (s: string) => void; save: HTMLButtonElement; like: HTMLButtonElement; /** how many likes it has now */ count: (n: number) => void; /** the large preview came */ large: (url: string) => void };
const NO_SERVER = "That needs QloudUI's server, and this copy isn't set up with it.";
export function open(w: Wall, { say, save, like, count, large }: Page) {
  useGate.subscribe((s, was) => { if (s.done && s.done !== was.done) { box?.remove(); ask(s.what); } });
  const key = wallKey(w.id);
  let shown = false, liked = false;
  const show = () => {
    const kept = !!useOwned.getState().kept[key]?.saved;
    save.setAttribute("aria-pressed", String(kept)); if (!save.disabled) save.textContent = kept ? "Saved" : "Save";
    like.setAttribute("aria-pressed", String(liked));
  };
  const here = () => {
    if (!useCommunity.getState().me) return;
    box?.close();
    const back = !useGate.getState().done && sessionStorage.getItem(WANTED); // back from Google's page, which forgot what was pressed
    if (back) { sessionStorage.removeItem(WANTED); say(`You're signed in. Now you can ${back}. Press it again.`); }
    void loadOwned();
    if (shown) return;
    shown = true;
    void iLike(key).then((on) => { liked = on; show(); });
    void wallFile(w.id, "mid").then((b) => { if (b) large(URL.createObjectURL(b)); else shown = false; }); // without the name on it
  };
  useCommunity.subscribe(here); useOwned.subscribe(show);
  startCommunity(); here();
  return {
    show,
    /** Back from Google's or Discord's page: says so when that didn't sign anyone in. */
    back: async () => { if (!(await client().auth.getSession()).data.session) say("The sign-in didn't go through. Press the button again to retry, or use the email code."); },
    download: (shape: Shape, as: "picture" | "gif" | "video", tell: (part: number) => void) => saveWall(w, shape, undefined, as === "picture", as === "video" ? tell : undefined),
    save: () => (connected() ? keepItem(w.name, key, !useOwned.getState().kept[key]?.saved) : NO_SERVER),
    like: async () => {
      if (!connected()) return NO_SERVER;
      const visitor = !useCommunity.getState().me;
      if (!(await signedIn(`like ${w.name}`))) return "Liking takes a free account.";
      const on = visitor || !liked, n = await likeItem(key, on); // who signed in to like it never takes an older like back
      if (typeof n === "string") return n;
      liked = on; count(n);
      return on ? "Liked. It counts for this week's ranking." : "Your like is off again.";
    },
  };
}
