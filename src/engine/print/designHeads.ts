// The heads a studio piece can wear: the classic one of each piece (from
// pieces.ts) and a few of our own. Each stands on z = 0 of its own room; the
// studio lifts it onto the neck. Undersides rise at 45 degrees or steeper, so
// every head prints without helper posts.
import type { StudioDesign } from "./design";
import { Lathe, smoothLoop, type Pt } from "./outline";
import { headSolids } from "./pieces";
import type { PieceName, Solid } from "./types";

export type StudioHead =
  | "ball" | "hat" | "gem"
  | "castle" | "roof" | "turret"
  | "mitre" | "drop" | "onion"
  | "horse" | "unicorn" | "dragon"
  | "crown" | "points" | "pearls"
  | "cross" | "heart" | "orb";

/** The first one is the classic. Ids are saved: only append. */
export const HEAD_STYLES: Record<PieceName, StudioHead[]> = {
  pawn: ["ball", "hat", "gem"],
  rook: ["castle", "roof", "turret"],
  bishop: ["mitre", "drop", "onion"],
  knight: ["horse", "unicorn", "dragon"],
  queen: ["crown", "points", "pearls"],
  king: ["cross", "heart", "orb"],
};

export interface HeadParts {
  outline: Pt[];
  extras: Solid[];
}

interface Room {
  /** Half the width it may take. */
  half: number;
  /** Its height. */
  zone: number;
  neck: number;
  notches: number;
}

export function lifted(solid: Solid, by: number): Solid {
  switch (solid.kind) {
    case "spin": {
      const [x, y, z] = solid.at ?? [0, 0, 0];
      return { ...solid, at: [x, y, z + by] };
    }
    case "arc": return { ...solid, z: solid.z + by };
    case "slab": return { ...solid, outline: solid.outline.map(([x, z]): Pt => [x, z + by]) };
    case "ball": case "box": return { ...solid, at: [solid.at[0], solid.at[1], solid.at[2] + by] };
    case "vox": return solid;
  }
}

function classic(piece: PieceName, { half, notches }: Room, zone: number): HeadParts {
  const [first, ...extras] = headSolids(piece, half * 2, zone, notches);
  return { outline: first.kind === "spin" ? first.profile : [], extras };
}

/** Spins of its own standing somewhere on the head. */
const cone = (at: [number, number, number], r: number, tall: number): Solid => ({ kind: "spin", at, profile: [[r, 0], [r * 0.16, tall * 0.97], [0, tall]] });

const around = (count: number, make: (x: number, y: number) => Solid): Solid[] =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + 0.5) / count) * Math.PI * 2;
    return make(Math.cos(a), Math.sin(a));
  });

// ------------------------------------------------------------- pawn, bishop

function hat({ half, zone, neck }: Room): HeadParts {
  const r = Math.max(neck + 0.6, Math.min(half * 0.82, zone * 0.6));
  const brim = Math.min(zone * 0.5, r - neck);
  const crown = r * 0.6;
  const line = new Lathe(neck, 0).to(r, brim).to(r, brim + zone * 0.07).to(crown, brim + zone * 0.11);
  return { outline: line.bend(crown, zone * 0.99, crown * 0.35, zone).to(0, zone).points, extras: [] };
}

function gem({ half, zone, neck }: Room): HeadParts {
  const r = Math.max(neck + 0.6, Math.min(half * 0.78, zone * 0.58));
  const girdle = Math.min(zone * 0.62, r - neck + zone * 0.04);
  return { outline: [[neck, 0], [r, girdle], [r, girdle + zone * 0.06], [r * 0.5, zone], [0, zone]], extras: [] };
}

function drop({ half, zone, neck }: Room): HeadParts {
  const r = Math.max(neck + 0.4, Math.min(half * 0.7, zone * 0.36));
  const line = new Lathe(neck, 0).bend(r, zone * 0.16, r, zone * 0.36).bend(r, zone * 0.6, r * 0.42, zone * 0.8);
  return { outline: line.bend(r * 0.12, zone * 0.93, 0, zone).points, extras: [] };
}

function onion({ half, zone, neck }: Room): HeadParts {
  const r = Math.max(neck + 0.4, Math.min(half * 0.76, zone * 0.36));
  const tip = Math.max(1.3, r * 0.2);
  const line = new Lathe(neck, 0).bend(r, zone * 0.12, r, zone * 0.3).bend(r, zone * 0.5, r * 0.45, zone * 0.6);
  line.bend(tip, zone * 0.68, tip, zone - tip * 2.6);
  return { outline: line.bend(tip * 1.5, zone - tip * 1.6, tip * 1.1, zone - tip * 0.7).bend(tip * 0.7, zone, 0, zone, 8).points, extras: [] };
}

// --------------------------------------------------------------------- rook

/** Height of the floor inside the classic castle wall (see rookHead in pieces.ts). */
const castleFloor = (half: number, zone: number) => zone - Math.min(zone * 0.36, half * 0.5);

function roof(room: Room): HeadParts {
  const zone = room.zone * 0.74;
  const castle = classic("rook", room, zone);
  const floor = castleFloor(room.half, zone) - 1.5;
  return { outline: castle.outline, extras: [...castle.extras, cone([0, 0, floor], room.half * 0.44, room.zone - floor)] };
}

function turret(room: Room): HeadParts {
  const zone = room.zone * 0.62;
  const castle = classic("rook", room, zone);
  const floor = castleFloor(room.half, zone) - 1.5;
  const small = headSolids("rook", room.half * 1.06, room.zone - floor, room.notches);
  return { outline: castle.outline, extras: [...castle.extras, ...small.map((solid) => lifted(solid, floor))] };
}

// ------------------------------------------------------------------- knight

