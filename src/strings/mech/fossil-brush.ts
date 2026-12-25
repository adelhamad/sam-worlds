// Every word of the fossil-brush puzzle.
import type { SpeciesId } from "../../ui/dino/species";

export const FOSSILBRUSH = {
  promptOne: "Brush off the sand. Who is it?",
  promptDiet: "Who is it, and what did it eat?",
  promptTwo: "Two fossils! Give each one its name.",
  /** The feature that gives each dinosaur away (≤ 6 words, reads after "Look for"). */
  feature: {
    trex: "a huge head and tiny arms",
    triceratops: "three horns and a big frill",
    stegosaurus: "big plates along its back",
    brachiosaurus: "a very long neck",
    ankylosaurus: "a club on its tail",
    velociraptor: "a small body and hooked claws",
    parasaurolophus: "a long crest on its head",
    spinosaurus: "a tall sail on its back",
  } satisfies Record<SpeciesId, string>,
  hintOne: (feature: string) => `Look for ${feature}.`,
  hintDiet: (feature: string) => `Look for ${feature}. The guide shows its food.`,
  hintTwo: (feature: string) => `One of them has ${feature}.`,
  plants: "plants",
  meat: "meat",
  bigBrush: "Big brush",
  guide: "Field guide",
  slab: "Sandy stone. Rub it to brush the sand away.",
  slabClean: "Fossil bones in the stone",
  eats: "eats",
  eatsTag: (food: string) => `eats ${food}`,
  slot: (n: number) => `Empty space ${n}`,
  slotDiet: "Empty space for its food",
  slotLeft: "Name for the left fossil",
  slotRight: "Name for the right fossil",
  takeOff: (text: string) => `Take off ${text}`,
};
