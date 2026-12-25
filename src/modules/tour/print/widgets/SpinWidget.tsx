// print-spin — draw half an outline on squared paper; spun round its middle
// line it becomes a round piece, live beside it. The target is either a dashed
// line to match or only the finished piece, to be measured in squares.
import { useCallback, useEffect, useMemo, useState } from "react";
import { spinAnswer } from "../../../../engine/print/judge";
import { profilePiece } from "../../../../engine/print/pieces";
import type { SpinPayload } from "../../../../engine/print/types";
import { DESIGN } from "../../../../strings/print/design";
import { flatSound } from "../art2d/flatSound";
import { solvedNow, useLoop } from "../art2d/useFlat";
import type { PrintViewHandle } from "../three/api";
import { useDraft, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { SquaredPaper } from "./DesignInk";
import { DesignStage, type StageDrawing } from "./DesignStage";
import { COLOURS, numbersOf, printAgain, useTwinTurn } from "./designTwin";
import { SpinGraph, SpinPicture } from "./SpinGraph";
import "../art2d/flat.css";
import "./design.css";
import "./spin.css";

const S = DESIGN.spin;
/** One square of the paper, mm. */
const CELL = 6;

export function SpinWidget({ payload, question, disabled, onDraft }: WidgetProps<SpinPayload>) {
  const { rows: goal, maxR, start, show } = payload;
  const [rows, setRows] = useState(start);
  const [touched, setTouched] = useState(false);
  const [mine, setMine] = useState<PrintViewHandle | null>(null);
  const draft = touched ? spinAnswer(rows) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);
  const twin = useTwinTurn();
  const n = goal.length;
  const room = useMemo(() => ({ half: (maxR + 0.9) * CELL, low: -(0.21 * maxR + 0.95) * CELL, high: (n + 0.35) * CELL }), [maxR, n]);
  const paper = useCallback<StageDrawing>((at) => <SquaredPaper at={at} cell={CELL} half={maxR} tall={n} />, [maxR, n]);
  const showGoal = useCallback((view: PrintViewHandle) => view.setModel("goal", profilePiece(goal, CELL), { color: COLOURS.goal, layer: CELL }), [goal]);

  useEffect(() => {
    mine?.setModel("mine", profilePiece(rows, CELL), { color: COLOURS.mine, layer: CELL });
  }, [mine, rows]);
  useEffect(() => {
    if (!solved || !mine) return;
    flatSound.motor(1.6);
    void printAgain(mine, "mine", n * CELL, 1600).then(flatSound.done);
  }, [solved, mine, n]);

  const setRow = (row: number, r: number) => {
    flatSound.bead(r * 3);
    setTouched(true);
    setRows((all) => all.map((old, i) => (i === row ? r : old)));
  };
  const byPiece = show === "piece";
  const help = byPiece ? S.helpPiece : S.help;
  return (
    <div className={`pl pl-flat pl-spin ${solved ? "is-won" : ""}`} data-testid="print-spin">
      <div className={`pl-spin-in is-${show}`} style={{ "--n": n, "--r": maxR + 0.5 } as React.CSSProperties}>
        <div ref={twin} className={`pl-spin-3d ${byPiece ? "pl-d-twin" : ""}`}>
          {byPiece && (
            <div className="pl-d-view"><span className="pl-d-tag is-goal">{DESIGN.goal}</span><DesignStage room={room} back={paper} onReady={showGoal} label={S.target} /></div>
          )}
          <div className="pl-d-view"><span className="pl-d-tag">{DESIGN.yours}</span><DesignStage room={room} back={paper} onReady={setMine} label={S.mine} /></div>
        </div>
        <div className="pl-spin-desk">
          <p className="pl-help" aria-live="polite">{solved ? S.done : help}</p>
          <SpinGraph rows={rows} maxR={maxR} goal={byPiece ? undefined : goal} disabled={disabled} onRow={setRow} />
        </div>
      </div>
    </div>
  );
}

/** Row by row: how far out it goes, and how far his went. */
export function SpinTeach({ payload, submitted }: PrintTeachProps<SpinPayload>) {
  const { rows, maxR, explain } = payload;
  const mine = numbersOf(submitted, rows.length);
  const spots = rows.flatMap((r, i) => (mine && mine[i] === r ? [] : [i]));
  const lit = spots[useLoop(spots.length, 2600)] ?? 0;
  return (
    <div className="pl-teach pl-spin-teach">
      <figure><SpinPicture rows={rows} maxR={maxR} lit={lit} colour={COLOURS.goal} /><figcaption>{DESIGN.goal}</figcaption></figure>
      {mine && <figure><SpinPicture rows={mine} maxR={maxR} lit={lit} colour={COLOURS.mine} /><figcaption>{DESIGN.yours}</figcaption></figure>}
      <div className="pl-teach-side">
        <p className="pl-teach-say"><b>{mine ? S.rowIs(lit + 1, rows[lit], mine[lit]) : S.row(lit + 1, rows[lit])}</b></p>
        <p className="pl-teach-say">{explain}</p>
      </div>
    </div>
  );
}
