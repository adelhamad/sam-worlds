// "Tell the AI exactly what you see" (ask) and "check what the AI made" (fix).
// The AI builds exactly what it is told; the child must give every detail, then
// find the ONE thing that is not as asked and say it as part + change.
import type { Question } from "../generators/types";
import { pick, shuffle } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { askAnswer, fixAnswer, FLAW_FIX } from "./judge";
import type { AskPayload, AskSlot, FixPayload, FlawId, PieceName, PieceSpec } from "./types";

export const PIECES: PieceName[] = ["pawn", "rook", "bishop", "knight", "queen", "king"];
/** Heights and widths sit on the ruler's numbers, so they can be read off exactly. */
const TALL = [30, 40, 50, 60];
const WIDE = [15, 20, 25, 30];
const NOTCHES = [3, 4, 5, 6];

function wishFor(env: PrintEnv, piece: PieceName): PieceSpec {
  const tall = pick(env.rng, TALL);
  const wide = pick(env.rng, WIDE.filter((width) => width * 4 >= tall && width * 2 <= tall + 10));
  const wish: PieceSpec = { piece, tall, wide, neck: pick(env.rng, ["thin", "thick"] as const), base: "flat" };
  return piece === "rook" ? { ...wish, notches: pick(env.rng, NOTCHES) } : wish;
}

const wishKey = (wish: PieceSpec) => [wish.piece, wish.tall, wish.wide, wish.neck, wish.base, wish.notches ?? ""].join("-");

/** The right number and two other marks of the ruler, in order. */
function numbers(env: PrintEnv, all: number[], right: number): string[] {
  const others = shuffle(env.rng, all.filter((value) => value !== right)).slice(0, 2);
  return [right, ...others].sort((a, b) => a - b).map(String);
}

function chips(env: PrintEnv, wish: PieceSpec, slot: AskSlot): string[] {
  switch (slot) {
    case "piece": return shuffle(env.rng, [wish.piece, ...shuffle(env.rng, PIECES.filter((piece) => piece !== wish.piece)).slice(0, 2)]);
    case "tall": return numbers(env, TALL, wish.tall);
    case "wide": return numbers(env, WIDE, wish.wide);
    case "notches": return numbers(env, NOTCHES, wish.notches ?? 4);
    case "neck": return ["thin", "thick"];
    default: return shuffle(env.rng, ["flat", "round"]);
  }
}

const SLOT_ORDER: AskSlot[] = ["piece", "tall", "wide", "neck", "base", "notches"];

function askQuestion(env: PrintEnv, wish: PieceSpec, open: AskSlot[]): Question {
  const slots = SLOT_ORDER.filter((slot) => open.includes(slot)).map((slot) => ({ slot, options: chips(env, wish, slot) }));
  const payload: AskPayload = { tour: "print-ask", task: "ask", explain: S.ask.explain, wish, slots };
  const right = Object.fromEntries(slots.map(({ slot }) => [slot, String(wish[slot])]));
  return printQuestion(S.ask, askAnswer(payload, right), payload, `${wishKey(wish)}:${slots.map(({ slot }) => slot).join(",")}`);
}

function askAttempt(env: PrintEnv): Question | null {
  const wish = wishFor(env, pick(env.rng, PIECES));
  const amount = env.easier ? 2 : grow(env, 2, 5);
  // The piece and its height always count; the finer details join as he gets better.
  const details: AskSlot[] = shuffle(env.rng, ["wide", "neck", "base", ...(wish.notches ? ["notches" as const, "notches" as const] : [])]);
  return askQuestion(env, wish, [...new Set<AskSlot>(["piece", "tall", ...details])].slice(0, amount));
}

export const ASK_RECIPE: Recipe = {
  attempt: askAttempt,
  floor: (env) => askQuestion(env, { piece: "rook", tall: 40, wide: 20, neck: "thick", base: "flat", notches: 4 }, ["piece", "tall"]),
};

/** Parts and changes that could NOT also be defended as the cure (e.g. "make everything narrower" would mend a wide base). */
export const FIX_DECOYS: Record<FlawId, { parts: string[]; changes: string[] }> = {
  floating: { parts: ["neck", "base"], changes: ["thicker", "flat", "narrower"] },
  "thin-neck": { parts: ["head", "base"], changes: ["touch", "flat", "swap", "narrower"] },
  "round-base": { parts: ["head", "neck"], changes: ["thicker", "shorter", "swap"] },
  "too-tall": { parts: ["base", "head"], changes: ["thicker", "flat", "touch", "swap"] },
  "too-wide": { parts: ["head", "neck"], changes: ["touch", "flat", "thicker", "swap"] },
  "wrong-head": { parts: ["neck", "base"], changes: ["thicker", "flat", "shorter", "narrower"] },
};

const FLAWS = Object.keys(FLAW_FIX) as FlawId[];
/** Flaws a first look finds. */
const PLAIN: FlawId[] = ["floating", "round-base", "wrong-head", "too-tall"];

function fixQuestion(env: PrintEnv, flaw: FlawId, piece: PieceName): Question {
  // Always a thick neck: with a thin one, "make the neck thicker" would be good advice whatever the flaw.
  const wish: PieceSpec = { ...wishFor(env, piece), neck: "thick" };
  const { part, change } = FLAW_FIX[flaw];
  const gotHead = flaw === "wrong-head" ? pick(env.rng, PIECES.filter((other) => other !== piece)) : undefined;
  const payload: FixPayload = {
    tour: "print-fix", task: "fix", explain: S.fixExplain[flaw], wish, flaw,
    ...(gotHead ? { gotHead } : {}),
    parts: shuffle(env.rng, [part, ...FIX_DECOYS[flaw].parts]),
    changes: shuffle(env.rng, [change, ...shuffle(env.rng, FIX_DECOYS[flaw].changes).slice(0, 2)]),
  };
  return printQuestion(S.fix, fixAnswer(part, change), payload, [flaw, wishKey(wish), gotHead ?? ""].join(":"));
}

export const FIX_RECIPE: Recipe = {
  attempt: (env) => fixQuestion(env, pick(env.rng, env.easier || env.level < 0.25 ? PLAIN : FLAWS), pick(env.rng, PIECES)),
  floor: (env) => fixQuestion(env, "floating", "pawn"),
};
