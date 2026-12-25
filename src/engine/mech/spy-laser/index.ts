// spy-laser — turn the mirrors, then fire once: the light must reach every gem.
//   L1 one or two mirrors, the first stretch of light is dotted in
//   L2 a mirror nobody needs, crates
//   L3 bolted mirrors, two gems on one beam
//   L4 a glass cube splits the light: one gem on each arm
import { SPYLASER } from "../../../strings/mech/spy-laser";
import type { BuildEnv, Mechanic, MechPuzzle } from "../types";
import { buildLab, type LabPlan } from "./layout";
import { allLit, allSlants, LIT, solutions, startSlants, trace, type LaserLayout, type SpyLaserPayload } from "./optics";

export type { SpyLaserPayload } from "./optics";

/** At most this many ways to lean the mirrors: a lucky hit is likely. */
const FEW = 4;

function planOf({ level, difficulty, easier, rng }: BuildEnv): LabPlan {
  const hard = !easier && difficulty >= 0.5;
  if (level <= 1) return { size: 5, path: [easier || difficulty < 0.35 ? 1 : 2], decoys: 0, bolted: 0, crates: 1, gems: 1, turns: [1, 2] };
  if (level === 2) return { size: 5, path: [easier ? 1 : 2], decoys: 1, bolted: 0, crates: hard ? 2 : 1, gems: 1, turns: [1, 2] };
  if (level === 3) return { size: hard ? 6 : 5, path: [hard ? 4 : 3], decoys: 1, bolted: 1, crates: hard ? 3 : 2, gems: 2, turns: [easier ? 1 : 2, 3] };
  const arms = rng() < 0.5 ? [1, 2] : [2, 1];
  return { size: 6, path: hard ? [1, ...arms] : [0, ...arms], decoys: 1, bolted: easier ? 1 : 0, crates: hard ? 3 : 2, gems: 2, turns: [easier ? 1 : 2, 4] };
}

const keyOf = (lab: LaserLayout) => JSON.stringify([
  lab.size, lab.laser.cell, lab.laser.dir, lab.mirrors.map((mirror) => (mirror.bolted ? `${mirror.cell}${mirror.slant}` : mirror.cell)),
  [...lab.gems].sort((a, b) => a - b), [...lab.crates].sort((a, b) => a - b), lab.splitter ?? 0,
]);

function checkPieces(lab: LaserLayout, level: number): string[] {
  const problems: string[] = [];
  const cells = [...lab.mirrors.map((mirror) => mirror.cell), ...lab.crates, ...lab.gems, ...(lab.splitter ? [lab.splitter.cell] : [])];
  if (new Set(cells).size !== cells.length) problems.push("two things on one cell");
  if (cells.some((cell) => cell < 0 || cell >= lab.size ** 2)) problems.push("something outside the lab");
  if (cells.includes(lab.laser.cell)) problems.push("something right at the laser's nose");
  if (lab.gems.length !== (level >= 3 ? 2 : 1)) problems.push(`${lab.gems.length} gems`);
  if ((lab.splitter !== undefined) !== (level === 4)) problems.push("the glass cube belongs to level 4");
  if (level === 3 && !lab.mirrors.some((mirror) => mirror.bolted)) problems.push("no bolted mirror");
  return problems;
}

/** Re-solves the lab from what the child sees. */
function check({ payload, answer }: MechPuzzle<SpyLaserPayload>, level: number): string[] {
  const problems = checkPieces(payload, level);
  const ways = allSlants(payload);
  const solved = solutions(payload);
  if (answer !== LIT) problems.push("answer drifted");
  if (solved.length === 0) problems.push("cannot be solved");
  if (allLit(payload, trace(payload, startSlants(payload)))) problems.push("already solved at the start");
  if (solved.length * (ways.length > FEW ? 4 : 2) > ways.length) problems.push(`${solved.length} of ${ways.length} ways solve it`);
  if ((payload.guessable === true) !== (ways.length <= FEW)) problems.push("guessable flag is off");
  const spare = (i: number) => solved.every((set) => solved.some((other) => other.every((slant, k) => (slant !== set[k]) === (k === i))));
  if (level >= 2 && !payload.mirrors.some((mirror, i) => !mirror.bolted && spare(i))) problems.push("no spare mirror");
  return problems;
}

export const spyLaser: Mechanic<SpyLaserPayload> = {
  id: "spy-laser",
  selfSubmit: true,
  build: (env) => {
    const lab = buildLab(env.rng, planOf(env));
    const words = SPYLASER.levels[env.level - 1];
    return {
      ...words, answer: LIT, key: keyOf(lab),
      payload: {
        tour: "spy-laser", level: env.level, ...lab,
        ...(env.level === 1 ? { preview: true } : {}),
        ...(allSlants(lab).length <= FEW ? { guessable: true } : {}),
      },
    };
  },
  check,
};
