// The small museums of the opening demo (4 × 3), one per level.
import { solveSneak, type SneakMap } from "../../../../engine/mech/spy-sneak/grid";

const BASE: SneakMap = {
  w: 4, h: 3, start: 8, door: 3, blocks: [10], lamps: [{ at: 0, dir: 1, reach: 2, beat: 0 }], key: null, budget: null,
};

const MAPS: readonly SneakMap[] = [
  BASE,
  { ...BASE, key: 9 },
  { ...BASE, budget: 5 },
  { ...BASE, blocks: [1], lamps: [{ at: 2, dir: 2, reach: 2, beat: 2 }] },
];

export function demoMap(level: number): { map: SneakMap; way: number[] } {
  const map = MAPS[Math.min(MAPS.length, Math.max(1, level)) - 1];
  return { map, way: solveSneak(map) ?? [map.start] };
}
