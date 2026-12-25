// fossil-measure — read a length off a real ruler. L1: line zero up with the start. L2: the
// ruler is stuck and the thing starts at another number. L3: how much longer? L4: a bone in
// pieces, or a whole dinosaur on a scale of metres. Contract: ../types.ts.
import { FOSSILMEASURE } from "../../../strings/mech/fossil-measure";
import { SPECIES, SPECIES_IDS, type SpeciesId } from "../../../ui/dino/species";
import { pick, randInt, shuffle, type RNG } from "../../rng";
import type { BuildEnv, MechBase, Mechanic, MechPuzzle } from "../types";
import { tenth } from "./ruler";

export type FindKind = "bone" | "claw" | "tooth" | "foot" | "feather";
export type MeasureMode = "one" | "stuck" | "compare" | "pieces" | "dino";

/** Something on the mat, lying along the ruler. `at` = its start, in steps from the mat's left edge. */
export interface MeasureItem {
  kind: FindKind | "dino";
  species?: SpeciesId;
  /** Above or below the ruler. */
  row: "top" | "bottom";
  at: number;
  len: number;
  tone?: "red" | "blue";
  /** A piece of a broken bone. */
  part?: "left" | "middle" | "right";
}

export interface MeasureRuler {
  /** Where the first printed line lies (at the beginning, if the child can move it). */
  at: number;
  /** First and last printed line, and how often a number is printed. */
  from: number;
  to: number;
  step: number;
  stuck: boolean;
}

export interface FossilMeasurePayload extends MechBase {
  tour: "fossil-measure";
  mode: MeasureMode;
  unit: "cm" | "m";
  /** How many steps (cm or metres) wide the mat is. */
  span: number;
  ruler: MeasureRuler;
  items: MeasureItem[];
}

type Puzzle = MechPuzzle<FossilMeasurePayload>;

/** The mat of a centimetre puzzle, and its free margin on both sides. */
const SPAN = 13.2;
const EDGE = 0.6;
const RULER_CM = 12;
/** Which lengths each find can be drawn at without looking squashed. */
const LENGTHS: Record<FindKind, [number, number]> = { bone: [2, 10], claw: [3, 8], tooth: [3, 9], foot: [3, 5], feather: [4, 10] };
const KINDS = Object.keys(LENGTHS) as FindKind[];

const kindFor = (rng: RNG, len: number) => pick(rng, KINDS.filter((kind) => len >= LENGTHS[kind][0] && len <= LENGTHS[kind][1]));
/** A start (in tenths) that keeps `len` steps on the mat. */
const placeFor = (rng: RNG, len: number) => randInt(rng, EDGE * 10 + 1, Math.floor((SPAN - EDGE - len) * 10)) / 10;

/** The ruler begins near the first thing, but lined up with nothing. */
function restAway(rng: RNG, items: MeasureItem[]): number {
  const spots = Array.from({ length: 21 }, (_, i) => EDGE + i / 2).filter((spot) => {
    const off = Math.abs(spot - items[0].at);
    return off >= 1.3 && off <= 4 && items.every((item) => Math.abs(item.at - spot) >= 0.8);
  });
  return tenth(spots.length ? pick(rng, spots) : items[0].at + 1.3);
}

function movable(rng: RNG, level: number, mode: MeasureMode, items: MeasureItem[]): FossilMeasurePayload {
  const ruler = { at: restAway(rng, items), from: 0, to: RULER_CM, step: 1, stuck: false };
  return { tour: "fossil-measure", level, mode, unit: "cm", span: SPAN, ruler, items };
}

function buildOne({ rng, level, difficulty, easier }: BuildEnv): Puzzle {
  const len = randInt(rng, 2, easier ? 5 : 6 + Math.round(4 * difficulty));
  const kind = kindFor(rng, len);
  const payload = movable(rng, level, "one", [{ kind, row: "top", at: placeFor(rng, len), len }]);
  return { prompt: FOSSILMEASURE.ask.find(kind), payload, answer: String(len), key: `${kind}:${len}`, hint: FOSSILMEASURE.hint.one };
}

