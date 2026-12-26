// The Toy Box: things to print that are not chess, from a height, a width and a
// style each. mm; standing on z = 0, facing the front (−y); every underside
// leans out by 45 degrees at most. Pure.
import { ballLine, BOTH, eyes, snowBalls, spike } from "./funTops";
import { holdUp, Lathe, smoothLoop, type Pt } from "./outline";
import type { Solid } from "./types";

export interface ToySize { tall: number; wide: number }

const spun = (profile: Pt[], at?: [number, number, number]): Solid => ({ kind: "spin", profile, ...(at ? { at } : {}) });

// ------------------------------------------------------------------- rocket

export const ROCKETS = ["classic", "slim", "stripes"] as const;

export function rocketToy({ tall, wide }: ToySize, style: (typeof ROCKETS)[number]): Solid[] {
  const half = wide / 2;
  const r = half * (style === "slim" ? 0.42 : 0.56);
  const belly = style === "slim" ? r * 1.05 : r * 1.16;
  const line = new Lathe(r * 0.86, 0);
  if (style === "stripes") {
    line.to(r, tall * 0.06);
    [0.2, 0.34, 0.48].forEach((part) => line.to(r, tall * part).bead(r + 1.3, tall * part + 3.4, r));
    line.to(r, tall * 0.62);
  } else {
    line.bend(belly, tall * 0.25, belly, tall * 0.42).bend(belly, tall * 0.56, r * 0.92, tall * 0.68);
  }
  const from = style === "stripes" ? r : r * 0.92;
  line.to(from * 0.98, tall * 0.7).bend(from * 0.86, tall * 0.88, 0, tall);
  const fin: Pt[] = [[0, 0], [half, 0], [half, tall * 0.1], [r * 0.7, tall * 0.4], [0, tall * 0.4]];
  const both: Pt[] = [...fin.slice(1), ...fin.slice(1).map(([x, z]): Pt => [-x, z]).reverse()];
  const at = tall * 0.56;
  const out = style === "stripes" ? r : r * 1.02;
  return [
    spun(holdUp(line.points)),
    { kind: "slab", thick: 2.4, outline: both }, { kind: "slab", thick: 2.4, outline: both, across: true },
    { kind: "ball", at: [0, -out * 0.84, at], r: r * 0.36 },
  ];
}

// ------------------------------------------------------------------ snowman

export const SNOWMEN = ["tophat", "bobble", "bucket"] as const;

export function hatOf(style: (typeof SNOWMEN)[number], r: number, z: number, tall: number): Pt[] {
  const high = tall - z;
  if (style === "bobble") {
    const ball = high * 0.3;
    return holdUp([[r * 0.8, 0], [r * 0.86, high * 0.2], [r * 0.7, high * 0.24], [r * 0.3, high - ball * 1.6], ...ballLine(ball, high - ball, -Math.PI / 4)]);
  }
  if (style === "bucket") return [[r * 0.82, 0], [r * 0.82, high * 0.16], [r * 0.74, high * 0.16], [r * 0.5, high], [0, high]];
  const brim = r * 1.1;
  return holdUp([[r * 0.7, 0], [brim, high * 0.3], [brim, high * 0.42], [r * 0.64, high * 0.42], [r * 0.68, high], [0, high]]);
}

export function snowmanToy({ tall, wide }: ToySize, style: (typeof SNOWMEN)[number]): Solid[] {
  const half = wide / 2;
  const body = tall * 0.84;
  // Three balls that together are `body` high; the lowest never wider than asked.
  const big = Math.min(half, body / 3.63);
  const rest = body - big * 1.467;
  const small = rest / (1.3 * 1.48 + 1.72);
  const { line, middles } = snowBalls([big, small * 1.3, small], 0);
  const [low, middle, top] = middles;
  const hat = top + small * 0.5;
  const buttons = [0.42, -0.02].map((up): Solid => ({ kind: "ball", at: [0, -small * 1.3 * Math.sqrt(1 - up * up), middle + up * small * 1.3], r: small * 0.14 }));
  return [
    spun(holdUp(half - big > 1 ? [[half - 0.5, 0], [half, 0.5], [half, 2], [big * 0.75, 2.6], ...line.filter(([, z]) => z > 2.8)] : line)),
    spun(hatOf(style, small, hat, tall), [0, 0, hat]),
    ...eyes(small, top + small * 0.1, small * 0.13, 0.36),
    { kind: "ball", at: [0, -small * 0.98, top - small * 0.18], r: small * 0.15 },
    ...buttons,
    { kind: "ball", at: [0, -big, low + big * 0.2], r: small * 0.14 },
  ];
}

