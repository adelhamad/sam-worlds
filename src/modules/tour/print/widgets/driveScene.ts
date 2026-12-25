// What stands on the plate while driving: a grid with a number on every step,
// and three coloured rulers — X along the front, then Y to the back, then Z up
// to the nozzle. They ARE the three numbers of the read-out, made visible.
import type { Solid } from "../../../../engine/print/types";
import { CELL } from "./spaceView";
import type { ModelLook, PrintViewHandle, ViewOptions } from "../three/api";

export type Spot = [number, number, number];
export type Axis = "x" | "y" | "z";
export const AXES: Axis[] = ["x", "y", "z"];
export const AXIS_INK = { x: "#ff5d7d", y: "#4fd07a", z: "#5f9bff" } as const;

type Box = Extract<Solid, { kind: "box" }>;
const box = (at: Spot, size: Spot): Box => ({ kind: "box", at, size });

/** Steps sit on the plate's own 10 mm lines, a little to the back right: numbers and letters need the front left. */
const origin = (size: number) => (size <= 4 ? -CELL : -CELL * 2);
export const driveView = (size: number): ViewOptions => ({ frame: [36, 46, 52][Math.min(2, Math.max(0, size - 3))], focus: size * 4 });

export function place(size: number, [x, y, z]: Spot): Spot {
  const o = origin(size);
  return [o + x * CELL, o + y * CELL, z * CELL];
}

/** The star stands on the plate rather than half in it. */
export function starSpot(size: number, goal: Spot): Spot {
  const [x, y, z] = place(size, goal);
  return [x, y, Math.max(4.5, z)];
}

/** Seven-bar digits, as on a clock: which bars are on. [across, up, wide, tall] in digit units. */
const BARS: Record<string, [number, number, number, number]> = {
  a: [0, 4, 3, 0.9], g: [0, 2, 3, 0.9], d: [0, 0, 3, 0.9], f: [-1.1, 2.4, 0.9, 2.1], b: [1.1, 2.4, 0.9, 2.1], e: [-1.1, 0.4, 0.9, 2.1], c: [1.1, 0.4, 0.9, 2.1],
};
const DIGITS = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd"];

/** `flat`: lying on the plate, read from the front; else standing up. */
function digit(n: number, [x, y, z]: Spot, flat: boolean): Solid[] {
  return Array.from(DIGITS[n], (bar) => {
    const [across, up, wide, tall] = BARS[bar];
    return flat ? box([x + across, y - 2.5 + up + tall / 2, z], [wide, tall, 0.5]) : box([x + across, y, z - 2.5 + up], [wide, 0.7, tall]);
  });
}

/** A bar on the plate from `a` to `b`. */
function bar([x1, y1]: [number, number], [x2, y2]: [number, number]): Solid {
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return { kind: "box", at: [(x1 + x2) / 2, (y1 + y2) / 2, 0], size: [Math.hypot(x2 - x1, y2 - y1) + 0.9, 1.3, 0.5], turn };
}
/** Everything painted on the plate starts this deep in it: that keeps the viewer's contact shadow (at a model's foot) out of sight. */
const SUNK = 1.2;
const painted = (solids: Solid[]): Solid[] => solids.map((solid) => (solid.kind === "box" ? { ...solid, at: [solid.at[0], solid.at[1], solid.at[2] + SUNK] } : solid));
const flatLook = (color: string): ModelLook => ({ color, layer: 0, at: [0, 0, -SUNK] });