function buildStuck({ rng, level, difficulty, easier }: BuildEnv): Puzzle {
  const len = randInt(rng, 2, easier ? 4 : 5 + Math.round(4 * difficulty));
  const from = easier || difficulty < 0.55 ? 0 : pick(rng, [0, 4, 7]);
  const start = randInt(rng, 1, Math.min(easier ? 4 : 9, RULER_CM - len));
  const kind = kindFor(rng, len);
  const payload: FossilMeasurePayload = {
    tour: "fossil-measure", level, mode: "stuck", unit: "cm", span: SPAN,
    ruler: { at: EDGE, from, to: from + RULER_CM, step: 1, stuck: true },
    items: [{ kind, row: "top", at: tenth(EDGE + start), len }],
  };
  return { prompt: FOSSILMEASURE.ask.find(kind), payload, answer: String(len), key: `${from + start}-${from + start + len}`, hint: FOSSILMEASURE.hint.stuck };
}

function buildCompare({ rng, level, difficulty, easier }: BuildEnv): Puzzle {
  const red = randInt(rng, 4, easier ? 7 : 7 + Math.round(4 * difficulty));
  const more = randInt(rng, 1, Math.min(easier ? 3 : 6, red - 2));
  const blue = red - more;
  const redAt = placeFor(rng, red);
  const together = easier || difficulty < 0.4;
  const redOnTop = rng() < 0.5;
  const items: MeasureItem[] = [
    { kind: "bone", tone: "red", row: redOnTop ? "top" : "bottom", at: redAt, len: red },
    { kind: "bone", tone: "blue", row: redOnTop ? "bottom" : "top", at: together ? redAt : placeFor(rng, blue), len: blue },
  ];
  const payload = { ...movable(rng, level, "compare", items), guessable: true };
  return { prompt: FOSSILMEASURE.ask.compare, payload, answer: String(more), key: `${red}-${blue}`, hint: FOSSILMEASURE.hint.compare };
}

function buildPieces({ rng, level, difficulty, easier }: BuildEnv): Puzzle {
  const three = !easier && rng() < 0.3 + difficulty * 0.6;
  const max = easier ? 4 : 5;
  const lens = Array.from({ length: three ? 3 : 2 }, () => randInt(rng, 2, three ? max : max + 2));
  const [left, middle, right] = three ? lens : [lens[0], 0, lens[1]];
  const rows = shuffle(rng, ["top", "bottom"] as const);
  const items: MeasureItem[] = [{ kind: "bone", part: "left", row: rows[0], at: placeFor(rng, left), len: left }];
  if (three) {
    // The two others share a row, with a clear gap between them.
    const slack = Math.floor((SPAN - 2 * EDGE - middle - right - 1) * 10);
    const before = randInt(rng, 1, Math.max(1, slack - 1));
    const middleAt = tenth(EDGE + before / 10);
    const gap = 1 + randInt(rng, 0, Math.max(0, slack - before)) / 10;
    items.push({ kind: "bone", part: "middle", row: rows[1], at: middleAt, len: middle });
    items.push({ kind: "bone", part: "right", row: rows[1], at: tenth(middleAt + middle + gap), len: right });
  } else items.push({ kind: "bone", part: "right", row: rows[1], at: placeFor(rng, right), len: right });
  const payload = movable(rng, level, "pieces", items);
  const total = lens.reduce((sum, len) => sum + len, 0);
  return { prompt: FOSSILMEASURE.ask.pieces, payload, answer: String(total), key: `pieces:${lens.join("+")}`, hint: FOSSILMEASURE.hint.pieces };
}

/** Longer than this and "every 2" would print the numbers on top of each other. */
const STEP2_MAX = 14;

function buildDino({ rng, level, difficulty, easier }: BuildEnv): Puzzle {
  const species = pick(rng, SPECIES_IDS);
  const metres = SPECIES[species].metres;
  const step = metres <= STEP2_MAX && (metres < 5 || rng() < 0.5) ? 2 : 5;
  const span = tenth(Math.max(SPAN, metres * 1.78));
  const at = tenth(span * 0.045);
  const lines = Math.floor(span - 2 * at);
  const skipped = easier ? 0 : randInt(rng, 0, Math.floor((lines - metres) / step)) * step;
  const from = easier || difficulty < 0.5 ? 0 : pick(rng, [0, 10]);
  const payload: FossilMeasurePayload = {
    tour: "fossil-measure", level, mode: "dino", unit: "m", span,
    ruler: { at, from, to: from + lines, step, stuck: true },
    items: [{ kind: "dino", species, row: "top", at: tenth(at + skipped), len: metres }],
  };
  const start = from + skipped;
  const fromZero = metres % step === 0 ? FOSSILMEASURE.hint.dinoEnd : FOSSILMEASURE.hint.dino;
  return {
    prompt: FOSSILMEASURE.ask.dino(SPECIES[species].name), payload, answer: String(metres), key: `dino:${species}:${start}:${step}`,
    hint: start === 0 ? fromZero : FOSSILMEASURE.hint.dinoFrom,
  };
}

