// Rulers and squared paper for DesignStage, to scale.
import type { Project } from "./designSight";

const steps = (from: number, to: number, by: number) => Array.from({ length: Math.floor((to - from) / by + 1e-6) + 1 }, (_, i) => from + i * by);

/** Standing ruler, right edge at `x`, 0 at the plate. A line every 5 mm, a number every 10. `mark` = a dotted level line at that height, out to `level`. `fine`: drawn in mm, not px. */
export function TallRuler({ at, x, max, thick = 10, mark, level, fine = false }: { at: Project; x: number; max: number; thick?: number; mark?: number; level?: number; fine?: boolean }) {
  const [x1, y0] = at(x, 0);
  const [x0] = at(x - thick, 0);
  const y1 = at(x, max + 3)[1];
  const wide = x1 - x0;
  const font = fine ? 5 : Math.min(17, Math.max(11, wide * 0.46));
  const pen = fine ? 0.35 : 1;
  return (
    <g className={`pl-d-ruler ${fine ? "is-fine" : ""}`}>
      <rect x={x0} y={y1} width={wide} height={y0 - y1} rx={5 * pen} />
      {steps(0, max, 5).map((z) => {
        const y = at(x, z)[1];
        const ten = z % 10 === 0;
        return (
          <g key={z}>
            <path d={`M${x1} ${y}h${-wide * (ten ? 0.34 : 0.2)}`} strokeWidth={(ten ? 2.2 : 1.6) * pen} />
            {ten && z > 0 && <text x={x0 + wide * (fine ? 0.63 : 0.6)} y={y + font * 0.36} fontSize={font} textAnchor="end">{z}</text>}
          </g>
        );
      })}
      {mark !== undefined && <path className="pl-d-ruler-level" d={`M${x1} ${at(x, mark)[1]}H${at(level ?? -x * 0.6, mark)[0]}`} />}
    </g>
  );
}

/** Lying ruler under the plate; its 0 sits at the left edge of the base. */
export function WideRuler({ at, from, max, thick = 10, drop = 4, mark }: { at: Project; from: number; max: number; thick?: number; drop?: number; mark?: number }) {
  const [x0, y0] = at(from, -drop);
  const [x1, y1] = [at(from + max, 0)[0], at(from, -drop - thick)[1]];
  const tall = y1 - y0;
  const font = Math.min(17, Math.max(11, tall * 0.46));
  return (
    <g className="pl-d-ruler">
      <rect x={x0 - 4} y={y0} width={x1 - x0 + 14} height={tall} rx="5" />
      {steps(0, max, 5).map((mm) => {
        const x = at(from + mm, 0)[0];
        const ten = mm % 10 === 0;
        return (
          <g key={mm}>
            <path d={`M${x} ${y0}v${tall * (ten ? 0.38 : 0.24)}`} strokeWidth={ten ? 2.2 : 1.6} />
            {ten && <text x={x} y={y1 - tall * 0.12} fontSize={font} textAnchor="middle">{mm}</text>}
          </g>
        );
      })}
      {mark !== undefined && [0, mark].map((mm) => (
        <path key={mm} className="pl-d-ruler-level" d={`M${at(from + mm, 0)[0]} ${y0}V${at(from, 7)[1]}`} />
      ))}
    </g>
  );
}

/**
 * Squared paper: one square = one block of `cell` mm. Heights are numbered up
 * the side; `across` numbers the squares from the middle out along the bottom.
 */
export function SquaredPaper({ at, cell, half, tall, across = true }: { at: Project; cell: number; half: number; tall: number; across?: boolean }) {
  const top = tall * cell;
  const side = half * cell;
  const square = at(cell, 0)[0] - at(0, 0)[0];
  const font = Math.min(16, Math.max(10.5, square * 0.62));
  return (
    <g className="pl-d-paper">
      {steps(-half, half, 1).map((i) => <path key={`x${i}`} className={i === 0 ? "is-axis" : ""} d={`M${at(i * cell, 0)}L${at(i * cell, top)}`} />)}
      {steps(0, tall, 1).map((i) => <path key={`z${i}`} className={i === 0 ? "is-floor" : ""} d={`M${at(-side, i * cell)}L${at(side, i * cell)}`} />)}
      {steps(1, tall, 1).map((i) => {
        const [x, y] = at(side, (i - 0.5) * cell);
        return <text key={`n${i}`} x={x + 5} y={y + font * 0.36} fontSize={font}>{i}</text>;
      })}
      {across && steps(1, half, 1).flatMap((i) => [-1, 1].map((way) => {
        // Low enough to clear the front rim of a wide model.
        const [x, y] = at(way * (i - 0.5) * cell, -0.21 * side);
        return <text key={`m${i * way}`} x={x} y={y + font * 1.05} fontSize={font} textAnchor="middle">{i}</text>;
      }))}
    </g>
  );
}
