// Where the ruler may lie. Positions are in ruler steps (cm) from the left edge of the mat.
import type { FossilMeasurePayload } from "./index";

/** Closer than this to the start of a thing, zero jumps onto it. */
export const MAGNET = 0.4;
const RULER_MIN = -4;
const RULER_MAX = 12;

export const tenth = (value: number) => Math.round(value * 10) / 10;
const clamp = (at: number) => Math.min(RULER_MAX, Math.max(RULER_MIN, at));

/** The places zero is drawn to: where something begins. */
export const stopsOf = (payload: FossilMeasurePayload) => payload.items.map((item) => item.at);

/** A dragged ruler: free, with a soft magnet at every start. */
export function dragTo(at: number, stops: number[]): number {
  const near = stops.filter((stop) => Math.abs(stop - at) <= MAGNET).sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  return near[0] ?? clamp(at);
}

/** One tap on an arrow: a whole step, but never past a start. */
export function stepTo(at: number, dir: 1 | -1, stops: number[]): number {
  const next = at + dir;
  const between = stops.filter((stop) => (stop - at) * dir > 0.01 && (next - stop) * dir >= 0);
  const nearest = between.sort((a, b) => (a - b) * dir)[0];
  return tenth(clamp(nearest ?? next));
}