// ---------------------------------------------------------------------- pot

export const POTS = ["bowl", "vase", "barrel"] as const;
const WALL = 1.8;

/** `flat` = how wide it is for its height: a low vase swings less, or its inside would hang in the air. */
const POT_SHAPE: Record<(typeof POTS)[number], (t: number, flat: number) => number> = {
  bowl: (t) => 0.62 + 0.38 * Math.sin((t * Math.PI) / 2),
  vase: (t, flat) => 0.74 + Math.min(0.26, 0.32 / flat) * Math.sin(t * Math.PI * 1.45 + 0.15),
  barrel: (t) => 0.8 + 0.2 * Math.sin(t * Math.PI),
};

/** Hollow, for treasure: up the outside, over the rim and down the inside. */
export function potToy({ tall, wide }: ToySize, style: (typeof POTS)[number]): Solid[] {
  const shape = (t: number) => POT_SHAPE[style](t, wide / tall);
  const steps = Array.from({ length: 41 }, (_, i) => i / 40);
  const most = Math.max(...steps.map(shape));
  const outer = holdUp(steps.map((t): Pt => [(shape(t) / most) * (wide / 2), t * tall]));
  const bands: Pt[] = style === "barrel" ? holdUp(barrelBands(outer, tall)) : outer;
  const inner = steps.map((t): Pt => [(shape(t) / most) * (wide / 2) - WALL, t * tall]).filter(([, z]) => z > WALL + 0.4).reverse();
  const floor = inner[inner.length - 1][0];
  return [spun([...bands, ...inner, [floor - 0.4, WALL], [0, WALL]])];
}

/** Two hoops round the barrel, cut in so that it stays as wide as asked. */
const barrelBands = (line: Pt[], tall: number): Pt[] => Array.from({ length: 121 }, (_, i): Pt => {
  const z = (i / 120) * tall;
  const k = Math.max(1, line.findIndex((p) => p[1] >= z - 1e-6));
  const [[r0, z0], [r1, z1]] = [line[k - 1], line[k]];
  const r = r0 + ((r1 - r0) * (z - z0)) / Math.max(1e-6, z1 - z0);
  const hoop = [0.2, 0.8].some((at) => Math.abs(z / tall - at) < 0.05) || Math.abs(z / tall - 0.5) < 0.012;
  return [hoop ? r : r - 0.8, z];
});

// -------------------------------------------------------------------- robot

export const ROBOTS = ["square", "round", "screen"] as const;

const HEAD_WIDE: Record<(typeof ROBOTS)[number], number> = { square: 0.86, round: 0.84, screen: 1.16 };

export function robotToy({ tall, wide }: ToySize, style: (typeof ROBOTS)[number]): Solid[] {
  const half = wide / 2;
  const body = half * 0.62;
  const deep = Math.max(wide * 0.42, tall * 0.26);
  const hip = tall * 0.12;
  const chest = tall * 0.6;
  const gap = body * 0.3;
  const shape: Pt[] = [[-body, 0], [-gap, 0], [-gap, hip], [0, hip + gap * 1.05], [gap, hip], [gap, 0], [body, 0], [body, chest], [-body, chest]];
  const arm = (side: number): Solid => {
    const from = tall * 0.24;
    const reach = half - body;
    const line: Pt[] = [[body - 1, from - 1], [half, from + reach * 1.02], [half, chest * 1.06], [half - reach * 0.5, chest * 1.06], [half - reach * 0.5, from + reach + tall * 0.1], [body - 1, from + reach + tall * 0.06]];
    return { kind: "slab", thick: deep * 0.5, outline: line.map(([x, z]): Pt => [x * side, z]) };
  };
  const neck = tall * 0.04;
  const lid = tall * 0.92;
  const from = chest + neck;
  const head = body * HEAD_WIDE[style];
  const flare = Math.max(0, head - body * 0.6);
  const box: Pt[] = [[-body * 0.6, chest - 0.5], [body * 0.6, chest - 0.5], [body * 0.6, from - 0.2], [head, from + flare], [head, lid], [-head, lid], [-head, from + flare], [-body * 0.6, from - 0.2]];
  const skull = Math.min(head, deep / 2);
  const face = style === "round" ? skull : deep * 0.42;
  const eyeAt = from + (lid - from) * 0.6;
  return [
    { kind: "slab", thick: deep, outline: shape },
    arm(-1), arm(1),
    style === "round"
      ? spun(holdUp([[skull * 0.7, 0], [skull, neck], [skull, (lid - chest) * 0.55], ...ballLine(1, 0, 0).map(([r, z]): Pt => [r * skull, (lid - chest) * (0.55 + 0.45 * z) + 0.5])]), [0, 0, chest - 0.5])
      : { kind: "slab", thick: face * 2, outline: box },
    spun(holdUp([[1.4, 0], [1.4, tall - lid - 1.5], ...ballLine(2.2, tall - lid - 1.2)]), [0, 0, lid - 1]),
    ...(style === "round" ? eyes(skull, eyeAt, head * 0.17) : BOTH.map((side): Solid => ({ kind: "ball", at: [side * head * 0.42, -face + head * 0.04, eyeAt], r: head * 0.19 }))),
    ...[0.82, 0.6].map((part): Solid => ({ kind: "ball", at: [0, -deep / 2 + 0.7, chest * part], r: Math.min(1.9, body * 0.2) })),
  ];
}

