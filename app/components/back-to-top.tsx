"use client";

import { useT } from "./locale-link";
import { calcMessages } from "../lib/messages/calc";

import { useEffect, useState } from "react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 700);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Smooth or instant follows globals.css (`scroll-behavior: smooth` only
  // under prefers-reduced-motion: no-preference).
  function toTop() {
    window.scrollTo({ top: 0 });
  }

  /* On a phone the page has no spare edge, and a floating button sat on the
     figures: there it is a bar at the very end of the page instead. */
  return (
    <button
      type="button"
      onClick={toTop}
      aria-label={useT(calcMessages).backToTop}
      data-back-to-top
      tabIndex={visible ? 0 : -1}
      className={`grid h-12 w-full cursor-pointer place-items-center rounded-none bg-navy-900 text-primary-300 transition-all duration-300 hover:bg-navy-700 hover:text-primary-400 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white md:fixed md:bottom-6 md:inset-e-6 md:z-40 md:h-11 md:w-11 md:shadow-lg md:shadow-navy-900/25 md:focus-visible:outline-offset-2 md:focus-visible:outline-primary-500 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0 max-md:hidden"
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d="M9 14V4M4 8.5L9 3.5l5 5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
