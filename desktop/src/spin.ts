import { useEffect, useRef, type PointerEvent } from "react";
import { reduced } from "./motion";

/**
 * Something you turn by hand, in degrees: it follows the pointer, a fling carries on at the speed you let go, and a spring brings
 * it to the angle `rest` picks. Every frame goes to `draw`. With reduced motion it follows your hand but doesn't move by itself.
 */
export function useSpin({ from = 0, stiff = 90, damp = 12, rest, draw, onRest, onAim }: {
  from?: number; stiff?: number; damp?: number; rest: (a: number) => number; draw: (a: number) => void; onRest?: () => void; onAim?: (to: number) => void;
}) {
  const s = useRef({ a: from, v: 0, to: from, raf: 0, frame: 0, dragged: false, trail: [] as { x: number; t: number }[] });
  const go = (to = s.current.to) => {
    const c = s.current; cancelAnimationFrame(c.raf); cancelAnimationFrame(c.frame); c.frame = 0; c.to = to;
    const stop = () => { c.a = c.to; c.v = 0; draw(c.a); onRest?.(); };
    if (typeof matchMedia !== "function" || reduced()) return stop();
    let last = performance.now();
    const step = (now: number) => {
      let left = Math.min(Math.max(now - last, 0), 250) / 1000; last = now;
      for (; left > 0; left -= 0.016) { const dt = Math.min(left, 0.016); c.v += (-stiff * (c.a - c.to) - damp * c.v) * dt; c.a += c.v * dt; } // small steps, so a slow computer drops frames but takes no longer
      if (Math.abs(c.v) < 4 && Math.abs(c.a - c.to) < 0.2) return stop();
      draw(c.a); c.raf = requestAnimationFrame(step);
    };
    c.raf = requestAnimationFrame(step);
  };
  useEffect(() => { const c = s.current; return () => { cancelAnimationFrame(c.raf); cancelAnimationFrame(c.frame); }; }, []);
  const up = (e: PointerEvent) => {
    const c = s.current, a = c.trail[0];
    if (!a) return;
    const b = c.trail[c.trail.length - 1]; c.trail = [];
    if (c.dragged) { // a fling carries on at the speed you let go, to the side it would reach
      c.v = b.t > a.t && e.timeStamp - b.t < 80 ? Math.max(-1800, Math.min(1800, ((b.x - a.x) / (b.t - a.t)) * 1000)) : 0;
      c.to = rest(c.a + c.v * 0.25); onAim?.(c.to);
    }
    go(); // also when it was caught mid-spin and let go without moving
  };
  return {
    s, go,
    hold: {
      onPointerDown: (e: PointerEvent) => { if (e.button) return; const c = s.current; cancelAnimationFrame(c.raf); c.dragged = false; c.trail = [{ x: e.clientX, t: e.timeStamp }]; e.currentTarget.setPointerCapture?.(e.pointerId); }, // held from the press on: a quick flick can be off the edge before it has moved at all
      onPointerMove: (e: PointerEvent) => {
        const c = s.current, was = c.trail[c.trail.length - 1];
        if (!was) return;
        if (!c.dragged) { if (Math.abs(e.clientX - c.trail[0].x) < 4) return; c.dragged = true; }
        c.a += e.clientX - was.x; // a degree a pixel
        c.trail = [...c.trail, { x: e.clientX, t: e.timeStamp }].filter((p) => e.timeStamp - p.t < 80);
        // one draw a frame: a phone sends touch moves at 120 Hz or more, and drawing each one on the spot made the QR code lag
        if (!c.frame) c.frame = requestAnimationFrame(() => { c.frame = 0; draw(c.a); });
      },
      onPointerUp: up, onPointerCancel: up,
    },
  };
}
