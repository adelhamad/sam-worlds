// Sounds of the flat puzzles (parts, path, support, doctor). Taps unlock Web
// Audio first: a puzzle can be the first thing touched in a session.
import { unlockAudio } from "../../../../engine/feedback/audio";
import { cue } from "../../../../engine/feedback/synth/cue";
import { glide, strike, swish, thump } from "../../../../engine/feedback/synth/voices";
import { tourSfx } from "../../../../engine/feedback/tourSfx";

const tapped = (play: () => void) => (): void => {
  unlockAudio();
  play();
};

export const flatSound = {
  pop: tapped(() => tourSfx.pop()),
  nudge: tapped(() => tourSfx.nudge()),
  /** A machine part locks into its place. */
  clunk: tapped(() => cue("pl-clunk", { vary: 30, wet: 0.1 }, () => {
    thump(0, 0.16, 190, 80, 0.14);
    strike("metal", 520, 0.004, 0.05, 0.4);
    strike("wood", 300, 0, 0.14);
    strike("metal", 880, 0.07, 0.03, 0.3);
  })),
  /** One more bit of warm plastic: a soft squeeze that climbs a little. */
  bead: (nth: number): void => {
    unlockAudio();
    const f = 250 + Math.min(18, nth) * 16;
    cue("pl-bead", { gap: 0.03, vary: 10, wet: 0.04 }, () => {
      glide(f, f * 1.35, 0, 0.08, { gain: 0.05, type: "triangle", attack: 0.008 });
      swish(0, 0.06, 0.03, 700, 1300, 0.9, 0.4);
    });
  },
  unbead: tapped(() => cue("pl-unbead", { vary: 10, wet: 0.04 }, () => glide(420, 260, 0, 0.09, { gain: 0.05, type: "triangle" }))),
  /** A knob clicks to its next place. */
  knob: tapped(() => cue("pl-knob", { vary: 20, wet: 0.05 }, () => {
    strike("metal", 760, 0, 0.05, 0.3);
    strike("wood", 420, 0.005, 0.12, 0.5);
  })),
  /** A post grows under a block. */
  grow: tapped(() => cue("pl-grow", { vary: 20, wet: 0.08 }, () => {
    glide(220, 560, 0, 0.16, { gain: 0.07, type: "triangle" });
    strike("wood", 520, 0.15, 0.1, 0.6);
  })),
  /** The motors hum while something prints. */
  motor: (seconds: number): void => cue("pl-motor", { gap: 0.4, max: 1, vary: 0, wet: 0.05 }, () => {
    const steps = Math.round(seconds / 0.3);
    for (let i = 0; i < steps; i++) {
      const f = i % 2 ? 196 : 233;
      glide(f, f * 1.12, i * 0.3, 0.27, { gain: 0.018, type: "triangle", attack: 0.05, hold: 0.6 });
    }
  }),
  /** Helper posts break away. */
  snap: (): void => cue("pl-snap", { gap: 0.03, max: 4, vary: 80, wet: 0.08 }, () => {
    strike("bone", 900, 0, 0.1, 0.4);
    swish(0, 0.04, 0.09, 2400, 1200, 0.9, 0.1);
  }),
  done: (): void => tourSfx.star(2),
};
