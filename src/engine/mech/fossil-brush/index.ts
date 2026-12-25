// fossil-brush — rub the sand off a stone, then build the name tag of the fossil.
//   L1 its name from 5 tiles · L2 look-alikes and 8 tiles · L3 name + what it ate
//   L4 two fossils in one stone, four whole names
// The field guide (living animals with their names) is on screen, so the child
// matches features; exactly one guide entry is the hidden dinosaur.
import { FOSSILBRUSH } from "../../../strings/mech/fossil-brush";
import { SPECIES, SPECIES_IDS, type Species, type SpeciesId } from "../../../ui/dino/species";
import { pick, randInt, shuffle, type RNG } from "../../rng";
import type { BuildEnv, MechBase, Mechanic, MechPuzzle } from "../types";
import { LOOKALIKES, NAME_PARTS } from "./names";

export type SlotKind = "name" | "diet";

export interface BrushTile {
  /** What the tile says; for a diet tag "plants" or "meat". */
  text: string;
  kind: SlotKind;
}

/** One skeleton in the stone and how it lies there. */
export interface BrushFossil {
  species: SpeciesId;
  flip: boolean;
  /** Degrees. */
  tilt: number;
  /** Closer look: 1 = whole, up to 1.12. */
  zoom: number;
}

export interface FossilBrushPayload extends MechBase {
  tour: "fossil-brush";
  fossils: BrushFossil[];
  guide: SpeciesId[];
  /** The empty places on the name tag(s), in reading order. */
  slots: SlotKind[];
  tiles: BrushTile[];
  /** Seed of the sand's look. */
  sand: number;
}

interface LevelShape {
  guide: number;
  nameTiles: number;
  maxTilt: number;
}
const SHAPES: LevelShape[] = [
  { guide: 3, nameTiles: 5, maxTilt: 3 },
  { guide: 4, nameTiles: 8, maxTilt: 7 },
  { guide: 4, nameTiles: 6, maxTilt: 7 },
  { guide: 4, nameTiles: 4, maxTilt: 6 },
];
const shapeOf = (level: number): LevelShape => SHAPES[Math.min(SHAPES.length, Math.max(1, level)) - 1];

/** The answer string of a finished tag: its pieces in slot order. */
export const brushAnswer = (pieces: string[]): string => pieces.join("|");

/** The pieces that fill the tag(s) for these fossils. */
function solution(fossils: BrushFossil[], slots: SlotKind[]): string[] {
  if (fossils.length > 1) return fossils.map((fossil) => SPECIES[fossil.species].name);
  const { species } = fossils[0];
  return slots.includes("diet") ? [...NAME_PARTS[species], SPECIES[species].eats] : [...NAME_PARTS[species]];
}

/** The other dinosaurs of the field guide: look-alikes as it gets harder, none when it should be gentle. */
function companions(targets: SpeciesId[], count: number, env: BuildEnv): SpeciesId[] {
  const free = shuffle(env.rng, SPECIES_IDS.filter((id) => !targets.includes(id)));
  const similar = free.filter((id) => targets.some((target) => LOOKALIKES[target].includes(id)));
  const others = free.filter((id) => !similar.includes(id));
  if (env.easier || (env.level === 1 && env.difficulty < 0.3)) return [...others, ...similar].slice(0, count);
  const most = env.difficulty > 0.5 ? 2 : 1;
  const wanted = env.level === 1 ? 0 : randInt(env.rng, 1, most);
  const first = similar.slice(0, wanted);
  return [...first, ...shuffle(env.rng, free.filter((id) => !first.includes(id)))].slice(0, count);
}

function nameTiles(target: SpeciesId, guide: SpeciesId[], count: number, rng: RNG): BrushTile[] {
  const texts = new Set(NAME_PARTS[target]);
  const others = [...guide.filter((id) => id !== target), ...shuffle(rng, SPECIES_IDS.filter((id) => !guide.includes(id)))];
  // First pieces of the guide's dinosaurs tempt the most; then any other piece.
  const pool = [...others.map((id) => NAME_PARTS[id][0]), ...others.flatMap((id) => NAME_PARTS[id].slice(1))];
  const lead = pool.slice(0, guide.length - 1);
  for (const text of [...lead, ...shuffle(rng, pool.slice(guide.length - 1))]) if (texts.size < count) texts.add(text);
  return shuffle(rng, [...texts]).map((text) => ({ text, kind: "name" }));
}

