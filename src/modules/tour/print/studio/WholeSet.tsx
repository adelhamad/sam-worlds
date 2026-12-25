// "The whole set": how many of each piece a real game needs, one file per kind.
import { useState } from "react";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import type { StudioDesign } from "../../../../engine/print/design";
import { SET_COUNT } from "../../../../engine/print/design";
import { useGame } from "../../../../state/store";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import { DrawnPiece } from "./Drawn";
import { GrownUpGate } from "./SaveStation";
import { saveStl } from "./stlFile";
import { useShelf } from "./useStudio";

const S = STUDIO.set;

export function WholeSet() {
  const shelf = useShelf();
  const studioSaved = useGame((s) => s.studioSaved);
  const [note, setNote] = useState<string | null>(null);
  const open = shelf.filter((item) => item.open);

  const save = async (designs: StudioDesign[]) => {
    unlockAudio();
    const how = await saveStl(designs);
    if (how === "stopped") return;
    if (how === "none") {
      setNote(STUDIO.save.noFile);
      return;
    }
    designs.forEach((design) => studioSaved(design.piece));
    tourSfx.stamp();
    setNote(how === "shared" ? STUDIO.save.shared : STUDIO.save.saved);
  };

  return (
    <GrownUpGate>
      <section className="pl-st-paper pl-st-set">
        <p className="pl-st-why">{S.why}</p>
        <ul className="pl-st-kinds">
          {shelf.map(({ piece, design, open: unlocked, printed }) => (
            <li key={piece} className={unlocked ? "" : "is-locked"}>
              <span className="pl-st-times">{S.times(SET_COUNT[piece])}</span>
              <DrawnPiece design={design} shadow={!unlocked} />
              <b>{S.many(piece, SET_COUNT[piece])}</b>
              {printed && <Icon name="flag" size={24} />}
              <button type="button" className="tbtn" disabled={!unlocked} aria-label={S.save(piece)} onClick={() => void save([design])} data-testid={`set-save-${piece}`}>
                <Icon name={unlocked ? "arrow-down" : "lock"} size={22} mono={unlocked} />
              </button>
            </li>
          ))}
        </ul>
        <p className="pl-st-help" role="status">{note ?? S.note}</p>
        {open.length < shelf.length && <p className="pl-st-help">{S.more(shelf.length - open.length)}</p>}
        {open.length > 1 && <button type="button" className="tbtn tbtn-go" onClick={() => void save(open.map((item) => item.design))} data-testid="set-save-all"><Icon name="cube" size={26} />{S.all}</button>}
      </section>
    </GrownUpGate>
  );
}
