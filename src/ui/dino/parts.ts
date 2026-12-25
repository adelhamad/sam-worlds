// The parts a dinosaur skeleton is taken apart into (drawn in ./art). No drawing data here,
// so the engine can use it. `crest` = what stands on the back: plates or a sail.
import type { SpeciesId } from "./species";

export const BONE_IDS = ["skull", "neck", "ribs", "hips", "arm", "leg", "tail", "crest"] as const;
export type BoneId = (typeof BONE_IDS)[number];

const WITH_CREST: SpeciesId[] = ["stegosaurus", "spinosaurus"];

/** The bones one species is made of, always in BONE_IDS order. */
export const partsOf = (species: SpeciesId): BoneId[] => BONE_IDS.filter((bone) => bone !== "crest" || WITH_CREST.includes(species));
