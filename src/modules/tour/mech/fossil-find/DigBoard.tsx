// The sand grid with its number rails. Shows marks, reports paint strokes; it
// never knows the answer.
import type { CSSProperties } from "react";
import { clueOf, type Clues } from "../../../../engine/mech/fossil-find/logic";
import { FOSSILFIND } from "../../../../strings/mech/fossil-find";
import { BonePiece, Pebble, Scoop } from "./FossilArt";
import { joinsOf, lineState, type Mark } from "./marks";
import { usePaint } from "./usePaint";

const lineName = (n: number, line: number) => (line < n ? FOSSILFIND.row(line + 1) : FOSSILFIND.column(line - n + 1));

const NOTE = { open: "", met: `, ${FOSSILFIND.clueDone}`, over: `, ${FOSSILFIND.clueOver}` };

export function Rail({ clues, marks, side, glow }: { clues: Clues; marks: Mark[]; side: "top" | "left"; glow?: number }) {
  const first = side === "left" ? 0 : clues.n;
  return (
    <div className={`fossil-find-rail is-${side}`}>
      {Array.from({ length: clues.n }, (_, i) => first + i).map((line) => {
        const state = lineState(clues, marks, line);
        return (
          <span
            key={line} role="img" className={`fossil-find-num is-${state} ${glow === line ? "is-glow" : ""}`}
            aria-label={FOSSILFIND.clue(lineName(clues.n, line), clueOf(clues, line)) + NOTE[state]}
          ><b>{clueOf(clues, line)}</b></span>
        );
      })}
    </div>
  );
}

export function Glow({ n, line }: { n: number; line: number }) {
  const at = { "--at": line % n } as CSSProperties;
  return <span key={line} className={`fossil-find-glow ${line < n ? "is-row" : "is-col"}`} style={at} aria-hidden="true" />;
}

const markName = (mark: Mark, given: boolean) => {
  const { state } = FOSSILFIND;
  if (given) return mark === 1 ? state.givenBone : state.givenEmpty;
  return [state.sand, state.bone, state.empty][mark];
};

interface SquareProps {
  n: number;
  cell: number;
  marks: Mark[];
  given: boolean;
  disabled: boolean;
}

function Square({ n, cell, marks, given, disabled }: SquareProps) {
  const mark = marks[cell];
  const row = Math.floor(cell / n);
  const dug = given || mark === 1;
  return (
    <button
      type="button" data-cell={cell} data-testid={`fossil-find-${cell}`} data-mark={mark}
      className={`fossil-find-square ${dug ? "is-dug" : ""} ${given ? "is-given" : ""}`}
      aria-label={FOSSILFIND.square(row + 1, (cell % n) + 1, markName(mark, given))} aria-disabled={disabled || given}
      style={{ "--v": (cell * 7) % 5 } as CSSProperties}
    >
      <span className="fossil-find-sand" />
      {mark === 1 && <BonePiece joins={joinsOf(n, marks, cell)} />}
      {mark === 2 && !given && <Pebble />}
      {given && <span className="fossil-find-pins" />}
      {mark === 1 && !given && <Scoop />}
    </button>
  );
}

export interface DigBoardProps {
  clues: Clues;
  marks: Mark[];
  disabled: boolean;
  /** Newest marks, even in the middle of a stroke. */
  read: (cell: number) => Mark;
  onMark: (cell: number, mark: Mark) => void;
  /** A line to light up (demo). */
  glow?: number;
  className?: string;
}

export function DigBoard({ clues, marks, disabled, read, onMark, glow, className = "" }: DigBoardProps) {
  const { n } = clues;
  const given = new Set(clues.given.map(([cell]) => cell));
  const paint = usePaint({ n, disabled, read, locked: (cell) => given.has(cell), onMark });
  return (
    <div className={`fossil-find-board ${className}`} style={{ "--n": n } as CSSProperties}>
      <Rail clues={clues} marks={marks} side="top" glow={glow} />
      <Rail clues={clues} marks={marks} side="left" glow={glow} />
      <div className="fossil-find-field" role="group" aria-label={FOSSILFIND.board} {...paint}>
        {marks.map((_, cell) => <Square key={cell} n={n} cell={cell} marks={marks} given={given.has(cell)} disabled={disabled} />)}
        {glow !== undefined && <Glow n={n} line={glow} />}
      </div>
    </div>
  );
}
