// print-slice — slide the cutting sheet up and down the model until the cut
// face looks like the target picture. What was above the sheet floats over it
// as clear glass, so the inside is always open to the eye.
import { useEffect, useMemo, useState } from "react";
import { sliceLayers, sliceVerdict } from "../../../../engine/print/judge";
import { profilePiece } from "../../../../engine/print/pieces";
import type { SlicePayload, Solid } from "../../../../engine/print/types";
import { sliceAt, voxKey } from "../../../../engine/print/vox";
import { SPACE } from "../../../../strings/print/space";
import { flatSound } from "../art2d/flatSound";
import { solvedNow } from "../art2d/useFlat";
import { useDraft, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { PrintCanvas } from "../three/PrintCanvas";
import { SliceLesson } from "./SliceLesson";
import { SlicePic } from "./SlicePics";
import { SliceSlider } from "./SliceSlider";
import { blocks, CELL, roomFor, spacePlastic, useView } from "./spaceView";
import "../art2d/flat.css";
import "./space.css";
import "./slice.css";

const S = SPACE.slice;
/** How far the cut-off part floats up, mm. */
const LIFT = CELL * 0.9;
type Model = SlicePayload["model"];

const slicePlastic = (model: Model) => spacePlastic(model.kind === "vox" ? voxKey(model.vox) : model.radii.join(), [0, 1, 2, 3, 5]);
const solidsOf = (model: Model): Solid[] => (model.kind === "vox" ? blocks(model.vox) : profilePiece(model.radii, CELL));

/** Only the layers above `layer`, standing on 0. */
function above(model: Model, layer: number): Solid[] {
  if (layer >= sliceLayers(model) - 1) return [];
  if (model.kind === "round") return profilePiece(model.radii.slice(layer + 1), CELL);
  const { w, d, h } = model.vox;
  const cells = Array.from({ length: h - layer - 1 }, (_, i) => sliceAt(model.vox, layer + 1 + i)).join("");
  return blocks({ w, d, h: h - layer - 1, cells });
}

function viewOf(model: Model) {
  const h = sliceLayers(model);
  const wide = model.kind === "round" ? Math.max(...model.radii) * 2 : 0;
  const { w, d } = model.kind === "vox" ? model.vox : { w: wide * 0.8, d: wide * 0.8 };
  return { frame: roomFor({ w, d, h: h + 0.6 }), focus: (h * CELL + LIFT) * 0.46 };
}

export function SliceWidget({ payload, question, disabled, onDraft }: WidgetProps<SlicePayload>) {
  const { model, target } = payload;
  const [view, setView] = useView();
  const [layer, setLayer] = useState(0);
  const [moved, setMoved] = useState(false);
  const plastic = useMemo(() => slicePlastic(model), [model]);
  const options = useMemo(() => viewOf(model), [model]);
  const layers = sliceLayers(model);
  const draft = moved ? sliceVerdict(payload, layer) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  useEffect(() => view?.setModel("model", solidsOf(model), { color: plastic[0] }), [view, model, plastic]);
  useEffect(() => {
    if (!view || solved) return;
    // Through the middle of the layer, where a round piece has its true width.
    const cut = (layer + 0.5) * CELL;
    view.setCut(cut);
    view.setPlane(cut);
    const rest = above(model, layer);
    if (rest.length) view.setModel("rest", rest, { ghost: true, color: plastic[2], at: [0, 0, (layer + 1) * CELL + LIFT] });
    else view.removeModel("rest");
  }, [view, model, plastic, layer, solved]);
  useEffect(() => {
    if (!solved || !view) return;
    const tall = layers * CELL;
    const print = async () => {
      view.setPlane(null);
      view.removeModel("rest");
      void view.setNozzle([0, 0, (layer + 0.5) * CELL + 1]);
      flatSound.motor(1.2);
      await view.printTo(tall, 1200);
      await view.setNozzle([0, 0, tall + 14], 260);
      void view.setNozzle(null);
      view.setCut(null);
      view.hop("model");
      view.celebrate();
      flatSound.done();
    };
    void print();
    // `layer` cannot change any more once it is solved.
  }, [solved, view, layers, layer]);

  const cutAt = (next: number) => {
    if (disabled) return;
    setMoved(true);
    if (next === layer) return;
    flatSound.knob();
    setLayer(next);
  };
  return (
    <div className={`pl pl-flat pl-space pl-slice ${solved ? "is-won" : ""}`} data-testid="print-slice">
      <div className="pl-space-in">
        <div className="pl-slice-main">
          <div className="pl-stage"><PrintCanvas options={options} onReady={setView} label={SPACE.view} /></div>
          <SliceSlider layers={layers} layer={layer} disabled={disabled} onLayer={cutAt} />
        </div>
        <div className="pl-slice-side">
          <div className="pl-slice-pics">
            <figure className="is-target" data-testid="pl-target">
              <figcaption>{S.target}</figcaption>
              <SlicePic model={model} layer={target} plastic={plastic} />
            </figure>
            <figure data-testid="pl-now">
              <figcaption>{S.now}</figcaption>
              <SlicePic model={model} layer={layer} plastic={plastic} />
            </figure>
          </div>
          <p className="pl-help" aria-live="polite">{solved ? S.solved : S.help}</p>
        </div>
      </div>
    </div>
  );
}

/** The cut climbs through the layers with its picture beside it, and rests where the two look the same. */
export function SliceTeach({ payload }: PrintTeachProps<SlicePayload>) {
  return (
    <div className="pl-teach pl-slice-teach">
      <SliceLesson payload={payload} plastic={slicePlastic(payload.model)} />
      <p className="pl-teach-say">{payload.explain}</p>
    </div>
  );
}