type Stroke = [[number, number], [number, number]];
const LETTERS: Record<"x" | "y", Stroke[]> = {
  x: [[[-2, -2.6], [2, 2.6]], [[-2, 2.6], [2, -2.6]]],
  y: [[[-2, 2.6], [0, 0]], [[2, 2.6], [0, 0]], [[0, 0], [0, -2.6]]],
};
const strokes = (list: Stroke[], x: number, y: number) => list.map(([a, b]) => bar([a[0] + x, a[1] + y], [b[0] + x, b[1] + y]));
/** "X" and an arrow beside its numbers; the same for Y. */
const titleX = (x: number, y: number) => strokes([...LETTERS.x, [[6, 0], [15, 0]], [[12, 3], [15, 0]], [[12, -3], [15, 0]]], x, y);
const titleY = (x: number, y: number) => strokes([...LETTERS.y, [[0, 6], [0, 15]], [[-3, 12], [0, 15]], [[3, 12], [0, 15]]], x, y);
/** "Z" and an arrow up, standing. */
const TITLE_Z: Solid[] = [
  { kind: "slab", thick: 0.8, outline: [[-2.4, -3], [2.4, -3], [2.4, -1.7], [-0.4, -1.7], [2.4, 1.8], [2.4, 3], [-2.4, 3], [-2.4, 1.7], [0.4, 1.7], [-2.4, -1.8]] },
  { kind: "slab", thick: 0.8, outline: [[-0.6, 6], [0.6, 6], [0.6, 12], [3, 12], [0, 16], [-3, 12], [-0.6, 12]] },
];

const steps = (size: number) => Array.from({ length: size + 1 }, (_, i) => i);

export function buildGrid(view: PrintViewHandle, size: number): void {
  const [o, end] = [origin(size), origin(size) + size * CELL];
  const mid = (o + end) / 2;
  const long = size * CELL;
  // First in line: the spot where the reward will burst. Until then a speck under the plate.
  view.setModel("drop", [{ kind: "ball", at: [0, 0, 0], r: 0.05 }], { at: [0, 0, -4], layer: 0 });
    view.setModel("grid", painted(steps(size).flatMap((i) => [
    box([mid, o + i * CELL, 0], [long, 0.45, 0.12]), box([o + i * CELL, mid, 0], [0.45, long, 0.12]),
  ])), flatLook("#93a4ee"));
  view.setModel("nx", painted([...steps(size).flatMap((i) => digit(i, [o + i * CELL, o - 5.5, 0], true)), ...titleX(mid - 7, o - 11.5)]), flatLook(AXIS_INK.x));
  view.setModel("ny", painted([...steps(size).slice(1).flatMap((i) => digit(i, [o - 5, o + i * CELL, 0], true)), ...titleY(o - 11, mid - 7)]), flatLook(AXIS_INK.y));
}

/** The height ruler at the far corner. From above it would only be a smudge, so it goes. */
export function showHeights(view: PrintViewHandle, size: number, on: boolean): void {
  if (!on) {
    view.removeModel("nz");
    view.removeModel("tz");
    return;
  }
  const [o, long] = [origin(size), size * CELL];
  const end = o + long;
  view.setModel("nz", painted([
    box([o, end, 0], [0.8, 0.8, long]),
    ...steps(size).slice(1).flatMap((i) => [box([o - 0.9, end, i * CELL - 0.4], [2.6, 0.8, 0.8]), ...digit(i, [o - 5, end, i * CELL], false)]),
  ]), flatLook(AXIS_INK.z));
  view.setModel("tz", TITLE_Z, { color: AXIS_INK.z, layer: 0, at: [o - 11.5, end, long / 2 - 5] });
}

/** The three rulers from the corner to where the nozzle is. */
export function layRulers(view: PrintViewHandle, size: number, at: Spot): void {
  const o = origin(size);
  const [x, y, z] = place(size, at);
  const thick = 1.7;
  const rulers: Record<Axis, Solid> = {
    x: box([(o + x) / 2, o, 0], [x - o + thick, thick, 1.1]),
    y: box([x, (o + y) / 2, 0], [thick, y - o + thick, 1.1]),
    z: box([x, y, 0], [thick, thick, Math.max(0.1, z)]),
  };
  AXES.forEach((axis, i) => {
    if (at[i] > 0) view.setModel(`r${axis}`, painted([rulers[axis]]), flatLook(AXIS_INK[axis]));
    else view.removeModel(`r${axis}`);
  });
}
