// The home of the set: his six pieces on two shelves, each as he designed it,
// the ones still to earn as shadows. All stand to one scale, so a taller king
// really is taller.
import type { ReactNode } from "react";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import type { PieceName } from "../../../../engine/print/types";
import { PIECE_UNIT } from "../../../../state/print";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import { PogoSay } from "../../../../ui/tour/Pogo";
import { DrawnPiece } from "./Drawn";
import { useShelf, type ShelfPiece } from "./useStudio";

const S = STUDIO.shelf;

/** mm of room for every piece: the highest king and the widest foot fit. */
const ROOM_WIDE = 50;

function greeting(shelf: ShelfPiece[]): string {
  if (shelf.every((item) => item.printed)) return S.allPrinted;
  const fresh = shelf.filter((item) => item.open && !item.mine).pop();
  return fresh && fresh.piece !== "pawn" ? S.fresh(fresh.piece) : S.hello;
}

/** A little flag on the shelf: this one exists for real. */
export function Flag() {
  return (
    <svg className="pl-st-flag" viewBox="0 0 34 46" width="34" height="46" aria-hidden="true">
      <path d="M7 44V4" stroke="#070d24" strokeWidth="7" strokeLinecap="round" /><path d="M7 44V4" stroke="#f1eee6" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M8.500 5c8-4 13 4 22 0v16c-9 4-14-4-22 0Z" fill="#7bdc4a" stroke="#070d24" strokeWidth="2.600" strokeLinejoin="round" />
      <path d="m14 13 4 4 7-7.500" fill="none" stroke="#0d2b05" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Place({ item, tall, onOpen, onLocked }: { item: ShelfPiece; tall: number; onOpen: (piece: PieceName) => void; onLocked: (text: string) => void }) {
  const { piece, design, open, printed } = item;
  const unit = (PIECE_UNIT[piece] ?? 0) + 1;
  const name = design.name || STUDIO.piece[piece];
  const ready = printed ? `${S.open(name)}, ${S.isPrinted}` : S.open(name);
  const label = open ? ready : S.lockedLine(piece, unit);
  const tap = () => {
    unlockAudio();
    if (open) {
      tourSfx.whoosh();
      onOpen(piece);
    } else {
      tourSfx.hop();
      onLocked(label);
    }
  };
  return (
    <button type="button" className={`pl-st-place ${open ? "is-open" : "is-locked"}`} aria-label={label} onClick={tap} data-testid={`shelf-${piece}`}>
      <span className="pl-st-figure">
        <DrawnPiece design={design} shadow={!open} room={[ROOM_WIDE, tall]} />
        {printed && <Flag />}
        {!open && <span className="pl-st-lock" aria-hidden="true"><Icon name="lock" size={26} /></span>}
      </span>
      <span className="pl-st-plate" aria-hidden="true">{open ? name : S.locked(unit)}</span>
    </button>
  );
}

interface ShelfProps {
  onOpen: (piece: PieceName) => void;
  onSet: () => void;
  onSay: (text: string) => void;
  /** The doors to the Magic Piece and the Toy Box. */
  children?: ReactNode;
}

export function Shelf({ onOpen, onSet, onSay, children }: ShelfProps) {
  const shelf = useShelf();
  const printed = shelf.filter((item) => item.printed).length;
  const boards = [shelf.slice(0, 3), shelf.slice(3)];
  return (
    <div className="pl-st-home">
      <div className="pl-st-hello">
        <PogoSay size={92} text={greeting(shelf)} />
      </div>
      <div className="pl-st-boards">
        {boards.map((board) => {
          // Each board is as high as its own tallest piece needs.
          const tall = Math.max(...board.map((item) => item.design.tall)) + 5;
          return (
            <div key={board[0].piece} className="pl-st-board" style={{ "--tall": tall / ROOM_WIDE } as React.CSSProperties}>
              {board.map((item) => <Place key={item.piece} item={item} tall={tall} onOpen={onOpen} onLocked={onSay} />)}
            </div>
          );
        })}
      </div>
      <button type="button" className="tbtn pl-st-setbtn" onClick={() => { unlockAudio(); tourSfx.whoosh(); onSet(); }} data-testid="open-set">
        <Icon name="crown" size={28} />{S.set}<span className="pl-st-count">{S.printed(printed)}</span>
      </button>
      {children}
    </div>
  );
}
