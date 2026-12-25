// The Pogo courses' shared sound set — designed Web Audio sounds in the same
// pentatonic, never-harsh family as `sfx` in audio.ts. Same mixer and mute flag;
// nothing plays until `unlockAudio()` has run from a user gesture.
import { tone } from "./audio";
import { cue } from "./synth/cue";
import { glide, strike, swish, thump } from "./synth/voices";

// Building blocks for one-off sounds in the widgets.
export { glide, swish } from "./synth/voices";

// C major pentatonic, three octaves.
const N = {
  E4: 329.63, G4: 392, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093,
};
const LADDER = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];

/** A soft toy trumpet note. */
function horn(freq: number, at: number, dur: number, gain = 0.05): void {
  glide(freq, freq, at, dur, { gain, type: "sawtooth", attack: 0.03, cut: Math.min(3200, freq * 4), hold: 0.5 });
  tone(freq, at, dur, gain * 0.9);
}

/** The crowning fanfare, `at` seconds from now. */
function fanfare(at: number): void {
  horn(N.G4, at, 0.12);
  horn(N.G4, at + 0.12, 0.1);
  horn(N.C5, at + 0.22, 0.65, 0.055);
  horn(N.E5, at + 0.22, 0.65, 0.045);
  horn(N.G5, at + 0.22, 0.65, 0.04);
  thump(at + 0.22, 0.12, 131, 98, 0.4);
  [N.C6, N.E6, N.G6].forEach((f, i) => strike("glass", f, at + 0.3 + i * 0.06, 0.05, 1.4));
}

