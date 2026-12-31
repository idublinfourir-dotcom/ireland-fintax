import type { KeyboardEvent } from "react";

/** Where an arrow, Home or End key goes in a group of `count`. Null: not our key. */
export function nextIndex(key: string, index: number, count: number, rtl: boolean): number | null {
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const forward = key === "ArrowDown" || key === (rtl ? "ArrowLeft" : "ArrowRight");
  const back = key === "ArrowUp" || key === (rtl ? "ArrowRight" : "ArrowLeft");
  if (!forward && !back) return null;
  return (index + (forward ? 1 : -1) + count) % count;
}

/** onKeyDown for a role="radiogroup" or role="tablist" built from buttons: the
    arrows move and choose, as on native radios. Give the chosen button
    tabIndex 0 and the others -1 (the first one 0 when nothing is chosen). */
export function rovingKeys(e: KeyboardEvent<HTMLElement>) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"], [role="tab"]')].filter(
    (item) => !item.disabled,
  );
  const index = items.indexOf(e.target as HTMLButtonElement);
  if (index < 0) return;
  const next = nextIndex(e.key, index, items.length, getComputedStyle(e.currentTarget).direction === "rtl");
  if (next === null) return;
  e.preventDefault();
  items[next].focus();
  items[next].click();
}
