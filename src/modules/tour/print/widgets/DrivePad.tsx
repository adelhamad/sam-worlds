// The six drive buttons. Each axis has its colour, and every button lies in the
// direction the nozzle will go ON SCREEN: the pad is slanted like the plate.
import type { CSSProperties } from "react";
import { SPACE } from "../../../../strings/print/space";
import { AXES, type Axis, type Spot } from "./driveScene";

const S = SPACE.drive;
/** Where "up" along each axis points on screen, degrees clockwise from "right". */
const POINTS: Record<"corner" | "above", Record<Axis, number>> = {
  corner: { x: 14, y: -37, z: -90 },
  above: { x: 0, y: -90, z: -90 },
};

export function AxisArrow({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 48 48" className="pl-drive-arrow" style={{ transform: `rotate(${turn}deg)` }} aria-hidden="true">
      <path d="M8 24h26M23 11l14 13-14 13" fill="none" stroke="currentColor" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface PadProps {
  at: Spot;
  size: number;
  above: boolean;
  disabled: boolean;
  onStep: (axis: number, by: 1 | -1) => void;
}

export function DrivePad({ at, size, above, disabled, onStep }: PadProps) {
  return (
    <div className="pl-drive-pad">
      <svg className="pl-drive-tracks" viewBox="0 0 370 210" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 50 320 160" className="is-x" />
        <path d="M110 160 260 50" className="is-y" />
      </svg>
      {AXES.flatMap((axis, i) => ([1, -1] as const).map((by) => {
        const way = by > 0 ? "up" : "down";
        const stuck = by > 0 ? at[i] >= size : at[i] <= 0;
        return (
          <button
            key={axis + way} type="button" className={`pl-drive-btn is-${axis} is-${way}`} data-testid={`pl-axis-${axis}-${way}`}
            aria-label={S.ways[axis][way]} disabled={disabled || stuck} onClick={() => onStep(i, by)}
          >
            <AxisArrow turn={POINTS[above ? "above" : "corner"][axis] + (by > 0 ? 0 : 180)} />
            <b>{axis.toUpperCase()}</b>
          </button>
        );
      }))}
    </div>
  );
}

/** "X3 Y1 Z2" in the colours of the axes. */
export function Numbers({ at, label, strong = false, testId }: { at: Spot; label: string; strong?: boolean; testId?: string }) {
  return (
    <span className={`pl-drive-nums ${strong ? "is-goal" : ""}`} data-testid={testId}>
      <small>{label}</small>
      {AXES.map((axis, i) => (
        <b key={axis} className={`is-${axis}`}>
          {axis.toUpperCase()}<i key={at[i]} style={{ "--n": at[i] } as CSSProperties}>{at[i]}</i>
        </b>
      ))}
    </span>
  );
}
