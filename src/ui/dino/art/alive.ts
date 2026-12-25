import type { SpeciesId } from "../species";
import { SPINOSAURUS, TREX, VELOCIRAPTOR } from "./aliveMeat";
import { ANKYLOSAURUS, BRACHIOSAURUS, PARASAUROLOPHUS, STEGOSAURUS, TRICERATOPS } from "./alivePlants";
import type { AliveArt } from "./types";

export const ALIVE: Record<SpeciesId, AliveArt> = {
  trex: TREX, triceratops: TRICERATOPS, stegosaurus: STEGOSAURUS, brachiosaurus: BRACHIOSAURUS,
  ankylosaurus: ANKYLOSAURUS, velociraptor: VELOCIRAPTOR, parasaurolophus: PARASAUROLOPHUS, spinosaurus: SPINOSAURUS,
};
