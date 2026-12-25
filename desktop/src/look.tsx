import { isTauri } from "@tauri-apps/api/core";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Brush, Link2Off, Share2 } from "lucide-react";
import { Empty, Loading, LoadFailed } from "./pages";
import { usePictures } from "./pictures";
import { AS_SHIPPED } from "./premium-themes";
import { Preview } from "./preview";
import { useLibrary } from "./library";
import { useSavedState } from "./save-theme";
import { isEdited, useDraft } from "./theme-state";
import { forLink, isPremium, linkTo, readLink, STAND_IN, wallsIn } from "./theme-link";
import { smallOf, takeWall, useWalls, type Wall } from "./wall-library";
import { WhatsInside } from "./whats-inside";
import type { Theme } from "./schema/theme";

const walls = () => useWalls.getState().load().catch(() => []);

const listed = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}` : l[0]);

/** Copies a link that opens this desktop for anyone, or hands it to the phone's own share menu. */
export function ShareLook({ t, base }: { t: Theme; base: string }) {
  const [said, setSaid] = useState("");
  const share = async () => {
    setSaid("");
    if (isPremium(t)) return setSaid("Premium themes stay with their owner, so they can't go in a link.");
    const touch = matchMedia("(pointer: coarse)").matches && !!navigator.share;
    let more = "";
    const link = walls().then((all) => {
      const { t: out, swapped, left } = forLink(t, all, base);
      if (swapped && !all.length) throw new Error("offline"); // the list says which wallpapers a link may name
      more = `${swapped ? " Your own picture stays on this computer, so the link shows the template's wallpaper instead." : ""}${left.length ? ` Not in the link: ${listed(left)}.` : ""}`;
      return linkTo(out);
    });
    try {
      if (touch) await navigator.share({ title: `${t.metadata.name}, made with QloudUI`, url: await link });
      // promised at once: Safari lets a click copy, but not something that is only ready after a wait
      else if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) await navigator.clipboard.write([new ClipboardItem({ "text/plain": link.then((u) => new Blob([u], { type: "text/plain" })) })]);
      else await navigator.clipboard.writeText(await link);
      setSaid(`${touch ? "Ready to share." : "Link copied. Anyone who opens it sees this desktop and can make it theirs."}${more}`);
    } catch (e) {
      const made = await link.then(() => true, () => false);
      if ((e as Error).name !== "AbortError") setSaid(made ? "The link couldn't be copied. Try again." : "The wallpaper list couldn't be loaded, so there's no link yet. Check your connection and try again."); // AbortError: the share menu was closed
    }
  };
  return (
    <>
      <button type="button" onClick={() => void share()} className="btn btn-secondary"><Share2 size={14} aria-hidden /> Share a link</button>
      <p role="status" className={said ? "w-full text-caption text-ink-2" : "sr-only"}>{said}</p>
    </>
  );
}

/** Shows library pictures from their small public copies while the page is open, and gives back a way to stop. */
function lend(list: Wall[]) {
  const urls = usePictures.getState().urls, mine = Object.fromEntries(list.filter((w) => !urls[w.sha256]).map((w) => [w.sha256, smallOf(w)]));
  usePictures.setState({ urls: { ...urls, ...mine } });
  return () => usePictures.setState((s) => ({ urls: Object.fromEntries(Object.entries(s.urls).filter(([sha, u]) => mine[sha] !== u)) }));
}

/** Someone's desktop, opened from a link (theme-link.ts). Nothing is kept until you ask for it. */
export function LookPage() {
  const d = useSearchParams()[0].get("d") ?? "", go = useNavigate(), unlend = useRef(() => {}), left = useRef(false), { clean, draft, baseId } = useSavedState(), loose = !clean && isEdited({ draft, baseId });
  const [t, setT] = useState<Theme | null | undefined | "offline">(undefined), [said, setSaid] = useState(""), [stuck, setStuck] = useState(false), [busy, setBusy] = useState(false), [round, setRound] = useState(0);
  useEffect(() => {
    let here = true; left.current = false;
    setT(undefined); setSaid(""); setStuck(false);
    void walls().then(async (all) => {
      await usePictures.getState().blobOf(""); // your own pictures are read first, so a lent address never takes the place of one
      const got = await readLink(d, all);
      if (!here) return;
      if (got?.swapped && !all.length) return setT("offline");
      if (got) unlend.current = lend(wallsIn(got.t, all));
      if (got?.swapped) setSaid("Its wallpaper can't be shown here, so another one stands in.");
      setT(got && got.t);
    });
    return () => { here = false; left.current = true; unlend.current(); unlend.current = () => {}; };
  }, [d, round]);
  useEffect(() => { if (t && t !== "offline") document.title = `${t.metadata.name} · QloudUI`; }, [t]);

  const keep = async (plain: boolean) => {
    if (!t || t === "offline" || busy) return;
    setBusy(true); setSaid("");
    const all = await walls(), mine = plain ? forLink(t, [], STAND_IN).t : t;
    for (const w of wallsIn(mine, all)) {
      unlend.current(); // the real picture takes its place
      const got = await takeWall(w);
      if (left.current) return; // gone to another page meanwhile: nothing opens there by itself
      if (typeof got === "string") { unlend.current = lend(wallsIn(t, all)); setBusy(false); setStuck(true); return setSaid(got); }
    }
    const r = useLibrary.getState().importBytes(new TextEncoder().encode(JSON.stringify(mine)), mine.metadata.name), saved = r.ok ? useLibrary.getState().items.find((s) => s.id === r.id) : undefined;
    setBusy(false);
    if (!saved) return setSaid(r.say);
    useDraft.getState().open(saved.baseId, structuredClone(saved.theme));
    void go("/studio?mode=simple");
  };

  if (t === undefined) return <div className="px-8 pt-10"><Loading what="this desktop" /></div>;
  if (t === "offline") return <div className="px-8 pt-10"><LoadFailed retry={() => setRound((n) => n + 1)}>The wallpaper in this link couldn't be loaded. Check your connection and try again.</LoadFailed></div>;
  if (!t) return <div className="px-8 pt-10"><Empty icon={Link2Off} title="This link doesn't open" action={<Link to="/dashboard" className="btn btn-primary">Make your own desktop</Link>}>It may have been cut short on its way. Ask for it again, and copy the whole link.</Empty></div>;
  return (
    <div className="@container space-y-6 px-8 pt-8 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 tabIndex={-1} className="font-display text-[34px] font-bold leading-[1.1] tracking-[-0.025em] focus:outline-none [overflow-wrap:anywhere]">{t.metadata.name}</h1>
          <p className="mt-1 max-w-prose text-body text-ink-2">Someone made this desktop with QloudUI and sent you the link. Make it yours and change anything you like.{!isTauri() && " To put it on your real desktop, choose Apply to my PC after that."}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy} onClick={() => void keep(false)} className="btn btn-primary"><Brush size={14} aria-hidden /> {busy ? "One moment…" : "Make it mine"}</button>
          {stuck && <button type="button" onClick={() => void keep(true)} className="btn btn-secondary">Without its wallpaper</button>}
        </div>
      </header>
      {loose && <p className="text-body text-ink-2">The desktop you were working on isn't saved, and this one takes its place. <Link to="/themes" className="text-accent underline">Save it first</Link> if you want to keep it.</p>}
      <p role="status" className={said ? "text-body text-ink-2" : "sr-only"}>{said}</p>
      <div className="swap-in"><Preview t={t} looks={AS_SHIPPED} /></div>
      <div className="rounded-xl border border-line bg-surface p-5 shadow-[var(--edge)]">
        <WhatsInside t={t} id="look-parts" />
        <p className="mt-4 max-w-prose border-t border-line pt-3 text-caption text-ink-3">A theme holds settings, never a program. This one was checked on your computer as it opened, and nothing is kept until you press the button.</p>
      </div>
    </div>
  );
}
