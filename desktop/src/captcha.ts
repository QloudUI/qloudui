/*
 * Whether a person or a program asks for a sign-in code, so nobody can make accounts by the hundred. Cloudflare's Turnstile decides, on a small
 * page of our own (check/index.html) in a frame, so its script never runs in the app or in our pages. Most people see nothing of it. Sometimes it
 * asks for one click, and then the frame shows itself under the form. The server has the last word: without a proof it sends no code.
 */
const PAGE = "https://qloudui.com/check/";
/** ms: until the page says it's there, until Cloudflare has decided by itself, and until the person has clicked. */
const LOADS = 6_000, DECIDES = 20_000, CLICKS = 120_000;

/** The proof for the server. Undefined when there's none: the check is switched off, or it didn't work. */
export function proof(near: HTMLElement): Promise<string | undefined> {
  return new Promise((ok) => {
    const small = near.clientWidth > 0 && near.clientWidth < 300, dark = getComputedStyle(document.documentElement).colorScheme.includes("dark");
    const frame = Object.assign(document.createElement("iframe"), { src: `${PAGE}#${dark ? "dark" : ""}${small ? "small" : ""}`, title: "Check that you're a person", inert: true });
    const size = small ? "width:150px;height:140px;border:0;" : "width:300px;height:65px;border:0;";
    frame.style.cssText = `${size}position:absolute;left:0;bottom:0;opacity:0;pointer-events:none`; // out of sight but not display:none, which would keep Turnstile from running
    const was = document.activeElement as HTMLElement | null; let came = false, late = setTimeout(() => end(), LOADS);
    const wait = (ms: number) => { clearTimeout(late); late = setTimeout(() => end(), ms); };
    function end(token?: unknown) { clearTimeout(late); removeEventListener("message", hear); const held = document.activeElement === frame; frame.remove(); if (held) was?.focus(); ok(typeof token === "string" && token ? token : undefined); }
    function hear(e: MessageEvent) {
      if (e.source !== frame.contentWindow || e.origin !== new URL(PAGE).origin) return;
      came = true;
      const { check, token } = (e.data ?? {}) as { check?: string; token?: string };
      if (check === "done") end(token);
      if (check === "wait") wait(DECIDES);
      if (check === "click") { wait(CLICKS); frame.style.cssText = `${size}display:block;margin:12px 0 0`; frame.inert = false; frame.focus(); }
    }
    addEventListener("message", hear);
    frame.onload = () => { if (!came) wait(1000); }; // an error page loads too, and says nothing
    near.after(frame);
  });
}
