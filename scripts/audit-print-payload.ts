// Print Lab audit, part 1: checks ONE question against the contract in
// src/engine/print/types.ts — it can be solved, it is not solved already, the
// judge reproduces its answer, and it keeps the rules of its task.
import type { Question } from "../src/engine/generators/types";
import { kitPayload } from "../src/engine/kit/types";
import { FIX_DECOYS } from "../src/engine/print/aiPuzzles";
import { oneSetting } from "../src/engine/print/codePuzzles";
import { sameModel } from "../src/engine/print/codeShape";
import { oneGroup } from "../src/engine/print/cubePuzzles";
import { PATIENTS, RIVALS } from "../src/engine/print/doctorPuzzles";
import {
  askAnswer, codeAnswer, codeSolution, codeWith, cubesVerdict, doctorAnswer, driveAnswer, FAULT_KNOB, fixAnswer, FLAW_FIX, KNOB_LEVELS,
  partsAnswer, pathVerdict, PRINT_DONE, sliceLayers, sliceLook, sliceVerdict, spinAnswer, stackVerdict, supportAnswer, turnVerdict,
} from "../src/engine/print/judge";
import { printsAsIs } from "../src/engine/print/layerShapes";
import { bends } from "../src/engine/print/pathSolver";
import { chessLike } from "../src/engine/print/profiles";
import { flatConnected } from "../src/engine/print/supportPuzzles";
import {
  printPayload, type AskPayload, type CodePayload, type CubesPayload, type DoctorPayload, type DrivePayload, type FixPayload,
  type PartsPayload, type PathPayload, type PrintKind, type PrintPayload, type PrintTask, type SlicePayload, type SpinPayload,
  type StackPayload, type SupportPayload, type Tumble, type TurnPayload,
} from "../src/engine/print/types";
import { drooping, droopingFlat, shadowsOf, sliceAt, tumble, voxKey } from "../src/engine/print/vox";

export const KIND: Record<PrintTask, PrintKind> = {
  parts: "print-parts", drive: "print-drive", path: "print-path", stack: "print-stack", slice: "print-slice", support: "print-support",
  turn: "print-turn", doctor: "print-doctor", copy: "print-cubes", views: "print-cubes", spin: "print-spin", code: "print-code",
  ask: "print-ask", fix: "print-fix",
};

type Say = (problem: string) => void;

const between = (value: number, low: number, high: number) => Number.isInteger(value) && value >= low && value <= high;
const unique = (list: unknown[]) => new Set(list).size === list.length;
const words = (text: string) => text.trim().split(/\s+/).length;
export const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}]/u;
export const BANNED = /\b(wrong|fail\w*)\b/i;

function checkParts(p: PartsPayload, q: Question, say: Say): void {
  if (!between(p.missing.length, 3, 5) || !unique(p.missing)) say(`missing ${p.missing}`);
  if (!between(p.tray.length - p.missing.length, 0, 2) || !unique(p.tray)) say(`tray ${p.tray}`);
  if (!p.missing.every((part) => p.tray.includes(part))) say("a missing part is not in the tray");
  if (q.answer !== partsAnswer(Object.fromEntries(p.missing.map((part) => [part, part])))) say("answer not reproduced");
}

function checkDrive(p: DrivePayload, q: Question, say: Say): void {
  if (!between(p.size, 3, 5) || ![...p.start, ...p.goal].every((value) => between(value, 0, p.size))) say("off the grid");
  if (p.goal.filter((value, axis) => value !== p.start[axis]).length < 2) say("fewer than two axes differ");
  if (q.answer !== driveAnswer(p.goal)) say("answer not reproduced");
}

function checkPath(p: PathPayload, say: Say): void {
  if (!between(p.w, 3, 5) || !between(p.h, 3, 6) || p.cells.length !== p.w * p.h) say(`grid ${p.w}x${p.h}`);
  if (pathVerdict(p, p.solution) !== PRINT_DONE || p.solution[0] !== p.start) say("the solution does not fill the layer");
  if (pathVerdict(p, [p.start]) === PRINT_DONE) say("already filled");
  if (!p.cells.includes("0")) say("a plain full rectangle");
  if (bends(p.solution) < 3) say("hardly any turns");
}

