// Fossil Hunters sound set (synthesised; respects the global mute). Names are the
// contract the widgets call; every sound is short, warm and never harsh.
import { tourSfx } from "./tourSfx";

export const fossilSfx = {
  /** A spade scoops sand (mark a square, dig). */
  scoop: (): void => tourSfx.slide(),
  /** One brush stroke over sand (called often while rubbing: keep it tiny; self-throttled). */
  brush: (): void => tourSfx.pop(),
  /** A spade taps something hard: a bone is there! */
  clink: (): void => tourSfx.place(),
  /** A bone picked up. */
  lift: (): void => tourSfx.pop(),
  /** A bone clicks into its place; climbs with `nth`. */
  snap: (nth = 1): void => tourSfx.star(nth),
  /** It does not fit there: a soft wooden "tok". */
  misfit: (): void => tourSfx.nudge(),
  /** A heavy dinosaur footstep; `nth` alternates left and right. */
  stomp: (_nth = 0): void => tourSfx.capture(),
  /** The tape measure pulled one notch. */
  notch: (): void => tourSfx.pop(),
  /** A fossil is uncovered / a skeleton is finished. */
  reveal: (): void => tourSfx.chest(),
  /** A small friendly dinosaur roar. */
  roar: (): void => tourSfx.cheer(),
};
