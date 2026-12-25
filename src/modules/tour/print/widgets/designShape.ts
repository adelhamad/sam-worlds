// Chess pieces for the AI puzzles: what the helper builds from the words it
// got (with a silly guess for every word that is missing), where the parts of
// a piece are, and one shape melting into another.
import { pieceSolids } from "../../../../engine/print/pieces";
import type { AskPayload, AskSlot, PieceSpec, Solid } from "../../../../engine/print/types";

/** Plastic of the drawn pieces: colour, shade, shine. */
export type Tone = readonly [string, string, string];
export const TONES = {
  goal: ["#8b6cff", "#6246d1", "#b9a5ff"],
  mine: ["#ffb454", "#c47a1e", "#ffd9a3"],
} as const satisfies Record<string, Tone>;

export type Choices = Partial<Record<AskSlot, string>>;
type Outline = Array<[number, number]>;

export interface Built {
  solids: Solid[];
  tall: number;
  wide: number;
  /** Where a word was missing, and the height (mm) of that spot. */
  guesses: Array<{ slot: AskSlot; up: number }>;
}

/** The request as numbers; only what the words say. */
export function specFrom({ wish, slots }: AskPayload, choices: Choices): PieceSpec {
  const spec: Record<string, unknown> = { ...wish };
  for (const { slot } of slots) {
    const value = choices[slot];
    if (value !== undefined) spec[slot] = slot === "tall" || slot === "wide" || slot === "notches" ? Number(value) : value;
  }
  return spec as unknown as PieceSpec;
}

/** Nobody said how tall or wide: always the same funny size, never the wished one. */
const sillyTall = (wish: PieceSpec) => (wish.tall > 40 ? 24 : 60);
const sillyWide = (wish: PieceSpec) => (wish.wide > 20 ? 11 : 30);

/** The AI builds exactly what it is told. No word? Then it guesses, and one can see it. */
export function buildAsked(payload: AskPayload, choices: Choices): Built {
  const missing = (slot: AskSlot) => payload.slots.some((one) => one.slot === slot) && choices[slot] === undefined;
  const { wish } = payload;
  const spec = specFrom(payload, choices);
  if (missing("tall")) spec.tall = sillyTall(wish);
  if (missing("wide")) spec.wide = sillyWide(wish);
  if (missing("base")) spec.base = "round";
  if (missing("piece")) spec.piece = "pawn";
  const { tall, wide } = spec;
  let solids = pieceSolids(spec, missing("neck") ? { flaw: "thin-neck" } : undefined);
  if (missing("piece")) {
    // Some kind of piece? A box for a head, then.
    const side = Math.min(wide * 0.78, tall * 0.4);
    solids = [...solids, { kind: "box", at: [0, 0, tall - side], size: [side, side, side], turn: 24 }];
  } else if (missing("notches") && spec.piece === "rook") {
    // A wall with how many gaps? One lonely block of wall.
    const wall = solids.find((solid) => solid.kind === "arc");
    solids = [...solids.filter((solid) => solid.kind !== "arc"), ...(wall?.kind === "arc" ? [{ ...wall, from: 245, to: 320 }] : [])];
  }
  const ups: Record<AskSlot, number> = { piece: tall * 0.8, tall, wide: 0, neck: tall * 0.42, base: wide * 0.12, notches: tall * 0.96 };
  return { solids, tall, wide, guesses: payload.slots.filter(({ slot }) => missing(slot)).map(({ slot }) => ({ slot, up: ups[slot] })) };
}

/** Lowest and highest mm of a part. */
export function partSpan(spec: PieceSpec, part: string): [number, number] {
  // With a loose head the first solid is just the body, so its top is where the head begins.
  const body = pieceSolids(spec, { flaw: "floating" })[0];
  const top = body.kind === "spin" ? Math.max(...body.profile.map(([, z]) => z)) : spec.tall * 0.6;
  const foot = Math.min(spec.wide * 0.28, top * 0.4) * 1.2;
  if (part === "head") return [top, spec.tall];
  if (part === "neck") return [foot, top];
  return [0, part === "base" ? foot : spec.tall];
}

/** The thinnest place of the neck: [half its width, height], mm. */
export function neckAt(spec: PieceSpec): [number, number] {
  const [low, high] = partSpan(spec, "neck");
  const whole = pieceSolids(spec)[0];
  const spots = whole.kind === "spin" ? whole.profile.filter(([, z]) => z > low && z < low + (high - low) * 0.75) : [];
  return spots.reduce((thin, spot) => (spot[0] < thin[0] ? spot : thin), [spec.wide / 2, (low + high) / 2]);
}

/** `count` points spread evenly along an outline. */
function even(outline: Outline, count: number): Outline {
  const marks = [0];
  for (let i = 1; i < outline.length; i++) marks.push(marks[i - 1] + Math.hypot(outline[i][0] - outline[i - 1][0], outline[i][1] - outline[i - 1][1]));
  const whole = marks[marks.length - 1];
  let at = 1;
  return Array.from({ length: count }, (_, i): [number, number] => {
    const far = (whole * i) / (count - 1);
    while (at < outline.length - 1 && marks[at] < far) at++;
    const t = (far - marks[at - 1]) / (marks[at] - marks[at - 1] || 1);
    const [[r0, z0], [r1, z1]] = [outline[at - 1], outline[at]];
    return [r0 + (r1 - r0) * t, z0 + (z1 - z0) * t];
  });
}

const POINTS = 110;
/** Between two pieces: the turned part melts over, the rest changes half-way. */
export function between(a: Solid[], b: Solid[], t: number): Solid[] {
  const [from, to] = [a[0], b[0]];
  if (t >= 1 || from.kind !== "spin" || to.kind !== "spin") return b;
  const [p, q] = [even(from.profile, POINTS), even(to.profile, POINTS)];
  const profile = p.map(([r, z], i): [number, number] => [r + (q[i][0] - r) * t, z + (q[i][1] - z) * t]);
  return [{ kind: "spin", profile }, ...(t < 0.5 ? a : b).slice(1)];
}
