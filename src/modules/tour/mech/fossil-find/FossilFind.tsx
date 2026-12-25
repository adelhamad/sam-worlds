// fossil-find — bones hide under the sand, the numbers count them. Exercise (tap
// or paint the bone squares), Teach (the solved grid, first helpful line lit)
// and Demo (a 3x3 that digs itself up, or lets the child dig).
import type { CSSProperties } from "react";
import { digAnswer, firstStep, type FossilFindPayload } from "../../../../engine/mech/fossil-find";
import { deduce } from "../../../../engine/mech/fossil-find/logic";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { FOSSILFIND } from "../../../../strings/mech/fossil-find";
import { useDraft } from "../../exercises/shared";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";
import { DigBoard, Glow, Rail } from "./DigBoard";
import { BonePiece, Pebble } from "./FossilArt";
import { boneCount, boneTotal, joinsOf, startMarks, useMarks, type Mark } from "./marks";
import { DEMO, useDigDemo } from "./useDigDemo";
import "./fossil-find.css";

const markSound = (mark: Mark) => [fossilSfx.brush, fossilSfx.scoop, fossilSfx.notch][mark]();

export function FossilFindExercise({ payload, disabled, onDraft }: MechExerciseProps<FossilFindPayload>) {
  const { marks, latest, put } = useMarks(payload);
  // CHECK wakes up when as many bones are marked as the numbers ask for in all.
  const ready = boneCount(marks) === boneTotal(payload);
  useDraft(onDraft, ready ? digAnswer(payload.n, (cell) => marks[cell] === 1) : null);
  const mark = (cell: number, next: Mark) => {
    put(cell, next);
    markSound(next);
  };
  return (
    <div className="fossil-find is-play">
      <DigBoard clues={payload} marks={marks} disabled={disabled} read={(cell) => latest.current[cell]} onMark={mark} />
      <p className="fossil-find-key" aria-hidden="true">
        <span><BonePiece joins={{ up: false, right: false, down: false, left: false }} />{FOSSILFIND.tapOnce}</span>
        <span><Pebble />{FOSSILFIND.tapTwice}</span>
      </p>
    </div>
  );
}

export function FossilFindTeach({ payload }: MechTeachProps<FossilFindPayload>) {
  const { n } = payload;
  const { known, steps } = deduce(payload);
  const first = firstStep(payload);
  // Squares appear in the order the thinking finds them, the first line first.
  const order = [first, ...steps.filter((step) => step !== first)];
  const marks = known.map((bone): Mark => (bone === 1 ? 1 : 2));
  const start = startMarks(payload);
  const when = (cell: number) => {
    const step = order.findIndex(({ cells }) => cells.includes(cell));
    if (step < 0) return 0;
    const turn = step > 0 ? 1.6 + step * 0.22 : 0.7;
    return turn + order[step].cells.indexOf(cell) * 0.1;
  };
  return (
    <div className="fossil-find-board is-teach" style={{ "--n": n } as CSSProperties}>
      <Rail clues={payload} marks={start} side="top" glow={first.line} />
      <Rail clues={payload} marks={start} side="left" glow={first.line} />
      <div className="fossil-find-field">
        {marks.map((mark, cell) => (
          <span key={cell} className="fossil-find-square" style={{ "--wait": `${when(cell).toFixed(2)}s` } as CSSProperties}>
            <span className="fossil-find-sand" />
            {mark === 1 && <span className="fossil-find-show"><BonePiece joins={joinsOf(n, marks, cell)} /></span>}
            {mark === 2 && (first.cells.includes(cell) || start[cell] === 2) && <span className="fossil-find-show is-empty"><Pebble /></span>}
          </span>
        ))}
        <Glow n={n} line={first.line} />
      </div>
    </div>
  );
}

export function FossilFindDemo({ onPlay }: MechDemoProps) {
  const demo = useDigDemo();
  const mark = (cell: number, next: Mark) => {
    demo.mark(cell, next);
    markSound(next);
    if (demo.solved()) fossilSfx.reveal();
    onPlay();
  };
  return (
    <div className="fossil-find is-demo">
      <DigBoard
        clues={DEMO} marks={demo.marks} disabled={false} read={demo.read} onMark={mark} glow={demo.glow}
        className={demo.done ? "is-found" : ""}
      />
      <p key={demo.text} className="fossil-find-say">{demo.text}</p>
    </div>
  );
}
