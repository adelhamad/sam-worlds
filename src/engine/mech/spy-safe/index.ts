// spy-safe — crack the safe by deduction. The note shows earlier tries with every
// digit marked (right place / other place / not in the code), at level 4 number
// facts too; exactly one code without repeated digits fits, and no clue is spare.
import { SPYSAFE } from "../../../strings/mech/spy-safe";
import { pick, shuffle, type RNG } from "../../rng";
import type { BuildEnv, MechBase, Mechanic, MechPuzzle } from "../types";
import { allCodes, hasRepeat, marksFor, oneLess, safeAnswer, solutions, type SafeClues, type SafeFact, type SafeTry } from "./clues";

export interface SpySafePayload extends MechBase, SafeClues {
  tour: "spy-safe";
}

interface Shape {
  dials: number;
  digits: number[];
  tries: [min: number, max: number];
  facts: [min: number, max: number];
  /** Greens over all tries. */
  greens: [min: number, max: number];
  /** How many code digits must show up in some try (the rest is found by ruling out). */
  seen: number;
}

const upTo = (max: number) => Array.from({ length: max }, (_, i) => i + 1);
/** More rows than this do not fit beside the safe on a small phone. */
const MAX_TRIES = 3;
const ATTEMPTS = 4000;

function shapeFor({ level, difficulty, easier, rng }: BuildEnv): Shape {
  const gentle = easier || difficulty < 0.4;
  if (level <= 1) return { dials: 2, digits: upTo(5), tries: [2, 2], facts: [0, 0], greens: gentle ? [1, 2] : [0, 1], seen: gentle ? 2 : 1 };
  if (level === 2) return { dials: 3, digits: upTo(5), tries: [2, 3], facts: [0, 0], greens: gentle ? [2, 4] : [1, 3], seen: gentle ? 3 : 2 };
  if (level === 3) return { dials: 3, digits: upTo(6), tries: difficulty > 0.7 && !easier ? [3, 3] : [2, 3], facts: [0, 0], greens: gentle ? [1, 1] : [0, 1], seen: gentle ? 3 : 2 };
  if (!gentle && rng() < 0.5) return { dials: 4, digits: upTo(5), tries: [1, 2], facts: [1, 2], greens: [0, 2], seen: 3 };
  const seven = shuffle(rng, [0, ...upTo(9)]).slice(0, 7).sort((a, b) => a - b);
  return { dials: 3, digits: seven, tries: [2, 3], facts: [1, 2], greens: gentle ? [1, 2] : [0, 2], seen: 2 };
}

function makeFact(code: number[], rng: RNG): SafeFact {
  const kind = pick(rng, ["parity", "sum", "bigger"] as const);
  if (kind === "sum") return { kind, total: code.reduce((sum, digit) => sum + digit, 0) };
  const [a, b] = shuffle(rng, code.map((_, i) => i));
  if (kind === "bigger") return code[a] > code[b] ? { kind, a, b } : { kind, a: b, b: a };
  // Many children are unsure whether 0 is even: never build a clue on it.
  const pos = code[a] === 0 ? b : a;
  return { kind: code[pos] % 2 === 0 ? "even" : "odd", pos };
}

function makeFacts(code: number[], count: number, rng: RNG): SafeFact[] {
  const facts: SafeFact[] = [];
  while (facts.length < count) {
    const fact = makeFact(code, rng);
    if (!facts.some((other) => other.kind === fact.kind)) facts.push(fact);
  }
  return facts;
}

const greensIn = (tries: SafeTry[]) => tries.flatMap((item) => item.marks).filter((mark) => mark === "hit").length;
const seenIn = (tries: SafeTry[], code: number[]) => code.filter((digit) => tries.some((item) => item.digits.includes(digit))).length;
const within = (value: number, [min, max]: [number, number]) => value >= min && value <= max;

