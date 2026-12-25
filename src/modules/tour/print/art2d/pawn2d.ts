// The little pawn the 2D printer makes: half-widths from the bottom up.
export const PAWN_TALL = 72;
const OUTLINE: Array<[number, number]> = [
  [0, 24], [8, 24], [12, 19], [18, 17], [24, 11], [34, 8], [42, 8], [44, 14], [48, 14], [50, 9],
  [53, 12.5], [58, 14], [63, 12.5], [68, 9], [72, 3],
];

/** Half the pawn's width, `up` units above the plate. */
export function pawnHalf(up: number): number {
  for (let i = 1; i < OUTLINE.length; i++) {
    const [y1, r1] = OUTLINE[i];
    const [y0, r0] = OUTLINE[i - 1];
    if (up <= y1) return r0 + ((r1 - r0) * (up - y0)) / Math.max(0.01, y1 - y0);
  }
  return 0;
}

/** Outline standing on (cx, floor). */
export function pawnPath(cx: number, floor: number): string {
  const right = OUTLINE.map(([y, r]) => `${cx + r} ${floor - y}`);
  const left = [...OUTLINE].reverse().map(([y, r]) => `${cx - r} ${floor - y}`);
  return `M${[...right, ...left].join("L")}Z`;
}
