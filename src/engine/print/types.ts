// Print Lab — CONTRACT shared by the puzzle planner (engine), the widgets (UI),
// the 3D viewer and the lesson screen. The course teaches how a real (FDM) 3D
// printer works, how to design things for it and how to ask an AI for a model.
// Every print question is a normal engine `Question` with `inputMode: "tour"`,
// `repeatable: true` and a `print-*` payload; the store judges with plain
// `typed === question.answer` using the helpers in ./judge.ts. A widget never
// judges: it reports `verdictOf(payload, draft)`-style strings from there.
//
// AXES everywhere: x = right, y = back (away from the child), z = UP. mm for solids.
import type { Question } from "../generators/types";
import type { KitTemplate } from "../kit/types";

/** What a lesson may ask. A replacement for a missed question keeps the task. */
export type PrintTask =
  | "parts" // put the missing parts back on the printer
  | "drive" // drive the nozzle to an X, Y, Z spot
  | "path" // fill a layer with ONE line, never lifting the nozzle
  | "stack" // put slices in order, bottom first, to build the thing
  | "slice" // move the cutting plane to the height where the slice looks like this
  | "support" // side view: tap every block that would droop (nothing holds it)
  | "turn" // tumble the model until it prints with the fewest supports
  | "doctor" // a print came out badly: find the knob and set it right
  | "copy" // cubes: copy the 3D model by stacking towers
  | "views" // cubes: build something that fits the front, side and top pictures
  | "spin" // draw the outline; it spins into a round chess piece
  | "code" // set the numbers in a tiny (OpenSCAD) program so it makes the model
  | "ask" // write a request that gives the AI every detail
  | "fix"; // inspect what the AI made, say exactly what to change

/** The show (interactive film) a lesson opens with. Beats and stages: modules/tour/print/shows/. */
export type PrintIntroKey =
  | "machine" | "axes" | "line" | "safety"
  | "layers" | "slicer" | "thin"
  | "gravity" | "tumble" | "posts"
  | "doctor" | "stick" | "heat"
  | "cubes" | "shadows" | "ruler"
  | "spin" | "profile"
  | "code" | "numbers"
  | "ai" | "exact" | "check"
  | "journey" | "fit" | "real";

/** Stage params for a Print Lab lesson (StageDef.params). */
export interface PrintParams {
  tasks: PrintTask[];
  /** Course Kit templates mixed in. */
  kit?: KitTemplate[];
  intro?: PrintIntroKey;
  /** 0-based unit: generators may use it to stay inside what was taught. */
  unit: number;
}

// ------------------------------------------------------------------- models

/** A block model. cells[i] is "1" (filled) or "0"; i = z*w*d + y*w + x (see vox.ts). */
export interface Vox {
  w: number;
  d: number;
  h: number;
  cells: string;
}

/** One closed (watertight) solid, in mm. A model is a list of them; they may overlap. */
export type Solid =
  /** Outline spun round the z axis: [radius, z] points, bottom to top. The ends are closed to the axis. */
  | { kind: "spin"; profile: Array<[number, number]>; at?: [number, number, number] }
  /** Box standing on z = at[2], centred on at[0], at[1]; turned `turn` degrees about z. */
  | { kind: "box"; at: [number, number, number]; size: [number, number, number]; turn?: number }
  /** A piece of a round wall (castle battlements): angles in degrees. */
  | { kind: "arc"; z: number; tall: number; inner: number; outer: number; from: number; to: number }
  /** A flat side outline ([x, z] points, counter-clockwise) `thick` mm deep, centred on y = 0; `across`: turned a quarter, so it faces sideways; `y`: moved back. */
  | { kind: "slab"; outline: Array<[number, number]>; thick: number; across?: boolean; y?: number }
  | { kind: "ball"; at: [number, number, number]; r: number }
  /** Blocks of `cell` mm, centred on x = y = 0, standing on z = 0. */
  | { kind: "vox"; vox: Vox; cell: number };

export type PieceName = "pawn" | "rook" | "bishop" | "knight" | "queen" | "king";

