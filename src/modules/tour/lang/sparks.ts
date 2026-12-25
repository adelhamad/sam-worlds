// The little four-pointed star every spark in the language widgets is drawn
// with, and where the light between a found pair of memory cards runs.
export const STAR = "M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6 Z";

/** Where a found pair sits on the table: centre to centre, px. */
export interface PairLink { x1: number; y1: number; x2: number; y2: number }

/** The centres of two cards, measured when the pair is found. */
export function linkBetween(a: HTMLElement | null, b: HTMLElement | null): PairLink | null {
  if (!a || !b) return null;
  const at = (el: HTMLElement) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2];
  const [x1, y1] = at(a);
  const [x2, y2] = at(b);
  return { x1, y1, x2, y2 };
}
