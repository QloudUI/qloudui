/*
 * Pictures wait for the scroll to calm down, then draw one at a time, as a phone's own lists do. A card's picture is a whole small desktop:
 * drawn while the page moved, each one held the scroll still for a moment on a slow computer.
 */
const CALM = 120, LONGEST = 700; // ms since the last scroll; and the longest a picture waits when the scrolling never stops
const jobs = new Map<() => void, number>();
let scrolled = -Infinity, timer: ReturnType<typeof setTimeout> | undefined;
if (typeof addEventListener === "function") addEventListener("scroll", () => { scrolled = performance.now(); }, { capture: true, passive: true });

function turn() {
  timer = undefined;
  const [first] = jobs, now = performance.now();
  if (!first) return;
  const [job, since] = first, left = Math.min(scrolled + CALM, since + LONGEST) - now;
  if (left <= 0) { jobs.delete(job); job(); }
  if (jobs.size) timer = setTimeout(turn, left > 0 ? left : 16); // a frame between two pictures, so a scroll that starts now is answered first
}
/** Runs `job` once the page is calm. Returns the function that takes it back. */
export function whenCalm(job: () => void) {
  jobs.set(job, performance.now());
  timer ??= setTimeout(turn, 0);
  return () => { jobs.delete(job); };
}

/** Runs `fn` once the computer has a moment, a second from now at the latest. Safari has no idle callback: a short wait there. */
export const idle = (fn: () => void) => { if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 1000 }); else setTimeout(fn, 600); };
