// Print Lab — words of the flat puzzles (parts, path, support, doctor).
// Short, warm, true; no emoji, and never "wrong" or "fail".
import type { FaultId, KnobId, PartId } from "../../engine/print/types";

export const FLAT = {
  parts: {
    help: "Put each part in its empty spot.",
    helpJob: "Read each job. Which part does it?",
    /** A card is picked up: where does it go? */
    held: (name: string) => `${name}: now tap its spot.`,
    full: "All in! Press CHECK to switch it on.",
    solved: "It works! It is printing a pawn.",
    spot: (job: string) => `Empty spot: ${job}`,
    placed: (name: string) => `${name}, tap to take it out`,
    names: {
      nozzle: "Hot nozzle", bed: "Plate", spool: "Spool", tube: "Tube", rail: "Rail", screw: "Screw", fan: "Fan", screen: "Screen",
    } satisfies Record<PartId, string>,
    jobs: {
      nozzle: "Melts the plastic",
      bed: "Holds the print",
      rail: "Moves the head sideways",
      screw: "Moves the plate up and down",
      fan: "Blows cool air",
      tube: "Feeds the plastic to the head",
      spool: "Holds the plastic string",
      screen: "Shows what is going on",
    } satisfies Record<PartId, string>,
    /** The same jobs, broken into lines that fit inside the spots. */
    jobLines: {
      nozzle: ["Melts", "the", "plastic"],
      bed: ["Holds the print"],
      rail: ["Moves", "the head", "sideways"],
      screw: ["Moves", "the plate", "up and", "down"],
      fan: ["Blows", "cool", "air"],
      tube: ["Feeds the plastic", "to the head"],
      spool: ["Holds the", "plastic", "string"],
      screen: ["Shows what", "is going on"],
    } satisfies Record<PartId, string[]>,
  },
  path: {
    help: "You are the nozzle! Drag from the hot tip.",
    jump: "The nozzle cannot jump. Go side by side.",
    solved: "A full layer! Up it goes.",
    holes: (n: number) => (n === 1 ? "1 hole in the layer" : `${n} holes in the layer`),
    noHoles: "One line, no holes.",
    undo: "Undo",
    again: "Start over",
    cell: (row: number, col: number) => `Row ${row}, square ${col}`,
  },
  support: {
    help: "Each block you tap gets a helper post.",
    marked: "Each post holds up its block.",
    solved: "Printed! Now the posts snap off.",
    block: (row: number, col: number) => `Block, row ${row} from the plate, number ${col}`,
    slope: "One step sideways is OK.",
    noPosts: "Without posts",
    posts: "With posts",
  },
  doctor: {
    help: "Turn ONE knob to cure it.",
    oneKnob: "One change at a time! The other knob went back.",
    ready: "Press CHECK to print it again.",
    solved: "All better! A healthy print.",
    before: "Before",
    after: "After",
    set: (name: string, label: string) => `${name}: ${label}`,
    next: (name: string) => `Turn ${name}`,
    knobs: {
      heat: "Nozzle heat", bed: "Plate heat", gap: "Nozzle gap", speed: "Speed", support: "Helper posts", fill: "Filling inside",
    } satisfies Record<KnobId, string>,
    /** What is SEEN, never why. */
    clues: {
      strings: "Thin hairs hang from wall to wall.",
      splits: "The layers are coming apart.",
      curl: "The corners bend up off the plate.",
      loose: "The first lines slide around like noodles.",
      squashed: "The first layer is scraped thin and flat.",
      ripples: "The walls are wavy, not smooth.",
      droop: "A part in the air hangs down like spaghetti.",
      sunken: "The top fell in and has holes.",
    } satisfies Record<FaultId, string>,
  },
} as const;