function checkStack(p: StackPayload, say: Say): void {
  const { vox, cards } = p;
  if (vox.w > 4 || vox.d > 4 || !between(vox.h, 4, 6) || vox.cells.length !== vox.w * vox.d * vox.h) say(`model ${voxKey(vox)}`);
  if (!printsAsIs(vox)) say("model does not print as it stands, or hides a hole");
  const layers = Array.from({ length: vox.h }, (_, z) => sliceAt(vox, z));
  if (new Set(layers).size < vox.h - 1) say("too many layers look the same");
  if (!unique(cards.map((card) => card.id)) || !between(cards.length - vox.h, 0, 1)) say(`${cards.length} cards for ${vox.h} layers`);
  const left = [...cards];
  const ids = layers.map((layer) => left.splice(left.findIndex((card) => card.cells === layer), 1)[0]?.id);
  if (stackVerdict(p, ids) !== PRINT_DONE) say("the cards cannot build the model");
  if (left.some((card) => layers.includes(card.cells))) say("the extra slice is a real one");
  if (stackVerdict(p, cards.slice(0, vox.h).map((card) => card.id)) === PRINT_DONE) say("the cards are already in order");
}

function checkSlice(p: SlicePayload, say: Say): void {
  const total = sliceLayers(p.model);
  const looks = Array.from({ length: total }, (_, z) => sliceLook(p.model, z));
  if (!between(total, 4, 9) || !between(p.target, 1, total - 1)) say(`layer ${p.target} of ${total}`);
  if (sliceVerdict(p, p.target) !== PRINT_DONE || sliceVerdict(p, 0) === PRINT_DONE) say("solved at the start, or never");
  if (looks.filter((look) => look === looks[p.target]).length * 2 > total) say("more than half the layers match");
  if (looks.some((look) => !look.includes("1") && p.model.kind === "vox")) say("an empty layer");
  if (p.model.kind === "round" && p.model.radii.some((r) => r < 1 || r > 4 || !Number.isInteger(r * 2))) say(`radii ${p.model.radii}`);
}

function checkSupport(p: SupportPayload, q: Question, say: Say): void {
  if (!between(p.w, 3, 7) || !between(p.h, 3, 6) || p.cells.length !== p.w * p.h) say(`grid ${p.w}x${p.h}`);
  const droop = droopingFlat(p.w, p.cells);
  if (!between(droop.length, 1, 6)) say(`${droop.length} drooping blocks`);
  if (!flatConnected(p.w, p.cells)) say("not one piece on the bed");
  if (q.answer !== supportAnswer(droop)) say("answer not reproduced");
}

const WAYS: Tumble[] = ["left", "right", "front", "back"];
const bestOf = new Map<string, number>();

/** Fewest drooping blocks over every way the model can lie. */
function leastDroop(p: TurnPayload): number {
  const known = bestOf.get(voxKey(p.vox));
  if (known !== undefined) return known;
  const seen = new Map([[voxKey(p.vox), p.vox]]);
  for (const vox of seen.values()) for (const way of WAYS) {
    const next = tumble(vox, way);
    if (!seen.has(voxKey(next))) seen.set(voxKey(next), next);
  }
  const least = Math.min(...[...seen.values()].map((vox) => drooping(vox).length));
  seen.forEach((_, key) => bestOf.set(key, least));
  return least;
}

function checkTurn(p: TurnPayload, say: Say): void {
  if (p.best > 1 || p.best !== leastDroop(p)) say(`best ${p.best}, really ${leastDroop(p)}`);
  if (drooping(p.vox).length < p.best + 2) say("the start is not clearly worse");
  if (!between(p.solution.length, 1, 2) || turnVerdict(p, p.solution) !== PRINT_DONE) say(`solution ${p.solution}`);
  if (turnVerdict(p, []) === PRINT_DONE) say("already solved");
  if (p.solution.length === 2 && WAYS.some((way) => turnVerdict(p, [way]) === PRINT_DONE)) say("a shorter way exists");
  if (Math.max(p.vox.w, p.vox.d, p.vox.h) > 6) say("model too big");
}

