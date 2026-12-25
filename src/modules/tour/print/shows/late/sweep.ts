// A half outline that sweeps round the middle: thin discs of a wall that is
// only as long as it has got. When it is all the way round, the smooth piece
// takes its place.
import type { Solid } from "../../../../../engine/print/types";
import { radiusAt } from "../kit/solids";

type Hollow = (z: number) => number;
const NONE: Hollow = () => 0;

/** `from` … `to` in degrees, counter-clockwise seen from above. */
export function sweep(solids: Solid[], tall: number, from: number, to: number, step = 1.5, inner: Hollow = NONE): Solid[] {
  const count = Math.round(tall / step);
  return Array.from({ length: count }, (_, i): Solid => {
    const z = (tall * i) / count;
    const outer = radiusAt(solids, z + tall / count / 2);
    return { kind: "arc", z, tall: tall / count, inner: Math.min(outer - 0.3, inner(z)), outer: Math.max(0.35, outer), from, to: Math.min(from + 360, to) };
  });
}

/** Right half of a spun outline as [radius, z] points at even heights. */
export const halfLine = (solids: Solid[], tall: number, steps = 90): Array<[number, number]> =>
  Array.from({ length: steps + 1 }, (_, i): [number, number] => {
    const z = (tall * i) / steps;
    return [radiusAt(solids, Math.min(tall - 0.05, Math.max(0.05, z))), z];
  });