function slotsFor(level: number, target: SpeciesId): SlotKind[] {
  if (level >= 4) return ["name", "name"];
  const name = NAME_PARTS[target].map((): SlotKind => "name");
  return level === 3 ? [...name, "diet"] : name;
}

function promptFor(level: number): string {
  if (level >= 4) return FOSSILBRUSH.promptTwo;
  return level === 3 ? FOSSILBRUSH.promptDiet : FOSSILBRUSH.promptOne;
}

function buildHint(level: number, target: SpeciesId): string {
  const feature = FOSSILBRUSH.feature[target];
  if (level >= 4) return FOSSILBRUSH.hintTwo(feature);
  return level === 3 ? FOSSILBRUSH.hintDiet(feature) : FOSSILBRUSH.hintOne(feature);
}

function build(env: BuildEnv): MechPuzzle<FossilBrushPayload> {
  const { level, rng } = env;
  const shape = shapeOf(level);
  const targets = shuffle(rng, SPECIES_IDS).slice(0, level >= 4 ? 2 : 1);
  const guide = shuffle(rng, [...targets, ...companions(targets, shape.guide - targets.length, env)]);
  const fossils = targets.map((species): BrushFossil => ({
    species, flip: rng() < 0.5, tilt: randInt(rng, -shape.maxTilt, shape.maxTilt),
    zoom: level === 2 || level === 3 ? pick(rng, [1, 1.06, 1.12]) : 1,
  }));
  const slots = slotsFor(level, targets[0]);
  const tiles: BrushTile[] = level >= 4
    ? shuffle(rng, guide).map((id) => ({ text: SPECIES[id].name, kind: "name" }))
    : nameTiles(targets[0], guide, shape.nameTiles, rng);
  if (level === 3) tiles.push({ text: "plants", kind: "diet" }, { text: "meat", kind: "diet" });
  return {
    prompt: promptFor(level),
    payload: { tour: "fossil-brush", level, fossils, guide, slots, tiles, sand: randInt(rng, 1, 99999) },
    answer: brushAnswer(solution(fossils, slots)),
    key: `${targets.join("+")}/${[...guide].sort().join(",")}`,
    hint: buildHint(level, targets[0]),
  };
}

/** How many ways the tiles can be laid to spell exactly what the fossils call for. */
function waysToLay(tiles: BrushTile[], slots: SlotKind[], pieces: string[]): number {
  return pieces.reduce((ways, piece, i) => ways * tiles.filter((tile) => tile.text === piece && tile.kind === slots[i]).length, 1);
}

function check({ payload, answer }: MechPuzzle<FossilBrushPayload>, level: number): string[] {
  const problems: string[] = [];
  const { fossils, guide, slots, tiles } = payload;
  const pieces = solution(fossils, slots);
  if (fossils.length !== (level >= 4 ? 2 : 1)) problems.push("the stone holds a strange number of fossils");
  if (new Set(guide).size !== guide.length) problems.push("a dinosaur twice in the guide");
  if (new Set(fossils.map((f) => f.species)).size !== fossils.length) problems.push("the same fossil twice");
  if (!fossils.every((f) => guide.includes(f.species))) problems.push("a fossil is not in the guide");
  if (new Set(tiles.map((t) => t.text)).size !== tiles.length) problems.push("two equal tiles");
  if (pieces.length !== slots.length) problems.push(`${pieces.length} pieces for ${slots.length} places`);
  if (waysToLay(tiles, slots, pieces) !== 1) problems.push("the tag cannot be built in exactly one way");
  if (brushAnswer(pieces) !== answer) problems.push(`answer ${answer}, solved ${brushAnswer(pieces)}`);
  if (slots.includes("diet") !== (level === 3)) problems.push("the food tag belongs to level 3");
  if (tiles.length <= slots.length) problems.push("no spare tiles");
  for (const id of guide) {
    const species: Species = SPECIES[id];
    if (NAME_PARTS[id].join("") !== species.name.replace(/\s/g, "")) problems.push(`tiles of ${id} do not spell ${species.name}`);
  }
  return problems;
}

export const fossilBrush: Mechanic<FossilBrushPayload> = { id: "fossil-brush", selfSubmit: false, build, check };
