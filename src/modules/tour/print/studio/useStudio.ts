import { useMemo } from "react";
import { newDesign, STUDIO_PIECES, type StudioDesign } from "../../../../engine/print/design";
import type { PieceName } from "../../../../engine/print/types";
import { pieceOpen } from "../../../../state/print";
import { useGame } from "../../../../state/store";

/** His design of a piece, or the one everybody starts with. */
export function useDesign(piece: PieceName): StudioDesign {
  const kept = useGame((s) => s.printStudio.designs[piece]);
  return useMemo(() => kept ?? newDesign(piece), [kept, piece]);
}

export interface ShelfPiece {
  piece: PieceName;
  design: StudioDesign;
  open: boolean;
  /** He changed something already. */
  mine: boolean;
  printed: boolean;
}

export function useShelf(): ShelfPiece[] {
  const studio = useGame((s) => s.printStudio);
  const progress = useGame((s) => s.progress);
  return useMemo(() => STUDIO_PIECES.map((piece) => ({
    piece, design: studio.designs[piece] ?? newDesign(piece), open: pieceOpen(piece, studio, progress),
    mine: Boolean(studio.designs[piece]), printed: studio.printed.includes(piece),
  })), [studio, progress]);
}
