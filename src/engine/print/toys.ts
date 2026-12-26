// The Toy Box and the Magic Piece: what Sam may choose for each, the solids it
// is made of, and what the save keeps. Pure. A toy may have two parts that
// push together: `whole` is how they stand when he plays, `plate` how they are
// printed. The preview, the check and the STL files all come from here.
import { reportOf, type DesignReport } from "./designCheck";
import { FIT_GAP, holeOutline, MAGIC_TOPS, magicBody, magicTop, pegOutline, shoulderOf, type Fit, type MagicTop } from "./magic";
import { modelBounds } from "./mesh";
import type { Pt } from "./outline";
import { oneOf, STUDIO_COLORS, within, type Range, type StudioColor } from "./tidy";
import { BOATS, CARS, CATS, CROWNS, FUN_SHAPES, HOUSES, LIGHTHOUSES, PENGUINS, SEA, TREES, TROPHIES, type FunStyle } from "./toyFun";
import { CASTLES, castleToy, DINOS, dinoToy, POTS, potToy, ROBOTS, robotToy, ROCKETS, rocketToy, SNOWMEN, snowmanToy, type ToySize } from "./toyShapes";
import type { Solid } from "./types";

/** Ids are saved: only append. */
export const TOYS = ["magic", "top", "rocket", "snowman", "pot", "robot", "dino", "castle", "car", "boat", "house", "lighthouse", "penguin", "sea", "cat", "crown", "trophy", "tree"] as const;
export type ToyId = (typeof TOYS)[number];

export const TOPS = ["smooth", "steps", "gear"] as const;
export type ToyStyle =
  | MagicTop | (typeof TOPS)[number] | (typeof ROCKETS)[number] | (typeof SNOWMEN)[number] | (typeof POTS)[number] | (typeof ROBOTS)[number]
  | (typeof DINOS)[number] | (typeof CASTLES)[number] | FunStyle;

export interface ToyDesign {
  toy: ToyId;
  /** His name for it. Optional; it never leaves the device. */
  name: string;
  tall: number;
  wide: number;
  style: ToyStyle;
  /** Two parts only: how much air round the peg. */
  fit: Fit;
  color: StudioColor;
  /** Two parts only: the colour of the part on top. */
  color2: StudioColor;
}

interface ToySpec {
  tall: [min: number, usual: number, max: number];
  wide: [min: number, usual: number, max: number];
  styles: readonly ToyStyle[];
  color: StudioColor;
  color2?: StudioColor;
}

export const TOY_SPECS: Record<ToyId, ToySpec> = {
  magic: { tall: [56, 68, 90], wide: [26, 32, 40], styles: MAGIC_TOPS, color: "violet", color2: "gold" },
  top: { tall: [14, 20, 30], wide: [30, 40, 56], styles: TOPS, color: "coral", color2: "sky" },
  rocket: { tall: [46, 70, 100], wide: [24, 34, 46], styles: ROCKETS, color: "white" },
  snowman: { tall: [40, 56, 72], wide: [30, 34, 44], styles: SNOWMEN, color: "sky" },
  pot: { tall: [20, 36, 60], wide: [28, 42, 60], styles: POTS, color: "gold" },
  robot: { tall: [40, 56, 80], wide: [28, 38, 50], styles: ROBOTS, color: "mint" },
  dino: { tall: [26, 40, 56], wide: [14, 18, 26], styles: DINOS, color: "mint" },
  castle: { tall: [30, 46, 64], wide: [36, 48, 60], styles: CASTLES, color: "coral" },
  car: { tall: [20, 28, 40], wide: [46, 60, 80], styles: CARS, color: "coral" },
  boat: { tall: [36, 50, 70], wide: [44, 58, 76], styles: BOATS, color: "sky" },
  house: { tall: [34, 46, 64], wide: [30, 42, 56], styles: HOUSES, color: "gold" },
  lighthouse: { tall: [50, 72, 100], wide: [28, 36, 48], styles: LIGHTHOUSES, color: "white" },
  penguin: { tall: [36, 50, 70], wide: [28, 34, 44], styles: PENGUINS, color: "night" },
  sea: { tall: [22, 32, 46], wide: [14, 20, 28], styles: SEA, color: "sky" },
  cat: { tall: [36, 48, 66], wide: [26, 32, 42], styles: CATS, color: "gold" },
  crown: { tall: [18, 28, 42], wide: [40, 54, 70], styles: CROWNS, color: "gold" },
  trophy: { tall: [44, 62, 88], wide: [28, 36, 48], styles: TROPHIES, color: "gold" },
  tree: { tall: [36, 54, 80], wide: [28, 38, 50], styles: TREES, color: "mint" },
};

