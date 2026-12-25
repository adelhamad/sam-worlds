// The 3D viewer of Print Lab — CONTRACT between the three.js scene and React.
// Widgets, shows and the studio only use <PrintCanvas> and this handle; nobody
// else imports three. x = right, y = back, z = up, in mm. Every timed call
// resolves when its motion is over (at once under reduced motion / `still`)
// and is safe to call after destroy().
import type { Solid } from "../../../../engine/print/types";

export type Look = "hero" | "front" | "side" | "top" | "close";

export interface ModelLook {
  /** Plastic colour (hex). Default: PLASTIC.violet. */
  color?: string;
  /** See-through outline of the model (a target to copy). */
  ghost?: boolean;
  /** Where the model's origin stands, mm. Default 0, 0, 0. */
  at?: [number, number, number];
  /** Fine lines on the plastic, one per layer of this many mm (0 = smooth). Default 1. */
  layer?: number;
  /** Paint single blocks of a "vox" solid: "x,y,z" → hex. */
  tint?: Record<string, string>;
}

export interface ViewOptions {
  /** Radius (mm) of the space to frame; the camera distance follows from it. */
  frame: number;
  /** Height (mm) the camera looks at. Default frame * 0.5. */
  focus?: number;
  /** "plate": just the print bed · "printer": the whole machine around it · "none". Default "plate". */
  set?: "plate" | "printer" | "none";
  /** The child may turn the model with a finger. Default true. */
  orbit?: boolean;
  /** Turns slowly by itself until touched. Default false. */
  spin?: boolean;
  look?: Look;
}

export type MachinePart = "nozzle" | "bed" | "spool" | "tube" | "rail" | "screw" | "fan" | "screen";

export interface PrintViewHandle {
  /** Add or replace a model by id. */
  setModel: (id: string, solids: Solid[], look?: ModelLook) => void;
  removeModel: (id: string) => void;
  /** Move a model there over `ms`. */
  moveModel: (id: string, at: [number, number, number], ms?: number) => Promise<void>;
  /** Quarter-tip a model over its edge (task "turn"), then show `solids` standing where it landed. */
  tipModel: (id: string, way: "left" | "right" | "front" | "back", solids: Solid[], look?: ModelLook, ms?: number) => Promise<void>;
  /** Show only what is below this height of every non-ghost model, with a flat bright cut face (null = whole). */
  setCut: (z: number | null) => void;
  /** Grow the print from its present cut to `z`, the nozzle (when there is one) sweeping over the top layer. */
  printTo: (z: number, ms: number) => Promise<void>;
  /** The see-through cutting sheet (null = hidden). */
  setPlane: (z: number | null) => void;
  /** Put the nozzle's tip there (null = hidden). With set "plate" a small free-floating nozzle is used, with a thin drop line to the plate. */
  setNozzle: (at: [number, number, number] | null, ms?: number) => Promise<void>;
  /** Glow colour of the tip: 0 = cold … 1 = hot. */
  setHeat: (heat: number) => void;
  /** A line of plastic on the plate, drawn from the first point to the last over `ms`; a nozzle that is showing goes along with it. */
  drawLine: (id: string, points: Array<[number, number, number]>, ms?: number, color?: string) => Promise<void>;
  clearLines: () => void;
  /** A star (reward / goal) floating there, with a drop line; null hides it. */
  setStar: (at: [number, number, number] | null) => void;
  /** Light up one part of the machine (set "printer"); null = none. */
  glow: (part: MachinePart | null) => void;
  /** X red-pink, Y green, Z blue arrows at the plate's corner. */
  setAxes: (on: boolean | "x" | "y" | "z") => void;
  lookAt: (look: Look, ms?: number) => Promise<void>;
  /** A small shake / a happy hop of a model. */
  shake: (id: string) => void;
  hop: (id: string) => void;
  /** A burst of drawn sparks at the model (reward). */
  celebrate: () => void;
}

/** Plastic colours used across the course. */
export const PLASTIC = {
  violet: "#8b6cff", coral: "#ff7a59", gold: "#ffc34d", mint: "#5fd68b", sky: "#6ea8ff", white: "#f1eee6", night: "#3b3f63",
  amber: "#ffb454",
} as const;

/** Width (mm) of the square print bed that a view shows, centred on 0, 0 (it has a line every 10 mm, one through the middle). */
export function plateWidth({ frame, set }: Pick<ViewOptions, "frame" | "set">): number {
  return Math.max(20, Math.round(frame * (set === "printer" ? 0.92 : 1.36)));
}

/** With set "printer" the machine is scaled to fill `frame`; this is the tallest print (mm) that fits in it. */
export const printerRoom = (frame: number): number => frame * 0.72;
