// Where everything lies on the solved mat, and the sum that goes with it.
import { numberAt, solveMeasure, type FossilMeasurePayload, type MeasureItem } from "../../../../engine/mech/fossil-measure";
import { FOSSILMEASURE } from "../../../../strings/mech/fossil-measure";

/** The mat is this many drawing units wide at every size. */
export const MAT_W = 660;

/** How high each find is drawn in a zone `room` units high. */
export function findHeight({ kind }: MeasureItem, w: number, room: number): number {
  const wish = { bone: 128, claw: w * 0.62, tooth: w * 0.46, feather: 40 + w * 0.22, foot: w * 0.82, dino: room }[kind];
  return Math.min(wish, room);
}

/** How far above its feet the guide lines of a dinosaur begin: some hold their nose high. */
export const noseHeight = (w: number, h: number) => Math.min(h * 0.92, w * 0.6);

export interface Jump { from: number; to: number; label: string }
interface Scene { unit: number; ruler: { at: number; from: number; to: number; step: number }; items: MeasureItem[]; jumps: Jump[] }

const ones = (from: number, count: number): Jump[] => Array.from({ length: count }, (_, i) => ({ from: from + i, to: from + i + 1, label: String(i + 1) }));

/** Big jumps from printed number to printed number, then the small lines. */
function scaleJumps(at: number, len: number, step: number): Jump[] {
  const big = Math.floor(len / step);
  const jumps = Array.from({ length: big }, (_, i) => ({ from: at + i * step, to: at + (i + 1) * step, label: String((i + 1) * step) }));
  const rest = ones(at + big * step, len - big * step);
  return [...jumps, ...rest.map((jump, i) => ({ ...jump, label: i === rest.length - 1 ? String(len) : "" }))];
}

export function solvedScene(payload: FossilMeasurePayload): Scene {
  const { mode, items, ruler, span } = payload;
  const unit = MAT_W / span;
  if (mode === "stuck") return { unit, ruler, items, jumps: ones(items[0].at, items[0].len) };
  if (mode === "dino") return { unit, ruler, items, jumps: scaleJumps(items[0].at, items[0].len, ruler.step) };
  if (mode === "one") {
    const at = Math.min(items[0].at, 1.6);
    return { unit, ruler: { ...ruler, at }, items: [{ ...items[0], at }], jumps: ones(at, items[0].len) };
  }
  if (mode === "compare") {
    const [long, short] = [...items].sort((a, b) => b.len - a.len).map((item) => ({ ...item, at: 0.8 }));
    return { unit, ruler: { ...ruler, at: 0.8 }, items: [long, short], jumps: ones(0.8 + short.len, long.len - short.len) };
  }
  const total = solveMeasure(payload);
  const width = Math.max(12.2, total + 1.6);
  const starts = items.map((_, i) => 0.8 + items.slice(0, i).reduce((sum, item) => sum + item.len, 0));
  return {
    unit: MAT_W / width, ruler: { at: 0.8, from: 0, to: Math.max(total, 10), step: 1 },
    items: items.map((item, i) => ({ ...item, at: starts[i] })),
    jumps: items.map((item, i) => ({ from: starts[i], to: starts[i] + item.len, label: String(item.len) })),
  };
}

export function solvedLine(payload: FossilMeasurePayload): string {
  const { mode, items, unit } = payload;
  const say = FOSSILMEASURE.equals;
  if (mode === "pieces") return say.plus(items.map((item) => item.len));
  if (mode === "compare") {
    const [big, small] = items.map((item) => item.len).sort((a, b) => b - a);
    return say.minus(big, small, unit);
  }
  const start = numberAt(payload, items[0].at);
  if (mode === "one") return say.one(items[0].len);
  return start === 0 ? say.metres(items[0].len) : say.minus(start + items[0].len, start, unit);
}
