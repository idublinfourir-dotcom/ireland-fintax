"use client";

import { useEffect } from "react";

/* A focused number input steps its value on the mouse wheel. Blurring it as
   the wheel turns keeps what was typed and lets the page scroll. */
export function NumberWheelGuard() {
  useEffect(() => {
    const blur = ({ target }: WheelEvent) => {
      if (target instanceof HTMLInputElement && target.type === "number") target.blur();
    };
    document.addEventListener("wheel", blur, { passive: true });
    return () => document.removeEventListener("wheel", blur);
  }, []);
  return null;
}
