// The SOLVED view inside the amber "Almost — look at this." sheet. It teaches
// the rule rather than only revealing an answer: the right squares lit (with
// what was missed / extra), or a mission's solution replayed with numbered
// arrows (every jump of one move shares its number).
import { useEffect, useState } from "react";
import { missionApply, missionStart, spotSolution, type MissionState } from "../../../engine/checkers/judge";
import { pieceAt } from "../../../engine/checkers/rules";
import { checkersPayload, type MissionPayload, type SpotPayload } from "../../../engine/checkers/types";
import { CHECKERS } from "../../../strings/checkers";
import { moveKeys, startKeys, type BoardArrow, type MarkTone, type PieceKeys } from "../../../ui/checkers/boardTypes";
import { CheckersBoard } from "../../../ui/checkers/CheckersBoard";
import type { TeachProps } from "../exercises/contract";
import { missionTints } from "./missionLook";
import "./checkers.css";

const S = CHECKERS.exercise;

/** The squares the child marked, if `submitted` is a spot answer. */
function parseSpot(submitted: string | undefined): number[] | null {
  return submitted && /^\d+(,\d+)*$/.test(submitted) ? submitted.split(",").map(Number) : null;
}

function Legend({ tone, text }: { tone: MarkTone; text: string }) {
  return (
    <li className="ckr-legend-row">
      <span className={`ckr-legend-dot is-${tone}`} />
      {text}
    </li>
  );
}

function spotRule(payload: SpotPayload): string {
  if (payload.ask === "movers") return S.rule.movers;
  const kind = (payload.focus === null ? undefined : pieceAt(payload.board, payload.focus)?.kind) ?? payload.piece;
  return S.rule[payload.ask][kind];
}

function SpotTeach({ payload, submitted }: { payload: SpotPayload; submitted?: string }) {
  const right = spotSolution(payload);
  const tapped = parseSpot(submitted);
  const marks: Record<number, MarkTone> = {};
  for (const sq of right) marks[sq] = !tapped || tapped.includes(sq) ? "good" : "missed";
  for (const sq of tapped ?? []) if (!right.includes(sq)) marks[sq] = "extra";
  const tones = new Set(Object.values(marks));
  return (
    <div className="ckr-split">
      <CheckersBoard board={payload.board} focus={payload.focus} marks={marks} className="ckr-teach-board" />
      <div className="ckr-text">
        <strong className="ckr-rule">{spotRule(payload)}</strong>
        {tapped && (
          <ul className="ckr-legend">
            {tones.has("good") && <Legend tone="good" text={S.legendGood} />}
            {tones.has("missed") && <Legend tone="missed" text={S.legendMissed[payload.ask]} />}
            {tones.has("extra") && <Legend tone="extra" text={S.legendExtra} />}
          </ul>
        )}
      </div>
    </div>
  );
}

interface Frame {
  state: MissionState;
  keys: PieceKeys;
}

/** Every position of the solution, step by step, start included. */
function solutionFrames(payload: MissionPayload): Frame[] {
  const frames: Frame[] = [{ state: missionStart(payload), keys: startKeys(payload.board) }];
  for (const step of payload.solution.flat()) {
    const before = frames[frames.length - 1];
    frames.push({ state: missionApply(payload, before.state, step), keys: moveKeys(before.keys, step, payload.board.size) });
  }
  return frames;
}

const STEP_MS = 950;
const HOLD_STEPS = 2; // extra beats on the final position before the loop restarts

function MissionTeach({ payload }: { payload: MissionPayload }) {
  const frames = solutionFrames(payload);
  const [tick, setTick] = useState(0);
  const span = frames.length + HOLD_STEPS;
  useEffect(() => {
    const id = window.setInterval(() => setTick((now) => (now + 1) % span), STEP_MS);
    return () => window.clearInterval(id);
  }, [span]);

  const { state, keys } = frames[Math.min(tick, frames.length - 1)];
  const numbered = payload.solution.length > 1;
  const arrows: BoardArrow[] = payload.solution.flatMap((move, i) =>
    move.map((step) => ({ ...step, label: numbered ? String(i + 1) : undefined })));
  const targets = payload.goal === "capture" ? state.targetsLeft : [];
  return (
    <div className="ckr-split">
      <CheckersBoard
        board={state.board} pieceKeys={keys} stars={state.starsLeft} targets={targets}
        tints={missionTints(payload, state, null)} arrows={arrows} className="ckr-teach-board"
      />
      <div className="ckr-text">
        <strong className="ckr-rule">{S.teachGoal[payload.task as keyof typeof S.teachGoal] ?? S.teachGoal.capture}</strong>
        {payload.mustJump && payload.task !== "clear" && <span className="ckr-note">{S.rule.movers}</span>}
      </div>
    </div>
  );
}

/** The solved view shown in the "Almost — look at this." sheet after a miss. */
export function CheckersTeach({ question, submitted }: TeachProps) {
  const payload = checkersPayload(question);
  if (!payload) return null;
  const body = payload.tour === "checkers-spot"
    ? <SpotTeach payload={payload} submitted={submitted} />
    : <MissionTeach payload={payload} />;
  return <div className="ckr-teach" data-testid={`teach-${payload.tour}`}>{body}</div>;
}
