// The solved trail on the "Almost" sheet: it walks print by print while the
// steps light up beside it, one bracket around each repeat.
import { useEffect, useState } from "react";
import { solveTracks, askedAnimal, isJump, moveBetween, type FossilTracksPayload, type Move } from "../../../../engine/mech/fossil-tracks/trail";
import { FOSSILTRACKS } from "../../../../strings/mech/fossil-tracks";
import { reducedMotion } from "../../exercises/shared";
import type { MechTeachProps } from "../contract";
import { groovesOf, trailPrints, type PrintView } from "./prints";
import { TracksBoard } from "./TracksBoard";

const BEAT_MS = 520;
const REST_BEATS = 5;

function StepChip({ move, state }: { move: Move; state: string }) {
  const turn = (Math.atan2(move.dx, -move.dy) * 180) / Math.PI;
  return (
    <span className={`fossil-tracks-chip ${state}`}>
      <svg viewBox="-12 -12 24 24" aria-hidden="true">
        <g transform={`rotate(${turn})`}>
          {isJump(move) ? <path d="M0 10 V-8 M-6 0 L0 -6 L6 0 M-6 -4 L0 -10 L6 -4" /> : <path d="M0 8 V-7 M-6 -1 L0 -7 L6 -1" />}
        </g>
      </svg>
    </span>
  );
}

export function FossilTracksTeach({ payload }: MechTeachProps<FossilTracksPayload>) {
  const solution = solveTracks(payload);
  const count = solution?.path.length ?? 0;
  const [still] = useState(reducedMotion);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = window.setInterval(() => setBeat((now) => (now + 1) % (count + REST_BEATS)), BEAT_MS);
    return () => window.clearInterval(id);
  }, [count, still]);
  if (!solution) return null;

  const at = still ? count - 1 : Math.min(beat, count - 1);
  const { path, asked, pattern } = solution;
  const { size, ask, level } = payload;
  const isAsked = (step: number) => asked.includes(step);
  const walked = trailPrints({ foot: ask, trail: path }, size)
    .filter((print) => !isAsked(print.step) || print.step <= at)
    .map((print): PrintView => (isAsked(print.step) ? { ...print, tone: "answer" } : print));
  const others = payload.animals.filter((animal) => animal !== askedAnimal(payload)).flatMap((animal) => trailPrints(animal, size, "dim"));
  const moves = path.slice(1).map((sq, i) => moveBetween(path[i], sq, size));
  const groups = Array.from({ length: Math.ceil(moves.length / pattern.length) }, (_, g) => g * pattern.length);
  const chipState = (step: number) => [isAsked(step) ? "is-answer" : "", step <= at ? "is-on" : "", step === at && !still ? "is-now" : ""].join(" ");

  return (
    <div className="fossil-tracks-teach">
      <TracksBoard size={size} prints={[...others, ...walked]} lit={still ? null : at} grooves={level < 4 ? groovesOf(path.slice(0, at + 1)) : []} />
      <div className="fossil-tracks-steps" role="img" aria-label={FOSSILTRACKS.pattern}>
        {groups.map((first) => (
          <span key={first} className="fossil-tracks-group">
            {moves.slice(first, first + pattern.length).map((move, i) => <StepChip key={i} move={move} state={chipState(first + i + 1)} />)}
          </span>
        ))}
      </div>
    </div>
  );
}
