// The opening demo's clockwork: a 3x3 dig that solves itself line by line on a
// loop. The first tap hands the spade to the child; after a rest it plays on.
import { useEffect, useState } from "react";
import { digAnswer } from "../../../../engine/mech/fossil-find";
import type { Clues } from "../../../../engine/mech/fossil-find/logic";
import { FOSSILFIND } from "../../../../strings/mech/fossil-find";
import { startMarks, useMarks, type Mark } from "./marks";

export const DEMO: Clues = { n: 3, rows: [3, 1, 1], cols: [1, 3, 1], given: [] };
const SOLVED = "111/010/010";
const EMPTY: Mark[] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
const ROW: Mark[] = [1, 1, 1, 0, 0, 0, 0, 0, 0];
const COLUMN: Mark[] = [1, 1, 1, 0, 1, 0, 0, 1, 0];
const ALL: Mark[] = [1, 1, 1, 2, 1, 2, 2, 1, 2];

interface Beat {
  marks: Mark[];
  text: string;
  ms: number;
  glow?: number;
}

const T = FOSSILFIND.demo;
const BEATS: Beat[] = [
  { marks: EMPTY, text: T.tryIt, ms: 1300 },
  { marks: EMPTY, text: T.row, ms: 1000, glow: 0 },
  { marks: ROW, text: T.row, ms: 1300, glow: 0 },
  { marks: ROW, text: T.column, ms: 1000, glow: 4 },
  { marks: COLUMN, text: T.column, ms: 1300, glow: 4 },
  { marks: ALL, text: T.rest, ms: 1700 },
  { marks: ALL, text: T.solved, ms: 2200 },
];
const SOLVED_REST = 3500;
const IDLE_REST = 9000;

export function useDigDemo() {
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(false);
  const own = useMarks(DEMO);
  const isSolved = (marks: Mark[]) => digAnswer(DEMO.n, (cell) => marks[cell] === 1) === SOLVED;
  const done = playing ? isSolved(own.marks) : beat === BEATS.length - 1;

  useEffect(() => {
    if (playing) return;
    const id = window.setTimeout(() => setBeat((beat + 1) % BEATS.length), BEATS[beat].ms);
    return () => window.clearTimeout(id);
  }, [beat, playing]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      own.reset(startMarks(DEMO));
      setBeat(0);
      setPlaying(false);
    }, done ? SOLVED_REST : IDLE_REST);
    return () => window.clearTimeout(id);
    // Every mark restarts the rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, own.marks]);

  const now = BEATS[beat];
  const ownText = done ? T.solved : T.tryIt;
  return {
    marks: playing ? own.marks : now.marks,
    glow: playing ? undefined : now.glow,
    text: playing ? ownText : now.text,
    done,
    /** The child always starts on fresh sand. */
    read: (cell: number): Mark => own.latest.current[cell],
    mark: (cell: number, mark: Mark) => {
      setPlaying(true);
      own.put(cell, mark);
    },
    solved: () => isSolved(own.latest.current),
  };
}
