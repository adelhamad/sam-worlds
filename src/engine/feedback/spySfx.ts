// Spy School sound set (synthesised; respects the global mute). Names are the
// contract the widgets call; cool and gadgety, never harsh or scary.
import { tourSfx } from "./tourSfx";

export const spySfx = {
  /** A gadget key or tile pressed; climbs with `nth`. */
  key: (_nth = 0): void => tourSfx.pop(),
  /** Something taken back. */
  undo: (): void => tourSfx.slide(),
  /** A mirror turns. */
  turn: (): void => tourSfx.slide(),
  /** The laser switches on. */
  laser: (): void => tourSfx.run(),
  /** The beam bounces off the nth mirror. */
  reflect: (nth = 1): void => tourSfx.star(nth),
  /** The beam lights a gem. */
  gem: (nth = 1): void => tourSfx.star(nth + 1),
  /** The beam fades into a wall. */
  fizzle: (): void => tourSfx.nudge(),
  /** One click of a safe dial or a code wheel. */
  click: (): void => tourSfx.pop(),
  /** The safe opens. */
  unlock: (): void => tourSfx.chest(),
  /** A card turned over (a suspect ruled out, a clue read). */
  flip: (): void => tourSfx.slide(),
  /** A tiptoe step; alternates with `nth`. */
  tiptoe: (nth = 0): void => tourSfx.step(nth),
  /** Stepped into the light: a comic "eep". */
  spotted: (): void => tourSfx.bonk(),
  /** A camera shutter (a scene is memorised, a spy is found). */
  shutter: (): void => tourSfx.place(),
  /** Mission done: a cool little spy riff. */
  success: (): void => tourSfx.cheer(),
};
