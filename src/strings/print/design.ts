// Print Lab — words of the design puzzles (cubes, spin, code, ask, fix).
// Short, warm, true; no emoji, and never "wrong" or "fail".
import type { AskSlot, PieceName, PieceSpec } from "../../engine/print/types";

const PIECES: Record<PieceName, string> = { pawn: "pawn", rook: "rook", bishop: "bishop", knight: "knight", queen: "queen", king: "king" };
/** With a space that never breaks. */
const mm = (value: string | number) => `${value}\u00a0mm`;
const blocks = (n: number) => (n === 1 ? "1 cube" : `${n} cubes`);

/** What one detail of a piece is called in a request. */
function detail(slot: AskSlot, value: string): string {
  switch (slot) {
    case "piece": return PIECES[value as PieceName] ?? value;
    case "tall":
    case "wide": return mm(value);
    default: return value;
  }
}

/** The request as text around its details; the same words for `ask` and `fix`. */
const SENTENCE: Record<AskSlot, readonly [string, string]> = {
  piece: ["Make a", "."],
  tall: ["", "tall,"],
  wide: ["", "wide,"],
  neck: ["", "neck,"],
  base: ["", "base"],
  notches: ["and", "notches"],
};

const MEASURES: Record<string, string> = {
  h: "h is how tall. Count the stripes!",
  r: "r is from the middle out. Count the stripes!",
  w: "w is how wide. Count the stripes!",
  d: "d is how deep. Count the stripes!",
  up: "This number lifts the shape up.",
};
const NAMED: Record<string, string> = { up: "The lift" };

export const DESIGN = {
  /** Under a 3D view. */
  goal: "Make this",
  yours: "Yours",
  cubes: {
    help: "Tap a square to stack cubes.",
    helpViews: "Tap a card to look from that side.",
    done: "Built! Your printer could print this.",
    front: "Front",
    side: "Right side",
    top: "Top",
    add: "Add",
    take: "Take off",
    clear: "Clear",
    square: (row: number, col: number, tall: number) => `Row ${row} from the front, square ${col}: ${blocks(tall)}`,
    look: (name: string) => `Look from: ${name}`,
    target: "The model to copy",
    mine: "Your model",
    towerIs: (goal: number, mine: number) => `This tower is ${blocks(goal)} tall. Yours is ${mine}.`,
    empty: (mine: number) => `Nothing stands here. Yours has ${blocks(mine)}.`,
    noDraft: (goal: number) => `This tower is ${blocks(goal)} tall.`,
    shadow: { front: "From the front you see this shadow.", side: "From the right side you see this one.", top: "From the top you see where towers stand." },
    fits: "This one fits!",
  },
  spin: {
    help: "Drag each edge to the dashed line.",
    helpPiece: "Count the squares from the middle out.",
    done: "Round and round! What a piece.",
    row: (row: number, r: number) => `Row ${row} from the bottom: ${r} wide`,
    wider: (row: number) => `Row ${row}: wider`,
    thinner: (row: number) => `Row ${row}: thinner`,
    target: "The piece to make",
    mine: "Your spun piece",
    rowIs: (row: number, goal: number, mine: number) => `Row ${row}: go out ${goal}, not ${mine}.`,
  },
  code: {
    done: "Your code makes the model!",
    target: "The model to make",
    mine: "What your code makes",
    more: (name: string) => `${name}: more`,
    less: (name: string) => `${name}: less`,
    /** What a number measures: the tape on the model shows it. */
    measures: (key: string) => MEASURES[key] ?? "",
    /** What each number does, for screen readers. */
    names: { h: "how tall", r: "from the middle out", up: "how high up it starts", w: "how wide", d: "how deep" } as Record<string, string>,
    is: (name: string, goal: number, mine: number) => `${NAMED[name] ?? name} is ${goal}, not ${mine}.`,
  },
  ask: {
    idea: "Your idea",
    built: "The AI makes",
    /** The helper asks for the detail that is missing. */
    questions: {
      piece: "Which piece?", tall: "How tall?", wide: "How wide?", neck: "What neck?", base: "What base?", notches: "How many notches?",
    } satisfies Record<AskSlot, string>,
    ready: "I heard every word!",
    done: "Just like your idea!",
    gap: (question: string) => `Empty: ${question}`,
    change: (question: string, value: string) => `${question} ${value}. Tap to change it.`,
    saw: "You saw",
    said: "You said",
    not: (right: string, said: string) => `${right.charAt(0).toUpperCase()}${right.slice(1)}, not ${said}.`,
  },
  fix: {
    asked: "You asked",
    proud: "Done! It is perfect!",
    done: "Oh! Now it is right. Thank you!",
    hmm: "Tell me what to change.",
    make: "Make the",
    model: "What the AI made",
    parts: { head: "head", neck: "neck", base: "base", all: "whole piece" } as Record<string, string>,
    changes: {
      touch: () => "touch the neck", thicker: () => "thicker", flat: () => "flat", shorter: () => "shorter", narrower: () => "narrower",
      swap: (piece: PieceName) => `a ${PIECES[piece]}'s head`,
    } as Record<string, (piece: PieceName) => string>,
    before: "The AI made",
    after: "You asked for",
  },
  sentence: SENTENCE,
  detail,
  mm,
  /** The whole request in one line. */
  request: ({ piece, tall, wide, neck, base, notches }: PieceSpec): string => {
    const gaps = notches ? ` and ${notches} notches` : "";
    return `Make a ${PIECES[piece]}. ${mm(tall)} tall, ${mm(wide)} wide, ${neck} neck, ${base} base${gaps}.`;
  },
};