function checkDoctor(p: DoctorPayload, q: Question, say: Say): void {
  const { knob, bad } = FAULT_KNOB[p.fault];
  const off = p.knobs.filter(({ id, level }) => level !== KNOB_LEVELS[id].ok);
  if (off.length !== 1 || off[0].id !== knob || off[0].level !== bad) say("not exactly the one knob off");
  if (!between(p.knobs.length, 2, 4) || !unique(p.knobs.map(({ id }) => id))) say(`${p.knobs.length} knobs`);
  const rival = p.knobs.find(({ id }) => RIVALS[p.fault].includes(id));
  if (rival) say(`${rival.id} could explain ${p.fault} too`);
  if (!PATIENTS[p.fault].includes(p.patient)) say(`${p.fault} cannot happen to a ${p.patient}`);
  if (q.answer !== doctorAnswer(knob, KNOB_LEVELS[knob].ok) || q.answer === doctorAnswer(knob, bad)) say("answer not reproduced");
}

function checkCubes(p: CubesPayload, say: Say): void {
  if ((p.show === "model") !== (p.task === "copy")) say(`${p.task} shows ${p.show}`);
  if (!between(p.size, 2, 3) || !between(p.maxTall, 3, 4) || p.towers.length !== p.size ** 2) say("plan size");
  if (!p.towers.every((tall) => between(tall, 0, p.maxTall)) || !oneGroup(p.towers, p.size)) say(`towers ${p.towers}`);
  if (p.towers.filter(Boolean).length < 3 || unique([...new Set(p.towers.filter(Boolean)), 0]) === false) say("trivial towers");
  if (new Set(p.towers.filter(Boolean)).size < 2) say("all towers the same");
  if (cubesVerdict(p, p.towers) !== PRINT_DONE || cubesVerdict(p, p.towers.map(() => 0)) === PRINT_DONE) say("not solvable, or solved");
  const { front, side, top } = shadowsOf(p.towers, p.size);
  const fill = top.map((on, i) => (on ? Math.min(front[i % p.size], side[Math.floor(i / p.size)]) : 0));
  if (p.show === "views" && cubesVerdict(p, fill) !== PRINT_DONE) say("the full build does not fit the shadows");
}

function checkSpin(p: SpinPayload, q: Question, say: Say): void {
  if (!between(p.rows.length, 4, 7) || !between(p.maxR, 3, 4) || !p.rows.every((r) => between(r, 1, p.maxR))) say(`rows ${p.rows}`);
  if (!chessLike(p.rows)) say(`not a chess-like outline: ${p.rows}`);
  if (new Set(p.start).size !== 1 || p.start.length !== p.rows.length || !between(p.start[0], 1, p.maxR)) say(`start ${p.start}`);
  if (p.start.filter((r, i) => r !== p.rows[i]).length < 3) say("nearly solved at the start");
  if (q.answer !== spinAnswer(p.rows)) say("answer not reproduced");
}

function checkCode(p: CodePayload, q: Question, say: Say): void {
  if (!between(p.lines.length, 1, 3) || !between(p.open.length, 1, 4)) say(`${p.lines.length} lines, ${p.open.length} open`);
  if (!unique(p.open.map(({ line, key }) => line + key))) say("the same number is open twice");
  const answer = codeSolution(p);
  p.open.forEach(({ start, min, max }, i) => {
    if (![start, answer[i]].every((value) => between(value, min, max)) || start === answer[i]) say(`dial ${i}: ${min}..${max} from ${start}`);
  });
  if (q.answer !== codeAnswer(answer)) say("answer not reproduced");
  if (sameModel(p.lines, codeWith(p, p.open.map(({ start }) => start)))) say("the start already makes the model");
  if (!oneSetting(p)) say("more than one setting makes the model");
}

