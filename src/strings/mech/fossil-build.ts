// Every word of the fossil-build puzzle.
import type { BoneId } from "../../ui/dino/parts";

const BONES: Record<BoneId, string> = {
  skull: "skull", neck: "neck", ribs: "ribs", hips: "hips", arm: "front leg", leg: "back leg", tail: "tail", crest: "back plates or sail",
};

export const FOSSILBUILD = {
  tray: "Loose bones",
  bone: (species: string, bone: BoneId) => `${species} ${BONES[bone]}`,
  emptySpot: (nth: number) => `Empty spot ${nth}`,
  fullSpot: (nth: number, species: string, bone: BoneId) => `Spot ${nth}: ${species} ${BONES[bone]}`,
};
