// print-doctor — a sick print, a magnifier on the sore spot and a clue that
// says only what is SEEN. He may turn ONE knob, then print again (CHECK).
// Right: the patient is reprinted, healthy and smiling.
import { useEffect, useState } from "react";
import { doctorAnswer, FAULT_KNOB, KNOB_LEVELS } from "../../../../engine/print/judge";
import type { DoctorPayload, KnobId } from "../../../../engine/print/types";
import { FLAT } from "../../../../strings/print/flat";
import { flatSound } from "../art2d/flatSound";
import { INK, plasticFor } from "../art2d/ink";
import { solvedNow, useLoop } from "../art2d/useFlat";
import { useDraft, useTimers, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { DoctorPlate, Lens, PatientPosts, PatientPrint } from "./DoctorArt";
import { DoctorKnob, KnobCure } from "./DoctorKnob";
import { DOCTOR_VIEW } from "./doctorPatients";
import "../art2d/flat.css";
import "./doctor.css";

const S = FLAT.doctor;
/** Length of the healthy reprint; doctor.css uses it through --print-ms. */
const REPRINT_MS = 2100;

interface Turn {
  id: KnobId;
  level: number;
}

function helpLine(solved: boolean, turn: Turn | null, swapped: boolean): string {
  if (solved) return S.solved;
  if (swapped) return S.oneKnob;
  return turn ? S.ready : S.help;
}

function Nozzle() {
  return (
    <g className="pl-doc-climb"><g className="pl-doc-sweep">
      <path d="M-5-9H5L2 0h-4z" fill={INK.brass} />
      <rect x="-10" y="-24" width="20" height="14" rx="4" fill={INK.metal} />
      <rect x="-7" y="-12" width="14" height="5" rx="2" fill={INK.hot} />
    </g></g>
  );
}

function Scene({ payload, solved }: { payload: DoctorPayload; solved: boolean }) {
  const { fault, patient } = payload;
  const plastic = plasticFor(`${patient}${fault}`);
  const art = { patient, plastic };
  return (
    <div className="pl-doc-scene" style={{ "--print-ms": `${REPRINT_MS}ms` } as React.CSSProperties}>
      <svg viewBox={DOCTOR_VIEW} aria-hidden="true">
        <DoctorPlate />
        <g className={solved ? "pl-doc-gone" : ""}>
          <g className="pl-doc-sick"><PatientPrint {...art} look={fault} /></g>
          <Lens {...art} look={fault} />
        </g>
      </svg>
      {solved && (
        <>
          <svg className="pl-doc-new" viewBox={DOCTOR_VIEW} aria-hidden="true">
            {fault === "droop" && <g className="pl-doc-posts"><PatientPosts patient={patient} /></g>}
            <g className="pl-doc-well"><PatientPrint {...art} look="healthy" /></g>
          </svg>
          <svg className="pl-doc-check" viewBox={DOCTOR_VIEW} aria-hidden="true"><Lens {...art} look="healthy" /></svg>
          <svg viewBox={DOCTOR_VIEW} aria-hidden="true"><Nozzle /></svg>
        </>
      )}
    </div>
  );
}

export function DoctorWidget({ payload, question, disabled, onDraft }: WidgetProps<DoctorPayload>) {
  const { fault, knobs } = payload;
  const [turn, setTurn] = useState<Turn | null>(null);
  const [swapped, setSwapped] = useState(false);
  const later = useTimers();
  const draft = turn ? doctorAnswer(turn.id, turn.level) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  useEffect(() => {
    if (!solved) return;
    flatSound.motor(REPRINT_MS / 1000);
    later(flatSound.done, REPRINT_MS + 350);
  }, [solved, later]);

  const set = (id: KnobId, level: number, home: number) => {
    if (disabled) return;
    const kicksBack = turn !== null && turn.id !== id && level !== home;
    flatSound.knob();
    if (level !== home) setTurn({ id, level });
    else if (turn?.id === id) setTurn(null);
    setSwapped(kicksBack);
  };

  return (
    <div className={`pl pl-flat pl-doc ${solved ? "is-won" : ""}`} data-testid="print-doctor">
      <div className="pl-doc-in" style={{ "--rows": Math.ceil(knobs.length / 2) } as React.CSSProperties}>
        <div className="pl-doc-look">
          <Scene payload={payload} solved={solved} />
          <p className="pl-doc-clue">{solved ? S.solved : S.clues[fault]}</p>
        </div>
        <div className="pl-doc-side">
          <p className={`pl-help ${swapped && !solved ? "is-note" : ""}`} aria-live="polite">{helpLine(solved, turn, swapped)}</p>
          <div className={`pl-doc-panel is-${knobs.length}`}>
            {knobs.map(({ id, level }) => (
              <DoctorKnob
                key={id} id={id} level={turn?.id === id ? turn.level : level} changed={turn?.id === id}
                disabled={disabled} onLevel={(next) => set(id, next, level)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Before and after: the dial turns, and the same print comes out healthy. */
export function DoctorTeach({ payload }: PrintTeachProps<DoctorPayload>) {
  const { fault, patient } = payload;
  const cured = useLoop(2, 2400, 1) === 1;
  const { knob, bad } = FAULT_KNOB[fault];
  const plastic = plasticFor(`${patient}${fault}`);
  return (
    <div className="pl-teach pl-doc-teach">
      <figure className={cured ? "is-cured" : ""}>
        <svg viewBox="-16 -146 192 162" aria-hidden="true">
          <DoctorPlate />
          {cured && fault === "droop" && <PatientPosts patient={patient} />}
          <g key={String(cured)} className="pl-doc-swap"><PatientPrint look={cured ? "healthy" : fault} patient={patient} plastic={plastic} /></g>
        </svg>
        <figcaption>{cured ? S.after : S.before}</figcaption>
      </figure>
      <div className="pl-teach-side">
        <KnobCure id={knob} from={bad} to={KNOB_LEVELS[knob].ok} cured={cured} />
        <p className="pl-teach-say">{payload.explain}</p>
      </div>
    </div>
  );
}
