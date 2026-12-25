// Turns trails into things to draw: where a print sits, which way it points,
// left or right foot.
import { askedAnimal, bridgesGap, inWalkingOrder, type Animal, type Foot, type FossilTracksPayload, type Move } from "../../../../engine/mech/fossil-tracks/trail";

export interface PrintView {
  id: string;
  sq: number;
  foot: Foot;
  angle: number;
  side: -1 | 1;
  tone: "mud" | "mine" | "answer" | "dim";
  /** Position in its trail (for the walk-through). */
  step: number;
  /** The badge on a placed print. */
  nth?: number;
}

const angleOfMove = ({ dx, dy }: Move) => (Math.atan2(dx, -dy) * 180) / Math.PI;
export const angleBetween = (from: number, to: number, size: number) =>
  Math.round(angleOfMove({ dx: (to % size) - (from % size), dy: Math.floor(to / size) - Math.floor(from / size) }) / 45) * 45;
const sideOf = (step: number): -1 | 1 => (step % 2 === 0 ? -1 : 1);

/** A print points the way the foot came; the first one points to the second. */
export function trailPrints({ foot, trail }: Animal, size: number, tone: PrintView["tone"] = "mud"): PrintView[] {
  return trail.flatMap((sq, step) => {
    if (sq === null) return [];
    const before = step === 0 ? null : trail[step - 1] ?? trail[step - 2];
    const angle = before === null || before === undefined ? angleBetween(sq, trail[step + 1] ?? sq, size) : angleBetween(before, sq, size);
    return [{ id: `${foot}${step}`, sq, foot, angle, side: sideOf(step), tone, step }];
  });
}

/** The child's prints. They point away from the print before them, right or not. */
export function placedPrints(payload: FossilTracksPayload, placed: readonly number[]): PrintView[] {
  const { foot, trail } = askedAnimal(payload);
  const gap = trail.indexOf(null);
  const order = inWalkingOrder(payload, placed);
  const gapFilled = placed.some((sq) => bridgesGap(payload, sq));
  // the order with the gap taken out: these follow the last shown print
  const after = gapFilled ? order.slice(1) : order;
  return placed.map((sq, tapped) => {
    const at = after.indexOf(sq);
    const step = at < 0 ? gap : trail.length + at;
    const before = at > 0 ? after[at - 1] : trail[step - 1];
    return { id: `mine${sq}`, sq, foot, angle: angleBetween(before!, sq, payload.size), side: sideOf(step), tone: "mine", step, nth: tapped + 1 };
  });
}

/** Pairs of neighbouring prints, for the tail groove (it breaks at a gap). */
export const groovesOf = (path: readonly (number | null)[]): [number, number][] =>
  path.flatMap((sq, i) => {
    const before = path[i - 1];
    return i === 0 || sq === null || before === null ? [] : [[before, sq] as [number, number]];
  });
