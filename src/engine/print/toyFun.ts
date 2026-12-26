// Ten more things for the Toy Box, just for fun: no lesson opens them. The same
// rules as in toyShapes.ts: mm, standing on z = 0, facing the front (−y), and
// every underside leans out by 45 degrees at most. Pure.
import { ballLine, BOTH, eyes, funTop, spike } from "./funTops";
import { lifted } from "./designHeads";
import { holdUp, Lathe, type Pt } from "./outline";
import { hatOf, sideAnimal, type SideView, type ToySize } from "./toyShapes";
import type { Solid } from "./types";

const spun = (profile: Pt[], at?: [number, number, number]): Solid => ({ kind: "spin", profile, ...(at ? { at } : {}) });
/** A stubby point with a round tip: strong, and nothing that pricks. */
const knob = (at: [number, number, number], r: number, tall: number): Solid => spun([[r, 0], ...ballLine(r * 0.5, tall - r * 0.5, 0)], at);
const slab = (outline: Pt[], thick: number, y = 0): Solid => ({ kind: "slab", outline, thick, y });

// ---------------------------------------------------------------------- car

export const CARS = ["city", "racer", "truck"] as const;

/** Flat where it stands, so it sticks to the plate. */
function wheel(x: number, r: number, thick: number): Solid {
  const rim = Array.from({ length: 28 }, (_, i): Pt => {
    const a = -Math.PI / 4 + ((Math.PI * 1.5) * i) / 27;
    return [x + r * Math.cos(a), r * Math.SQRT1_2 + r * Math.sin(a)];
  });
  return slab(rim, thick);
}

/** What stands on the car's floor, front to the right; the windows are the same shape, a hair thicker. */
function carTop(style: (typeof CARS)[number], half: number, deck: number, tall: number): { shapes: Pt[][]; windows: Pt[][] } {
  const at = (x: number, part: number): Pt => [x * half, deck - 0.5 + (tall - deck + 0.5) * part];
  if (style === "racer") {
    return {
      shapes: [[at(-0.98, 0), at(-0.6, 0), at(-0.7, 1), at(-0.98, 1)], [at(-0.45, 0), at(0.4, 0), at(0.05, 0.42), at(-0.3, 0.6)]],
      windows: [],
    };
  }
  if (style === "truck") {
    return { shapes: [[at(-0.98, 0), at(0.3, 0), at(0.3, 1), at(-0.98, 1)], [at(0.38, 0), at(0.92, 0), at(0.8, 0.78), at(0.38, 0.78)]], windows: [[at(0.5, 0.34), at(0.8, 0.34), at(0.73, 0.66), at(0.5, 0.66)]] };
  }
  return {
    shapes: [[at(-0.78, 0), at(0.55, 0), at(0.24, 1), at(-0.5, 1)]],
    windows: [[at(-0.54, 0.22), at(-0.16, 0.22), at(-0.16, 0.8), at(-0.4, 0.8)], [at(-0.04, 0.22), at(0.34, 0.22), at(0.16, 0.8), at(-0.04, 0.8)]],
  };
}

function car({ tall, wide }: ToySize, style: (typeof CARS)[number]): Solid[] {
  const half = wide / 2;
  const deep = Math.max(14, wide * 0.38);
  const r = Math.min(tall * (style === "racer" ? 0.27 : 0.24), wide * 0.13);
  const deck = r * 1.9;
  const nose = deck * 0.4;
  const gap = Math.min(half * 0.24, deck * 0.6);
  const floor: Pt[] = [
    [-half + nose, 0], [-gap, 0], [0, gap * 1.05], [gap, 0], [half - nose, 0], [half, nose * 1.05], [half, deck * 0.8], [half - deck * 0.2, deck], [-half, deck], [-half, nose * 1.05],
  ];
  const { shapes, windows } = carTop(style, half, deck, tall);
  return [
    slab(floor, deep),
    ...shapes.map((outline) => slab(outline, deep * 0.86)), ...windows.map((outline) => slab(outline, deep * 0.86 + 1.2)),
    ...BOTH.map((side) => wheel(side * half * 0.56, r, deep + 4)), ...BOTH.map((side) => wheelHub(side * half * 0.56, r, deep + 5.4)),
    ...(style === "racer" ? [helmet(Math.min(deep * 0.24, (tall - deck) * 0.32), -half * 0.1, deck + (tall - deck) * 0.42)] : []),
  ];
}

