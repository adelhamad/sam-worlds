// "Tap every block that would droop": side views of letters, trees, arches and
// arms. A slope of one block per layer holds itself (the 45 degree rule), so
// the puzzles mix real overhangs with slopes that only LOOK scary.
import type { Question } from "../generators/types";
import { pick, randInt } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { chance, grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { supportAnswer } from "./judge";
import type { SupportPayload } from "./types";
import { droopingFlat } from "./vox";

/** Known shapes, top row first. */
export const SIDE_SHAPES: string[][] = [
  ["#####", "..#..", "..#..", "..#.."], // T
  ["#####", "#....", "####.", "#....", "#...."], // F
  ["#####", "#...#", "#...#", "#...#"], // gate
  [".###.", "#####", "#...#", "#...#"], // round gate
  ["#...#", "##.##", ".###.", "..#..", "..#.."], // Y: every slope is fine
  ["####", "#..#", "...#", "...#"], // cane
  ["#####", "#...#", "#####", "#....", "#...."], // P
  [".####.", "######", "..##..", "..##.."], // mushroom
  ["..#....", ".######", "..#...#", "..#....", ".###..."], // crane with a hook
  ["#######", "...#...", ".#####.", "...#...", "..###.."], // signpost
  ["##...##", "#######", "..###..", "..###.."], // trophy
  ["####...", "#..####", "#......", "##....."], // bent arm
  ["#######", "#..#..#", "#..#..#"], // bridge
  [".#####.", "##...##", "#.....#", "#.....#"], // rainbow
  ["###..", "..#..", "..###", "..#..", "..#.."], // two arms
  ["..###..", ".#####.", "#######", "...#...", "...#..."], // tree
  ["######", "#.....", "#.....", "####..", "####.."], // lamp
  ["#...###", "#...#..", "#####..", "#...#..", "#...#.."], // chair and flag
];

type Draw = (col: number, row: number) => void;

/** One arm growing out of a trunk: straight out, sloping up (fine by itself), or straight with a hanging tip. */
function arm(env: PrintEnv, draw: Draw, from: number, side: 1 | -1, row: number, length: number, top: number): void {
  const style = pick(env.rng, env.level > 0.3 ? ["flat", "flat", "slope", "hook"] : ["flat", "flat", "slope"]);
  for (let i = 1; i <= length; i++) {
    const at = style === "slope" ? Math.min(top, row + i - 1) : row;
    draw(from + side * i, at);
    if (style === "slope" && at < top) draw(from + side * i, at + 1);
  }
  if (style === "hook" && row > 1) draw(from + side * length, row - 1);
}

/** A trunk with arms. */
function plant(env: PrintEnv, w: number, h: number): string {
  const on = new Set<number>();
  const draw: Draw = (col, row) => {
    if (col >= 0 && col < w && row >= 0 && row < h) on.add(row * w + col);
  };
  const thick = w > 5 && chance(env, 0.4) ? 2 : 1;
  const left = randInt(env.rng, 1, w - thick - 1);
  for (let row = 0; row < h; row++) for (let i = 0; i < thick; i++) draw(left + i, row);
  if (chance(env, 0.6)) [left - 1, left + thick].forEach((col) => draw(col, 0));
  const arms = grow(env, 1, 3);
  for (let i = 0; i < arms; i++) {
    const side = chance(env, 0.5) ? 1 : -1;
    const from = side === 1 ? left + thick - 1 : left;
    arm(env, draw, from, side, randInt(env.rng, 1, h - 1), randInt(env.rng, 1, side === 1 ? w - 1 - from : from), h - 1);
  }
  return Array.from({ length: w * h }, (_, i) => (on.has(i) ? "1" : "0")).join("");
}

function known(env: PrintEnv): { w: number; h: number; cells: string } {
  const shape = pick(env.rng, SIDE_SHAPES);
  const rows = [...shape].reverse();
  const mirrored = chance(env, 0.5) ? rows.map((row) => Array.from(row).reverse().join("")) : rows;
  return { w: rows[0].length, h: rows.length, cells: mirrored.join("").replace(/#/g, "1").replace(/\./g, "0") };
}

/** One piece, standing on the bed. */
export function flatConnected(w: number, cells: string): boolean {
  const all = Array.from(cells).flatMap((cell, i) => (cell === "1" ? [i] : []));
  const seen = new Set(all.slice(0, 1));
  for (const i of seen) {
    const col = i % w;
    for (const next of [i - w, i + w, col > 0 ? i - 1 : -1, col < w - 1 ? i + 1 : -1]) if (cells[next] === "1") seen.add(next);
  }
  return seen.size === all.length && all.some((i) => i < w);
}

/** Blocks with nothing straight below that still hold, thanks to a slanted neighbour. */
export function slopes(w: number, cells: string): number {
  const droop = new Set(droopingFlat(w, cells));
  return Array.from(cells).filter((cell, i) => cell === "1" && i >= w && cells[i - w] !== "1" && !droop.has(i)).length;
}

function supportQuestion(shape: { w: number; h: number; cells: string }): Question {
  const payload: SupportPayload = { tour: "print-support", task: "support", explain: S.support.explain, ...shape };
  return printQuestion(S.support, supportAnswer(droopingFlat(shape.w, shape.cells)), payload, `${shape.w}x${shape.h}:${shape.cells}`);
}

function supportAttempt(env: PrintEnv): Question | null {
  const w = env.easier ? 5 : Math.min(7, grow(env, 5, 7) + randInt(env.rng, 0, 1));
  const h = env.easier ? 4 : Math.min(6, grow(env, 4, 6));
  const shape = chance(env, 0.4) ? known(env) : { w, h, cells: plant(env, w, h) };
  if (shape.w > w || shape.h > h + 1 || shape.h > 6 || !flatConnected(shape.w, shape.cells)) return null;
  const droop = droopingFlat(shape.w, shape.cells).length;
  if (droop < grow(env, 1, 3) || droop > grow(env, 3, 6)) return null;
  // Past the first puzzles there is always a tempting block that is in fact fine.
  if (env.level > 0.3 && slopes(shape.w, shape.cells) < 1) return null;
  return supportQuestion(shape);
}

export const SUPPORT_RECIPE: Recipe = {
  attempt: supportAttempt,
  floor: () => supportQuestion({ w: 5, h: 4, cells: ["..#..", "..#..", "..#..", "#####"].join("").replace(/#/g, "1").replace(/\./g, "0") }),
};
