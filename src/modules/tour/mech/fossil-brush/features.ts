// Where the feature that gives each dinosaur away sits in its picture
// (DinoArt box 320×200, facing right): the ring on the teach card.
import type { SpeciesId } from "../../../../ui/dino/species";

export interface Ring {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export const FEATURE_RING: Record<SpeciesId, Ring> = {
  trex: { cx: 250, cy: 66, rx: 56, ry: 50 },
  triceratops: { cx: 248, cy: 92, rx: 62, ry: 58 },
  stegosaurus: { cx: 146, cy: 66, rx: 94, ry: 46 },
  brachiosaurus: { cx: 240, cy: 62, rx: 48, ry: 60 },
  ankylosaurus: { cx: 42, cy: 122, rx: 38, ry: 36 },
  velociraptor: { cx: 214, cy: 122, rx: 46, ry: 40 },
  parasaurolophus: { cx: 238, cy: 50, rx: 60, ry: 42 },
  spinosaurus: { cx: 150, cy: 62, rx: 78, ry: 52 },
};
