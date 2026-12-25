// spy-laser — turn the mirrors while the laser is off, then FIRE once. The
// light flies, the engine says where; the report goes out when it has landed.
import { useEffect, useMemo, useRef, useState } from "react";
import { spySfx } from "../../../../engine/feedback/spySfx";
import type { SpyLaserPayload } from "../../../../engine/mech/spy-laser";
import { laserVerdict, nearestSolution, slantsOf, startSlants, trace, type Beam } from "../../../../engine/mech/spy-laser/optics";
import { SPYLASER } from "../../../../strings/mech/spy-laser";
import { Icon } from "../../../../ui/icons/Icon";
import { useTimers } from "../../exercises/shared";
import type { MechExerciseProps, MechTeachProps } from "../contract";
import { LaserBoard } from "./LaserBoard";
import { angleOf, paceOf, playBeam, useMirrors } from "./useMirrors";
import "./spy-laser.css";

export { LaserDemo as SpyLaserDemo } from "./LaserDemo";

/** Time to enjoy (or read) the finished picture before the report. */
const LANDED_MS = 1000;
const TEACH_REST_MS = 2400;

export function SpyLaserExercise({ payload, disabled, onSubmit }: MechExerciseProps<SpyLaserPayload>) {
  const { slants, angles, turn } = useMirrors(startSlants(payload));
  const [beam, setBeam] = useState<Beam | null>(null);
  const later = useTimers();
  const submit = useRef(onSubmit);
  useEffect(() => {
    submit.current = onSubmit;
  });
  const locked = disabled || beam !== null;

  const tap = (mirror: number) => {
    if (locked) return;
    spySfx.turn();
    turn(mirror);
  };
  const fire = () => {
    if (locked) return;
    const flight = trace(payload, slants);
    const pace = paceOf(flight);
    setBeam(flight);
    playBeam(payload, flight, pace, later);
    later(() => submit.current(laserVerdict(payload, slants)), flight.length * pace + LANDED_MS);
  };

  return (
    <div className="spy-laser-ex" data-testid="spy-laser">
      <LaserBoard lab={payload} angles={angles} slants={slants} beam={beam} pace={beam ? paceOf(beam) : 0} dots={payload.preview} onTurn={tap} disabled={locked} />
      <button type="button" className={`tbtn tbtn-go spy-laser-fire ${beam ? "is-on" : ""}`} data-testid="spy-laser-fire" disabled={locked} onClick={fire}>
        <Icon name="laser" size={32} />{beam ? SPYLASER.zap : SPYLASER.fire}
      </button>
      <span className="spy-laser-sr" aria-live="polite">{beam && SPYLASER.lit(beam.gems.length, payload.gems.length)}</span>
    </div>
  );
}

/** The solved lab, the light flying round again and again; arrows on the mirrors that had to turn. */
export function SpyLaserTeach({ payload, submitted }: MechTeachProps<SpyLaserPayload>) {
  const { solved, arrows, beam, pace } = useMemo(() => {
    const from = slantsOf(payload, submitted);
    const best = nearestSolution(payload, from);
    const flight = trace(payload, best);
    return { solved: best, arrows: best.flatMap((slant, i) => (slant === from[i] ? [] : [i])), beam: flight, pace: paceOf(flight) };
  }, [payload, submitted]);
  const [shot, setShot] = useState(0);
  useEffect(() => {
    if (pace === 0) return undefined;
    const id = window.setInterval(() => setShot((n) => n + 1), beam.length * pace + TEACH_REST_MS);
    return () => window.clearInterval(id);
  }, [beam, pace]);
  return <LaserBoard lab={payload} angles={solved.map(angleOf)} slants={solved} beam={beam} shot={shot} pace={pace} arrows={arrows} className="is-teach" />;
}
