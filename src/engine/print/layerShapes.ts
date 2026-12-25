// Block models built layer by layer from tidy masks (square, ring, cross,
// corner…), so every slice is a clear picture. The models print as they stand:
// one piece, nothing droops, and every hole can be seen from the top or a side
// (else two orders of the slices would look the same).
import { pick, type RNG } from "../rng";
import type { Vox } from "./types";
import { cellsOf, drooping, filled } from "./vox";

type Has = (x: number, y: number) => boolean;

const masks = new Map<string, string[]>();

/** Every tidy w×d mask, turned and mirrored; index = y * w + x. */
export function tidyMasks(w: number, d: number): string[] {
  const key = `${w}x${d}`;
  const known = masks.get(key);
  if (known) return known;
  const [midX, midY] = [(w - 1) / 2, (d - 1) / 2];
  const edge: Has = (x, y) => x === 0 || y === 0 || x === w - 1 || y === d - 1;
  const plain: Has[] = [
    () => true,
    edge,
    (x, y) => !(edge(x, y) && x !== 0 && x !== w - 1) || y !== 0, // a gap in one side
    (x, y) => Math.abs(x - midX) < 1 || Math.abs(y - midY) < 1, // cross
    (x, y) => Math.abs(x - midX) < 1 && Math.abs(y - midY) < 1, // middle
    (x, y) => !((x === 0 || x === w - 1) && (y === 0 || y === d - 1)), // round corners
    (x, y) => (x === 0 || x === w - 1) && (y === 0 || y === d - 1), // four posts
    (x) => x === 0,
    (x) => x < 2,
    (x) => x === 0 || x === w - 1, // two walls
    (_, y) => y === 0,
    (_, y) => y < 2,
    (_, y) => y === 0 || y === d - 1,
    (x, y) => x === 0 || y === 0, // corner
    (x, y) => x + y < Math.min(w, d), // stairs
    (x, y) => x < 2 && y < 2,
    (x, y) => x === 0 && y === 0,
    (x, y) => x === 0 || y === 0 || x === w - 1, // U
    (x, y) => y === d - 1 || Math.abs(x - midX) < 1, // T
  ];
  const all = plain.flatMap((has) => [has, (x: number, y: number) => has(w - 1 - x, y), (x: number, y: number) => has(x, d - 1 - y), (x: number, y: number) => has(w - 1 - x, d - 1 - y)]);
  const out = [...new Set(all.map((has) => Array.from({ length: w * d }, (_, i) => (has(i % w, Math.floor(i / w)) ? "1" : "0")).join("")))];
  masks.set(key, out);
  return out;
}

/** One piece (blocks joined face to face). */
export function connected(vox: Vox): boolean {
  const all = cellsOf(vox);
  const id = (x: number, y: number, z: number) => z * vox.w * vox.d + y * vox.w + x;
  const queue = all.slice(0, 1);
  const seen = new Set(queue.map(([x, y, z]) => id(x, y, z)));
  for (const [x, y, z] of queue) {
    for (const [a, b, c] of [[x + 1, y, z], [x - 1, y, z], [x, y + 1, z], [x, y - 1, z], [x, y, z + 1], [x, y, z - 1]]) {
      if (!filled(vox, a, b, c) || seen.has(id(a, b, c))) continue;
      seen.add(id(a, b, c));
      queue.push([a, b, c]);
    }
  }
  return all.length > 0 && seen.size === all.length;
}