/** Places on the horse, as in knightHead of pieces.ts: x −1 = nose … 1 = mane, z 0 … 1. */
function onHorse(half: number, zone: number) {
  const wide = Math.min(half * 0.94, zone * 0.4);
  const floor = Math.min(zone * 0.1, half * 0.18);
  return { wide, at: (x: number, z: number): [number, number, number] => [-x * wide, 0, floor - 0.8 + z * (zone - floor + 0.8)] };
}

function unicorn(room: Room): HeadParts {
  const zone = room.zone * 0.84;
  const horse = classic("knight", room, zone);
  const { wide, at } = onHorse(room.half, zone);
  const spot = at(-0.3, 0.66);
  return { outline: horse.outline, extras: [...horse.extras, cone(spot, wide * 0.15, room.zone - spot[2])] };
}

const SPIKES: Array<[x: number, from: number, to: number]> = [[0.74, 0.26, 0.6], [0.6, 0.44, 0.8], [0.4, 0.58, 0.97], [0.15, 0.7, 1.09]];

function dragon(room: Room): HeadParts {
  const zone = room.zone * 0.92;
  const horse = classic("knight", room, zone);
  const { wide, at } = onHorse(room.half, zone);
  const spikes = SPIKES.map(([x, from, to], i) => {
    const spot = at(x, from);
    return cone(spot, wide * 0.13, (i === SPIKES.length - 1 ? room.zone : at(x, to)[2]) - spot[2]);
  });
  return { outline: horse.outline, extras: [...horse.extras, ...spikes] };
}

// -------------------------------------------------------------- queen, king

function cup({ half, zone, neck }: Room, rim: number): { line: Lathe; r: number } {
  const r = Math.max(neck + 0.6, Math.min(half * 0.82, zone * 0.6));
  return { r, line: new Lathe(neck, 0).bend(neck * 1.1, rim * 0.5, r * 0.93, rim * 0.9).to(r, rim) };
}

function points(room: Room): HeadParts {
  const rim = room.zone * 0.52;
  const { line, r } = cup(room, rim);
  const foot = Math.min(r * 0.3, 4);
  return {
    outline: line.to(r * 0.66, rim).bend(r * 0.5, rim + room.zone * 0.16, 0, rim + room.zone * 0.18).points,
    extras: around(5, (x, y) => cone([x * (r * 0.94 - foot), y * (r * 0.94 - foot), rim - 1], foot, room.zone - rim + 1)),
  };
}

function pearls(room: Room): HeadParts {
  const rim = room.zone * 0.56;
  const { line, r } = cup(room, rim);
  const pearl = Math.min(r * 0.25, 3);
  const top = room.zone;
  const dome = r * 0.62;
  return {
    outline: line.to(dome, rim).bend(dome, top - 0.4, dome * 0.4, top).to(0, top).points,
    extras: around(8, (x, y): Solid => ({ kind: "ball", at: [x * (r * 0.96 - pearl), y * (r * 0.96 - pearl), rim + pearl * 0.62], r: pearl })),
  };
}

function heart(room: Room): HeadParts {
  const king = classic("king", room, room.zone);
  const crown = room.zone * 0.62;
  const from = crown - room.zone * 0.12;
  const high = room.zone - from;
  const w = Math.min(high * 0.56, room.half * 0.62);
  const side: Array<[number, number, boolean?]> = [[0, 0, true], [w * 0.62, high * 0.44], [w * 0.98, high * 0.68], [w * 0.88, high * 0.91], [w * 0.5, high], [w * 0.12, high * 0.9]];
  const outline = smoothLoop([...side, [0, high * 0.8, true], ...side.slice(1).reverse().map(([x, z]): [number, number] => [-x, z])]);
  const peak = Math.max(...outline.map(([, z]) => z));
  return {
    outline: king.outline,
    extras: [{ kind: "slab", thick: Math.max(3, w * 0.62), outline: outline.map(([x, z]): Pt => [x, from + (z / peak) * high]) }],
  };
}

function orb(room: Room): HeadParts {
  const king = classic("king", room, room.zone);
  const crown = room.zone * 0.62;
  const r = Math.min((room.zone - crown) * 0.56, room.half * 0.5);
  const middle = room.zone - r;
  const from = crown - room.zone * 0.1;
  // On a stem as wide as the ball is where it starts to lean out by 45 degrees.
  const arc = Array.from({ length: 19 }, (_, i): Pt => {
    const a = -Math.PI / 4 + ((Math.PI * 3) / 4) * (i / 18);
    return [i === 18 ? 0 : r * Math.cos(a), middle - from + r * Math.sin(a)];
  });
  return { outline: king.outline, extras: [{ kind: "spin", at: [0, 0, from], profile: [[r * Math.SQRT1_2, 0], ...arc] }] };
}

const OURS: Partial<Record<StudioHead, (room: Room) => HeadParts>> = {
  hat, gem, drop, onion, roof, turret, unicorn, dragon, points, pearls, heart, orb,
};

/** The head of a design, `zone` mm high, standing on z = `at`. */
export function designHead(design: Pick<StudioDesign, "piece" | "neck" | "notches" | "head">, half: number, zone: number, at: number): HeadParts {
  // On a bigger horse the ears would stick out over the cheeks by more than a printer can hang in the air.
  const wide = design.piece === "knight" ? Math.min(half, 15.4) : half;
  const room: Room = { half: wide, zone, neck: Math.min(design.neck / 2, wide * 0.6), notches: design.notches };
  const { outline, extras } = OURS[design.head]?.(room) ?? classic(design.piece, room, zone);
  return { outline: outline.map(([r, z]): Pt => [r, z + at]), extras: extras.map((solid) => lifted(solid, at)) };
}
