// Chess pieces as lists of solids, from the numbers in a PieceSpec. Pure.
// `tall` and `wide` are exact (mm). Every piece prints standing up without
// helper posts — nothing leans out by more than about 45 degrees — unless a
// flaw or a round base was asked for. Parts overlap for real, so a slicer
// joins them into one piece.
//
// codeSolids() reads the tiny programs the OpenSCAD way:
//   cylinder(h, r)  stands on z = up
//   cube([w, d, h]) stands on z = up, centred left-right and front-back only
//   sphere(r)       has its CENTRE at z = up (so up = 0 sinks half of it)
// Every number counts blocks of `cellMm`.
import { holdUp, inset, Lathe, smoothLoop, type Pt } from "./outline";
import type { CodeLine, FlawId, PieceName, PieceSpec, Solid } from "./types";

export interface Flawed {
  flaw: FlawId;
  /** "wrong-head": the head it got. */
  gotHead?: PieceName;
}

/** Where the head begins, as a part of the height. */
const HEAD_FROM: Record<PieceName, number> = { pawn: 0.6, rook: 0.62, bishop: 0.55, knight: 0.36, queen: 0.64, king: 0.6 };
const TOO_TALL = 1.4;
const TOO_WIDE = 1.5;

/** What the ruler reads: the size it was asked for, or what the flaw made of it. */
export function pieceSize(spec: PieceSpec, flaw?: Flawed): { tall: number; wide: number } {
  return {
    tall: spec.tall * (flaw?.flaw === "too-tall" ? TOO_TALL : 1),
    wide: spec.wide * (flaw?.flaw === "too-wide" ? TOO_WIDE : 1),
  };
}

/** The room a head may fill, and the neck it sits on. */
interface HeadRoom {
  from: number;
  to: number;
  /** Half the width the piece was asked for. */
  b: number;
  neck: number;
  notches: number;
  /** Nothing below it (a floating head): close the bottom nicely. */
  loose: boolean;
}

interface Head {
  /** The spun part, bottom to top. */
  outline: Pt[];
  extras: Solid[];
}

function neckRadius(spec: PieceSpec, flaw: FlawId | undefined): number {
  const b = spec.wide / 2;
  if (flaw === "thin-neck") return Math.max(0.5, b * 0.075);
  return b * (spec.neck === "thin" ? 0.3 : 0.46);
}

/** Foot, neck and collar, up to z = `top`. */
function bodyOutline(spec: PieceSpec, top: number, foot: number, neck: number): Pt[] {
  const b = spec.wide / 2;
  const bowl = spec.base === "round" ? b * 0.5 : 0;
  const f = Math.min(b * 0.56, (top - bowl) * 0.4);
  const collar = Math.min(b * 0.2, top * 0.08);
  const line = bowl ? roundBottom(foot, bowl) : new Lathe(foot - 0.5, 0).to(foot, 0.5);
  const at = (z: number) => bowl + z;
  const wrist = top - collar * 2.6;
  return line
    .to(foot, at(f * 0.42))
    .bend(foot, at(f * 0.72), foot * 0.84, at(f * 0.78))
    .bead(foot * 0.86, at(f), foot * 0.7)
    .bend(neck * 1.25, at(f * 1.25), neck, at(f) + (wrist - at(f)) * 0.68)
    .bend(neck * 0.97, wrist - collar * 0.6, neck * 1.08, wrist)
    .bead(Math.max(neck * 1.3, b * 0.52), wrist + collar * 1.5, neck * 1.1)
    .bead(Math.max(neck * 1.2, b * 0.44), top, neck * 1.05, 8)
    .points;
}

/** A bowl: it rocks, and hardly touches the bed. */
function roundBottom(foot: number, bowl: number): Lathe {
  const line = new Lathe(0, 0);
  const r = (foot * foot + bowl * bowl) / (2 * bowl);
  const end = Math.asin(foot / r);
  for (let i = 1; i <= 14; i++) line.to(r * Math.sin((end * i) / 14), r - r * Math.cos((end * i) / 14));
  return line;
}

