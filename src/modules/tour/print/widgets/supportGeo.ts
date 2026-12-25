// Measures of the side view: one block = 100 units, row 0 stands on the plate.
import type { CSSProperties } from "react";
import type { SupportPayload } from "../../../../engine/print/types";

export const CELL = 100;
export const SIDE = 14;
/** Room above for the nozzle, below for the plate. */
export const HEAD_ROOM = 14;
export const PLATE = 40;

type Shape = Pick<SupportPayload, "w" | "h" | "cells">;

export const rowOf = ({ w }: Pick<SupportPayload, "w">, cell: number): number => Math.floor(cell / w);

/** Top left corner of a block. */
export const cornerOf = ({ w, h }: Shape, cell: number): [number, number] =>
  [(cell % w) * CELL, (h - 1 - Math.floor(cell / w)) * CELL];

/** Rows of empty space under a block, down to the plastic or the plate. */
export function roomUnder({ w, cells }: Shape, cell: number): number {
  let room = 0;
  for (let i = cell - w; i >= 0 && cells[i] !== "1"; i -= w) room++;
  return room;
}

export const boardStyle = ({ w, h }: Shape): CSSProperties => ({
  "--w": w, "--h": h,
  "--wide": (w * CELL + SIDE * 2) / CELL,
  "--tall": (h * CELL + HEAD_ROOM + PLATE) / CELL,
} as CSSProperties);
