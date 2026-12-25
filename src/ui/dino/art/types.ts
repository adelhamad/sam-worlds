// Shape of the dinosaur drawings. Points are "x,y x,y! …" in the 320×200 picture
// (feet on y = 184, facing right); "!" = sharp corner, a leading "M" = raw path.
import type { BonePrim } from "./shape";

/** Parts a skeleton is taken apart into. `crest` = what stands on the back (plates, sail). */
export const BONE_IDS = ["skull", "neck", "ribs", "hips", "arm", "leg", "tail", "crest"] as const;
export type BoneId = (typeof BONE_IDS)[number];

export interface Palette {
  main: string;
  /** Shaded side: far legs, folds. */
  deep: string;
  /** Belly. */
  light: string;
  /** Stripes and spots. */
  mark: string;
  /** Horns, plates, sail, crest. */
  trim: string;
  trimDeep: string;
}

export type Paint = keyof Palette | "ink" | "white" | "mouth" | "claw" | "blush";

/** p = points, c = colour, bare = no ink outline, open = a line of width w. */
export interface Layer { p: string; c: Paint; bare?: boolean; open?: boolean; w?: number }

export interface AliveArt {
  palette: Palette;
  /** Behind everything: far legs, sail, plates. */
  back: Layer[];
  tail: string;
  tailMarks: Layer[];
  /** Moves with the tail, over it: club, spikes, feathers. */
  tailTop?: Layer[];
  /** Turning point of the tail. */
  hip: [number, number];
  body: string;
  /** Painted inside the body only: belly, stripes. */
  bodyMarks: Layer[];
  /** Over the body: near legs, horns, mouth. */
  front: Layer[];
  eye: { x: number; y: number; r: number };
}

export interface BoneArt {
  parts: Partial<Record<BoneId, BonePrim[]>>;
  /** The far legs: always stand there, darker. */
  far: BonePrim[];
}