/** Part of a ball's outline, from the height `from` up to its top. */
function ballOutline(r: number, middle: number, from: number, end = 0): Pt[] {
  const start = Math.acos(Math.max(-1, Math.min(1, (middle - from) / r)));
  const stop = Math.PI - Math.asin(Math.min(1, end / r));
  return Array.from({ length: 25 }, (_, i): Pt => {
    const a = start + ((stop - start) * i) / 24;
    return [i === 24 && end === 0 ? 0 : r * Math.sin(a), middle - r * Math.cos(a)];
  });
}

function pawnHead({ from, to, b, neck, loose }: HeadRoom): Head {
  const r = Math.min(b * 0.66, (to - from) * 0.54);
  const middle = to - r;
  const start = loose ? middle - r : Math.max(from, middle - Math.sqrt(Math.max(0, r * r - neck * neck)));
  return { outline: ballOutline(r, middle, start), extras: [] };
}

function rookHead({ from, to, b, neck, notches, loose }: HeadRoom): Head {
  const zone = to - from;
  const r = b * 0.8;
  const wall = Math.min(zone * 0.36, b * 0.5);
  const floor = to - wall;
  const lip = Math.min(floor - wall * 0.35, from + zone * 0.42);
  const outline = new Lathe(loose ? r * 0.72 : neck, from)
    .bend(r * 0.72, from + (lip - from) * 0.4, r * 0.86, lip - 0.6)
    .to(r, lip + 0.4).to(r, floor).to(r * 0.6, floor).to(r * 0.6, floor - Math.min(1, wall * 0.2)).to(0, floor - Math.min(1, wall * 0.2))
    .points;
  const step = 360 / notches;
  const gap = step * 0.36;
  // A hair slimmer than the drum and sunk into it: no two walls in the same place.
  const extras = Array.from({ length: notches }, (_, i): Solid => ({
    kind: "arc", z: floor - wall * 0.4, tall: wall * 1.4, inner: r * 0.6 + 0.08, outer: r - 0.08,
    from: 90 + step * i + gap / 2, to: 90 + step * (i + 1) - gap / 2,
  }));
  return { outline, extras };
}

function bishopHead({ from, to, b, neck, loose }: HeadRoom): Head {
  const zone = to - from;
  const tip = Math.max(1.1, b * 0.15);
  const r = Math.min(b * 0.6, zone * 0.36);
  const top = to - tip * 1.7;
  const belly = from + (top - from) * 0.36;
  const cut = from + (top - from) * 0.62;
  const at = r * 0.83;
  const depth = Math.min(r * 0.32, 2);
  const outline = new Lathe(loose ? r * 0.3 : neck, from)
    .bend(r, from + (belly - from) * 0.3, r, belly)
    .bend(r, cut - (cut - belly) * 0.4, at, cut)
    .to(at - depth, cut + depth * 0.35).to(at - depth, cut + depth * 0.6).to(at * 0.955, cut + depth * 1.6)
    .bend(r * 0.5, top - (top - cut) * 0.2, tip * 0.6, top + tip * 0.1)
    .points;
  return { outline: [...outline, ...ballOutline(tip, to - tip, to - tip * 1.75)], extras: [] };
}