const helmet = (r: number, x: number, z: number): Solid => spun(ballLine(r, r * Math.SQRT1_2), [x, 0, z]);

const wheelHub = (x: number, r: number, thick: number): Solid =>
  slab(Array.from({ length: 16 }, (_, i): Pt => [x + r * 0.42 * Math.cos((i / 8) * Math.PI), r * Math.SQRT1_2 + r * 0.42 * Math.sin((i / 8) * Math.PI)]), thick);

// --------------------------------------------------------------------- boat

export const BOATS = ["sail", "steam", "pirate"] as const;

function boat({ tall, wide }: ToySize, style: (typeof BOATS)[number]): Solid[] {
  const half = wide / 2;
  const deep = Math.max(16, wide * 0.34);
  const h = Math.min(tall * 0.3, half * 0.45);
  const side = (inset: number, top: number): Pt[] => [[-half + h * 0.6 + inset, 0], [half - h * 0.98 - inset, 0], [half - inset, h * 0.98], [half - inset, top], [-half + inset, top], [-half + inset, h * 0.62]];
  const hull = [slab(side(0, h * 1.12), deep * 0.7), slab(side(h * 0.12, h), deep)];
  const at = (x: number, part: number): Pt => [x * half, h - 0.5 + (tall - h + 0.5) * part];
  const mast = (x: number, r: number): Solid => spun([[r, 0], [r, tall - h - r + 0.5], [0, tall - h + 0.5]], [x * half, 0, h - 0.5]);
  if (style === "sail") {
    return [...hull, mast(0, 1.8), slab([at(0.06, 0.02), at(0.72, 0.02), at(0.06, 0.94)], 2.4), slab([at(-0.62, 0.02), at(-0.07, 0.02), at(-0.07, 0.78)], 2.4)];
  }
  if (style === "steam") {
    const r = Math.min(half * 0.13, deep * 0.24);
    const funnel = (x: number, top: number): Solid => spun(holdUp([[r, 0], [r, top * 0.78], [r + 0.9, top * 0.8], [r + 0.9, top], [0, top]]), [x * half, 0, h - 0.5]);
    const cabin = slab([at(-0.6, 0), at(0.5, 0), at(0.42, 0.42), at(-0.6, 0.42)], deep * 0.66);
    const holes = [-0.4, -0.08, 0.22].flatMap((x) => BOTH.map((s): Solid => ({ kind: "ball", at: [x * half, s * (deep * 0.33 - 0.7), at(0, 0.22)[1]], r: 1.7 })));
    return [...hull, cabin, funnel(-0.34, tall - h + 0.5), funnel(0.12, (tall - h + 0.5) * 0.86), ...holes];
  }
  // Square sails, pointed below so that nothing hangs in the air.
  const sail = (middle: number, w: number, part: number): Solid => {
    const z = at(0, part)[1];
    const top = z + w + (tall - h) * 0.2;
    return slab([[middle, z], [middle + w, z + w * 1.02], [middle + w, top], [middle - w, top], [middle - w, z + w * 1.02]], 2.6);
  };
  const w = Math.min(half * 0.34, (tall - h) * 0.3);
  return [
    ...hull, slab([[-half, h * 0.9], [-half * 0.5, h * 0.9], [-half * 0.5, h * 1.7], [-half, h * 1.7]], deep * 0.8),
    mast(-0.06, 2), sail(-0.06 * half, w, 0.14), slab([at(-0.06, 0.8), [-0.06 * half + (tall - h) * 0.13, at(0, 0.94)[1]], at(-0.06, 0.97)], 2),
  ];
}

// -------------------------------------------------------------------- house

export const HOUSES = ["cottage", "town", "mushroom"] as const;

const pane = (x: number, z: number, size: number, front: number): Solid => ({ kind: "box", at: [x, front, z], size: [size, 1.4, size] });
const door = (w: number, high: number, front: number): Solid => slab([[-w, 0], [w, 0], [w, high - w * 0.6], [w * 0.6, high], [-w * 0.6, high], [-w, high - w * 0.6]], 1.6, front);

