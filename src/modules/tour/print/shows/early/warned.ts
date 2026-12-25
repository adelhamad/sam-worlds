// Block models that show where they would droop.
import type { Solid, Vox } from "../../../../../engine/print/types";
import { drooping } from "../../../../../engine/print/vox";
import { PLASTIC, type ModelLook } from "../../three/api";

export const blocks = (vox: Vox, cell: number): Solid[] => [{ kind: "vox", vox, cell }];

/** Plastic, with every block that would droop in amber. */
export function warned(vox: Vox, color: string): ModelLook {
  return { color, tint: Object.fromEntries(drooping(vox).map((cell) => [cell.join(","), PLASTIC.amber])) };
}
