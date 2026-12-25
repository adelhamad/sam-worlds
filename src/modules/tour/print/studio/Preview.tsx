// The big turning piece of the studio, with the things that help him judge it:
// a ruler beside it, the chess square under it, a ring where the check found
// something, the sheet of light that looks it over.
import { useEffect, useMemo, useState } from "react";
import { designSolids, SQUARE_MM, tallRange, type StudioDesign } from "../../../../engine/print/design";
import type { PieceName, Solid } from "../../../../engine/print/types";
import { STUDIO } from "../../../../strings/print/studio";
import { PLASTIC, type PrintViewHandle, type ViewOptions } from "../three/api";
import { PrintCanvas } from "../three/PrintCanvas";

/** What stands around the piece. */
export type Beside = "ruler" | "square" | null;

export interface Spot { z: number; r: number }

const RULER_X = -31;
const RULER_Y = 7;

/** The tallest one of its kind just fits, so taller really looks taller. */
const viewOf = (piece: PieceName): ViewOptions => {
  const { max } = tallRange(piece);
  return { frame: (max + 16) / 2, focus: (max - 3) / 2 };
};

function rulerSolids(tall: number): { board: Solid[]; ticks: Solid[] } {
  const board: Solid[] = [{ kind: "box", at: [RULER_X, RULER_Y, 0], size: [9, 1.4, tall] }];
  const ticks = Array.from({ length: Math.floor(tall / 5) }, (_, i): Solid => {
    const long = i % 2 === 1 ? 6 : 3.2;
    return { kind: "box", at: [RULER_X + 4.5 - long / 2, RULER_Y - 0.8, (i + 1) * 5 - 0.3], size: [long, 0.5, 0.6] };
  });
  return { board, ticks };
}

const LEVEL: Solid[] = [{ kind: "box", at: [RULER_X / 2 + 2, RULER_Y - 1.4, -0.35], size: [-RULER_X + 4, 0.7, 0.7] }];
const TILE: Solid[] = [{ kind: "box", at: [0, 0, 0], size: [SQUARE_MM, SQUARE_MM, 0.3] }];

interface PreviewProps {
  design: StudioDesign;
  beside: Beside;
  /** Ring here: what the check found. */
  spot?: Spot | null;
  onView?: (view: PrintViewHandle) => void;
}

export function Preview({ design, beside, spot = null, onView }: PreviewProps) {
  const { piece } = design;
  const options = useMemo(() => viewOf(piece), [piece]);
  const [view, setView] = useState<PrintViewHandle | null>(null);

  useEffect(() => {
    view?.setModel("piece", designSolids(design), { color: PLASTIC[design.color] });
  }, [view, design]);

  useEffect(() => {
    if (!view || beside !== "ruler") return undefined;
    const { board, ticks } = rulerSolids(tallRange(piece).max);
    view.setModel("ruler", board, { color: "#f4d58a", layer: 0 });
    view.setModel("ticks", ticks, { color: "#3a2a12", layer: 0 });
    return () => { view.removeModel("ruler"); view.removeModel("ticks"); view.removeModel("level"); };
  }, [view, beside, piece]);

  useEffect(() => {
    if (beside === "ruler") view?.setModel("level", LEVEL, { color: "#22d3ee", layer: 0, at: [0, 0, design.tall] });
  }, [view, beside, design.tall]);

  useEffect(() => {
    if (!view || beside !== "square") return undefined;
    view.setModel("tile", TILE, { color: "#d9c7a0", layer: 0 });
    return () => view.removeModel("tile");
  }, [view, beside]);

  const [z, r] = [spot?.z, spot?.r];
  useEffect(() => {
    if (!view || z === undefined || r === undefined) return undefined;
    view.setModel("spot", [{ kind: "arc", z: Math.max(0.1, z - 1), tall: 2, inner: r + 0.5, outer: r + 2.6, from: 0, to: 360 }], { color: PLASTIC.amber, layer: 0 });
    view.hop("spot");
    return () => view.removeModel("spot");
  }, [view, z, r]);

  return (
    <PrintCanvas
      options={options} label={STUDIO.design.preview(piece)} testId="studio-view"
      onReady={(next) => { setView(next); onView?.(next); }}
    />
  );
}