// ------------------------------------------------------------------- castle

export const CASTLES = ["roofs", "walls", "mixed"] as const;

export function castleToy({ tall, wide }: ToySize, style: (typeof CASTLES)[number]): Solid[] {
  const r = wide * 0.15;
  const at = wide / 2 - r;
  const wall = tall * 0.42;
  const keep = tall * 0.66;
  const thick = Math.max(2.4, r * 0.6);
  const gate = Math.min(at * 0.34, wall * 0.4);
  const arch: Pt[] = [[-at, 0], [-gate, 0], [-gate, wall * 0.7 - gate], [0, wall * 0.7], [gate, wall * 0.7 - gate], [gate, 0], [at, 0], [at, wall], [-at, wall]];
  const tooth = (x: number, y: number, z: number, size: number): Solid => ({ kind: "box", at: [x, y, z - 0.5], size: [size, size, size * 0.9 + 0.5] });
  const crown = (x: number, y: number, z: number, around: number): Solid[] => BOTH.flatMap((a) => BOTH.map((b) => tooth(x + a * around, y + b * around, z, around * 0.72)));
  const corners = BOTH.flatMap((x) => BOTH.map((y) => ({ x: x * at, y: y * at, roof: style === "roofs" || (style === "mixed" && y > 0) })));
  const towers = corners.flatMap(({ x, y, roof }): Solid[] => {
    const high = roof ? tall * 0.52 : tall * 0.6;
    const body = spun([[r, 0], [r, high], [0, high]], [x, y, 0]);
    return roof ? [body, spike([x, y, high - 0.5], r, tall * 0.26)] : [body, ...crown(x, y, high, r * 0.5)];
  });
  const middle = wide * 0.17;
  const top: Solid[] = style === "walls"
    ? [...crown(0, 0, keep, middle * 0.7), { kind: "box", at: [0, 0, keep - 0.5], size: [middle * 0.8, middle * 0.8, tall - keep + 0.5] }]
    : [spike([0, 0, keep - 0.5], middle * 0.98, tall - keep + 0.5)];
  return [
    { kind: "slab", thick, outline: arch, y: -at },
    { kind: "box", at: [0, at, 0], size: [at * 2, thick, wall] },
    ...BOTH.map((side): Solid => ({ kind: "box", at: [side * at, 0, 0], size: [thick, at * 2, wall] })),
    // The yard: everything stands on one plate, so it is one piece.
    { kind: "box", at: [0, 0, 0], size: [at * 2, at * 2, 1.6] },
    { kind: "box", at: [0, 0, 0], size: [middle * 2, middle * 2, keep] },
    ...top, ...towers,
    ...[-0.5, 0, 0.5].map((x) => tooth(x * at, -at, wall, thick * 0.9)),
  ];
}

// --------------------------------------------------------------------- dino

export const DINOS = ["longneck", "trex", "spiky"] as const;
export type Mark = [number, number, boolean?];

/** An animal seen from the side: its thin outline, the thicker body in it, and what sticks out. */
export interface SideView { skin: Mark[]; body: Mark[]; eye: Pt; more: Pt[][]; moreThick: number }

