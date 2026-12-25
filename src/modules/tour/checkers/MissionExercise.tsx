// checkers-mission — move your checkers to reach a goal within a move budget.
// Pick a checker up and carry it to a dot (drag and drop), or tap it (auto-
// picked when only one can move) and then tap a dot. After a jump the same
// checker keeps jumping while it can. Self-submitting: the verdict comes from
// useMission.
import { useRef, useState, type CSSProperties } from "react";
import type { MissionPayload } from "../../../engine/checkers/types";
import { CHECKERS } from "../../../strings/checkers";
import { CheckerPiece } from "../../../ui/checkers/CheckerPiece";
import { CheckersBoard } from "../../../ui/checkers/CheckersBoard";
import { AimGlyph, StarGlyph } from "../../../ui/checkers/Glyphs";
import type { WidgetProps } from "../exercises/shared";
import { hasRivals, missionTints } from "./missionLook";
import { useMission, type Mission } from "./useMission";

const S = CHECKERS.exercise;

interface Flight {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
}

/** What to do, as a picture: stars / jumps show a running count. */
function GoalChip({ payload, mission }: { payload: MissionPayload; mission: Mission }) {
  if (payload.goal === "stars") {
    return (
      <>
        <StarGlyph size={30} />
        <span className="ckr-goal-num" data-testid="mission-stars">{mission.starsGot}/{payload.stars.length}</span>
        <span className="ckr-sr">{S.starsGot(mission.starsGot, payload.stars.length)}</span>
      </>
    );
  }
  if (payload.goal === "capture") {
    const got = payload.targets.length - mission.state.targetsLeft.length;
    return (
      <>
        <AimGlyph size={28} />
        <span className="ckr-goal-num">{got}/{payload.targets.length}</span>
        <span className="ckr-sr">{S.capturesGot(got, payload.targets.length)}</span>
      </>
    );
  }
  return (
    <>
      <CheckerPiece kind="K" size={34} />
      <span className="ckr-sr">{S.goalCrown}</span>
    </>
  );
}

function helpLine(goal: MissionPayload["goal"], mission: Mission): string {
  if (mission.phase === "won") return S.won;
  if (mission.phase === "out") return S.outOfMoves;
  if (mission.state.chain !== null) return S.keepJumping;
  if (mission.forced) return S.mustJump;
  return S.missionHelp[goal](mission.single);
}

export function MissionExercise({ payload, disabled, onSubmit }: WidgetProps<MissionPayload>) {
  const root = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const [flights, setFlights] = useState<Flight[]>([]);

  /** A collected star flies from its square to the counter. */
  const flyStar = (sq: number) => {
    const from = root.current?.querySelector(`[data-testid="sq-${sq}"]`)?.getBoundingClientRect();
    const to = chip.current?.getBoundingClientRect();
    const base = root.current?.getBoundingClientRect();
    if (!from || !to || !base) return;
    const size = from.width * 0.66;
    const x = from.left - base.left + (from.width - size) / 2;
    const y = from.top - base.top + (from.height - size) / 2;
    setFlights((now) => [...now, {
      id: now.length, x, y, size,
      dx: to.left - base.left + 8 - x - (size - 30) / 2,
      dy: to.top - base.top + (to.height - 30) / 2 - y - (size - 30) / 2,
    }]);
  };

  const mission = useMission(payload, disabled, onSubmit, flyStar);
  const { state, phase } = mission;
  const left = payload.budget - state.used;
  const targets = payload.goal === "capture" ? state.targetsLeft : [];

  return (
    <div className={`ckr-ex ckr-mission is-${phase}`} ref={root} data-testid="checkers-mission" data-phase={phase}>
      <div className="ckr-bar">
        <div className={`ckr-goal is-${payload.goal}`} ref={chip} key={mission.starsGot + state.targetsLeft.length}>
          <GoalChip payload={payload} mission={mission} />
        </div>
        <p className="ckr-help" aria-live="polite" key={`${phase}${state.chain ?? ""}`}>{helpLine(payload.goal, mission)}</p>
        <div className="ckr-pips" role="img" aria-label={S.movesLeft(left)} data-testid="mission-moves" data-left={left}>
          {Array.from({ length: payload.budget }, (_, i) => (
            <span key={i} className={`ckr-pip ${i < left ? "is-left" : "is-used"}`} />
          ))}
        </div>
      </div>
      <CheckersBoard
        board={state.board} pieceKeys={mission.keys} selected={mission.active} hints={mission.hints} dots={mission.dots}
        stars={state.starsLeft} targets={targets} tints={missionTints(payload, state, mission.last?.from ?? null)}
        bursts={mission.bursts} tray={hasRivals(payload.board)} wobble={mission.wobble} onSquare={mission.tap} draggable={mission.movable}
        onGrab={mission.grab} onDrop={mission.drop} disabled={disabled || phase !== "play"}
      />
      {flights.map((flight) => (
        <span
          key={flight.id} className="ckr-fly" aria-hidden="true"
          style={{ left: flight.x, top: flight.y, width: flight.size, height: flight.size, "--dx": `${flight.dx}px`, "--dy": `${flight.dy}px` } as CSSProperties}
        >
          <span><StarGlyph /></span>
          <span><StarGlyph /></span>
          <span><StarGlyph /></span>
        </span>
      ))}
    </div>
  );
}