/** Every empty spot can be looked into from the top or from a side. */
export function noSecrets(vox: Vox): boolean {
  const clear = (x: number, y: number, z: number, [dx, dy, dz]: number[]): boolean => {
    for (let i = 1; i < 9; i++) if (filled(vox, x + dx * i, y + dy * i, z + dz * i)) return false;
    return true;
  };
  const ways = [[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  for (let z = 0; z < vox.h; z++) for (let y = 0; y < vox.d; y++) for (let x = 0; x < vox.w; x++) {
    if (!filled(vox, x, y, z) && !ways.some((way) => clear(x, y, z, way))) return false;
  }
  return true;
}

const count = (mask: string) => Array.from(mask).filter((cell) => cell === "1").length;

/** Can `next` be printed on `below`? Straight on it, or at most one block out (45 degrees) — and touching it. */
function sitsOn(below: string, next: string, w: number): boolean {
  let touching = false;
  for (let i = 0; i < next.length; i++) {
    if (next[i] !== "1") continue;
    if (below[i] === "1") touching = true;
    else {
      const x = i % w;
      if (below[i - w] !== "1" && below[i + w] !== "1" && !(x > 0 && below[i - 1] === "1") && !(x < w - 1 && below[i + 1] === "1")) return false;
    }
  }
  return touching;
}

/** Things he knows, layer by layer from the bottom; rows from the front. */
const KNOWN: Array<{ w: number; layers: string[] }> = [
  { w: 4, layers: ["#### #### #### ####", "#..# #..# #..# ####", "#### #..# #..# ####", "#.#. .... .... #.#."] }, // castle
  { w: 4, layers: ["#### #### ####", "#..# #..# ####", "#### #### ####", ".... #### ...."] }, // house
  { w: 4, layers: ["#### #### #### ####", ".##. #### #### .##.", ".... .##. .##. ....", ".... .#.. .... ...."] }, // pyramid
  { w: 3, layers: ["### ### ###", "... ### ###", "... ... ###", "... ... .#."] }, // steps with a flag post
  { w: 3, layers: ["### ### ###", "#.# #.# ###", "### ### ###", "... ### ..."] }, // hut with a door
  { w: 3, layers: ["### ### ###", "#.# #.# ###", "... ... ###", "... ... #.#"] }, // throne
  { w: 4, layers: ["#### #### ####", "#..# #..# ####", ".... .... ####", ".... .... .##."] }, // sofa
  { w: 3, layers: [".#. ### .#.", "... .#. ...", ".#. ### .#.", "### ### ###", "#.# ... #.#"] }, // rook
  { w: 4, layers: [".##. #### .##.", "#### #### ####", ".#.. .#.. .#..", ".... .#.. ....", ".... .##. ...."] }, // boat with a mast
  { w: 4, layers: ["#### #### #### ####", "##.. ##.. #### ####", "##.. ##.. ##.. ##..", "##.. .... .... ##..", "#... .... .... #..."] }, // little town
];

/** One of the known things, sometimes mirrored, when it fits this footprint. */
export function knownModel(rng: RNG, [w, d, tallest]: [number, number, number]): Vox | null {
  const fits = KNOWN.filter(({ w: wide, layers }) => wide <= w && layers[0].split(" ").length <= d && layers.length <= tallest);
  if (!fits.length) return null;
  const { w: wide, layers } = pick(rng, fits);
  const flip = rng() < 0.5;
  const cells = layers.map((layer) => layer.split(" ").map((row) => (flip ? Array.from(row).reverse().join("") : row)).join("")).join("");
  return { w: wide, d: layers[0].split(" ").length, h: layers.length, cells: cells.replace(/#/g, "1").replace(/\./g, "0") };
}

/** The rules every layered model keeps. */
export const printsAsIs = (vox: Vox): boolean => connected(vox) && noSecrets(vox) && drooping(vox).length === 0;

export const knownModels = (): Vox[] => KNOWN.map(({ w, layers }) => ({
  w, d: layers[0].split(" ").length, h: layers.length, cells: layers.join("").replace(/ /g, "").replace(/#/g, "1").replace(/\./g, "0"),
}));

/** A printable tower of tidy layers, or null when this draw did not work out. `same` = how many layers may look like an earlier one. */
export function layeredModel(rng: RNG, [w, d, h]: [number, number, number], same: number): Vox | null {
  const all = tidyMasks(w, d);
  const layers = [pick(rng, all.filter((mask) => count(mask) * 2 >= mask.length))];
  while (layers.length < h) {
    const below = layers[layers.length - 1];
    const fits = all.filter((mask) => mask !== below && sitsOn(below, mask, w));
    if (!fits.length) return null;
    layers.push(pick(rng, fits));
  }
  const vox: Vox = { w, d, h, cells: layers.join("") };
  const twins = h - new Set(layers).size;
  return twins <= same && printsAsIs(vox) ? vox : null;
}
