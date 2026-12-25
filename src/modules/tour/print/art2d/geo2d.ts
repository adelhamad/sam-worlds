// Measures of the drawn printer (viewBox 0 0 400 350).
import type { PartId } from "../../../../engine/print/types";

export const HEAD_X = 170;
export const NOZZLE_TIP = 173;
export const BED_REST = 250;

/** The tube bends as the head slides `dx` along its rail. */
export const tubePath = (dx = 0): string => `M349 108C352 22 ${HEAD_X + 24 + dx * 0.7} 2 ${HEAD_X + dx} 80`;

/** x, y, width, height of each drawing. */
export type Box = readonly [number, number, number, number];
export const PART_BOX: Record<PartId, Box> = {
  nozzle: [138, 76, 64, 100],
  bed: [66, 238, 208, 40],
  spool: [302, 102, 96, 96],
  tube: [160, 14, 200, 96],
  rail: [58, 90, 224, 26],
  screw: [66, 116, 32, 184],
  fan: [198, 98, 50, 52],
  screen: [116, 294, 108, 46],
};

export const PRINTER_W = 400;
export const PRINTER_H = 350;

/** Where a finger can put a part: boxes never overlap, so each is easy to hit. */
export const SPOT_BOX: Record<PartId, Box> = {
  rail: [60, 74, 76, 57],
  nozzle: [138, 76, 62, 100],
  fan: [201, 94, 58, 58],
  screw: [47, 138, 66, 92],
  bed: [114, 230, 144, 55],
  spool: [302, 102, 96, 96],
  tube: [196, 1, 146, 55],
  screen: [108, 288, 124, 55],
};
