// print-path — he IS the nozzle: one unbroken line of warm plastic has to fill
// the whole layer. Drag through the squares, or tap the next one; going back
// (or tapping an earlier square) takes plastic up again. Holes are his to
// notice, so CHECK is open from the second square on.
import { useRef, useState } from "react";
import { neighbours, pathVerdict } from "../../../../engine/print/judge";
import type { PathPayload } from "../../../../engine/print/types";
import { FLAT } from "../../../../strings/print/flat";
import { flatSound } from "../art2d/flatSound";
import { plasticFor } from "../art2d/ink";
import { solvedNow } from "../art2d/useFlat";
import { useDraft, useTimers, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { PathBoard } from "./PathBoard";
import { PathStack } from "./PathStack";
import { usePathFinger } from "./pathFinger";
import "../art2d/flat.css";
import "./path.css";

const S = FLAT.path;

function BackGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M9 5 4.5 9.5 9 14M5 9.5h9a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AgainGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M5 12a7 7 0 1 0 2.3-5.2M7 3v4.3h4.3" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function helpLine(solved: boolean, stuck: boolean): string {
  if (solved) return S.solved;
  return stuck ? S.jump : S.help;
}

export function PathWidget({ payload, question, disabled, onDraft }: WidgetProps<PathPayload>) {
  const { w, cells, start } = payload;
  const [line, setLine] = useState<number[]>([start]);
  // One swipe can cover several squares before React draws again.
  const live = useRef(line);
  const [note, setNote] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const later = useTimers();
  const draft = line.length > 1 ? pathVerdict(payload, line) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  const lay = (next: number[]) => {
    live.current = next;
    setLine(next);
  };
  const stuck = () => {
    flatSound.nudge();
    setNote(true);
    later(() => setNote(false), 2200);
  };
  /** A finger that cuts a corner: the free square between, when there is just one. */
  const corner = (now: number[], last: number, cell: number, tap: boolean): number[] | null => {
    const [rows, cols] = [Math.floor(cell / w) - Math.floor(last / w), (cell % w) - (last % w)];
    if (tap || Math.abs(rows) !== 1 || Math.abs(cols) !== 1) return null;
    const free = [last + rows * w, last + cols].filter((i) => cells[i] === "1" && !now.includes(i));
    return free.length === 1 ? free : null;
  };
  /** The finger is on `cell`. A tap may rewind anywhere; a drag only step by step. */
  const visit = (cell: number, tap: boolean) => {
    if (disabled || cells[cell] !== "1") return;
    const now = live.current;
    const last = now[now.length - 1];
    if (cell === last) return;
    const at = now.indexOf(cell);
    if (at >= 0) {
      if (at === now.length - 2 || tap) {
        flatSound.unbead();
        lay(now.slice(0, at + 1));
      }
      return;
    }
    const via = neighbours(last, cell, w) ? [] : corner(now, last, cell, tap);
    if (!via) {
      if (tap) stuck();
      return;
    }
    flatSound.bead(now.length);
    setNote(false);
    lay([...now, ...via, cell]);
  };
  const finger = usePathFinger(board, payload, visit, !disabled);

  const rewind = (to: number) => {
    if (disabled || line.length < 2) return;
    flatSound.unbead();
    setNote(false);
    lay(live.current.slice(0, to));
  };
  const plastic = plasticFor(cells);
  const missedHoles = disabled && !solved;
  return (
    <div className={`pl pl-flat pl-path ${solved ? "is-won" : ""}`} data-testid="print-path">
      <div className="pl-path-in" style={{ "--w": w, "--h": payload.h } as React.CSSProperties}>
        <p className="pl-help" aria-live="polite">{helpLine(solved, note)}</p>
        {solved
          ? <PathStack payload={payload} line={line} plastic={plastic} />
          : (
            <div ref={board} className={`pl-path-board ${note ? "is-stuck" : ""}`} {...finger}>
              <PathBoard payload={payload} line={line} plastic={plastic} showHoles={missedHoles} />
              <div className="pl-path-cells" style={{ gridTemplateColumns: `repeat(${w}, 1fr)` }}>
                {Array.from(cells).map((cell, i) => (cell === "1"
                  ? (
                    <button
                      key={i} type="button" className="pl-path-cell" disabled={disabled} data-testid={`pl-cell-${i}`}
                      aria-label={S.cell(Math.floor(i / w) + 1, (i % w) + 1)} aria-pressed={line.includes(i)}
                      // Fingers are handled by the board; this is the keyboard.
                      onClick={(event) => { if (event.detail === 0) visit(i, true); }}
                    />
                  )
                  : <i key={i} />))}
              </div>
            </div>
          )}
        <div className="pl-path-tools">
          <button type="button" className="tbtn" disabled={disabled || line.length < 2} onClick={() => rewind(line.length - 1)} data-testid="pl-undo">
            <BackGlyph /> {S.undo}
          </button>
          <button type="button" className="tbtn tbtn-ghost" disabled={disabled || line.length < 2} onClick={() => rewind(1)} data-testid="pl-again">
            <AgainGlyph /> {S.again}
          </button>
        </div>
      </div>
    </div>
  );
}

/** How many squares of the child's own line stayed empty ("miss:0-1-2"). */
function holesOf(payload: PathPayload, submitted?: string): number {
  const need = Array.from(payload.cells).filter((cell) => cell === "1").length;
  const drawn = submitted?.startsWith("miss:") ? submitted.slice(5).split("-").length : need;
  return Math.max(0, need - drawn);
}

/** His layer with its holes, then one line that fills everything, drawn again and again. */
export function PathTeach({ payload, submitted }: PrintTeachProps<PathPayload>) {
  const plastic = plasticFor(payload.cells);
  const holes = holesOf(payload, submitted);
  const mine = submitted?.startsWith("miss:") ? submitted.slice(5).split("-").map(Number) : [];
  const shown = mine.length > 1 && mine.every(Number.isInteger);
  return (
    <div className="pl-teach pl-path-teach">
      <div className="pl-path-pair">
        {shown && holes > 0 && (
          <figure>
            <PathBoard payload={payload} line={mine} plastic={plastic} showHoles still />
            <figcaption>{S.holes(holes)}</figcaption>
          </figure>
        )}
        <figure>
          <PathBoard payload={payload} line={payload.solution} plastic={plastic} replay />
          <figcaption>{S.noHoles}</figcaption>
        </figure>
      </div>
      <p className="pl-teach-say">{payload.explain}</p>
    </div>
  );
}
