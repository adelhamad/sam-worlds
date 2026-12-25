// fossil-map — read a dig map: one square to dig, from a coordinate (level 1),
// arrow steps from the tent (2), compass legs (3) or legs from a landmark (4).
import { FOSSILMAP } from "../../../strings/mech/fossil-map";
import { pick, randInt, shuffle, type RNG } from "../../rng";
import type { BuildEnv, MechBase, Mechanic, MechPuzzle } from "../types";
import {
  inside, LANDMARKS, parseSquare, sameSquare, squareName, walk,
  type Dir, type Landmark, type LandmarkKind, type Leg, type Square,
} from "./grid";

export interface FossilMapPayload extends MechBase {
  tour: "fossil-map";
  /** The map is size × size squares. */
  size: number;
  /** Level 1 only: the coordinate to find, as Pogo says it ("C4"). */
  square?: string;
  /** Levels 2–4: the landmark to start from, and the walk. */
  from?: LandmarkKind;
  legs?: Leg[];
  landmarks: Landmark[];
}

type Puzzle = MechPuzzle<FossilMapPayload>;

const TRIES = 300;
const SIDEWAYS: Dir[] = ["e", "w"];
const UPDOWN: Dir[] = ["n", "s"];

const isSideways = (dir: Dir) => dir === "e" || dir === "w";
const distance = (a: Square, b: Square) => Math.abs(a.col - b.col) + Math.abs(a.row - b.row);

/** Follow the payload alone to the square to dig (null = the payload makes no sense). */
export function solveMap(payload: FossilMapPayload): Square | null {
  if (payload.square) return parseSquare(payload.square);
  const start = payload.landmarks.find((mark) => mark.kind === payload.from);
  if (!start || !payload.legs?.length) return null;
  return walk(start, payload.legs).at(-1) ?? null;
}

function buildCoordinate({ level, difficulty, easier, rng }: BuildEnv): Puzzle {
  const size = easier || difficulty < 0.35 ? 5 : 6;
  const name = squareName({ col: randInt(rng, 0, size - 1), row: randInt(rng, 0, size - 1) });
  return {
    prompt: FOSSILMAP.prompt.coordinate(name),
    payload: { tour: "fossil-map", level, size, square: name, landmarks: [] },
    answer: name, key: name, hint: FOSSILMAP.hint.coordinate,
  };
}

interface Shape {
  size: number;
  legs: number;
  longest: number;
  /** Only right and up: the gentlest walks. */
  forward: boolean;
  /** The goal must be at least this far from the start. */
  apart: number;
  /** At least this many steps in all, so counting matters. */
  steps: number;
}

function shapeOf({ level, difficulty, easier }: BuildEnv): Shape {
  if (level <= 2) {
    const gentle = easier || difficulty < 0.35;
    return { size: gentle ? 5 : 6, legs: 2, longest: easier ? 3 : 4, forward: gentle, apart: 2, steps: gentle ? 3 : 4 };
  }
  return { size: 6, legs: easier ? 2 : 3, longest: easier || difficulty < 0.4 ? 3 : 4, forward: false, apart: 2, steps: easier ? 3 : 5 };
}

function randomLegs(rng: RNG, shape: Shape): Leg[] {
  let sideways = rng() < 0.5;
  return Array.from({ length: shape.legs }, () => {
    const axis = sideways ? SIDEWAYS : UPDOWN;
    sideways = !sideways;
    return { dir: shape.forward ? axis[0] : pick(rng, axis), n: randInt(rng, 1, shape.longest) };
  });
}

function randomWalk(rng: RNG, shape: Shape): { start: Square; legs: Leg[] } {
  for (let i = 0; i < TRIES; i++) {
    const start = { col: randInt(rng, 0, shape.size - 1), row: randInt(rng, 0, shape.size - 1) };
    const legs = randomLegs(rng, shape);
    const steps = walk(start, legs);
    if (steps.length >= shape.steps && steps.every((step) => inside(step, shape.size)) && distance(start, steps[steps.length - 1]) >= shape.apart) return { start, legs };
  }
  return { start: { col: 0, row: 0 }, legs: [{ dir: "e", n: 3 }, { dir: "n", n: 2 }] };
}

