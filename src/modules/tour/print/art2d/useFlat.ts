// Small hooks shared by the flat puzzles.
import { useEffect, useState } from "react";
import { reducedMotion } from "../../exercises/shared";

/**
 * True once the answer was accepted: the shell locks the puzzle and the draft
 * is the answer. Only used to play the ending — the store does the judging.
 */
export function solvedNow(disabled: boolean, draft: string | null, answer: string): boolean {
  return disabled && draft === answer;
}

/** Counts 0, 1, … `steps - 1` and round again; with reduced motion it rests on `rest`. */
export function useLoop(steps: number, ms: number, rest = 0): number {
  const [at, setAt] = useState(() => (reducedMotion() ? rest : 0));
  useEffect(() => {
    if (reducedMotion() || steps < 2) return undefined;
    const id = window.setInterval(() => setAt((now) => (now + 1) % steps), ms);
    return () => window.clearInterval(id);
  }, [steps, ms]);
  return at % Math.max(1, steps);
}
