// "My Chess Set" (/print/studio): the bridge from the game to the real world.
// Shelf → workbench of one piece (?p=rook&v=design|check|print|save|ask) →
// the whole set (?v=set).
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PRINT_COURSE, PRINT_WORLD_ID } from "../../../../content/print/units";
import { NAME_MAX, STUDIO_PIECES } from "../../../../engine/print/design";
import { sfx } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import type { PieceName } from "../../../../engine/print/types";
import { pieceOpen } from "../../../../state/print";
import { useGame } from "../../../../state/store";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import { LockedScreen } from "../../../../ui/LockedScreen";
import { PogoWardrobe } from "../../../../ui/tour/Pogo";
import "../../../../ui/tour/tour-base.css";
import { useToast } from "../../path/hooks";
import { Shelf } from "./Shelf";
import "./studio.css";
import "./stations.css";
import { STATIONS, type Station } from "./tools";
import { useDesign } from "./useStudio";
import { WholeSet } from "./WholeSet";
import { Workshop } from "./Workshop";

/** The piece's name in the top bar; a tap opens a line to write on. */
function NameTag({ piece }: { piece: PieceName }) {
  const design = useDesign(piece);
  const studioDesign = useGame((s) => s.studioDesign);
  const [writing, setWriting] = useState<string | null>(null);
  const kind = STUDIO.piece[piece];
  if (writing === null) {
    return (
      <button type="button" className="pl-st-name" aria-label={`${design.name || kind}. ${STUDIO.design.name}`} onClick={() => { tourSfx.pop(); setWriting(design.name); }} data-testid="name">
        <span>{design.name || kind}{design.name && <small>{kind}</small>}</span><Icon name="pencil" size={22} />
      </button>
    );
  }
  const keep = () => {
    studioDesign({ ...design, name: writing.trim() });
    tourSfx.stamp();
    setWriting(null);
  };
  return (
    <form className="pl-st-naming" onSubmit={(event) => { event.preventDefault(); keep(); }}>
      <input
        autoFocus value={writing} maxLength={NAME_MAX} placeholder={STUDIO.design.nameHint} aria-label={STUDIO.design.name} autoComplete="off" spellCheck={false}
        enterKeyHint="done" onChange={(event) => setWriting(event.target.value)} data-testid="name-input"
      />
      <button type="submit" className="tbtn tbtn-go" aria-label={STUDIO.design.nameOk} data-testid="name-ok"><Icon name="check" size={22} mono /></button>
    </form>
  );
}

export default function Studio() {
  const enabled = useGame((s) => Boolean(s.enabledWorlds[PRINT_WORLD_ID]));
  const [params, setParams] = useSearchParams();
  const asked = STUDIO_PIECES.find((piece) => piece === params.get("p")) ?? null;
  const open = useGame((s) => asked !== null && pieceOpen(asked, s.printStudio, s.progress));
  const [toast, say] = useToast(2600);
  const piece = open ? asked : null;
  const view = params.get("v");
  const station: Station = STATIONS.find((name) => name === view) ?? "design";
  const set = !piece && view === "set";

  const go = (next: Record<string, string>) => setParams(next, { replace: true });
  if (!enabled) return <LockedScreen />;

  const home = !piece && !set;
  return (
    <PogoWardrobe course={PRINT_COURSE.id}>
      <div className={`screen tour pl-st ${piece ? "is-bench" : ""}`} data-testid="studio">
        <header className="pl-st-top">
          {home ? (
            <Link to={PRINT_COURSE.path} className="tbtn tbtn-ghost pl-st-back" aria-label={STUDIO.back} onClick={() => sfx.tap()}><Icon name="back" size={22} mono /></Link>
          ) : (
            <button type="button" className="tbtn tbtn-ghost pl-st-back" aria-label={STUDIO.back} onClick={() => { sfx.tap(); go({}); }} data-testid="to-shelf"><Icon name="back" size={22} mono /></button>
          )}
          {piece ? <NameTag key={piece} piece={piece} /> : <h1>{set ? STUDIO.set.title : STUDIO.title}</h1>}
        </header>
        {home && <Shelf onOpen={(next) => go({ p: next })} onSet={() => go({ v: "set" })} onSay={say} />}
        {set && <WholeSet />}
        {piece && <Workshop key={piece} piece={piece} station={station} onGo={(next) => go({ p: piece, v: next })} onSet={() => go({ v: "set" })} onSay={say} />}
        {toast && <div key={toast.id} className="pl-st-toast" role="status">{toast.text}</div>}
      </div>
    </PogoWardrobe>
  );
}
