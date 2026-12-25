// print-fix — the AI is sure its model is perfect. He checks it against the
// request, part by part and with the rulers, and then says exactly what must
// change: "Make the [neck] [thicker]". Right: the model mends itself.
import { useCallback, useEffect, useMemo, useState } from "react";
import { fixAnswer, FLAW_FIX } from "../../../../engine/print/judge";
import { pieceSize, pieceSolids } from "../../../../engine/print/pieces";
import type { FixPayload } from "../../../../engine/print/types";
import { DESIGN } from "../../../../strings/print/design";
import { flatSound } from "../art2d/flatSound";
import { Helper, type HelperMood } from "../art2d/Helper";
import { solvedNow, useLoop } from "../art2d/useFlat";
import { PLASTIC, type PrintViewHandle } from "../three/api";
import { reducedMotion, useDraft, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { TallRuler, WideRuler } from "./DesignInk";
import { PartFrame, PieceFigure } from "./DesignPiece";
import { DesignStage, type StageDrawing } from "./DesignStage";
import { between, partSpan, TONES } from "./designShape";
import "../art2d/flat.css";
import "./design.css";
import "./fix.css";

const S = DESIGN.fix;
const LOOK = { color: PLASTIC.coral };
const MEND_MS = 900;
const FRAMES = 18;

const upTo = (mm: number, step: number) => Math.ceil(mm / step) * step;

/** Room for the biggest thing the AI could have made of this request, whatever it did: the picture gives nothing away. */
function sizes({ wish }: FixPayload) {
  const [tall, wide] = [upTo(wish.tall * 1.4, 10), upTo(wish.wide * 1.5, 10)];
  const [left, right] = [(wish.wide * 1.5) / 2 + 13, wide - wish.wide / 2 + 4];
  return { tall, wide, shift: (left - right) / 2, half: (left + right) / 2 + 1, low: -16, high: tall + 5, ruler: -(wish.wide * 1.5) / 2 - 2 };
}

/** The mistake melts away; a loose head drops down first. */
async function mend(view: PrintViewHandle, payload: FixPayload, at: [number, number, number]): Promise<void> {
  const { wish, flaw, gotHead } = payload;
  const look = { ...LOOK, at };
  const [sick, well] = [pieceSolids(wish, { flaw, gotHead }), pieceSolids(wish)];
  if (flaw === "floating" && !reducedMotion()) {
    view.setModel("ai", sick.slice(0, 1), look);
    view.setModel("head", sick.slice(1), look);
    await view.moveModel("head", [at[0], at[1], -Math.max(3, wish.tall * 0.13)], 420);
    flatSound.clunk();
    view.removeModel("head");
  } else if (!reducedMotion()) {
    for (let i = 1; i < FRAMES; i++) {
      const t = i / FRAMES;
      view.setModel("ai", between(sick, well, t * t * (3 - 2 * t)), look);
      await new Promise((next) => { window.setTimeout(next, MEND_MS / FRAMES); });
    }
  }
  view.setModel("ai", well, look);
  view.hop("ai");
  view.celebrate();
  flatSound.done();
}

export function FixWidget({ payload, question, disabled, onDraft }: WidgetProps<FixPayload>) {
  const { wish, flaw, gotHead, parts, changes } = payload;
  const [part, setPart] = useState<string | null>(null);
  const [change, setChange] = useState<string | null>(null);
  const [view, setView] = useState<PrintViewHandle | null>(null);
  const draft = part && change ? fixAnswer(part, change) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);
  const room = useMemo(() => sizes(payload), [payload]);
  const size = pieceSize(wish, solved ? undefined : { flaw, gotHead });

  const ready = useCallback((next: PrintViewHandle) => {
    next.setModel("ai", pieceSolids(wish, { flaw, gotHead }), { ...LOOK, at: [room.shift, 0, 0] });
    setView(next);
  }, [wish, flaw, gotHead, room]);
  useEffect(() => {
    if (solved && view) void mend(view, payload, [room.shift, 0, 0]);
  }, [solved, view, payload, room]);

  const pickPart = (id: string) => {
    if (disabled || !parts.includes(id)) return;
    flatSound.pop();
    setPart(id);
  };
  const pickChange = (id: string) => {
    flatSound.pop();
    setChange(id);
  };
  /** Where the parts are in what the AI made (it may be taller or wider than asked). */
  const made = { ...wish, tall: size.tall };
  const tapped = (up: number) => {
    const hit = ["base", "neck", "head"].find((id) => up <= partSpan(made, id)[1] + 0.5);
    if (hit && up > -2) pickPart(hit);
  };

  const rulers: StageDrawing = (at) => {
    const b = size.wide / 2;
    const span = part && !solved ? partSpan(made, part) : null;
    const [[x0, y1], [x1, y0]] = [at(room.shift - b - 1.5, (span?.[1] ?? 0) + 1), at(room.shift + b + 1.5, (span?.[0] ?? 0) - 1.5)];
    return (
      <>
        <TallRuler at={at} x={room.shift + room.ruler} max={room.tall} mark={size.tall} level={room.shift} />
        <WideRuler at={at} from={room.shift - b} max={room.wide} mark={size.wide} />
        {span && <rect className="pl-fix-frame" x={x0} y={y1} width={x1 - x0} height={y0 - y1} rx="10" />}
      </>
    );
  };

  const changeWords = (id: string) => S.changes[id]?.(wish.piece) ?? id;
  let mood: HelperMood = part || change ? "listen" : "proud";
  if (solved) mood = "happy";
  let says: string = part || change ? S.hmm : S.proud;
  if (solved) says = S.done;
  return (
    <div className={`pl pl-flat pl-fix ${solved ? "is-won" : ""}`} data-testid="print-fix">
      <div className="pl-fix-in">
        <div className="pl-fix-card"><span>{S.asked}</span><p>{DESIGN.request(wish)}</p></div>
        <div className="pl-fix-look pl-d-view">
          <DesignStage room={room} over={rulers} onReady={ready} onTap={tapped} label={S.model} />
          <div className="pl-fix-helper"><p aria-live="polite">{says}</p><Helper mood={mood} size="var(--helper)" /></div>
        </div>
        <div className="pl-fix-desk">
          <p className="pl-fix-say"><span>{S.make}</span> <b className={part ? "is-full" : ""}>{part ? S.parts[part] : "?"}</b> <b className={change ? "is-full" : ""}>{change ? changeWords(change) : "?"}</b></p>
          <div className="pl-fix-chips">
            {parts.map((id) => (
              <button key={id} type="button" disabled={disabled} data-testid={`pl-part-${id}`} aria-pressed={part === id} className={`ttile ${part === id ? "is-selected" : ""}`} onClick={() => pickPart(id)}>{S.parts[id]}</button>
            ))}
          </div>
          <div className="pl-fix-chips is-change">
            {changes.map((id) => (
              <button key={id} type="button" disabled={disabled} data-testid={`pl-change-${id}`} aria-pressed={change === id} className={`ttile ${change === id ? "is-selected" : ""}`} onClick={() => pickChange(id)}>{changeWords(id)}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** What the AI made and what was asked for, with the part that differs in a frame. */
export function FixTeach({ payload }: PrintTeachProps<FixPayload>) {
  const { wish, flaw, gotHead, explain } = payload;
  const { part, change } = FLAW_FIX[flaw];
  const size = pieceSize(wish, { flaw, gotHead });
  const lit = useLoop(2, 900, 1) === 1;
  const high = size.tall + 3;
  const half = size.wide / 2;
  const frame = (tall: number, wide: number) => (lit ? <PartFrame half={wide / 2} span={partSpan({ ...wish, tall }, part)} /> : null);
  const isTall = flaw === "too-tall";
  return (
    <div className="pl-teach pl-d-pair">
      <figure><PieceFigure solids={pieceSolids(wish, { flaw, gotHead })} tone={TONES.mine} high={high} half={half} tall={isTall ? size.tall : undefined}>{frame(size.tall, size.wide)}</PieceFigure><figcaption>{S.before}</figcaption></figure>
      <figure><PieceFigure solids={pieceSolids(wish)} tone={TONES.goal} high={high} half={half} tall={isTall ? wish.tall : undefined}>{frame(wish.tall, wish.wide)}</PieceFigure><figcaption>{S.after}</figcaption></figure>
      <div className="pl-teach-side">
        <p className="pl-teach-say"><b>{S.make} {S.parts[part]} {S.changes[change](wish.piece)}.</b></p>
        <p className="pl-teach-say">{explain}</p>
      </div>
    </div>
  );
}
