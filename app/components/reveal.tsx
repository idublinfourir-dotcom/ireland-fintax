"use client";

import { inView } from "motion/react";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";

type Margin = NonNullable<Parameters<typeof inView>[2]>["margin"];

/**
 * Marks the element `data-reveal="wait"` when it starts below the screen, then
 * "in" once `amount` of it has scrolled into view; globals.css does the hiding
 * and the motion. Set from the effect, never in the HTML: the page is readable
 * when scripts are off or fail, and what is on screen at load does not flash.
 * Reduced motion leaves everything in place.
 */
export function useReveal(amount: number, margin: Margin = "0px"): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = "wait";
    const stop = inView(el, () => void (el.dataset.reveal = "in"), { amount, margin });
    return () => {
      stop();
      delete el.dataset.reveal;
    };
  }, [amount, margin]);
  return ref;
}

/** Reveals its children once, as they scroll into view: a short rise + fade. */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useReveal(0.15, "0px 0px -8% 0px");
  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
