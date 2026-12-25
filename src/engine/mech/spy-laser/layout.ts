// spy-laser — builds labs: lay a beam that needs its mirrors, put the gems on
// it, add mirrors that are not needed and crates, then prove it by trying
// every way the mirrors can lean.
import { pick, randInt, shuffle, type RNG } from "../../rng";
import { ahead, allLit, allSlants, bounce, trace, turnsBetween, type Dir, type LaserLayout, type LaserMirror, type Slant } from "./optics";

export interface LabPlan {
  size: number;
  /** Mirrors on the way (for a cube: before it, on its straight arm, on its other arm). */
  path: number[];
  /** Mirrors nobody needs. */
  decoys: number;
  /** How many of the needed mirrors are bolted. */
  bolted: number;
  crates: number;
  gems: 1 | 2;
  /** The fewest turns from the start to a solved lab. */
  turns: [number, number];
}

interface Draft {
  size: number;
  mirrors: LaserMirror[];
  /** Cells the light crosses: nothing may be put there any more. */
  lit: Set<number>;
  legs: number[][];
}

interface Tip { cell: number | null; dir: Dir }

const SLANTS: readonly Slant[] = ["/", "\\"];
const DIRS: readonly Dir[] = [0, 1, 2, 3];

const roomy = (draft: Draft, cell: number) =>
  !draft.lit.has(cell) && DIRS.every((dir) => !draft.mirrors.some((mirror) => mirror.cell === ahead(cell, dir, draft.size)));

/** The free cells in front of the light, up to the wall or something in the way. */
function runway(draft: Draft, tip: Tip, blocked: readonly number[]): number[] {
  const cells: number[] = [];
  for (let cell = tip.cell; cell !== null; cell = ahead(cell, tip.dir, draft.size)) {
    if (blocked.includes(cell) || draft.mirrors.some((mirror) => mirror.cell === cell)) return cells;
    cells.push(cell);
  }
  return cells;
}

/** Flies to a random spot with room; the light's cells on the way become a leg. */
function flyTo(rng: RNG, draft: Draft, tip: Tip, blocked: readonly number[]): number | null {
  const way = runway(draft, tip, blocked);
  const spots = way.filter((cell) => roomy(draft, cell));
  if (spots.length === 0) return null;
  const spot = pick(rng, spots);
  const leg = way.slice(0, way.indexOf(spot));
  draft.legs.push(leg.filter((cell) => !draft.lit.has(cell)));
  leg.forEach((cell) => draft.lit.add(cell));
  return spot;
}

function addMirrors(rng: RNG, draft: Draft, from: Tip, count: number, blocked: readonly number[]): Tip | null {
  let tip = from;
  for (let i = 0; i < count; i++) {
    const cell = flyTo(rng, draft, tip, blocked);
    if (cell === null) return null;
    const slant = pick(rng, SLANTS);
    draft.mirrors.push({ cell, slant });
    draft.lit.add(cell);
    const dir = bounce(tip.dir, slant);
    tip = { cell: ahead(cell, dir, draft.size), dir };
  }
  return tip;
}

/** The last leg, to the wall; it must fly free (nothing of ours in the way). */
function endLeg(draft: Draft, tip: Tip, blocked: readonly number[]): number[] {
  const way = runway(draft, tip, blocked);
  const own = way.filter((cell) => !draft.lit.has(cell));
  way.forEach((cell) => draft.lit.add(cell));
  return own;
}

function edgeLaser(rng: RNG, size: number): LaserLayout["laser"] {
  const dir = pick(rng, DIRS);
  const along = randInt(rng, 0, size - 1);
  const cell = { 0: (size - 1) * size + along, 1: along * size, 2: along, 3: along * size + size - 1 }[dir];
  return { cell, dir };
}

type Skeleton = Pick<LaserLayout, "laser" | "gems" | "splitter"> & { draft: Draft };

// The laser's own cell stays empty (its nose is there): it counts as lit from the start.
function plainPath(rng: RNG, plan: LabPlan): Skeleton | null {
  const laser = edgeLaser(rng, plan.size);
  const draft: Draft = { size: plan.size, mirrors: [], lit: new Set([laser.cell]), legs: [] };
  const tip = addMirrors(rng, draft, laser, plan.path[0], []);
  const end = tip && endLeg(draft, tip, []);
  if (!end || end.length === 0) return null;
  const gems = [pick(rng, end)];
  if (plan.gems === 2) {
    const middle = draft.legs.slice(1).flat().filter((cell) => !gems.includes(cell));
    if (middle.length === 0) return null;
    gems.push(pick(rng, middle));
  }
  return { laser, gems, draft };
}