/** A chess piece described by numbers and choices — what the AI, the studio and the STL file share. */
export interface PieceSpec {
  piece: PieceName;
  /** Total height, mm. */
  tall: number;
  /** Width of the base, mm. */
  wide: number;
  neck: "thin" | "thick";
  base: "flat" | "round";
  /** Rook only: gaps in the wall (3–6). */
  notches?: number;
}

/** Something not right with a model (task "fix"). */
export type FlawId =
  | "floating" // the head floats above the neck: a gap
  | "thin-neck" // the neck is so thin it would snap
  | "round-base" // round bottom: it cannot stand or stick
  | "too-tall" // taller than asked (the ruler shows it)
  | "too-wide" // wider than its chess square
  | "wrong-head"; // the head belongs to another piece

// ----------------------------------------------------------------- payloads

export type PrintKind =
  | "print-parts" | "print-drive" | "print-path" | "print-stack" | "print-slice" | "print-support" | "print-turn"
  | "print-doctor" | "print-cubes" | "print-spin" | "print-code" | "print-ask" | "print-fix";

interface PrintBase {
  tour: PrintKind;
  task: PrintTask;
  /** One warm line that teaches the idea — shown on the teach card. */
  explain: string;
  /** Few possible answers: demand a second correct answer after a miss. */
  guessable?: boolean;
}

export type PartId = "nozzle" | "bed" | "spool" | "tube" | "rail" | "screw" | "fan" | "screen";

/** The printer has empty spots; put each part back. answer = partsAnswer(all in place). */
export interface PartsPayload extends PrintBase {
  tour: "print-parts";
  /** Spots that are empty, i.e. parts that are missing. */
  missing: PartId[];
  /** Shuffled parts to choose from: the missing ones plus 0–2 the printer already has. */
  tray: PartId[];
  /** true: spots show no outline, only a clue line about the job (harder). */
  byJob: boolean;
}

/** Drive the nozzle over a size³ grid. answer = driveAnswer(goal). */
export interface DrivePayload extends PrintBase {
  tour: "print-drive";
  /** Steps per axis: each coordinate is 0..size. */
  size: number;
  start: [number, number, number];
  goal: [number, number, number];
  /** "star": a star floats at the goal · "code": only "X3 Y1 Z2" is shown. */
  show: "star" | "code";
}

/** Fill every open cell with one unbroken line. answer = PRINT_DONE. */
export interface PathPayload extends PrintBase {
  tour: "print-path";
  /** One layer: "1" = plastic goes here. Row 0 at the top; index = row * w + col. */
  w: number;
  h: number;
  cells: string;
  /** Where the nozzle touches down. */
  start: number;
  solution: number[];
}

/** Put the slices in order, bottom first. answer = PRINT_DONE. */
export interface StackPayload extends PrintBase {
  tour: "print-stack";
  vox: Vox;
  /** Shuffled slices, each "1"/"0" with index = y*w + x (y = 0 is the front: draw it at the BOTTOM); ids are unique, two slices may look the same. May hold one extra that is not used. */
  cards: Array<{ id: string; cells: string }>;
}

/** Move the cutting plane until the slice looks like the target. answer = PRINT_DONE. */
export interface SlicePayload extends PrintBase {
  tour: "print-slice";
  /** Block model, or a round one given as radii per layer (bottom first, half-steps allowed). */
  model: { kind: "vox"; vox: Vox } | { kind: "round"; radii: number[] };
  /** The layer (0 = bottom) whose slice is shown as the target. */
  target: number;
}

/** Side view, column by row, row 0 = on the bed. answer = supportAnswer(cells). */
export interface SupportPayload extends PrintBase {
  tour: "print-support";
  w: number;
  h: number;
  /** "1" = plastic; index = row * w + col, row 0 at the BOTTOM. */
  cells: string;
}

export type Tumble = "left" | "right" | "front" | "back";

/** Tumble the model until it needs the fewest supports. answer = PRINT_DONE. */
export interface TurnPayload extends PrintBase {
  tour: "print-turn";
  vox: Vox;
  /** Blocks needing support in the best position (usually 0). */
  best: number;
  /** Easy: blocks that would droop are drawn in amber while turning. */
  showDroop: boolean;
  /** One shortest way there. */
  solution: Tumble[];
}

