import type { SpeciesId } from "../species";
import { SPINOSAURUS_BONES, TREX_BONES, VELOCIRAPTOR_BONES } from "./bonesMeat";
import { ANKYLOSAURUS_BONES, BRACHIOSAURUS_BONES, PARASAUROLOPHUS_BONES, STEGOSAURUS_BONES, TRICERATOPS_BONES } from "./bonesPlants";
import { boxOf, type BonePrim, type Box } from "./shape";
import type { BoneArt, BoneId } from "./types";

export const BONES: Record<SpeciesId, BoneArt> = {
  trex: TREX_BONES, triceratops: TRICERATOPS_BONES, stegosaurus: STEGOSAURUS_BONES, brachiosaurus: BRACHIOSAURUS_BONES,
  ankylosaurus: ANKYLOSAURUS_BONES, velociraptor: VELOCIRAPTOR_BONES, parasaurolophus: PARASAUROLOPHUS_BONES, spinosaurus: SPINOSAURUS_BONES,
};

/** Back to front. */
export const PAINT_ORDER: BoneId[] = ["crest", "tail", "neck", "ribs", "hips", "leg", "arm", "skull"];

export const bonesOf = (species: SpeciesId): BoneId[] => PAINT_ORDER.filter((id) => BONES[species].parts[id]);
export const primsOf = (species: SpeciesId, bone: BoneId): BonePrim[] => BONES[species].parts[bone] ?? [];
/** Where one bone sits in the 320×200 picture. */
export const boneBox = (species: SpeciesId, bone: BoneId, pad = 4): Box => boxOf(primsOf(species, bone), pad);
