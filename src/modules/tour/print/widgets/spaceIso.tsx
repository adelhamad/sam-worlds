// Block models as drawings, seen from the same corner as the 3D view. The
// "Almost" card uses these instead of one more 3D picture: a phone allows only
// a few of those, and the puzzle's own is still there behind the card.
import type { CSSProperties, ReactNode } from "react";
import type { Vox } from "../../../../engine/print/types";
import { cellsOf, drooping, filled } from "../../../../engine/print/vox";
import { INK, type Plastic } from "../art2d/ink";

type P3 = [number, number, number];
const [TURN, LIFT] = [(30 * Math.PI) / 180, (25 * Math.PI) / 180];
const [CT, ST, CL, SL] = [Math.cos(TURN), Math.sin(TURN), Math.cos(LIFT), Math.sin(LIFT)];
export const UNIT = 40;

/** Block units → drawing units (y down), like the "hero" look. */
export function iso([x, y, z]: P3): [number, number] {
  return [(x * CT + y * ST) * UNIT, -(z * CL + (y * CT - x * ST) * SL) * UNIT];
}
export const isoPath = (points: P3[]): string => points.map((point) => iso(point).map((n) => n.toFixed(1)).join(",")).join(" ");

/** A box from corner `a` with `size`: its three faces that can be seen. */
export function IsoBox({ a: [x, y, z], size: [w, d, h], paint: [front, side, top], line = 2 }: { a: P3; size: P3; paint: readonly [string, string, string]; line?: number }) {
  const [x2, y2, z2] = [x + w, y + d, z + h];
  const edge = { stroke: side, strokeWidth: line, strokeLinejoin: "round" } as const;
  return (
    <g>
      <polygon points={isoPath([[x, y, z2], [x2, y, z2], [x2, y2, z2], [x, y2, z2]])} fill={top} {...edge} />
      <polygon points={isoPath([[x, y, z], [x2, y, z], [x2, y, z2], [x, y, z2]])} fill={front} {...edge} />
      <polygon points={isoPath([[x2, y, z], [x2, y2, z], [x2, y2, z2], [x2, y, z2]])} fill={side} {...edge} />
    </g>
  );
}

/** The plate under a w × d model, with its tab in front. */
export function IsoPlate({ w, d, rim = 0.7 }: { w: number; d: number; rim?: number }) {
  const paint = [INK.plateDeep, "#1c2449", INK.plate] as const;
  return (
    <g>
      <IsoBox a={[w / 2 - 0.6, -rim - 0.4, -0.22]} size={[1.2, 0.4, 0.18]} paint={paint} />
      <IsoBox a={[-rim, -rim, -0.28]} size={[w + rim * 2, d + rim * 2, 0.28]} paint={paint} />
    </g>
  );
}

/** Frame that holds the plate and `h` layers. */
export function isoBox(w: number, d: number, h: number, rim = 0.7): string {
  const corners: P3[] = [];
  for (const x of [-rim, w + rim]) for (const y of [-rim - 0.4, d + rim]) for (const z of [-0.3, h]) corners.push([x, y, z]);
  const spots = corners.map(iso);
  const [xs, ys] = [spots.map((s) => s[0]), spots.map((s) => s[1])];
  const [left, top] = [Math.min(...xs) - 4, Math.min(...ys) - 6];
  return [left, top, Math.max(...xs) + 4 - left, Math.max(...ys) + 4 - top].map((n) => n.toFixed(1)).join(" ");
}

const AMBER: Plastic = ["#ffb454", "#c47a1e", "#ffd79a"];
const POST = [INK.post, INK.postDeep, "#ffffff"] as const;

interface IsoVoxProps {
  vox: Vox;
  plastic: Plastic;
  /** Blocks in the air: painted amber … */
  warn?: boolean;
  /** … and held up by posts. */
  posts?: boolean;
  /** Class of each layer's group; it gets --z for a staggered animation. */
  layerClass?: string;
  /** Room above, in blocks. */
  room?: number;
  className?: string;
  children?: ReactNode;
}

/** Which cells below hanging blocks need a post. */
function postCells(vox: Vox, loose: P3[]): Set<string> {
  const out = new Set<string>();
  for (const [x, y, z] of loose) for (let at = z - 1; at >= 0 && !filled(vox, x, y, at); at--) out.add(`${x},${y},${at}`);
  return out;
}

export function IsoVox({ vox, plastic, warn = false, posts = false, layerClass, room = 0, className = "", children }: IsoVoxProps) {
  const loose = warn || posts ? drooping(vox) : [];
  const amber = new Set(warn ? loose.map(String) : []);
  const held = posts ? postCells(vox, loose) : new Set<string>();
  const spots: P3[] = [...cellsOf(vox), ...[...held].map((key) => key.split(",").map(Number) as P3)];
  // Far before near, low before high: later ones cover earlier ones.
  const layer = (z: number) => spots.filter((spot) => spot[2] === z).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return (
    <svg className={`pl-iso ${className}`} viewBox={isoBox(vox.w, vox.d, vox.h + room)} aria-hidden="true">
      <IsoPlate w={vox.w} d={vox.d} />
      {Array.from({ length: vox.h }, (_, z) => (
        <g key={z} className={layerClass} style={{ "--z": z } as CSSProperties}>
          {layer(z).map(([x, y]) => {
            const key = `${x},${y},${z}`;
            if (held.has(key)) return <IsoBox key={key} a={[x + 0.34, y + 0.34, z]} size={[0.32, 0.32, 1]} paint={POST} line={1.4} />;
            return <IsoBox key={key} a={[x, y, z]} size={[1, 1, 1]} paint={amber.has(key) ? AMBER : plastic} />;
          })}
        </g>
      ))}
      {children}
    </svg>
  );
}
