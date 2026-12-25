// fossil-build — put a skeleton back together: every loose bone of the tray goes to
// its spot on the stand; from level 3 some bones belong to another dinosaur.
// The answer says which bone sits on which spot.
import { BONE_IDS, partsOf, type BoneId } from "../../../ui/dino/parts";
import { SPECIES, SPECIES_IDS, type SpeciesId } from "../../../ui/dino/species";
import { pick, randInt, shuffle, type RNG } from "../../rng";
import type { BuildEnv, MechBase, Mechanic } from "../types";

export interface LooseBone {
  species: SpeciesId;
  bone: BoneId;
}

export interface FossilBuildPayload extends MechBase {
  tour: "fossil-build";
  species: SpeciesId;
  /** Empty places on the stand, in BONE_IDS order; every other bone already stands there. */
  spots: BoneId[];
  tray: LooseBone[];
}

/** [fewest spots, most spots, fewest extras, most extras] by level. */
const SIZES: Record<number, [number, number, number, number]> = { 1: [4, 4, 0, 0], 2: [5, 6, 0, 0], 3: [5, 6, 1, 2], 4: [6, 7, 2, 3] };

const nameOf = (loose: LooseBone | undefined) => (loose ? `${loose.species}.${loose.bone}` : "-");

/** The one way to write down a finished skeleton. */
export const serialiseBuild = (spots: BoneId[], at: (spot: BoneId) => LooseBone | undefined): string =>
  spots.map((spot) => `${spot}=${nameOf(at(spot))}`).join(",");

const MEAT: SpeciesId[] = ["trex", "velociraptor", "spinosaurus"];
/** Walk on all fours: front legs like pillars instead of arms with hands. */
const PILLARS: SpeciesId[] = ["triceratops", "stegosaurus", "brachiosaurus", "ankylosaurus"];
/** Necks hidden between skull and shoulder: they always stay on the stand. */
const NO_NECK: SpeciesId[] = ["triceratops", "ankylosaurus"];
const looseParts = (species: SpeciesId): BoneId[] => partsOf(species).filter((bone) => bone !== "neck" || !NO_NECK.includes(species));
const ODD_TAILS: SpeciesId[] = ["stegosaurus", "ankylosaurus"];

/** Is `other`'s bone plainly different from the one `species` has? Only then may it lie in the tray. */
function clearlyForeign(species: SpeciesId, { species: other, bone }: LooseBone): boolean {
  if (species === other || !partsOf(other).includes(bone)) return false;
  switch (bone) {
    case "skull": return !(MEAT.includes(species) && MEAT.includes(other));
    case "tail": return ODD_TAILS.includes(species) || ODD_TAILS.includes(other);
    case "arm": return PILLARS.includes(species) !== PILLARS.includes(other);
    case "neck": return species === "brachiosaurus" || other === "brachiosaurus";
    case "crest": return true;
    default: return false;
  }
}

function chooseSpots({ level, difficulty, easier, rng }: BuildEnv, species: SpeciesId): BoneId[] {
  const all = looseParts(species);
  let chosen: BoneId[];
  if (level === 1) {
    // Big bones only: tiny arms wait for level 2.
    const smallArms = MEAT.includes(species);
    const others = (["ribs", "leg", "tail", "neck", "arm"] as BoneId[]).filter((bone) => all.includes(bone) && (bone !== "arm" || !smallArms));
    chosen = easier && rng() < 0.5 ? ["skull", "ribs", "leg", "tail"] : ["skull", ...shuffle(rng, others).slice(0, 3)];
  } else {
    const [few, many] = SIZES[level];
    const count = Math.min(all.length, !easier && rng() < 0.25 + difficulty * 0.5 ? many : few);
    // The skull always comes off when a second one may lie in the tray.
    const rest = shuffle(rng, all.filter((bone) => bone !== "skull"));
    chosen = level > 2 ? ["skull", ...rest.slice(0, count - 1)] : shuffle(rng, all).slice(0, count);
  }
  return BONE_IDS.filter((bone) => chosen.includes(bone));
}

