// print-drive — steer the nozzle to a spot in the air with X, Y and Z. The
// goal is a star with a line down to the plate, or only its three numbers.
import { useEffect, useMemo, useState } from "react";
import { driveAnswer } from "../../../../engine/print/judge";
import type { DrivePayload } from "../../../../engine/print/types";
import { SPACE } from "../../../../strings/print/space";
import { flatSound } from "../art2d/flatSound";
import { solvedNow } from "../art2d/useFlat";
import { useDraft, useTimers, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { PLASTIC } from "../three/api";
import { PrintCanvas } from "../three/PrintCanvas";
import { DrivePad, Numbers } from "./DrivePad";
import { buildGrid, driveView, layRulers, place, showHeights, starSpot, type Spot } from "./driveScene";
import { DriveMap } from "./DriveMap";
import { useLookBack, useView } from "./spaceView";
import "../art2d/flat.css";
import "./space.css";
import "./drive.css";

const S = SPACE.drive;

function AboveGlyph({ above }: { above: boolean }) {
  return (
    <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {above
        ? <path d="M24 6 41 14v20L24 42 7 34V14zM7 14l17 8 17-8M24 22v20" />
        : <><path d="M10 13q14-13 28 0-14 13-28 0z" /><circle cx="24" cy="13" r="2.6" fill="currentColor" /><path d="M24 23v6M6 38l10-6h16l10 6-10 5H16z" /></>}
    </svg>
  );
}

export function DriveWidget({ payload, question, disabled, onDraft }: WidgetProps<DrivePayload>) {
  const { size, start, goal, show } = payload;
  const [view, setView] = useView();
  const [at, setAt] = useState<Spot>(start);
  const [moved, setMoved] = useState(false);
  const [above, setAbove] = useState(false);
  const later = useTimers();
  const options = useMemo(() => driveView(size), [size]);
  const { hands, back } = useLookBack(view, above ? "top" : "hero");
  const draft = moved ? driveAnswer(at) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  useEffect(() => {
    if (!view) return;
    buildGrid(view, size);
    if (show === "star") view.setStar(starSpot(size, goal));
  }, [view, size, show, goal]);
  useEffect(() => {
    if (view) showHeights(view, size, !above);
  }, [view, size, above]);
  useEffect(() => {
    if (!view) return;
    layRulers(view, size, at);
    void view.setNozzle(place(size, at), 210);
  }, [view, size, at]);
  useEffect(() => {
    if (!solved || !view) return;
    const [x, y, z] = place(size, goal);
    view.setStar(null);
    view.setModel("drop", [{ kind: "ball", at: [0, 0, 0], r: 2.6 }], { at: [x, y, z + 0.5], color: PLASTIC.gold, layer: 0 });
    view.celebrate();
    flatSound.bead(6);
    // The nozzle steps up, and the drop does what plastic in the air does: it falls.
    later(() => view.removeModel("rz"), 500);
    later(() => void view.setNozzle([x, y, z + 14], 350), 500);
    later(() => void view.moveModel("drop", [x, y, 2.2], 420), 650);
    later(flatSound.done, 1050);
  }, [solved, view, size, goal, later]);

  const step = (axis: number, by: 1 | -1) => {
    if (disabled) return;
    const next = [...at] as Spot;
    next[axis] = Math.min(size, Math.max(0, next[axis] + by));
    back();
    flatSound.bead(next[0] + next[1] + next[2]);
    setMoved(true);
    setAt(next);
  };
  const lookAbove = () => {
    flatSound.pop();
    setAbove(!above);
    void view?.lookAt(above ? "hero" : "top", 550);
  };
  const help = show === "star" ? S.help : S.helpCode;
  return (
    <div className={`pl pl-flat pl-space pl-drive ${solved ? "is-won" : ""}`} data-testid="print-drive">
      <div className="pl-space-in">
        <div className="pl-stage" {...hands}>
          <PrintCanvas options={options} onReady={setView} label={SPACE.view} />
          <button type="button" className="pl-drive-eye" onClick={lookAbove} aria-label={above ? S.corner : S.above} aria-pressed={above}><AboveGlyph above={above} /></button>
        </div>
        <div className="pl-drive-side">
          <p className="pl-help" aria-live="polite">{solved ? S.solved : help}</p>
          <div className="pl-drive-read">
            {show === "code" && <Numbers at={goal} label={S.goal} strong testId="pl-goal" />}
            <Numbers at={at} label={S.here} testId="pl-here" />
          </div>
          <DrivePad at={at} size={size} above={above} disabled={disabled} onStep={step} />
        </div>
      </div>
    </div>
  );
}

/** One number after the other: along X, back along Y, up along Z — and there is the star. */
export function DriveTeach({ payload }: PrintTeachProps<DrivePayload>) {
  return (
    <div className="pl-teach pl-drive-teach">
      <DriveMap size={payload.size} goal={payload.goal} />
      <p className="pl-teach-say">{payload.explain}</p>
    </div>
  );
}
