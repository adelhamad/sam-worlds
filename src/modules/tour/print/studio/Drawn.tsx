// A design as a flat drawing: the shadow of its solids seen from the front,
// with an ink line round the whole and fine printed layers. Cheap enough for a
// shelf full of pieces (the 3D view is kept for the one he works on).
import { useId, useMemo, type ReactNode } from "react";
import { designSolids, type StudioColor, type StudioDesign } from "../../../../engine/print/design";
import { makeToy, sizeOf, type ToyDesign, type ToyPart } from "../../../../engine/print/toys";
import { lifted } from "../../../../engine/print/designHeads";
import type { Solid } from "../../../../engine/print/types";
import { PLASTIC } from "../three/api";

type Pt = readonly [number, number];

const n = (v: number) => Math.round(v * 100) / 100;
const spot = ([x, z]: Pt) => `${n(x)} ${n(-z)}`;
const path = (points: Pt[]) => `M${points.map(spot).join("L")}Z`;

/** Only the outer line, foot to rim: what is hollowed out inside does not show from outside. */
function outer(profile: Pt[]): Pt[] {
  const zs = profile.map(([, z]) => z);
  const [low, high] = [Math.min(...zs), Math.max(...zs)];
  return profile.slice(zs.indexOf(low), zs.indexOf(high) + 1);
}

function shape(solid: Solid): string {
  switch (solid.kind) {
    case "spin": {
      const [x, , z] = solid.at ?? [0, 0, 0];
      const line = outer(solid.profile);
      return path([...line.map(([r, h]): Pt => [x + r, z + h]), ...line.map(([r, h]): Pt => [x - r, z + h]).reverse()]);
    }
    case "slab": {
      if (!solid.across) return path(solid.outline);
      const [half, zs] = [solid.thick / 2, solid.outline.map(([, z]) => z)];
      const [low, high] = [Math.min(...zs), Math.max(...zs)];
      return path([[-half, low], [half, low], [half, high], [-half, high]]);
    }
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
  if (solid.kind === "ball" && solid.at[1] >= 0) return null;
  // A small ball is an eye or a button, a bigger one a window or a pearl.
  if (solid.kind === "ball") return solid.r < 2.4 ? "eye" : "edge";
  // A soft slab is three outlines, each a little smaller: only the last one gets a line.
  return solid.kind === "slab" && !solid.across && !(next?.kind === "slab" && next.thick > solid.thick) ? "edge" : null;
}

/** One plastic colour of the drawing, `z` mm up. */
interface Lump { solids: Solid[]; color: StudioColor; z: number }

interface FrameProps {
  /** mm shown from side to side and from bottom to top; the piece stands at the bottom in the middle. */
  room: [wide: number, tall: number];
  /** Still locked: only its dark shadow. */
  shadow?: boolean;
  className?: string;
  children?: ReactNode;
}

/** A chess piece. */
export function DrawnPiece({ design, room = [design.foot + 4, design.tall + 3], ...rest }: { design: StudioDesign } & Omit<FrameProps, "room"> & Partial<Pick<FrameProps, "room">>) {
  const lumps = useMemo((): Lump[] => [{ solids: designSolids(design), color: design.color, z: 0 }], [design]);
  return <Drawn lumps={lumps} half={design.foot / 2} room={room} {...rest} />;
}

/** A toy, put together; or just one of its parts. */
export function DrawnToy({ design, part, room, ...rest }: { design: ToyDesign; part?: ToyPart["id"] } & Omit<FrameProps, "room"> & Partial<Pick<FrameProps, "room">>) {
  const { lumps, size } = useMemo(() => {
    const { whole, plate } = makeToy(design);
    const parts = part ? plate.filter(({ id }) => id === part).map((one): ToyPart => ({ ...one, at: [0, 0, 0] })) : whole;
    return { lumps: parts.map(({ solids, color, at }): Lump => ({ solids, color, z: at[2] })), size: sizeOf(parts) };
  }, [design, part]);
  return <Drawn lumps={lumps} half={size.wide / 2} room={room ?? [size.wide + 4, size.tall + 3]} {...rest} />;
}

function Drawn({ lumps, half, room, shadow = false, className = "", children }: { lumps: Lump[]; half: number } & FrameProps) {
  const id = `pls${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const shapes = useMemo(() => lumps.flatMap(({ solids, color, z }) => solids.filter(facesUs).map((solid, i, list) => ({ d: shape(lifted(solid, z)), line: inkOf(solid, list[i + 1]), color }))), [lumps]);
  const all = { x: -80, y: -130, width: 160, height: 131 };
  const dark = lumps.every(({ color }) => color === "night");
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
      {shapes.map(({ d, color }, i) => <path key={i} d={d} fill={shadow ? "#1d3468" : PLASTIC[color]} />)}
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
