// Where bones and spots are, in the units of the 320×200 dinosaur picture.
import type { LooseBone } from "../../../../engine/mech/fossil-build";
import { boneBox } from "../../../../ui/dino/art/bones";
import type { Pt } from "../../../../ui/dino/art/shape";
import type { BoneId } from "../../../../ui/dino/parts";
import type { SpeciesId } from "../../../../ui/dino/species";

export const STAGE_W = 320;
export const STAGE_H = 200;

export const centreOf = (species: SpeciesId, bone: BoneId): Pt => {
  const box = boneBox(species, bone);
  return [box.x + box.w / 2, box.y + box.h / 2];
};

/** How far a loose bone moves from its own drawing to sit on a spot (0,0 = it belongs there). */
export function offsetTo(loose: LooseBone, species: SpeciesId, spot: BoneId): Pt {
  const [from, to] = [centreOf(loose.species, loose.bone), centreOf(species, spot)];
  return [to[0] - from[0], to[1] - from[1]];
}

/** Farther than this from every spot = dropped beside the skeleton. */
const REACH = 70;

export function nearestSpot(species: SpeciesId, spots: BoneId[], [x, y]: Pt): BoneId | null {
  const ranked = spots
    .map((spot) => { const [cx, cy] = centreOf(species, spot); return { spot, far: Math.hypot(cx - x, cy - y) }; })
    .sort((a, b) => a.far - b.far);
  return ranked[0] && ranked[0].far <= REACH ? ranked[0].spot : null;
}
