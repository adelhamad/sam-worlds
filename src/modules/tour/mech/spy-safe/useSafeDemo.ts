// The opening demo as a little film: an old try, one thought per digit, the dial
// turns, the door opens; then the next scene. A touch hands the dials to the child.
import { useEffect, useState } from "react";
import { marksFor, safeAnswer, type SafeClues } from "../../../../engine/mech/spy-safe/clues";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { SPYSAFE } from "../../../../strings/mech/spy-safe";
import { clickSound, codeAt, turned } from "./dials";

interface Beat {
  say: string;
  /** Digit of the old try it is about. */
  lit: number;
  dial: number;
  by: number;
}

interface Scene {
  clues: SafeClues;
  code: number[];
  start: number[];
  beats: Beat[];
}

const DIGITS = [1, 2, 3];

const scene = (tried: number[], code: number[], start: number[], beats: Beat[]): Scene => (
  { clues: { dials: 2, digits: DIGITS, tries: [{ digits: tried, marks: marksFor(tried, code) }], facts: [] }, code, start, beats }
);

const SCENES: Scene[] = [
  scene([2, 3], [2, 1], [0, 2], [
    { say: SPYSAFE.demo.greenStays(2), lit: 0, dial: 0, by: 1 },
    { say: SPYSAFE.demo.greyOut(3), lit: 1, dial: 1, by: 1 },
  ]),
  scene([3, 2], [2, 3], [0, 1], [
    { say: SPYSAFE.demo.amberMoves(3), lit: 0, dial: 1, by: 1 },
    { say: SPYSAFE.demo.amberMoves(2), lit: 1, dial: 0, by: 1 },
  ]),
];

const STEP_MS = 1250;
/** Steps: 0 look, 1 + 2 the first thought and turn, 3 + 4 the second, 5 the door opens, 6 and 7 enjoy. */
const OPEN_STEP = 5;
const LAST_STEP = 7;
const IDLE_MS = 7000;
const ENJOY_MS = 2600;

interface Film {
  scene: number;
  step: number;
  /** The child's own dials; null while the film plays. */
  own: number[] | null;
}

const beatAt = (step: number) => (step >= 1 && step < OPEN_STEP ? Math.floor((step - 1) / 2) : -1);

function filmTurns({ start, beats }: Scene, step: number): number[] {
  return beats.reduce((turns, beat, i) => (step >= 2 + i * 2 ? turned(turns, beat.dial, beat.by) : turns), start);
}

export function useSafeDemo(onPlay: () => void) {
  const [film, setFilm] = useState<Film>({ scene: 0, step: 0, own: null });
  const now = SCENES[film.scene];
  const turns = film.own ?? filmTurns(now, film.step);
  const solved = safeAnswer(codeAt(DIGITS, turns)) === safeAnswer(now.code);
  const open = film.own ? solved : film.step >= OPEN_STEP;

  useEffect(() => {
    const childs = open ? ENJOY_MS : IDLE_MS;
    const timer = window.setTimeout(() => setFilm((f) => (
      f.own || f.step >= LAST_STEP ? { scene: (f.scene + 1) % SCENES.length, step: 0, own: null } : { ...f, step: f.step + 1 }
    )), film.own ? childs : STEP_MS);
    return () => window.clearTimeout(timer);
  }, [film, open]);

  const turn = (dial: number, by: number) => {
    if (open) return;
    const own = turned(turns, dial, by);
    const fits = safeAnswer(codeAt(DIGITS, own)) === safeAnswer(now.code);
    clickSound();
    if (fits) spySfx.unlock();
    if (fits || !film.own) onPlay();
    setFilm({ ...film, own });
  };

  const beat = film.own ? undefined : now.beats[beatAt(film.step)];
  const line = film.own ? SPYSAFE.demo.yourTurn : beat?.say ?? SPYSAFE.demo.look;
  return { clues: now.clues, turns, open, say: open ? SPYSAFE.demo.open : line, lit: beat?.lit, pressed: beat && film.step % 2 === 0 ? beat.dial : undefined, turn };
}
