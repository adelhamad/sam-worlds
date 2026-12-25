// What one number of a tiny program measures, as a tape laid on the model:
// from … to in blocks (across, up), and how many blocks long it is.
import { lineSpan } from "../../../../engine/print/codeShape";
import type { CodeLine } from "../../../../engine/print/types";
import type { Facing } from "./designSight";

export interface Tape { from: [number, number]; to: [number, number]; count: number }

/** Half the width of a shape as seen from there. */
export function halfOf({ shape, nums }: CodeLine, facing: Facing): number {
  if (shape !== "cube") return nums.r;
  return (facing === "side" ? nums.d : nums.w) / 2;
}

export const topOf = (lines: CodeLine[]): number => Math.max(...lines.map((line) => lineSpan(line)[1]));
export const widestOf = (lines: CodeLine[]): number => Math.max(...lines.flatMap((line) => [halfOf(line, "front"), halfOf(line, "side")]));

/** Depth can only be seen from the side. */
export const facingFor = (key: string): Facing => (key === "d" ? "side" : "front");

export function tapeOf(lines: CodeLine[], index: number, key: string): Tape {
  const line = lines[index];
  const [low, high] = lineSpan(line);
  const middle = (low + high) / 2;
  const half = halfOf(line, facingFor(key));
  if (key === "up") {
    const out = -(widestOf(lines) + 0.45);
    return { from: [out, 0], to: [out, line.up], count: line.up };
  }
  if (key === "h") return { from: [half + 0.45, low], to: [half + 0.45, high], count: line.nums.h };
  if (key === "r") return { from: [0, middle], to: [half, middle], count: line.nums.r };
  return { from: [-half, middle], to: [half, middle], count: line.nums[key] };
}
