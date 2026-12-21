// The checkers widgets' sound palette. Every call comes from a tap, so it also
// unlocks Web Audio (a mission can be the first thing touched in a session).
// tourSfx already respects the global mute.
import { unlockAudio } from "../../../engine/feedback/audio";
import { tourSfx } from "../../../engine/feedback/tourSfx";

function tapped(play: () => void): void {
  unlockAudio();
  play();
}

export const checkersSound = {
  /** A checker picked up, a square marked. */
  pick: (): void => tapped(tourSfx.pop),
  /** A checker steps to a new square. */
  slide: (): void => tapped(tourSfx.slide),
  /** A jump. */
  hop: (): void => tapped(tourSfx.hop),
  capture: (): void => tapped(tourSfx.capture),
  /** The nth star collected. */
  star: (nth: number): void => tapped(() => tourSfx.star(nth)),
  /** Crowned a king. */
  crown: (): void => tapped(tourSfx.crown),
  /** The mission's goal is reached. */
  win: (): void => tapped(tourSfx.match),
};