const rangeOf = ([min, , max]: [number, number, number]): Range => ({ min, max, step: 1 });
export const toyTall = (toy: ToyId): Range => rangeOf(TOY_SPECS[toy].tall);
export const toyWide = (toy: ToyId): Range => rangeOf(TOY_SPECS[toy].wide);
export const twoParts = (toy: ToyId): boolean => TOY_SPECS[toy].color2 !== undefined;

export const TOY_NAME_MAX = 14;
const FITS = Object.keys(FIT_GAP) as Fit[];

export function newToy(toy: ToyId): ToyDesign {
  const { tall, wide, styles, color, color2 = color } = TOY_SPECS[toy];
  return { toy, name: "", tall: tall[1], wide: wide[1], style: styles[0], fit: "usual", color, color2 };
}

// ------------------------------------------------------------------ the save

export interface ToySave {
  designs: Partial<Record<ToyId, ToyDesign>>;
  saved: ToyId[];
  printed: ToyId[];
  /** Toys whose printing reward was paid: once each. */
  paid: ToyId[];
}

export const NO_TOYS: ToySave = { designs: {}, saved: [], printed: [], paid: [] };

/** Any design, pulled back inside what the controls allow. */
export function tidyToy(toy: ToyId, raw: Partial<ToyDesign> | undefined): ToyDesign {
  const usual = newToy(toy);
  if (!raw || typeof raw !== "object") return usual;
  return {
    toy,
    name: typeof raw.name === "string" ? raw.name.slice(0, TOY_NAME_MAX) : "",
    tall: within(raw.tall, toyTall(toy), usual.tall),
    wide: within(raw.wide, toyWide(toy), usual.wide),
    style: oneOf(raw.style, TOY_SPECS[toy].styles, usual.style),
    fit: oneOf(raw.fit, FITS, usual.fit),
    color: oneOf(raw.color, STUDIO_COLORS, usual.color),
    color2: oneOf(raw.color2, STUDIO_COLORS, usual.color2),
  };
}

const toyList = (value: unknown): ToyId[] => (Array.isArray(value) ? TOYS.filter((toy) => value.includes(toy)) : []);

/** The stored toys (or nothing at all: a save from before the Toy Box) → whole ones. */
export function readToys(raw: Partial<ToySave> | undefined): ToySave {
  if (!raw || typeof raw !== "object") return NO_TOYS;
  const designs: ToySave["designs"] = {};
  for (const toy of TOYS) {
    const kept = raw.designs?.[toy];
    if (kept) designs[toy] = tidyToy(toy, kept);
  }
  return { designs, saved: toyList(raw.saved), printed: toyList(raw.printed), paid: toyList(raw.paid) };
}

// ----------------------------------------------------------------- the parts

export type PartId = "body" | "top";

export interface ToyPart {
  id: PartId;
  solids: Solid[];
  color: StudioColor;
  at: [number, number, number];
}

export interface MadeToy {
  /** Ready to play. */
  whole: ToyPart[];
  /** As the printer makes it: side by side on the plate. */
  plate: ToyPart[];
}

const GAP_ON_PLATE = 6;

function sideBySide(parts: Array<Omit<ToyPart, "at">>): ToyPart[] {
  const boxes = parts.map(({ solids }) => modelBounds(solids));
  const wide = boxes.reduce((sum, { min, max }) => sum + max[0] - min[0], GAP_ON_PLATE * (parts.length - 1));
  let x = -wide / 2;
  return parts.map((part, i) => {
    const { min, max } = boxes[i];
    const at: ToyPart["at"] = [x - min[0], 0, 0];
    x += max[0] - min[0] + GAP_ON_PLATE;
    return { ...part, at };
  });
}

function magic({ tall, wide, style, fit, color, color2 }: ToyDesign): MadeToy {
  const body = { id: "body" as const, solids: magicBody(tall, wide), color };
  const top = { id: "top" as const, solids: magicTop(style as MagicTop, tall, wide, fit), color: color2 };
  return { whole: [{ ...body, at: [0, 0, 0] }, { ...top, at: [0, 0, shoulderOf(tall)] }], plate: sideBySide([body, top]) };
}

/** Upside down, `tall` mm high (spun outlines and round walls only). */
const flipped = (solids: Solid[], tall: number): Solid[] => solids.map((solid) => {
  if (solid.kind === "spin") return { ...solid, profile: solid.profile.map(([r, z]): Pt => [r, tall - z]).reverse() };
  return solid.kind === "arc" ? { ...solid, z: tall - solid.z - solid.tall } : solid;
});

