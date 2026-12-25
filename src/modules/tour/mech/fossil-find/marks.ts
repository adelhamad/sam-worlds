// What the child has put on each square, and what follows from counting it.
import { useCallback, useRef, useState } from "react";
import { clueOf, lineCells, type Clues } from "../../../../engine/mech/fossil-find/logic";
import type { Joins } from "./FossilArt";

/** 0 = untouched sand, 1 = bone, 2 = "empty" pebble. */
export type Mark = 0 | 1 | 2;
export const nextMark = (mark: Mark): Mark => ((mark + 1) % 3) as Mark;

export function startMarks({ n, given }: Clues): Mark[] {
  const marks = Array<Mark>(n * n).fill(0);
  for (const [cell, bone] of given) marks[cell] = bone ? 1 : 2;
  return marks;
}

export const boneCount = (marks: Mark[]): number => marks.filter((mark) => mark === 1).length;
export const boneTotal = (clues: Clues): number => clues.rows.reduce((sum, count) => sum + count, 0);

/** Pure counting, nothing a child could not count: open, met or over. A 0 is met once its squares are ruled out. */
export function lineState(clues: Clues, marks: Mark[], line: number): "open" | "met" | "over" {
  const cells = lineCells(clues.n, line);
  const count = cells.filter((cell) => marks[cell] === 1).length;
  const clue = clueOf(clues, line);
  if (count > clue) return "over";
  if (clue === 0) return cells.every((cell) => marks[cell] === 2) ? "met" : "open";
  return count === clue ? "met" : "open";
}

export function joinsOf(n: number, marks: Mark[], cell: number): Joins {
  const col = cell % n;
  return {
    up: marks[cell - n] === 1,
    down: marks[cell + n] === 1,
    left: col > 0 && marks[cell - 1] === 1,
    right: col < n - 1 && marks[cell + 1] === 1,
  };
}

/** Marks as state, plus a ref so a fast drag always sees the newest ones. */
export function useMarks(clues: Clues) {
  const [marks, setMarks] = useState(() => startMarks(clues));
  const latest = useRef(marks);
  const reset = useCallback((next: Mark[]) => {
    latest.current = next;
    setMarks(next);
  }, []);
  const put = useCallback((cell: number, mark: Mark) => {
    reset(latest.current.map((old, i) => (i === cell ? mark : old)));
  }, [reset]);
  return { marks, latest, put, reset };
}