function splitPath(rng: RNG, plan: LabPlan): Skeleton | null {
  const laser = edgeLaser(rng, plan.size);
  const draft: Draft = { size: plan.size, mirrors: [], lit: new Set([laser.cell]), legs: [] };
  const tip = addMirrors(rng, draft, laser, plan.path[0], []);
  const cube = tip && flyTo(rng, draft, tip, []);
  if (!tip || cube === null) return null;
  const splitter = { cell: cube, slant: pick(rng, SLANTS) };
  draft.lit.add(cube);
  const gems: number[] = [];
  for (const [arm, dir] of [tip.dir, bounce(tip.dir, splitter.slant)].entries()) {
    const last = addMirrors(rng, draft, { cell: ahead(cube, dir, plan.size), dir }, plan.path[arm + 1], [cube]);
    const end = last && endLeg(draft, last, [cube]);
    if (!end || end.length === 0) return null;
    gems.push(pick(rng, end));
  }
  return { laser, gems, splitter, draft };
}

/** Puts `count` things on cells the light never needs. */
function scatter(rng: RNG, draft: Draft, count: number, taken: readonly number[], room: boolean): number[] | null {
  const out: number[] = [];
  for (const cell of shuffle(rng, Array.from({ length: draft.size ** 2 }, (_, i) => i))) {
    if (out.length === count) break;
    if (draft.lit.has(cell) || taken.includes(cell) || (room && !roomy(draft, cell))) continue;
    out.push(cell);
    if (room) draft.mirrors.push({ cell, slant: pick(rng, SLANTS) });
  }
  return out.length === count ? out : null;
}

/** Proves a lab and picks how its mirrors lean at the start; null = not good enough. */
function finish(rng: RNG, plan: LabPlan, lab: LaserLayout, decoys: readonly number[]): LaserLayout | null {
  const tries = allSlants(lab).map((slants) => {
    const beam = trace(lab, slants);
    return { slants, beam, solved: allLit(lab, beam) };
  });
  const solved = tries.filter((item) => item.solved);
  // One way only (whatever the spare mirrors do), and the light can stray to each spare.
  if (solved.length === 0 || solved.length > 2 ** plan.decoys) return null;
  if (!decoys.every((cell) => tries.some((item) => item.beam.bounces.some((hit) => hit.cell === cell)))) return null;
  if (lab.crates.length > 0 && !tries.some((item) => item.beam.stops.some((stop) => stop.crate !== null))) return null;
  const away = (slants: Slant[]) => Math.min(...solved.map((item) => turnsBetween(item.slants, slants)));
  const starts = tries.filter((item) => !item.solved && away(item.slants) >= plan.turns[0] && away(item.slants) <= plan.turns[1]);
  if (starts.length === 0) return null;
  const { slants } = pick(rng, starts);
  return { ...lab, mirrors: lab.mirrors.map((mirror, i) => ({ ...mirror, slant: slants[i] })) };
}

function attempt(rng: RNG, plan: LabPlan): LaserLayout | null {
  const skeleton = plan.path.length > 1 ? splitPath(rng, plan) : plainPath(rng, plan);
  if (!skeleton) return null;
  const { draft, laser, gems, splitter } = skeleton;
  const bolted = new Set(shuffle(rng, draft.mirrors).slice(0, plan.bolted).map((mirror) => mirror.cell));
  const decoys = scatter(rng, draft, plan.decoys, [], true);
  const crates = decoys && scatter(rng, draft, plan.crates, draft.mirrors.map((mirror) => mirror.cell), false);
  if (!decoys || !crates) return null;
  // Reading order: a mirror's number tells nothing about whether it is needed.
  const mirrors = draft.mirrors.map((mirror) => (bolted.has(mirror.cell) ? { ...mirror, bolted: true } : mirror)).sort((a, b) => a.cell - b.cell);
  return finish(rng, plan, { size: plan.size, laser, mirrors, crates, gems, ...(splitter ? { splitter } : {}) }, decoys);
}

const TRIES = 4000;

/** A proven lab for a plan. Random tries succeed within a few hundred at most; running out is a bug the audit would show. */
export function buildLab(rng: RNG, plan: LabPlan): LaserLayout {
  for (let i = 0; i < TRIES; i++) {
    const lab = attempt(rng, plan);
    if (lab) return lab;
  }
  throw new Error(`spy-laser: no lab for ${JSON.stringify(plan)}`);
}