function chooseExtras({ level, difficulty, easier, rng }: BuildEnv, species: SpeciesId, spots: BoneId[]): LooseBone[] {
  const [, , few, many] = SIZES[level];
  if (many === 0) return [];
  const count = !easier && rng() < 0.2 + difficulty * 0.6 ? many : few;
  const skull = foreign(rng, species, "skull");
  // Extra bones compete for a spot that is really empty; a crest may also be one it never had.
  const kinds = shuffle(rng, BONE_IDS.filter((bone) => bone !== "skull" && (spots.includes(bone) || (bone === "crest" && level === 4 && !partsOf(species).includes("crest")))));
  const others = kinds.flatMap((bone) => foreign(rng, species, bone));
  const first = rng() < 0.7 || others.length < count ? skull : [];
  return [...first, ...others].slice(0, count);
}

function foreign(rng: RNG, species: SpeciesId, bone: BoneId): LooseBone[] {
  const options = SPECIES_IDS.map((id) => ({ species: id, bone })).filter((loose) => clearlyForeign(species, loose));
  return options.length ? [pick(rng, options)] : [];
}

const HINTS: Partial<Record<BoneId, string>> = {
  skull: "Look at the head in the picture. Which skull has that shape?",
  tail: "Look at the tail in the picture. Which tail bones match it?",
  arm: "Look at the front legs in the picture. Which bones match?",
  neck: "Look at the neck in the picture. Is it long or short?",
  crest: "Look at the back in the picture. What stands on it?",
};
const hintFor = (level: number, extras: LooseBone[]): string => {
  if (extras.length) return HINTS[extras[0].bone] ?? "";
  return level === 1 ? "Look at the shape of each spot, then find its bone." : "Skull in front, tail at the back, ribs in the middle.";
};

const EXTRA_WORDS = ["", " One bone is extra.", " Two bones are extra.", " Three bones are extra."];
const extrasOf = ({ species, tray }: FossilBuildPayload) => tray.filter((loose) => loose.species !== species);

export const fossilBuild: Mechanic<FossilBuildPayload> = {
  id: "fossil-build",
  selfSubmit: true,
  build: (env) => {
    const { level, rng } = env;
    const species = SPECIES_IDS[randInt(rng, 0, SPECIES_IDS.length - 1)];
    const spots = chooseSpots(env, species);
    const extras = chooseExtras(env, species, spots);
    const tray = shuffle(rng, [...spots.map((bone) => ({ species, bone })), ...extras]);
    return {
      prompt: `Build the ${SPECIES[species].name}!${EXTRA_WORDS[extras.length]}`,
      payload: { tour: "fossil-build", level, species, spots, tray },
      answer: serialiseBuild(spots, (bone) => ({ species, bone })),
      key: `${species}:${spots.join("-")}+${extras.map(nameOf).sort().join("-")}`,
      hint: hintFor(level, extras),
    };
  },
  check: ({ payload, answer }, level) => {
    const problems: string[] = [];
    const { species, spots, tray } = payload;
    const [few, many, fewExtras, manyExtras] = SIZES[level];
    const extras = extrasOf(payload);
    if (spots.length < few || spots.length > many) problems.push(`${spots.length} spots`);
    if (extras.length < fewExtras || extras.length > manyExtras) problems.push(`${extras.length} extra bones`);
    if (tray.length !== spots.length + extras.length) problems.push("tray does not hold spots + extras");
    if (new Set(tray.map(nameOf)).size !== tray.length) problems.push("the same bone twice");
    if (spots.some((spot) => !looseParts(species).includes(spot))) problems.push("a spot this dinosaur does not offer");
    extras.filter((loose) => !clearlyForeign(species, loose)).forEach((loose) => problems.push(`${nameOf(loose)} looks too much like ${species}`));
    // Solve it: a spot takes the bone of its kind from this dinosaur; exactly one must fit.
    const fits = spots.map((spot) => tray.filter((loose) => loose.bone === spot && loose.species === species));
    if (fits.some((list) => list.length !== 1)) problems.push("a spot without exactly one bone");
    else if (serialiseBuild(spots, (spot) => fits[spots.indexOf(spot)][0]) !== answer) problems.push("answer drifted");
    return problems;
  },
};
