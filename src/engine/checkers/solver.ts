// Finds the FEWEST moves that finish a mission, by breadth-first search over
// the judge's own simulator — so a puzzle's budget and the verdict the widget
// reports can never disagree. A "move" is a whole turn: one step, or a jump and
// every jump the same checker must make after it.
import type { Question } from "../generators/types";
import { checkersQuestion, fingerprint } from "./boards";
import { MISSION_DONE, missionApply, missionDestinations, missionStart, type MissionState } from "./judge";
import type { MissionPayload, Step } from "./types";

/** A mission before its budget is known. */
export type MissionBase = Omit<MissionPayload, "budget" | "solution">;

interface Node {
  state: MissionState;
  path: Step[][];
}

/** Turns explored per search before it gives up (boards are tiny; this is a safety net). */
const NODE_LIMIT = 20000;

function stateKey(state: MissionState): string {
  return `${fingerprint(state.board)}|${state.starsLeft.join(",")}|${state.targetsLeft.join(",")}`;
}

function stepsFrom(probe: MissionPayload, state: MissionState): Step[] {
  return state.board.pieces
    .filter((piece) => piece.side === "w")
    .flatMap((piece) => missionDestinations(probe, state, piece.sq).map((to) => ({ from: piece.sq, to })));
}

export interface Turn {
  steps: Step[];
  state: MissionState;
}

/** Every whole move from `state` (chains of jumps followed to their end). */
export function turnsFrom(probe: MissionPayload, state: MissionState): Turn[] {
  const out: Turn[] = [];
  const walk = (now: MissionState, steps: Step[]) => {
    for (const step of stepsFrom(probe, now)) {
      const next = missionApply(probe, now, step);
      const trail = [...steps, step];
      if (next.chain !== null) walk(next, trail);
      else out.push({ steps: trail, state: next });
    }
  };
  walk(state, []);
  return out;
}

/** One shortest winning line of at most `maxDepth` moves, or null. */
export function solveMission(base: MissionBase, maxDepth: number): Step[][] | null {
  const probe: MissionPayload = { ...base, budget: maxDepth, solution: [] };
  const start = missionStart(probe);
  let frontier: Node[] = [{ state: start, path: [] }];
  const seen = new Set([stateKey(start)]);
  let explored = 0;
  for (let depth = 0; depth < maxDepth; depth++) {
    const next: Node[] = [];
    for (const node of frontier) {
      for (const turn of turnsFrom(probe, node.state)) {
        const path = [...node.path, turn.steps];
        if (turn.state.won) return path;
        const key = stateKey(turn.state);
        if (seen.has(key)) continue;
        seen.add(key);
        if (++explored > NODE_LIMIT) return null;
        next.push({ state: turn.state, path });
      }
    }
    frontier = next;
  }
  return null;
}

/** A finished mission question: the budget is the length of its shortest solution. */
export function missionQuestion(prompt: string, hint: string, base: MissionBase, solution: Step[][]): Question {
  const payload: MissionPayload = { ...base, budget: solution.length, solution };
  const print = `${fingerprint(base.board)}*${base.stars.join(".")}x${base.targets.join(".")}${base.mustJump ? "!" : ""}`;
  return checkersQuestion(prompt, MISSION_DONE, hint, payload, print);
}
