// Drawn dinosaurs — PLACEHOLDER art, same props as the final version (owner: the fossil-build slice).
import { SPECIES, type SpeciesId } from "./species";

export interface DinoArtProps {
  species: SpeciesId;
  /** alive = the coloured toy-style animal, bones = its cream skeleton, shadow = a flat silhouette in currentColor. */
  look: "alive" | "bones" | "shadow";
  className?: string;
}

/** Fills its box: viewBox 0 0 320 200 (feet on y = 184, facing right), width 100%. */
export function DinoArt({ species, look, className = "" }: DinoArtProps) {
  const fill = { alive: "#5fd68b", bones: "#fff4dc", shadow: "currentColor" }[look];
  return (
    <svg viewBox="0 0 320 200" className={`dino-art ${className}`} width="100%" aria-hidden="true">
      <ellipse cx="160" cy="120" rx="110" ry="50" fill={fill} />
      <text x="160" y="126" textAnchor="middle" fontSize="18" fill="#16123a">{SPECIES[species].name}</text>
    </svg>
  );
}