const BUILDERS: Record<number, (env: BuildEnv) => Puzzle> = {
  1: buildOne, 2: buildStuck, 3: buildCompare, 4: (env) => (env.rng() < 0.6 ? buildPieces(env) : buildDino(env)),
};

/** The printed number under a place on the mat, with the ruler as the puzzle begins. */
export const numberAt = ({ ruler }: FossilMeasurePayload, at: number) => tenth(ruler.from + at - ruler.at);

/** Read every length and put them together the way the question asks. */
export function solveMeasure({ mode, items }: FossilMeasurePayload): number {
  if (mode === "pieces") return items.reduce((sum, item) => sum + item.len, 0);
  if (mode !== "compare") return items[0].len;
  const of = (tone: string) => items.find((item) => item.tone === tone)?.len ?? NaN;
  return of("red") - of("blue");
}

const MODES: Record<number, MeasureMode[]> = { 1: ["one"], 2: ["stuck"], 3: ["compare"], 4: ["pieces", "dino"] };

function checkItems({ items, span }: FossilMeasurePayload): string[] {
  const problems: string[] = [];
  items.forEach((item, i) => {
    if (!Number.isInteger(item.len) || item.len < 1) problems.push(`length ${item.len} is not a whole number`);
    if (item.at < 0.5 || item.at + item.len > span - 0.4) problems.push(`${item.kind} hangs over the edge of the mat`);
    if (item.kind === "dino" && item.len !== SPECIES[item.species ?? "trex"].metres) problems.push("dinosaur length does not match its facts");
    if (items.some((other, j) => j > i && other.row === item.row && other.at < item.at + item.len + 0.8 && item.at < other.at + other.len + 0.8)) problems.push("two things touch");
  });
  return problems;
}

function checkRuler(payload: FossilMeasurePayload, level: number): string[] {
  const { ruler, items, span } = payload;
  if (!ruler.stuck) {
    const problems = items.some((item) => item.len > ruler.to - ruler.from) ? ["longer than the ruler"] : [];
    if (ruler.at < 0.5 || ruler.at > span - 1) problems.push("zero is not on the mat");
    return items.some((item) => Math.abs(item.at - ruler.at) < 0.5) ? [...problems, "the ruler already lies right"] : problems;
  }
  const [start, end] = [numberAt(payload, items[0].at), numberAt(payload, items[0].at + items[0].len)];
  const problems = Number.isInteger(start) && Number.isInteger(end) ? [] : ["does not start and end on a line"];
  if (start < ruler.from || end > ruler.to) problems.push("runs off the stuck ruler");
  if (level === 2 && start === 0) problems.push("level 2 must not start at zero");
  if (start % ruler.step !== 0) problems.push("does not start at a printed number");
  if (ruler.at + ruler.to - ruler.from > span) problems.push("the scale runs off the mat");
  return problems;
}

export const fossilMeasure: Mechanic<FossilMeasurePayload> = {
  id: "fossil-measure",
  selfSubmit: false,
  build: (env) => (BUILDERS[env.level] ?? BUILDERS[4])(env),
  check: ({ payload, answer }, level) => {
    const problems = [...checkItems(payload), ...checkRuler(payload, level)];
    if (!MODES[level]?.includes(payload.mode)) problems.push(`${payload.mode} at level ${level}`);
    const solved = solveMeasure(payload);
    if (!(solved > 0 && solved < 100)) problems.push(`answer ${solved} does not fit the pad`);
    if (String(solved) !== answer) problems.push(`answer ${answer}, but the mat says ${solved}`);
    return problems;
  },
};
