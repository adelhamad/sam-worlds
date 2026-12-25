// Making a board and clues: draw friends, choose the one who hides, take clues that
// are true for them, keep the set only when it is fair (see isFair).
import { pick, shuffle, type RNG } from "../../rng";
import type { BuildEnv } from "../types";
import { fits, isFair, type Board, type Clue } from "./clues";
import { COATS, EXTRAS, HAIRS, HATS, hasTrait, makeSuspects, traitsOf, type Suspect, type Trait } from "./looks";

export type ClueKind = Clue["k"];

const ALL: Trait[] = [
  "hat", ...HATS.map((hat): Trait => `hat:${hat}`), ...EXTRAS,
  ...HAIRS.map((hair): Trait => `hair:${hair}`), ...COATS.map((coat): Trait => `coat:${coat}`),
];
/** Things you can count on one friend. */
const THINGS: Trait[] = ["hat", ...EXTRAS];

export interface Recipe {
  count: number;
  cols: number;
  /** One list per clue: the kinds it may be. */
  clues: ClueKind[][];
}

const DEDUCE: ClueKind[] = ["or", "two", "same"];
const PLACE: ClueKind[] = ["next", "above", "below", "row", "corner"];

export function recipeFor({ level, difficulty, easier }: Pick<BuildEnv, "level" | "difficulty" | "easier">): Recipe {
  const gentle = easier || difficulty < 0.4;
  if (level <= 1) return { count: 6, cols: 3, clues: [["has"], ["has"]] };
  if (level === 2) return { count: 8, cols: 4, clues: [["has"], ["not"], ["has"]] };
  if (level === 3) return { count: 9, cols: 3, clues: gentle ? [["or"], ["has", "not"], ["has", "not"]] : [DEDUCE, ["or", "two"], ["has", "not"]] };
  if (gentle) return { count: 9, cols: 3, clues: [["row", "next"], ["has", "not"], ["or", "has"]] };
  return { count: 12, cols: 4, clues: [["next", "above", "below"], PLACE, ["or", "two", "not", "has"]] };
}

function placeClue(rng: RNG, kind: ClueKind, board: Board, target: number): Clue {
  if (kind === "row") {
    const rows = (["top", "middle", "bottom"] as const).filter((v) => fits(board, target, { k: "row", v }));
    return { k: "row", v: rows[0] };
  }
  if (kind === "corner") return { k: "corner", yes: fits(board, target, { k: "corner", yes: true }) };
  return { k: kind as "next" | "above" | "below", a: pick(rng, ALL) };
}

/** A clue of this kind about `target` (may turn out not to be true: the caller checks). */
function draftClue(rng: RNG, kind: ClueKind, board: Board, target: number): Clue {
  const who: Suspect = board.suspects[target];
  const mine = traitsOf(who);
  const others = ALL.filter((trait) => !hasTrait(who, trait));
  switch (kind) {
    case "has": return { k: "has", a: pick(rng, mine) };
    case "not": return { k: "not", a: pick(rng, others) };
    // Exactly one side is true, so "or" and "either … or" mean the same friend.
    case "or": { const [a, b] = shuffle(rng, [pick(rng, mine), pick(rng, others)]); return { k: "or", a, b }; }
    case "two": return { k: "two", of: shuffle(rng, THINGS).slice(0, 3) as [Trait, Trait, Trait] };
    case "same": return { k: "same", f: pick(rng, ["hair", "coat"] as const) };
    default: return placeClue(rng, kind, board, target);
  }
}

/** "a hat or a top hat" says nothing: both sides must be about different things. */
function sensible(clue: Clue): boolean {
  if (clue.k !== "or") return true;
  const hats = [clue.a, clue.b].filter((trait) => trait.startsWith("hat"));
  return clue.a !== clue.b && !(hats.length === 2 && hats.includes("hat"));
}

const BOARDS = 4000;
const CLUE_SETS = 24;

export function buildCase(env: BuildEnv): Board & { clues: Clue[]; target: number } {
  const recipe = recipeFor(env);
  for (let i = 0; i < BOARDS; i++) {
    const board: Board = { suspects: makeSuspects(env.rng, recipe.count), cols: recipe.cols };
    for (let j = 0; j < CLUE_SETS; j++) {
      const target = Math.floor(env.rng() * recipe.count);
      const clues = recipe.clues.map((kinds) => draftClue(env.rng, pick(env.rng, kinds), board, target));
      if (clues.every(sensible) && isFair(board, clues, target)) return { ...board, clues: shuffle(env.rng, clues), target };
    }
  }
  throw new Error(`spy-suspect: no fair board at level ${env.level}`);
}
