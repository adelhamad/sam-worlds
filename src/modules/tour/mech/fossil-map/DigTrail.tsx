// fossil-map — the dotted walk from the start to the square to dig, drawn leg
// by leg with a number on every step. Pure CSS delays: remount (key) to replay.
import type { CSSProperties } from "react";
import { columnLetter, walk, type Square, type Step } from "../../../../engine/mech/fossil-map/grid";
import { legDelay, STEP, type Route } from "./route";

const DOTS = [0.3, 0.5, 0.7];

const at = (seconds: number) => ({ "--d": `${seconds.toFixed(2)}s` }) as CSSProperties;

/** Level 1 reads the edge of the map: letters on the way across, numbers on the way up. */
const edgeLabel = (step: Step) => (step.leg === 0 ? columnLetter(step.col) : String(step.row + 1));

export function DigTrail({ route, size }: { route: Route; size: number }) {
  const { start, legs, labels } = route;
  const steps = walk(start, legs);
  const x = (sq: Square) => sq.col * 100 + 50;
  const y = (sq: Square) => (size - 1 - sq.row) * 100 + 50;
  return (
    <svg className="fossil-map-trail" viewBox={`0 0 ${size * 100} ${size * 100}`} aria-hidden="true">
      {steps.map((step, i) => {
        const from = steps[i - 1] ?? start;
        const when = legDelay(legs, step.leg) + (step.count - 1) * STEP;
        const last = i === steps.length - 1;
        return (
          <g key={`${step.col}:${step.row}`} className={`fossil-map-leg-${step.leg}`}>
            {from.col >= 0 && DOTS.map((t, k) => (
              <circle key={t} className="fossil-map-dot" r="8" cx={x(from) + (x(step) - x(from)) * t} cy={y(from) + (y(step) - y(from)) * t} style={at(when + k * 0.07)} />
            ))}
            <g transform={last ? `translate(${x(step) - 26} ${y(step) - 24}) scale(0.78)` : `translate(${x(step)} ${y(step)})`}>
              <g className="fossil-map-step" style={at(when + 0.2)}>
                <circle r="32" />
                <text y="16">{labels ? edgeLabel(step) : step.count}</text>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