function checkAsk(p: AskPayload, q: Question, say: Say): void {
  if (!between(p.slots.length, 2, 5) || !unique(p.slots.map(({ slot }) => slot))) say(`${p.slots.length} slots`);
  if (p.wish.base !== "flat") say("the wish cannot be printed standing");
  if ((p.wish.notches !== undefined) !== (p.wish.piece === "rook")) say("notches are for rooks");
  for (const { slot, options } of p.slots) {
    if (!options.includes(String(p.wish[slot]))) say(`${slot}: the right value is not on offer`);
    if (!unique(options) || options.length !== (slot === "base" || slot === "neck" ? 2 : 3)) say(`${slot}: options ${options}`);
  }
  if (q.answer !== askAnswer(p, Object.fromEntries(p.slots.map(({ slot }) => [slot, String(p.wish[slot])])))) say("answer not reproduced");
}

function checkFix(p: FixPayload, q: Question, say: Say): void {
  const { part, change } = FLAW_FIX[p.flaw];
  if (p.parts.length !== 3 || p.changes.length !== 3 || !unique(p.parts) || !unique(p.changes)) say("not three parts and three changes");
  if (!p.parts.includes(part) || !p.changes.includes(change)) say("the cure is not on offer");
  const { parts, changes } = FIX_DECOYS[p.flaw];
  if ([...p.parts].some((id) => id !== part && !parts.includes(id)) || [...p.changes].some((id) => id !== change && !changes.includes(id))) say("a second pair could be defended");
  if ((p.gotHead !== undefined) !== (p.flaw === "wrong-head") || p.gotHead === p.wish.piece) say(`gotHead ${p.gotHead}`);
  if (p.wish.base !== "flat" || p.wish.neck !== "thick") say("the wish itself has a weak spot");
  if (q.answer !== fixAnswer(part, change)) say("answer not reproduced");
}

/** Puzzles whose answer is PRINT_DONE (many ways to be right). */
const DONE_KINDS = new Set<PrintKind>(["print-path", "print-stack", "print-slice", "print-turn", "print-cubes"]);

function checkKind(p: PrintPayload, q: Question, say: Say): void {
  if (DONE_KINDS.has(p.tour) && q.answer !== PRINT_DONE) say(`answer ${q.answer}`);
  switch (p.tour) {
    case "print-parts": return checkParts(p, q, say);
    case "print-drive": return checkDrive(p, q, say);
    case "print-path": return checkPath(p, say);
    case "print-stack": return checkStack(p, say);
    case "print-slice": return checkSlice(p, say);
    case "print-support": return checkSupport(p, q, say);
    case "print-turn": return checkTurn(p, say);
    case "print-doctor": return checkDoctor(p, q, say);
    case "print-cubes": return checkCubes(p, say);
    case "print-spin": return checkSpin(p, q, say);
    case "print-code": return checkCode(p, q, say);
    case "print-ask": return checkAsk(p, q, say);
    default: return checkFix(p, q, say);
  }
}

/** All contract checks for one question of a lesson with these tasks and templates. */
export function checkPrintQuestion(q: Question, own: { tasks: PrintTask[]; templates: string[] }, label: string, failures: string[]): void {
  const say: Say = (problem) => failures.push(`${label}: ${problem}`);
  if (!q.prompt.trim() || !q.answer.trim() || !q.hint.trim()) say("blank prompt, answer or hint");
  if (q.inputMode !== "tour" || q.repeatable !== true || q.choices.length) say("not a repeatable tour question");
  const p = printPayload(q);
  if (!p) {
    const kit = kitPayload(q);
    if (!kit || !own.templates.includes(kit.template)) say(`stray question ${q.dedupeKey}`);
    return;
  }
  if (!own.tasks.includes(p.task) || KIND[p.task] !== p.tour) say(`${p.task} as ${p.tour}`);
  if (words(q.prompt) > 8 || !p.explain.trim()) say(`prompt "${q.prompt}" / explain "${p.explain}"`);
  if (!q.dedupeKey?.startsWith(`print:${p.task}:`)) say(`dedupeKey ${q.dedupeKey}`);
  checkKind(p, q, say);
}
