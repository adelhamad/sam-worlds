// spy-suspect — a deduction board: Pogo's friend is playing hide and seek among
// 6–12 drawn friends. Clues say who it is; the child folds down everyone who does
// not fit until one is left standing. The answer is the card left.
import { SPYSUSPECT } from "../../../strings/mech/spy-suspect";
import type { MechBase, Mechanic, MechPuzzle } from "../types";
import { buildCase } from "./build";
import { everyClueNeeded, isPlace, solve, usesNeighbours, type Board, type Clue } from "./clues";
import { lookCode } from "./looks";

export interface SpySuspectPayload extends MechBase, Board {
  tour: "spy-suspect";
  clues: Clue[];
}

/** The one card still standing, or null while there are more (or none). */
export function suspectAnswer(standing: number[]): string | null {
  return standing.length === 1 ? `card-${standing[0] + 1}` : null;
}

function hintFor(level: number, clues: Clue[]): string {
  if (clues.some(usesNeighbours)) return SPYSUSPECT.hintNeighbours;
  if (clues.some((clue) => clue.k === "two")) return SPYSUSPECT.hintTwo;
  if (clues.some((clue) => clue.k === "or")) return SPYSUSPECT.hintOr;
  return level === 1 ? SPYSUSPECT.hintFirst : SPYSUSPECT.hintNot;
}

const SIZES: Record<number, number[]> = { 1: [6], 2: [8], 3: [9], 4: [9, 12] };

function checkShape(level: number, { suspects, clues, cols }: SpySuspectPayload): string[] {
  const kinds = clues.map((clue) => clue.k);
  const problems: string[] = [];
  if (!SIZES[level].includes(suspects.length)) problems.push(`${suspects.length} friends`);
  if (suspects.length % cols !== 0) problems.push("the last row is not full");
  if (clues.length !== (level === 1 ? 2 : 3)) problems.push(`${clues.length} clues`);
  if (level === 1 && kinds.some((k) => k !== "has")) problems.push("level 1 only says what the friend has");
  if (level === 2 && kinds.filter((k) => k === "not").length !== 1) problems.push("level 2 needs exactly one NOT");
  if (level === 3 && !kinds.some((k) => ["or", "two", "same"].includes(k))) problems.push("level 3 needs a thinking clue");
  if (level === 4 && !clues.some(isPlace)) problems.push("level 4 needs a place clue");
  return problems;
}

function check(puzzle: MechPuzzle<SpySuspectPayload>, level: number): string[] {
  const { payload, answer } = puzzle;
  const { suspects, clues } = payload;
  const problems = checkShape(level, payload);
  // Re-solved from the payload alone, reading the places both ways.
  for (const wide of [false, true]) {
    const found = solve(payload, clues, wide);
    if (suspectAnswer(found) !== answer) problems.push(`clues${wide ? " (wide)" : ""} leave ${found.length} friends, answer ${answer}`);
  }
  if (!everyClueNeeded(payload, clues)) problems.push("a clue is not needed");
  if (new Set(suspects.map(lookCode)).size !== suspects.length) problems.push("two friends look the same");
  for (const text of clues.map(SPYSUSPECT.clue)) if (text.split(" ").length > 7) problems.push(`clue over 7 words: "${text}"`);
  if (!payload.guessable) problems.push("must be guessable");
  return problems;
}

export const spySuspect: Mechanic<SpySuspectPayload> = {
  id: "spy-suspect",
  selfSubmit: false,
  build: (env) => {
    const { suspects, cols, clues, target } = buildCase(env);
    return {
      prompt: SPYSUSPECT.prompt,
      payload: { tour: "spy-suspect", level: env.level, guessable: true, suspects, cols, clues },
      answer: suspectAnswer([target])!,
      key: `${suspects.map(lookCode).join(".")}|${clues.map(SPYSUSPECT.clue).join("|")}`,
      hint: hintFor(env.level, clues),
    };
  },
  check,
};
