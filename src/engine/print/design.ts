// My Chess Set (the studio): a chess piece Sam designed himself, as a few
// numbers and choices, and the solids it is made of. Pure. The preview, the
// print check and the STL file all use designSolids(), so what he sees is what
// gets printed. Everything here leans out by at most 45 degrees, with two
// honest exceptions he can choose himself: a round foot and his own outline.
import { designHead, HEAD_STYLES, type StudioHead } from "./designHeads";
import { holdUp, Lathe, simplify, type Pt } from "./outline";
import type { PieceName, Solid } from "./types";

export const STUDIO_PIECES: PieceName[] = ["pawn", "rook", "bishop", "knight", "queen", "king"];

/** How many of each one player needs. */
export const SET_COUNT: Record<PieceName, number> = { pawn: 8, rook: 2, bishop: 2, knight: 2, queen: 1, king: 1 };

export const STUDIO_COLORS = ["violet", "coral", "gold", "mint", "sky", "white", "night"] as const;
export type StudioColor = (typeof STUDIO_COLORS)[number];

/** step = a plinth · bell = one long sweep · bowl = round underneath (it rocks!). */
export const STUDIO_FEET = ["step", "bell", "bowl"] as const;
export type StudioFoot = (typeof STUDIO_FEET)[number];

export interface StudioDesign {
  piece: PieceName;
  /** His name for it. Optional; it never leaves the device. */
  name: string;
  /** Height, mm. */
  tall: number;
  /** Width of the foot, mm. */
  foot: number;
  base: StudioFoot;
  /** Width of the neck, mm. */
  neck: number;
  rings: number;
  /** Rook: gaps in the wall. */
  notches: number;
  head: StudioHead;
  color: StudioColor;
  /** Pawn and bishop: his own outline, one radius per row, bottom first, in steps of OWN_STEPS per half foot. */
  own: number[] | null;
  /** The outline is in use (switched off, it is kept for later). */
  ownOn: boolean;
}

/** What the save keeps of the studio (rides the settings row). */
export interface StudioSave {
  designs: Partial<Record<PieceName, StudioDesign>>;
  /** Pieces whose STL file was saved at least once. */
  saved: PieceName[];
  printed: PieceName[];
  /** Pieces whose printing reward was paid: once, whatever happens to the tick. */
  paid: PieceName[];
  /** Parent switch: every piece and tool is open. */
  allOpen: boolean;
}

export const NO_STUDIO: StudioSave = { designs: {}, saved: [], printed: [], paid: [], allOpen: false };

/** Standard chess square, mm, and how much of it a foot may cover. */
export const SQUARE_MM = 50;
export const SQUARE_PART = 0.75;

export const OWN_ROWS = 12;
export const OWN_STEPS = 20;
export const OWN_PIECES: PieceName[] = ["pawn", "bishop"];
export const NAME_MAX = 14;

export interface Range { min: number; max: number; step: number }

const TALL: Record<PieceName, [min: number, usual: number, max: number]> = {
  pawn: [30, 45, 70], rook: [34, 50, 76], bishop: [38, 58, 84], knight: [38, 55, 80], queen: [44, 66, 94], king: [46, 72, 100],
};
const FOOT: Record<PieceName, number> = { pawn: 26, rook: 30, bishop: 30, knight: 32, queen: 34, king: 36 };
const NECK: Record<PieceName, number> = { pawn: 10, rook: 14, bishop: 10, knight: 15, queen: 12, king: 13 };
const COLOR: Record<PieceName, StudioColor> = { pawn: "violet", rook: "coral", bishop: "mint", knight: "gold", queen: "sky", king: "white" };
/** Where the head begins, as a part of the height. */
const HEAD_FROM: Record<PieceName, number> = { pawn: 0.6, rook: 0.62, bishop: 0.54, knight: 0.36, queen: 0.62, king: 0.6 };

export const FOOT_RANGE: Range = { min: 18, max: 46, step: 1 };
export const RINGS_MAX = 4;
export const NOTCHES: Range = { min: 3, max: 6, step: 1 };

export function tallRange(piece: PieceName): Range {
  return { min: TALL[piece][0], max: TALL[piece][2], step: 1 };
}

/** The neck may be thinner than is wise (the print check says so), never thicker than looks right. */
export function neckRange(foot: number): Range {
  return { min: 2, max: Math.floor(foot * 0.58), step: 1 };
}

export function newDesign(piece: PieceName): StudioDesign {
  return {
    piece, name: "", tall: TALL[piece][1], foot: FOOT[piece], base: "step", neck: NECK[piece], rings: 2, notches: 4,
    head: HEAD_STYLES[piece][0], color: COLOR[piece], own: null, ownOn: false,
  };
}

