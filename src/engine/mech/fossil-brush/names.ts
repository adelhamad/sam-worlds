// The dinosaurs' names cut into tiles, and who looks like whom.
import type { SpeciesId } from "../../../ui/dino/species";

/** Name tiles in reading order. Joined (without spaces) they spell the full name. */
export const NAME_PARTS: Record<SpeciesId, string[]> = {
  trex: ["T.", "rex"],
  triceratops: ["Tri", "cera", "tops"],
  stegosaurus: ["Stego", "saurus"],
  brachiosaurus: ["Brachio", "saurus"],
  ankylosaurus: ["Ankylo", "saurus"],
  velociraptor: ["Veloci", "raptor"],
  parasaurolophus: ["Para", "sauro", "lophus"],
  spinosaurus: ["Spino", "saurus"],
};

/** Skeletons that are easy to mix up at a glance: kept apart at first, side by side later. */
export const LOOKALIKES: Record<SpeciesId, SpeciesId[]> = {
  trex: ["velociraptor", "spinosaurus"],
  triceratops: ["ankylosaurus", "stegosaurus"],
  stegosaurus: ["spinosaurus", "ankylosaurus", "triceratops"],
  brachiosaurus: ["parasaurolophus"],
  ankylosaurus: ["stegosaurus", "triceratops"],
  velociraptor: ["trex", "parasaurolophus"],
  parasaurolophus: ["velociraptor", "brachiosaurus"],
  spinosaurus: ["stegosaurus", "trex"],
};
