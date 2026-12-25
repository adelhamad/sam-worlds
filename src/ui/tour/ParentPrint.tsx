// Parent Section — Print Lab's studio, My Chess Set: his designs, the printed
// ticks, the STL files, "open everything" and a reset. Rendered by TourControls.
import { useState } from "react";
import { newDesign, STUDIO_PIECES } from "../../engine/print/design";
import { checkDesign } from "../../engine/print/designCheck";
import type { PieceName } from "../../engine/print/types";
import { DrawnPiece } from "../../modules/tour/print/studio/Drawn";
import { saveStl } from "../../modules/tour/print/studio/stlFile";
import { pieceOpen } from "../../state/print";
import { useGame } from "../../state/store";
import { STUDIO, STUDIO_PARENT } from "../../strings/print/studio";

const S = STUDIO_PARENT;

function PieceRow({ piece }: { piece: PieceName }) {
  const studio = useGame((s) => s.printStudio);
  const open = useGame((s) => pieceOpen(piece, s.printStudio, s.progress));
  const setPrinted = useGame((s) => s.studioSetPrinted);
  const kept = studio.designs[piece];
  const design = kept ?? newDesign(piece);
  const printed = studio.printed.includes(piece);
  const amber = kept ? checkDesign(kept).lamps.filter((lamp) => !lamp.ok).length : 0;
  const about = [kept ? S.size(kept) : S.none, open ? S.open : S.closed, ...(amber ? [S.amber(amber)] : [])].join(" · ");
  return (
    <div className="parent-row" data-testid={`parent-print-${piece}`}>
      <span style={{ width: 34, height: 48, display: "grid" }}><DrawnPiece design={design} /></span>
      <span className="parent-world-name">{STUDIO.piece[piece]}<br /><small className="dim">{about}</small></span>
      <button className="btn btn-secondary" role="switch" aria-checked={printed} onClick={() => setPrinted(piece, !printed)}>{printed ? S.printed : S.notPrinted}</button>
      <button className="btn btn-secondary" aria-label={STUDIO.set.save(piece)} onClick={() => void saveStl([design])}>{S.download}</button>
    </div>
  );
}

export function ParentPrint() {
  const allOpen = useGame((s) => s.printStudio.allOpen);
  const setAllOpen = useGame((s) => s.studioSetAllOpen);
  const resetStudio = useGame((s) => s.resetStudio);
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <h3>{S.heading}</h3>
      <p className="dim">{S.about}</p>
      {STUDIO_PIECES.map((piece) => <PieceRow key={piece} piece={piece} />)}
      <div className="parent-row">
        <span className="parent-world-name">{S.unlock}</span>
        <button className="btn btn-secondary" role="switch" aria-checked={allOpen} onClick={() => setAllOpen(!allOpen)} data-testid="parent-print-open">{allOpen ? S.unlockOn : S.unlockOff}</button>
      </div>
      <div className="parent-row">
        {confirming ? (
          <>
            <button className="btn btn-secondary" onClick={() => setConfirming(false)}>{S.cancel}</button>
            <button className="btn btn-danger" onClick={() => { resetStudio(); setConfirming(false); }} data-testid="parent-print-reset-yes">{S.resetYes}</button>
          </>
        ) : (
          <button className="btn btn-secondary" onClick={() => setConfirming(true)} data-testid="parent-print-reset">{S.reset}</button>
        )}
      </div>
      <p className="dim">{S.resetNote}</p>
    </>
  );
}
