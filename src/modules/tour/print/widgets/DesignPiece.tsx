// A chess piece drawn flat, straight from its solids and exactly to scale: for
// the chips of `ask` and the teach cards, where a 3D view would be too much.
import type { ReactNode } from "react";
import type { Solid } from "../../../../engine/print/types";
import type { Tone } from "./designShape";
import type { Project } from "./designSight";
import { TallRuler } from "./DesignInk";


const deg = Math.PI / 180;
const front = (solid: Solid) => solid.kind === "arc" && Math.sin(((solid.from + solid.to) / 2) * deg) < 0;
/** Back walls first, thin slabs before thick ones, balls last. */
function depth(solid: Solid): number {
  if (solid.kind === "arc") return front(solid) ? 2 : -1;
  if (solid.kind === "slab") return 1 + solid.thick / 1000;
  return solid.kind === "ball" ? 3 : 0;
}

/** Drawn in mm, y down, standing on 0. */
export function PieceShape({ solids, tone }: { solids: Solid[]; tone: Tone }) {
  const [fill, deep, light] = tone;
  return (
    <g strokeLinejoin="round">
      {[...solids].sort((a, b) => depth(a) - depth(b)).map((solid, i) => {
        switch (solid.kind) {
          case "spin": {
            const [x, , z] = solid.at ?? [0, 0, 0];
            const side = (way: number) => solid.profile.map(([r, h]) => `${(x + r * way).toFixed(2)},${(-z - h).toFixed(2)}`);
            const half = [...side(1), ...solid.profile.map(([r, h]) => `${(x + r * 0.35).toFixed(2)},${(-z - h).toFixed(2)}`).reverse()].join(" ");
            return <g key={i}><polygon points={[...side(-1), ...side(1).reverse()].join(" ")} fill={fill} /><polygon points={half} fill={deep} opacity="0.5" /></g>;
          }
          case "slab": return <polygon key={i} points={solid.outline.map(([x, z]) => `${x},${-z}`).join(" ")} fill={fill} stroke={deep} strokeWidth="0.5" />;
          case "box": return <rect key={i} x={solid.at[0] - solid.size[0] / 2} y={-solid.at[2] - solid.size[2]} width={solid.size[0]} height={solid.size[2]} fill={light} stroke={deep} strokeWidth="0.6" />;
          case "ball": return solid.at[1] < 0 ? <circle key={i} cx={solid.at[0]} cy={-solid.at[2]} r={solid.r * 0.8} fill={deep} /> : null;
          case "arc": {
            const xs = Array.from({ length: 13 }, (_, k) => Math.cos((solid.from + ((solid.to - solid.from) * k) / 12) * deg) * solid.outer);
            const [low, high] = [Math.min(...xs), Math.max(...xs)];
            return <rect key={i} x={low} y={-solid.z - solid.tall} width={high - low} height={solid.tall} fill={front(solid) ? fill : deep} />;
          }
          default: return null;
        }
      })}
    </g>
  );
}

const flat: Project = (across, up) => [across, -up];

interface PieceFigureProps {
  solids: Solid[];
  tone: Tone;
  /** Highest mm in the picture (the same for two that are compared). */
  high: number;
  half: number;
  /** Level line at the ruler. */
  tall?: number;
  children?: ReactNode;
}

/** The piece beside a ruler. */
export function PieceFigure({ solids, tone, high, half, tall, children }: PieceFigureProps) {
  const left = -half - 13;
  return (
    <svg className="pl-d-figure" viewBox={`${left - 1} ${-high - 4} ${half * 2 + 18} ${high + 7}`} aria-hidden="true">
      <TallRuler at={flat} x={-half - 3} max={Math.floor(high / 10) * 10} mark={tall} fine />
      <path d={`M${-half - 2} 0.6H${half + 2}`} stroke="#8aa2dc" strokeWidth="1.2" strokeLinecap="round" />
      <PieceShape solids={solids} tone={tone} />
      {children}
    </svg>
  );
}

/** The battlements from above: count the gaps. Radius 40, middle at 0, 0. */
export function RingFromTop({ notches, tone }: { notches: number; tone: Tone }) {
  const step = 360 / notches;
  const gap = step * 0.36;
  const spot = (angle: number, r: number) => `${(Math.cos(angle * deg) * r).toFixed(1)} ${(-Math.sin(angle * deg) * r).toFixed(1)}`;
  return (
    <g>
      <circle r="40" fill={tone[1]} />
      <circle r="23" fill="#2a1d66" opacity="0.45" />
      {Array.from({ length: notches }, (_, i) => {
        const [a, b] = [90 + step * i + gap / 2, 90 + step * (i + 1) - gap / 2];
        return <path key={i} d={`M${spot(a, 40)}A40 40 0 0 0 ${spot(b, 40)}L${spot(b, 24)}A24 24 0 0 1 ${spot(a, 24)}z`} fill={tone[2]} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />;
      })}
    </g>
  );
}

/** Dashed frame round a part. */
export function PartFrame({ half, span: [low, high] }: { half: number; span: [number, number] }) {
  return <rect className="pl-d-frame" x={-half - 1.5} y={-high - 1.2} width={half * 2 + 3} height={high - low + 2.4} rx="3" />;
}
