// Mirrors that turn, and the pace and sounds of one shot of light.
import { useState } from "react";
import { otherSlant, type Beam, type LaserLayout, type Slant } from "../../../../engine/mech/spy-laser/optics";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { reducedMotion } from "../../exercises/shared";

const CELL_MS = 110;
/** However long the way, the light arrives by then. */
const FLIGHT_MS = 1900;

/** Milliseconds per cell; 0 = the light is simply there. */
export const paceOf = (beam: Beam) => (reducedMotion() ? 0 : Math.min(CELL_MS, FLIGHT_MS / beam.length));

export const angleOf = (slant: Slant) => (slant === "/" ? -45 : 45);

export function useMirrors(start: readonly Slant[]) {
  const [slants, setSlants] = useState<Slant[]>(() => [...start]);
  const [angles, setAngles] = useState<number[]>(() => start.map(angleOf));
  const turn = (mirror: number) => {
    setSlants((now) => now.map((slant, i) => (i === mirror ? otherSlant(slant) : slant)));
    setAngles((now) => now.map((angle, i) => (i === mirror ? angle + 90 : angle)));
  };
  return { slants, angles, turn };
}

/** Plays what the light does, in time with the picture. */
export function playBeam(lab: LaserLayout, beam: Beam, pace: number, later: (fn: () => void, ms: number) => void): void {
  spySfx.laser();
  beam.bounces.forEach((hit, i) => later(() => spySfx.reflect(i + 1), hit.at * pace));
  beam.gems.forEach((hit, i) => later(() => spySfx.gem(i + 1), hit.at * pace));
  if (beam.gems.length < lab.gems.length) later(() => spySfx.fizzle(), beam.length * pace);
}