function house({ tall, wide }: ToySize, style: (typeof HOUSES)[number]): Solid[] {
  const half = wide / 2;
  if (style === "mushroom") {
    const stem = half * 0.62;
    const rim = tall * 0.5;
    const cap = Array.from({ length: 13 }, (_, i): Pt => [i === 12 ? 0 : half * Math.cos((i * Math.PI) / 24), rim + 1 + (tall - rim - 1) * Math.sin((i * Math.PI) / 24)]);
    return [
      spun(holdUp([[stem * 1.1, 0], [stem, tall * 0.12], [stem, rim * 0.6], [half, rim], ...cap])),
      door(stem * 0.32, Math.min(tall * 0.24, rim * 0.5), -stem * 0.98),
      ...[-90, -25, 40, 140, 205].map((turn): Solid => {
        const a = (turn * Math.PI) / 180;
        return { kind: "ball", at: [Math.cos(a) * half * 0.68, Math.sin(a) * half * 0.68, rim + (tall - rim) * 0.6], r: half * 0.16 };
      }),
    ];
  }
  const eave = Math.min(half * 0.16, 4);
  const wall = half - eave;
  const deep = wide * (style === "town" ? 0.62 : 0.8);
  const high = tall * (style === "town" ? 0.68 : 0.5);
  const front = -deep / 2;
  const size = wall * 0.32;
  const rows = style === "town" ? [0.42, 0.72] : [0.46];
  return [
    slab([[-wall, 0], [wall, 0], [wall, high - eave], [half, high], [0, tall], [-half, high], [-wall, high - eave]], deep),
    door(wall * 0.2, high * (style === "town" ? 0.34 : 0.62), front),
    ...rows.flatMap((part) => BOTH.map((side) => pane(side * wall * 0.6, high * part, size, front))),
    { kind: "ball", at: [wall * 0.1, front - 0.7, high * (style === "town" ? 0.14 : 0.26)], r: 0.8 },
    { kind: "box", at: [half * 0.42, deep * 0.18, high], size: [half * 0.22, half * 0.22, (tall - high) * 0.94] },
  ];
}

// --------------------------------------------------------------- lighthouse

export const LIGHTHOUSES = ["rings", "rocks", "dome"] as const;

function lighthouse({ tall, wide }: ToySize, style: (typeof LIGHTHOUSES)[number]): Solid[] {
  const half = wide / 2;
  const [low, slim] = [half * 0.72, half * 0.46];
  const foot = tall * 0.08;
  const deck = tall * 0.68;
  const line = new Lathe(half - 0.5, 0).to(half, 0.5).to(half, foot * 0.6).to(low, foot);
  for (let i = 1; i <= 4; i++) {
    const z = foot + ((deck - foot) * i) / 5;
    const r = low + (slim - low) * (i / 5);
    line.to(r, z);
    if (style !== "dome") line.bead(r + 1.2, z + tall * 0.04, r - (low - slim) * 0.03);
  }
  const lamp = tall * 0.84;
  line.to(slim, deck).to(slim + half * 0.2, deck + half * 0.2).to(slim + half * 0.2, deck + half * 0.2 + 1.6).to(slim * 0.72, deck + half * 0.2 + 1.6).to(slim * 0.72, lamp - 2).to(slim, lamp);
  if (style === "dome") line.bend(slim, tall, 0, tall);
  else line.to(slim * 0.1, tall - 0.4).to(0, tall);
  const stones = style === "rocks" ? Array.from({ length: 9 }, (_, i): Solid => {
    const a = (i / 9) * Math.PI * 2;
    const r = half * (i % 2 ? 0.2 : 0.26);
    return spun([[r, 0], [r * 0.9, r * 0.8], [r * 0.4, r * 1.5], [0, r * 1.6]], [Math.cos(a) * (half - r) * 0.98, Math.sin(a) * (half - r) * 0.98, 0]);
  }) : [];
  return [spun(holdUp(line.points)), ...stones, door(low * 0.26, tall * 0.17, -low * 0.97), ...[0.4, 0.55].map((part): Solid => ({ kind: "ball", at: [0, -(low + (slim - low) * part * 1.4) + 0.4, tall * part], r: half * 0.1 }))];
}

// ------------------------------------------------------------------ penguin