function queenHead({ from, to, b, neck, loose }: HeadRoom): Head {
  const zone = to - from;
  const r = Math.min(b * 0.78, zone * 0.62);
  const rim = from + zone * 0.6;
  const pearl = Math.max(1.2, b * 0.17);
  const outline = new Lathe(loose ? r * 0.4 : neck, from)
    .bend(neck * 1.1, from + zone * 0.3, r * 0.93, rim - zone * 0.06)
    .to(r, rim).to(r * 0.74, rim)
    .bend(r * 0.62, rim + (to - rim) * 0.42, pearl * 0.7, to - pearl * 1.7)
    .points;
  const spike = Math.min(r * 0.24, 2.6);
  const tall = zone * 0.17;
  const extras = Array.from({ length: 8 }, (_, i): Solid => {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    return {
      kind: "spin", at: [Math.cos(a) * (r * 0.9 - spike), Math.sin(a) * (r * 0.9 - spike), rim - 0.8],
      profile: [[spike, 0], [spike, 0.8], [spike * 0.42, 0.8 + tall * 0.8], [spike * 0.25, 0.8 + tall * 0.97], [0, 0.8 + tall]],
    };
  });
  return { outline: [...outline, ...ballOutline(pearl, to - pearl, to - pearl * 1.7)], extras };
}

function kingHead({ from, to, b, neck, loose }: HeadRoom): Head {
  const zone = to - from;
  const r = Math.min(b * 0.68, zone * 0.5);
  const rim = from + zone * 0.46;
  const crown = from + zone * 0.62;
  const outline = new Lathe(loose ? r * 0.4 : neck, from)
    .bend(neck * 1.1, from + zone * 0.22, r * 0.92, rim - zone * 0.05)
    .to(r, rim).to(r, rim + 0.6).to(r * 0.86, rim + 0.9)
    .bend(r * 0.8, crown - zone * 0.02, r * 0.3, crown)
    .to(0, crown)
    .points;
  return { outline, extras: [cross(crown - zone * 0.08, to, Math.min(b * 0.36, zone * 0.2))] };
}

/** The arms grow out at 45 degrees below, so they need no helper posts. */
function cross(from: number, to: number, arm: number): Solid {
  const stem = Math.max(0.8, arm * 0.36);
  const h = to - from;
  const top = from + h * 0.8;
  const low = top - Math.max(1, arm * 0.5);
  const half: Pt[] = [
    [stem * 1.5, from], [stem, from + h * 0.3], [stem, low - (arm - stem)], [arm, low], [arm, top], [stem, top - 0.25], [stem * 1.25, to],
  ];
  return { kind: "slab", thick: Math.max(1.8, stem * 1.9), outline: [...half, ...half.map(([x, z]): Pt => [-x, z]).reverse()] };
}

const HEADS: Record<Exclude<PieceName, "knight">, (room: HeadRoom) => Head> = {
  pawn: pawnHead, rook: rookHead, bishop: bishopHead, queen: queenHead, king: kingHead,
};

// The horse, drawn looking left (it is turned round when placed, so that the usual view
// from the front right sees its face). x: −1 = nose … 1 = mane; z: 0 = its stand … 1 = ear tips.
// Jaw and throat rise at 45 degrees, so the head needs no helper posts.
type Mark = [number, number, boolean?];
const FACE_BACK: Mark[] = [
  [-0.56, 0, true], [0.68, 0, true], [0.78, 0.2], [0.76, 0.42], [0.63, 0.63], [0.42, 0.79], [0.16, 0.885], [-0.04, 0.895],
  [-0.2, 0.845], [-0.42, 0.75], [-0.66, 0.66], [-0.86, 0.59], [-0.975, 0.525],
];
const FACE_FRONT: Mark[] = [[-0.985, 0.4], [-0.86, 0.33], [-0.67, 0.24], [-0.5, 0.15], [-0.46, 0.07]];
/** The mouth is only cut into the outermost skin. */
const MOUTH: Mark[] = [[-1, 0.45, true], [-0.74, 0.432, true], [-1, 0.443, true]];
const LIPS: Mark[] = [[-1, 0.46]];
const NECK: Mark[] = [
  [-0.48, 0, true], [0.64, 0, true], [0.72, 0.2], [0.7, 0.42], [0.57, 0.61], [0.37, 0.755], [0.14, 0.83], [-0.02, 0.8],
  [-0.09, 0.68], [-0.1, 0.5], [-0.15, 0.36], [-0.27, 0.22], [-0.36, 0.09],
];
const CHEEK: Mark[] = Array.from({ length: 12 }, (_, i): Mark => {
  const a = (i / 12) * Math.PI * 2;
  return [-0.25 + 0.3 * Math.cos(a), 0.525 + 0.125 * Math.sin(a)];
});
/** Waves of hair down the back of the neck, and a lock between the ears. */
const MANE: Mark[] = [
  [0.4, 0.02, true], [0.82, 0.02, true], [0.9, 0.09], [0.87, 0.14], [0.96, 0.215], [0.89, 0.265], [0.97, 0.345], [0.87, 0.395], [0.92, 0.48],
  [0.8, 0.52], [0.83, 0.605], [0.69, 0.635], [0.69, 0.72], [0.54, 0.735], [0.52, 0.815], [0.36, 0.82], [0.32, 0.895], [0.15, 0.895], [0.06, 0.95],
  [-0.1, 0.935], [-0.24, 0.85], [-0.3, 0.79, true], [0.1, 0.7, true], [0.42, 0.4, true],
];

