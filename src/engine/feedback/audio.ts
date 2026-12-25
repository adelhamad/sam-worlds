// Pentatonic feedback chimes — can't sound wrong. Fully offline Web Audio.
// Everything plays through the shared mixer in ./synth (limiter, soft room).
import { cue } from "./synth/cue";
import { note, strike } from "./synth/voices";

export { audioCtx, isMuted, setMuted, unlockAudio } from "./synth/context";

// C major pentatonic
const P = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5 };

/** One soft note, `at` seconds from now. */
export const tone = note;

const up = [P.C5, P.D5, P.E5, P.G5, P.A5, P.C6];

/** Play an arbitrary pitch (piano keys, melodies). Respects mute. */
export function playPitch(freq: number, dur = 0.45, at = 0): void {
  tone(freq, at, dur, 0.14, "triangle");
  tone(freq * 2, at, dur * 0.6, 0.04, "sine");
}

export const sfx = {
  tap(): void {
    cue("tap", { wet: 0.05 }, () => tone(P.G5, 0, 0.08, 0.05, "triangle"));
  },
  correct(): void {
    const i = Math.floor(Math.random() * 4); // cosmetic
    cue("correct", { vary: 0 }, () => {
      tone(up[i], 0, 0.18);
      tone(up[i + 2], 0.09, 0.25);
    });
  },
  wrong(): void {
    // gentle, never punishing
    cue("soft-low", {}, () => tone(220, 0, 0.18, 0.06, "triangle"));
  },
  earn(): void {
    cue("earn", { vary: 0 }, () => {
      tone(P.E5, 0, 0.1, 0.08);
      tone(P.A5, 0.07, 0.1, 0.08);
      tone(P.C6, 0.14, 0.2, 0.1);
    });
  },
  stageComplete(): void {
    cue("stage", { vary: 0, wet: 0.2, max: 1 }, () => {
      [P.C5, P.E5, P.G5, P.C6, P.G5, P.C6].forEach((f, i) => tone(f, i * 0.12, 0.3, 0.12));
    });
  },
  badge(): void {
    cue("badge", { vary: 0, wet: 0.22, max: 1 }, () => {
      [P.C5, P.E5, P.G5, P.A5, P.C6, P.A5, P.C6, P.C6 * 1.5].forEach((f, i) => {
        tone(f, i * 0.13, 0.35, 0.12);
        strike("mallet", f / 2, i * 0.13, 0.05);
      });
      strike("bell", P.C6, 0.91, 0.05);
    });
  },
  /** Unique Perfect Run fanfare: a fast rising gliss + sparkle. */
  perfect(): void {
    cue("perfect", { vary: 0, wet: 0.25, max: 1 }, () => {
      [P.C5, P.D5, P.E5, P.G5, P.A5, P.C6].forEach((f, i) => tone(f, i * 0.07, 0.16, 0.12));
      tone(P.C6, 0.5, 0.5, 0.14);
      tone(P.C6 * 2, 0.58, 0.4, 0.06, "triangle");
      strike("bell", P.G5, 0.5, 0.05);
    });
  },
};
