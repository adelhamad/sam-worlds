// What a tiny program looks like from the outside, to compare two of them. The
// shapes mean what they mean in real OpenSCAD (and in pieces.ts `codeSolids`):
// a cylinder and a cube stand on `up`, a sphere has its MIDDLE at `up`.
import type { CodeLine } from "./types";

/** Lowest and highest point of a line's shape, in blocks. */
export function lineSpan({ shape, up, nums }: CodeLine): [number, number] {
  return shape === "sphere" ? [up - nums.r, up + nums.r] : [up, up + nums.h];
}

const STEP = 0.25;
const EPS = 1e-6;

/** Flat cut at height z: the round radius and the boxes that reach it, hidden ones left out. */
function cut(lines: CodeLine[], z: number): string {
  let round = 0;
  const boxes: Array<[number, number]> = [];
  for (const line of lines) {
    const [low, high] = lineSpan(line);
    if (z < low || z > high) continue;
    if (line.shape === "cube") boxes.push([line.nums.w / 2, line.nums.d / 2]);
    else round = Math.max(round, line.shape === "sphere" ? Math.sqrt(line.nums.r ** 2 - (z - line.up) ** 2) : line.nums.r);
  }
  const seen = boxes.filter(([w, d], i) => Math.hypot(w, d) > round + EPS
    && !boxes.some(([w2, d2], j) => j !== i && w2 >= w && d2 >= d && (w2 > w || d2 > d || j < i)));
  const inside = seen.some(([w, d]) => w >= round - EPS && d >= round - EPS);
  return `${inside ? 0 : round.toFixed(3)}|${seen.map(String).sort().join(";")}`;
}

const topOf = (lines: CodeLine[]) => Math.max(...lines.map((line) => lineSpan(line)[1]));

/** Do two programs make the same model, as seen from the outside? */
export function sameModel(a: CodeLine[], b: CodeLine[]): boolean {
  const top = topOf(a);
  if (Math.abs(top - topOf(b)) > EPS) return false;
  for (let z = STEP / 2; z < top; z += STEP) if (cut(a, z) !== cut(b, z)) return false;
  return true;
}