function hintOf(level: number, from: LandmarkKind): string {
  if (level === 2) return FOSSILMAP.hint.steps;
  return level === 3 ? FOSSILMAP.hint.compass : FOSSILMAP.hint.landmark(from);
}

function buildWalk(env: BuildEnv): Puzzle {
  const { level, rng } = env;
  const shape = shapeOf(env);
  const { start, legs } = randomWalk(rng, shape);
  const steps = walk(start, legs);
  const from: LandmarkKind = level >= 4 ? pick(rng, LANDMARKS) : "tent";
  const landmarks: Landmark[] = [{ kind: from, ...start }];
  if (level >= 4) {
    // The others stand off the path, never on the square to dig.
    const free = shuffle(rng, Array.from({ length: shape.size ** 2 }, (_, i) => ({ col: i % shape.size, row: Math.floor(i / shape.size) })))
      .filter((sq) => !sameSquare(sq, start) && !steps.some((step) => sameSquare(step, sq)));
    LANDMARKS.filter((kind) => kind !== from).forEach((kind, i) => landmarks.push({ kind, ...free[i] }));
  }
  const words = level === 2 ? FOSSILMAP.arrows : FOSSILMAP.compass;
  return {
    prompt: FOSSILMAP.prompt.walk(from, legs.map(({ dir, n }) => `${n} ${words[dir]}`)),
    payload: { tour: "fossil-map", level, size: shape.size, from, legs, landmarks },
    answer: squareName(steps[steps.length - 1]),
    key: `${from}${squareName(start)}:${legs.map(({ dir, n }) => dir + n).join("")}`,
    hint: hintOf(level, from),
  };
}

function checkWalk({ payload }: Puzzle): string[] {
  const problems: string[] = [];
  const { legs = [], landmarks, size, from, level } = payload;
  const start = landmarks.find((mark) => mark.kind === from);
  if (!start) return ["no landmark to start from"];
  const steps = walk(start, legs);
  if (landmarks.length !== (level >= 4 ? LANDMARKS.length : 1)) problems.push(`${landmarks.length} landmarks`);
  if (new Set(landmarks.map((mark) => mark.kind)).size !== landmarks.length) problems.push("the same landmark twice");
  if (new Set(landmarks.map(squareName)).size !== landmarks.length) problems.push("two landmarks on one square");
  if (landmarks.some((mark) => !inside(mark, size))) problems.push("a landmark off the map");
  if (steps.some((step) => !inside(step, size))) problems.push("the walk leaves the map");
  if (steps.some((step) => landmarks.some((mark) => sameSquare(mark, step)))) problems.push("the walk crosses a landmark");
  if (legs.length < 2 || legs.length > (level === 2 ? 2 : 3)) problems.push(`${legs.length} legs`);
  if (legs.some(({ n }) => n < 1 || n > 4)) problems.push("a leg of a strange length");
  if (legs.some((leg, i) => i > 0 && isSideways(leg.dir) === isSideways(legs[i - 1].dir))) problems.push("two legs in one line");
  return problems;
}

export const fossilMap: Mechanic<FossilMapPayload> = {
  id: "fossil-map",
  selfSubmit: false,
  build: (env) => (env.level <= 1 ? buildCoordinate(env) : buildWalk(env)),
  check: (puzzle, level) => {
    const { payload, answer } = puzzle;
    const goal = solveMap(payload);
    const problems = (level === 1) === Boolean(payload.square) ? [] : ["the wrong kind of directions for this level"];
    if (!goal || !inside(goal, payload.size)) return [...problems, "no square to dig"];
    if (squareName(goal) !== answer) problems.push(`answer ${answer}, but the directions lead to ${squareName(goal)}`);
    if (payload.size < 5 || payload.size > 6) problems.push(`size ${payload.size}`);
    return payload.square ? problems : [...problems, ...checkWalk(puzzle)];
  },
};
