// Every good-looking walk of a level, listed once: a pattern and a start square
// whose prints stay on the mud, never share a square and never cross.
import { isJump, moveBetween, rulesOf, sameMove, walk, type Move } from "./trail";

export interface Route { pattern: Move[]; path: number[] }

const crossKey = (a: number, b: number, size: number) => {
  // twice the midpoint names the spot where two corner steps would cross
  const sum = (sq: number) => [sq % size, Math.floor(sq / size)];
  const [ax, ay] = sum(a);
  const [bx, by] = sum(b);
  return `${ax + bx},${ay + by}`;
};

function tidy(path: readonly number[], size: number): boolean {
  if (new Set(path).size !== path.length) return false;
  const middles = new Set<string>();
  for (let i = 1; i < path.length; i++) {
    const move = moveBetween(path[i - 1], path[i], size);
    // a jump never flies over another print
    if (isJump(move) && path.includes(path[i - 1] + move.dx / 2 + (move.dy / 2) * size)) return false;
    const middle = crossKey(path[i - 1], path[i], size);
    if (middles.has(middle)) return false;
    middles.add(middle);
  }
  return true;
}

function patternsOf(level: number, length: number): Move[][] {
  let out: Move[][] = [[]];
  for (let i = 0; i < length; i++) out = out.flatMap((head) => rulesOf(level).moves.map((move) => [...head, move]));
  // all moves the same = no pattern to find
  return out.filter((pattern) => pattern.some((move) => !sameMove(move, pattern[0])));
}

const cache = new Map<string, Route[][]>();

/** Walks of `count` prints with a pattern of `length` moves, grouped by pattern. */
export function routes(level: number, length: number, count: number, size: number): Route[][] {
  const key = [level, length, count, size].join();
  const known = cache.get(key);
  if (known) return known;
  const groups: Route[][] = [];
  for (const pattern of patternsOf(level, length)) {
    const group: Route[] = [];
    for (let start = 0; start < size * size; start++) {
      const path = walk(start, pattern, count, size);
      if (path && tidy(path, size)) group.push({ pattern, path });
    }
    if (group.length > 0) groups.push(group);
  }
  cache.set(key, groups);
  return groups;
}
