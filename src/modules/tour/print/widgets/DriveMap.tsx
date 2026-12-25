// The teach drawing for "drive": the plate as a drawing, the way to the star
// drawn as three coloured strokes, one after the other, with their numbers.
import type { CSSProperties } from "react";
import { SPACE } from "../../../../strings/print/space";
import { INK } from "../art2d/ink";
import { useLoop } from "../art2d/useFlat";
import { AXES, AXIS_INK, type Spot } from "./driveScene";
import { iso, isoBox } from "./spaceGeo";
import { IsoPlate } from "./spaceIso";

const S = SPACE.drive;

export function DriveMap({ size, goal }: { size: number; goal: Spot }) {
  const [x, y, z] = goal;
  // 0 nothing yet · 1 X · 2 X and Y · 3 all three, and it rests there.
  const shown = [1, 2, 3, 3, 3][useLoop(5, 850, 4)];
  const stops: Spot[] = [[0, 0, 0], [x, 0, 0], [x, y, 0], [x, y, z]];
  const [sx, sy] = iso(goal);
  const line = (a: Spot, b: Spot) => {
    const [[x1, y1], [x2, y2]] = [iso(a), iso(b)];
    return { x1, y1, x2, y2 };
  };
  const steps = Array.from({ length: size + 1 }, (_, i) => i);
  return (
    <div className="pl-drive-lesson">
      <svg className="pl-iso pl-drive-map" viewBox={isoBox(size, size, z + 0.6, 0.5)} aria-hidden="true">
        <IsoPlate w={size} d={size} rim={0.5} />
        {steps.map((i) => (
          <g key={i} stroke={INK.plateLight} strokeWidth="2">
            <line {...line([i, 0, 0], [i, size, 0])} />
            <line {...line([0, i, 0], [size, i, 0])} />
          </g>
        ))}
        <line {...line([x, y, 0], goal)} stroke="#ffd166" strokeWidth="3" strokeDasharray="4 7" />
        {AXES.map((axis, i) => (goal[i] > 0 && shown > i
          ? <line key={axis} className="pl-drive-stroke" {...line(stops[i], stops[i + 1])} pathLength={1} stroke={AXIS_INK[axis]} strokeWidth="9" strokeLinecap="round" />
          : null))}
        <g transform={`translate(${sx} ${sy})`}>
          <path className={shown === 3 ? "pl-drive-star is-lit" : "pl-drive-star"} d="M0-21 6-7l15 1-11 10 4 15L0 11l-14 8 4-15L-21-6-6-7z" />
        </g>
      </svg>
      <div className="pl-drive-legend">
        {AXES.map((axis, i) => (
          <span key={axis} className={`is-${axis} ${shown > i ? "is-on" : ""}`} style={{ "--ink": AXIS_INK[axis] } as CSSProperties}>
            <b>{axis.toUpperCase()}{goal[i]}</b> {S.along[axis]}
          </span>
        ))}
      </div>
    </div>
  );
}
