// "My Chess Set" (/print/studio): the bridge from the game to the real world.
// Shelf → workbench of one piece (?p=rook&v=design|check|print|save|ask) →
// the whole set (?v=set) · the Toy Box (?v=toys) → one toy (?t=robot&v=…).
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PRINT_COURSE, PRINT_WORLD_ID } from "../../../../content/print/units";
import { NAME_MAX, STUDIO_PIECES } from "../../../../engine/print/design";
import { sfx } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import { TOYS, type ToyId } from "../../../../engine/print/toys";
import type { PieceName } from "../../../../engine/print/types";
import { pieceOpen, toyOpen } from "../../../../state/print";
import { useGame } from "../../../../state/store";
import { STUDIO } from "../../../../strings/print/studio";
import { TOY_WORDS } from "../../../../strings/print/toys";
import { Icon } from "../../../../ui/icons/Icon";
import { LockedScreen } from "../../../../ui/LockedScreen";
import { PogoWardrobe } from "../../../../ui/tour/Pogo";
import "../../../../ui/tour/tour-base.css";
import { useToast } from "../../path/hooks";
import { Shelf } from "./Shelf";
import "./studio.css";
import "./stations.css";
import { STATIONS, type Station } from "./tools";
import { ToyBench } from "./toys/ToyBench";
import { ToyDoors, ToyShelf } from "./toys/ToyShelf";
import { useToy } from "./toys/useToys";
import "./toys/toys.css";
import { useDesign } from "./useStudio";
import { WholeSet } from "./WholeSet";
import { Workshop } from "./Workshop";

/** The piece's name in the top bar; a tap opens a line to write on. */
function NameTag({ name, kind, onName }: { name: string; kind: string; onName: (name: string) => void }) {
  const [writing, setWriting] = useState<string | null>(null);
  if (writing === null) {
    return (
      <button type="button" className="pl-st-name" aria-label={`${name || kind}. ${STUDIO.design.name}`} onClick={() => { tourSfx.pop(); setWriting(name); }} data-testid="name">
        <span>{name || kind}{name && <small>{kind}</small>}</span><Icon name="pencil" size={22} />
      </button>
    );
  }
  const keep = () => {
    onName(writing.trim());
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

function PieceTag({ piece }: { piece: PieceName }) {
  const design = useDesign(piece);
  const studioDesign = useGame((s) => s.studioDesign);
  return <NameTag name={design.name} kind={STUDIO.piece[piece]} onName={(name) => studioDesign({ ...design, name })} />;
}

function ToyName({ toy }: { toy: ToyId }) {
  const design = useToy(toy);
  const toyDesign = useGame((s) => s.toyDesign);
  return <NameTag name={design.name} kind={TOY_WORDS.toy[toy]} onName={(name) => toyDesign({ ...design, name })} />;
}

type Go = (next: Record<string, string>) => void;

function Top({ piece, toy, view, onGo }: { piece: PieceName | null; toy: ToyId | null; view: "set" | "toys" | null; onGo: Go }) {
  const titles = { set: STUDIO.set.title, toys: TOY_WORDS.title };
  return (
    <header className="pl-st-top">
      {piece || toy || view ? (
        <button type="button" className="tbtn tbtn-ghost pl-st-back" aria-label={STUDIO.back} onClick={() => { sfx.tap(); onGo(toy ? { v: "toys" } : {}); }} data-testid="to-shelf"><Icon name="back" size={22} mono /></button>
      ) : (
        <Link to={PRINT_COURSE.path} className="tbtn tbtn-ghost pl-st-back" aria-label={STUDIO.back} onClick={() => sfx.tap()}><Icon name="back" size={22} mono /></Link>
      )}
      {piece && <PieceTag key={piece} piece={piece} />}
      {toy && <ToyName key={toy} toy={toy} />}
      {!piece && !toy && <h1>{view ? titles[view] : STUDIO.title}</h1>}
    </header>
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
  const askedToy = TOYS.find((id) => id === params.get("t")) ?? null;
  const toyIsOpen = useGame((s) => askedToy !== null && toyOpen(askedToy, s.printStudio, s.progress));
  const toy = !piece && toyIsOpen ? askedToy : null;
  const page = !piece && !toy && (view === "set" || view === "toys") ? view : null;

  const go: Go = (next) => setParams(next, { replace: true });
  if (!enabled) return <LockedScreen />;

  const home = !piece && !toy && !page;
  return (
    <PogoWardrobe course={PRINT_COURSE.id}>
      <div className={`screen tour pl-st ${piece || toy ? "is-bench" : ""}`} data-testid="studio">
        <Top piece={piece} toy={toy} view={page} onGo={go} />
        {home && (
          <Shelf onOpen={(next) => go({ p: next })} onSet={() => go({ v: "set" })} onSay={say}>
            <ToyDoors onMagic={() => go({ t: "magic" })} onToys={() => go({ v: "toys" })} />
          </Shelf>
        )}
        {page === "set" && <WholeSet />}
        {page === "toys" && <ToyShelf onOpen={(next) => go({ t: next })} onSay={say} />}
        {toy && <ToyBench key={toy} toy={toy} station={station} onGo={(next) => go({ t: toy, v: next })} />}
        {piece && <Workshop key={piece} piece={piece} station={station} onGo={(next) => go({ p: piece, v: next })} onSet={() => go({ v: "set" })} onSay={say} />}
        {toast && <div key={toast.id} className="pl-st-toast" role="status">{toast.text}</div>}
      </div>
    </PogoWardrobe>
  );
}
