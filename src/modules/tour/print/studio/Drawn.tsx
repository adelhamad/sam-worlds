// A design as a flat drawing: the shadow of its solids seen from the front,
// with an ink line round the whole and fine printed layers. Cheap enough for a
// shelf full of pieces (the 3D view is kept for the one he works on).
import { useId, useMemo, type ReactNode } from "react";
import { designSolids, type StudioDesign } from "../../../../engine/print/design";
import type { Solid } from "../../../../engine/print/types";
import { PLASTIC } from "../three/api";

type Pt = readonly [number, number];

const n = (v: number) => Math.round(v * 100) / 100;
const spot = ([x, z]: Pt) => `${n(x)} ${n(-z)}`;
const path = (points: Pt[]) => `M${points.map(spot).join("L")}Z`;

function shape(solid: Solid): string {
  switch (solid.kind) {
    case "spin": {
      const [x, , z] = solid.at ?? [0, 0, 0];
      return path([...solid.profile.map(([r, h]): Pt => [x + r, z + h]), ...solid.profile.map(([r, h]): Pt => [x - r, z + h]).reverse()]);
    }
    case "slab": return path(solid.outline);
    case "ball": {
      const [x, , z] = solid.at;
      return path(Array.from({ length: 24 }, (_, i): Pt => [x + solid.r * Math.cos((i / 24) * Math.PI * 2), z + solid.r * Math.sin((i / 24) * Math.PI * 2)]));
    }
    case "box": {
      const [[x, , z], [w, , h]] = [solid.at, solid.size];
      return path([[x - w / 2, z], [x + w / 2, z], [x + w / 2, z + h], [x - w / 2, z + h]]);
    }
    case "arc": {
      const rad = Math.PI / 180;
      const xs = Array.from({ length: 13 }, (_, i) => Math.cos((solid.from + ((solid.to - solid.from) * i) / 12) * rad));
      const all = [...xs.map((x) => x * solid.outer), ...xs.map((x) => x * solid.inner)];
      const [a, b] = [Math.min(...all), Math.max(...all)];
      return path([[a, solid.z], [b, solid.z], [b, solid.z + solid.tall], [a, solid.z + solid.tall]]);
    }
    case "vox": return "";
  }
}

/** Only the walls that face us: the ones behind would fill the gaps between them. */
const facesUs = (solid: Solid) => solid.kind !== "arc" || Math.sin((((solid.from + solid.to) / 2) * Math.PI) / 180) < 0.35;

/** Lines drawn inside the shadow: the horse's face, neck and mane, and its eye. */
function inkOf(solid: Solid, next: Solid | undefined): "edge" | "eye" | null {
  if (solid.kind === "ball" && solid.r < 2) return solid.at[1] < 0 ? "eye" : null;
  // A soft slab is three outlines, each a little smaller: only the last one gets a line.
  return solid.kind === "slab" && !(next?.kind === "slab" && next.thick > solid.thick) ? "edge" : null;
}

interface DrawnProps {
  design: StudioDesign;
  /** mm shown from side to side and from bottom to top; the piece stands at the bottom in the middle. */
  room?: [wide: number, tall: number];
  /** Still locked: only its dark shadow. */
  shadow?: boolean;
  className?: string;
  children?: ReactNode;
}

export function DrawnPiece({ design, room = [design.foot + 4, design.tall + 3], shadow = false, className = "", children }: DrawnProps) {
  const id = `pls${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const shapes = useMemo(() => designSolids(design).filter(facesUs).map((solid, i, list) => ({ d: shape(solid), line: inkOf(solid, list[i + 1]) })), [design]);
  const color = shadow ? "#1d3468" : PLASTIC[design.color];
  const half = design.foot / 2;
  const all = { x: -40, y: -110, width: 80, height: 111 };
  const dark = design.color === "night";
  return (
    <svg className={`pl-st-drawn ${className}`} viewBox={`${-room[0] / 2} ${-room[1]} ${room[0]} ${room[1] + 1.2}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={-half} x2={half} y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.28" stopColor="#fff" stopOpacity={dark ? 0.3 : 0.48} />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#0a0c3a" stopOpacity="0.42" />
        </linearGradient>
        <pattern id={`${id}l`} width="4" height="1.5" patternUnits="userSpaceOnUse"><path d="M0 1.300H4" stroke="#0a0c3a" strokeWidth="0.3" opacity="0.2" /></pattern>
        <clipPath id={`${id}c`}>{shapes.map(({ d }, i) => <path key={i} d={d} />)}</clipPath>
      </defs>
      <g fill="#070d24" stroke={dark && !shadow ? "#8f9ad0" : "#070d24"} strokeWidth="1.8" strokeLinejoin="round">{shapes.map(({ d }, i) => <path key={i} d={d} />)}</g>
      {shapes.map(({ d }, i) => <path key={i} d={d} fill={color} />)}
      {!shadow && (
        <g clipPath={`url(#${id}c)`}>
          <rect {...all} fill={`url(#${id}l)`} />
          <rect {...all} fill={`url(#${id}g)`} />
          {shapes.map(({ d, line }, i) => (line ? <path key={i} d={d} fill={line === "eye" ? "#070d24" : "none"} stroke="#070d24" strokeWidth="0.6" strokeLinejoin="round" opacity={line === "eye" ? 1 : 0.55} /> : null))}
        </g>
      )}
      {children}
    </svg>
  );
}