export const PENGUINS = ["plain", "tophat", "bobble"] as const;

function penguin({ tall, wide }: ToySize, style: (typeof PENGUINS)[number]): Solid[] {
  const half = wide / 2;
  const top = style === "plain" ? tall : tall * 0.84;
  const r = Math.min(half * 0.78, top * 0.32);
  const head = Math.min(r * 0.8, top * 0.22);
  const line = new Lathe(r * 0.8, 0).bend(r, top * 0.12, r, top * 0.3).bend(r, top * 0.5, head * 0.94, top - head * 1.25);
  const middle = top - head;
  const wing: Pt[] = [[r * 0.7, top * 0.24], [half, top * 0.24 + (half - r * 0.7) * 1.03], [half, top * 0.24 + (half - r * 0.7) * 1.03 + 2], [r * 0.7, top * 0.64]];
  return [
    spun(holdUp([...line.points, ...ballLine(head, middle, 0)])),
    ...BOTH.map((side) => slab(wing.map(([x, z]): Pt => [x * side, z]), r * 0.5)),
    ...BOTH.map((side) => spun([[r * 0.32, 0], [r * 0.32, 1.6], [r * 0.14, r * 0.3], [0, r * 0.3]], [side * r * 0.42, -r * 0.74, 0])),
    ...eyes(head, middle + head * 0.2, head * 0.17, 0.4),
    { kind: "ball", at: [0, -head * 0.94, middle - head * 0.12], r: head * 0.2 },
    ...(style === "plain" ? [] : [spun(hatOf(style, head, middle + head * 0.5, tall), [0, 0, middle + head * 0.5])]),
  ];
}

// -------------------------------------------------------------- sea animals

export const SEA = ["whale", "fish", "turtle"] as const;

// Side views, looking to the right; 1 = the height of the animal.
const SEA_VIEW: Record<(typeof SEA)[number], SideView> = {
  whale: {
    skin: [
      [-0.5, 0, true], [0.75, 0, true], [0.95, 0.22], [1.02, 0.45], [0.9, 0.7], [0.55, 0.84], [0.1, 0.78], [-0.35, 0.55], [-0.6, 0.52], [-0.7, 0.72], [-0.72, 0.94],
      [-0.84, 0.99], [-0.95, 0.86], [-1.1, 0.98], [-1.2, 0.9], [-1.04, 0.66], [-0.85, 0.42], [-0.66, 0.2],
    ],
    body: [[-0.42, 0, true], [0.7, 0, true], [0.86, 0.2], [0.92, 0.44], [0.8, 0.62], [0.5, 0.74], [0.1, 0.67], [-0.25, 0.44], [-0.44, 0.2]],
    eye: [0.74, 0.5], more: [[[0.1, 0.2], [0.24, 0.34], [0.1, 0.46], [-0.1, 0.4]]], moreThick: 1.14,
  },
  fish: {
    skin: [
      [-0.32, 0, true], [0.35, 0, true], [0.6, 0.27], [0.8, 0.5], [0.66, 0.7], [0.36, 0.84], [0.1, 0.98], [-0.14, 0.96], [-0.3, 0.76], [-0.58, 0.64], [-0.8, 0.86],
      [-1, 0.94], [-0.92, 0.64], [-0.73, 0.43], [-0.53, 0.22],
    ],
    body: [[-0.26, 0, true], [0.3, 0, true], [0.5, 0.24], [0.64, 0.46], [0.5, 0.64], [0.2, 0.74], [-0.14, 0.68], [-0.38, 0.5], [-0.42, 0.22]],
    eye: [0.6, 0.55], more: [[[-0.02, 0.22], [0.14, 0.4], [-0.02, 0.54], [-0.26, 0.5]]], moreThick: 1.14,
  },
  turtle: {
    skin: [
      [-0.8, 0, true], [-0.4, 0, true], [0, 0.42, true], [0.4, 0, true], [0.8, 0, true], [0.98, 0.24], [1.18, 0.48], [1.26, 0.68], [1.1, 0.82], [0.9, 0.74], [0.72, 0.78], [0.4, 0.95],
      [0, 1], [-0.4, 0.93], [-0.75, 0.68], [-0.9, 0.34],
    ],
    body: [
      [-0.76, 0, true], [-0.4, 0, true], [0, 0.42, true], [0.4, 0, true], [0.76, 0, true], [0.8, 0.36], [0.62, 0.7], [0.32, 0.86], [0, 0.91], [-0.35, 0.84], [-0.68, 0.58], [-0.8, 0.3],
    ],
    eye: [1.08, 0.68], more: [], moreThick: 0,
  },
};