// ------------------------------------------------------- reading a saved one

function within(value: unknown, { min, max, step }: Range, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value / step) * step));
}

const oneOf = <T extends string>(value: unknown, list: readonly T[], fallback: T): T =>
  (list as readonly unknown[]).includes(value) ? value as T : fallback;

function readRows(value: unknown): number[] | null {
  if (!Array.isArray(value) || value.length !== OWN_ROWS) return null;
  return value.map((row) => within(row, { min: 1, max: OWN_STEPS, step: 1 }, OWN_STEPS / 2));
}

/** Any design, pulled back inside what the controls allow. */
export function tidyDesign(piece: PieceName, raw: Partial<StudioDesign> | undefined): StudioDesign {
  const usual = newDesign(piece);
  if (!raw || typeof raw !== "object") return usual;
  const foot = within(raw.foot, FOOT_RANGE, usual.foot);
  const own = OWN_PIECES.includes(piece) ? readRows(raw.own) : null;
  return {
    piece,
    name: typeof raw.name === "string" ? raw.name.slice(0, NAME_MAX) : "",
    tall: within(raw.tall, tallRange(piece), usual.tall),
    foot,
    base: oneOf(raw.base, STUDIO_FEET, usual.base),
    neck: within(raw.neck, neckRange(foot), Math.min(usual.neck, neckRange(foot).max)),
    rings: within(raw.rings, { min: 0, max: RINGS_MAX, step: 1 }, usual.rings),
    notches: within(raw.notches, NOTCHES, usual.notches),
    head: oneOf(raw.head, HEAD_STYLES[piece], usual.head),
    color: oneOf(raw.color, STUDIO_COLORS, usual.color),
    own,
    ownOn: own !== null && raw.ownOn === true,
  };
}

const pieceList = (value: unknown): PieceName[] => (Array.isArray(value) ? STUDIO_PIECES.filter((piece) => value.includes(piece)) : []);

/** The stored studio (or nothing at all: an old save) → a whole one. */
export function readStudio(raw: Partial<StudioSave> | undefined): StudioSave {
  if (!raw || typeof raw !== "object") return NO_STUDIO;
  const designs: StudioSave["designs"] = {};
  for (const piece of STUDIO_PIECES) {
    const kept = raw.designs?.[piece];
    if (kept) designs[piece] = tidyDesign(piece, kept);
  }
  return { designs, saved: pieceList(raw.saved), printed: pieceList(raw.printed), paid: pieceList(raw.paid), allOpen: raw.allOpen === true };
}

// ------------------------------------------------------------------- solids

/** A bowl: it rocks, and hardly touches the bed. */
function bowlFoot(foot: number, deep: number): Lathe {
  const line = new Lathe(0, 0);
  const r = (foot * foot + deep * deep) / (2 * deep);
  const end = Math.asin(foot / r);
  for (let i = 1; i <= 14; i++) line.to(r * Math.sin((end * i) / 14), r - r * Math.cos((end * i) / 14));
  return line;
}

/** From the plate up to where the neck begins; ends at z = `f`-ish with the neck's width. */
function footOutline(design: StudioDesign, top: number, neck: number): Pt[] {
  const b = design.foot / 2;
  const deep = design.base === "bowl" ? Math.min(b * 0.5, top * 0.2) : 0;
  const line = deep ? bowlFoot(b, deep) : new Lathe(b - 0.5, 0).to(b, 0.5);
  const f = Math.min(b * 0.5, (top - deep) * 0.34);
  if (design.base === "bell") {
    return line.to(b, f * 0.3).bend(b * 0.94, f * 0.5, b * 0.8, f * 0.66)
      .bend(neck * 1.15, f * 1.05, neck, Math.min(top * 0.72, f * 2.3), 16).points;
  }
  const at = (z: number) => deep + z;
  return line.to(b, at(f * 0.42))
    .bend(b, at(f * 0.72), b * 0.84, at(f * 0.78))
    .bead(b * 0.86, at(f), Math.max(neck, b * 0.62))
    .bend(neck * 1.1, at(f * 1.15), neck, at(f * 1.5)).points;
}