/** A slab with its rim taken off in two small steps, so it does not look sawn; `skin` = another outline for the outermost step. */
function softSlab(outline: Pt[], thick: number, soft: number, skin = outline): Solid[] {
  const step = (edge: Pt[], less: number): Solid => ({ kind: "slab", outline: edge, thick: thick - less * soft });
  return [step(outline, 2.2), step(inset(outline, 0.4 * soft), 0.9), step(inset(skin, 1.15 * soft), 0)];
}

function knightHead({ from, to, b, neck, loose }: HeadRoom): Head {
  const zone = to - from;
  const half = Math.min(b * 0.94, zone * 0.4);
  const stand = Math.min(zone * 0.1, b * 0.18);
  const floor = from + stand;
  const high = to - floor + 0.8;
  const place = (points: Pt[]): Pt[] => points.map(([x, z]): Pt => [-x * half, floor - 0.8 + z * high]).reverse();
  const soft = Math.min(0.7, half * 0.06);
  const face = half * 0.56;
  const cheek = half * 0.84;
  const plate = Math.min(b * 0.86, half * 0.92);
  const outline = new Lathe(loose ? plate * 0.9 : neck, from).to(plate, from + stand * 0.4).to(plate, floor - 0.3).to(plate - 0.3, floor).to(0, floor).points;
  const both = [-1, 1];
  const eye = half * 0.1;
  const ear = half * 0.17;
  const z = (part: number) => floor - 0.8 + part * high;
  return {
    outline,
    extras: [
      ...softSlab(place(smoothLoop([...FACE_BACK, ...LIPS, ...FACE_FRONT])), face, soft, place(smoothLoop([...FACE_BACK, ...MOUTH, ...FACE_FRONT]))),
      ...softSlab(place(smoothLoop(NECK)), cheek, soft),
      ...softSlab(place(smoothLoop(CHEEK)), cheek * 0.94, soft),
      ...softSlab(place(smoothLoop(MANE)), half * 0.4, soft * 0.7),
      ...both.map((side): Solid => ({ kind: "ball", at: [0.5 * half, side * (face / 2 - eye * 0.25), z(0.672)], r: eye })),
      ...both.map((side): Solid => ({ kind: "ball", at: [0.9 * half, side * (face / 2 - soft * 0.7), z(0.522)], r: eye * 0.55 })),
      ...both.map((side): Solid => ({
        kind: "spin", at: [-0.03 * half, side * half * 0.24, z(0.8)],
        profile: [[ear, 0], [ear, high * 0.05], [ear * 0.75, high * 0.12], [ear * 0.2, high * 0.195], [0, high * 0.2]],
      })),
    ],
  };
}

const headOf = (piece: PieceName, room: HeadRoom): Head => (piece === "knight" ? knightHead(room) : HEADS[piece](room));

