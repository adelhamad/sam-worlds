// The dinosaurs of Fossil Hunters. Ids are permanent. Facts are rounded, widely agreed values.
export const SPECIES_IDS = ["trex", "triceratops", "stegosaurus", "brachiosaurus", "ankylosaurus", "velociraptor", "parasaurolophus", "spinosaurus"] as const;
export type SpeciesId = (typeof SPECIES_IDS)[number];

export interface Species {
  name: string;
  /** How to say it, for a 7-year-old reader. */
  say: string;
  eats: "plants" | "meat";
  /** Body length in metres, rounded. */
  metres: number;
}

export const SPECIES: Record<SpeciesId, Species> = {
  trex: { name: "T. rex", say: "tee REX", eats: "meat", metres: 12 },
  triceratops: { name: "Triceratops", say: "try-SAIR-uh-tops", eats: "plants", metres: 9 },
  stegosaurus: { name: "Stegosaurus", say: "STEG-uh-SAWR-us", eats: "plants", metres: 9 },
  brachiosaurus: { name: "Brachiosaurus", say: "BRAK-ee-uh-SAWR-us", eats: "plants", metres: 22 },
  ankylosaurus: { name: "Ankylosaurus", say: "an-KY-luh-SAWR-us", eats: "plants", metres: 7 },
  velociraptor: { name: "Velociraptor", say: "vuh-LOSS-ih-RAP-tor", eats: "meat", metres: 2 },
  parasaurolophus: { name: "Parasaurolophus", say: "PAR-uh-sawr-OL-uh-fus", eats: "plants", metres: 10 },
  spinosaurus: { name: "Spinosaurus", say: "SPINE-uh-SAWR-us", eats: "meat", metres: 14 },
};
