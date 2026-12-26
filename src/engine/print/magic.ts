// Push-fit parts: a peg on one part, a hole in the other. The Magic Piece is one
// body with a peg on which every top fits, so it can be a pawn now and a queen
// (or a cat) a moment later. The spinning top uses the same peg. Pure.
// The hole is always in the underside: its roof is a cone of 45 degrees, so
// both parts print standing up without helper posts.
import { designHead, HEAD_STYLES, lifted, type StudioHead } from "./designHeads";
import { FUN_TOPS, funTop, type FunTop } from "./funTops";
import { holdUp, Lathe, type Pt } from "./outline";
import type { PieceName, Solid } from "./types";

export const PEG_R = 3.5;
export const PEG_TALL = 6;
/** Air all round the peg, mm: printers differ, so he can choose. */
export const FIT_GAP = { snug: 0.1, usual: 0.2, easy: 0.3 } as const;
export type Fit = keyof typeof FIT_GAP;

/** The hole is a little deeper than the peg is long, so the parts really meet. */
const HOLE_DEEP = PEG_TALL + 0.5;
/** Every top stands on a collar this high and this wide, with the hole inside. */
export const COLLAR_TALL = 11;
export const COLLAR_R = 7;

/** From the roof of the hole down and out to the underside. */
export function holeOutline(gap: number): Pt[] {
  const r = PEG_R + gap;
  return [[0, HOLE_DEEP + r], [r, HOLE_DEEP], [r, 0.6], [r + 0.6, 0]];
}

/** From the shoulder in to the peg and up to its tip; the tip is slimmer, so it finds the hole. */
export const pegOutline = (z: number): Pt[] => [[PEG_R, z], [PEG_R, z + PEG_TALL - 0.8], [PEG_R - 0.7, z + PEG_TALL], [0, z + PEG_TALL]];

export type MagicTop = StudioHead | FunTop;

const PIECES = Object.keys(HEAD_STYLES) as PieceName[];
/** The real chess heads first, then the fancy ones, then no chess at all. Ids are saved: only append. */
export const CHESS_TOPS: MagicTop[] = PIECES.map((piece) => HEAD_STYLES[piece][0]);
export const FANCY_TOPS: MagicTop[] = PIECES.flatMap((piece) => HEAD_STYLES[piece].slice(1));
export const MAGIC_TOPS: MagicTop[] = [...CHESS_TOPS, ...FANCY_TOPS, ...FUN_TOPS];

const pieceOf = (top: MagicTop): PieceName | undefined => PIECES.find((piece) => (HEAD_STYLES[piece] as MagicTop[]).includes(top));

/** A pawn stays shorter than a king, on the same body. */
const PART: Record<PieceName, number> = { pawn: 0.72, rook: 0.8, bishop: 0.92, knight: 1, queen: 1, king: 1.12 };

const BODY_PART = 0.46;
/** Where the tops sit. The body does not depend on the top: that is the trick. */
export const shoulderOf = (tall: number) => Math.round(tall * BODY_PART);

export function magicBody(tall: number, foot: number): Solid[] {
  const top = shoulderOf(tall);
  const b = foot / 2;
  const neck = COLLAR_R - 1.4;
  const f = Math.min(b * 0.5, top * 0.32);
  const line = new Lathe(b - 0.5, 0).to(b, 0.5).to(b, f * 0.5)
    .bend(b, f * 0.85, b * 0.82, f * 0.95)
    .bead(b * 0.84, f * 1.3, Math.max(neck, b * 0.6))
    .bend(neck * 1.05, f * 1.5, neck, top * 0.72)
    .to(neck, top - 3).to(COLLAR_R, top - 1.4).to(COLLAR_R, top);
  return [{ kind: "spin", profile: [...holdUp(line.points), ...pegOutline(top)] }];
}

function headParts(top: MagicTop, half: number, room: number): { outline: Pt[]; extras: Solid[] } {
  const piece = pieceOf(top);
  if (!piece) return funTop(top as FunTop, Math.min(half, 15), room, COLLAR_R);
  return designHead({ piece, neck: COLLAR_R * 2, notches: 4, head: top as StudioHead }, half, room * PART[piece], 0);
}

/** A top as it is printed: standing on its collar, the hole underneath. */
export function magicTop(top: MagicTop, tall: number, foot: number, fit: Fit): Solid[] {
  const room = tall - shoulderOf(tall) - COLLAR_TALL;
  const head = headParts(top, Math.min(foot / 2, room * 0.72), room);
  const outer = new Lathe(COLLAR_R - 0.4, 0).to(COLLAR_R, 0.4).to(COLLAR_R, 3).bead(COLLAR_R + 1.1, 6, COLLAR_R).to(COLLAR_R, COLLAR_TALL);
  const body = holdUp([...outer.points, ...head.outline.map(([r, z]): Pt => [r, z + COLLAR_TALL])]);
  return [{ kind: "spin", profile: [...holeOutline(FIT_GAP[fit]), ...body] }, ...head.extras.map((solid) => lifted(solid, COLLAR_TALL))];
}
