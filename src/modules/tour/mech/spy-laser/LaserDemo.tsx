// The opening demo: a mirror turns, the light goes off and finds the gem, over
// and over. The child can turn the mirrors too; the light follows their work.
import { useEffect, useRef, useState } from "react";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { allLit, nearestSolution, startSlants, trace, type Beam, type LaserLayout } from "../../../../engine/mech/spy-laser/optics";
import { SPYLASER } from "../../../../strings/mech/spy-laser";
import { useTimers } from "../../exercises/shared";
import type { MechDemoProps } from "../contract";
import { LaserBoard } from "./LaserBoard";
import { paceOf, playBeam, useMirrors } from "./useMirrors";

const ONE_MIRROR: LaserLayout = { size: 3, laser: { cell: 6, dir: 1 }, mirrors: [{ cell: 7, slant: "\\" }], crates: [3], gems: [1] };
const TWO_GEMS: LaserLayout = { size: 3, laser: { cell: 6, dir: 1 }, mirrors: [{ cell: 2, slant: "/" }, { cell: 8, slant: "/", bolted: true }], crates: [3], gems: [5, 0] };
const CUBE: LaserLayout = { size: 3, laser: { cell: 3, dir: 1 }, mirrors: [{ cell: 5, slant: "\\" }], crates: [], gems: [1, 2], splitter: { cell: 4, slant: "/" } };

const LOOK_MS = 1100;
const AIM_MS = 750;
const ENJOY_MS = 1800;

export function LaserDemo({ level, onPlay }: MechDemoProps) {
  const lab = [ONE_MIRROR, ONE_MIRROR, TWO_GEMS, CUBE][level - 1] ?? ONE_MIRROR;
  const { slants, angles, turn } = useMirrors(startSlants(lab));
  const [beam, setBeam] = useState<Beam | null>(null);
  const [shot, setShot] = useState(0);
  const [played, setPlayed] = useState(false);
  /** The child has just turned a mirror: shoot with it as it is. */
  const [theirs, setTheirs] = useState(false);
  const later = useTimers();

  const tick = useRef(() => {});
  useEffect(() => {
    tick.current = () => {
      if (beam) {
        setBeam(null);
        setTheirs(false);
        if (allLit(lab, beam)) startSlants(lab).forEach((slant, i) => slant !== slants[i] && turn(i));
        return;
      }
      const goal = nearestSolution(lab, slants);
      const next = slants.findIndex((slant, i) => slant !== goal[i]);
      if (next >= 0 && !theirs) { turn(next); return; }
      const flight = trace(lab, slants);
      setBeam(flight);
      setShot((n) => n + 1);
      if (theirs) playBeam(lab, flight, paceOf(flight), later);
    };
  });

  const state = `${slants.join("")}${shot}${beam ? "on" : "off"}`;
  const solved = allLit(lab, trace(lab, slants));
  const flying = beam ? beam.length * paceOf(beam) + ENJOY_MS : null;
  const wait = flying ?? (solved || theirs ? AIM_MS : LOOK_MS);
  useEffect(() => {
    const id = window.setTimeout(() => tick.current(), wait);
    return () => window.clearTimeout(id);
  }, [state, wait]);

  const tap = (mirror: number) => {
    spySfx.turn();
    setBeam(null);
    setTheirs(true);
    setPlayed(true);
    turn(mirror);
    onPlay();
  };
  return (
    <div className="spy-laser-demo">
      <LaserBoard lab={lab} angles={angles} slants={slants} beam={beam} shot={shot} pace={beam ? paceOf(beam) : 0} onTurn={tap} dots className="is-demo" />
      <p className={`spy-laser-try ${played ? "is-done" : ""}`}>{SPYLASER.tryIt}</p>
    </div>
  );
}
