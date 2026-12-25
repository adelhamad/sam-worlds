// Drawn parts of `code`: the striped measuring tape and a flat picture of a
// program for the teach card.
import { lineSpan } from "../../../../engine/print/codeShape";
import type { CodeLine } from "../../../../engine/print/types";
import { COLOURS } from "./designTwin";
import type { Project } from "./designSight";
import { facingFor, halfOf, tapeOf, topOf, widestOf, type Tape } from "./codeTape";

/** One stripe per block, so that the number can be counted. */
export function TapeInk({ at, cell, tape }: { at: Project; cell: number; tape: Tape }) {
  const { from, to, count } = tape;
  const spot = (t: number) => at((from[0] + (to[0] - from[0]) * t) * cell, (from[1] + (to[1] - from[1]) * t) * cell);
  const [a, b] = [spot(0), spot(1)];
  const standing = from[0] === to[0];
  const end = ([x, y]: [number, number]) => (standing ? `M${x - 9} ${y}h18` : `M${x} ${y - 9}v18`);
  return (
    <g className="pl-code-tape">
      <path className="is-rim" d={`M${a}L${b}${end(a)}${end(b)}`} />
      {Array.from({ length: count }, (_, i) => <path key={i} className={i % 2 ? "is-dark" : "is-light"} d={`M${spot(i / count)}L${spot((i + 1) / count)}`} />)}
      <path className="is-end" d={`${end(a)}${end(b)}`} />
    </g>
  );
}

const U = 12;
const flat: Project = (across, up) => [across * U, -up * U];

export function CodePicture({ lines, fit, line, name }: { lines: CodeLine[]; fit: CodeLine[][]; line: number; name: string }) {
  const facing = facingFor(name);
  const half = (Math.max(...fit.map(widestOf)) + 1) * U;
  const top = Math.max(...fit.map(topOf)) * U;
  return (
    <svg className="pl-code-picture" viewBox={`${-half} ${-top - 10} ${half * 2} ${top + 18}`} aria-hidden="true">
      {lines.map((one, i) => {
        const [low, high] = lineSpan(one);
        const wide = halfOf(one, facing) * U;
        const look = { fill: COLOURS.lines[i], style: { filter: i === line ? undefined : "brightness(0.62)" } };
        return one.shape === "sphere"
          ? <circle key={i} cx="0" cy={-one.up * U} r={wide} {...look} />
          : <rect key={i} x={-wide} y={-high * U} width={wide * 2} height={(high - low) * U} rx="2" {...look} />;
      })}
      <path d={`M${-half} 0H${half}`} stroke="#8aa2dc" strokeWidth="2.4" />
      <TapeInk at={flat} cell={1} tape={tapeOf(lines, line, name)} />
    </svg>
  );
}
