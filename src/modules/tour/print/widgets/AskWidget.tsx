// print-ask — an idea only HE can see, a helper that only hears words. He fills
// the gaps of the request; the AI builds exactly what the words say, at once.
// Where a word is missing it guesses, and that looks silly.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { askAnswer } from "../../../../engine/print/judge";
import { pieceSolids } from "../../../../engine/print/pieces";
import type { AskPayload, AskSlot, PieceSpec } from "../../../../engine/print/types";
import { DESIGN } from "../../../../strings/print/design";
import { PogoHead } from "../../../../ui/tour/PogoHead";
import { flatSound } from "../art2d/flatSound";
import { Helper, type HelperMood } from "../art2d/Helper";
import { solvedNow, useLoop } from "../art2d/useFlat";
import { PLASTIC, type PrintViewHandle } from "../three/api";
import { useDraft, useTimers, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { TallRuler, WideRuler } from "./DesignInk";
import { PartFrame, PieceFigure, PieceShape, RingFromTop } from "./DesignPiece";
import { DesignStage, type StageDrawing } from "./DesignStage";
import { buildAsked, neckAt, partSpan, specFrom, TONES, type Choices, type Tone } from "./designShape";
import type { Project, Room } from "./designSight";
import { printAgain } from "./designTwin";
import { usePartsDrag } from "./partsDrag";
import "../art2d/flat.css";
import "./design.css";
import "./ask.css";

const S = DESIGN.ask;
const ORDER: AskSlot[] = ["piece", "tall", "wide", "neck", "base", "notches"];
const RULER = 10;

/** Room for every size on offer, the same for the idea and for what the AI makes. `shift`: the idea makes way for its rulers. */
function roomFor({ slots, wish }: AskPayload): Room & { tall: number; wide: number; shift: number } {
  const most = (slot: AskSlot, own: number) => Math.max(own, ...(slots.find((one) => one.slot === slot)?.options ?? []).map(Number));
  const tall = Math.max(most("tall", wish.tall), slots.some(({ slot }) => slot === "tall") ? 60 : 0);
  const wide = most("wide", wish.wide);
  const [left, right] = [wide / 2 + RULER + 3, wide - wish.wide / 2 + 4];
  return { tall, wide, shift: (left - right) / 2, half: (left + right) / 2 + 1, low: -RULER - 6, high: tall + 5 };
}

/** A small flat picture for words that need one: which neck, which base. */
function chipPicture(slot: AskSlot, value: string): ReactNode {
  if (slot !== "neck" && slot !== "base") return null;
  // Always the same plain pawn: the chip shows the word, not the answer.
  const spec: PieceSpec = { piece: "pawn", tall: 40, wide: 26, neck: "thick", base: "flat", [slot]: value };
  const neck = slot === "neck";
  return (
    <svg className="pl-ask-pic" viewBox={neck ? "-12 -26 24 21" : "-15 -17 30 19"} aria-hidden="true">
      <PieceShape solids={pieceSolids(spec)} tone={TONES.goal} />
      {neck ? <NeckMark at={(x, z) => [x, -z]} spec={spec} cap={2.6} /> : <path d="M-15 0.5H15" stroke="currentColor" strokeWidth="1.4" />}
    </svg>
  );
}

export function AskWidget({ payload, question, disabled, onDraft }: WidgetProps<AskPayload>) {
  const { wish, slots } = payload;
  const [choices, setChoices] = useState<Choices>({});
  const [active, setActive] = useState<AskSlot>(slots[0].slot);
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState<PrintViewHandle | null>(null);
  const later = useTimers();
  const card = useRef<HTMLDivElement>(null);
  const spec = specFrom(payload, choices);
  const full = slots.every(({ slot }) => choices[slot] !== undefined);
  const draft = full ? askAnswer(payload, choices) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  const room = useMemo(() => roomFor(payload), [payload]);
  const built = useMemo(() => buildAsked(payload, choices), [payload, choices]);
  const showWish = useCallback((view: PrintViewHandle) => view.setModel("wish", pieceSolids(wish), { color: PLASTIC.violet, at: [room.shift, 0, 0] }), [wish, room]);
  const first = useRef(true);
  useEffect(() => {
    if (!ai) return;
    ai.setModel("ai", built.solids, { color: PLASTIC.violet });
    if (first.current) {
      first.current = false;
      return;
    }
    ai.setCut(0);
    void ai.printTo(built.tall + 1, 520);
  }, [ai, built]);
  useEffect(() => {
    if (!solved || !ai) return;
    flatSound.motor(1.5);
    void printAgain(ai, "ai", wish.tall + 1, 1500).then(flatSound.done);
  }, [solved, ai, wish]);

  const choose = (slot: AskSlot, value: string) => {
    if (disabled) return;
    const next = { ...choices, [slot]: value };
    flatSound.pop();
    setChoices(next);
    setBusy(true);
    later(() => setBusy(false), 700);
    // On to the next empty gap; when none is left he may look again.
    const gap = slots.find((one) => next[one.slot] === undefined);
    if (gap) setActive(gap.slot);
  };
  const open = (slot: AskSlot) => {
    flatSound.pop();
    setActive(slot);
  };
  const { start, wasDrag } = usePartsDrag(card, (id) => choose(active, id), !disabled);

  const idea: StageDrawing = (at, box) => (
    <>
      <TallRuler at={at} x={room.shift - room.wide / 2 - 2} max={room.tall} mark={active === "tall" ? wish.tall : undefined} level={room.shift} />
      <WideRuler at={at} from={room.shift - wish.wide / 2} max={room.wide} mark={active === "wide" ? wish.wide : undefined} />
      {!solved && <LookHere at={(x, z) => at(x + room.shift, z)} wish={wish} slot={active} />}
      {!solved && active === "notches" && <FromTop box={box} notches={wish.notches ?? 4} tone={TONES.goal} />}
    </>
  );
  const marks = built.guesses.filter(({ slot }) => slot !== "notches" || spec.piece === "rook").map(({ slot, up }) => ({
    slot, up, out: { wide: built.wide / 2 + 6, tall: Math.min(built.wide / 2 + 3, room.half - 5), neck: -(built.wide / 2 + 3) }[slot as string] ?? 0,
  }));
  const guesses: StageDrawing = (at, box) => [...marks.map(({ slot, up, out }) => {
    const [x, y] = at(out, up);
    return (
      <g key={slot} transform={`translate(${x} ${y})`}><g className={`pl-ask-guess ${slot === active ? "is-now" : ""}`}>
        <circle r="13" /><path d="M-4.5-3.5a4.5 4.5 0 1 1 6.5 4q-2 1-2 2.5" /><circle className="is-dot" cy="7.5" r="2.1" />
      </g></g>
    );
  }), active === "notches" && !solved && choices.notches ? <FromTop key="top" box={box} notches={Number(choices.notches)} tone={TONES.goal} /> : null];

  let mood: HelperMood = full ? "idle" : "listen";
  if (busy) mood = "build";
  if (solved) mood = "happy";
  let words: string = full ? S.ready : S.questions[active];
  if (solved) words = S.done;
  const options = slots.find(({ slot }) => slot === active)?.options ?? [];
  return (
    <div className={`pl pl-flat pl-ask ${solved ? "is-won" : ""}`} data-testid="print-ask">
      <div className="pl-ask-in">
        <div className="pl-ask-idea">
          <span className="pl-d-tag">{S.idea}</span>
          <DesignStage room={room} over={idea} onReady={showWish} label={S.idea} />
          <span className="pl-ask-puffs" aria-hidden="true"><i /><i /><PogoHead size={40} /></span>
        </div>
        <div className="pl-ask-made pl-d-view">
          <span className="pl-d-tag">{S.built}</span>
          <DesignStage room={room} over={guesses} onReady={setAi} label={S.built} />
        </div>
        <div ref={card} className="pl-ask-card"><div className="pl-ask-words" data-spot="gap">
          <Request payload={payload} choices={choices} active={disabled ? null : active} disabled={disabled} onOpen={open} />
        </div></div>
        <div className="pl-ask-desk">
          <Helper mood={mood} size="var(--helper)" />
          <div className="pl-ask-say">
            <p aria-live="polite">{words}</p>
            <div className="pl-ask-chips">
              {options.map((value) => (
                <button
                  key={`${active}-${value}`} type="button" disabled={disabled} data-testid={`pl-chip-${active}-${value}`}
                  className={`ttile pl-ask-chip ${choices[active] === value ? "is-selected" : ""}`} aria-pressed={choices[active] === value}
                  onPointerDown={(e) => start(e, value)} onClick={() => { if (!wasDrag()) choose(active, value); }}
                >
                  {chipPicture(active, value)}{DESIGN.detail(active, value)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Points at the part of his idea that the question is about. */
function LookHere({ at, wish, slot }: { at: Project; wish: PieceSpec; slot: AskSlot }) {
  if (slot !== "neck" && slot !== "base") return null;
  const b = wish.wide / 2;
  const [low, high] = partSpan(wish, slot);
  const [[x0, y1], [x1, y0]] = [at(-b - 1.5, high), at(b + 1.5, low - 1.5)];
  return (
    <>
      <rect className="pl-ask-ring" x={x0} y={y1} width={x1 - x0} height={y0 - y1} rx="9" />
      {slot === "neck" && <NeckMark at={at} spec={wish} cap={5} />}
    </>
  );
}

/** A line as wide as the neck. */
function NeckMark({ at, spec, cap }: { at: Project; spec: PieceSpec; cap: number }) {
  const [r, z] = neckAt(spec);
  const [[x0, y], [x1]] = [at(-r, z), at(r, z)];
  return <path className="pl-ask-neck" d={`M${x0} ${y - cap}v${cap * 2}M${x1} ${y - cap}v${cap * 2}M${x0} ${y}H${x1}`} strokeWidth={cap * 0.62} />;
}

/** A round window that shows the battlements from above. */
function FromTop({ box, notches, tone }: { box: { w: number; h: number }; notches: number; tone: Tone }) {
  const size = Math.min(box.w * 0.62, box.h * 0.5) / 100;
  return (
    <g transform={`translate(${box.w * 0.6} ${box.h * 0.56}) scale(${size})`}><g className="pl-ask-top">
      <circle r="49" /><RingFromTop notches={notches} tone={tone} />
    </g></g>
  );
}

interface RequestProps {
  payload: AskPayload;
  choices: Choices;
  active: AskSlot | null;
  disabled: boolean;
  onOpen: (slot: AskSlot) => void;
}

/** The request: every detail in words, with a gap where one is still to be said. */
function Request({ payload, choices, active, disabled, onOpen }: RequestProps) {
  const { wish, slots } = payload;
  return ORDER.filter((slot) => wish[slot] !== undefined).map((slot) => {
    const [before, after] = DESIGN.sentence[slot];
    const isGap = slots.some((one) => one.slot === slot);
    const value = choices[slot];
    const last = slot === "notches" || (slot === "base" && wish.notches === undefined);
    const said = value === undefined ? "" : DESIGN.detail(slot, value);
    return (
      <span key={slot} className="pl-ask-bit">
        {before && <span>{before}</span>}
        {isGap ? (
          <button
            type="button" className={`pl-ask-gap ${said ? "is-full" : ""} ${slot === active ? "is-now" : ""}`} disabled={disabled} data-testid={`pl-gap-${slot}`}
            aria-label={said ? S.change(S.questions[slot], said) : S.gap(S.questions[slot])} onClick={() => onOpen(slot)}
          ><b key={said}>{said || "?"}</b></button>
        ) : <b>{DESIGN.detail(slot, String(wish[slot]))}</b>}
        <span className={after === "." ? "is-dot" : ""}>{after}{last ? "." : ""}</span>
      </span>
    );
  });
}

/** What he saw next to what his words made, one detail after the other. */
export function AskTeach({ payload, submitted }: PrintTeachProps<AskPayload>) {
  const { wish, slots, explain } = payload;
  const said = Object.fromEntries((submitted ?? "").split(";").map((part) => part.split("=")).filter((pair) => pair.length === 2)) as Choices;
  const heard = slots.every(({ slot }) => said[slot] !== undefined);
  const off = slots.map(({ slot }) => slot).filter((slot) => !heard || said[slot] !== String(wish[slot]));
  const slot = off[useLoop(off.length, 2900)] ?? off[0] ?? slots[0].slot;
  const mine = specFrom(payload, said);
  const high = Math.max(wish.tall, heard ? mine.tall : 0) + 2;
  const half = Math.max(wish.wide, heard ? mine.wide : 0) / 2;
  const right = DESIGN.detail(slot, String(wish[slot]));
  const part = { piece: "head", neck: "neck", base: "base", notches: "head" }[slot as string];
  const frame = (spec: PieceSpec) => (part ? <PartFrame half={spec.wide / 2} span={partSpan(spec, part)} /> : null);
  return (
    <div className="pl-teach pl-d-pair">
      <figure><PieceFigure solids={pieceSolids(wish)} tone={TONES.goal} high={high} half={half} tall={slot === "tall" ? wish.tall : undefined}>{frame(wish)}</PieceFigure><figcaption>{S.saw}</figcaption></figure>
      {heard && <figure><PieceFigure solids={pieceSolids(mine)} tone={TONES.mine} high={high} half={half} tall={slot === "tall" ? mine.tall : undefined}>{frame(mine)}</PieceFigure><figcaption>{S.said}</figcaption></figure>}
      <div className="pl-teach-side">
        <p className="pl-teach-say"><b>{S.questions[slot]} {heard ? S.not(right, DESIGN.detail(slot, said[slot] ?? "")) : `${right}.`}</b></p>
        <p className="pl-teach-say">{explain}</p>
      </div>
    </div>
  );
}
