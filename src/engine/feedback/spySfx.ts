// Spy School sound set (synthesised; respects the global mute). Names are the
// contract the widgets call; cool and gadgety, never harsh or scary.
// The palette: small machined clicks, a warm laser, plucked bass, glass.
import { cue } from "./synth/cue";
import { glide, note, pluck, strike, swish, thump } from "./synth/voices";

// D minor pentatonic: a little secretive, never sour.
const D = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99, 880, 1046.5, 1174.66, 1396.91];
const rung = (nth: number): number => D[Math.min(D.length - 1, Math.max(0, Math.round(nth)))];

/** Tiptoe: left, right, left, right on two low strings, with a small turn. */
const TOES = [146.83, 220, 174.61, 220];

export const spySfx = {
  /** A gadget key or tile pressed; climbs with `nth`. */
  key(nth = 0): void {
    cue("key", { vary: 0, wet: 0.08 }, () => {
      strike("metal", 1500, 0, 0.05, 0.35);
      glide(rung(nth + 3), rung(nth + 3), 0.006, 0.12, { gain: 0.075, type: "triangle", attack: 0.006 });
    });
  },
  /** Something taken back. */
  undo(): void {
    cue("undo", { wet: 0.08 }, () => {
      glide(620, 290, 0, 0.15, { gain: 0.075, type: "triangle", attack: 0.02 });
      strike("metal", 980, 0.12, 0.05, 0.4);
    });
  },
  /** A mirror turns. */
  turn(): void {
    cue("turn", { gap: 0.06, wet: 0.1 }, () => {
      swish(0, 0.13, 0.08, 900, 1700, 2.2, 0.5);
      glide(300, 420, 0, 0.12, { gain: 0.03, type: "sawtooth", attack: 0.03, cut: 1100 });
      strike("metal", 1240, 0.115, 0.1, 0.55);
      strike("wood", 430, 0.115, 0.08, 0.7);
    });
  },
  /** The laser switches on. */
  laser(): void {
    cue("laser", { gap: 0.15, max: 1, vary: 0, wet: 0.16 }, () => {
      strike("metal", 900, 0, 0.09, 0.4);
      // Two slightly different saws make a slow shimmer inside the hum.
      for (const f of [146.83, 147.9]) {
        glide(f * 0.5, f, 0.02, 0.85, { gain: 0.075, type: "sawtooth", attack: 0.14, cut: 1500, hold: 0.45 });
      }
      glide(293.66, 587.33, 0.02, 0.5, { gain: 0.045, attack: 0.16, vib: [9, 0.012] });
      glide(880, 880, 0.3, 0.45, { gain: 0.018, attack: 0.12, vib: [9, 0.01] });
    });
  },
  /** The beam bounces off the nth mirror. */
  reflect(nth = 1): void {
    const f = rung(nth + 3);
    cue("reflect", { gap: 0.03, max: 4, vary: 0, wet: 0.28 }, () => {
      glide(f * 1.7, f, 0, 0.09, { gain: 0.06, type: "triangle", attack: 0.004 });
      strike("glass", f, 0.02, 0.12, 0.8);
      note(f / 2, 0.02, 0.2, 0.04);
    });
  },
  /** The beam lights a gem. */
  gem(nth = 1): void {
    const start = Math.min(4, Math.max(0, Math.round(nth) - 1)) + 3;
    cue("gem", { gap: 0.03, vary: 0, wet: 0.34 }, () => {
      [0, 2, 4].forEach((step, i) => strike("glass", rung(start + step), i * 0.055, 0.1, 1.3));
      strike("bell", rung(start + 4), 0.17, 0.035);
    });
  },
  /** The beam fades into a wall. */
  fizzle(): void {
    cue("fizzle", { gap: 0.1, wet: 0.1 }, () => {
      swish(0, 0.3, 0.15, 2100, 420, 1, 0.12);
      glide(440, 165, 0, 0.26, { gain: 0.06, type: "triangle", attack: 0.02 });
    });
  },
  /** One click of a safe dial or a code wheel. */
  click(): void {
    cue("click", { gap: 0.025, vary: 45, wet: 0.06 }, () => {
      strike("metal", 1320, 0, 0.09, 0.3);
      strike("wood", 520, 0.002, 0.1, 0.45);
    });
  },
  /** The safe opens. */
  unlock(): void {
    cue("unlock", { gap: 0.5, max: 1, vary: 0, wet: 0.3 }, () => {
      // Three tumblers drop...
      [620, 700, 790].forEach((f, i) => {
        strike("metal", f * 1.7, i * 0.1, 0.09, 0.5);
        strike("wood", f / 2, i * 0.1, 0.12, 0.6);
      });
      // ...the bolt slides home with a heavy clunk...
      thump(0.36, 0.38, 125, 50, 0.3);
      strike("metal", 233, 0.36, 0.16, 1.7);
      strike("metal", 349, 0.375, 0.08, 1.4);
      swish(0.36, 0.06, 0.2, 900, 350, 0.8, 0.08);
      // ...the thick door swings on oiled hinges, and the treasure shines.
      swish(0.5, 0.55, 0.13, 240, 620, 0.8, 0.5);
      [587.33, 698.46, 880, 1174.66, 1318.51].forEach((f, i) => strike("glass", f, 0.82 + i * 0.065, 0.075, 1.6));
      strike("bell", 880, 1.14, 0.05, 1.1);
    });
  },
  /** A card turned over (a suspect ruled out, a clue read). */
  flip(): void {
    cue("flip", { gap: 0.05, vary: 60, wet: 0.06 }, () => {
      swish(0, 0.09, 0.2, 1100, 2500, 0.9, 0.5);
      swish(0.085, 0.035, 0.24, 1700, 900, 1.1, 0.1);
      strike("wood", 640, 0.085, 0.06, 0.5);
    });
  },
  /** A tiptoe step; alternates with `nth`. */
  tiptoe(nth = 0): void {
    cue("tiptoe", { gap: 0.05, max: 4, vary: 8, wet: 0.16 }, () => {
      pluck(TOES[Math.abs(Math.round(nth)) % TOES.length], 0, 0.34);
      strike("wood", 330, 0, 0.035, 0.6);
    });
  },
  /** Stepped into the light: a comic "eep". */
  spotted(): void {
    cue("spotted", { gap: 0.3, max: 1, vary: 40, wet: 0.14 }, () => {
      glide(620, 1180, 0, 0.2, { gain: 0.09, type: "triangle", attack: 0.015, vib: [24, 0.05], hold: 0.5 });
      pluck(196, 0.23, 0.3);
      pluck(146.83, 0.35, 0.32);
    });
  },
  /** A camera shutter (a scene is memorised, a spy is found). */
  shutter(): void {
    cue("shutter", { gap: 0.1, wet: 0.08 }, () => {
      swish(0, 0.03, 0.3, 2300, 1300, 1, 0.1);
      strike("metal", 1050, 0, 0.09, 0.35);
      swish(0.075, 0.045, 0.24, 1500, 800, 1, 0.1);
      strike("wood", 480, 0.075, 0.12, 0.6);
      swish(0.13, 0.16, 0.05, 900, 1500, 2.5, 0.4);
    });
  },
  /** Mission done: a cool little spy riff (our own tune). */
  success(): void {
    const beat = 0.15;
    cue("success", { gap: 0.6, max: 1, vary: 0, wet: 0.24 }, () => {
      // Walking bass, finger snaps on the off-beats, a vibraphone line on top.
      const bass: [number, number][] = [[146.83, 0], [220, 2], [196, 3], [174.61, 4], [130.81, 6], [146.83, 8]];
      for (const [f, at] of bass) pluck(f, at * beat, 0.32);
      for (const at of [2, 6]) {
        swish(at * beat, 0.05, 0.3, 1750, 1300, 2.4, 0.08);
        strike("wood", 900, at * beat, 0.05, 0.5);
      }
      const line: [number, number][] = [[698.46, 0], [587.33, 1.5], [783.99, 3], [659.25, 4.5], [880, 6]];
      for (const [f, at] of line) strike("mallet", f, at * beat, 0.14, 1.1);
      // Last chord: D minor with a sixth and a ninth, cool instead of grand.
      for (const f of [349.23, 493.88, 659.25, 880]) strike("glass", f, 8 * beat, 0.07, 1.7);
    });
  },
};
