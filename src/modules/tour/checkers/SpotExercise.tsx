// checkers-spot — tap every square (or checker) that answers the question,
// then CHECK. Draft = spotAnswer(marks) once at least one square is marked.
import { useState } from "react";
import { spotAnswer } from "../../../engine/checkers/judge";
import { pieceAt } from "../../../engine/checkers/rules";
import type { SpotPayload } from "../../../engine/checkers/types";
import { CHECKERS } from "../../../strings/checkers";
import type { MarkTone } from "../../../ui/checkers/boardTypes";
import { CheckersBoard } from "../../../ui/checkers/CheckersBoard";
import { useDraft, type WidgetProps } from "../exercises/shared";
import { checkersSound } from "./checkersSound";

const S = CHECKERS.exercise;

/** Can this square be part of an answer at all? (Taps elsewhere just wobble.) */
function markable(payload: SpotPayload, sq: number): boolean {
  const piece = pieceAt(payload.board, sq);
  if (payload.ask === "steps") return sq !== payload.focus;
  if (payload.ask === "jumps") return piece?.side === "b";
  return piece?.side === "w";
}

export function SpotExercise({ payload, disabled, onDraft }: WidgetProps<SpotPayload>) {
  const { board, focus, ask } = payload;
  const [marks, setMarks] = useState<number[]>([]);
  const [wobble, setWobble] = useState<{ sq: number; n: number } | null>(null);
  useDraft(onDraft, marks.length > 0 ? spotAnswer(marks) : null);

  const tap = (sq: number) => {
    if (disabled) return;
    if (!markable(payload, sq)) {
      if (focus !== null) setWobble((now) => ({ sq: focus, n: (now?.n ?? 0) + 1 }));
      return;
    }
    checkersSound.pick();
    setMarks((now) => (now.includes(sq) ? now.filter((other) => other !== sq) : [...now, sq]));
  };

  const tones: Record<number, MarkTone> = {};
  for (const sq of marks) tones[sq] = "plain";

  return (
    <div className="ckr-ex ckr-spot" data-testid="checkers-spot">
      <div className="ckr-bar">
        <p className="ckr-help">{S.spotHelp[ask]}</p>
        <span className={`ckr-chip ${marks.length === 0 ? "is-empty" : ""}`} key={marks.length} data-testid="spot-count">
          {S.picked(marks.length)}
        </span>
      </div>
      <CheckersBoard board={board} focus={focus} marks={tones} wobble={wobble} onSquare={tap} disabled={disabled} />
    </div>
  );
}
