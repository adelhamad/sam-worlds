// The line of plastic as points on the plate (one square = 100 units).
export const CELL = 100;

export const beadPoints = (line: number[], w: number): Array<[number, number]> =>
  line.map((cell) => [(cell % w) * CELL + CELL / 2, Math.floor(cell / w) * CELL + CELL / 2]);

export const linePath = (points: Array<[number, number]>): string => `M${points.map((point) => point.join(" ")).join("L")}`;
