// The spark that jumps between two matched cards: a little drawn lightning
// thread from card to card with a star at each end. Purely decoration, drawn
// over the board; it fades out on its own.
import type { Spark } from "./useSparks";

const STAR = "M0-11 2.6-2.6 11 0 2.6 2.6 0 11-2.6 2.6-11 0-2.6-2.6Z";

export function Sparks({ sparks }: { sparks: Spark[] }) {
  if (sparks.length === 0) return null;
  return (
    <svg className="kx-sparks" aria-hidden="true">
      {sparks.map((spark) => (
        <g key={spark.n} className="kx-spark">
          <path className="kx-spark-ink" d={spark.path} pathLength={1} />
          <path className="kx-spark-line" d={spark.path} pathLength={1} />
          {spark.ends.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}><path className={`kx-spark-star is-${i}`} d={STAR} /></g>
          ))}
        </g>
      ))}
    </svg>
  );
}
