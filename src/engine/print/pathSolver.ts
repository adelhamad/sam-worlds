// One-line fill: find a line from `start` through every open cell once
// (depth-first with dead-end pruning; layers have at most 30 cells).
import { shuffle, type RNG } from "../rng";

export interface Layer {
  w: number;
  h: number;
  /** "1" = plastic; row 0 at the top; index = row * w + col. */
  cells: string;
}

const NODE_BUDGET = 6000;

export function openCells({ cells }: Layer): number[] {
  return Array.from(cells).flatMap((cell, i) => (cell === "1" ? [i] : []));
}

/** Open neighbours of every cell. */
export function links({ w, h, cells }: Layer): number[][] {
  return Array.from(cells, (cell, i) => {
    if (cell !== "1") return [];
    const col = i % w;
    const row = Math.floor(i / w);
    const around = [row > 0 ? i - w : -1, col < w - 1 ? i + 1 : -1, row < h - 1 ? i + w : -1, col > 0 ? i - 1 : -1];
    return around.filter((next) => next >= 0 && cells[next] === "1");
  });
}

/** Chess-board colours: a line alternates them, so some starts can never work. */
function startCanWork(layer: Layer, start: number): boolean {
  const colour = (i: number) => (Math.floor(i / layer.w) + (i % layer.w)) % 2;
  const open = openCells(layer);
  const same = open.filter((i) => colour(i) === colour(start)).length;
  return same * 2 === open.length || same * 2 === open.length + 1;
}

/** More than one unvisited cell with a single way in (or one with none) cannot be finished. */
function hopeless(near: number[][], open: number[], used: Set<number>, at: number): boolean {
  let ends = 0;
  for (const cell of open) {
    if (used.has(cell)) continue;
    const ways = near[cell].filter((next) => next === at || !used.has(next)).length;
    if (ways === 0) return true;
    if (ways === 1 && ++ends > 1) return true;
  }
  return false;
}

export function solvePath(layer: Layer, start: number, rng: RNG): number[] | null {
  if (layer.cells[start] !== "1" || !startCanWork(layer, start)) return null;
  const near = links(layer);
  const open = openCells(layer);
  const line = [start];
  const used = new Set(line);
  let budget = NODE_BUDGET;
  const go = (at: number): boolean => {
    if (line.length === open.length) return true;
    if (--budget < 0 || hopeless(near, open, used, at)) return false;
    const free = (cell: number) => near[cell].filter((next) => !used.has(next)).length;
    const next = shuffle(rng, near[at].filter((cell) => !used.has(cell))).sort((a, b) => free(a) - free(b));
    for (const cell of next) {
      line.push(cell);
      used.add(cell);
      if (go(cell)) return true;
      line.pop();
      used.delete(cell);
    }
    return false;
  };
  return go(start) ? line : null;
}

/** Share of carefree walks (any free neighbour) that happen to fill the layer: high = no thinking needed. */
export function luck(layer: Layer, start: number, rng: RNG, walks = 24): number {
  const near = links(layer);
  const total = openCells(layer).length;
  let done = 0;
  for (let i = 0; i < walks; i++) {
    const used = new Set([start]);
    let at: number | undefined = start;
    while (at !== undefined) {
      const free: number[] = near[at].filter((cell) => !used.has(cell));
      at = free[Math.floor(rng() * free.length)];
      if (at !== undefined) used.add(at);
    }
    if (used.size === total) done++;
  }
  return done / walks;
}

/** How many times the line changes direction. */
export function bends(line: number[]): number {
  return line.filter((cell, i) => i > 1 && cell - line[i - 1] !== line[i - 1] - line[i - 2]).length;
}

/** Does going row by row (or column by column), turning only at the ends, fill the layer? Then it is just mowing the lawn. */
export function mowable(layer: Layer, start: number): boolean {
  const near = links(layer);
  const total = openCells(layer).length;
  const [along, across] = [[1, -1], [layer.w, -layer.w]];
  const orders = [[along, across], [across, along]].flatMap(([main, turn]) =>
    [[...main, ...turn], [...main, ...[...turn].reverse()]]);
  return orders.some((order) => {
    const used = new Set([start]);
    let at: number | undefined = start;
    while (at !== undefined) {
      const here: number = at;
      const step = order.find((by) => near[here].includes(here + by) && !used.has(here + by));
      at = step === undefined ? undefined : here + step;
      if (at !== undefined) used.add(at);
    }
    return used.size === total;
  });
}
