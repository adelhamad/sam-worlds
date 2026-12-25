// print-turn — tip the model over its edges until (almost) nothing hangs in
// the air: the way a thing lies on the plate decides how well it prints.
import { useEffect, useMemo } from "react";
import { turnVerdict } from "../../../../engine/print/judge";
import type { Tumble, TurnPayload } from "../../../../engine/print/types";
import { drooping, tumble, voxKey } from "../../../../engine/print/vox";
import { SPACE } from "../../../../strings/print/space";
import { flatSound } from "../art2d/flatSound";
import { solvedNow } from "../art2d/useFlat";
import { useDraft, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { PrintCanvas } from "../three/PrintCanvas";
import { IsoVox } from "./spaceIso";
import { CELL, COOL, roomFor, spacePlastic, useLookBack, useView } from "./spaceView";
import { AgainGlyph, AirCount, TipArrow } from "./TurnArt";
import { MODEL, useTips } from "./turnMove";
import "../art2d/flat.css";
import "./space.css";
import "./turn.css";

const S = SPACE.turn;
/** In the corners where each tip leads on screen. */
const WAYS: Tumble[] = ["left", "back", "front", "right"];

function helpLine(solved: boolean, best: number, showDroop: boolean): string {
  if (solved) return best === 0 ? S.none : S.few;
  return showDroop ? S.help : S.judge;
}

export function TurnWidget({ payload, question, disabled, onDraft }: WidgetProps<TurnPayload>) {
  const { vox, best, showDroop } = payload;
  const [view, setView] = useView();
  const plastic = useMemo(() => spacePlastic(voxKey(vox), COOL), [vox]);
  const options = useMemo(() => ({ frame: roomFor(vox), focus: Math.max(vox.w, vox.d, vox.h) * CELL * 0.4 }), [vox]);
  const { hands, back } = useLookBack(view, "hero");
  // Decided by the props alone: what he has done so far comes back from the hook.
  const { ways, lies, tip, again, landing } = useTips(view, vox, plastic[0], showDroop, disabled);
  const draft = ways.length ? turnVerdict(payload, ways) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  useEffect(() => {
    if (!solved || !view) return;
    const print = async () => {
      await landing.current;
      const tall = lies.h * CELL;
      view.setCut(0);
      void view.setNozzle([0, 0, 1]);
      flatSound.motor(1.7);
      await view.printTo(tall, 1700);
      await view.setNozzle([0, 0, tall + 14], 240);
      void view.setNozzle(null);
      view.setCut(null);
      view.hop(MODEL);
      view.celebrate();
      flatSound.done();
    };
    void print();
    // Runs once, when the answer is accepted; `lies` only settles before that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved, view]);

  const press = (way: Tumble) => {
    back();
    flatSound.pop();
    tip(way);
  };
  return (
    <div className={`pl pl-flat pl-space pl-turn ${solved ? "is-won" : ""}`} data-testid="print-turn">
      <div className="pl-space-in">
        <div className="pl-stage" {...hands}>
          <PrintCanvas options={options} onReady={setView} label={SPACE.view} />
          {!solved && WAYS.map((way) => (
            <button key={way} type="button" className={`pl-turn-tip is-${way}`} data-testid={`pl-tip-${way}`} aria-label={S.ways[way]} disabled={disabled} onClick={() => press(way)}>
              <TipArrow way={way} />
            </button>
          ))}
        </div>
        <div className="pl-turn-side">
          <p className="pl-help" aria-live="polite">{helpLine(solved, best, showDroop)}</p>
          <div className="pl-turn-row">
            {(showDroop || solved) && <AirCount count={drooping(lies).length} />}
            <button type="button" className="tbtn tbtn-ghost pl-turn-again" disabled={disabled || !ways.length} onClick={() => { flatSound.unbead(); again(); }} data-testid="pl-again"><AgainGlyph /> {S.again}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** As it lay, on its posts; the tips; and as it prints well, growing layer by layer. */
export function TurnTeach({ payload }: PrintTeachProps<TurnPayload>) {
  const { vox, best, solution } = payload;
  const plastic = spacePlastic(voxKey(vox), COOL);
  return (
    <div className="pl-teach pl-turn-teach">
      <div className="pl-turn-pair">
        <figure className="pl-space-fig">
          <IsoVox vox={vox} plastic={plastic} warn posts />
          <figcaption className="is-almost">{S.before}</figcaption>
        </figure>
        <span className="pl-turn-steps">{solution.map((way, i) => <TipArrow key={i} way={way} />)}</span>
        <figure className="pl-space-fig">
          <IsoVox vox={solution.reduce(tumble, vox)} plastic={plastic} warn posts={best > 0} layerClass="pl-turn-layer" />
          <figcaption className="is-yes">{best > 0 ? S.afterFew : S.after}</figcaption>
        </figure>
      </div>
      <p className="pl-teach-say">{payload.explain}</p>
    </div>
  );
}