/** The solids of a piece; with `flaw`, what the AI got not quite right. */
export function pieceSolids(spec: PieceSpec, flaw?: Flawed): Solid[] {
  const { tall, wide } = pieceSize(spec, flaw);
  const b = spec.wide / 2;
  const id = flaw?.flaw;
  const asked: PieceSpec = id === "round-base" ? { ...spec, base: "round" } : spec;
  const head = id === "wrong-head" ? flaw?.gotHead ?? otherHead(spec.piece) : spec.piece;
  const neck = neckRadius(spec, id);
  // A horse needs room; any other head sits where that piece's head would.
  const from = head === "knight" && spec.piece !== "knight" ? 0.5 : Math.max(HEAD_FROM[spec.piece], HEAD_FROM[head]);
  const top = tall * from;
  const loose = id === "floating";
  const body = bodyOutline(asked, top, wide / 2, neck);
  const made = headOf(head, {
    from: loose ? top + Math.max(3, tall * 0.13) : top, to: tall, b, neck: neck * 1.05, loose,
    notches: Math.max(3, Math.min(6, Math.round(spec.notches ?? 4))),
  });
  if (loose) return [{ kind: "spin", profile: body }, { kind: "spin", profile: made.outline }, ...made.extras];
  const whole = [...body, ...made.outline];
  // A flaw must stay easy to see: only sound pieces get their overhangs filled in.
  const sound = !flaw || id === "too-tall" || id === "too-wide" || id === "wrong-head";
  const lift = asked.base === "round" ? whole.findIndex(([r]) => r >= wide / 2 - 1e-6) : 0;
  const profile = sound ? [...whole.slice(0, lift), ...holdUp(whole.slice(lift))] : whole;
  return [{ kind: "spin", profile }, ...made.extras];
}

const otherHead = (piece: PieceName): PieceName => (piece === "rook" ? "pawn" : "rook");

/** Just the head, standing on z = 0 (for trays, badges and close-ups). */
export function headSolids(piece: PieceName, wide: number, tall: number, notches = 4): Solid[] {
  const made = headOf(piece, { from: 0, to: tall, b: wide / 2, neck: wide * 0.23, notches, loose: false });
  return [{ kind: "spin", profile: holdUp(made.outline) }, ...made.extras];
}

/** Task "spin": one ring per row (radii in cells, bottom first), its corners rounded; every row stays readable. */
export function profilePiece(rows: number[], cellMm: number): Solid[] {
  const soft = 0.26 * cellMm;
  const line = new Lathe(Math.max(0, rows[0] * cellMm - soft * 0.5), 0).to(rows[0] * cellMm, soft * 0.5);
  rows.forEach((row, i) => {
    const r = row * cellMm;
    const z = (i + 1) * cellMm;
    if (i === rows.length - 1) {
      line.to(r, z - soft * 1.4).bend(r, z, Math.max(0, r - soft * 1.4), z, 6);
      return;
    }
    const next = rows[i + 1] * cellMm;
    line.to(r, z - soft);
    const middle = (r + next) / 2;
    if (next === r) return;
    line.bend(r, z - soft * 0.25, middle, z, 5).bend(next, z + soft * 0.25, next, z + soft, 5);
  });
  return [{ kind: "spin", profile: line.points }];
}

/** The tiny OpenSCAD programs (see the top of this file for what `up` means). */
export function codeSolids(lines: CodeLine[], cellMm: number): Solid[] {
  return lines.map(({ shape, up, nums }): Solid => {
    const n = (key: string) => (nums[key] ?? 1) * cellMm;
    const z = up * cellMm;
    if (shape === "cylinder") return { kind: "spin", profile: [[n("r"), z], [n("r"), z + n("h")]] };
    if (shape === "cube") return { kind: "box", at: [0, 0, z], size: [n("w"), n("d"), n("h")] };
    return { kind: "ball", at: [0, 0, z], r: n("r") };
  });
}