/** The disc is printed on its flat face, the tip up; the stick stands on its grip, the peg up. */
function spinner({ tall, wide, style, fit, color, color2 }: ToyDesign): MadeToy {
  const half = wide / 2;
  const deep = Math.max(16, wide * 0.42);
  const rim = 5;
  const hub = style === "gear" ? half - 4 : half;
  const cone: Pt[] = style === "steps"
    ? [[hub, rim], [hub * 0.8, rim], [hub * 0.8, rim + (deep - rim) * 0.3], [hub * 0.58, rim + (deep - rim) * 0.3], [hub * 0.58, rim + (deep - rim) * 0.62], [hub * 0.24, rim + (deep - rim) * 0.7]]
    : [[hub, rim], [hub * 0.5, rim + (deep - rim) * 0.62]];
  const disc: Solid[] = [
    { kind: "spin", profile: [...holeOutline(FIT_GAP[fit]), [hub - 0.5, 0], [hub, 0.5], ...cone, [1.4, deep - 0.8], [0, deep]] },
    ...(style === "gear" ? Array.from({ length: 10 }, (_, i): Solid => ({ kind: "arc", z: 0, tall: rim, inner: hub - 1.5, outer: half, from: i * 36, to: i * 36 + 19 })) : []),
  ];
  const stick: Solid[] = [{ kind: "spin", profile: [[5.6, 0], [6, 0.4], [6, 3], [4.6, 5], [4.6, tall - 3], [5.6, tall - 1.6], [5.6, tall], ...pegOutline(tall)] }];
  const body = { id: "body" as const, solids: disc, color };
  const top = { id: "top" as const, solids: stick, color: color2 };
  return {
    // The stick first: in a drawing the disc hides its peg.
    whole: [{ ...top, solids: flipped(stick, tall), at: [0, 0, deep] }, { ...body, solids: flipped(disc, deep), at: [0, 0, 0] }],
    plate: sideBySide([body, top]),
  };
}

type OneToy = Exclude<ToyId, "magic" | "top">;
const SHAPES: Record<OneToy, (size: ToySize, style: never) => Solid[]> = { rocket: rocketToy, snowman: snowmanToy, pot: potToy, robot: robotToy, dino: dinoToy, castle: castleToy, ...FUN_SHAPES };

export function makeToy(design: ToyDesign): MadeToy {
  if (design.toy === "magic") return magic(design);
  if (design.toy === "top") return spinner(design);
  const parts: ToyPart[] = [{ id: "body", solids: SHAPES[design.toy](design, design.style as never), color: design.color, at: [0, 0, 0] }];
  return { whole: parts, plate: parts };
}

/** Everything of these parts, where it stands: height and width, mm. */
export function sizeOf(parts: ToyPart[]): { tall: number; wide: number } {
  const boxes = parts.map(({ solids, at }) => ({ at, box: modelBounds(solids) }));
  const edge = (k: 0 | 2, side: "min" | "max") => boxes.map(({ at, box }) => box[side][k] + at[k]);
  return { tall: Math.max(...edge(2, "max")), wide: Math.max(...edge(0, "max")) - Math.min(...edge(0, "min")) };
}

// ----------------------------------------------------------------- the check

/** The lamps that mean something for a toy (a chess square does not). */
const LAMPS = ["stand", "slope", "printer"];

export function reportParts(parts: ToyPart[]): DesignReport {
  const reports = parts.map(({ solids }) => reportOf(solids));
  const [first] = reports;
  const most = (key: "tall" | "wide" | "layers") => Math.max(...reports.map((report) => report[key]));
  const sum = (key: "grams" | "minutes") => reports.reduce((all, report) => all + report[key], 0);
  // Of two parts the one with the amber lamp counts.
  const lamps = LAMPS.map((id) => {
    const same = reports.flatMap((report) => report.lamps.filter((lamp) => lamp.id === id));
    return same.find((lamp) => !lamp.ok) ?? same[0];
  });
  return { ...first, tall: most("tall"), wide: most("wide"), layers: most("layers"), grams: sum("grams"), minutes: sum("minutes"), lamps, lumps: Math.max(...reports.map((report) => report.lumps)) };
}

let last: { key: string; report: DesignReport } | null = null;

export function checkToy(design: ToyDesign): DesignReport {
  const key = JSON.stringify({ ...design, name: "", color: "", color2: "" });
  if (last?.key !== key) last = { key, report: reportParts(makeToy(design).plate) };
  return last.report;
}
