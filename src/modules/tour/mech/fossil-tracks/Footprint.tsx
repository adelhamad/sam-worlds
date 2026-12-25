// One embossed footprint, drawn around (0,0) in a 100-unit square, toes up at 0°.
// The light always comes from the top left, however the foot is turned.
import type { Foot } from "../../../../engine/mech/fossil-tracks/trail";

const SHAPE: Record<Foot, string> = {
  // a meat-eater's foot: three long clawed toes and a heel
  three:
    "M0 34 C-9 34 -13 25 -12 15 C-13 9 -19 5 -25 0 C-32 -6 -36 -14 -37 -25 C-31 -23 -20 -18 -13 -8 "
    + "C-12 -20 -8 -34 0 -44 C8 -34 12 -20 13 -8 C20 -18 31 -23 37 -25 C36 -14 32 -6 25 0 C19 5 13 9 12 15 C13 25 9 34 0 34 Z",
  // a long-neck's foot: a round pad with short toes in front
  round:
    "M0 34 C-19 34 -30 21 -30 4 C-30 -3 -29 -8 -27 -12 C-34 -17 -33 -28 -25 -30 C-20 -31 -16 -28 -14 -25 "
    + "C-15 -34 -8 -40 0 -40 C8 -40 15 -34 14 -25 C16 -28 20 -31 25 -30 C33 -28 34 -17 27 -12 C29 -8 30 -3 30 4 C30 21 19 34 0 34 Z",
};
const INNER: Record<Foot, string> = {
  three: "M0 26 C-5 26 -7 20 -6 13 C-6 2 -5 -14 0 -28 C5 -14 6 2 6 13 C7 20 5 26 0 26 Z",
  round: "M0 26 C-14 26 -22 17 -22 5 C-22 -7 -13 -14 0 -14 C13 -14 22 -7 22 5 C22 17 14 26 0 26 Z",
};

export interface FootprintProps {
  foot: Foot;
  angle?: number;
  /** Left foot (-1) or right foot (1): beside the walking line, turned out a little. */
  side?: -1 | 0 | 1;
}

export function Footprint({ foot, angle = 0, side = 0 }: FootprintProps) {
  const turn = `rotate(${angle}) translate(${side * 11} 0) rotate(${side * 7}) scale(0.86)`;
  return (
    <g>
      <g transform="translate(2 5)"><path className="ft-rim" d={SHAPE[foot]} transform={turn} /></g>
      <path className="ft-hole" d={SHAPE[foot]} transform={turn} />
      <g transform="translate(1.5 3)"><path className="ft-floor" d={INNER[foot]} transform={turn} /></g>
    </g>
  );
}

/** A flat foot for chips and counters. */
export function FootIcon({ foot }: { foot: Foot }) {
  return <svg viewBox="-42 -48 84 88" className="fossil-tracks-foot" aria-hidden="true"><path d={SHAPE[foot]} /></svg>;
}
