// print-code — a tiny real program and the thing it makes. He turns the open
// numbers; the shape of that line answers at once, and a striped tape on both
// models shows what that number measures, block by block.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { codeAnswer, codeSolution, codeWith } from "../../../../engine/print/judge";
import { codeSolids } from "../../../../engine/print/pieces";
import type { CodeLine, CodePayload } from "../../../../engine/print/types";
import { DESIGN } from "../../../../strings/print/design";
import { flatSound } from "../art2d/flatSound";
import { solvedNow, useLoop } from "../art2d/useFlat";
import type { PrintViewHandle } from "../three/api";
import { useDraft, useTimers, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { CodeCard } from "./CodeCard";
import { CodePicture, TapeInk } from "./CodeArt";
import { facingFor, tapeOf, topOf, widestOf } from "./codeTape";
import { SquaredPaper } from "./DesignInk";
import { DesignStage, type StageDrawing } from "./DesignStage";
import { COLOURS, numbersOf, printAgain, useTwinTurn } from "./designTwin";
import "../art2d/flat.css";
import "./design.css";
import "./code.css";

const S = DESIGN.code;
/** One block, mm. */
const CELL = 6;
/** The shape of the changed line shines this long. */
const SHINE = 420;
const SHINY = ["#ffc2b1", "#fff0c2", "#d3c6ff"];

const idOf = (line: number) => `line${line}`;

function show(view: PrintViewHandle | null, lines: CodeLine[], shine = -1): void {
  codeSolids(lines, CELL).forEach((solid, i) => {
    view?.setModel(idOf(i), [solid], { color: i === shine ? SHINY[i] : COLOURS.lines[i], layer: CELL / 3 });
  });
}

/** Room for the goal and for most of what the dials allow, the same in both views. */
function roomFor(payload: CodePayload): { half: number; tall: number } {
  const most = codeWith(payload, payload.open.map(({ max }) => max));
  return {
    half: Math.ceil(Math.min(widestOf(payload.lines) + 1, Math.max(widestOf(payload.lines), widestOf(most)))),
    tall: Math.ceil(Math.min(topOf(payload.lines) + 2, Math.max(topOf(payload.lines), topOf(most)))),
  };
}

export function CodeWidget({ payload, question, disabled, onDraft }: WidgetProps<CodePayload>) {
  const { lines: goal, open } = payload;
  const [values, setValues] = useState(() => open.map(({ start }) => start));
  const [touched, setTouched] = useState(false);
  const [active, setActive] = useState(0);
  const [mine, setMine] = useState<PrintViewHandle | null>(null);
  const target = useRef<PrintViewHandle | null>(null);
  const later = useTimers();
  const twin = useTwinTurn();
  const lines = useMemo(() => codeWith(payload, values), [payload, values]);
  const draft = touched ? codeAnswer(values) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  const { half, tall } = useMemo(() => roomFor(payload), [payload]);
  const room = useMemo(() => ({ half: (half + 1) * CELL, low: -0.17 * half * CELL - 2, high: (tall + 0.4) * CELL }), [half, tall]);
  const paper = useCallback<StageDrawing>((at) => <SquaredPaper at={at} cell={CELL} half={half} tall={tall} across={false} />, [half, tall]);
  const { line, key } = open[active];
  const tape = (program: CodeLine[]): StageDrawing | undefined => (solved ? undefined : (at) => <TapeInk at={at} cell={CELL} tape={tapeOf(program, line, key)} />);
  const showGoal = useCallback((view: PrintViewHandle) => {
    target.current = view;
    show(view, goal);
  }, [goal]);

  useEffect(() => show(mine, lines), [mine, lines]);
  const latest = useRef(lines);
  useEffect(() => {
    latest.current = lines;
  });
  useEffect(() => {
    if (!solved || !mine) return;
    flatSound.motor(1.6);
    void printAgain(mine, goal.map((_, i) => idOf(i)), tall * CELL, 1600).then(flatSound.done);
  }, [solved, mine, goal, tall]);

  const shine = (at: number) => {
    const lit = open[at].line;
    show(target.current, goal, lit);
    later(() => show(target.current, goal), SHINE);
    later(() => show(mine, latest.current, lit), 0);
    later(() => show(mine, latest.current), SHINE);
  };
  const pick = (at: number) => {
    flatSound.pop();
    setActive(at);
    shine(at);
  };
  const step = (at: number, value: number) => {
    const { min, max } = open[at];
    if (value < min || value > max) return;
    flatSound.knob();
    setActive(at);
    setTouched(true);
    setValues((all) => all.map((old, i) => (i === at ? value : old)));
    shine(at);
  };
  const facing = facingFor(key);
  return (
    <div className={`pl pl-flat pl-code ${solved ? "is-won" : ""}`} data-testid="print-code">
      <div className="pl-code-in">
        <div ref={twin} className="pl-code-3d pl-d-twin">
          <div className="pl-d-view"><span className="pl-d-tag is-goal">{DESIGN.goal}</span><DesignStage room={room} facing={facing} back={paper} over={tape(goal)} onReady={showGoal} label={S.target} /></div>
          <div className="pl-d-view"><span className="pl-d-tag">{DESIGN.yours}</span><DesignStage room={room} facing={facing} back={paper} over={tape(lines)} onReady={setMine} label={S.mine} /></div>
        </div>
        <p className="pl-help" aria-live="polite">{solved ? S.done : S.measures(key)}</p>
        <CodeCard payload={payload} lines={lines} values={values} active={solved ? -1 : active} disabled={disabled} onPick={pick} onStep={step} />
      </div>
    </div>
  );
}

/** One number after the other: what it measures, in the goal and in his. */
export function CodeTeach({ payload, submitted }: PrintTeachProps<CodePayload>) {
  const { lines, open, explain } = payload;
  const mine = numbersOf(submitted, open.length);
  const right = codeSolution(payload);
  const spots = right.flatMap((value, i) => (mine && mine[i] === value ? [] : [i]));
  const at = spots[useLoop(spots.length, 2900)] ?? 0;
  const { line, key } = open[at];
  const both = [{ name: DESIGN.goal, program: lines }, ...(mine ? [{ name: DESIGN.yours, program: codeWith(payload, mine) }] : [])];
  return (
    <div className="pl-teach pl-code-teach">
      {both.map(({ name, program }) => (
        <figure key={name}><CodePicture lines={program} fit={both.map((one) => one.program)} line={line} name={key} /><figcaption>{name}</figcaption></figure>
      ))}
      <div className="pl-teach-side">
        <p className="pl-teach-say"><b>{mine ? S.is(key, right[at], mine[at]) : S.measures(key)}</b></p>
        <p className="pl-teach-say">{mine ? S.measures(key) : explain}</p>
      </div>
    </div>
  );
}