/** Rings round the neck, the top one right under the head. */
function ringOutline(design: StudioDesign, top: number, neck: number, from: number): Pt[] {
  const high = Math.min(design.foot * 0.1, top * 0.075, (top - from) / Math.max(1, design.rings * 1.25));
  const line = new Lathe(neck, top - design.rings * high * 1.25);
  for (let i = 0; i < design.rings; i++) {
    const z = top - (design.rings - i) * high * 1.25;
    // Wider towards the head, like a collar.
    const out = neck + Math.max(1.4, design.foot * 0.075) * (i === design.rings - 1 ? 1.45 : 1);
    line.to(neck, z + high * 0.2).bead(out, z + high * 1.25, neck, 10);
  }
  return line.points;
}

function turnedOutline(design: StudioDesign): { profile: Pt[]; extras: Solid[] } {
  const top = design.tall * HEAD_FROM[design.piece];
  const neck = design.neck / 2;
  // A wide foot on a short piece must not blow up the head.
  const half = Math.min(design.foot / 2, design.tall * 0.3);
  const foot = footOutline(design, top, neck);
  const head = designHead(design, half, design.tall - top, top);
  const body = [...foot, ...ringOutline(design, top, neck, foot[foot.length - 1][1]), ...head.outline];
  // The bowl itself stays round; everything above it is held up.
  const lift = design.base === "bowl" ? 14 : 0;
  return { profile: [...body.slice(0, lift), ...holdUp(body.slice(lift))], extras: head.extras };
}

/** A smooth line through his rows that never swings past a point he set. */
function ownOutline(design: StudioDesign, rows: number[]): Pt[] {
  const mm = design.foot / 2 / OWN_STEPS;
  const row = design.tall / rows.length;
  const spots: Pt[] = [[rows[0] * mm, 0], ...rows.map((r, i): Pt => [r * mm, (i + 0.5) * row])];
  const slope = (i: number) => (spots[i + 1][0] - spots[i][0]) / (spots[i + 1][1] - spots[i][1]);
  const lean = spots.map((_, i) => {
    if (i === 0 || i === spots.length - 1) return 0;
    const [a, b] = [slope(i - 1), slope(i)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  const line: Pt[] = [spots[0]];
  for (let i = 0; i + 1 < spots.length; i++) {
    const [[r0, z0], [r1, z1]] = [spots[i], spots[i + 1]];
    const h = z1 - z0;
    for (let k = 1; k <= 8; k++) {
      const t = k / 8;
      const [t2, t3] = [t * t, t * t * t];
      line.push([
        (2 * t3 - 3 * t2 + 1) * r0 + (t3 - 2 * t2 + t) * h * lean[i] + (3 * t2 - 2 * t3) * r1 + (t3 - t2) * h * lean[i + 1],
        z0 + h * t,
      ]);
    }
  }
  // The top closes with a round cap, half a row high, almost to a point.
  const [r, z] = spots[spots.length - 1];
  const cap = design.tall - z;
  const flat = r * 0.2;
  for (let k = 1; k <= 8; k++) {
    const a = (k / 8) * (Math.PI / 2);
    line.push([flat + (r - flat) * Math.cos(a), z + cap * Math.sin(a)]);
  }
  return simplify(line.map(([x, y]): Pt => [Math.max(0, x), y]), 0.01);
}

/** The outline that is spun round (the first solid of a design). */
export function designSolids(design: StudioDesign): Solid[] {
  if (design.ownOn && design.own) return [{ kind: "spin", profile: ownOutline(design, design.own) }];
  const { profile, extras } = turnedOutline(design);
  return [{ kind: "spin", profile }, ...extras];
}

/** How far the spun outline reaches out at height z. */
export function reachAt(profile: ReadonlyArray<readonly [number, number]>, z: number): number {
  let reach = 0;
  for (let i = 1; i < profile.length; i++) {
    const [[r0, z0], [r1, z1]] = [profile[i - 1], profile[i]];
    if (z < Math.min(z0, z1) || z > Math.max(z0, z1)) continue;
    const t = Math.abs(z1 - z0) < 1e-9 ? 0 : (z - z0) / (z1 - z0);
    reach = Math.max(reach, r0 + (r1 - r0) * t, t === 0 && z1 === z0 ? r1 : 0);
  }
  return reach;
}

/** Rows to begin his own outline with: the piece as it stands now. */
export function rowsFrom(design: StudioDesign): number[] {
  const [first] = designSolids({ ...design, ownOn: false });
  const profile = first.kind === "spin" ? first.profile : [];
  return Array.from({ length: OWN_ROWS }, (_, i) => {
    const r = reachAt(profile, ((i + 0.5) / OWN_ROWS) * design.tall);
    return Math.min(OWN_STEPS, Math.max(2, Math.round((r / (design.foot / 2)) * OWN_STEPS)));
  });
}
