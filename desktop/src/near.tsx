import { whenCalm } from "./calm";
import { startTransition, useEffect, useRef, useState, type ReactNode } from "react";

/** Draws what's inside once it comes near the screen: a preview is a whole small desktop, so a long page doesn't draw dozens of them to open. */
export function Near({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(typeof IntersectionObserver !== "function");
  useEffect(() => {
    if (near) return;
    let back = () => {};
    const io = new IntersectionObserver((es) => { back(); if (es[es.length - 1].isIntersecting) back = whenCalm(() => startTransition(() => setNear(true))); }, { rootMargin: "300px", scrollMargin: "300px" }); // the page scrolls inside <main>, which only scrollMargin reaches past. Passed by before its turn: not drawn
    io.observe(box.current!);
    return () => { back(); io.disconnect(); };
  }, [near]);
  return <div ref={box} aria-hidden className={className}>{near ? children : <div className="aspect-video rounded-[10px] bg-surface-2" />}</div>;
}

/** Part of a page below what you see first. It comes in a turn of its own right after, so the page itself opens at once. */
export function Later({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(typeof IntersectionObserver !== "function");
  useEffect(() => (on ? undefined : whenCalm(() => startTransition(() => setOn(true)))), [on]);
  return on ? children : null;
}
