// Numbered solution arrows drawn over the checkers board, 100 SVG units per
// square. Checkers only ever move on diagonals, so every arrow is straight.
import { colOf, rowOf } from "../../engine/checkers/rules";
import type { BoardArrow } from "./boardTypes";

type Pt = [number, number];

const U = 100; // SVG units per square
const START_GAP = 30; // leave the checker's square visible
const TIP_GAP = 14;
const HEAD = 30;
const HEAD_HALF = 20;

function centre(sq: number, size: number): Pt {
  return [(colOf(sq, size) + 0.5) * U, (rowOf(sq, size) + 0.5) * U];
}

/** The point `dist` units from `origin` on the way to `aim`. */
function toward(origin: Pt, aim: Pt, dist: number): Pt {
  const len = Math.hypot(aim[0] - origin[0], aim[1] - origin[1]) || 1;
  return [origin[0] + ((aim[0] - origin[0]) / len) * dist, origin[1] + ((aim[1] - origin[1]) / len) * dist];
}

function fmt(points: Pt[]): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function Arrow({ arrow, size }: { arrow: BoardArrow; size: number }) {
  const start = centre(arrow.from, size);
  const end = centre(arrow.to, size);
  const tip = toward(end, start, TIP_GAP);
  const neck = toward(tip, start, HEAD);
  const dx = (tip[0] - neck[0]) / HEAD;
  const dy = (tip[1] - neck[1]) / HEAD;
  const head: Pt[] = [tip, [neck[0] - dy * HEAD_HALF, neck[1] + dx * HEAD_HALF], [neck[0] + dy * HEAD_HALF, neck[1] - dx * HEAD_HALF]];
  const line = fmt([toward(start, end, START_GAP), neck]);
  const badge: Pt = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2];
  return (
    <g>
      <polyline className="ckr-arrow-edge" points={line} />
      <polygon className="ckr-arrow-edge" points={fmt(head)} />
      <polyline className="ckr-arrow-line" points={line} />
      <polygon className="ckr-arrow-head" points={fmt(head)} />
      {arrow.label && (
        <>
          <circle className="ckr-arrow-badge" cx={badge[0]} cy={badge[1]} r={19} />
          <text className="ckr-arrow-num" x={badge[0]} y={badge[1]} dy="9">{arrow.label}</text>
        </>
      )}
    </g>
  );
}

export function BoardArrows({ arrows, size }: { arrows: BoardArrow[]; size: number }) {
  return (
    <svg className="ckr-arrows" viewBox={`0 0 ${size * U} ${size * U}`} aria-hidden="true" focusable="false">
      {arrows.map((arrow, i) => <Arrow key={`${arrow.from}-${arrow.to}-${i}`} arrow={arrow} size={size} />)}
    </svg>
  );
}
