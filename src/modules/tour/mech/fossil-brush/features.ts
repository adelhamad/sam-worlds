// Where the feature that gives each dinosaur away sits in its picture
// (DinoArt box 320×200, facing right): the ring on the teach card.
import type { SpeciesId } from "../../../../ui/dino/species";

export interface Ring {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** Degrees, for a slanting feature. */
  turn?: number;
}

export const FEATURE_RING: Record<SpeciesId, Ring> = {
  trex: { cx: 250, cy: 66, rx: 56, ry: 50 },
  triceratops: { cx: 248, cy: 82, rx: 64, ry: 68 },
  stegosaurus: { cx: 146, cy: 66, rx: 94, ry: 46 },
  brachiosaurus: { cx: 220, cy: 56, rx: 68, ry: 36, turn: -38 },
  ankylosaurus: { cx: 42, cy: 122, rx: 38, ry: 36 },
  velociraptor: { cx: 214, cy: 122, rx: 46, ry: 40 },
  parasaurolophus: { cx: 214, cy: 48, rx: 66, ry: 42 },
  spinosaurus: { cx: 150, cy: 62, rx: 78, ry: 52 },
};
