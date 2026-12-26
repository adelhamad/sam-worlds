// The Toy Box: everything he can print that is not a chess piece, and the two
// doors to it on the studio's first page.
import { unlockAudio } from "../../../../../engine/feedback/audio";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { ToyId } from "../../../../../engine/print/toys";
import { TOY_UNIT } from "../../../../../state/print";
import { STUDIO } from "../../../../../strings/print/studio";
import { TOY_WORDS } from "../../../../../strings/print/toys";
import { Icon } from "../../../../../ui/icons/Icon";
import { PogoSay } from "../../../../../ui/tour/Pogo";
import { DrawnToy } from "../Drawn";
import { Flag } from "../Shelf";
import { useToy, useToyShelf, type ShelfToy } from "./useToys";

const S = TOY_WORDS;

function Place({ item, onOpen, onLocked }: { item: ShelfToy; onOpen: (toy: ToyId) => void; onLocked: (text: string) => void }) {
  const { toy, design, open, printed } = item;
  const unit = (TOY_UNIT[toy] ?? 0) + 1;
  const name = design.name || S.toy[toy];
  const ready = printed ? `${STUDIO.shelf.open(name)}, ${STUDIO.shelf.isPrinted}` : STUDIO.shelf.open(name);
  const label = open ? ready : S.lockedLine(toy, unit);
  const tap = () => {
    unlockAudio();
    if (open) {
      tourSfx.whoosh();
      onOpen(toy);
    } else {
      tourSfx.hop();
      onLocked(label);
    }
  };
  return (
    <button type="button" className={`pl-st-place pl-ty-place ${open ? "is-open" : "is-locked"}`} aria-label={label} onClick={tap} data-testid={`toy-${toy}`}>
      <span className="pl-st-figure pl-ty-figure">
        <DrawnToy design={design} shadow={!open} />
        {printed && <Flag />}
        {!open && <span className="pl-st-lock" aria-hidden="true"><Icon name="lock" size={26} /></span>}
      </span>
      <span className="pl-st-plate" aria-hidden="true">{open ? name : STUDIO.shelf.locked(unit)}</span>
    </button>
  );
}

const PER_BOARD = 4;

export function ToyShelf({ onOpen, onSay }: { onOpen: (toy: ToyId) => void; onSay: (text: string) => void }) {
  const shelf = useToyShelf();
  const fresh = shelf.filter((item) => item.open && !item.mine && TOY_UNIT[item.toy] !== null).pop();
  const boards = Array.from({ length: Math.ceil(shelf.length / PER_BOARD) }, (_, i) => shelf.slice(i * PER_BOARD, (i + 1) * PER_BOARD));
  return (
    <div className="pl-st-home">
      <div className="pl-st-hello"><PogoSay size={92} text={fresh ? S.fresh(fresh.toy) : S.hello} /></div>
      <div className="pl-ty-boards">
        {boards.map((board) => (
          <div key={board[0].toy} className="pl-st-board pl-ty-board">
            {board.map((item) => <Place key={item.toy} item={item} onOpen={onOpen} onLocked={onSay} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** On the first page, under the chess shelf. */
export function ToyDoors({ onMagic, onToys }: { onMagic: () => void; onToys: () => void }) {
  const magic = useToy("magic");
  const [rocket, robot] = [useToy("rocket"), useToy("robot")];
  const tap = (go: () => void) => () => { unlockAudio(); tourSfx.whoosh(); go(); };
  return (
    <div className="pl-ty-doors">
      <button type="button" className="pl-ty-door" onClick={tap(onMagic)} data-testid="open-magic">
        <span className="pl-ty-door-art" aria-hidden="true"><DrawnToy design={magic} /></span>
        <span><b>{S.toy.magic}</b><small>{S.door.magic}</small></span>
      </button>
      <button type="button" className="pl-ty-door" onClick={tap(onToys)} data-testid="open-toys">
        <span className="pl-ty-door-art" aria-hidden="true"><DrawnToy design={rocket} /><DrawnToy design={robot} /></span>
        <span><b>{S.title}</b><small>{S.door.toys}</small></span>
      </button>
    </div>
  );
}
