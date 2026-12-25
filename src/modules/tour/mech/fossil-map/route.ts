// fossil-map — the walk a trail draws, and its timing (shared by the trail, the signs and the flag).
import type { FossilMapPayload } from "../../../../engine/mech/fossil-map";
import type { Leg, Square } from "../../../../engine/mech/fossil-map/grid";

/** Seconds per step, and the breath before each leg. */
export const STEP = 0.34;
const BREATH = 0.45;

export interface Route {
  start: Square;
  legs: Leg[];
  /** Level 1: the walk begins below column A; steps carry the labels of the map edge. */
  labels: boolean;
}

export function routeOf(payload: FossilMapPayload, goal: Square): Route {
  if (payload.square) {
    return { start: { col: -1, row: 0 }, legs: [{ dir: "e", n: goal.col + 1 }, ...(goal.row > 0 ? [{ dir: "n" as const, n: goal.row }] : [])], labels: true };
  }
  const start = payload.landmarks.find((mark) => mark.kind === payload.from) ?? { col: 0, row: 0 };
  return { start, legs: payload.legs ?? [], labels: false };
}

/** When leg `leg` starts moving (legs.length = when the whole walk is done). */
export function legDelay(legs: readonly Leg[], leg: number): number {
  return legs.slice(0, leg).reduce((sum, { n }) => sum + n * STEP + BREATH, BREATH);
}