export type KnobId = "heat" | "bed" | "gap" | "speed" | "support" | "fill";
export type FaultId =
  | "strings" // thin hairs between towers: nozzle too hot
  | "splits" // layers come apart: nozzle too cold
  | "curl" // corners lift off the plate: bed too cold
  | "loose" // first lines do not stick: nozzle too far from the bed
  | "squashed" // first layer scraped flat: nozzle too close
  | "ripples" // wavy walls: too fast
  | "droop" // arm sagging into spaghetti: no supports
  | "sunken"; // the top caves in: hardly any fill inside

/** Turn exactly one knob to cure the print. answer = doctorAnswer(knob, level). */
export interface DoctorPayload extends PrintBase {
  tour: "print-doctor";
  fault: FaultId;
  /** Which little model is on the bed (cosmetic, but part of the question's identity). */
  patient: "tower" | "arch" | "box" | "rook" | "boat" | "star";
  /** Knobs on the panel with where they stand now (index into KNOB_LEVELS[knob]). */
  knobs: Array<{ id: KnobId; level: number }>;
}

/** Stack towers of cubes on a plan. answer = PRINT_DONE. */
export interface CubesPayload extends PrintBase {
  tour: "print-cubes";
  /** "model": copy the 3D model (exact towers) · "views": fit the three shadows (any fit counts). */
  show: "model" | "views";
  size: number;
  maxTall: number;
  /** One right set of towers, index = y*size + x (y = 0 at the front). */
  towers: number[];
}

/** Set the outline so the spun piece matches. answer = spinAnswer(rows). */
export interface SpinPayload extends PrintBase {
  tour: "print-spin";
  /** Radius per row, bottom first, 1..maxR. */
  rows: number[];
  maxR: number;
  start: number[];
  /** "outline": the target's flat outline is shown · "piece": only the finished 3D piece. */
  show: "outline" | "piece";
}

/** One line of a tiny OpenSCAD program. Numbers are blocks (not mm). */
export interface CodeLine {
  shape: "cylinder" | "cube" | "sphere";
  /** How far up the shape starts: `translate([0, 0, up])`. */
  up: number;
  /** cylinder: h, r · cube: [w, d, h] centred · sphere: r. */
  nums: Record<string, number>;
}

/** Set the open numbers so the program makes the target. answer = codeAnswer(values). */
export interface CodePayload extends PrintBase {
  tour: "print-code";
  /** The right program. */
  lines: CodeLine[];
  /** The numbers the child sets: key is "up" or a key of nums; `start` is what it says at first. */
  open: Array<{ line: number; key: string; start: number; min: number; max: number }>;
}

export type AskSlot = "piece" | "tall" | "wide" | "base" | "neck" | "notches";

/** Fill the gaps of a request; the AI builds exactly what it is told. answer = askAnswer(choices). */
export interface AskPayload extends PrintBase {
  tour: "print-ask";
  wish: PieceSpec;
  /** The open gaps in order, with the chips on offer (values as strings). */
  slots: Array<{ slot: AskSlot; options: string[] }>;
}

/** Inspect the AI's model, then build the follow-up: which part, what change. answer = fixAnswer(part, change). */
export interface FixPayload extends PrintBase {
  tour: "print-fix";
  /** What was asked for. */
  wish: PieceSpec;
  flaw: FlawId;
  /** For "wrong-head": the head it got. */
  gotHead?: PieceName;
  parts: string[];
  changes: string[];
}

export type PrintPayload =
  | PartsPayload | DrivePayload | PathPayload | StackPayload | SlicePayload | SupportPayload | TurnPayload
  | DoctorPayload | CubesPayload | SpinPayload | CodePayload | AskPayload | FixPayload;

/** Narrow a generic question to its print payload (null for everything else). */
export function printPayload(q: Question | null | undefined): PrintPayload | null {
  const p = q?.payload as { tour?: unknown } | undefined;
  return q?.inputMode === "tour" && typeof p?.tour === "string" && p.tour.startsWith("print-")
    ? (q.payload as unknown as PrintPayload)
    : null;
}