// Side views, looking left to right; 1 = the height of the animal. Bellies are pointed arches, chins rise at 45 degrees.
const DINO: Record<(typeof DINOS)[number], SideView> = {
  longneck: {
    skin: [
      [-1.15, 0, true], [0.5, 0, true], [0.52, 0.16], [0.56, 0.34], [0.62, 0.52], [0.68, 0.68], [0.8, 0.82], [0.9, 0.93], [0.84, 0.99], [0.68, 1], [0.53, 0.94], [0.46, 0.8],
      [0.38, 0.62], [0.24, 0.53], [0.02, 0.58], [-0.24, 0.54], [-0.5, 0.38], [-0.76, 0.18], [-1.13, 0.05],
    ],
    body: [
      [-0.5, 0, true], [-0.2, 0, true], [-0.18, 0.1, true], [0.02, 0.32, true], [0.22, 0.1, true], [0.24, 0, true], [0.52, 0, true], [0.52, 0.28], [0.4, 0.44], [0.2, 0.52], [0, 0.55], [-0.24, 0.51], [-0.44, 0.36], [-0.5, 0.2],
    ],
    eye: [0.72, 0.91], more: [], moreThick: 0,
  },
  trex: {
    skin: [
      [-0.95, 0, true], [0.3, 0, true], [0.32, 0.2], [0.34, 0.38], [0.36, 0.5], [0.49, 0.66], [0.64, 0.83], [0.68, 0.92], [0.58, 0.985], [0.36, 1], [0.14, 0.95], [0.04, 0.8], [-0.04, 0.6], [-0.22, 0.4], [-0.5, 0.2], [-0.93, 0.05],
    ],
    body: [[-0.28, 0, true], [0.32, 0, true], [0.3, 0.08], [0.26, 0.2], [0.33, 0.38], [0.24, 0.52], [0.06, 0.55], [-0.12, 0.44], [-0.24, 0.24]],
    eye: [0.34, 0.88], more: [[[0.28, 0.3], [0.5, 0.52], [0.5, 0.6], [0.44, 0.6], [0.28, 0.46]]], moreThick: 0.8,
  },
  spiky: {
    skin: [
      [-1.25, 0, true], [0.62, 0, true], [0.7, 0.1], [0.86, 0.25], [1, 0.38], [0.97, 0.47], [0.8, 0.5], [0.62, 0.48], [0.4, 0.62], [0.05, 0.74], [-0.3, 0.66], [-0.62, 0.4], [-0.9, 0.18], [-1.23, 0.06],
    ],
    body: [
      [-0.56, 0, true], [-0.24, 0, true], [-0.22, 0.08, true], [0.02, 0.33, true], [0.26, 0.08, true], [0.28, 0, true], [0.6, 0, true], [0.62, 0.24], [0.46, 0.5], [0.05, 0.68], [-0.32, 0.6], [-0.54, 0.36],
    ],
    eye: [0.84, 0.41], moreThick: 0.24,
    more: [[-0.62, 0.36, 0.62, 0.13], [-0.34, 0.6, 0.86, 0.15], [0.02, 0.68, 1, 0.17], [0.36, 0.58, 0.88, 0.14]].map(([x, from, to, w]) => [[x - w, from], [x + w, from], [x + w * 0.9, from + (to - from) * 0.5], [x, to], [x - w * 0.9, from + (to - from) * 0.5]]),
  },
};

export const dinoToy = (size: ToySize, style: (typeof DINOS)[number]): Solid[] => sideAnimal(size, DINO[style]);

/** `wide` is how thick it is from side to side. */
export function sideAnimal({ tall, wide }: ToySize, { skin: marks, body, eye, more, moreThick }: SideView): Solid[] {
  const skin = smoothLoop(marks);
  // The smooth line swings a hair past its marks: measure it, so that he is exactly as tall as asked.
  const high = tall / Math.max(...skin.map(([, z]) => z), ...more.flat().map(([, z]) => z));
  // Its middle stands in the middle.
  const xs = skin.map(([x]) => x);
  const shift = (Math.min(...xs) + Math.max(...xs)) / 2;
  const put = ([x, z]: Pt): Pt => [(x - shift) * high, Math.max(0, z) * high];
  const slab = (outline: Pt[], thick: number): Solid => ({ kind: "slab", thick, outline: outline.map(put) });
  const thin = wide * 0.46;
  const [ex, ez] = put(eye);
  return [
    slab(skin, thin), slab(smoothLoop(body), wide),
    ...more.map((outline) => slab(outline, wide * moreThick)),
    ...BOTH.map((side): Solid => ({ kind: "ball", at: [ex, side * (thin / 2 - tall * 0.006), ez], r: tall * 0.034 })),
  ];
}