const sea = (size: ToySize, style: (typeof SEA)[number]): Solid[] => sideAnimal(size, SEA_VIEW[style]);

// ---------------------------------------------------------------------- cat

export const CATS = ["sitting", "collar", "crowned"] as const;

function cat({ tall, wide }: ToySize, style: (typeof CATS)[number]): Solid[] {
  const half = wide / 2;
  const top = style === "crowned" ? tall * 0.93 : tall;
  // The ears reach 1.25 of the head's radius over its middle, a crown sits lower.
  const head = Math.min(half * 0.8, top * 0.26);
  const middle = top - head * 1.25;
  const neck = head * 0.74;
  const line = new Lathe(half - 0.5, 0).to(half, 0.5).bend(half, tall * 0.22, neck, middle - head * 0.72);
  if (style === "collar") line.bead(neck + 1.6, middle - head * 0.5, neck);
  const paws = BOTH.map((side) => spun([[half * 0.22, 0], [half * 0.22, half * 0.1], [half * 0.12, half * 0.24], [0, half * 0.26]], [side * half * 0.3, -half * 0.72, 0]));
  const crown = style === "crowned" ? Array.from({ length: 5 }, (_, i): Solid => {
    const a = ((i + 0.25) / 5) * Math.PI * 2;
    return knob([Math.cos(a) * head * 0.34, Math.sin(a) * head * 0.34, middle + head * 0.78], head * 0.2, tall - middle - head * 0.78);
  }) : [];
  return [
    spun(holdUp([...line.points, ...ballLine(head, middle)])),
    ...BOTH.map((side) => spike([side * head * 0.52, 0, middle + head * 0.42], head * 0.36, head * 0.83)), ...crown,
    ...eyes(head, middle + head * 0.14, head * 0.17, 0.4), { kind: "ball", at: [0, -head * 0.94, middle - head * 0.14], r: head * 0.12 },
    ...paws, ...(style === "collar" ? [{ kind: "ball", at: [0, -neck - 0.6, middle - head * 0.62], r: head * 0.16 } satisfies Solid] : []),
  ];
}

// -------------------------------------------------------------------- crown

export const CROWNS = ["points", "pearls", "wall"] as const;

/** A real ring, open in the middle: for a teddy, or a small head. */
function crown({ tall, wide }: ToySize, style: (typeof CROWNS)[number]): Solid[] {
  const half = wide / 2;
  const thick = 5.4;
  const band = tall * (style === "wall" ? 0.5 : 0.64);
  const ring = (z: number, high: number, outer: number): Solid => ({ kind: "arc", z, tall: high, inner: half - thick, outer, from: 0, to: 360 });
  const base = [ring(0, band, half - 0.8), ring(0, 2.4, half), ring(band - 2, 2, half)];
  if (style === "wall") {
    const step = 36;
    return [...base, ...Array.from({ length: 10 }, (_, i): Solid => ({ kind: "arc", z: band - 1, tall: tall - band + 1, inner: half - thick + 0.1, outer: half - 0.9, from: i * step, to: i * step + step * 0.58 }))];
  }
  const middle = half - 0.8 - (thick - 0.8) / 2;
  const count = Math.round(half / 2.8);
  const high = tall - band + 1;
  return [...base, ...Array.from({ length: count }, (_, i): Solid => {
    const a = -Math.PI / 2 + (i / count) * Math.PI * 2;
    const at: [number, number, number] = [Math.cos(a) * middle, Math.sin(a) * middle, band - 1];
    const pearl = 2.4;
    return style === "points" ? knob(at, 2.3, high) : spun(holdUp([[2.2, 0], [1.7, high - pearl * 1.8], ...ballLine(pearl, high - pearl)]), at);
  })];
}

// ------------------------------------------------------------------- trophy

export const TROPHIES = ["cup", "star", "ball"] as const;

