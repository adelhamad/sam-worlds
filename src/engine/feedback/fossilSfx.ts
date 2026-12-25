// Fossil Hunters sound set (synthesised; respects the global mute). Names are the
// contract the widgets call; every sound is short, warm and never harsh.
// The palette: dry sand, hollow bone, soft wood, heavy friendly feet.
import { cue } from "./synth/cue";
import { glide, grains, pluck, strike, swish, thump } from "./synth/voices";

// Bones click into place up a C major pentatonic, one step per bone.
const BONES = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
const climb = (nth: number): number => BONES[Math.min(BONES.length - 1, Math.max(0, Math.round(nth) - 1))];

/** Brush strokes go back and forth. */
let stroke = 0;

export const fossilSfx = {
  /** A spade scoops sand (mark a square, dig). */
  scoop(): void {
    cue("scoop", { gap: 0.06, vary: 90, wet: 0.06 }, () => {
      swish(0, 0.17, 0.42, 700, 2100, 0.8, 0.35);
      glide(190, 120, 0.01, 0.11, { gain: 0.07, type: "triangle" });
      grains(6, 0.14, 0.2, 0.2, 1300, 2900);
    });
  },
  /** One brush stroke over sand (called often while rubbing: keep it tiny; self-throttled). */
  brush(): void {
    cue("brush", { gap: 0.085, max: 2, vary: 120, wet: 0.04 }, () => {
      stroke += 1;
      const [from, to] = stroke % 2 ? [1150, 2000] : [1950, 1200];
      swish(0, 0.13, 0.15, from, to, 0.7, 0.45);
    });
  },
  /** A spade taps something hard: a bone is there! */
  clink(): void {
    cue("clink", { vary: 35, wet: 0.2 }, () => {
      swish(0, 0.03, 0.14, 1800, 1200, 1, 0.1);
      strike("bone", 980, 0, 0.17);
      strike("bone", 1310, 0.075, 0.1);
      strike("metal", 1470, 0.002, 0.035, 1.6);
    });
  },
  /** A bone picked up. */
  lift(): void {
    cue("lift", { vary: 50 }, () => {
      strike("bone", 520, 0, 0.12);
      glide(330, 560, 0.01, 0.11, { gain: 0.06, type: "triangle" });
      grains(3, 0.05, 0.1, 0.09);
    });
  },
  /** A bone clicks into its place; climbs with `nth`. */
  snap(nth = 1): void {
    const f = climb(nth);
    cue("snap", { vary: 0, wet: 0.2 }, () => {
      strike("bone", 820, 0, 0.12, 0.6);
      strike("bone", 560, 0.035, 0.18);
      strike("mallet", f, 0.05, 0.16, 1.2);
      strike("mallet", f * 1.5, 0.13, 0.09, 1.2);
    });
  },
  /** It does not fit there: a soft wooden "tok". */
  misfit(): void {
    cue("misfit", { gap: 0.12, vary: 30 }, () => {
      strike("wood", 262, 0, 0.17);
      strike("wood", 220, 0.11, 0.13, 1.3);
    });
  },
  /** A heavy dinosaur footstep; `nth` alternates left and right. */
  stomp(nth = 0): void {
    const left = Math.abs(Math.round(nth)) % 2 === 1;
    cue("stomp", { gap: 0.09, max: 3, vary: 40, wet: 0.14 }, () => {
      thump(0, 0.4, left ? 118 : 136, left ? 40 : 46, 0.34);
      swish(0, 0.16, 0.34, 420, 130, 0.7, 0.06);
      grains(5, 0.07, 0.2, 0.09, 900, 2000);
    });
  },
  /** The tape measure pulled one notch. */
  notch(): void {
    cue("notch", { gap: 0.03, vary: 45, wet: 0.04 }, () => {
      strike("wood", 1150, 0, 0.09, 0.5);
      strike("metal", 860, 0.016, 0.05, 0.35);
    });
  },
  /** A fossil is uncovered / a skeleton is finished. */
  reveal(): void {
    cue("reveal", { gap: 0.5, max: 1, vary: 0, wet: 0.42 }, () => {
      // The dust falls, a deep drum and warm low strings open the hall...
      swish(0, 0.55, 0.13, 2300, 500, 0.7, 0.2);
      thump(0.1, 0.22, 100, 58, 0.5);
      for (const f of [130.81, 196, 293.66]) {
        glide(f, f, 0.1, 1.7, { gain: 0.045, type: "sawtooth", attack: 0.28, cut: 900, hold: 0.45 });
      }
      // ...and a harp runs up to a bell.
      [261.63, 392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => pluck(f, 0.22 + i * 0.075, 0.17));
      strike("bell", 1174.66, 0.72, 0.085, 1.1);
      strike("bell", 783.99, 0.72, 0.06, 1.2);
      strike("glass", 1567.98, 0.86, 0.035);
    });
  },
  /** A small friendly dinosaur roar. */
  roar(): void {
    cue("roar", { gap: 0.4, max: 1, vary: 90, wet: 0.18 }, () => {
      // A rough throat (fast wobble), a chesty octave below, breath, and a cheeky lift at the end.
      glide(150, 235, 0, 0.26, { gain: 0.15, type: "sawtooth", attack: 0.05, cut: 1500, vib: [27, 0.09], hold: 0.7 });
      glide(240, 128, 0.2, 0.52, { gain: 0.17, type: "sawtooth", attack: 0.04, cut: 1700, vib: [24, 0.13], hold: 0.45 });
      glide(120, 66, 0.18, 0.5, { gain: 0.13, type: "triangle", attack: 0.05, vib: [24, 0.1] });
      swish(0.05, 0.6, 0.13, 500, 780, 1.6, 0.35);
      glide(250, 430, 0.74, 0.15, { gain: 0.07, type: "triangle", attack: 0.03 });
    });
  },
};
