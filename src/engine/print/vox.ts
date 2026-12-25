// Block models: slices, shadows, tumbling and the "what would droop?" rule.
// Pure. Index = z*w*d + y*w + x; x right, y back, z up.
import type { Tumble, Vox } from "./types";

export function filled(vox: Vox, x: number, y: number, z: number): boolean {
  if (x < 0 || y < 0 || z < 0 || x >= vox.w || y >= vox.d || z >= vox.h) return false;
  return vox.cells[z * vox.w * vox.d + y * vox.w + x] === "1";
}

/** `box` = [width, depth, height]. */
export function makeVox([w, d, h]: [number, number, number], has: (x: number, y: number, z: number) => boolean): Vox {
  let cells = "";
  for (let z = 0; z < h; z++) for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) cells += has(x, y, z) ? "1" : "0";
  return { w, d, h, cells };
}

export function cellsOf(vox: Vox): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  for (let z = 0; z < vox.h; z++) for (let y = 0; y < vox.d; y++) for (let x = 0; x < vox.w; x++) if (filled(vox, x, y, z)) out.push([x, y, z]);
  return out;
}

/** Layer z as a string, index y*w + x. */
export function sliceAt(vox: Vox, z: number): string {
  const area = vox.w * vox.d;
  return vox.cells.slice(z * area, (z + 1) * area);
}

/** Towers (heights per plan square) as blocks. */
export function voxOfTowers(towers: number[], size: number, maxTall: number): Vox {
  return makeVox([size, size, maxTall], (x, y, z) => (towers[y * size + x] ?? 0) > z);
}

/** The three shadows as heights / presence: front (per x), side (per y), top (per plan square). */
export interface Shadows {
  /** Tallest tower in each column, left to right, seen from the front. */
  front: number[];
  /** Tallest tower in each row, front to back, seen from the right side. */
  side: number[];
  /** Which plan squares have anything on them. */
  top: boolean[];
}

export function shadowsOf(towers: number[], size: number): Shadows {
  const line = Array.from({ length: size }, (_, i) => i);
  return {
    front: line.map((x) => Math.max(...line.map((y) => towers[y * size + x] ?? 0))),
    side: line.map((y) => Math.max(...line.map((x) => towers[y * size + x] ?? 0))),
    top: Array.from({ length: size * size }, (_, i) => (towers[i] ?? 0) > 0),
  };
}

/** Roll the model over one of its bottom edges (a quarter turn), like tipping a box. */
export function tumble(vox: Vox, way: Tumble): Vox {
  const { w, d, h } = vox;
  switch (way) {
    case "right": // the top goes to the right
      return makeVox([h, d, w], (x, y, z) => filled(vox, w - 1 - z, y, x));
    case "left":
      return makeVox([h, d, w], (x, y, z) => filled(vox, z, y, h - 1 - x));
    case "back": // the top goes to the back
      return makeVox([w, h, d], (x, y, z) => filled(vox, x, d - 1 - z, y));
    default:
      return makeVox([w, h, d], (x, y, z) => filled(vox, x, z, h - 1 - y));
  }
}

/**
 * Blocks that would droop: nothing under them, and nothing diagonally under
 * them either. (A real printer manages a slope of about 45 degrees — each layer
 * may stick out a little over the one below.) Blocks on the bed never droop.
 */
export function drooping(vox: Vox): Array<[number, number, number]> {
  return cellsOf(vox).filter(([x, y, z]) =>
    z > 0 && !filled(vox, x, y, z - 1) && !filled(vox, x - 1, y, z - 1) && !filled(vox, x + 1, y, z - 1)
    && !filled(vox, x, y - 1, z - 1) && !filled(vox, x, y + 1, z - 1));
}

/** The same rule in a side view; returns cell indices (row * w + col, row 0 at the bottom), ascending. */
export function droopingFlat(w: number, cells: string): number[] {
  const at = (col: number, row: number) => col >= 0 && col < w && row >= 0 && cells[row * w + col] === "1";
  const out: number[] = [];
  for (let i = 0; i < cells.length; i++) {
    const col = i % w;
    const row = Math.floor(i / w);
    if (row > 0 && cells[i] === "1" && !at(col, row - 1) && !at(col - 1, row - 1) && !at(col + 1, row - 1)) out.push(i);
  }
  return out;
}

export const voxKey = (vox: Vox): string => `${vox.w}x${vox.d}x${vox.h}:${vox.cells}`;