export const tourSfx = {
  /** Tile picked up / selected. */
  pop(): void {
    cue("pop", { wet: 0.05, vary: 30 }, () => {
      glide(540, 920, 0, 0.07, { gain: 0.075 });
      strike("wood", 480, 0, 0.03, 0.4);
    });
  },
  /** Tile lands in a slot; a wooden piece is set down. */
  place(): void {
    cue("place", { vary: 45, wet: 0.08 }, () => {
      strike("wood", 330, 0, 0.17);
      strike("wood", 760, 0.004, 0.06, 0.6);
      glide(170, 95, 0, 0.1, { gain: 0.1, type: "triangle", attack: 0.004 });
      swish(0, 0.03, 0.07, 1500, 700, 0.8, 0.1);
    });
  },
  /** A wooden piece leaves the board: a light tick with a small lift. */
  lift(): void {
    cue("piece-lift", { vary: 45, wet: 0.06 }, () => {
      strike("wood", 620, 0, 0.09, 0.7);
      glide(420, 640, 0.012, 0.075, { gain: 0.045, type: "triangle" });
    });
  },
  /** A pair matched. */
  match(): void {
    cue("match", { vary: 0, wet: 0.2 }, () => {
      strike("mallet", N.E5, 0, 0.13);
      strike("mallet", N.A5, 0.08, 0.13, 1.3);
      tone(N.A5, 0.08, 0.26, 0.06);
      strike("glass", N.E6, 0.085, 0.05);
    });
  },
  /** "Almost" — a soft, curious two-note hum. Never a buzzer. */
  nudge(): void {
    cue("nudge", { gap: 0.15, max: 2, vary: 10, wet: 0.12 }, () => {
      glide(N.E4, N.E4, 0, 0.17, { gain: 0.06, attack: 0.04 });
      glide(N.G4, N.G4 * 1.02, 0.15, 0.28, { gain: 0.06, attack: 0.04 });
      glide(N.G4 * 2, N.G4 * 2, 0.15, 0.2, { gain: 0.012, type: "triangle", attack: 0.04 });
    });
  },
  /** Rising sparkle for a streak — starts higher as `level` grows. */
  combo(level: number): void {
    const start = Math.min(7, Math.max(0, Math.round(level) - 1));
    cue("combo", { vary: 0, wet: 0.24 }, () => {
      for (let i = 0; i < 3; i++) {
        tone(LADDER[start + i], i * 0.055, 0.16, 0.075);
        strike("glass", LADDER[start + i], i * 0.055, 0.03);
      }
      strike("glass", LADDER[start + 3], 0.165, 0.08, 1.2);
    });
  },
  /** Sheet slides / screen transition. */
  whoosh(): void {
    cue("whoosh", { gap: 0.1, max: 2, wet: 0.1 }, () => {
      swish(0, 0.32, 0.19, 350, 2200, 0.9, 0.45);
      swish(0.03, 0.26, 0.12, 220, 700, 0.8, 0.5);
    });
  },
  /** Passport stamp: a soft thunk, then a sparkle. */
  stamp(): void {
    cue("stamp", { gap: 0.1, vary: 0, wet: 0.18 }, () => {
      thump(0, 0.28, 170, 55, 0.18);
      strike("wood", 240, 0, 0.12);
      swish(0, 0.07, 0.12, 900, 300, 0.6, 0.1);
      strike("glass", N.E6, 0.11, 0.05);
      strike("glass", N.A6, 0.17, 0.045);
      strike("glass", N.C7, 0.23, 0.035);
    });
  },
  /** Chest opens: the latch, then a quick run up into a shimmering chord. */
  chest(): void {
    cue("chest", { gap: 0.4, max: 1, vary: 0, wet: 0.32 }, () => {
      strike("wood", 300, 0, 0.12);
      strike("metal", 1100, 0.01, 0.04, 0.5);
      swish(0, 0.26, 0.07, 500, 1800);
      [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => strike("mallet", f, 0.06 + i * 0.06, 0.11));
      for (const f of [N.C5, N.C6]) tone(f, 0.42, 0.8, 0.05);
      [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => strike("glass", f, 0.42 + i * 0.045, 0.055, 1.6));
    });
  },
  /** Pogo's hop — a little boing. */
  hop(): void {
    cue("hop", { vary: 40, wet: 0.08 }, () => {
      glide(310, 650, 0, 0.14, { gain: 0.08 });
      glide(155, 325, 0, 0.12, { gain: 0.04, type: "triangle" });
    });
  },
  /** Star Dust lands in the lesson meter: a tiny bright "ting" (softer when `small`). */
  dust(small = false): void {
    const gain = small ? 0.035 : 0.06;
    cue("dust", { vary: 0, wet: 0.26 }, () => {
      strike("glass", N.E6, 0, gain, 0.6);
      strike("glass", N.A6, 0.05, gain * 0.9, 0.8);
      if (!small) strike("glass", N.C7, 0.1, 0.03);
    });
  },
  /** Pogo pops in to cheer: a boing, then a happy climb. */
  cheer(): void {
    cue("cheer", { gap: 0.2, max: 2, vary: 0, wet: 0.24 }, () => {
      glide(260, 720, 0, 0.18, { gain: 0.08 });
      [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => {
        tone(f, 0.14 + i * 0.075, 0.2, 0.06);
        strike("mallet", f / 2, 0.14 + i * 0.075, 0.09);
      });
      strike("glass", N.G6, 0.46, 0.05, 1.3);
      strike("glass", N.C7, 0.46, 0.035, 1.3);
    });
  },
  /** Chess: a piece slides across the board on its felt and lands. */
  slide(): void {
    cue("slide", { gap: 0.06, vary: 40, wet: 0.08 }, () => {
      swish(0, 0.17, 0.11, 480, 1150, 0.8, 0.55);
      strike("wood", 310, 0.14, 0.16);
      strike("wood", 720, 0.143, 0.05, 0.6);
      glide(165, 95, 0.14, 0.1, { gain: 0.09, type: "triangle", attack: 0.004 });
    });
  },
  /** Checkers: a flat disc slides and clacks down, lower and flatter than a chess piece. */
  disc(): void {
    cue("disc", { gap: 0.06, vary: 40, wet: 0.08 }, () => {
      swish(0, 0.13, 0.11, 420, 900, 0.8, 0.55);
      strike("wood", 235, 0.11, 0.18, 0.9);
      strike("bone", 540, 0.112, 0.06, 0.6);
    });
  },
  /** A piece is captured: two pieces knock, a soft thump, a pop. */
  capture(): void {
    cue("capture", { gap: 0.06, vary: 30, wet: 0.14 }, () => {
      strike("wood", 440, 0.1, 0.16);
      strike("wood", 290, 0.135, 0.17, 1.2);
      thump(0.1, 0.22, 180, 70, 0.18);
      swish(0.1, 0.08, 0.1, 1200, 400, 0.6, 0.12);
      glide(560, 980, 0.21, 0.08, { gain: 0.06 });
    });
  },
  /** Chess: "check!" — a small clear bell, twice, alert but friendly. */
  check(): void {
    cue("check", { gap: 0.25, max: 1, vary: 0, wet: 0.26 }, () => {
      strike("bell", N.A5, 0.12, 0.11, 0.6);
      strike("bell", N.D6, 0.25, 0.1, 0.9);
    });
  },
  /** A star collected — `nth` (1, 2, 3…) climbs the ladder. */
  star(nth = 1): void {
    const start = Math.min(6, Math.max(0, Math.round(nth) - 1) * 2 + 2);
    cue("star", { vary: 0, wet: 0.28 }, () => {
      strike("glass", LADDER[start], 0.14, 0.09, 0.7);
      strike("glass", LADDER[start + 2], 0.2, 0.09, 0.8);
      strike("glass", LADDER[start + 4], 0.26, 0.065, 1.2);
      strike("mallet", LADDER[start] / 2, 0.14, 0.05);
    });
  },
  /** Chess: a pawn is crowned — a little fanfare. */
  crown(): void {
    cue("crown", { gap: 0.4, max: 1, vary: 0, wet: 0.26 }, () => fanfare(0.2));
  },
  /** Checkers: the second disc clacks on top, then the fanfare. */
  crownKing(): void {
    cue("crown", { gap: 0.4, max: 1, vary: 0, wet: 0.26 }, () => {
      strike("wood", 260, 0.12, 0.16);
      strike("bone", 610, 0.123, 0.08, 0.7);
      fanfare(0.26);
    });
  },
  /** A card turns over: paper air, then a soft snap. */
  flip(): void {
    cue("card", { gap: 0.05, vary: 60, wet: 0.06 }, () => {
      swish(0, 0.1, 0.24, 850, 1900, 0.8, 0.5);
      swish(0.09, 0.03, 0.2, 1500, 800, 1, 0.12);
      strike("wood", 560, 0.09, 0.05, 0.5);
    });
  },
  /** A chat bubble pops up; `mine` = Sam's own reply (rises), else the friend's (falls back). */
  chat(mine = false): void {
    const [a, b] = mine ? [430, 700] : [620, 470];
    cue("chat", { gap: 0.08, vary: 15, wet: 0.1 }, () => {
      glide(a * 0.7, a, 0, 0.06, { gain: 0.085, attack: 0.006 });
      glide(b * 0.75, b, 0.075, 0.1, { gain: 0.085, attack: 0.006 });
      strike("mallet", b, 0.08, 0.04, 0.6);
    });
  },
  /** Code Lab: Pogo hops one square — a soft wooden "tok" that climbs with `nth`. */
  step(nth = 0): void {
    const f = LADDER[Math.min(LADDER.length - 1, Math.max(0, Math.round(nth)) % 6)];
    cue("step", { vary: 0, wet: 0.1 }, () => {
      glide(f * 0.5, f * 0.62, 0, 0.09, { gain: 0.06, type: "triangle", attack: 0.006 });
      strike("mallet", f * 0.5, 0, 0.08, 0.5);
    });
  },
  /** Code Lab: a gentle "bonk" against a rock — a low boing, never a crash. */
  bonk(): void {
    cue("bonk", { gap: 0.1, wet: 0.08 }, () => {
      glide(240, 120, 0, 0.18, { gain: 0.12, type: "triangle" });
      strike("wood", 210, 0, 0.1);
      glide(520, 380, 0.05, 0.16, { gain: 0.035 });
    });
  },
  /** Code Lab: RUN pressed — a quick rising "whirr". */
  run(): void {
    cue("run", { gap: 0.1, vary: 0, wet: 0.16 }, () => {
      swish(0, 0.24, 0.055, 400, 2200);
      [N.C5, N.E5, N.G5].forEach((f, i) => strike("mallet", f, i * 0.05, 0.09, 0.8));
    });
  },
  /** Tick Tock: a clock hand passes a number — a soft wooden "tick" (`tock` = the lower partner). */
  tick(tock = false): void {
    cue("tick", { gap: 0.025, vary: 12, wet: 0.06 }, () => {
      strike("wood", tock ? 920 : 1240, 0, 0.065, 0.6);
      swish(0, 0.02, 0.03, 2800, 1900, 1.4, 0.15);
    });
  },
  /** Tick Tock: the hour changes — a small, warm two-note bell. */
  chime(): void {
    cue("chime", { gap: 0.1, max: 2, vary: 0, wet: 0.26 }, () => {
      strike("bell", N.G5, 0, 0.06, 0.8);
      strike("bell", N.E6, 0.09, 0.045, 0.8);
    });
  },
  /** Lesson complete: a proud "ta-da-daa, da-da-DAA". */
  lessonDone(): void {
    const tune: [number, number, number][] = [
      [N.C5, 0, 0.14], [N.E5, 0.12, 0.14], [N.G5, 0.24, 0.26],
      [N.A5, 0.5, 0.12], [N.G5, 0.62, 0.12], [N.C6, 0.76, 0.8],
    ];
    cue("lesson-done", { gap: 0.6, max: 1, vary: 0, wet: 0.3 }, () => {
      for (const [f, at, dur] of tune) {
        tone(f, at, dur, 0.07, "triangle");
        horn(f / 2, at, dur, 0.03);
        strike("mallet", f, at, 0.07);
      }
      thump(0, 0.12, 131, 98, 0.25);
      thump(0.76, 0.2, 131, 65, 0.45);
      swish(0.5, 0.28, 0.05, 700, 2400, 0.8, 0.9);
      tone(N.E5, 0.76, 0.7, 0.05);
      tone(N.G5, 0.76, 0.7, 0.05);
      [N.E6, N.G6, N.C7].forEach((f, i) => strike("glass", f, 0.84 + i * 0.07, 0.045, 1.5));
    });
  },
};
