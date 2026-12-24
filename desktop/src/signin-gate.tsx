import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useCommunity } from "./community";
import { GET_PREMIUM, useGate } from "./owned";
import { SignIn } from "./profile";

/** Asked when someone without an account wants to download or save (owned.ts, signedIn). Once they're signed in, what they pressed goes on by itself; after Google's or Discord's own page they're told to press it again (useWanted). */
export function SignInGate() {
  const { what, done } = useGate(), me = useCommunity((s) => s.me), box = useRef<HTMLDialogElement>(null);
  const answer = (ok: boolean) => { const d = useGate.getState().done; useGate.setState({ what: "", done: null }); d?.(ok); };
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal?.(); }, []); // on top of a picture that's open large, which is a dialog too
  useEffect(() => { if (me && done) { const d = box.current; answer(true); d?.close?.(); } }, [me, done]);
  return (
    <dialog ref={box} aria-labelledby="gate-h" onClose={() => answer(false)} /* also for the cross and the backdrop: closing it properly puts the keyboard back where it was */ onClick={(e) => { if (e.target === box.current) box.current.close(); }}
      className="m-auto w-[min(30rem,94vw)] rounded-2xl border border-line bg-bg p-5 text-ink backdrop:bg-black/70">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 id="gate-h" className="text-title font-semibold text-ink">A free account first</h2>
          <p className="mt-1 text-body text-ink-2 [overflow-wrap:anywhere]">{what === GET_PREMIUM ? "Premium goes on your QloudUI account. The account is free. Paying comes after, on Stripe's page." : `Anyone can look around. To ${what}, sign in or make an account. It's free, and what you download stays in your library.`}</p>
        </div>
        <button type="button" aria-label="Close" className="btn btn-ghost btn-sm btn-icon shrink-0" onClick={() => box.current?.close()}><X size={15} aria-hidden /></button>
      </div>
      <SignIn />
    </dialog>
  );
}
