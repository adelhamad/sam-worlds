import { useMemo } from "react";
import { newToy, TOYS, type ToyDesign, type ToyId } from "../../../../../engine/print/toys";
import { toyOpen } from "../../../../../state/print";
import { useGame } from "../../../../../state/store";

/** His design of a toy, or the one everybody starts with. */
export function useToy(toy: ToyId): ToyDesign {
  const kept = useGame((s) => s.printStudio.toys.designs[toy]);
  return useMemo(() => kept ?? newToy(toy), [kept, toy]);
}

export interface ShelfToy {
  toy: ToyId;
  design: ToyDesign;
  open: boolean;
  /** He changed something already. */
  mine: boolean;
  printed: boolean;
}

export function useToyShelf(): ShelfToy[] {
  const studio = useGame((s) => s.printStudio);
  const progress = useGame((s) => s.progress);
  return useMemo(() => TOYS.map((toy) => ({
    toy, design: studio.toys.designs[toy] ?? newToy(toy), open: toyOpen(toy, studio, progress),
    mine: Boolean(studio.toys.designs[toy]), printed: studio.toys.printed.includes(toy),
  })), [studio, progress]);
}
