// print-stack — build the thing from its slices, bottom first, like a printer.
// The finished model turns on the left; every card he taps (or drags over)
// drops onto his own pile with a clack.
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { stackVerdict } from "../../../../engine/print/judge";
import type { Solid, StackPayload } from "../../../../engine/print/types";
import { voxKey } from "../../../../engine/print/vox";
import { SPACE } from "../../../../strings/print/space";
import { flatSound } from "../art2d/flatSound";
import { solvedNow } from "../art2d/useFlat";
import { useDraft, useTimers, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import type { PrintViewHandle } from "../three/api";
import { PrintCanvas } from "../three/PrintCanvas";
import { usePartsDrag } from "./partsDrag";
import { IsoVox } from "./spaceIso";
import { blocks, CELL, roomFor, spacePlastic, useView } from "./spaceView";
import { StackCards } from "./StackCards";
import "../art2d/flat.css";
import "./space.css";
import "./stack.css";

const S = SPACE.stack;
const DROP_MS = 230;

function helpLine(done: number, all: number, solved: boolean): string {
  if (solved) return S.solved;
  if (done === all) return S.full;
  return done === 0 ? S.first : S.next(done + 1, all);
}

/** Keeps the 3D pile equal to `pile`: new slices fall into place, taken ones go. */
function usePile(view: PrintViewHandle | null, payload: StackPayload, pile: string[], color: string) {
  const shown = useRef<{ view: PrintViewHandle | null; ids: string[] }>({ view: null, ids: [] });
  useEffect(() => {
    if (!view) return;
    const before = shown.current.view === view ? shown.current.ids : [];
    shown.current = { view, ids: pile };
    const { w, d } = payload.vox;
    for (let z = pile.length; z < before.length; z++) view.removeModel(`s${z}`);
    pile.forEach((id, z) => {
      if (before[z] === id) return;
      const cells = payload.cards.find((card) => card.id === id)?.cells ?? "";
      const solids: Solid[] = blocks({ w, d, h: 1, cells });
      const fresh = z === pile.length - 1;
      view.setModel(`s${z}`, solids, { color, at: [0, 0, z * CELL + (fresh ? CELL * 1.6 : 0)] });
      if (fresh) void view.moveModel(`s${z}`, [0, 0, z * CELL], DROP_MS);
    });
  }, [view, payload, pile, color]);
}

export function StackWidget({ payload, question, disabled, onDraft }: WidgetProps<StackPayload>) {
  const { vox, cards } = payload;
  const [goalView, setGoalView] = useView();
  const [view, setView] = useView();
  const [pile, setPile] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const pressed = useRef({ x: 0, y: 0 });
  const later = useTimers();
  const plastic = useMemo(() => spacePlastic(voxKey(vox)), [vox]);
  const options = useMemo(() => ({ frame: roomFor(vox), focus: vox.h * CELL * 0.44 }), [vox]);
  const goalOptions = useMemo(() => ({ ...options, spin: true }), [options]);
  const full = pile.length === vox.h;
  const draft = full ? stackVerdict(payload, pile) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  useEffect(() => goalView?.setModel("goal", blocks(vox), { color: plastic[0] }), [goalView, vox, plastic]);
  usePile(view, payload, pile, plastic[0]);
  useEffect(() => {
    if (!solved || !view) return;
    // The slices melt into one thing.
    for (let z = 0; z < vox.h; z++) view.removeModel(`s${z}`);
    view.setModel("whole", blocks(vox), { color: plastic[0] });
    view.hop("whole");
    view.celebrate();
    goalView?.hop("goal");
    later(flatSound.done, 250);
  }, [solved, view, goalView, vox, plastic, later]);

  const add = (id: string) => {
    if (disabled || pile.includes(id)) return;
    if (full) {
      flatSound.nudge();
      return;
    }
    flatSound.pop();
    later(flatSound.clunk, DROP_MS - 40);
    setPile([...pile, id]);
  };
  const undo = () => {
    if (disabled || !pile.length) return;
    flatSound.unbead();
    setPile(pile.slice(0, -1));
  };
  const drag = usePartsDrag(root, add, !disabled);
  const tapCard = (id: string) => {
    if (drag.wasDrag()) return;
    if (!pile.includes(id)) add(id);
    else if (pile[pile.length - 1] === id) undo();
    else flatSound.nudge();
  };
  /** A press on the pile that does not travel takes the top slice back. */
  const press = {
    onPointerDown: (e: PointerEvent) => { pressed.current = { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e: PointerEvent) => {
      const box = e.currentTarget.getBoundingClientRect();
      const still = Math.hypot(e.clientX - pressed.current.x, e.clientY - pressed.current.y) < 8;
      if (still && Math.abs((e.clientX - box.left) / box.width - 0.5) < 0.36) undo();
    },
  };
  return (
    <div ref={root} className={`pl pl-flat pl-space pl-stack ${solved ? "is-won" : ""}`} data-testid="print-stack">
      <div className="pl-space-in">
        <div className="pl-stack-views">
          <div className="pl-stage pl-stack-goal">
            <PrintCanvas options={goalOptions} onReady={setGoalView} label={S.goal} />
            <span className="pl-stack-tag">{S.goal}</span>
          </div>
          <div className="pl-stage pl-stack-mine" data-spot="pile">
            <div className="pl-stack-press" {...press}><PrintCanvas options={options} onReady={setView} label={S.mine} testId="pl-pile" /></div>
            <span className="pl-stack-tag">{S.mine}</span>
            <ol className="pl-stack-steps" aria-hidden="true">
              {Array.from({ length: vox.h }, (_, z) => <li key={z} className={z < pile.length ? "is-on" : ""} />)}
            </ol>
            <button type="button" className="pl-stack-undo" onClick={undo} disabled={disabled || !pile.length} aria-label={S.undo} data-testid="pl-undo">
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                <path d="M9 5 4.5 9.5 9 14M5 9.5h9a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
        <div className="pl-stack-side">
          <p className="pl-help" aria-live="polite">{helpLine(pile.length, vox.h, solved)}</p>
          <StackCards w={vox.w} d={vox.d} cards={cards} pile={pile} plastic={plastic} disabled={disabled} label={S.card} onTap={tapCard} onGrab={drag.start} />
        </div>
      </div>
    </div>
  );
}

/** The model comes apart into its slices and goes together again, bottom first. */
export function StackTeach({ payload }: PrintTeachProps<StackPayload>) {
  const { vox } = payload;
  return (
    <div className="pl-teach pl-stack-teach">
      <IsoVox vox={vox} plastic={spacePlastic(voxKey(vox))} layerClass="pl-stack-layer" room={1.4} />
      <div className="pl-teach-side"><p className="pl-teach-say">{payload.explain}</p></div>
    </div>
  );
}
