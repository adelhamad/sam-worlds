// How a checker travels: a step glides, a jump hops right over the other
// checker. The playing (and the crown that drops in) is boardMotion.ts's job.
import type { Checker } from "../../engine/checkers/types";
import { useBoardMotion, type BoardMotion, type MovePlan, type Placed } from "../chess/boardMotion";

export interface PlacedChecker {
  key: string;
  piece: Checker;
}

function plan(size: number, was: Placed, now: Placed): MovePlan {
  const jumped = Math.abs(Math.floor(was.sq / size) - Math.floor(now.sq / size)) === 2;
  return { path: [was.sq, now.sq], ms: jumped ? 420 : 280, hop: jumped };
}

/** `wobble.n` changes to shake the checker on `wobble.sq`. */
export function useCheckerMotion(placed: PlacedChecker[], size: number, wobble: { sq: number; n: number } | null): BoardMotion {
  const flat = placed.map(({ key, piece }): Placed => ({ key, sq: piece.sq, form: piece.kind }));
  return useBoardMotion(flat, size, wobble, (was, now) => plan(size, was, now));
}
