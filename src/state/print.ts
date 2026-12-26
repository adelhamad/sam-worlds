// My Chess Set (Print Lab's studio): Sam's own designs, which files were saved,
// what was really printed. Rides the SettingsRow like the tour state: no Dexie
// schema bump, mirrored in the backup. While a finger drags a slider only the
// screen follows; the save is written once it rests.
import { PRINT_UNITS } from "../content/print/units";
import { unitComplete } from "../content/courses";
import { NO_STUDIO, tidyDesign, type StudioDesign, type StudioSave } from "../engine/print/design";
import { tidyToy, type ToyDesign, type ToyId, type ToySave } from "../engine/print/toys";
import type { PieceName } from "../engine/print/types";
import { db, logEvent } from "../engine/save/db";
import { persistSettings } from "./settings";
import type { GameStore } from "./store";

type Set = (partial: Partial<GameStore>) => void;
type Get = () => GameStore;

/** Star Dust for a piece that was really printed: once per kind of piece. */
export const PRINTED_DUST = 25;

/** 0-based unit of Print Lab that opens each piece (the pawn is a present). */
export const PIECE_UNIT: Record<PieceName, number | null> = { pawn: null, rook: 0, bishop: 1, knight: 2, queen: 3, king: 4 };
/** … his own outline ("Spin a Piece") and the request to an AI ("Ask the AI"). */
export const TOOL_UNIT = { own: 5, ask: 7 } as const;

/** … the toys: the Magic Piece and the spinning top are presents. */
export const TOY_UNIT: Record<ToyId, number | null> = {
  magic: null, top: null, rocket: 0, snowman: 1, pot: 2, robot: 3, dino: 4, castle: 5,
  // Just for fun: open to everybody.
  car: null, boat: null, house: null, lighthouse: null, penguin: null, sea: null, cat: null, crown: null, trophy: null, tree: null,
};

export interface PrintSlice {
  printStudio: StudioSave;
  /** Show a changed design at once and save it when the finger rests. */
  studioDesign: (design: StudioDesign) => void;
  /** Write a design that is still waiting to be saved. */
  studioFlush: () => void;
  /** The piece's STL file was handed over. */
  studioSaved: (piece: PieceName) => void;
  /** "We printed it!" Returns the Star Dust paid (once per piece). */
  studioPrinted: (piece: PieceName) => number;
  /** The same four for the Toy Box. */
  toyDesign: (design: ToyDesign) => void;
  toySaved: (toy: ToyId) => void;
  toyPrinted: (toy: ToyId) => number;
  // Parent controls
  toySetPrinted: (toy: ToyId, on: boolean) => void;
  studioSetPrinted: (piece: PieceName, on: boolean) => void;
  studioSetAllOpen: (on: boolean) => void;
  resetStudio: () => void;
}

export const printInitial = { printStudio: NO_STUDIO };

type Progress = GameStore["progress"];

const unitDone = (unit: number, progress: Progress) => unitComplete(PRINT_UNITS[unit], progress);

/** Open once its unit is finished — and for good once he has worked on it. */
export function pieceOpen(piece: PieceName, studio: StudioSave, progress: Progress): boolean {
  const unit = PIECE_UNIT[piece];
  return unit === null || studio.allOpen || Boolean(studio.designs[piece]) || unitDone(unit, progress);
}

export function toyOpen(toy: ToyId, studio: StudioSave, progress: Progress): boolean {
  const unit = TOY_UNIT[toy];
  return unit === null || studio.allOpen || Boolean(studio.toys.designs[toy]) || unitDone(unit, progress);
}

export function toolOpen(tool: keyof typeof TOOL_UNIT, studio: StudioSave, progress: Progress): boolean {
  const used = tool === "own" && Object.values(studio.designs).some((design) => design?.own);
  return studio.allOpen || used || unitDone(TOOL_UNIT[tool], progress);
}

const SAVE_AFTER_MS = 500;

export function printActions(set: Set, get: Get) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let waiting: { event: string; data: { piece: PieceName } | { toy: ToyId } } | null = null;

  const change = (part: Partial<StudioSave>) => set({ printStudio: { ...get().printStudio, ...part }, hasSave: true });
  const save = (event: string, data: unknown) => {
    persistSettings(get);
    logEvent(event, data);
  };
  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (!waiting) return;
    const { event, data } = waiting;
    waiting = null;
    save(event, data);
  };
  /** Save it when the finger rests; something else that was still waiting is saved now. */
  const later = (next: NonNullable<typeof waiting>) => {
    if (waiting && JSON.stringify(waiting) !== JSON.stringify(next)) flush();
    waiting = next;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, SAVE_AFTER_MS);
  };
  const pay = (dust: number) => {
    if (!dust) return;
    const starDust = get().starDust + dust;
    set({ starDust });
    void db.economy.put({ id: 1, starDust, melodyShards: 0 });
  };
  const changeToys = (part: Partial<ToySave>) => change({ toys: { ...get().printStudio.toys, ...part } });

  return {
    studioDesign: (design: StudioDesign) => {
      change({ designs: { ...get().printStudio.designs, [design.piece]: tidyDesign(design.piece, design) } });
      later({ event: "studio.design", data: { piece: design.piece } });
    },
    studioFlush: flush,

    studioSaved: (piece: PieceName) => {
      const { saved } = get().printStudio;
      if (!saved.includes(piece)) change({ saved: [...saved, piece] });
      save("studio.stl", { piece });
    },

    studioPrinted: (piece: PieceName): number => {
      const { printed, paid } = get().printStudio;
      if (printed.includes(piece)) return 0;
      const dust = paid.includes(piece) ? 0 : PRINTED_DUST;
      change({ printed: [...printed, piece], paid: dust ? [...paid, piece] : paid });
      pay(dust);
      save("studio.printed", { piece, dust });
      return dust;
    },

    studioSetPrinted: (piece: PieceName, on: boolean) => {
      const { printed } = get().printStudio;
      change({ printed: on ? [...printed.filter((other) => other !== piece), piece] : printed.filter((other) => other !== piece) });
      save("parent.studioPrinted", { piece, on });
    },

    toyDesign: (design: ToyDesign) => {
      changeToys({ designs: { ...get().printStudio.toys.designs, [design.toy]: tidyToy(design.toy, design) } });
      later({ event: "studio.toy", data: { toy: design.toy } });
    },

    toySaved: (toy: ToyId) => {
      const { saved } = get().printStudio.toys;
      if (!saved.includes(toy)) changeToys({ saved: [...saved, toy] });
      save("studio.toyStl", { toy });
    },

    toyPrinted: (toy: ToyId): number => {
      const { printed, paid } = get().printStudio.toys;
      if (printed.includes(toy)) return 0;
      const dust = paid.includes(toy) ? 0 : PRINTED_DUST;
      changeToys({ printed: [...printed, toy], paid: dust ? [...paid, toy] : paid });
      pay(dust);
      save("studio.toyPrinted", { toy, dust });
      return dust;
    },

    toySetPrinted: (toy: ToyId, on: boolean) => {
      const others = get().printStudio.toys.printed.filter((other) => other !== toy);
      changeToys({ printed: on ? [...others, toy] : others });
      save("parent.toyPrinted", { toy, on });
    },

    studioSetAllOpen: (on: boolean) => {
      change({ allOpen: on });
      save("parent.studioAllOpen", { on });
    },

    resetStudio: () => {
      if (timer) clearTimeout(timer);
      timer = null;
      waiting = null;
      set({ printStudio: NO_STUDIO });
      save("parent.resetStudio", {});
    },
  };
}
