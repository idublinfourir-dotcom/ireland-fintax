"use client";

import { useReveal } from "./reveal";

/**
 * Reveals a contained background image once, on scroll into view, with a
 * top-down clip-path wipe and a slight settle from scale(1.05).
 *
 * The observer watches the unclipped wrapper, not the image. Chrome's
 * IntersectionObserver counts the target's own clip-path, so a fully clipped
 * element measures 0% visible and the wipe would never run. The wrapper also
 * carries the caller's sizing.
 */
export function ClipReveal({
  url,
  className = "",
}: {
  url: string;
  className?: string;
}) {
  const ref = useReveal(0.2);
  return (
    <div ref={ref} aria-hidden="true" className={`clip-reveal overflow-hidden ${className}`}>
      <div style={{ backgroundImage: `url(${url})` }} className="h-full w-full bg-cover bg-center" />
    </div>
  );
}