/** Add random tries until one code is left, then drop every clue that is not needed. */
function attempt(shape: Shape, codes: number[][], code: number[], rng: RNG): SafeClues | null {
  const facts = shape.facts[1] ? makeFacts(code, shape.facts[0] + Math.floor(rng() * 2), rng) : [];
  let clues: SafeClues = { dials: shape.dials, digits: shape.digits, tries: [], facts };
  while (solutions(clues, codes).length > 1) {
    if (clues.tries.length === shape.tries[1]) return null;
    const digits = shuffle(rng, shape.digits).slice(0, shape.dials);
    if (safeAnswer(digits) === safeAnswer(code)) continue;
    clues = { ...clues, tries: [...clues.tries, { digits, marks: marksFor(digits, code) }] };
  }
  const spare = () => oneLess(clues).find((less) => solutions(less, codes).length === 1);
  for (let less = spare(); less; less = spare()) clues = less;
  return clues;
}

const MIN_CLUES = 2;
/** Clues with number facts take at least three, so a fact never does all the work. */
const enough = ({ tries, facts }: SafeClues) => tries.length + facts.length >= (facts.length ? MIN_CLUES + 1 : MIN_CLUES);

const suits = (clues: SafeClues, shape: Shape, code: number[]) => enough(clues) && within(clues.tries.length, shape.tries) && within(clues.facts.length, shape.facts)
  && within(greensIn(clues.tries), shape.greens) && seenIn(clues.tries, code) >= shape.seen;

function build(env: BuildEnv): MechPuzzle<SpySafePayload> {
  const { rng, level } = env;
  const shape = shapeFor(env);
  const codes = allCodes(shape.digits, shape.dials);
  let found: { clues: SafeClues; code: number[] } | null = null;
  for (let i = 0; i < ATTEMPTS || !found; i++) {
    const code = pick(rng, codes);
    const clues = attempt(shape, codes, code, rng);
    if (!clues) continue;
    found = { clues, code };
    if (suits(clues, shape, code)) break;
  }
  const { clues, code } = found;
  const withFacts = clues.facts.length > 0;
  return {
    prompt: withFacts ? SPYSAFE.promptFacts : SPYSAFE.prompt,
    hint: withFacts ? SPYSAFE.hintFacts : SPYSAFE.hint,
    payload: { tour: "spy-safe", level, ...clues },
    answer: safeAnswer(code),
    key: JSON.stringify([clues.digits, clues.tries.map((item) => [item.digits, item.marks]), clues.facts]),
  };
}

const LEVEL_FORM = [
  { dials: [2], digits: [5], greens: 2, facts: false },
  { dials: [3], digits: [5], greens: 4, facts: false },
  { dials: [3], digits: [6], greens: 1, facts: false },
  { dials: [3, 4], digits: [7, 5], greens: 2, facts: true },
];

function checkForm(payload: SpySafePayload, level: number): string[] {
  const form = LEVEL_FORM[level - 1];
  const problems: string[] = [];
  const kind = form.dials.indexOf(payload.dials);
  if (kind < 0 || payload.digits.length !== form.digits[kind]) problems.push(`${payload.dials} dials with ${payload.digits.length} digits`);
  if (!enough(payload) || payload.tries.length < 1 || payload.tries.length > MAX_TRIES) problems.push(`${payload.tries.length} tries`);
  if (greensIn(payload.tries) > form.greens) problems.push("too many greens");
  if (payload.facts.length > 0 !== form.facts || payload.facts.length > 2) problems.push(`${payload.facts.length} number facts`);
  if (payload.tries.some((item) => item.digits.length !== payload.dials || hasRepeat(item.digits) || item.digits.some((digit) => !payload.digits.includes(digit)))) problems.push("a try that no dial can show");
  return problems;
}

function check({ payload, answer }: MechPuzzle<SpySafePayload>, level: number): string[] {
  const problems = checkForm(payload, level);
  const codes = solutions(payload);
  if (codes.length !== 1) problems.push(`${codes.length} codes fit`);
  else if (safeAnswer(codes[0]) !== answer) problems.push(`answer ${answer}, but ${safeAnswer(codes[0])} fits`);
  if (oneLess(payload).some((less) => solutions(less).length === 1)) problems.push("a clue that is not needed");
  return problems;
}

export const spySafe: Mechanic<SpySafePayload> = { id: "spy-safe", selfSubmit: false, build, check };
