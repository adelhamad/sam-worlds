/** From the start of a star's fall to the moment it hits the card (lesson-fx.css). */
export const STAR_HIT_MS = 210;
/** When star `n` (0, 1, 2) starts to fall, after the results appear. */
export function starDelay(n: number): number {
  return 1050 + n * 360;
}
