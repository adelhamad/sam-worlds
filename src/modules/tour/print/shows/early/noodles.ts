// Plastic that found nothing to lie on: loose noodles that sag from a height
// down to the plate. The same number always gives the same noodle.
import { mulberry32 } from "../../../../../engine/rng";

export type Spot3 = [number, number, number];

/** From `from` down to the plate, then a curl or two. */
export function noodle(seed: number, from: Spot3, spread = 6): Spot3[] {
  const rng = mulberry32(seed * 977 + 13);
  const turn = rng() * 6.28;
  const wide = spread * (0.45 + rng() * 0.55);
  const [x, y, z] = from;
  const down = Array.from({ length: 8 }, (_, i): Spot3 => {
    const t = i / 7;
    const swing = Math.sin(t * Math.PI * (1.6 + rng() * 0.4) + turn) * wide * 0.32 * t;
    return [x + swing, y + Math.cos(turn + t * 4) * wide * 0.3 * t, z * (1 - t) ** 0.8];
  });
  const [ex, ey] = down[7];
  const laps = 1.2 + rng();
  const curl = Array.from({ length: 16 }, (_, i): Spot3 => {
    const t = (i + 1) / 16;
    const a = turn + t * laps * 6.28;
    return [ex + (Math.cos(a) - Math.cos(turn)) * wide * (0.35 + t * 0.6), ey + (Math.sin(a) - Math.sin(turn)) * wide * (0.35 + t * 0.6), t * 1.2];
  });
  return [...down, ...curl];
}

/** The first part (0 … 1) of a line. */
export const partOf = (line: Spot3[], part: number): Spot3[] => line.slice(0, Math.max(2, Math.ceil(line.length * Math.min(1, part))));
