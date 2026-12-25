// Where a spot of a block model lands in a drawing made from the same corner as
// the "hero" look of the 3D view (camera 30 degrees to the right, 25 up).
export type P3 = [number, number, number];
const [TURN, LIFT] = [(30 * Math.PI) / 180, (25 * Math.PI) / 180];
const [CT, ST, CL, SL] = [Math.cos(TURN), Math.sin(TURN), Math.cos(LIFT), Math.sin(LIFT)];
export const UNIT = 40;

/** Block units → drawing units (y down), like the "hero" look. */
export function iso([x, y, z]: P3): [number, number] {
  return [(x * CT + y * ST) * UNIT, -(z * CL + (y * CT - x * ST) * SL) * UNIT];
}
export const isoPath = (points: P3[]): string => points.map((point) => iso(point).map((n) => n.toFixed(1)).join(",")).join(" ");

/** Frame that holds the plate and `h` layers. */
export function isoBox(w: number, d: number, h: number, rim = 0.7): string {
  const corners: P3[] = [];
  for (const x of [-rim, w + rim]) for (const y of [-rim - 0.4, d + rim]) for (const z of [-0.3, h]) corners.push([x, y, z]);
  const spots = corners.map(iso);
  const [xs, ys] = [spots.map((s) => s[0]), spots.map((s) => s[1])];
  const [left, top] = [Math.min(...xs) - 4, Math.min(...ys) - 6];
  return [left, top, Math.max(...xs) + 4 - left, Math.max(...ys) + 4 - top].map((n) => n.toFixed(1)).join(" ");
}