function trophy({ tall, wide }: ToySize, style: (typeof TROPHIES)[number]): Solid[] {
  const half = wide / 2;
  const base = tall * 0.16;
  const stem = Math.max(2.6, half * 0.24);
  const line = new Lathe(half - 0.5, 0).to(half, 0.5).to(half, base * 0.6).to(half * 0.8, base * 0.6).to(half * 0.8, base).bend(stem, base * 1.1, stem, tall * 0.34);
  const plate = { kind: "box", at: [0, -half * 0.96, base * 0.12], size: [half * 0.7, 1.6, base * 0.36] } satisfies Solid;
  if (style === "cup") {
    const r = half * 0.9;
    const from = tall * 0.42;
    line.bead(stem + 1.6, from, stem).bend(r, from + r * 0.5, r, tall * 0.8).to(r, tall);
    const inside: Pt[] = [[r - 2, tall], [r - 2, tall * 0.8], [r * 0.5, from + r * 0.75], [0, from + r * 0.6]];
    return [spun([...holdUp(line.points), ...inside]), plate];
  }
  if (style === "ball") {
    const r = Math.min(half * 0.8, tall * 0.24);
    return [spun(holdUp([...line.points, ...ballLine(r, tall - r)])), plate];
  }
  const from = tall * 0.46;
  const { outline, extras } = funTop("star", half * 0.98, (tall - from) * 0.84, stem);
  // The star sits on a plate that grows with it: stretch the stem until the tip is where it was asked for.
  const lift = tall - starTop(extras);
  return [spun(holdUp([...line.points, ...outline.map(([r, z]): Pt => [r, z + lift])])), ...extras.map((solid) => lifted(solid, lift)), plate];
}

const starTop = (extras: Solid[]): number => Math.max(...extras.flatMap((solid) => (solid.kind === "slab" ? solid.outline.map(([, z]) => z) : [])));

// --------------------------------------------------------------------- tree

export const TREES = ["fir", "round", "star"] as const;

function tree({ tall, wide }: ToySize, style: (typeof TREES)[number]): Solid[] {
  const half = wide / 2;
  const trunk = half * (style === "round" ? 0.36 : 0.24);
  // It stands on a little hill.
  const line = new Lathe(half * 0.8 - 0.5, 0).to(half * 0.8, 0.5).bend(half * 0.76, tall * 0.05, trunk, tall * 0.07).to(trunk, tall * 0.14);
  if (style === "round") {
    const r = Math.min(half, tall * 0.33);
    const crown = ballLine(1, 0, -Math.PI / 4, Math.PI / 2, 18).map(([x, z]): Pt => [x * half, tall - r + z * r]);
    return [spun(holdUp([...line.points, ...crown])), ...[-110, -60, 10, 130].map((turn, i): Solid => {
      const a = (turn * Math.PI) / 180;
      return { kind: "ball", at: [Math.cos(a) * (half - 1.9), Math.sin(a) * (half - 1.9), tall - r * (i % 2 ? 0.8 : 1.1)], r: 1.8 };
    })];
  }
  const top = style === "star" ? tall * 0.82 : tall;
  [0, 1, 2, 3].forEach((tier) => {
    const r = half * (1 - tier * 0.2);
    const z = top * (0.3 + tier * 0.17);
    line.to(r, z).to(r, z + 1).to(r * 0.5, z + top * 0.15);
  });
  if (style === "fir") return [spun(holdUp(line.to(0, top).points))];
  const { outline, extras } = funTop("star", half * 0.4, tall * 0.18, 1.6);
  const lift = tall - starTop(extras);
  return [spun(holdUp([...line.points, [1.6, Math.max(top * 0.97, lift - 1)], ...outline.map(([r, z]): Pt => [r, z + lift])])), ...extras.map((solid) => lifted(solid, lift))];
}

export type FunStyle =
  | (typeof CARS)[number] | (typeof BOATS)[number] | (typeof HOUSES)[number] | (typeof LIGHTHOUSES)[number] | (typeof PENGUINS)[number]
  | (typeof SEA)[number] | (typeof CATS)[number] | (typeof CROWNS)[number] | (typeof TROPHIES)[number] | (typeof TREES)[number];

export const FUN_SHAPES = { car, boat, house, lighthouse, penguin, sea, cat, crown, trophy, tree };
