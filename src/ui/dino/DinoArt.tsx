// Drawn dinosaurs: living animal, skeleton or silhouette. The drawings are point
// data in ./art; facts are in ./species.ts.
import { DinoAlive, DinoShadow } from "./DinoAlive";
import { DinoBones } from "./DinoBones";
import type { SpeciesId } from "./species";
import "./dino.css";

export interface DinoArtProps {
  species: SpeciesId;
  /** alive = the coloured toy-style animal, bones = its cream skeleton, shadow = a flat silhouette in currentColor. */
  look: "alive" | "bones" | "shadow";
  className?: string;
  /** The living animal blinks, breathes and sways its tail (off with reduced motion). */
  lively?: boolean;
}

const LOOKS = { alive: DinoAlive, bones: DinoBones, shadow: DinoShadow };

/** Fills its box: viewBox 0 0 320 200 (feet on y = 184, facing right), width 100%. */
export function DinoArt({ species, look, className = "", lively = false }: DinoArtProps) {
  const Look = LOOKS[look];
  return (
    <svg viewBox="0 0 320 200" className={`dino-art ${lively ? "dino-lively" : ""} ${className}`} width="100%" aria-hidden="true">
      <Look species={species} />
    </svg>
  );
}
