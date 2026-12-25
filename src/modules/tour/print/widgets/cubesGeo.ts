// The three shadows of a set of towers, as squares on a card.
import { shadowsOf } from "../../../../engine/print/vox";

export type View = "front" | "side" | "top";
export const VIEWS: View[] = ["front", "side", "top"];

/** Shadow of the towers from one side: which squares of the card are dark, row 0 at the bottom. */
export function shadowCells(towers: number[], size: number, maxTall: number, view: View): { rows: number; cells: boolean[] } {
  const { front, side, top } = shadowsOf(towers, size);
  if (view === "top") return { rows: size, cells: top };
  const line = view === "front" ? front : side;
  return { rows: maxTall, cells: Array.from({ length: maxTall * size }, (_, i) => line[i % size] > Math.floor(i / size)) };
}
